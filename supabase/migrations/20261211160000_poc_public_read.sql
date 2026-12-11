-- PROOF OF CONCEPT ONLY: the admin panel has no sign-in for now (ADMIN_LOGIN_REQUIRED = false
-- in lib/admin.ts), so anyone may READ registrations. Writing, changing and deleting stay
-- blocked for visitors; sign-ups still go through submit_registration().
-- Undo with supabase/revert-poc-public-admin.sql before real participants sign up.

grant select on public.registrations, public.participants to anon;

create policy "POC: anyone can read registrations"
  on public.registrations for select to anon
  using (true);

create policy "POC: anyone can read participants"
  on public.participants for select to anon
  using (true);
