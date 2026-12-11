-- PROOF OF CONCEPT ONLY: the admin panel has no sign-in for now, so anyone may also change
-- and remove registrations. Undo with supabase/revert-poc-public-admin.sql.

grant update (team_name), delete on public.registrations to anon;
grant insert, delete on public.participants to anon;

create policy "POC: anyone can update registrations"
  on public.registrations for update to anon
  using (true)
  with check (true);

create policy "POC: anyone can remove registrations"
  on public.registrations for delete to anon
  using (true);

create policy "POC: anyone can add participants"
  on public.participants for insert to anon
  with check (true);

create policy "POC: anyone can remove participants"
  on public.participants for delete to anon
  using (true);
