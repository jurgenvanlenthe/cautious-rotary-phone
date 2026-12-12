# PROGRESS — Voortgang en open punten

## Status

**Fase:** V1-light live als Claude-artifact (zie DECISIONS 019–020).
**App:** `kurk/app/index.html` (+ iconen), gepubliceerd als artifact *KURK.*
(https://claude.ai/artifact/DAwZ6oFXa9wC5YJtySyQ1z). Privé; alleen de eigenaar leest en schrijft.

### Wat werkt
- Scan: foto (camera/bibliotheek) → Claude leest het etiket → kandidaten → bevestigen → aankoop opslaan; tekstinvoer; handmatig.
- Duplicaatherkenning (zelfde producent/wijn/cuvée/jaargang → extra aankoop, geen nieuw paspoort).
- Wijnpaspoort uit Claudes wijnkennis met herkomstlabels: Essentie · Sommelier · Verdieping · Mijn fles.
- Voorraad als gebeurtenissenlog; reserveren; corrigeren (jouw correcties winnen); archief bij voorraad 0.
- Drinkradar (6 categorieën) met tijdlijnen; Vandaag-dashboard, uitgelichte wijn, herinneringen.
- Fles openen met serveeradvies → proefnotitie (cijfer, tekst, Claude-structuur alleen uit eigen woorden).
- Keldermeester: legt uit wat een gerecht van een wijn vraagt, kiest uit de eigen voorraad (ids gecontroleerd in code)
  met per fles hoe goed hij past, en geeft koopadvies (stijl, voorbeelden, richtprijs) met zoeklinks naar je eigen
  wijnwinkels als er niets geschikts ligt. Doorvragen kan; het gesprek telt mee in het vervolgantwoord.
- Zekerheid: weetjes, voorbeeldwijnen en paspoortonderdelen (druiven, verdieping) gaan langs een tweede, aparte
  Claude-ronde ("feitencontroleur"): *klopt* → "Zeker", *twijfel* → apart als "Niet zeker", *fout* → geschrapt.
  Bij elk feit een link "Zoek na op internet". De sommelier noemt zelf waar hij niet zeker van is.
- Weetjes en bruggetjes per wijn (Verdieping): weetje · handig · bruggetje naar verwante wijnen (met link als die in de kelder ligt).
- Avondbegeleiding: het sommeliergesprek loopt door (wat al gegeten/gedronken is, seizoen, vandaag geopende flessen),
  geeft altijd een beste match om te zoeken en wordt per dag bewaard in `instellingen/avond`.
- Proefnotities buiten de deur (restaurant, vrienden): via Vandaag, Scan of Proefboek; foto van etiket of wijnkaart
  (Claude leest naam/producent/kleur, nooit een geraden jaargang), waar, gerecht, cijfer. Telt mee in je smaak, niet in je kelder.
- Sommelier gebruikt drinkvenster (jaartallen + radar) en je smaakervaringen (lekker én minder lekker, ook buiten de deur).
- Snel scoren: groot cijfer, tikwoorden (fris, sappig, elegant, wauw!…), "Weer drinken of kopen?", optionele notitie;
  de rest onder "Meer". Claude ordent een notitie op de achtergrond (alleen uit je eigen woorden).
- "Hoe was hij?": fles geopend maar niet gescoord → Vandaag vraagt het 1–4 dagen later (één tik op een cijfer; "Niet scoren" onthoudt het).
- Wijnkaart: in de sommelier 1–4 foto's van een restaurantkaart → beste match, veilige keuze en avontuurlijk, uitsluitend van de kaart,
  met je smaak erbij; "Scoor deze wijn" vult de proefnotitie vooraf in.
- Verlanglijst (`verlanglijst/<id>`): vanuit koopadvies, de wijnkaart en automatisch bij "Weer kopen? Ja" (wijn buiten de deur, of
  kelderwijn die bijna op is). Met winkellinks; bij inscannen van een passende fles gaat hij vanzelf van de lijst.
- Ongedaan maken: direct na scannen ("Vergissing? Ongedaan maken": nieuwe wijn weg, of extra aankoop teruggedraaid, verlanglijst hersteld)
  en na openen ("Toch niet geopend? Zet terug"). Verwijderde wijnen kunnen niet terugkomen door een nog lopend paspoort.
- Mijn wijnwinkels (Ontdek): kiezen uit voorstellen of een eigen winkel toevoegen (website + optionele zoeklink met `{q}`);
  zonder zoeklink zoekt KURK. via Google binnen die website.
- Ontdek: proefboek, kelder in cijfers, export (JSON) en herstel.

### Datamodel in de artifact-database
- `wijnen/<id>`: identiteit, `fotoIds`, `aankopen[]`, `gebeurtenissen[]` (bron van de voorraad), `gereserveerd`,
  `paspoort` (+ `herkomst` per onderdeel), `paspoortStatus`, `paspoortVerouderd`, `correcties` (`karakter`, `drinkvenster`, `druiven`), `bronnenVerzoek`, `bronnen[]`.
- `instellingen/avond`: `{datum, turns[]}` (sommeliergesprek van vandaag).
- `wijnen/<id>.weetjes`: `{items[{soort, tekst, kelderId, check}], datum}`; `paspoort.check` per verdiepingsonderdeel.
- `instellingen/winkels`: `lijst[{naam, domein, zoekUrl}]` (zolang dit ontbreekt gelden drie voorstellen).
- `proeverijen/<id>`: `wijnId` (null bij buiten de deur, dan `extern{naam, producent, jaargang, kleur, herkomst}`, `waar`, `fotoId`), `datum`, `cijfer`, `notitie`, `structuur`, `gerecht`, `gelegenheid`, `pk`, `opnieuw`.

### Bronnenonderzoek (elke nacht)
Een geplande taak (03:39 Nederlandse tijd) laat Claude in deze sessie elke nacht tot 3 wijnen met de zoekmachine
onderzoeken; werkwijze en regels in [ONDERZOEK.md](./ONDERZOEK.md). Resultaat in het wijndocument:
`bronnen[{url, titel, type, geraadpleegd}]` en `onderzoek{datum, samenvatting, velden, verdieping, feiten, afwijkend, nietGevonden}`.
In de app: `pp()` kiest correctie → `onderzoek.velden` → paspoort; Verdieping toont *Uit de bronnen* met genummerde
links, Essentie een regel *Bronnen*. Gemarkeerde wijnen (`bronnenVerzoek`) gaan voor. Eerste run met de hand op
6 december: Matsu El Viejo 2021 en La Croix Saint Christophe 2022.

## Testen
`kurk/test/` bevat een nagebootste Claude-omgeving met testkelder: `node func.js` (functioneel) en `node tour.js [dark]` (schermafdrukken). Zie `test/README.md`.

## Open punten
- [ ] Testen op de iPhone in de Claude-app (camera, toestemming voor Claude, foto-upload)
- [ ] Eigen wijnen invoeren; ervaringen verzamelen
- [x] Vaste wijnwinkels: Vleck, Vanouds de Zwaan, Chatobi, Utregs Wijnhuis, Kwestie van Smaak, Biltstraat Wijn & Whisky (zoeken via Google `site:`; eigen zoeklinks nog niet gecontroleerd)
- [ ] Paspoort wordt alleen gemaakt terwijl de app open is; bij sluiten verschijnt het als *onderbroken* en kan het hervat worden
- [ ] Directe paginabezoeken (WebFetch) zijn in deze omgeving geblokkeerd; onderzoek leunt op zoekresultaten
- [ ] Volgende ronde (voorgesteld): menuplanner met klaarzet-tijdlijn, "Wat kook ik hierbij?", smaakprofiel, druivenpaspoort, weetje van de dag, Vandaag per moment, mildere labels

## Logboek
| Datum | Wat |
|---|---|
| 2026-12-06 | Planningsfase (docs) |
| 2026-12-06 | Koerswijziging naar artifact; V1-light gebouwd, lokaal getest met nagebootste Claude-omgeving en gepubliceerd |
| 2026-12-06 | Keldermeester: uitleg, geschiktheid, koopadvies met eigen wijnwinkels, doorvragen |
| 2026-12-06 | Tweede controle op feiten, weetjes en bruggetjes, avondbegeleiding |
| 2026-12-06 | Proefnotities buiten de deur; drinkvenster en smaakervaringen in sommelieradvies |
| 2026-12-06 | Snel scoren, wijnkaartfoto, "Hoe was hij?"-herinnering, verlanglijst |
| 2026-12-06 | Proefrondes (`test/`): zijwaarts scrollen opgelost, kleinere foto op wijnpagina, rustiger Scan-keuzes, compacte winkellinks, sommelier scrolt naar antwoord, mildere zekerheidslabels, snelkoppelingen op Vandaag, welkomstscherm, verse data in corrigeer/voorraad/open |
| 2026-12-06 | Ongedaan maken na scannen en openen; klaar-scherm toont wijn en paspoortstatus |
| 2026-12-06 | Nachtelijk bronnenonderzoek: weergave in de app, werkwijze (ONDERZOEK.md), eerste twee wijnen onderzocht; afgekapte paspoortteksten opgelost |
| 2026-12-07 | Gegevens aanpassen: druiven-editor (naam + %, terug naar paspoort), knop op Essentie, "Vul aan" bij ontbrekende druiven/land/appellatie; na wijziging van naam/producent/jaargang melding "paspoort opnieuw maken" en nieuw bronnenonderzoek; gecorrigeerde druiven overal gebruikt (zoeken, statistiek, sommelier, paspoortprompt) |
| 2026-12-07 | Huisstijl: KURK. Brand Kit doorgevoerd (logo-SVG's in header en welkomstscherm, merktokens, koppen bordeaux, labels mosgroen, donkere modus met bordeaux knoppen, favicon, apple-touch-icon en PWA-manifest) |
| 2026-12-07 | Sommelier: een avond loopt tot 06:00 (`avondDag`), "vanavond geopend" alleen voor flessen met tijdstip (`ts`) in de laatste 10 uur en ná "Nieuw gesprek" (`instellingen/avond.reset`); gesprek van gisteren wordt niet meer voortgezet |
| 2026-12-09 | Bronnenonderzoek-ritme: nieuwe wijnen de eerste nacht, daarna elke wijn eens per twee weken herzien (max. 3 per nacht); app toont "gecontroleerd <datum>", volgende controle en "Nieuw bij de laatste controle"; geplande taak bijgewerkt (ADR 025) |
| 2026-12-09 | Wijn en spijs: verrassende optie bij Keldermeester, wijnkaart en paspoort ("Verras me"); vast redeneerkader met bronnen (WIJN-SPIJS.md); rijkere kelderlijst (stijl, aroma's, alcohol); ADR 026 |
| 2026-12-09 | Alle 13 wijnen onderzocht (3 nieuw, 10 herzien); elke fles een drinkradar: onderbouwde inschatting (`vensterSchatting`) voor 5 wijnen zonder venster, paspoort geeft voortaan altijd een venster, app vult automatisch aan (ADR 027) |
| 2026-12-12 | Kritische review en optimalisatie: proefnotitie toonde velden van "Ergens anders" ook bij "Uit mijn kelder" (`[hidden]` werd overschreven); jaargang zichtbaar in de kelderlijst op de telefoon; dubbele cuvée in de titel weg; statlabels overlappen niet meer; datum/jaar verversen als de app open blijft staan; identiteitswijziging vernieuwt paspoort vanzelf en ruimt oude inschatting/onderzoekswaarden op (ADR 028); validatie eigen drinkvenster; opslaan altijd op de nieuwste versie en met foutmelding; microfoon als lijnicoon (geen emoji); tests 58 → 68 |
