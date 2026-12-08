-- Owner access: invite links, owner accounts that Master must approve, and database-level gating.
-- Flow: Master creates an invite -> owner opens /join/<code> and applies (edge function owner-signup)
--       -> account is created as 'pending' -> Master approves -> owner can use the Turfigo owner app.
-- A pending / rejected / suspended owner is blocked by the database itself (RLS + caller_kind), not just by the UI.

create type public.owner_status as enum ('pending', 'approved', 'rejected', 'suspended');

-- ───────────── Invites (only the SHA-256 hash of the code is stored; the code is shown once, at creation) ─────────────
create table public.owner_invites (
  id          uuid primary key default gen_random_uuid(),
  code_hash   text not null unique,
  label       text not null default '' check (length(label) <= 80),
  max_uses    integer check (max_uses is null or max_uses > 0),   -- null = common link (anyone with it may apply)
  uses        integer not null default 0,
  expires_at  timestamptz,
  revoked     boolean not null default false,
  created_by  text not null,
  created_at  timestamptz not null default now()
);

-- ───────────── Owner accounts ─────────────
create table public.owner_profiles (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  invite_id      uuid references public.owner_invites(id) on delete set null,
  name           text not null check (length(name) between 2 and 80),
  phone          text not null,
  email          text not null,
  business_name  text not null default '',
  city           text not null default '',
  notes          text not null default '',
  status         public.owner_status not null default 'pending',
  status_reason  text,
  created_at     timestamptz not null default now(),
  decided_at     timestamptz,
  decided_by     text
);
create index owner_profiles_status_idx on public.owner_profiles(status);
create index owner_profiles_invite_idx on public.owner_profiles(invite_id);

alter table public.owner_invites  enable row level security;
alter table public.owner_profiles enable row level security;
-- No insert/update/delete policies: every write goes through the functions below or the owner-signup edge function.
create policy oi_master_read on public.owner_invites  for select to authenticated using (private.is_master());
create policy op_self        on public.owner_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy op_master_read on public.owner_profiles for select to authenticated using (private.is_master());

-- ───────────── Gate ─────────────
create or replace function private.is_approved_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.owner_profiles where user_id = (select auth.uid()) and status = 'approved')
$$;
grant execute on function private.is_approved_owner() to anon, authenticated;

-- An owner who is not approved is no longer treated as an owner by the database functions.
create or replace function private.caller_kind() returns text language sql stable set search_path = '' as $$
  select case
    when (select auth.jwt()) -> 'app_metadata' ->> 'kind' = 'owner' and not private.is_approved_owner() then 'owner_unapproved'
    else coalesce((select auth.jwt()) -> 'app_metadata' ->> 'kind', '')
  end
$$;

-- Owner-side policies now also require approval.
drop policy turfs_owner_read   on public.turfs;
drop policy turfs_owner_update on public.turfs;
create policy turfs_owner_read   on public.turfs for select to authenticated
  using (owner_id = (select auth.uid()) and private.is_approved_owner());
create policy turfs_owner_update on public.turfs for update to authenticated
  using (owner_id = (select auth.uid()) and private.is_approved_owner())
  with check (owner_id = (select auth.uid()) and private.is_approved_owner());

drop policy courts_read on public.courts;
create policy courts_read on public.courts for select to anon, authenticated using (
  exists (select 1 from public.turfs t where t.id = courts.turf_id and t.status = 'approved')
  or exists (select 1 from public.turfs t where t.id = courts.turf_id and t.owner_id = (select auth.uid()) and private.is_approved_owner())
  or private.is_master());

drop policy pb_owner on public.platform_bookings;
create policy pb_owner on public.platform_bookings for select to authenticated using (
  private.is_approved_owner() and exists (select 1 from public.turfs t where t.id = platform_bookings.turf_id and t.owner_id = (select auth.uid())));

drop policy sb_owner on public.slot_blocks;
create policy sb_owner on public.slot_blocks for select to authenticated using (
  private.is_master() or (private.is_approved_owner() and exists (
    select 1 from public.courts c join public.turfs t on t.id = c.turf_id where c.id = slot_blocks.court_id and t.owner_id = (select auth.uid()))));

drop policy inv_owner_read on public.invoices;
create policy inv_owner_read on public.invoices for select to authenticated using (
  private.is_approved_owner() and exists (select 1 from public.turfs t where t.id = invoices.turf_id and t.owner_id = (select auth.uid())));

