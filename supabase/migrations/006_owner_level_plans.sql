-- 006: one pricing model, billed to the OWNER.
--   Lite  ₹999/mo  · 1 location  · 8% on bookings the Turfigo player app brings in
--   Pro   ₹2,499   · 1 location  · 5%
--   Scale ₹7,999   · 5 locations included, ₹999 per extra location · 3%
-- Plan keys become lite / pro / scale (they were free / pro / enterprise).
-- The plan now lives on the owner account; each of their turfs inherits it.

alter type public.plan_key rename value 'free' to 'lite';
alter type public.plan_key rename value 'enterprise' to 'scale';

alter table public.plans
  add column locations_included integer not null default 1 check (locations_included >= 1),
  add column extra_location_price integer check (extra_location_price is null or extra_location_price >= 0);  -- null = cannot add more locations

update public.plans set name = 'Lite',  monthly_price = 999,  commission_rate = 8, locations_included = 1, extra_location_price = null where key = 'lite';
update public.plans set name = 'Pro',   monthly_price = 2499, commission_rate = 5, locations_included = 1, extra_location_price = null where key = 'pro';
update public.plans set name = 'Scale', monthly_price = 7999, commission_rate = 3, locations_included = 5, extra_location_price = 999  where key = 'scale';

alter table public.turfs alter column plan set default 'lite', alter column commission_rate set default 8;
-- Existing listings take their plan's new rate. Bookings already made keep the commission they were charged.
update public.turfs t set commission_rate = p.commission_rate from public.plans p where p.key = t.plan;

alter table public.owner_profiles add column plan public.plan_key not null default 'lite' references public.plans(key);
-- An owner who already has turfs keeps the highest plan among them.
update public.owner_profiles o set plan = x.plan
  from (select owner_id, (array_agg(plan order by case plan when 'scale' then 3 when 'pro' then 2 else 1 end desc))[1] as plan
          from public.turfs where owner_id is not null group by owner_id) x
 where x.owner_id = o.user_id;

-- Master changes an owner's plan; every turf of theirs follows.
create or replace function public.set_owner_plan(p_user uuid, p_plan public.plan_key) returns void
language plpgsql security definer set search_path = public as $$
declare v_me text; v_plan public.plans%rowtype; v_name text; v_count integer;
begin
  if not private.can_handle_money() then raise exception 'Not allowed'; end if;
  select * into v_plan from public.plans where key = p_plan;
  if not found then raise exception 'Unknown plan'; end if;
  select count(*) into v_count from public.turfs where owner_id = p_user and status <> 'rejected';
  if v_plan.extra_location_price is null and v_count > v_plan.locations_included then
    raise exception '% covers % location. This owner has % — choose Scale.', v_plan.name, v_plan.locations_included, v_count;
  end if;
  select name into v_me from public.master_users where user_id = (select auth.uid());
  update public.owner_profiles set plan = p_plan where user_id = p_user returning business_name into v_name;
  if not found then raise exception 'Owner not found'; end if;
  update public.turfs set plan = p_plan, commission_rate = v_plan.commission_rate where owner_id = p_user;
  perform private.log_event(coalesce(v_me, 'Master'), 'Changed owner plan', v_name, v_plan.name || ' @ ' || v_plan.commission_rate || '% commission');
end $$;

revoke execute on function public.set_owner_plan(uuid, public.plan_key) from public, anon;
grant  execute on function public.set_owner_plan(uuid, public.plan_key) to authenticated;

-- A new turf takes the owner's plan, and Lite / Pro owners cannot add a second location.
create or replace function public.submit_turf(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id    uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_plan  public.plans%rowtype;
  v_slug  text := regexp_replace(lower(coalesce(nullif(p->>'slug',''), p->>'name')), '[^a-z0-9]+', '-', 'g');
  v_phone text := regexp_replace(coalesce(p->>'ownerPhone',''), '\D', '', 'g');
  v_owner uuid := (select auth.uid());
  v_court jsonb;
  v_have  integer;
begin
  if private.caller_kind() <> 'owner' then raise exception 'Only approved turf owners can add a turf'; end if;
  if length(coalesce(p->>'name','')) < 2 then raise exception 'Enter the turf name'; end if;
  if length(v_phone) < 10 then raise exception 'Enter a valid phone number'; end if;
  if jsonb_typeof(p->'courts') <> 'array' or jsonb_array_length(p->'courts') not between 1 and 20 then raise exception 'Add at least one court'; end if;
  select pl.* into v_plan from public.plans pl join public.owner_profiles o on o.plan = pl.key where o.user_id = v_owner;
  if not found then select * into v_plan from public.plans where key = 'lite'; end if;
  select count(*) into v_have from public.turfs where owner_id = v_owner and status <> 'rejected';
  if v_plan.extra_location_price is null and v_have >= v_plan.locations_included then
    raise exception 'Your % plan covers % location. Upgrade to Scale to add another.', v_plan.name, v_plan.locations_included;
  end if;
  if exists (select 1 from public.turfs where slug = v_slug) then v_slug := v_slug || '-' || substr(md5(random()::text), 1, 4); end if;

  insert into public.turfs (id, owner_id, business_id, location_id, slug, name, owner_name, owner_phone, owner_email, city, area, address,
                            lat, lng, amenities, open_hour, close_hour, cover_theme, plan, commission_rate)
  values (v_id, v_owner, nullif(p->>'businessId',''), nullif(p->>'locationId',''),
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

revoke execute on function public.submit_turf(jsonb) from public, anon;
grant  execute on function public.submit_turf(jsonb) to authenticated;
