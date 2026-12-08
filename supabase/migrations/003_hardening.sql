-- Hardening from the Supabase advisors
create or replace function private.caller_kind() returns text language sql stable set search_path = '' as $$
  select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'kind', '')
$$;
create index if not exists turfs_plan_idx on public.turfs(plan);
