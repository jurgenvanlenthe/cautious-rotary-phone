# DATAMODEL — Entiteiten, relaties en bronherleidbaarheid

Postgres (Supabase). Twee schema's: **`library`** (wijnkennis, herbruikbaar) en **`cellar`**
(persoonlijk). Alle tabellen hebben `id uuid`, `owner_id uuid`, `created_at`, `updated_at` en
RLS `owner_id = auth.uid()`.

## 1. Overzicht

```
library                                             cellar
───────                                             ──────
regions ◀──┐                                        locations (boom)
grapes     │                                           ▲
producers ─┼──▶ wines ──▶ wine_vintages ◀────────── lots ──▶ inventory_events
   ▲       │      ▲         (= paspoort)              │            │
   │       └──────┘            ▲   ▲                  ▼            ▼
   │                           │   │             reservations   tastings ──▶ tasting_photos
 facts ───────────────────────┘   │
   │  (subject: producer | wine | wine_vintage | region | grape)
   ▼                               │
 sources ◀── research_runs ────────┘
                                                   label_photos (→ wine_vintage / lot)
                                                   critic_refs (handmatig → sources + facts)
                                                   ai_usage · settings · trusted_domains
```

## 2. `library`

### producers
| kolom | type | opmerking |
|---|---|---|
| name | text | "R. López de Heredia Viña Tondonia" |
| name_normalized | text | lowercase, zonder accenten of rechtsvorm; trigram-index |
| country, region_id | text, fk | |
| official_domain | text null | bevestigd producentdomein; wordt per wijn aan de allowlist toegevoegd |
| domain_status | enum | `unknown · proposed · confirmed · none` |

### wines (de cuvée, over jaargangen heen)
| kolom | type | opmerking |
|---|---|---|
| producer_id | fk | |
| name | text | "Viña Tondonia" |
| cuvee / classification | text null | "Reserva", "1er Cru Les Clos", "Riserva" |
| appellation | text | "Rioja DOCa" |
| region_id | fk null | |
| color | enum | `red · white · rose · orange · sparkling · fortified · sweet` |
| identity_key | text unique | `norm(producer)|norm(name)|norm(cuvee)` → duplicaatcontrole |

### wine_vintages (het **wijnpaspoort**)
| kolom | type | opmerking |
|---|---|---|
| wine_id | fk | |
| vintage | int null | `null` + `is_nv=true` voor NV; `vintage_unknown=true` als het onbekend is |
| unique(wine_id, vintage, is_nv) | | duplicaatbescherming |
| research_status | enum | `not_researched · queued · running · done · needs_review · failed` |
| passport | jsonb | **afgeleide snapshot** van actieve feiten voor snel lezen; opnieuw opgebouwd na elke wijziging aan de feiten |
| passport_version | int | |
| hero_photo_id | fk null | |

### facts (**hart van de bronherleidbaarheid**)
Elk inhoudelijk gegeven is een rij. Het paspoort is een weergave van deze rijen.

| kolom | type | opmerking |
|---|---|---|
| subject_type | enum | `producer · wine · wine_vintage · region · grape` |
| subject_id | uuid | |
| field | text | uit een vaste lijst, bijv. `grapes`, `body`, `acidity`, `tannin`, `sweetness`, `oak`, `aromas`, `serving_temp`, `decant`, `glass`, `pairings`, `drink_window`, `aging_advice`, `history`, `terroir`, `soil`, `climate`, `vinification`, `oak_regime`, `vintage_character`, `critic_note`, `character_summary` … |
| value | jsonb | gevalideerd met een Zod-schema per `field` |
| value_text_nl | text | Nederlandstalige weergave (eigen samenvatting, geen overname) |
| provenance | enum | `source_fact · producer · critic · ai_estimate · personal` |
| scope | enum | `this_vintage · this_wine · producer · appellation · region_general · style_general` |
| source_id | fk null | **verplicht** bij `source_fact`, `producer` en `critic`; verboden bij `ai_estimate` |
| cited_text | text null | letterlijk fragment uit de bron (kort; gecontroleerd tegen de opgehaalde tekst) |
| basis | text null | bij `ai_estimate`: de onderbouwing en welke feiten zijn gebruikt |
| confidence | enum | `high · medium · low` |
| status | enum | `active · superseded · rejected` |
| research_run_id | fk null | welke run het feit leverde |
| created_by | enum | `ai · user` |

