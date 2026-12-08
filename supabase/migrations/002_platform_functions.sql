-- Turfigo platform functions (RPC). Every write that needs validation or cross-table logic goes through here.
-- Callable from the apps with supabase.rpc(...). Security-definer functions check who is calling.

create or replace function private.log_event(p_actor text, p_action text, p_target text, p_detail text) returns void
language sql security definer set search_path = public as $$
  insert into public.activity_log(actor, action, target, detail) values (p_actor, p_action, p_target, p_detail)
$$;

create or replace function private.caller_kind() returns text language sql stable as $$
  select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'kind', '')
$$;
grant execute on all functions in schema private to anon, authenticated;

-- ───────────── Turf submission (public partner form + owner app "Add ground") ─────────────
create or replace function public.submit_turf(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id    uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_plan  public.plans%rowtype;
  v_slug  text := regexp_replace(lower(coalesce(nullif(p->>'slug',''), p->>'name')), '[^a-z0-9]+', '-', 'g');
  v_phone text := regexp_replace(coalesce(p->>'ownerPhone',''), '\D', '', 'g');
  v_owner uuid := case when private.caller_kind() = 'owner' then (select auth.uid()) else null end;
  v_court jsonb;
begin
  if length(coalesce(p->>'name','')) < 2 then raise exception 'Enter the turf name'; end if;
  if length(v_phone) < 10 then raise exception 'Enter a valid phone number'; end if;
  if jsonb_typeof(p->'courts') <> 'array' or jsonb_array_length(p->'courts') not between 1 and 20 then raise exception 'Add at least one court'; end if;
  select * into v_plan from public.plans where key = coalesce(nullif(p->>'plan','')::public.plan_key, 'free');
  if exists (select 1 from public.turfs where slug = v_slug) then v_slug := v_slug || '-' || substr(md5(random()::text), 1, 4); end if;

  insert into public.turfs (id, owner_id, business_id, location_id, slug, name, owner_name, owner_phone, owner_email, city, area, address,
                            lat, lng, amenities, open_hour, close_hour, cover_theme, plan, commission_rate)
  values (v_id, v_owner,
          case when v_owner is not null then nullif(p->>'businessId','') end,
          case when v_owner is not null then nullif(p->>'locationId','') end,
          v_slug, left(p->>'name', 120), left(coalesce(p->>'ownerName','Owner'), 80), v_phone, left(coalesce(p->>'ownerEmail',''), 120),
          left(coalesce(nullif(p->>'city',''),'Chennai'), 60), left(coalesce(p->>'area',''), 60), left(coalesce(p->>'address',''), 200),
          nullif(p->>'lat','')::double precision, nullif(p->>'lng','')::double precision,
          coalesce(array(select jsonb_array_elements_text(p->'amenities')), '{}'),
          coalesce(nullif(p->>'openHour','')::smallint, 6), coalesce(nullif(p->>'closeHour','')::smallint, 23),
          coalesce(nullif(p->>'coverTheme',''), 'emerald'), v_plan.key, v_plan.commission_rate);

  for v_court in select * from jsonb_array_elements(p->'courts') loop
    insert into public.courts (turf_id, name, sport, type, capacity, price_off_peak, price_peak)
    values (v_id, left(v_court->>'name', 60), left(v_court->>'sport', 40), left(coalesce(v_court->>'type',''), 40),
            coalesce(nullif(v_court->>'capacity','')::int, 0), (v_court->>'priceOffPeak')::int, (v_court->>'pricePeak')::int)
    on conflict (turf_id, name) do nothing;
  end loop;
  update public.turfs set sports = coalesce((select array_agg(distinct sport) from public.courts where turf_id = v_id), '{}') where id = v_id;

  perform private.log_event(coalesce(p->>'ownerName','Owner'), 'Submitted turf for approval', p->>'name', null);
  return jsonb_build_object('id', v_id, 'slug', v_slug);
end $$;

-- ───────────── Customer booking ─────────────
create or replace function public.create_booking(p_turf uuid, p_court text, p_date date, p_hours smallint[], p_pay text, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_turf   public.turfs%rowtype;
  v_court  public.courts%rowtype;
  v_prof   public.customer_profiles%rowtype;
  v_amount integer := 0;
  v_online integer;
  v_h      smallint;
  v_row    public.platform_bookings;
  v_hours  smallint[];
begin
  select * into v_prof from public.customer_profiles where user_id = (select auth.uid());
  if not found then raise exception 'Sign in to book'; end if;
  select array_agg(distinct h order by h) into v_hours from unnest(p_hours) h;
  if v_hours is null or cardinality(v_hours) not between 1 and 4 then raise exception 'Pick 1 to 4 slots'; end if;
  select * into v_turf from public.turfs where id = p_turf and status = 'approved';
  if not found then raise exception 'This turf is not accepting bookings right now'; end if;
  select * into v_court from public.courts where turf_id = p_turf and name = p_court and active;
  if not found then raise exception 'Court not found'; end if;

  foreach v_h in array v_hours loop
    if v_h < v_turf.open_hour or v_h >= v_turf.close_hour then raise exception 'Outside opening hours'; end if;
    if (p_date + make_interval(hours => v_h)) <= (now() at time zone 'Asia/Kolkata') then raise exception 'That slot has already started'; end if;
    v_amount := v_amount + case when v_h between 17 and 21 then v_court.price_peak else v_court.price_off_peak end;
  end loop;
  v_online := case when p_pay = 'full' then v_amount else least(v_amount, v_turf.advance_per_slot * cardinality(v_hours)) end;

  begin
    insert into public.platform_bookings (turf_id, court_id, court_name, sport, customer_id, customer_name, customer_phone, date, hours,
                                          amount, online_paid, pay_at_venue, commission)
    values (p_turf, v_court.id, v_court.name, v_court.sport, v_prof.user_id, coalesce(nullif(trim(p_name),''), v_prof.name), v_prof.phone, p_date, v_hours,
            v_amount, v_online, v_amount - v_online, round(v_amount * v_turf.commission_rate / 100.0))
    returning * into v_row;

    foreach v_h in array v_hours loop
      if exists (select 1 from public.slot_blocks where court_id = v_court.id and date = p_date and hour = v_h) then
        raise unique_violation;
      end if;
      insert into public.booking_slots (booking_id, court_id, date, hour) values (v_row.id, v_court.id, p_date, v_h);
    end loop;
  exception when unique_violation then
    raise exception 'One of the slots was just taken. Please pick another.';
  end;
  return to_jsonb(v_row);
end $$;

create or replace function public.cancel_booking(p_booking uuid, p_full_refund boolean default false) returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_b      public.platform_bookings;
  v_role   public.master_role := private.master_role_of();
  v_owner  boolean;
  v_refund integer;
  v_start  timestamp;
  v_actor  text;
begin
  select * into v_b from public.platform_bookings where id = p_booking and status <> 'cancelled' for update;
  if not found then raise exception 'Booking not found'; end if;
  v_owner := exists (select 1 from public.turfs t where t.id = v_b.turf_id and t.owner_id = (select auth.uid()));
  if not (v_b.customer_id = (select auth.uid()) or v_role is not null or v_owner) then raise exception 'Not allowed'; end if;
  v_start := v_b.date + make_interval(hours => (select min(h) from unnest(v_b.hours) h));
  v_refund := case when (v_role is not null or v_owner) and p_full_refund then v_b.online_paid
                   when v_start - interval '4 hours' >= (now() at time zone 'Asia/Kolkata') then v_b.online_paid
                   else 0 end;
  update public.platform_bookings set status = 'cancelled', cancelled_at = now(), refund_amount = v_refund where id = p_booking;
  delete from public.booking_slots where booking_id = p_booking;
  v_actor := case when v_role is not null then (select name from public.master_users where user_id = (select auth.uid()))
                  when v_owner then 'Turf owner' else 'Customer' end;
  perform private.log_event(v_actor, 'Cancelled booking', v_b.code || ' · ' || (select name from public.turfs where id = v_b.turf_id), 'Refund ₹' || v_refund);
  return v_refund;   -- trigger the Razorpay refund from an Edge Function when payments go live
end $$;

-- Public availability: which hours are taken on approved turfs (no personal data)
create or replace function public.taken_range(p_from date, p_to date)
returns table (turf_id uuid, court_name text, date date, hour smallint)
language sql stable security definer set search_path = public as $$
  select c.turf_id, c.name, s.date, s.hour from public.booking_slots s
    join public.courts c on c.id = s.court_id join public.turfs t on t.id = c.turf_id
   where t.status = 'approved' and s.date between p_from and least(p_to, p_from + 60)
  union all
  select c.turf_id, c.name, k.date, k.hour from public.slot_blocks k
    join public.courts c on c.id = k.court_id join public.turfs t on t.id = c.turf_id
   where t.status = 'approved' and k.date between p_from and least(p_to, p_from + 60)
$$;

-- ───────────── Turf (owner) app ↔ platform ─────────────
create or replace function public.set_owner_blocks(p_turf uuid, p_blocks jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not (private.is_master() or exists (select 1 from public.turfs where id = p_turf and owner_id = (select auth.uid()))) then
    raise exception 'Not allowed';
  end if;
  delete from public.slot_blocks sb using public.courts c where sb.court_id = c.id and c.turf_id = p_turf and sb.date >= v_today - 1;
  insert into public.slot_blocks (court_id, date, hour)
  select c.id, (b.v->>'date')::date, (b.v->>'hour')::smallint
    from jsonb_array_elements(p_blocks) as b(v)
    join public.courts c on c.turf_id = p_turf and c.name = b.v->>'courtName'
   where (b.v->>'date')::date >= v_today - 1
  on conflict do nothing;
end $$;

create or replace function public.sync_owner_location(p_location text, p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_t public.turfs%rowtype; v_court jsonb; v_names text[] := '{}';
begin
  select * into v_t from public.turfs where location_id = p_location and (owner_id = (select auth.uid()) or private.is_master());
  if not found then return; end if;
  update public.turfs set
    name = coalesce(left(p->>'name', 120), name),
    address = coalesce(left(p->>'address', 200), address),
    amenities = case when jsonb_typeof(p->'amenities') = 'array' then array(select jsonb_array_elements_text(p->'amenities')) else amenities end,
    open_hour = coalesce(nullif(p->>'openHour','')::smallint, open_hour),
    close_hour = coalesce(nullif(p->>'closeHour','')::smallint, close_hour),
    advance_per_slot = coalesce(nullif(p->>'advancePerSlot','')::int, advance_per_slot)
  where id = v_t.id;
  if jsonb_typeof(p->'courts') = 'array' then
    for v_court in select * from jsonb_array_elements(p->'courts') loop
      v_names := v_names || (v_court->>'name');
      insert into public.courts (turf_id, name, sport, type, capacity, price_off_peak, price_peak, active)
      values (v_t.id, v_court->>'name', v_court->>'sport', coalesce(v_court->>'type',''), coalesce(nullif(v_court->>'capacity','')::int, 0),
              (v_court->>'priceOffPeak')::int, (v_court->>'pricePeak')::int, true)
      on conflict (turf_id, name) do update set sport = excluded.sport, type = excluded.type, capacity = excluded.capacity,
        price_off_peak = excluded.price_off_peak, price_peak = excluded.price_peak, active = true;
    end loop;
    update public.courts set active = false where turf_id = v_t.id and not (name = any (v_names));
    update public.turfs set sports = coalesce((select array_agg(distinct sport) from public.courts where turf_id = v_t.id and active), '{}') where id = v_t.id;
  end if;
end $$;

create or replace function public.mark_imported(p_booking uuid, p_owner_booking text) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.platform_bookings b set owner_booking_id = p_owner_booking
   where b.id = p_booking
     and (private.is_master() or exists (select 1 from public.turfs t where t.id = b.turf_id and t.owner_id = (select auth.uid())));
end $$;

-- Partner form: "check my application" by phone number
create or replace function public.turf_status_by_phone(p_phone text)
returns table (name text, status public.turf_status, status_reason text, submitted_at timestamptz)
language sql stable security definer set search_path = public as $$
  select t.name, t.status, t.status_reason, t.submitted_at from public.turfs t
   where length(regexp_replace(p_phone, '\D', '', 'g')) >= 10
     and right(regexp_replace(t.owner_phone, '\D', '', 'g'), 10) = right(regexp_replace(p_phone, '\D', '', 'g'), 10)
   order by t.submitted_at desc limit 10
$$;

-- Master console: stamps the sign-in
create or replace function public.master_login_ping() returns void
language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  update public.master_users set last_login_at = now() where user_id = (select auth.uid()) and active returning name into v_name;
  if v_name is not null then perform private.log_event(v_name, 'Signed in', null, null); end if;
end $$;

-- ───────────── Who may call what ─────────────
revoke all on function public.submit_turf(jsonb), public.create_booking(uuid, text, date, smallint[], text, text), public.cancel_booking(uuid, boolean),
  public.taken_range(date, date), public.set_owner_blocks(uuid, jsonb), public.sync_owner_location(text, jsonb), public.mark_imported(uuid, text),
  public.turf_status_by_phone(text), public.master_login_ping(), public.protect_turf_columns() from public, anon, authenticated;
grant execute on function public.submit_turf(jsonb), public.taken_range(date, date), public.turf_status_by_phone(text) to anon, authenticated;
grant execute on function public.create_booking(uuid, text, date, smallint[], text, text), public.cancel_booking(uuid, boolean),
  public.set_owner_blocks(uuid, jsonb), public.sync_owner_location(text, jsonb), public.mark_imported(uuid, text), public.master_login_ping() to authenticated;
