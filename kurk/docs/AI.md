# AI — Gedrag, prompts, gestructureerde output en bronvalidatie

## 1. Uitgangspunten

- **Claude API**, model in configuratie (`KURK_AI_MODEL`, standaard `claude-opus-5-5`).
  Wijzigen alleen na een evaluatierun (ARCHITECTURE §9).
- `thinking: {type: "adaptive"}`; effort per taak expliciet (Opus 5.5 heeft standaard `medium`).
- Streaming voor lange verzoeken; `.finalMessage()` waar we geen tussenresultaten tonen.
- Controleer altijd `stop_reason` (`refusal`, `max_tokens`, `pause_turn`) vóór het lezen van de inhoud;
  `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`) staat aan voor weigeringen.
- Prompt-caching: systeemprompts en de bronnenlijst staan vooraan en zijn stabiel.
- Elke aanroep wordt gelogd in `cellar.ai_usage`; boven het budget wordt nieuw onderzoek gepauzeerd
  (identificatie en handmatig blijven werken).
- **De AI schrijft nooit rechtstreeks naar de database.** De output gaat altijd eerst door
  Zod-validatie en door de bronvalidator.

## 2. Taken

| Taak | Model / effort | Tools | Output |
|---|---|---|---|
| `identify` — etiket lezen | Opus 5.5 / low | geen (vision) | Gestructureerd (`output_config.format`): kandidaten |
| `resolve_domain` — producentdomein | Opus 5.5 / low | `web_search` (onbeperkt, `max_uses: 3`) | Voorstel domein + bewijs; jij of een heuristiek bevestigt |
| `research` — dossier opbouwen | Opus 5.5 / high | `web_search_20260318` + `web_fetch_20260318` met `allowed_domains` = vertrouwd ∪ producentdomein; `max_uses` 8/6 | Tekst met **citaties** (het dossier) |
| `extract` — dossier → feiten | Opus 5.5 / medium | geen | Gestructureerd: feiten met `source_ref` en `cited_text` |
| `estimate` — afgeleide inschattingen | Opus 5.5 / medium | geen | Gestructureerd: drinkvenster/structuur met `basis` en `confidence` |
| `structure_note` — proefnotitie | Opus 5.5 / low | geen | Gestructureerd: aroma's, structuur, oordeel — alleen uit jouw tekst |
| `sommelier` (V2) | Opus 5.5 / medium–high | eigen tools: `search_cellar`, `get_passport`, `get_tastings`, `get_preferences` | Tekst + verwijzingen naar flessen |

**Waarom `research` en `extract` gescheiden zijn:** citaties (de garantie dat een zin uit een bron
komt) zijn **niet** te combineren met `output_config.format`. Daarom (1) maakt `research` een
geciteerd dossier, en (2) zet `extract` dat om in strikte JSON. Elk feit verwijst naar een
citatie-ID uit stap 1. Dit is de kern van "verzin geen bronnen".

## 3. Promptontwerp (samengevat; volledige prompts in `src/lib/ai/prompts/`, geversioneerd)

### 3.1 Systeemprompt (gedeeld)
> Je bent de onderzoeksredactie van KURK., een persoonlijk wijnarchief. Je werkt als een
> zorgvuldige wijnjournalist met sommelierskennis. Feiten zonder bron bestaan voor jou niet.
> Als iets niet in de aangeleverde of opgehaalde bronnen staat, zeg je dat het onbekend is.
> Je onderscheidt steeds: wat de producent zegt, wat onafhankelijke bronnen vaststellen, wat
> een criticus vindt en wat jij afleidt. Je schrijft in helder, warm Nederlands zonder
> superlatieven en zonder marketingtaal. Je neemt geen proefnotities van critici over; je
> vat feiten samen in eigen woorden.

### 3.2 `identify`
Invoer: 1–3 foto's + eventueel een tekstnotitie + de 20 meest gelijkende bestaande wijnen uit de
bibliotheek (namen, voor een match). Opdracht: lees **alleen wat op het etiket staat**
(`label_text` letterlijk), leid daaruit producent, wijn, cuvée, appellatie, jaargang, land en
kleur af, en geef per veld aan of het gelezen of afgeleid is. Maximaal 3 kandidaten met
`confidence` 0–1. Is de jaargang niet leesbaar → `null`, niet raden.

Schema (verkort):
```ts
Candidate = {
  producer: string; wine_name: string; cuvee: string | null; appellation: string | null;
  country: string | null; color: Color; vintage: number | null; is_nv: boolean;
  bottle_size_ml: number | null;
  evidence: { field: string; source: "read_on_label" | "inferred"; text: string }[];
  confidence: number; matches_existing_wine_id: string | null;
}
IdentifyResult = { label_text: string; candidates: Candidate[]; needs_back_label: boolean; }
```