**Regels (database-constraints + applicatievalidatie):**
- `CHECK`: `provenance in ('source_fact','producer','critic') ⇒ source_id is not null`.
- `CHECK`: `provenance = 'ai_estimate' ⇒ source_id is null and basis is not null`.
- `provenance = 'personal'` (jouw correctie) wint altijd in de weergave en wordt bij opnieuw
  onderzoeken niet overschreven.
- Meerdere actieve feiten per veld mogen naast elkaar bestaan (bijv. twee critici); de weergave
  kiest volgens de rangorde *personal > source_fact(this_vintage) > producer(this_vintage) >
  critic > source_fact(breder) > ai_estimate*.
- "Onbekend" = geen actief feit. Daarvoor bestaat geen nepwaarde.

### sources
| kolom | type | opmerking |
|---|---|---|
| url | text | genormaliseerd (zonder tracking-parameters); unique |
| domain | text | |
| title | text | |
| source_type | enum | `producer · official_body · appellation_register · critic_publication · reference_work · education · other_approved` |
| author | text null | |
| published_at | date null | |
| accessed_at | timestamptz | raadpleegdatum |
| applies_to_wine_id / applies_to_vintage | fk null / int null | waar de bron over gaat (null = algemeen) |
| access | enum | `public · user_subscription` (handmatig) |
| content_hash | text | hash van de opgehaalde tekst (om wijziging te zien; de tekst zelf bewaren we niet volledig) |
| excerpt_store | jsonb | alleen de geciteerde fragmenten (kort), niet de hele pagina |
| found_via | enum | `web_search · web_fetch · manual` |

### research_runs
| kolom | type | opmerking |
|---|---|---|
| wine_vintage_id | fk | |
| status, step | enum | zie ARCHITECTURE §5 |
| steps | jsonb | per stap: input, output-ID's, tokens en zoekopdrachten |
| model, prompt_version | text | reproduceerbaarheid |
| allowed_domains | text[] | de daadwerkelijk gebruikte allowlist |
| retrieved_urls | text[] | **alle URL's die de tools echt teruggaven** — de validator accepteert alleen deze |
| rejected | jsonb | verworpen feiten + reden (voor de transparantie en voor tuning) |
| cost_usd | numeric | |

### regions, grapes
Een lichte referentiestructuur (land › regio › subregio/appellatie; druif met synoniemen). Wordt
gevuld zodra wijnen ernaar verwijzen; beschrijvende inhoud zijn ook `facts`. In V3 is dit de basis van de atlas.

### trusted_domains (bronnenbibliotheek)
`domain`, `source_type`, `tier` (A–D, zie SOURCES.md), `fetch_allowed bool`, `notes`. Door jou te
beheren in Instellingen. Een producentdomein wordt per wijn toegevoegd en hoeft hier niet in te staan.

## 3. `cellar`

### locations
`name`, `parent_id` (boom: "Thuis › Klimaatkast › Plank 3"), `conditions` (enum: `climate_controlled ·
cellar · room · fridge · unknown`; telt mee in de drinkradar), `sort`.

### lots (een aankoop / partij)
| kolom | type | opmerking |
|---|---|---|
| wine_vintage_id | fk | |
| bottle_size_ml | int | 375 / 750 / 1500 / … |
| quantity_purchased | int | |
| price_per_bottle, currency | numeric, text | |
| purchased_at | date | |
| supplier | text | met suggesties |
| location_id | fk null | standaardlocatie van deze partij |
| story | text null | waarom gekocht, waar, bij wie |
| intended_for | text null | "Voor de 50e van …", "Niet voor 2030" |

### inventory_events (bron van waarheid voor de voorraad)
| kolom | type | opmerking |
|---|---|---|
| lot_id | fk | |
| type | enum | `purchase · opened · gifted · broken · corked · removed · correction · moved` |
| quantity_delta | int | +/− |
| occurred_at | timestamptz | |
| to_location_id | fk null | bij `moved` |
| tasting_id | fk null | bij `opened` |
| note | text null | |

