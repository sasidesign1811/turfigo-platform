-- Turfigo platform schema (v2): Master console + Customer app + Turf (owner) app on one database.
-- Mirrors src/app/platform/types.ts. Applied to the "turfigo" Supabase project.

-- ───────────── Enums ─────────────
create type public.turf_status       as enum ('pending', 'approved', 'rejected', 'inactive');
create type public.plan_key          as enum ('free', 'pro', 'enterprise');
create type public.master_role       as enum ('owner', 'finance', 'support', 'onboarding');
create type public.pf_booking_status as enum ('confirmed', 'completed', 'cancelled');
create type public.booking_source    as enum ('customer_app', 'owner_counter');

-- ───────────── Master team ─────────────
create table public.master_users (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  name           text not null,
  email          text not null,
  role           public.master_role not null,
  active         boolean not null default true,
  last_login_at  timestamptz,
  created_at     timestamptz not null default now()
);

-- Helper functions live in a private (non-API) schema so they are not callable through the Data API.
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.master_role_of() returns public.master_role
language sql stable security definer set search_path = public as $$
  select role from public.master_users where user_id = (select auth.uid()) and active
$$;
create or replace function private.is_master()        returns boolean language sql stable security definer set search_path = public as $$ select private.master_role_of() is not null $$;
create or replace function private.is_master_owner()  returns boolean language sql stable security definer set search_path = public as $$ select private.master_role_of() = 'owner' $$;
create or replace function private.can_handle_money() returns boolean language sql stable security definer set search_path = public as $$ select private.master_role_of() in ('owner','finance') $$;
grant execute on all functions in schema private to anon, authenticated;

-- ───────────── Plans ─────────────
create table public.plans (
  key              public.plan_key primary key,
  name             text not null,
  monthly_price    integer not null check (monthly_price >= 0),
  commission_rate  numeric(5,2) not null check (commission_rate between 0 and 100)
);
insert into public.plans values ('free','Starter',0,12), ('pro','Pro',1999,6), ('enterprise','Enterprise',4999,3);

-- ───────────── Turfs (listings) and courts ─────────────
create table public.turfs (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid references auth.users(id) on delete set null,   -- the turf owner's login
  business_id      text,                                                -- link to the owner app's business
  location_id      text unique,                                         -- link to the owner app's location
  slug             text unique not null,
  name             text not null check (length(name) between 2 and 120),
  owner_name       text not null,
  owner_phone      text not null,
  owner_email      text not null default '',
  city             text not null,
  area             text not null default '',
  address          text not null default '',
  lat              double precision check (lat between -90 and 90),
  lng              double precision check (lng between -180 and 180),
  sports           text[] not null default '{}',
  amenities        text[] not null default '{}',
  open_hour        smallint not null default 6  check (open_hour between 0 and 23),
  close_hour       smallint not null default 23 check (close_hour between 1 and 24),
  advance_per_slot integer  not null default 200 check (advance_per_slot >= 0),
  cover_theme      text not null default 'emerald',
  rating           numeric(2,1) not null default 0,
  reviews          integer not null default 0,
  plan             public.plan_key not null default 'free' references public.plans(key),
  commission_rate  numeric(5,2) not null default 12,
  status           public.turf_status not null default 'pending',
  status_reason    text,
  kyc_verified     boolean not null default false,
  featured         boolean not null default false,
  submitted_at     timestamptz not null default now(),
  decided_at       timestamptz,
  decided_by       text,
  check (close_hour > open_hour)
);
create index turfs_status_idx on public.turfs(status);
create index turfs_owner_idx  on public.turfs(owner_id);

create table public.courts (
  id              uuid primary key default gen_random_uuid(),
  turf_id         uuid not null references public.turfs(id) on delete cascade,
  name            text not null,
  sport           text not null,
  type            text not null default '',
  capacity        integer not null default 0,
  price_off_peak  integer not null check (price_off_peak >= 0),
  price_peak      integer not null check (price_peak >= 0),
  active          boolean not null default true,
  unique (turf_id, name)
);

-- ───────────── Customers ─────────────
create table public.customer_profiles (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  phone       text unique not null,
  name        text not null default 'Player',
  created_at  timestamptz not null default now()
);

