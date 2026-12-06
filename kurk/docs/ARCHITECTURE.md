# ARCHITECTURE — Technische keuzes

## 1. Uitgangspunten

Eén gebruiker, lage onderhoudslast, beheersbare kosten, data duurzaam en exporteerbaar, AI als
toevoeging (de app werkt ook zonder). Eenvoud gaat boven schaalbaarheid.

## 2. Getoetste voorkeur en alternatieven

| Laag | Keuze | Getoetste alternatieven | Waarom deze keuze |
|---|---|---|---|
| App | **PWA** | Native iOS (Swift), Expo | Eén codebase voor iPhone, iPad en desktop; geen App Store; camera via systeemkiezer is voldoende. Native heeft pas zin bij offline schrijven of NFC/widgets |
| Framework | **Next.js (App Router) + TypeScript strict** | SvelteKit, Vite-SPA + Edge Functions | Server-side API-routes voor geheime sleutels; `after()` voor achtergrondwerk; zeer goed ondersteund door Claude Code en Vercel |
| Styling | **Tailwind CSS v4** met tokens als CSS-variabelen | CSS Modules, vanilla-extract | Snelle iteratie; de tokens leven in één `tokens.css` |
| Database | **Supabase Postgres** | SQLite/Turso, PocketBase op een VPS, alleen lokaal | Echte relationele database, RLS, opslag en authenticatie in één; standaard Postgres maakt export en migratie triviaal. PocketBase vraagt serverbeheer; alleen lokaal is fragiel bij verlies van de telefoon |
| Opslag | **Supabase Storage** (privébucket) | Vercel Blob, S3 | Zit al in hetzelfde project; RLS-policies; signed URL's |
| Authenticatie | **Supabase Auth**, e-mail + **eenmalige code (OTP)**, registratie uit | Magic link, wachtwoord, passkey | Een magic link opent in Safari en níét in de geïnstalleerde PWA (andere opslagcontext); met een code blijf je in de app. Een passkey kan later |
| AI | **Claude API** (`@anthropic-ai/sdk`), standaard `claude-opus-5-5` | — | Multimodaal, websearch/webfetch met domeinbeperking, citaties, gestructureerde output |
| Hosting | **Vercel Hobby** | Netlify, Cloudflare | Persoonlijk, niet-commercieel gebruik past bij Hobby; functies tot 300 s |
| Achtergrond | **Takentabel in Postgres + `after()`** | Inngest, Trigger.dev, QStash, Supabase Edge Functions | Geen extra dienst; onderzoek is opgedeeld in stappen < 300 s die hervatbaar zijn |
| Zoeken | **Postgres `pg_trgm` + `unaccent`** | Algolia, Meilisearch | Een paar honderd wijnen; fuzzy matching op producent en cuvée is genoeg |
| Versiebeheer | **Privé GitHub-repo**, GitHub Actions (CI + back-up) | — | Standaard |

**Conclusie:** de voorkeursstack blijft staan. De belangrijkste aanpassingen: inloggen met een
eenmalige code in plaats van een magic link, geen wachtrijdienst, geen ORM, de systeemcamera in plaats van
`getUserMedia`, en toetsenborddictering in plaats van een eigen spraakfunctie.

## 3. Systeemoverzicht

```
 iPhone / iPad / Mac (PWA)
 ├─ Next.js client (React Server Components + kleine client-eilanden)
 ├─ Service worker: app-shell cache + offline-kopie collectie (IndexedDB, alleen-lezen)
 │
 ▼  HTTPS
 Vercel (Next.js server)
 ├─ Server Components: lezen via Supabase (sessie-cookie, RLS)
 ├─ Server Actions: mutaties (voorraad, proefnotities, correcties)
 ├─ Route handlers /api/ai/*   ← enige plek met ANTHROPIC_API_KEY
 │    identify · research/step · structure-note · (V2) sommelier
 │    └─ after(): vervolgstap van onderzoek na het antwoord
 │
 ├──────────────▶ Claude API (messages, web_search, web_fetch, vision, structured outputs)
 ▼
 Supabase
 ├─ Postgres (RLS op alle tabellen; schema's `library` en `cellar`)
 ├─ Storage: bucket `labels` (privé), `tasting-photos` (privé)
 └─ Auth: één gebruiker, registratie uit
 GitHub Actions
 ├─ CI: typecheck, lint, unit, integratie (lokale Supabase), e2e (Playwright, AI gemockt)
 └─ Wekelijks: pg_dump + opslagexport → versleuteld (age) → privé-artefact/repo
```

