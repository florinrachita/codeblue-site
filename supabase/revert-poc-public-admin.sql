-- Closes the database again after the proof of concept: only signed-in admins can read,
-- change and remove registrations. Run this in the Supabase SQL Editor when you set
-- ADMIN_LOGIN_REQUIRED = true in lib/admin.ts. (Also save it as a new file in
-- supabase/migrations/ to keep the history.)

drop policy if exists "POC: anyone can read registrations" on public.registrations;
drop policy if exists "POC: anyone can read participants" on public.participants;
drop policy if exists "POC: anyone can update registrations" on public.registrations;
drop policy if exists "POC: anyone can remove registrations" on public.registrations;
drop policy if exists "POC: anyone can add participants" on public.participants;
drop policy if exists "POC: anyone can remove participants" on public.participants;

revoke select, update, delete on public.registrations from anon;
revoke select, insert, delete on public.participants from anon;
