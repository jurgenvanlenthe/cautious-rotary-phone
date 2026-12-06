# ROADMAP — Fasen, afhankelijkheden en acceptatiecriteria

Elke versie levert een volledig werkende, mooie en bruikbare app op. Binnen V1 werken we in
mijlpalen; na M2 is de app al dagelijks bruikbaar zonder AI.

## V1 — De persoonlijke wijnkelder

```
M0 Fundering ─▶ M1 Design system ─▶ M2 Collectie (handmatig) ─┬─▶ M3 Scan & identificatie ─▶ M4 Brononderzoek & paspoort
                                                               ├─▶ M5 Drinkradar & Vandaag  (heeft M4 nodig voor bronvensters; werkt al met handmatige vensters)
                                                               └─▶ M6 Openen & proefboek
                                                                          └──────────────▶ M7 Export, offline, afronding
```

| Mijlpaal | Inhoud | Afhankelijk van |
|---|---|---|
| **M0 Fundering** | Next.js + TS strict, Tailwind v4, Supabase-project + CLI-migraties, auth met e-mailcode (registratie uit), RLS-basis, Vercel-deploy, CI (typecheck/lint/unit), PWA-manifest | — |
| **M1 Design system** | Tokens, fonts (specimen + keuze), basiscomponenten, tabbar en layout, `/stijlgids`, visuele regressie | M0 |
| **M2 Collectie** | Schema `library` + `cellar`, handmatige invoer, Kelder (lijst/galerij, zoeken, filters, sortering), paspoort-weergave (feiten-renderer met herkomst), lots, voorraadgebeurtenissen, locaties, reserveringen, archief, correcties | M1 |
| **M3 Scan** | Foto-upload + verkleinen, `identify`, kandidaten, duplicaatdetectie, toevoegen-sheet, bulkscan, tekstinvoer, AI-budget en -logging | M2 |
| **M4 Onderzoek** | Bronnenbibliotheek, producentdomein, `research` → `extract` → validator → `estimate`, onderzoeksruns + achtergrondstappen + realtime-status, bronnenlijst, `needs_review`-weergave, handmatige criticusreferentie, testset + evaluatie | M3 |
| **M5 Drinkradar & Vandaag** | Radarlogica (unit-getest), tijdlijncomponent, Vandaag-dashboard, uitgelichte wijn, "onderzoek gereed", herinnering | M2 (M4 voor bronvensters) |
| **M6 Openen & proefboek** | Fles-openen-sheet met serveeradvies, voorraad −1, proefnotitie, `structure_note`, proefboek in Ontdek, woordenlijst en cursus als Wijnkennis | M2 (M4 voor serveeradvies) |
| **M7 Afronding** | Export (JSON/CSV/ZIP), importscript, wekelijkse versleutelde back-up, getest herstel, offline lezen, statistiek-basis, toegankelijkheid, prestaties, iPhone-checklist | alle |

### Acceptatiecriteria V1

**Toevoegen (kernflow)**
- [ ] Van tik op *Scan* tot "In je kelder" kost **≤ 30 s actieve handelingen** bij een goed leesbaar etiket
  (gemeten op 10 eigen flessen, mediaan).
- [ ] Top-1-identificatie ≥ 85% en top-3 ≥ 95% op de testset van ±25 eigen etiketten; jaargang wordt
  nooit geraden (onleesbaar → leeg).
- [ ] Een bestaande wijn met dezelfde jaargang leidt tot een extra lot, níét tot een tweede paspoort.
- [ ] Handmatige invoer en NV of een onbekende jaargang werken volledig zonder AI.

**Onderzoek & paspoort**
- [ ] Een paspoort verschijnt binnen 5 minuten na het opslaan (achtergrond); de status is zichtbaar.
- [ ] **0 feiten met een bron-URL die niet door de tools is opgehaald** (validator + evaluatie op 10 wijnen).
- [ ] ≥ 90% van de getoonde feiten in de evaluatieset is bij handmatige controle correct en juist gescoped.
- [ ] Elk feit toont zijn herkomst; elke bron toont titel, type, raadpleegdatum en link.
- [ ] Onbekende kernvelden staan als "Onbekend", niet als gok.
- [ ] Correcties van jou overleven opnieuw onderzoeken.

