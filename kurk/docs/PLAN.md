# KURK. — Plan van aanpak (planningsfase)

> *Elke fles een verhaal.*
> Status: **ingehaald door een koerswijziging (6-12-2026).** KURK. is gebouwd als gratis Claude-artifact;
> zie [DECISIONS.md](./DECISIONS.md) 019–020 en [PROGRESS.md](./PROGRESS.md). Dit plan blijft staan als
> referentie voor inhoud, design en een eventuele latere eigen app.
> Datum: 6 december 2026.

Dit document is het antwoord op de masterprompt. Het bevat de punten die niet in een
vast projectdocument thuishoren (analyse, kosten, risico's, vragen) en verwijst voor
de rest naar de projectdocumentatie die na goedkeuring blijft bestaan.

| # | Gevraagd onderdeel | Waar |
|---|---|---|
| 1 | Kritische analyse van het productconcept | [§1](#1-kritische-analyse) |
| 2 | Voorstel voor vereenvoudiging | [§2](#2-vereenvoudigingen) |
| 3 | Technische architectuur | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| 4 | Datamodel en bronherleidbaarheid | [DATAMODEL.md](./DATAMODEL.md) |
| 5 | Informatiearchitectuur en gebruikersflows | [PRODUCT.md](./PRODUCT.md) |
| 6 | Ontwerpvoorstel voor de belangrijkste schermen | [DESIGN.md §6](./DESIGN.md#6-de-belangrijkste-schermen) |
| 7 | Specificatie van het design system | [DESIGN.md §1–5](./DESIGN.md) |
| 8 | Strategie voor professioneel wijnonderzoek | [SOURCES.md](./SOURCES.md) |
| 9 | AI-prompts, gestructureerde output en bronvalidatie | [AI.md](./AI.md) |
| 10 | Operationele kosten | [§3](#3-operationele-kosten) |
| 11 | Gefaseerd implementatieplan | [ROADMAP.md](./ROADMAP.md) |
| 12 | Acceptatiecriteria per fase | [ROADMAP.md](./ROADMAP.md) |
| 13 | Test- en verificatiestrategie | [ARCHITECTURE.md §9](./ARCHITECTURE.md#9-test--en-verificatiestrategie) |
| 14 | Technische risico's | [§4](#4-risicos-en-maatregelen) |
| 15 | CLAUDE.md en overige documentatie | [../CLAUDE.md](../CLAUDE.md) + deze map |
| 16 | Resterende vragen | [§6](#6-vragen-die-het-ontwerp-wezenlijk-beïnvloeden) |

---

## 1. Kritische analyse

### Wat sterk is

- **De schaal is goed gekozen.** Met één gebruiker vervallen rechtenbeheer, multi-tenancy,
  moderatie en schaalbaarheid. Die tijd gaat naar inhoud, vormgeving en het toevoegen van wijnen.
- **Bron en mening zijn gescheiden.** Feiten, de lezing van de producent, het oordeel van een
  criticus, de AI-inschatting en de eigen ervaring worden elk apart gelabeld. Dat onderscheidt
  KURK. van Vivino en is technisch goed af te dwingen (zie DATAMODEL.md, `facts`).
- **Er is één kernflow:** toevoegen → bewaren → openen → vastleggen. Elke versie maakt die flow beter.
- **Het idee van "het verhaal van de fles"** geeft het datamodel richting. Ik heb het verwerkt als
  eigen velden: waarom gekocht, waar, voor welke gelegenheid bewaard, en de herinnering bij het openen.

### Waar het concept wringt

1. **Bronnenbeleid en beschikbaarheid botsen.** De gewenste autoriteiten (Jancis Robinson, Wine
   Advocate, Vinous, Wine Spectator) zitten grotendeels achter een betaalmuur. De API's lopen via
   Liv-ex, zijn alleen voor bedrijven en gelden niet voor particulieren. Jancis Robinson verbiedt in
   haar voorwaarden uitdrukkelijk het automatisch uitlezen van haar proefnotitiedatabase. **Gevolg:**
   de AI kan professionele proefnotities en scores níét zelf ophalen. De betrouwbare basis wordt:
   de producent zelf (technische fiches), officiële herkomstorganisaties en de openbaar toegankelijke
   delen van vakpublicaties. Oordelen van critici voer je zelf in vanuit je eigen abonnementen, als
   bronvermelding met link. Zie SOURCES.md.
2. **"Verzin nooit drinkvensters" en "drinkradar met hoge prioriteit" bijten elkaar.** Voor een
   gewone wijn van €15 bestaat zelden een gepubliceerd drinkvenster. Mogen alleen bronvensters
   meetellen, dan staat een groot deel van de kelder op *Onbekend* en zegt de radar weinig.
   Mijn voorstel: een afgeleide schatting die altijd als **AI-inschatting** is gelabeld, met
   onderbouwing, zekerheid en de mogelijkheid om haar te verwerpen. Dit is open vraag 1.
3. **Dertig seconden en grondig onderzoek gaan niet samen in één wachtmoment.** Dat is ook niet nodig:
   je bevestigt de identiteit en de voorraad meteen, en het paspoort groeit op de achtergrond aan.
   De wijn staat direct in je kelder met de status "wordt onderzocht".
4. **De AI-sommelier is in V1 bewust afwezig.** Dat is goed, maar de meerwaarde van V2 staat of valt
   met de datakwaliteit uit V1: gestructureerde aroma's, structuur, drinkvensters en proefnotities.
   V1 legt die gegevens dus al gestructureerd vast, ook al gebruikt nog niets ze.
5. **Spraakinvoer is in een PWA op iOS onbetrouwbaar.** De Web Speech API werkt niet goed in een
   app die vanaf het beginscherm draait. De iOS-toetsenborddicteerfunctie werkt wel en kost niets
   extra (zie §2).
6. **In de kelder is vaak geen bereik.** Juist daar wil je zien wat er ligt en een fles afboeken. Een
   kopie van de collectie die zonder verbinding te lezen is, hoort daarom in V1.
7. **Het risico is gelaagdheid zonder inhoud.** Drie dieptelagen met lege velden ogen armoedig.
   Ontwerpregel: lege velden verbergen we standaard. "Onbekend" tonen we alleen waar het ertoe doet,
   zoals bij een drinkvenster of jaargangkarakteristiek. Onderaan staat een ingetogen regel
   "Niet gevonden in toegestane bronnen: …".

### Aannames

- Collectie in de orde van 50 tot 500 flessen en ongeveer 5 tot 30 nieuwe wijnen per maand.
- Jij hebt (of maakt) een Anthropic Console-account met eigen betaalmiddel. Abonnementen met
  inbegrepen API-tegoed (Max/Team) kunnen dat deels dekken.
- Gebruik vooral op iPhone met iOS 17 of nieuwer, en Safari op Mac of iPad.
- Nederlandstalige weergave; bronnen mogen in het Engels, Frans, Italiaans, Spaans en Duits zijn,
  met samenvattingen in het Nederlands.

---

## 2. Vereenvoudigingen

| Onderwerp | Oorspronkelijk | Voorstel | Waarom |
|---|---|---|---|
| Spraakinvoer | Spraakopname in de app | Dicteerknop van het iOS-toetsenbord, waarna AI de tekst structureert | Geen audiopijplijn, werkt betrouwbaar en kost niets |
| Camera | Live camera in de app | `<input type="file" capture>` opent de systeemcamera | Werkt overal; `getUserMedia` is grillig in iOS-PWA's |
| Achtergrondtaken | Wachtrijdienst | Takentabel in Postgres + Next.js `after()` binnen de functielimiet van 300 s; onderzoek in stappen opgedeeld | Geen extra dienst nodig |
| Notificaties | Pushmeldingen | Melding in de app plus een badge op het tabblad *Kelder* | Web Push kan later nog |
| Locaties | Rekindeling | Vrije, hiërarchische locatie ("Klimaatkast › Plank 3") | Het digitale wijnrek komt in V3 |
| Criticus-API's | Koppelingen | Handmatige criticusreferentie (score, korte notitie, link) | Er zijn geen API's voor particulieren |
| ORM | Eventueel Prisma/Drizzle | SQL-migraties met de Supabase CLI en gegenereerde types | Eén laag minder |
| Componentbibliotheek | — | Alleen headless Radix-primitieven voor dialoog en sheet, verder eigen componenten | Geen generieke "shadcn-look" |
| Atlas | Interactieve kaart | V3, en dan statische SVG-kaarten per regio in plaats van een kaartdienst | Geen kaart-API en geen tegels |
| Offline | Volledige sync | V1: offline alleen lezen; schrijven vraagt verbinding | Geen synchronisatieconflicten |

Ook geschrapt of uitgesteld: een Storybook (daarvoor komt een interne route `/stijlgids`), een eigen
zoekmachine (Postgres `pg_trgm` + `unaccent` volstaat) en een aparte analytics-dienst.

---

## 3. Operationele kosten

Tarieven gecontroleerd op 6 december 2026 (Anthropic-prijspagina; Supabase- en Vercel-documentatie).
Bedragen in USD; omgerekend in euro's ongeveer gelijk of iets lager.

### Claude API (standaardmodel: Claude Opus 5.5, $4 / $20 per miljoen input-/outputtokens; cache-reads $0,20)

| Handeling | Aanname | Kosten per keer |
|---|---|---|
| Etiket herkennen | 2 foto's (~5k tokens) + instructies; korte output | ± $0,05 |
| Brononderzoek nieuwe wijn | ±8 zoekopdrachten ($10 per 1.000 = $0,08) + ±100k tokens aan zoekresultaten en pagina's + ±10k output | ± $0,70 – $1,00 |
| Paspoort extraheren en valideren | ±30k input, ±5k output | ± $0,20 |
| Proefnotitie structureren | klein | ± $0,02 |
| Extra fles van een bekende wijn | uit de cache | $0 |
| Sommeliervraag (V2) | collectiesamenvatting gecachet | ± $0,05 – $0,15 |

**Per nieuwe wijn ± $1.** Bij 20 nieuwe wijnen per maand is dat **± $20 per maand**. De eerste
invoer van ongeveer 42 unieke wijnen kost eenmalig **± $40–50**. Daarmee kun je besparen:

- **Batch API (−50%)** voor onderzoek dat niet direct hoeft, zoals de eerste bulkinvoer of de
  verdiepingslaag (niveau 3) 's nachts. *Nog te verifiëren:* ondersteunt de Batch API de
  websearch-tool in onze configuratie?
- **Goedkoper model voor deeltaken**, zoals Sonnet 5.5 ($2/$10) voor etiketherkenning en extractie.
  Dat is jouw keuze (open vraag 5). Ik raad aan om met Opus 5.5 te beginnen en pas op te schalen of
  af te schalen na metingen op de testset (ARCHITECTURE.md §9).
- **Budgetbewaking:** een maandlimiet in de Anthropic Console én een eigen teller in de app
  (`ai_usage`), die nieuw onderzoek pauzeert boven een zelfgekozen grens.

### Infrastructuur

| Dienst | Optie | Kosten | Opmerking |
|---|---|---|---|
| Vercel | Hobby | $0 | Bedoeld voor persoonlijk, niet-commercieel gebruik; functies tot 300 s |
| Supabase | Free | $0 | **Wordt na een week inactiviteit gepauzeerd; geen automatische back-ups**; 500 MB database, 1 GB opslag |
| Supabase | Pro | $25 per maand | Niet gepauzeerd, dagelijkse back-ups (7 dagen), 8 GB database, 100 GB opslag |
| Domein | optioneel | ± €10–15 per jaar | bijv. `kurk.<jouwdomein>.nl` |
| GitHub | privérepository + Actions | $0 | ook voor de wekelijkse versleutelde back-up |

**Totaal:** ± **$20 per maand** (Free + eigen back-up) of ± **$45 per maand** (Pro), plus de eenmalige
invoer. Etiketfoto's worden in de browser verkleind tot ±300 kB per stuk; 1 GB is goed voor ruim
3.000 foto's.

---

## 4. Risico's en maatregelen

| Risico | Kans | Impact | Maatregel |
|---|---|---|---|
| AI verzint een bron of een feit | middel | hoog | Bron-URL's mogen uitsluitend uit de daadwerkelijk opgehaalde zoekresultaten komen; elk feit heeft een `cited_text` die letterlijk in de opgehaalde tekst moet voorkomen; anders wordt het verworpen (AI.md §4) |
| Informatie over een andere jaargang of cuvée | hoog | middel | Verplicht veld `scope` per feit + controle op jaargang en cuvéenaam in de geciteerde tekst; algemene info expliciet labelen |
| Dunne paspoorten bij kleine producenten | hoog | middel | Eerlijk tonen ("weinig bronnen gevonden"); handmatige aanvulling; algemene regio- en druivenkennis apart en gelabeld |
| Onbekende of moeilijk leesbare etiketten | middel | middel | Meerdere kandidaten, achteretiket, handmatige correctie, invoer op tekst |
| Supabase Free wordt gepauzeerd of verliest data | middel | hoog | Pro, of Free + wekelijkse versleutelde `pg_dump` en opslagexport via GitHub Actions (houdt het project ook actief) + export-knop in de app |
| Onderzoek overschrijdt de functielimiet van 300 s | middel | laag | Onderzoek in stappen (identiteit → producentdomein → onderzoek → extractie); elke stap hervatbaar via de takentabel |
| Kosten lopen uit de hand | laag | middel | Console-limiet, eigen teller, caching per wijn, `max_uses` op websearch, geen automatisch opnieuw onderzoeken |
| iOS-PWA-eigenaardigheden (opslag, camera, inlogsessie) | middel | middel | De server is leidend (de lokale cache is alleen een kopie); systeemcamera; inloggen met een **e-mailcode** in plaats van een magic link, omdat links in Safari opengaan en niet in de PWA |
| Auteursrecht en voorwaarden van bronnen | middel | middel | Geen scraping achter een login; per bron alleen samenvatting, link en korte citaten; criticusinhoud alleen handmatig en privé (SOURCES.md) |
| Modelupdates veranderen het gedrag | middel | laag | Model-ID in de configuratie, testset met bekende wijnen, promptversies opgeslagen per onderzoeksrun |
| Afhankelijkheid van leveranciers | laag | laag | Standaard Postgres, volledige export in een open formaat (JSON/CSV/ZIP) |
| Datalek van persoonlijke data | laag | middel | RLS op elke tabel, registratie uitgeschakeld, API-sleutels alleen op de server, privé-storagebuckets met signed URL's |

---

## 5. Wat nog onzeker is

- **Of de Batch API web search ondersteunt**; dat bepaalt de korting op bulkonderzoek.
- **De werkelijke tokenaantallen per onderzoek.** De schattingen hierboven zijn ruim genomen;
  na de eerste tien wijnen meten we ze echt.
- **De kwaliteit van de etiketherkenning bij jouw eigen kelder.** Die meten we op een testset van
  ±25 foto's van je eigen flessen.
- **Of Supabase Free actief blijft door een wekelijkse back-uptaak.** Alleen relevant als je
  voor Free kiest.
- **Welke openbare vintage charts (Decanter, Wine Spectator, regionale organisaties) bruikbaar zijn
  als bron voor jaargangkarakteristiek.** Dat zoek ik per bron uit in M4.

Externe diensten en licenties die nodig zijn: een Anthropic API-account (betaald), Supabase,
Vercel, GitHub en optioneel een domein. **Geen betaalde wijndatalicenties nodig.** Je eigen
abonnementen op Jancis Robinson, Vinous en dergelijke worden alleen gebruikt voor handmatige invoer.

---

## 6. Vragen die het ontwerp wezenlijk beïnvloeden

1. **Drinkvensters zonder bron.** Mag KURK. een gelabelde *AI-inschatting* tonen (met onderbouwing
   en zekerheid, door jou te verwerpen), of wil je strikt *Onbekend*? *Advies: inschatting toestaan,
   anders is de drinkradar voor een groot deel van de kelder leeg.*
2. **Duurzaamheid tegenover kosten.** Supabase Pro ($25 per maand, dagelijkse back-ups, nooit
   gepauzeerd) of Free met een eigen wekelijkse back-up? *Advies: bouwen op Free, overstappen
   op Pro zodra je echte collectie erin staat.*
3. **Abonnementen.** Welke wijnabonnementen heb je (Jancis Robinson, Vinous, Decanter Premium,
   Wine Advocate, anders)? Dat bepaalt hoe prominent de handmatige criticusreferentie wordt.
4. **Eerste invoer.** Bestaat je huidige collectie al ergens (Excel, Vivino-export, CellarTracker,
   notitie)? Dan bouwen we een importroute in plaats van 42 wijnen te scannen.
5. **Model en budget.** Akkoord met Claude Opus 5.5 voor alle AI-taken en een maandplafond van
   bijvoorbeeld €30? Of wil je dat ik na het meten ook goedkopere modellen voor deeltaken voorstel?

Alle andere keuzes heb ik zelf gemaakt en vastgelegd in [DECISIONS.md](./DECISIONS.md). Ze zijn te
herzien, maar blokkeren de start niet.
