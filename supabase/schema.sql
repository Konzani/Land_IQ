-- Terrafact backing tables. Run once in the Supabase SQL editor.
-- Everything here is optional: the app degrades to live fetches without it.

create table if not exists public.soil_cache (
  grid_id text primary key,
  payload jsonb not null,
  cached_at timestamptz not null default now()
);

create table if not exists public.climate_cache (
  grid_id text primary key,
  payload jsonb not null,
  cached_at timestamptz not null default now()
);

create table if not exists public.report_requests (
  id bigserial primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index if not exists report_requests_ip_time on public.report_requests (ip, created_at desc);

-- Contact form submissions. Only written to when no mail provider is configured.
create table if not exists public.contact_messages (
  id bigserial primary key,
  name text not null,
  email text not null,
  topic text not null default 'Something else',
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created on public.contact_messages (created_at desc);

-- Service-role only. No anon or authenticated policies are granted, so RLS
-- being enabled with zero policies is the intended lockdown.
alter table public.soil_cache enable row level security;
alter table public.climate_cache enable row level security;
alter table public.report_requests enable row level security;
alter table public.contact_messages enable row level security;

create or replace function public.check_rate_limit(user_ip text, max_per_hour int default 20)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  recent int;
begin
  delete from public.report_requests where created_at < now() - interval '2 hours';

  select count(*) into recent
  from public.report_requests
  where ip = user_ip and created_at > now() - interval '1 hour';

  if recent >= max_per_hour then
    return false;
  end if;

  insert into public.report_requests (ip) values (user_ip);
  return true;
end;
$$;

-- The server talks to PostgREST with the service_role key. Grant explicitly so
-- this works even in projects whose default privileges have been changed.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.soil_cache to service_role;
grant select, insert, update, delete on public.climate_cache to service_role;
grant select, insert, update, delete on public.report_requests to service_role;
grant select, insert, update, delete on public.contact_messages to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on function public.check_rate_limit(text, int) to service_role;
