# DESIGN — Visuele identiteit en design system

> Dutch Design × premium culinair magazine. Modern, eigenzinnig, Bourgondisch,
> intellectueel toegankelijk. Premium zonder snobisme.

## 0. Ontwerphouding

**Wél:** een strak typografisch grid, grote cijfers, dunne lijnen in plaats van kaarten, asymmetrische
composities, royale witruimte, grote etiketfoto's, kleine kapitalen voor labels
("RIOJA · SPANJE"), primaire kleurvlakken als accent (een knipoog naar De Stijl, geen pastiche).
**Niet:** gradients, schaduwen, afgeronde kaarten met 16px radius, glasmorfisme, wijnvlekken,
druiventrossen, kurkentrekkers als decoratie, emoji in de UI, generieke "AI-glans" (paarse
gloed, sparkle-iconen), de standaardlook van shadcn.

Het referentiekader is redactioneel: de pagina-opbouw van een kwaliteitsmagazine. Een wijnpaspoort
leest als een artikel met een kop, een lead, een kader en voetnoten (de bronnen).

## 1. Merk en kleur

> **De KURK. Brand Kit v1.0 is leidend** voor alle ontwerp- en implementatiebeslissingen.
> Bron: [`kurk/brand/`](../brand/) met [`BRAND.md`](../brand/BRAND.md), `brand-tokens.css`,
> het huisstijloverzicht (`kurk-brand-overzicht.png`) en alle logo's en iconen.

### Logo's (altijd de SVG's uit de kit, nooit nagetypt of opnieuw getekend)

| Bestand | Gebruik in de app |
|---|---|
| `kurk-logo.svg` / `-inverse.svg` | Appheader (112 px breed; minimaal ±90 px). Inverse in donkere modus |
| `kurk-logo-met-payoff.svg` / `-inverse.svg` | Welkomstscherm/onboarding en grote redactionele plekken (≥ 280 px) |
| `kurk-beeldmerk.svg` / `-inverse.svg` | Kleine UI-onderdelen waar het woordmerk te groot is |
| `kurk-app-icon-*.png`, `-maskable-512.png` | apple-touch-icon (180) en PWA-manifest (192, 512, maskable) |
| `kurk-favicon.svg`, `favicon.ico` | Browsericoon |

Vrije ruimte rond een logo: minstens de diameter van de okerpunt. Niet uitrekken, geen schaduw of
verloop, punt blijft oker, niet op een drukke foto. De **golf** (uit het appicoon) mag als
redactioneel motief terugkomen, spaarzaam: nu alleen onder het welkomstscherm.

In de artifact staan de bestanden in `app/brand/` en het manifest in `app/manifest.webmanifest`.

### Merktokens (uit `brand-tokens.css`, letterlijk in `app/index.html`)

| Token | Hex | Rol |
|---|---|---|
| `--kurk-bordeaux` | `#60091D` | Primair merk, koppen (h1/h2) en acties (knoppen, links) |
| `--kurk-cream` | `#F4E7D7` | Warme merkachtergrond: het papier |
| `--kurk-ochre` | `#C88719` | De punt en kleine accenten (vlakken, balken). **Nooit kleine tekst op crème** |
| `--kurk-green` | `#26372B` | Secundaire typografie: labels in kapitalen, info, herkomst "met bron" |
| `--kurk-surface` | `#FFFAF4` | Verhoogd vlak (sheets, kaders, invoer) |
| `--kurk-text` | `#32252A` | Lopende tekst |
| `--kurk-border` | `#D9C9BD` | Lijnen en randen |

### Afgeleide UI-tokens (licht · donker)

