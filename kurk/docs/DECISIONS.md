# DECISIONS — Architectuur- en productbeslissingen

Formaat: **ADR-nnn — titel** · status · datum. Nieuwe beslissingen onderaan; een herziene
beslissing krijgt status *vervangen door ADR-xxx*.

| # | Beslissing | Status | Datum |
|---|---|---|---|
| 001 | Eén gebruiker; geen sociale functies, betalingen of schaalbaarheidseisen | voorgesteld | 2026-12-06 |
| 002 | PWA met Next.js (App Router) + TypeScript strict, gehost op Vercel Hobby | voorgesteld | 2026-12-06 |
| 003 | Supabase (Postgres, Storage, Auth); RLS op alle tabellen ondanks één gebruiker | voorgesteld | 2026-12-06 |
| 004 | Inloggen met e-mail + eenmalige code (geen magic link: die opent buiten de geïnstalleerde PWA); registratie uit | voorgesteld | 2026-12-06 |
| 005 | Geen ORM: SQL-migraties via de Supabase CLI + gegenereerde types | voorgesteld | 2026-12-06 |
| 006 | Schema's `library` (kennis) en `cellar` (persoonlijk) gescheiden | voorgesteld | 2026-12-06 |
| 007 | Elk inhoudelijk gegeven is een `fact` met herkomst, scope en (verplicht) bron; het paspoort is een afgeleide snapshot | voorgesteld | 2026-12-06 |
| 008 | Voorraad als gebeurtenissenlog (`inventory_events`), nooit als overschrijfbaar getal | voorgesteld | 2026-12-06 |
| 009 | Onderzoek in twee stappen: geciteerd dossier (web search/fetch) → gestructureerde extractie; deterministische bronvalidator accepteert alleen URL's die de tools werkelijk teruggaven | voorgesteld | 2026-12-06 |
| 010 | Geen geautomatiseerde ophaling van criticusinhoud achter een betaalmuur; handmatige criticusreferentie in plaats van API's (geen API's voor particulieren) | voorgesteld | 2026-12-06 |
| 011 | Achtergrondwerk via takentabel + `after()` in stappen < 300 s; geen wachtrijdienst | voorgesteld | 2026-12-06 |
| 012 | Systeemcamera via file input; spraak via iOS-toetsenborddictering | voorgesteld | 2026-12-06 |
| 013 | Standaardmodel `claude-opus-5-5`, configureerbaar; wisselen alleen na evaluatie | voorgesteld | 2026-12-06 |
| 014 | V1 offline alleen-lezen; geen offline schrijven | voorgesteld | 2026-12-06 |
| 015 | Design: geen schaduwen, geen gradients, radius 0–2px, crème als papier; serif Newsreader, sans Instrument Sans, mono IBM Plex Mono (te valideren in M1) | voorgesteld | 2026-12-06 |
| 016 | Bestaande cursusinhoud in deze repository (modules + woordenlijst) wordt de basis van *Wijnkennis* en van uitleg bij vaktermen | voorgesteld | 2026-12-06 |
| 017 | AI-inschattingen (drinkvenster, structuur, serveren) toegestaan mits gelabeld met onderbouwing — **afhankelijk van open vraag 1** | open | 2026-12-06 |
| 018 | Supabase Free + eigen versleutelde back-up tijdens de bouw; Pro bij ingebruikname — **afhankelijk van open vraag 2** | open | 2026-12-06 |
| 019 | **Koerswijziging:** KURK. wordt (voorlopig) gebouwd als Claude-artifact, net als Assie: één pagina (`app/index.html`) met de artifact-database, foto-opslag, Claude via het eigen abonnement en downloads. Geen Next.js, Supabase, Vercel of API-sleutels; geen kosten. Vervangt 002–005, 011, 013, 014 en 018 voor deze fase | aangenomen | 2026-12-06 |
| 020 | Omdat Claude binnen een artifact niet op internet kan zoeken, komt het paspoort uit Claudes wijnkennis, met per onderdeel het label *Wijnkennis* of *Inschatting* en een zekerheid; geen URL's of critici. Echte bronnen via *bronnenonderzoek*: de wijn markeren, daarna in een gesprek met Claude laten onderzoeken (websearch) en in `wijnen/<id>.bronnen` laten schrijven | aangenomen | 2026-12-06 |
| 021 | Koopadvies van de Keldermeester geeft stijlen, voorbeelden en richtprijzen uit Claudes kennis, nooit actuele voorraad of prijzen; de app linkt naar zoekpagina's van door Jurgen gekozen winkels (eigen zoeklink met `{q}` of Google `site:`-zoekopdracht). Geen koppeling met winkel-API's of prijsvergelijkers | aangenomen | 2026-12-06 |
| 022 | Zekerheid boven volledigheid: feitelijke uitspraken (weetjes, voorbeeldwijnen, druiven, verdieping) gaan langs een aparte controleronde van Claude; fout = schrappen, twijfel = zichtbaar als *Niet zeker* met zoeklink. Dit verkleint fouten maar is geen bron; echte bronnen blijven via bronnenonderzoek (ADR 020) | aangenomen | 2026-12-06 |
| 023 | Bronnenonderzoek draait als nachtelijke geplande taak in de Claude Code-sessie (websearch → `db_write`), max. 3 wijnen per nacht. Resultaat staat apart in `onderzoek` (raakt `paspoort` en `correcties` niet), elk feit met bronnummer; alleen URL's uit zoekresultaten; jaargangonzekere gegevens niet in `velden`. Volgorde in de app: correctie → bron → paspoort. Vervangt de handmatige route van ADR 020 | aangenomen | 2026-12-06 |
| 024 | **KURK. Brand Kit v1.0 is de officiële visuele identiteit** en leidend voor alle toekomstige ontwerp- en implementatiebeslissingen. Logo's en iconen uitsluitend als meegeleverde SVG/PNG (`brand/`, in de app `app/brand/`); merktokens uit `brand-tokens.css` voeden het design system; PWA-manifest en apple-touch-icon uit de kit. Vervangt de kleurwaarden van ADR 015 (bordeaux `#60091D` i.p.v. `#742D43`, oker `#C88719`, mosgroen `#26372B`, geen kobalt meer); vlakke vormen, radius ≤ 2px en geen schaduwen/gradients blijven | aangenomen | 2026-12-07 |
| 025 | **Ritme bronnenonderzoek:** nieuwe (en gemarkeerde) wijnen worden de eerste nacht onderzocht, zonder maximum; daarna wordt elke wijn eens per 14 dagen herzien, hooguit 3 herzieningen per nacht (oudste eerst, voorraad vóór lege flessen). Herziening behoudt bestaande bronnen en feiten, voegt nieuwe achteraan toe, zet tegenstrijdigheden onder `afwijkend` en vat wijzigingen samen in `onderzoek.nieuw`. Vervangt het maximum van 3 wijnen per nacht uit ADR 023 | aangenomen | 2026-12-09 |
| 026 | **Verrassende combinatie:** de Keldermeester geeft naast de beste keuzes altijd één verrassende of experimentele optie (kelder: `verrassing`, wijnkaart: rol *verrassend*, paspoort: `spijsVerrassing` + knop "Verras me"), steeds met het principe waarom het werkt. Alle wijn-spijsadviezen redeneren vanuit een vast kader (`PAIR_KADER`, onderbouwd met bronnen in [WIJN-SPIJS.md](./WIJN-SPIJS.md)); de kelderlijst geeft stijl, aroma's en alcohol mee. Elke verrassende combinatie gaat langs de tweede controle: fout = weg, twijfel = "niet zeker" | aangenomen | 2026-12-09 |
| 027 | **Elke fles een drinkradar:** het paspoort geeft altijd een drinkvenster (zonder jaargang: vanaf nu/aankoop) met `drinkvensterWaarom`; ontbreekt er toch een, dan maakt de app meteen een onderbouwde inschatting (`vensterSchatting`, knop "Maak een inschatting"). Het nachtelijke onderzoek schrijft een criticusvenster met bron in `velden`, en anders een onderbouwde `vensterSchatting` met bronnummers. Volgorde: correctie → bron → onderbouwde inschatting → paspoort. Altijd gelabeld als *Inschatting* met de onderbouwing erbij | aangenomen | 2026-12-09 |
| 028 | **Identiteit gewijzigd = opnieuw beginnen:** past Jurgen naam, producent of jaargang aan, dan maakt de app het paspoort meteen zelf opnieuw (geen melding meer die blijft staan), vervallen de oude `vensterSchatting` en `onderzoek.velden` (die zouden anders het nieuwe paspoort overstemmen) en wordt de wijn gemarkeerd voor de eerstvolgende nacht (`idGewijzigd`, zie ONDERZOEK.md); tot dan staat bij de bronnen dat ze nog bij de oude gegevens kunnen horen. Eigen correcties blijven staan. Een eigen drinkvenster wordt alleen opgeslagen als het klopt (jaartallen, Tot ≥ Vanaf, optimaal binnen het venster) | aangenomen | 2026-12-12 |

Toelichting per beslissing staat in [ARCHITECTURE.md](./ARCHITECTURE.md), [DATAMODEL.md](./DATAMODEL.md),
[SOURCES.md](./SOURCES.md) en [AI.md](./AI.md).
