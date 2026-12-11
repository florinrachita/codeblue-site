# CODE BLUE: cum pornești proiectul

Site-ul pentru CODE BLUE: Medical Engineering Innovation Hackathon (Next.js + Supabase).
Documentația completă, în engleză, este în [README.md](README.md).

## De ce ai nevoie

- [Node.js](https://nodejs.org) versiunea 20.9 sau mai nouă (verifici cu `node -v`)
- Opțional: cheile proiectului Supabase, ca înscrierile să fie salvate în baza de date

## Pornire rapidă

În folderul proiectului, rulează:

```bash
npm install
npm run dev
```

Apoi deschide în browser: http://localhost:3000

## Cu sau fără baza de date

**Fără chei Supabase** site-ul merge normal, doar că:

- înscrierile nu se salvează, ci apar doar în terminal;
- pagina `/admin` arată că baza de date nu este conectată.

**Cu baza de date:**

1. Copiază fișierul `.env.example` și redenumește copia în `.env.local`.
2. Completează în `.env.local` cele două valori din Supabase (**Project Settings → API**):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. Repornește serverul (`Ctrl + C`, apoi din nou `npm run dev`).

> **Atenție:** cu cheile completate, orice înscriere trimisă de pe calculatorul tău ajunge în
> baza de date reală, chiar și când rulezi local.

## Versiunea de producție

```bash
npm run build
npm start
```

Site-ul pornește tot la http://localhost:3000. Pe serverul de producție, cheile Supabase se
setează în setările găzduirii (aceleași nume ca în `.env.example`).

## Comenzi utile

| Comandă | Ce face |
| --- | --- |
| `npm run dev` | pornește site-ul pentru dezvoltare (se actualizează singur la modificări) |
| `npm run build` | construiește versiunea de producție și verifică erorile |
| `npm start` | pornește versiunea construită cu `npm run build` |
| `npm run typecheck` | verifică doar erorile de TypeScript |

## Panoul de administrare

Linkul **Admin** din bara de sus duce la `/admin`. Acolo vezi toate echipele înscrise, le
poți edita sau șterge și poți descărca lista în format Excel sau CSV.

> **Important:** momentan panoul este deschis oricui, fără autentificare (proof of concept).
> Înainte de înscrierile reale, autentificarea trebuie repornită. Pașii sunt în
> [README.md](README.md), la secțiunea „Database and admin panel”.

## Unde modifici conținutul

Aproape toate textele, datele și linkurile site-ului sunt în `lib/data.ts`.