**Voorraad & drinkradar**
- [ ] Voorraad klopt altijd met de som van de gebeurtenissen; elke wijziging staat in de historie.
- [ ] Gereserveerde flessen worden gemarkeerd en geven een waarschuwing bij openen.
- [ ] Elke wijn valt in precies één van de zes radarcategorieën; de herkomst van het venster is zichtbaar.
- [ ] Paspoort en proefhistorie blijven bestaan bij voorraad 0 (archief).

**Proefboek**
- [ ] Een proefnotitie met alleen een cijfer kost ≤ 10 s; dicteren via het toetsenbord werkt.
- [ ] De AI-structuur bevat niets wat niet in de eigen tekst staat (steekproef van 10); de originele tekst blijft bewaard.

**Kwaliteit & beheer**
- [ ] Werkt als geïnstalleerde PWA op iPhone (safe areas, inloggen blijft behouden, camera), iPad en desktop.
- [ ] Offline: de collectie en paspoorten zijn te lezen; schrijven is netjes uitgeschakeld.
- [ ] Volledige export en een **getest herstel** naar een leeg project.
- [ ] Zonder AI-sleutel of boven het budget blijft alles behalve scan/onderzoek werken.
- [ ] Lighthouse PWA/Performance ≥ 90 op mobiel; axe zonder ernstige fouten; contrast AA.
- [ ] Anon-rol kan niets lezen of schrijven (integratietest).
- [ ] De vijf hoofdschermen zijn door jou visueel goedgekeurd.

## V2 — De intelligente Keldermeester

AI-sommelier (gesprek met tools op de eigen kelder), wijn-spijsadvies, wijnvergelijker,
menuplanner (arrangement bij meerdere gangen), smaak-DNA, kelderanalyse.

**Acceptatiecriteria (kern):**
- [ ] Aanbevelingen uit de kelder bevatten uitsluitend flessen met voorraad > 0 die niet gereserveerd
  zijn (hard afgedwongen in code).
- [ ] Elk advies is onderbouwd en gelabeld (bron, AI-inschatting, jouw smaak), met minstens één alternatief waar zinnig.
- [ ] Het smaak-DNA toont de onzekerheid (aantal proefnotities) en verandert aantoonbaar met nieuwe notities.
- [ ] Een menuplanner voor 4 gangen levert binnen 30 s een arrangement met motivering per gang.
- [ ] Een testset van ±20 vragen ("wat bij stoofvlees met pruimen?") wordt beoordeeld en vastgelegd.

## V3 — Ontdekking en verdieping

Wijnatlas (statische SVG-kaarten, verbonden met eigen wijnen), uitgebreide wijnkennis,
restaurantmodus (foto van de wijnkaart → advies), aankoopassistent (foto in de winkel →
"past dit in je kelder?"), digitaal wijnrek, exporteerbare wijnkaart (PDF/afbeelding), KURK. Wrapped.

**Acceptatiecriteria (kern):**
- [ ] Atlas: elke regio met eigen wijnen is aanklikbaar naar de bijbehorende paspoorten.
- [ ] Restaurantmodus: van foto van de kaart naar advies in ≤ 45 s, met prijs-kwaliteitduiding.
- [ ] Exports bevatten geen criticusinhoud van niveau D en zien eruit als drukwerk.
- [ ] Wrapped is volledig gebaseerd op eigen data, zonder verzonnen statistieken.

## Na goedkeuring: eerste werksessie

1. Je beantwoordt de open vragen uit [PLAN.md §6](./PLAN.md#6-vragen-die-het-ontwerp-wezenlijk-beïnvloeden).
2. Je maakt de accounts aan (Supabase, Vercel, Anthropic Console) en zet de sleutels in Vercel (niet in de chat).
3. Claude Code start M0 op een featurebranch en werkt PROGRESS.md bij na elke mijlpaal.
