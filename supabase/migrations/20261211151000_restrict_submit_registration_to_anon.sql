-- Only the website (signed-out visitors, the anon role) needs to submit registrations.
revoke execute on function public.submit_registration(text, jsonb) from authenticated;
