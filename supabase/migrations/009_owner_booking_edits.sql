-- Owner edits to a platform booking (customer details, balance collected) are saved on the server,
-- so the website, the phone app and any other device show the same booking.
alter table public.platform_bookings
  add column if not exists balance_due integer,            -- null = untouched: use pay_at_venue
  add column if not exists payment_method text,
  add column if not exists updated_at timestamptz;          -- null until the owner edits it

create or replace function public.owner_update_booking(p_booking uuid, p_name text, p_phone text, p_balance integer, p_method text)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_at timestamptz := clock_timestamp();
begin
  if not exists (select 1 from public.platform_bookings b join public.turfs t on t.id = b.turf_id
                  where b.id = p_booking and (t.owner_id = (select auth.uid()) or private.is_master())) then
    raise exception 'Not allowed';
  end if;
  update public.platform_bookings set
    customer_name  = coalesce(nullif(trim(p_name), ''), customer_name),
    customer_phone = coalesce(nullif(trim(p_phone), ''), customer_phone),
    balance_due    = case when p_balance is null then balance_due else greatest(p_balance, 0) end,
    payment_method = coalesce(p_method, payment_method),
    updated_at     = v_at
  where id = p_booking;
  return v_at;
end $$;
revoke all on function public.owner_update_booking(uuid, text, text, integer, text) from public, anon;
grant execute on function public.owner_update_booking(uuid, text, text, integer, text) to authenticated;