| Token | Licht | Donker ("kelder bij kaarslicht") | Rol |
|---|---|---|---|
| `--bg` | crème | `#1B1114` | Achtergrond |
| `--pap` | surface | `#251A1D` | Vlakken |
| `--ink` | text | crème | Tekst |
| `--kop` | bordeaux | crème | Koppen |
| `--act` / `--onact` | bordeaux / surface | `#86182F` / surface | Primaire knop, Scan, gekozen score |
| `--bord` | bordeaux | `#E3A1AF` | Links, accenten, focus |
| `--mos` / `--kob` | green | `#AFC6B3` | Labels, info, bronnen |
| `--oker` | ochre | ochre | Accentvlakken, "waarschijnlijk optimaal" |
| `--salie` | `#8C9A6C` | `#B4C092` | "Drinkbaar" |
| `--bewaar` | green | `#5E7D64` | "Nog bewaren" |

**Drinkradar**: nog bewaren = groen → drinkbaar = salie → waarschijnlijk optimaal = oker →
binnenkort = bordeaux → over de piek = grijs; onbekend = stippellijn.

**Herkomst**: jouw correctie = bordeaux; met bron = groen; zeker/vrij zeker = inkt;
inschatting = grijs cursief.

## 2. Typografie

| Rol | Voorstel | Alternatief | Gebruik |
|---|---|---|---|
| Redactioneel (serif) | **Newsreader** (variabel, optical size), fallback Georgia (merktoken `--kurk-font-display`) | Source Serif 4 | Wijnnamen, koppen (600, bordeaux), leads, grote cijfers |
| Interface (sans) | **Instrument Sans**, fallback systeem-sans (merktoken `--kurk-font-ui`) | Inter Tight | Knoppen, formulieren, lijsten, navigatie |
| Data (mono) | **IBM Plex Mono** | JetBrains Mono | Jaargangen, temperaturen, labels in kapitalen, bronverwijzingen |

Alle drie zijn open source (OFL) en worden zelf gehost via `next/font`, dus zonder externe
verzoeken. *Te valideren:* in M1 maken we een specimen-pagina met echte etiketten. Bevalt de
combinatie niet, dan wisselen we hem daar.

### Schaal (mobiel; desktop ×1,125–1,25)

| Token | Grootte / regel | Font | Voorbeeld |
|---|---|---|---|
| `display` | 56 / 56, −2% | serif, opsz 72, licht | "68" in Kelder in cijfers |
| `title-1` | 34 / 38, −1% | serif, opsz 48 | Wijnnaam in paspoort |
| `title-2` | 26 / 30 | serif | Sectiekop "De sommelier" |
| `title-3` | 20 / 26 | serif | Kaartkop |
| `lead` | 19 / 28 | serif, cursief | Karakteromschrijving |
| `body` | 16 / 24 | serif *(lopende tekst paspoort)* of sans *(UI)* | |
| `ui` | 15 / 20 | sans, medium | Knoppen, lijstitems |
| `meta` | 13 / 18 | sans | Secundaire info |
| `label` | 11 / 14, +12% spatiëring, kapitalen | mono | "RIOJA · SPANJE" |
| `numeric` | tabulaire cijfers overal waar cijfers uitlijnen | | |

Typografische details: echte aanhalingstekens („…”), een halve spatie in "16 °C", en een
middelpunt (·) als scheiding. Jaargangen altijd in mono.

## 3. Ruimte, grid en vorm

- **Basiseenheid 4 px**; tokens `1=4, 2=8, 3=12, 4=16, 6=24, 8=32, 12=48, 16=64, 24=96`.
- **Mobiel grid:** 4 kolommen, marge 20, goot 12. **Tablet:** 8 kolommen. **Desktop:** 12 kolommen,
  maximale breedte 1200; het paspoort krijgt dan een "spread" met de foto links en de tekst rechts.
- **Radius:** `0` standaard; `2px` voor invoervelden en knoppen; `999px` alleen voor chips en tags.
- **Lijnen:** 1px `--kurk-lijn` als scheiding; 2px inkt of bordeaux als redactionele "regel"
  boven een sectie (zoals in een magazine).
