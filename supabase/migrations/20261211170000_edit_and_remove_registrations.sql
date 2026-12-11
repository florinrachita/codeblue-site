-- Admins can change and remove registrations from the admin panel.
--
-- Both go through row level security: update_registration() runs with the caller's rights
-- (security invoker), so it only works for someone a policy allows. Removing a registration
-- also removes its participants (on delete cascade).

grant update (team_name), delete on public.registrations to authenticated;
grant insert, delete on public.participants to authenticated;

create policy "Admins can update registrations"
  on public.registrations for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can remove registrations"
  on public.registrations for delete to authenticated
  using ((select public.is_admin()));

create policy "Admins can add participants"
  on public.participants for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins can remove participants"
  on public.participants for delete to authenticated
  using ((select public.is_admin()));

-- Replaces a registration's team name and members in one step (all or nothing).
-- p_members has the same shape as in submit_registration(): 1 to 4 objects
-- {full_name, phone, university, program}, the person who registered first.
-- Raises P0002 when the registration does not exist or the caller may not change it.
create function public.update_registration(p_id uuid, p_team_name text, p_members jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  member jsonb;
  member_position smallint := 0;
begin
  if p_members is null
    or jsonb_typeof(p_members) <> 'array'
    or jsonb_array_length(p_members) not between 1 and 4 then
    raise exception 'A team has 1 to 4 members.' using errcode = '22023';
  end if;

  update public.registrations set team_name = btrim(p_team_name) where id = p_id;
  if not found then
    raise exception 'Registration not found.' using errcode = 'P0002';
  end if;

  delete from public.participants where registration_id = p_id;

  for member in select value from jsonb_array_elements(p_members) loop
    if jsonb_typeof(member) <> 'object' then
      raise exception 'Each member must be an object.' using errcode = '22023';
    end if;

    insert into public.participants (registration_id, position, full_name, phone, university, program)
    values (
      p_id,
      member_position,
      btrim(member ->> 'full_name'),
      member ->> 'phone',
      btrim(member ->> 'university'),
      btrim(member ->> 'program')
    );

    member_position := member_position + 1;
  end loop;
end;
$$;

revoke execute on function public.update_registration(uuid, text, jsonb) from public;
grant execute on function public.update_registration(uuid, text, jsonb) to anon, authenticated;
