-- 005: turf submission is invite-only.
-- Before: anyone with the public API key could call submit_turf() (the old public /partner form).
-- Now: only a signed-in, APPROVED owner can submit a turf (the owner app's "Add ground"), and every turf is tied to that owner.
-- turf_status_by_phone() existed only for the old applicant form, so it is closed too.

create or replace function public.submit_turf(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_id    uuid := coalesce(nullif(p->>'id','')::uuid, gen_random_uuid());
  v_plan  public.plans%rowtype;
  v_slug  text := regexp_replace(lower(coalesce(nullif(p->>'slug',''), p->>'name')), '[^a-z0-9]+', '-', 'g');
  v_phone text := regexp_replace(coalesce(p->>'ownerPhone',''), '\D', '', 'g');
  v_owner uuid := (select auth.uid());
  v_court jsonb;
begin
  if private.caller_kind() <> 'owner' then raise exception 'Only approved turf owners can add a turf'; end if;
  if length(coalesce(p->>'name','')) < 2 then raise exception 'Enter the turf name'; end if;
  if length(v_phone) < 10 then raise exception 'Enter a valid phone number'; end if;
  if jsonb_typeof(p->'courts') <> 'array' or jsonb_array_length(p->'courts') not between 1 and 20 then raise exception 'Add at least one court'; end if;
  select * into v_plan from public.plans where key = coalesce(nullif(p->>'plan','')::public.plan_key, 'free');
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
revoke execute on function public.turf_status_by_phone(text) from public, anon, authenticated;