- **Diepte:** geen schaduwen. Een sheet onderscheidt zich door het `papier`-vlak en een 1px
  bovenlijn; de achtergrond eronder dimt met inkt @ 30%.

## 4. Componenten

### 4.1 Basis
- **Knop:** primair (bordeaux vlak, crème tekst), secundair (1px inkt-omlijning), tekstknop
  (kobalt, onderstreept bij hover/focus), gevaar (bordeaux omlijning + bevestiging). Hoogte 48 (mobiel).
- **Invoerveld:** onderlijn-stijl op papier; label in `label`-stijl erboven; foutmelding in
  bordeaux met icoon. Numerieke velden openen het numerieke toetsenbord.
- **Chip/tag:** pil met 1px omlijning; geselecteerd = inktvlak.
- **Segmented control:** voor Essentie / Sommelier / Verdieping.
- **Sheet:** van onderen, met een greep; voor fles openen, toevoegen en filters.
- **Tabbar:** 5 items, icoon + label; het actieve item krijgt een bordeaux label en een 2px streep
  bóven het icoon. "Scan" is in het midden een iets groter, gevuld bordeaux vlak (vierkant, radius 2).

### 4.2 Wijnspecifiek
- **Etiketfoto:** altijd in de eigen verhouding (geen bijsnijding van het etiket), op een papiervlak
  met 1px lijn; tik → schermvullend met zoom.
- **Wijnregel (lijst):** miniatuur | naam (serif) + producent (sans) | jaargang (mono) | aantal
  flessen (grote serif-cijfers) | drinkradarstip.
- **Wijntegel (galerij):** grote foto, eronder `label`-regio, serif-naam, mono-jaargang.
- **Kengetal:** groot `display`-cijfer + `label` eronder ("68 / FLESSEN").
- **Herkomstmarkering:** een klein symbool achter elk feit: ① (genummerde bron, kobalt, tikbaar)
  · **P** (producent) · **C** (criticus) · ◇ (AI-inschatting, grafiet) · ● (persoonlijk, mos).
  Tikken toont een sheet met de bron, het citaat, de datum en de reikwijdte ("geldt voor: deze jaargang").
- **Onbekend-weergave:** `—` met meta-tekst "Onbekend · niet gevonden in toegestane bronnen".

### 4.3 Datavisualisaties
- **Structuurbalk** (in plaats van een spinnenweb): per eigenschap (body, zuur, tannine, zoet, alcohol,
  hout) een horizontale balk van 5 segmenten (WSET-schaal laag → hoog), gevuld in inkt. Een
  AI-inschatting krijgt gearceerde segmenten. Leesbaar, eerlijk en zonder cliché.
- **Drinkvenster-tijdlijn:** horizontale jaarlijn; het venster als dunne balk, het optimum als
  dikke okerbalk, een verticale bordeauxlijn op "nu". Onzekerheid wordt zichtbaar als vervagende
  uiteinden (met stippels, geen gradient).
- **Drinkradar (Vandaag):** gestapelde tijdlijn van de hele kelder: elke wijn één regel, gesorteerd
  op urgentie. Bovenin een strook met tellingen per categorie.
- **Statistiek:** horizontale staafdiagrammen en kleine multiples; geen taartdiagrammen. Kleuren
  volgens de wijntype-semantiek. (Volgt de `dataviz`-richtlijnen bij de bouw.)
- **Smaak-DNA (V2):** een "smaakkaart" met 2 assen (bijv. fris ↔ rijk, fruit ↔ hartig), proefnotities
  als punten; het aantal punten toont meteen hoe zeker het profiel is.

### 4.4 Iconografie
Lucide als basis (1,5px lijn, 24px), aangevuld met een handvol eigen iconen in dezelfde stijl:
fles, glas, decanter, thermometer, kelder/plank, etiket-scan. Geen gevulde iconen behalve het
actieve tabblad en "Scan".

