# CLAUDE.md — Projectregels voor KURK.

KURK. – Tussen Kurk & Kelder is een **persoonlijke** wijnapp voor één gebruiker (Jurgen):
digitale wijnkelder, sommelier en wijnencyclopedie. Pay-off: *Elke fles een verhaal.*
Geen SaaS, geen sociale functies, geen Vivino-kloon.

## Huidige vorm

KURK. is een **Claude-artifact** (`app/index.html`, slug `6290fa44-6a38-401f-a09c-fdc1bd03fd05`):
één HTML-pagina met de capabilities `db` (alleen eigenaar), `sample` (met foto's), `assets`,
`downloads` en `dictation`. Geen server, geen API-sleutels. Wijzigen = bestand aanpassen,
lokaal testen met een nagebootste `window.claude` en opnieuw publiceren naar dezelfde slug.
De documenten over Next.js/Supabase beschrijven een mogelijke latere eigen app.

## Lees eerst

- `docs/PROGRESS.md` — waar we zijn en wat de volgende stap is (altijd eerst lezen)
- `docs/ROADMAP.md` — fasen en acceptatiecriteria
- Bij inhoud/UX: `docs/PRODUCT.md`, `docs/DESIGN.md`
- Bij techniek/data: `docs/ARCHITECTURE.md`, `docs/DATAMODEL.md`, `docs/DECISIONS.md`
- Bij alles met AI of wijninformatie: `docs/AI.md`, `docs/SOURCES.md`

## Harde regels

1. **Geen verzonnen wijnfeiten.** Elk professioneel gegeven is een `fact` met herkomst
   (`source_fact · producer · critic · ai_estimate · personal`), scope en — behalve bij
   `ai_estimate`/`personal` — een `source_id`. Bron-URL's komen uitsluitend uit wat de
   web_search/web_fetch-tools werkelijk teruggaven. Verzwak de bronvalidator nooit om een test groen te krijgen.
2. **Onbekend is onbekend.** Geen standaardwaarden, geen placeholders die op feiten lijken.
3. **Geen scraping achter betaalmuren of logins**; respecteer `trusted_domains.fetch_allowed`.
4. **AI schrijft nooit direct naar de database**: altijd Zod-validatie + validator + (waar
   relevant) bevestiging door de gebruiker.
5. **Geheimen alleen server-side** (`import "server-only"`); nooit in client-bundels, logs of commits.
6. **RLS op elke tabel en bucket.** Nieuwe tabel = migratie + policy + test.
7. **Voorraad alleen via `inventory_events`.** Nooit een voorraadgetal overschrijven.
8. **De app moet zonder AI bruikbaar blijven** voor collectiebeheer.
9. **Persoonlijke correcties winnen** en worden bij heronderzoek nooit overschreven.
10. **Geen nieuwe afhankelijkheid** zonder regel in `docs/DECISIONS.md`.

## Stijl en ontwerp

- **De KURK. Brand Kit (`brand/`, zie `brand/BRAND.md`) is leidend.** Gebruik de SVG-logo's en iconen uit de kit;
  ontwerp geen nieuwe logo's en typ het logo niet na met een font. Kleuren komen uit `brand-tokens.css`.

- Interface volledig in het **Nederlands** (je-vorm, warm, precies). Code, identifiers en commits in het Engels.
- Volg `docs/DESIGN.md`: tokens uit `src/styles/tokens.css`; **geen** schaduwen, gradients,
  radius > 2px (behalve chips), emoji in de UI of wijnclichés. Oker nooit als tekstkleur.
- Nieuwe componenten eerst in `/stijlgids`.
- Mobiel eerst (iPhone, safe areas), daarna iPad en desktop.

## Techniek

- Next.js App Router, TypeScript strict, Tailwind v4, Supabase (`@supabase/ssr`), `@anthropic-ai/sdk`, Zod.
- Model via `KURK_AI_MODEL` (standaard `claude-opus-5-5`); adaptive thinking; effort per taak expliciet;
  controleer `stop_reason` vóór je de inhoud leest; log elk gebruik in `cellar.ai_usage`.
- Databasewijzigingen alleen via `supabase/migrations/*`; daarna types opnieuw genereren.
- Domeinlogica (drinkradar, voorraad, duplicaten, validator) puur en unit-getest in `src/lib/domain` en `src/lib/ai/validate`.

## Commando's (na M0)

```
pnpm dev            # lokale ontwikkeling
pnpm test           # vitest (unit + db met lokale supabase)
pnpm e2e            # playwright, AI gemockt (--trace off)
pnpm typecheck && pnpm lint
pnpm eval           # AI-evaluatie op testset — kost API-tegoed, alleen bewust draaien
supabase start | supabase db reset | supabase gen types
```

## Werkwijze

- Werk per mijlpaal; houd elke versie volledig bruikbaar (geen half afgemaakte functies op main).
- Draai na elke wijziging typecheck, lint en de relevante tests.
- Werk `docs/PROGRESS.md` bij aan het eind van elke sessie; leg keuzes vast in `docs/DECISIONS.md`.
- Twijfel over wijninhoud of bronbeleid → vraag het, gok niet.
- Wees kritisch: voorkom overengineering; ontwerp voor één enthousiaste wijnliefhebber.