Voorraad = `sum(quantity_delta)` per lot. Een view `cellar.stock` levert de voorraad per lot,
per wijnjaargang en per locatie. Gebeurtenissen worden nooit verwijderd; een correctie is een nieuwe gebeurtenis.

### reservations
`wine_vintage_id` of `lot_id`, `quantity`, `reason`, `until` (datum, optioneel). De drinkradar en
(in V2) de sommelier slaan gereserveerde flessen over; bij het openen verschijnt een waarschuwing.

### tastings (proefboek)
| kolom | type | opmerking |
|---|---|---|
| wine_vintage_id | fk | ook zonder lot (geproefd bij een restaurant of vrienden) |
| lot_id | fk null | |
| tasted_at | date | |
| score | numeric(3,1) | 1–10 |
| notes_raw | text | je eigen tekst, ongewijzigd |
| notes_structured | jsonb | AI-structuur (aroma's, structuur, oordeel); `approved bool` |
| food, occasion, company | text | |
| value_for_money | enum | `low · fair · high` |
| buy_again | enum | `yes · maybe · no` |

### tasting_photos, label_photos
`storage_path`, `width`, `height`, `kind` (`front · back · other`), fk naar tasting /
wine_vintage / lot.

### critic_refs (handmatig, uit je eigen abonnementen)
Maakt een `sources`-rij (`access = user_subscription`) en een `facts`-rij (`provenance = critic`)
aan. Velden: criticus, publicatie, score + schaal, drinkvenster van de criticus, eigen korte
samenvatting, link, datum. Alleen voor privégebruik, nooit opgenomen in een export om te delen.

### ai_usage
`occurred_at`, `purpose` (`identify · research · extract · structure_note · sommelier`), `model`,
`input_tokens`, `output_tokens`, `cache_read_tokens`, `web_searches`, `cost_usd`,
`research_run_id`. Het maandtotaal wordt vergeleken met `settings.ai_monthly_budget`.

### settings
Eén rij: `ai_monthly_budget`, `default_location_id`, `default_supplier`, `allow_ai_estimates`
(bool; zie open vraag 1), `preferred_units`.

## 4. Drinkradar (afgeleid, niet opgeslagen)

Invoer: het `drink_window`-feit van de jaargang (`from`, `peak_from`, `peak_to`, `to`,
`confidence`, `provenance`), het huidige jaar en de locatieconditie.

```
geen venster                                  → Onbekend
jaar < from                                   → Nog bewaren
from ≤ jaar < peak_from                       → Drinkbaar
peak_from ≤ jaar ≤ peak_to                    → Waarschijnlijk optimaal
  └ en (peak_to − jaar ≤ 1 of laatste 25% van het venster) → Binnenkort overwegen
peak_to < jaar ≤ to                           → Binnenkort overwegen
jaar > to                                     → Mogelijk over de piek
```
- Een slechte bewaarconditie (`room`) schuift `peak_to` en `to` 20% naar voren, en de UI zegt dat ook.
- Een venster met alleen `from–to` wordt gelezen als: optimum = middelste 50%.
- De categorienamen zijn bewust voorzichtig geformuleerd; de UI toont altijd de herkomst.

## 5. Duplicaatdetectie

1. `identity_key` exact → dezelfde wijn. Dan de jaargang exact → dezelfde jaargang ⇒ **alleen een nieuw lot**.
2. Anders trigram-gelijkenis op producent (> 0,6) + naam/cuvée (> 0,5) → "Bedoel je …?"
3. Normalisatie: kleine letters, zonder accenten, zonder "Château/Domaine/Bodegas/Weingut/Tenuta"
   als voorvoegsel en zonder rechtsvormen; synoniemen in een kleine tabel.

## 6. Exportschema

`kurk-export.json` = `{ schema_version, exported_at, library: {...}, cellar: {...} }` met alle
tabellen als arrays; foto's als relatieve paden in de ZIP. Een importscript in dezelfde versie
moet een export volledig kunnen terugzetten (getest in M7).