### 4.5 Interactiestates
| State | Behandeling |
|---|---|
| Hover (desktop) | Onderlijn of 4% inkt-overlay; geen kleurverschuiving van het vlak |
| Focus | 2px kobalt focusring, 2px offset — altijd zichtbaar bij toetsenbordnavigatie |
| Actief/ingedrukt | 8% inkt-overlay, schaal 0,98 |
| Uitgeschakeld | 40% dekking, geen pointer |
| Laden | skeleton als crème-op-papier blokken met een rustige pulsatie; voor onderzoek een redactionele "wordt onderzocht"-regel met de stappen |
| Leeg | redactionele lege toestand: korte serif-zin + één actie ("Je kelder is nog leeg. Scan je eerste fles.") |
| Fout | in-context, bordeaux tekst + herstelactie; nooit alleen een toast |
| Succes | korte bevestiging in mos, haptisch waar mogelijk |

### 4.6 Herkomst van informatie (kernpatroon)
Elk feit in het paspoort toont zijn herkomst. Vuistregels:
1. Feitelijke bron → normale tekst + genummerde voetnoot.
2. Producent → normale tekst + **P** ("volgens de producent").
3. Criticus → in een kader met naam, publicatie, datum en eventuele score; altijd een link.
4. AI-inschatting → grafiet en cursief, voorafgegaan door "Inschatting:", met een uitklapbare
   onderbouwing.
5. Persoonlijk → in de sectie "Mijn fles", in mos.

## 5. Beweging en toon

- **Beweging:** kort en functioneel (150–250 ms, ease-out); sheets glijden, pagina's faden. Geen
  confetti en geen bounces. Respecteert `prefers-reduced-motion`.
- **Toon (microcopy):** je-vorm, warm, precies, licht ironisch waar het kan. "Op dronk" in
  plaats van "Klaar om te drinken". "Wordt onderzocht — de keldermeester leest zich in." Geen
  wijnsnobisme; vaktermen worden uitgelegd via de woordenlijst (tik op een onderstreepte term).

## 6. De belangrijkste schermen

Schetsen in tekst; in M1 worden het interactieve schermen in de `/stijlgids`.

### 6.1 Vandaag

```
┌────────────────────────────────────┐
│ KURK.                    6 dec ⚙  │  label-stijl datum, wordmark in serif
│ TUSSEN KURK & KELDER               │
│━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━│  2px regel
│ Mijn kelder.                       │  title-1 serif
│  68        42        24            │  display-cijfers
│  FLESSEN   UNIEKE    OP DRONK      │  label
│────────────────────────────────────│
│ DRINKRADAR                    alles›│
│ ▇ 3 binnenkort  ▇ 24 op dronk ...  │  categorie-strook
│ Viña Tondonia Res. 2012  ━━▇▇▇│━   │  mini-tijdlijnen, top 3 urgent
│ Chablis 1er Cru 2019     ━▇▇│▇━    │
│────────────────────────────────────│
│ BIJZONDER UIT JOUW COLLECTIE       │
│ [ grote etiketfoto, volle breedte ]│
│ RIOJA · SPANJE                     │
│ Viña Tondonia                      │  title-1
│ Reserva 2012                       │  mono jaargang
│ Klassiek · Elegant · Complex       │  lead cursief
│ Ontdek het verhaal achter deze wijn›│
│────────────────────────────────────│
│ ● 1 paspoort gereed: Barolo 2016 › │
│ "Drie jaar geleden opende je…"     │  herinnering, serif cursief
│────────────────────────────────────│
│ [Vandaag][Kelder][▣Scan][Somm.][Ontdek]│
└────────────────────────────────────┘
```
V2 voegt boven Uitgelicht het blok *De Keldermeester — Wat eten we vanavond?* toe met een invoerveld.

### 6.2 Kelder (collectie)

