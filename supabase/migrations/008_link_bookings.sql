-- 008: bookings made through an owner's own public booking link are real, server-side bookings.
-- Before: the link kept bookings only in the booker's browser, so the owner never saw them and the slot was not locked.
-- Now: the booker verifies their phone (same sign-in as the player app), the slot is locked in the database against
-- double-booking, and the booking is tagged 'public_link'. It is the owner's own customer, so Turfigo takes NO commission.
alter type public.booking_source add value if not exists 'public_link';

create or replace function public.create_link_booking(p_turf uuid, p_court text, p_date date, p_hours smallint[], p_pay text, p_name text)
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
  if not found then raise exception 'Verify your phone number to book'; end if;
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
                                          amount, online_paid, pay_at_venue, commission, source)
    values (p_turf, v_court.id, v_court.name, v_court.sport, v_prof.user_id, coalesce(nullif(trim(p_name),''), v_prof.name), v_prof.phone, p_date, v_hours,
            v_amount, v_online, v_amount - v_online, 0, 'public_link')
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

revoke execute on function public.create_link_booking(uuid, text, date, smallint[], text, text) from public, anon;
grant  execute on function public.create_link_booking(uuid, text, date, smallint[], text, text) to authenticated;
