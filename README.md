# CODE BLUE: Medical Engineering Innovation Hackathon

Website for the CODE BLUE: Medical Engineering Innovation Hackathon.

🇷🇴 Pe scurt, în română, cum pornești proiectul: [README.ro.md](README.ro.md)

Organizer: LSTGM. University: UMFST. City: Târgu Mureș. Dates, the registration deadline and the
announcement link are still `[PLACEHOLDERS]` in `lib/data.ts` until they are confirmed.

Next.js (App Router) + TypeScript + plain CSS. Pages: `/`, `/register`, `/schedule`, `/faq`,
`/partners`, `/organizers`, plus `/admin` for organizers. Schedule, FAQ, Partners and Organizers
are empty for now (a title and a placeholder panel). Registrations are stored in Supabase.

## Run it

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

**The database is optional for local work.** Without the Supabase keys in `.env.local` the whole
site still runs: the form works as usual, but each sign-up is only printed in the terminal (not
saved), and `/admin` says the database is not connected. With the keys (see
[Database and admin panel](#database-and-admin-panel)) sign-ups are saved to the real database,
even from `npm run dev`.

Production:

```bash
npm run build
npm start
```

Before deploying:

1. **Add the share image**: `public/banner.jpg`, the Open Graph / social share image
   (1200×630 recommended). It is not included in the repo.
2. **Set the site URL** so share images get absolute links. Copy `.env.example` to `.env.local`
   (or set it in your host's settings): `NEXT_PUBLIC_SITE_URL=https://your-domain`
3. **Set the Supabase keys** in your host's settings (same names as in `.env.example`). A
   production build without them shows visitors an error instead of pretending a sign-up was saved.
4. **Turn the admin sign-in back on** (it is open to anyone during the proof of concept),
   create the admin accounts and turn off public sign-ups (see
   [Database and admin panel](#database-and-admin-panel)).

## Where to edit content

Almost everything is in **`lib/data.ts`**:

| What                                              | Where in `lib/data.ts` |
| ------------------------------------------------- | ---------------------- |
| Organizer, university, dates, city, deadline, links | `event`              |
| LSTGM and UMFST logos above the home page title   | `organizationLogos`    |
| The four "vital sign" tiles on the home page      | `vitals`               |
| The consent sentence on the registration form     | `consentText`          |
| Text on the empty Schedule / FAQ / Partners / Organizers pages | `emptyPages` |
| Header navigation                                 | `navLinks`             |
| Page description for search engines / sharing     | `site`                 |

Placeholders like `[DATES]` mark content that is not confirmed yet. Search the project for `[`
to find them all. A link that is still a placeholder is shown as plain text (not clickable) and
becomes a real link once you fill it in.

To give one of the empty pages real content, replace the `<PagePlaceholder … />` in its
`app/<page>/page.tsx` with your own markup.

### Organization logos

`public/logos/lstgm.png` and `public/logos/umfst.png` are white-on-transparent cut-outs taken
from the event banner. They are small (about 128px), so they look soft on high-resolution
screens. Replace them with the official artwork (same file names, white on transparent, PNG or
SVG) and update `width`/`height` in `organizationLogos` to match the new files.

## Registration form

- Form UI: `app/register/RegisterForm.tsx`
- API route: `app/api/register/route.ts` (`POST /api/register`)
- Validation rules and error messages: `lib/validation.ts` (used by both the browser and the server;
  the server check is the one that counts)

Fields: full name, phone number, university, study program and year, team name, number of
teammates (0 to 3, so teams have at most 4 people) and the consent checkbox. For each teammate
the form asks for the same four details as for the person registering; the boxes appear as the
number is chosen. Only the teammates shown are checked and saved, and every phone number in a team
must be different. The team size limit is `MAX_TEAMMATES` in `lib/validation.ts`.

`saveRegistration()` in `app/api/register/route.ts` saves the team and all its members in
one step (all or nothing). If saving fails, the visitor sees an error message instead of the
success screen.

The route accepts JSON (normal case) and plain form posts (works with JavaScript disabled).
It includes a hidden honeypot field (`website`): submissions that fill it are answered with
success but never saved.

## Database and admin panel

Registrations are stored in the Supabase project `codeblue-site`. The keys go in `.env.local`
(locally) or your host's settings (production); see `.env.example`. Only the URL and the
**publishable** key are used. They are safe to expose, because the database rules decide what
they can do. Never put the `service_role` / secret key in this project.

**Tables** (`supabase/migrations/` holds the SQL that created them):

| Table | Contents |
| --- | --- |
| `registrations` | one row per sign-up: team name, time of sign-up, time of consent |
| `participants` | the people in a sign-up: position 0 registered, 1 to 3 are teammates |
| `admins` | the accounts allowed into the admin panel |

**Who can do what:**

- Visitors can only submit a registration, through the `submit_registration()` database
  function. They cannot read, change or delete anything. The database itself also checks the
  phone format, lengths, team size (1 to 4) and that phones in a team are different.
- Admins can read, edit and remove registrations, and download them. (During the proof of
  concept, anyone can; see below.)

**Admin panel (`/admin`):**

> **Proof of concept: the admin panel is currently open to anyone, with no sign-in.** Anyone
> who opens `/admin` (or uses the publishable key) can read, edit and remove every
> registration, including phone numbers. Before real participants sign up, turn the sign-in
> back on:
>
> 1. In `lib/admin.ts`, set `ADMIN_LOGIN_REQUIRED = true`.
> 2. In the Supabase SQL Editor, run `supabase/revert-poc-public-admin.sql`. Without this step
>    anyone can still read and change the data through the database API, even with the
>    sign-in back.
> 3. Create the admin accounts as described below.

The Admin link is at the right of the top bar. The panel shows every team with its members
and totals at the top. The page is hidden from search engines. Admins can:

- **Edit** a team (`/admin/teams/<id>`): the same fields and checks as the registration form.
  Changing the number of teammates adds or removes people from the team.
- **Remove** a team and everyone in it. "Remove" first asks for confirmation; it cannot be
  undone.
- **Download Excel** (`.xlsx`) or **Download CSV**: one row per person, with the diacritics and
  the phones' leading zeros intact. The Excel file has a frozen header row and filters.

To add an admin:

1. Supabase dashboard → **Authentication → Users → Add user → Create new user**. Enter their
   email and a password and tick **Auto Confirm User**. They sign in with these at `/admin`.
2. Supabase dashboard → **SQL Editor**, run (with their email):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'organizer@example.com';
   ```
   Someone who can sign in but is not in `admins` sees "No admin access" and no data.

To remove an admin: `delete from public.admins where user_id = (select id from auth.users where email = '...');`
(or delete the user under Authentication → Users).

**Recommended:** turn off public sign-ups in Supabase (**Authentication → Sign In / Providers →
"Allow new users to sign up"**), so only accounts you create can exist. Strangers could not see
any data anyway, but this keeps the user list clean.

Code: `lib/supabase/` (clients, settings, generated types), `lib/admin.ts` (admin check and
queries), `app/admin/` (page, sign-in form, sign-in/out, CSV export), `proxy.ts` (keeps the admin
signed in). If you change the tables, regenerate `lib/supabase/database.types.ts`.

## Design

- Colors, spacing and all styles: `app/globals.css` (CSS variables at the top)
- Fonts: Space Grotesk and JetBrains Mono, loaded in `app/layout.tsx`
- CODE ♡ BLUE wordmark (home page title): `components/CodeBlueLogo.tsx`, styled under `.logo`
  in `globals.css`. It uses the page font, so it scales with the title's font size. If you change
  the wording or the heart, re-measure its width in em and update `--logo-em` on `.hero__title`
  (it keeps the wordmark on one line on narrow phones).
- ECG line: `components/EcgLine.tsx`. Its one-time draw-in animation is in `globals.css`
  (`.ecg__line`) and is turned off for users who prefer reduced motion. If you change the
  heartbeat shape or count, re-check the `--ecg-length` formula next to it.
- Footer year: `components/CurrentYear.tsx`. It is never hardcoded: the build year is rendered
  first and the visitor's browser updates it to the current year, so it stays correct without
  rebuilding the site.
- Favicon: `app/icon.svg`. `app/favicon.ico` and `app/apple-icon.png` are PNG renders of it
  for older browsers and iOS. Regenerate them if you change the SVG.

## Project structure

```
app/
  layout.tsx              shared header, footer, fonts, default metadata
  page.tsx                home
  register/page.tsx       registration page (form + key dates card)
  register/RegisterForm.tsx
  schedule/, faq/, partners/, organizers/   empty pages (PagePlaceholder)
  admin/                  admin panel: page, SignInForm, actions (sign in/out), export/ (CSV)
  api/register/route.ts   form submission endpoint (saves to Supabase)
  globals.css
components/               Header, Footer (with CurrentYear), CodeBlueLogo, EcgLine, VitalTiles,
                          PagePlaceholder, SmartLink
lib/
  data.ts                 all editable content
  validation.ts           registration validation
  metadata.ts             per-page titles / Open Graph helper
  admin.ts                admin check and registration queries
  supabase/               Supabase clients, settings and database types
proxy.ts                  refreshes the admin sign-in session
supabase/migrations/      database tables and rules (SQL)
public/logos/             lstgm.png, umfst.png (replace with official files)
public/banner.jpg         share image (add this)
```