## 4. Scheiding kennisbibliotheek ↔ persoonlijke data

Twee Postgres-schema's (zie [DATAMODEL.md](./DATAMODEL.md)):
- **`library`**: producenten, wijnen, jaargangen (paspoorten), feiten, bronnen,
  onderzoeksruns, regio's en druiven. Herbruikbaar, onpersoonlijk, opnieuw te onderzoeken.
- **`cellar`**: aankopen (lots), voorraadgebeurtenissen, locaties, reserveringen, proefnotities,
  foto's, voorkeuren en AI-gebruik. Persoonlijk en onvervangbaar, dus de back-up heeft hier prioriteit.

Ook al is er één gebruiker, alle tabellen krijgen `owner_id` en RLS `owner_id = auth.uid()`.
Dat kost niets extra en betekent dat een uitgelekte anon-sleutel niets oplevert.

## 5. Achtergrondtaken voor onderzoek

```
research_runs: queued → identifying_domain → searching → extracting → validating → done | failed | needs_review
```
- Een route handler start of hervat **één stap** en plant de volgende met `after()`.
- Iedere stap is idempotent: zijn resultaat staat in `research_runs.steps` (jsonb), zodat herhalen veilig is.
- Een "veegtaak" bij het openen van de app (en een Vercel Cron, één keer per dag op Hobby) pakt
  vastgelopen runs op (`updated_at` > 10 min).
- De client volgt de voortgang via Supabase Realtime op `research_runs` (of door elke 5 s te pollen
  als terugvaloptie).
- Bulkonderzoek, zoals de eerste invoer, kan via de **Batch API** (−50%) als die websearch
  ondersteunt (*te verifiëren*); anders sequentieel met een wachtrij in dezelfde tabel.

## 6. Afbeeldingen

- Systeemcamera via `<input type="file" accept="image/*" capture="environment">`.
- In de browser verkleinen naar maximaal 1600px langste zijde, JPEG q≈0,82 (±250–350 kB).
  Dat is goed voor de leesbaarheid van het etiket en voor de tokenkosten van vision.
  EXIF-oriëntatie corrigeren en locatie-EXIF verwijderen.
- Uploaden naar de privébucket; weergave via signed URL's; Next/Image met eigen loader.
- *Te verifiëren in M3:* levert iOS altijd JPEG of soms HEIC? Bij HEIC zetten we het om via canvas.

## 7. Offline en PWA

- Manifest, icons en een splash in crème/bordeaux; `display: standalone`.
- Service worker (Serwist of een handgeschreven worker): app-shell cachen; laatst gesynchroniseerde
  collectie en paspoorten (zonder volledige verdiepingstekst) in IndexedDB voor alleen-lezen.
- Offline: een banner "Offline — je ziet je kelder van <tijd>"; schrijfacties zijn uitgeschakeld
  met uitleg. *Na V1:* een outbox voor "fles openen" als dat in de praktijk nodig blijkt.

## 8. Beveiliging en privacy

- `ANTHROPIC_API_KEY` en `SUPABASE_SERVICE_ROLE_KEY` alleen in server-modules (`import "server-only"`).
- Registratie uitgeschakeld in Supabase; daarnaast staat het eigen e-mailadres op een allowlist in de
  server-middleware.
- RLS op elke tabel en elke bucket; een integratietest bewijst dat de anon-rol niets kan lezen.
- Rate limiting op `/api/ai/*` per sessie + budgetcontrole (`cellar.ai_usage`).
- Geen analytics van derden; foutlogging naar de Vercel-logs.
- Export en back-up: zie §10.

## 9. Test- en verificatiestrategie