-- ───────────── Bookings ─────────────
create table public.platform_bookings (
  id               uuid primary key default gen_random_uuid(),
  code             text unique not null default ('TF-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6))),
  turf_id          uuid not null references public.turfs(id),
  court_id         uuid not null references public.courts(id),
  court_name       text not null,
  sport            text not null,
  customer_id      uuid references auth.users(id) on delete set null,
  customer_name    text not null,
  customer_phone   text not null,
  date             date not null,
  hours            smallint[] not null check (cardinality(hours) between 1 and 4),
  amount           integer not null check (amount >= 0),
  online_paid      integer not null default 0,
  pay_at_venue     integer not null default 0,
  commission       integer not null default 0,
  status           public.pf_booking_status not null default 'confirmed',
  source           public.booking_source not null default 'customer_app',
  payment_ref      text,
  refund_amount    integer,
  cancelled_at     timestamptz,
  owner_booking_id text,
  created_at       timestamptz not null default now()
);
create index pb_turf_date_idx on public.platform_bookings(turf_id, date);
create index pb_customer_idx  on public.platform_bookings(customer_id);
create index pb_court_idx     on public.platform_bookings(court_id);

-- One row per booked hour. The unique constraint makes double-booking impossible, even under races.
create table public.booking_slots (
  booking_id  uuid not null references public.platform_bookings(id) on delete cascade,
  court_id    uuid not null references public.courts(id),
  date        date not null,
  hour        smallint not null,
  unique (court_id, date, hour)
);
create index bs_booking_idx on public.booking_slots(booking_id);

-- Hours blocked by the turf's own counter / phone bookings (synced from the owner app)
create table public.slot_blocks (
  court_id  uuid not null references public.courts(id) on delete cascade,
  date      date not null,
  hour      smallint not null,
  primary key (court_id, date, hour)
);

-- ───────────── Money ─────────────
create table public.invoices (
  id         uuid primary key default gen_random_uuid(),
  turf_id    uuid not null references public.turfs(id) on delete cascade,
  period     text not null check (period ~ '^\d{4}-\d{2}$'),
  plan       public.plan_key not null,
  amount     integer not null,
  due_date   date not null,
  paid_at    timestamptz,
  method     text,
  reference  text,
  unique (turf_id, period)
);

create table public.payouts (
  id         uuid primary key default gen_random_uuid(),
  turf_id    uuid not null references public.turfs(id),
  amount     integer not null check (amount > 0),
  reference  text not null,
  paid_at    timestamptz not null default now(),
  paid_by    text not null
);
create index payouts_turf_idx on public.payouts(turf_id);

create table public.activity_log (
  id        uuid primary key default gen_random_uuid(),
  at        timestamptz not null default now(),
  actor     text not null,
  action    text not null,
  target    text,
  detail    text
);
create index activity_at_idx on public.activity_log(at desc);

-- ───────────── Row Level Security ─────────────
alter table public.master_users       enable row level security;
alter table public.plans              enable row level security;
alter table public.turfs              enable row level security;
alter table public.courts             enable row level security;
alter table public.customer_profiles  enable row level security;
alter table public.platform_bookings  enable row level security;
alter table public.booking_slots      enable row level security;
alter table public.slot_blocks        enable row level security;
alter table public.invoices           enable row level security;
alter table public.payouts            enable row level security;
alter table public.activity_log       enable row level security;

create policy plans_read  on public.plans for select to anon, authenticated using (true);
create policy plans_write on public.plans for all to authenticated using (private.is_master_owner()) with check (private.is_master_owner());

create policy mu_read  on public.master_users for select to authenticated using (private.is_master());
create policy mu_write on public.master_users for all    to authenticated using (private.is_master_owner()) with check (private.is_master_owner());

-- turfs: public sees approved listings; owners see/edit their own; master staff manage. Inserts only via submit_turf().
create policy turfs_public       on public.turfs for select to anon, authenticated using (status = 'approved');
create policy turfs_owner_read   on public.turfs for select to authenticated using (owner_id = (select auth.uid()));
create policy turfs_owner_update on public.turfs for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy turfs_master_read  on public.turfs for select to authenticated using (private.is_master());
create policy turfs_master_write on public.turfs for update to authenticated using (private.is_master()) with check (private.is_master());

-- Who may change what on a listing.
create or replace function public.protect_turf_columns() returns trigger language plpgsql set search_path = public as $$
declare r public.master_role := private.master_role_of();
begin
  if (select auth.uid()) is null then return new; end if;            -- service / SQL editor
  if r is null then                                                   -- turf owner: details only
    new.status := old.status; new.status_reason := old.status_reason; new.plan := old.plan;
    new.commission_rate := old.commission_rate; new.kyc_verified := old.kyc_verified; new.featured := old.featured;
    new.rating := old.rating; new.reviews := old.reviews; new.decided_at := old.decided_at; new.decided_by := old.decided_by;
    new.owner_id := old.owner_id; new.slug := old.slug; new.business_id := old.business_id; new.location_id := old.location_id;
  elsif r = 'finance' then                                            -- finance may only suspend for non-payment
    if new.status <> 'inactive' or (to_jsonb(new) - 'status' - 'status_reason') is distinct from (to_jsonb(old) - 'status' - 'status_reason') then
      raise exception 'Your role cannot change turfs';
    end if;
  elsif r = 'support' then                                            -- support may only activate / deactivate
    if new.status not in ('approved','inactive') or old.status not in ('approved','inactive')
       or (to_jsonb(new) - 'status' - 'status_reason') is distinct from (to_jsonb(old) - 'status' - 'status_reason') then
      raise exception 'Your role can only activate or deactivate live turfs';
    end if;
  end if;
  return new;
end $$;
create trigger turfs_protect before update on public.turfs for each row execute function public.protect_turf_columns();

create policy courts_read on public.courts for select to anon, authenticated using (
  exists (select 1 from public.turfs t where t.id = courts.turf_id and t.status = 'approved')
  or exists (select 1 from public.turfs t where t.id = courts.turf_id and t.owner_id = (select auth.uid()))
  or private.is_master());
create policy courts_master_write on public.courts for all to authenticated using (private.master_role_of() in ('owner','onboarding')) with check (private.master_role_of() in ('owner','onboarding'));

create policy cp_self   on public.customer_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy cp_update on public.customer_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy cp_master on public.customer_profiles for select to authenticated using (private.is_master());

-- bookings are written only through create_booking / cancel_booking
create policy pb_customer on public.platform_bookings for select to authenticated using (customer_id = (select auth.uid()));
create policy pb_owner    on public.platform_bookings for select to authenticated using (exists (select 1 from public.turfs t where t.id = platform_bookings.turf_id and t.owner_id = (select auth.uid())));
create policy pb_master   on public.platform_bookings for select to authenticated using (private.is_master());

create policy bs_master on public.booking_slots for select to authenticated using (private.is_master());
create policy sb_owner  on public.slot_blocks   for select to authenticated using (
  private.is_master() or exists (select 1 from public.courts c join public.turfs t on t.id = c.turf_id where c.id = slot_blocks.court_id and t.owner_id = (select auth.uid())));

create policy inv_master_read on public.invoices for select to authenticated using (private.is_master());
create policy inv_owner_read  on public.invoices for select to authenticated using (exists (select 1 from public.turfs t where t.id = invoices.turf_id and t.owner_id = (select auth.uid())));
create policy inv_money_write on public.invoices for all    to authenticated using (private.can_handle_money()) with check (private.can_handle_money());
create policy po_master_read  on public.payouts  for select to authenticated using (private.is_master());
create policy po_owner_read   on public.payouts  for select to authenticated using (exists (select 1 from public.turfs t where t.id = payouts.turf_id and t.owner_id = (select auth.uid())));
create policy po_money_write  on public.payouts  for insert to authenticated with check (private.can_handle_money());

create policy log_master_read on public.activity_log for select to authenticated using (private.is_master());
create policy log_insert      on public.activity_log for insert to authenticated with check (private.is_master());

-- Realtime: Master console and owner app update live
alter publication supabase_realtime add table public.turfs, public.courts, public.platform_bookings, public.slot_blocks,
  public.invoices, public.payouts, public.master_users, public.activity_log;