Bovenin: zoekveld ("Zoek op wijn, producent, druif, regio…"), filterchips (Type · Land · Radar ·
Locatie · Gereserveerd), schakelaar lijst/galerij, sortering (urgentie, naam, jaargang, recent,
waarde). Lijst gegroepeerd per land of per radarcategorie, met sticky groepskoppen in `label`-stijl.
Onderaan: "Archief (17 wijnen zonder voorraad)".

### 6.3 Wijnpaspoort

```
[ etiketfoto, groot, 60% schermhoogte; swipe = achteretiket ]
RIOJA DOCa · SPANJE                       ● op dronk
Viña Tondonia                             title-1
Reserva                                   title-3
2012                                      mono groot
R. López de Heredia                       sans, link naar producent
"Klassiek, gelaagd, met gedroogde kers,   lead (bron/AI-markering)
 leer en een frisse zuurgraad."
┌───────────┬───────────┬───────────┐
│ Essentie  │ Sommelier │ Verdieping│   segmented, sticky bij scrollen
└───────────┴───────────┴───────────┘
ESSENTIE
 Type      Rood · stil          Druiven  Tempranillo 75%, Garnacha 15%, … ①
 Flessen   3 (Kast › Plank 2)   Drinkvenster ━━━▇▇▇│▇▇━━  2020–2035 ①
                                          "Waarschijnlijk optimaal"
 [ Open een fles ]   [ Reserveer ]   ⋯
SOMMELIER          structuurbalken · aroma-chips · serveerblok
                   (16–18 °C · decanteren 1 u · Bourgogneglas) · gerechten
                   · bewaaradvies · criticuskader(s)
VERDIEPING         artikelopbouw: Het huis · De wijngaard · Terroir & klimaat
                   · Vinificatie · Het jaar 2012 · Bijzonderheden
MIJN FLES          aankopen, verhaal, reserveringen, proefnotities
BRONNEN            ① López de Heredia — Ficha técnica Tondonia Reserva 2012 (producent, geraadpleegd 6-12-2026)
                   ② Consejo Regulador DOCa Rioja — Calificación de cosechas 2012 …
```
Op desktop is het paspoort een spread: de foto links (sticky), de tekst rechts.

### 6.4 Scan

1. Startscherm Scan: drie grote keuzes in een typografische lijst (geen tegels): **Fotografeer
   het etiket** (primair) · Kies uit foto's · Typ de naam. Onderaan: "Meerdere flessen achter elkaar".
2. Na de foto: de foto bovenaan, eronder een skeleton met de tekst "Etiket lezen…".
3. Kandidaten: de beste match groot met "Ja, dit is hem", alternatieven als compacte regels,
   een duplicaatwaarschuwing in een okervlak.
4. Toevoegen-sheet: aantal (stepper), formaat, prijs, locatie, datum; "Meer" klapt verhaal en
   gelegenheid uit. Grote primaire knop "Opslaan in kelder".
5. Bevestiging: "In je kelder. De keldermeester zoekt het verhaal erbij." → Naar paspoort | Nog een fles.

### 6.5 Fles openen (sheet)
Serveerblok bovenaan (temperatuur, decanteren, glas, als drie grote mono-waarden), lotkeuze,
reserveringswaarschuwing, primaire knop "Ontkurkt — voorraad −1". Daarna de vraag om een
proefnotitie.

### 6.6 Proefnotitie (sheet)
Cijferrij 1–10 groot in serif; tekstveld met de hint "Dicteer gerust via het toetsenbord";
"Structureer" toont het AI-voorstel ter goedkeuring naast je eigen tekst; chips voor
prijs-kwaliteit en opnieuw kopen; gerecht en gelegenheid; foto.

### 6.7 Ontdek
Redactionele inhoudsopgave: Proefboek (tijdlijn met cijfers) · Wijnkennis (de 10 cursusmodules
en de woordenlijst uit deze repository, als hoofdstukken) · in V2/V3 Smaak-DNA, Kelderanalyse,
Atlas en Wrapped.
