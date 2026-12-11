-- CODE BLUE registrations.
--
-- registrations  one row per sign-up (a team of 1 to 4 people)
-- participants   the person who registered (position 0) and their teammates (1 to 3)
-- admins         Supabase Auth users who may read registrations in the admin panel
--
-- Security: row level security is on for every table and visitors (the anon role) get no
-- table access at all. The website saves a sign-up by calling submit_registration(), which
-- checks the data and inserts the team and its members in one transaction. Only admins can
-- read the data.

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  team_name text not null check (char_length(team_name) between 2 and 80),
  -- The form cannot be sent without ticking the consent box.
  consent_at timestamptz not null default now()
);

comment on table public.registrations is 'One row per CODE BLUE sign-up (a team of 1 to 4 people).';

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations (id) on delete cascade,
  -- 0 = the person who filled in the form, 1-3 = teammates in the order entered.
  position smallint not null check (position between 0 and 3),
  full_name text not null check (char_length(full_name) between 2 and 100),
  phone text not null check (phone ~ '^07[0-9]{8}$'),
  university text not null check (char_length(university) between 2 and 150),
  program text not null check (char_length(program) between 2 and 150),
  unique (registration_id, position),
  unique (registration_id, phone)
);

comment on table public.participants is 'People in a CODE BLUE registration: position 0 registered, 1-3 are teammates.';

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.admins is 'Supabase Auth users allowed to read registrations in the admin panel.';

alter table public.registrations enable row level security;
alter table public.participants enable row level security;
alter table public.admins enable row level security;

-- Visitors never touch the tables directly; signed-in users may only read (through the
-- policies below). Writes happen in submit_registration() or the Supabase dashboard.
revoke all on public.registrations, public.participants, public.admins from anon;
revoke insert, update, delete, truncate, references, trigger
  on public.registrations, public.participants, public.admins from authenticated;

-- True when the signed-in user is listed in public.admins.
create function public.is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

create policy "Users can see their own admin entry"
  on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Admins can read registrations"
  on public.registrations for select to authenticated
  using ((select public.is_admin()));

create policy "Admins can read participants"
  on public.participants for select to authenticated
  using ((select public.is_admin()));

-- Saves one sign-up. p_members is a JSON array of 1 to 4 objects
-- {full_name, phone, university, program}; the first one is the person registering.
-- The website validates everything first; the checks here and the table constraints are the
-- last line of defence, and any failure rolls the whole sign-up back.
create function public.submit_registration(p_team_name text, p_members jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
  member jsonb;
  member_position smallint := 0;
begin
  if p_members is null
    or jsonb_typeof(p_members) <> 'array'
    or jsonb_array_length(p_members) not between 1 and 4 then
    raise exception 'A team has 1 to 4 members.' using errcode = '22023';
  end if;

  insert into public.registrations (team_name)
  values (btrim(p_team_name))
  returning id into new_id;

  for member in select value from jsonb_array_elements(p_members) loop
    if jsonb_typeof(member) <> 'object' then
      raise exception 'Each member must be an object.' using errcode = '22023';
    end if;

    insert into public.participants (registration_id, position, full_name, phone, university, program)
    values (
      new_id,
      member_position,
      btrim(member ->> 'full_name'),
      member ->> 'phone',
      btrim(member ->> 'university'),
      btrim(member ->> 'program')
    );

    member_position := member_position + 1;
  end loop;

  return new_id;
end;
$$;

revoke execute on function public.submit_registration(text, jsonb) from public;
grant execute on function public.submit_registration(text, jsonb) to anon, authenticated;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