| Laag | Gereedschap | Wat |
|---|---|---|
| Typen & lint | `tsc --strict`, ESLint | Altijd groen in CI |
| Unit | Vitest | Drinkradar-regels, voorraadberekening uit gebeurtenissen, duplicaatnormalisatie, Zod-schema's, **bronvalidator** (verworpen URL's/citaten), formattering |
| Database | Vitest + lokale Supabase (`supabase start`) | Migraties schoon toepasbaar; RLS: anon ziet niets; triggers en views (voorraad, radar) |
| AI-contract | Vitest met opgenomen API-antwoorden (fixtures) | Parsing, foutafhandeling, `pause_turn`, `refusal`, `max_tokens`, lege zoekresultaten |
| End-to-end | Playwright, iPhone-viewport, AI gemockt | Kernflows: inloggen met code → scannen → bevestigen → opslaan → paspoort → fles openen → proefnotitie → export |
| Visueel | Playwright-screenshots van `/stijlgids` en vijf hoofdschermen | Regressie op het design system |
| **AI-evaluatie** | Script, handmatig gestart (kost geld) | **Testset van ±25 eigen etiketfoto's** met de juiste identiteit → nauwkeurigheid top-1/top-3. **±10 wijnen met een handmatig gecontroleerd paspoort** → % feiten met geldige bron, nul verzonnen URL's, juiste scope, juiste jaargang |
| Toegankelijkheid | axe in Playwright | Contrast, labels, focus |
| Handmatig | Checklist per release op een echte iPhone (geïnstalleerde PWA) | Camera, inloggen, offline, safe areas, dicteren |

CI draait alles behalve de AI-evaluatie. Die draait bij promptwijzigingen en modelwissels,
met het resultaat in `docs/evals/`.

## 10. Back-up en export

1. **In de app:** "Exporteer alles" → ZIP met `kurk-export.json` (volledig, geversioneerd schema),
   CSV's (collectie, voorraad, proefnotities) en alle foto's.
2. **Automatisch:** een wekelijkse GitHub Action draait `pg_dump` + een download van de buckets,
   versleutelt met `age` (sleutel alleen bij jou) en bewaart het resultaat als artefact of in een
   aparte privérepository. Met Supabase Pro komen daar de dagelijkse back-ups bij.
3. **Herstel:** een gedocumenteerde en één keer getest procedure (in M7): een nieuw Supabase-project,
   migraties draaien, dump terugzetten, opslag uploaden.

## 11. Afhankelijkheden (doel: minimaal)

`next`, `react`, `@supabase/ssr`, `@supabase/supabase-js`, `@anthropic-ai/sdk`, `zod`,
`tailwindcss`, `@radix-ui/react-dialog` (sheets/dialogen), `lucide-react`, `serwist` (of eigen
service worker), `jszip` (export). Dev: `vitest`, `@playwright/test`, `supabase` CLI, `eslint`,
`prettier`. Elke nieuwe afhankelijkheid wordt in DECISIONS.md vastgelegd.

## 12. Mappenstructuur (na goedkeuring)

```
kurk/
├── CLAUDE.md  README.md
├── docs/            PRODUCT · DESIGN · ARCHITECTURE · DATAMODEL · SOURCES · AI · ROADMAP · DECISIONS · PROGRESS · PLAN
├── src/
│   ├── app/         (tabs)/vandaag · kelder · scan · sommelier · ontdek · wijn/[id] · stijlgids · api/ai/*
│   ├── components/  ui/ (basis) · wine/ (paspoort, radar, structuur) · layout/
│   ├── lib/
│   │   ├── db/        queries, types (gegenereerd)
│   │   ├── ai/        client.ts (server-only) · prompts/ · schemas/ · validate/
│   │   ├── domain/    drinkradar.ts · inventory.ts · dedupe.ts · facts.ts
│   │   └── images/
│   └── styles/      tokens.css · globals.css
├── supabase/        migrations/ · seed.sql · config.toml
├── tests/           unit/ · db/ · e2e/ · fixtures/ · evals/
└── public/          manifest, icons, fonts
```
