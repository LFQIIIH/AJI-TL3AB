-- Booking funnel: how many visitors open /jouer, open a booking, and book.
-- Anonymous: a random id kept in the visitor's browser, no account, no IP.
-- Staff visits are not counted. Shown to admins in /admin/stats.

create table if not exists public.funnel_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null,
  visitor text not null
);
create index if not exists funnel_events_created_at_idx on public.funnel_events (created_at);
create index if not exists funnel_events_visitor_kind_idx on public.funnel_events (visitor, kind, created_at);

-- No direct access: written by track_event, read by admin_funnel.
alter table public.funnel_events enable row level security;

create or replace function public.funnel_kinds()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array['jouer_view', 'booking_open', 'booking_done', 'booking_whatsapp', 'training_view', 'training_join']
$$;

create or replace function public.track_event(p_kind text, p_visitor text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (p_kind = any (public.funnel_kinds()))
     or p_visitor is null
     or p_visitor !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return;
  end if;
  -- Staff testing the site don't count.
  if auth.uid() is not null and exists (select 1 from public.staff s where s.user_id = auth.uid()) then
    return;
  end if;
  -- Same visitor, same step within 30 min (refreshes, back-and-forth): count once.
  if exists (
    select 1 from public.funnel_events e
    where e.visitor = p_visitor and e.kind = p_kind and e.created_at > now() - interval '30 minutes'
  ) then
    return;
  end if;
  -- Safety cap against loops or spam.
  if (select count(*) from public.funnel_events where created_at > now() - interval '1 hour') >= 3000 then
    return;
  end if;
  insert into public.funnel_events (kind, visitor) values (p_kind, p_visitor);
  -- Keep 400 days.
  delete from public.funnel_events where created_at < now() - interval '400 days';
end;
$$;

revoke all on function public.track_event(text, text) from public;
grant execute on function public.track_event(text, text) to anon, authenticated;

-- Admin: unique visitors and events per step between two dates.
create or replace function public.admin_funnel(p_from timestamptz, p_to timestamptz)
returns table (kind text, visitors integer, events integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  return query
    select k.kind, coalesce(count(distinct e.visitor), 0)::integer, count(e.id)::integer
    from unnest(public.funnel_kinds()) as k(kind)
    left join public.funnel_events e on e.kind = k.kind and e.created_at >= p_from and e.created_at < p_to
    group by k.kind;
end;
$$;

revoke all on function public.admin_funnel(timestamptz, timestamptz) from public, anon;
grant execute on function public.admin_funnel(timestamptz, timestamptz) to authenticated;
