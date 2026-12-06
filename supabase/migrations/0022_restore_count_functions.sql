-- Restore two public read-only RPCs that 0004/0005 define but that never
-- reached production (those early migrations were applied by hand, partly).
--   match_shoe_availability  -> shoe sizes left in the /jouer booking modal
--   training_session_counts  -> "X inscrits" counters on /prepa-physique

create or replace function public.match_shoe_availability(p_match_id text)
returns table (size integer, pairs_left integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s, greatest(0, public.shoe_pairs_per_size() - (
    select count(*) filter (where b.shoe_size = s) + count(*) filter (where b.guest_shoe_size = s)
    from public.bookings b where b.match_id = p_match_id
  ))::integer
  from generate_series(38, 45) s
  order by s
$$;

revoke all on function public.match_shoe_availability(text) from public;
grant execute on function public.match_shoe_availability(text) to anon, authenticated;

create or replace function public.training_session_counts(p_session_ids text[])
returns table (session_id text, signups integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.session_id, count(*)::integer
  from public.training_signups s
  where s.session_id = any (p_session_ids[1:100])
  group by s.session_id
$$;

revoke all on function public.training_session_counts(text[]) from public;
grant execute on function public.training_session_counts(text[]) to anon, authenticated;