### 3.3 `research`
Invoer: de bevestigde identiteit en de lijst met velden die we zoeken (per niveau van het paspoort).
Opdracht: zoek eerst de technische fiche van de producent voor déze jaargang, dan officiële
appellatie- en jaargangsinformatie, dan openbare vakinhoud. Schrijf per onderwerp korte
alinea's, elke bewering met een citatie. Benoem expliciet wat je níét vond. Vermeld per bron
of hij over deze jaargang, deze wijn of algemener gaat.

### 3.4 `extract`
Invoer: het dossier (tekst + citaties met URL, titel en `cited_text`), genummerd als `S1…Sn`.
Opdracht: zet het dossier om naar feiten volgens het schema. **Alleen** wat in het dossier
staat; elk feit verwijst naar `S#` en neemt het letterlijke `cited_text` over; bepaal `scope` en
`provenance` (producent of bronfeit). Velden die niet in het dossier staan, laat je weg.

```ts
Fact = {
  field: FactField; value: unknown /* Zod per field */; value_text_nl: string;
  provenance: "source_fact" | "producer" | "critic";
  scope: "this_vintage" | "this_wine" | "producer" | "appellation" | "region_general" | "style_general";
  source_ref: `S${number}`; cited_text: string; confidence: "high" | "medium" | "low";
}
ExtractResult = { facts: Fact[]; not_found: FactField[]; }
```

### 3.5 `estimate`
Invoer: de geaccepteerde feiten + identiteit + bewaarconditie. Alleen voor de velden
`drink_window`, `structure` (body/zuur/tannine/zoet/hout) en `serving` (temperatuur, decanteren,
glas) als die ontbreken. Output met `basis` (welke feiten, welke algemene kennis) en
`confidence ≤ medium`. Het verbod in de prompt: geen scores, geen proefnotities en geen namen
van bronnen.

### 3.6 `structure_note`
Invoer: jouw ruwe tekst. Opdracht: structureer **uitsluitend** wat erin staat; voeg geen aroma's of
oordelen toe; markeer onduidelijkheden. De UI toont het voorstel naast je originele tekst;
opgeslagen wordt pas na jouw akkoord. `notes_raw` blijft altijd ongewijzigd bewaard.

## 4. Bronvalidator (deterministisch, in code, unit-getest)

Een feit wordt **verworpen** (en gelogd in `research_runs.rejected`) als:
1. `source_ref` niet naar een citatie in het dossier verwijst;
2. de URL van die citatie niet voorkomt in `retrieved_urls` (de URL's die de tools werkelijk
   teruggaven) — **dit sluit verzonnen bronnen structureel uit**;
3. het domein niet op de allowlist van deze run staat;
4. `cited_text` (genormaliseerd: witruimte, aanhalingstekens) niet letterlijk voorkomt in de
   citatietekst die de API teruggaf;
5. `scope = this_vintage` maar de jaargang niet in het fragment, de titel of de URL staat → wordt `this_wine` of verworpen;
6. `scope = this_wine` maar de cuvéenaam niet voorkomt → wordt `producer`/`appellation` of verworpen;
7. `value` niet door het Zod-schema van het veld komt (bijv. een drinkvenster met `from > to`,
   temperatuur buiten 4–22 °C);
8. `provenance = critic` zonder auteur of publicatie in de bronmetadata.

Na de validatie: als minder dan 50% van de feiten overblijft, of als een kernveld (druiven,
appellatie) tegenstrijdige bronnen heeft, krijgt de run `needs_review`. Je ziet dan in het paspoort
wat verworpen is en waarom, en je kunt kiezen.

## 5. Kosten en caching

- **Per jaargang één keer onderzoeken.** Extra flessen gebruiken het bestaande paspoort.
- Producent- en appellatiefeiten (scope `producer`/`appellation`) worden hergebruikt bij een volgende
  wijn van dezelfde producent of uit dezelfde appellatie. Het onderzoek slaat die velden dan over.
- Opnieuw onderzoeken gebeurt alleen op jouw verzoek (en als suggestie na 2 jaar voor drinkvensters).
- Begrenzing: `max_uses` op zoeken en ophalen, `max_content_tokens` op web_fetch (bijv. 20k per pagina).

## 6. V2 — De Keldermeester (vooruitblik)

Een tool-loop op de Messages API met eigen tools (lezen van de kelder; geen schrijfrechten behalve
"reserveer" na jouw bevestiging). Een harde regel in de code: aanbevolen flessen moeten
`stock > 0` en `not reserved` hebben; anders wordt het antwoord ter correctie teruggestuurd. Adviezen
krijgen dezelfde herkomstlabels (bron, AI-inschatting, jouw smaak).
