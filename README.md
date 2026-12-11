# CODE BLUE

Site-ul pentru CODE BLUE: Medical Engineering Innovation Hackathon.

## Cum pornești proiectul

Ai nevoie de [Node.js](https://nodejs.org) versiunea 20.9 sau mai nouă.

```bash
npm install
npm run dev
```

Apoi deschide http://localhost:3000.

## Baza de date (opțional)

Fără baza de date site-ul merge, dar înscrierile nu se salvează.

Ca să o conectezi, copiază `.env.example` în `.env.local`, completează cele două chei Supabase
și repornește `npm run dev`.

> **Atenție:** cu cheile completate, înscrierile ajung în baza de date reală, chiar și local.

## Versiunea de producție

```bash
npm run build
npm start
```
