-- Fix: on the live database the training sign-up policy was a broken
-- placeholder ("training: sign up", ALL, no condition) that refused every
-- « Je viens », and the cancel policy was still the old one from 0002.
-- Same rules as 0005_training_sessions.sql. Safe to run again.

-- Sign up for yourself, for a session that hasn't started (max 60 days
-- ahead), once your player profile exists.
drop policy if exists "training: sign up" on public.training_signups;
create policy "training: sign up" on public.training_signups
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and session_start > now()
    and session_start < now() + interval '60 days'
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()))
  );

-- Cancel your own sign-up before the session starts.
drop policy if exists "training: cancel" on public.training_signups;
create policy "training: cancel" on public.training_signups
  for delete to authenticated
  using ((select auth.uid()) = user_id and session_start > now());