drop policy po_owner_read on public.payouts;
create policy po_owner_read on public.payouts for select to authenticated using (
  private.is_approved_owner() and exists (select 1 from public.turfs t where t.id = payouts.turf_id and t.owner_id = (select auth.uid())));

-- ───────────── Master actions ─────────────
create or replace function public.create_owner_invite(p_label text, p_max_uses integer, p_days integer) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_code text := replace(gen_random_uuid()::text, '-', '') || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
  v_me   text;
begin
  if coalesce(private.master_role_of()::text, '') not in ('owner', 'onboarding') then raise exception 'Not allowed'; end if;
  select name into v_me from public.master_users where user_id = (select auth.uid());
  if p_max_uses is not null and p_max_uses < 1 then raise exception 'Uses must be at least 1'; end if;
  insert into public.owner_invites (code_hash, label, max_uses, expires_at, created_by)
  values (encode(sha256(convert_to(v_code, 'utf8')), 'hex'), left(coalesce(p_label, ''), 80), p_max_uses,
          case when p_days is null then null else now() + make_interval(days => p_days) end, coalesce(v_me, 'Master'));
  perform private.log_event(coalesce(v_me, 'Master'), 'Created owner invite', left(coalesce(p_label, ''), 80),
                            case when p_max_uses is null then 'common link' else p_max_uses || ' use(s)' end);
  return v_code;
end $$;

create or replace function public.revoke_owner_invite(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_me text; v_label text;
begin
  if coalesce(private.master_role_of()::text, '') not in ('owner', 'onboarding') then raise exception 'Not allowed'; end if;
  select name into v_me from public.master_users where user_id = (select auth.uid());
  update public.owner_invites set revoked = true where id = p_id returning label into v_label;
  if not found then raise exception 'Invite not found'; end if;
  perform private.log_event(coalesce(v_me, 'Master'), 'Revoked owner invite', v_label, null);
end $$;

create or replace function public.decide_owner(p_user uuid, p_status public.owner_status, p_reason text default null) returns void
language plpgsql security definer set search_path = public as $$
declare v_me text; v_name text; v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if coalesce(private.master_role_of()::text, '') not in ('owner', 'onboarding') then raise exception 'Not allowed'; end if;
  if p_status = 'pending' then raise exception 'Choose approve, reject or suspend'; end if;
  if p_status in ('rejected', 'suspended') and v_reason is null then raise exception 'Add a reason'; end if;
  select name into v_me from public.master_users where user_id = (select auth.uid());
  update public.owner_profiles
     set status = p_status, status_reason = case when p_status = 'approved' then null else v_reason end,
         decided_at = now(), decided_by = coalesce(v_me, 'Master')
   where user_id = p_user returning name into v_name;
  if not found then raise exception 'Owner not found'; end if;
  perform private.log_event(coalesce(v_me, 'Master'), 'Owner ' || p_status::text, v_name, v_reason);
end $$;

-- Used only by the owner-signup edge function (service role). Atomic, so a one-time link can never be used twice.
create or replace function public.consume_owner_invite(p_hash text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  update public.owner_invites set uses = uses + 1
   where code_hash = p_hash and not revoked and (expires_at is null or expires_at > now()) and (max_uses is null or uses < max_uses)
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.release_owner_invite(p_id uuid) returns void
language sql security definer set search_path = public as $$
  update public.owner_invites set uses = greatest(uses - 1, 0) where id = p_id
$$;

revoke execute on function public.consume_owner_invite(text), public.release_owner_invite(uuid) from public, anon, authenticated;
revoke execute on function public.create_owner_invite(text, integer, integer), public.revoke_owner_invite(uuid),
                           public.decide_owner(uuid, public.owner_status, text) from public, anon;
grant  execute on function public.create_owner_invite(text, integer, integer), public.revoke_owner_invite(uuid),
                           public.decide_owner(uuid, public.owner_status, text) to authenticated;

-- ───────────── Existing owner accounts keep working (they were approved by hand) ─────────────
insert into public.owner_profiles (user_id, name, phone, email, business_name, status, decided_at, decided_by)
select id, coalesce(nullif(raw_user_meta_data ->> 'full_name', ''), split_part(email, '@', 1)), '', email, 'Existing owner', 'approved', now(), 'migration'
  from auth.users where raw_app_meta_data ->> 'kind' = 'owner'
on conflict do nothing;
