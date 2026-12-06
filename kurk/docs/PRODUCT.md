# PRODUCT — Visie, eisen, informatiearchitectuur en flows

## 1. Visie

**KURK. – Tussen Kurk & Kelder** is een persoonlijke digitale wijnkelder, sommelier en
wijnencyclopedie voor één wijnliefhebber: Jurgen. Pay-off: *Elke fles een verhaal.*

De app verbindt verzamelen, bewaren, begrijpen, proeven, combineren en ontdekken. Hij voelt als
een culinair magazine, een persoonlijke sommelier en een moderne collectieapp tegelijk.
**Geen Vivino:** geen publieke recensies, geen sociale functies, geen ranglijsten.

Over tien jaar is KURK. een persoonlijk wijnarchief: niet alleen voorraad, maar ook
smaakontwikkeling, culinaire ontdekkingen en herinneringen.

## 2. Scope

- Eén gebruiker, geen publieke registratie, Nederlandstalige interface.
- Primair iPhone, ook iPad en desktop; installeerbaar als PWA.
- Geen sociale functies, abonnementen, betalingen of advertenties.
- Delen kan alleen als PDF of afbeelding (V3).

## 3. Productprincipes

1. Inhoudelijke betrouwbaarheid boven volledigheid.
2. Gebruiksgemak boven technische complexiteit.
3. Kwaliteit boven kwantiteit.
4. Visuele schoonheid en redactionele kwaliteit.
5. Informatie in dieptelagen (Essentie → Sommelier → Verdieping).
6. AI ondersteunt, maar verzint geen wijnfeiten.
7. Persoonlijke smaak staat los van professionele oordelen.
8. Handmatige controle en correctie zijn altijd mogelijk.
9. Zonder AI blijft normaal collectiebeheer volledig bruikbaar.
10. Geen functie alleen omdat het technisch kan.

**Prioriteiten:** betrouwbaar onderzoek 10, visuele kwaliteit 10, moeiteloos toevoegen 10,
sommelier 9, statistiek 7, technische schaalbaarheid 3.

## 4. Het verhaal van de fles

Elke fles krijgt naast feiten ook een persoonlijke laag:

| Moment | Vraag | Veld |
|---|---|---|
| Aankoop | Waar en waarom gekocht? | `lots.story`, `lots.supplier`, `lots.purchased_at` |
| Bewaren | Voor welke gelegenheid? | `lots.intended_for`, `reservations` |
| Openen | Wanneer, met wie, bij welk gerecht? | `tastings.occasion`, `tastings.food`, `tastings.company` |
| Herinneren | Wat vond je ervan? | `tastings.score`, `tastings.notes`, `tastings.buy_again` |

*Vandaag* haalt zo nu en dan een herinnering naar boven ("Drie jaar geleden opende je de
Tondonia 2012 bij lamsschouder — je gaf hem een 9").

## 5. Informatiearchitectuur

```
KURK.
├── Vandaag                       (start, tab 1)
│   ├── Kelder in cijfers         flessen · unieke wijnen · op dronk
│   ├── Drinkradar                tijdlijn + "binnenkort openen"
│   ├── Uitgelicht                één wijn uit eigen kelder, redactioneel
│   ├── Onderzoek gereed          paspoorten die net klaar zijn
│   ├── Herinnering               uit het proefboek
│   └── Snelle acties             Scan · Fles openen · Proefnotitie
│   (V2: "Wat eten we vanavond?" → Sommelier)
├── Kelder                        (tab 2)
│   ├── Collectie                 lijst / galerij, zoeken, filters, sortering
│   │   └── Wijnpaspoort          Essentie · Sommelier · Verdieping · Mijn fles
│   │       ├── Voorraad & aankopen
│   │       ├── Bronnen
│   │       ├── Proefhistorie
│   │       └── Acties: fles openen · reserveren · corrigeren · opnieuw onderzoeken
│   ├── Archief                   wijnen met voorraad 0 (paspoort blijft)
│   └── Statistieken (V1 basis)   type, land, jaargang, waarde, drinkradar
├── Scan                          (tab 3, centraal)
│   ├── Foto (voor/achter)
│   ├── Uit fotobibliotheek
│   ├── Tekst / handmatig
│   └── Bulk (meerdere flessen achter elkaar)
├── Sommelier                     (tab 4; V1: ingetogen "binnenkort" + drinkadvies op regels)
│   └── V2: gesprek, wijn-spijs, vergelijken, menuplanner, aankoopadvies
└── Ontdek                        (tab 5)
    ├── Proefboek                 alle proefnotities, tijdlijn
    ├── Wijnkennis                woordenlijst + cursusmodules (bestaande repo-inhoud)
    ├── V2: Smaak-DNA, Kelderanalyse
    └── V3: Atlas, Wrapped, Wijnkaart-export
Instellingen (via avatar/KURK.-logo): locaties, export & back-up, AI-budget, bronnenbibliotheek
```

Elke kernactie is in **maximaal drie tikken** bereikbaar:
- Fles toevoegen: Scan (1) → foto (2) → bevestigen (3) → opslaan.
- Fles openen: Kelder → wijn → "Open een fles", of Vandaag → snelle actie.
- Proefnotitie: na openen direct aangeboden, of via Ontdek → Proefboek → +.

## 6. Gebruikersflows

### 6.1 Wijn toevoegen (kernflow, doel: ≤ 30 s actieve handelingen)

```
[Scan] ─▶ Camera (systeem) ─▶ foto voor (+ optioneel achter)
        │
        ▼  (± 3–6 s, skeleton met etiketfoto)
  Identificatie: kandidaten met zekerheid
  ┌───────────────────────────────────────────┐
  │ R. López de Heredia · Viña Tondonia        │
  │ Reserva · Rioja DOCa · 2012     ●●●●○      │
  │ [ Ja, dit is hem ]                          │
  │  Andere mogelijkheden (2) · Corrigeren      │
  │  ⚠ Al in je kelder: 2 flessen → "Voorraad toevoegen" │
  └───────────────────────────────────────────┘
        │ bevestigd
        ▼
  Toevoegen aan kelder
   aantal [1]  formaat [75 cl]  prijs [€   ]  locatie [laatst gebruikt]
   datum [vandaag]  leverancier [laatst gebruikt]  ▸ meer (verhaal, gelegenheid)
   [ Opslaan ]
        │
        ▼
  Wijn staat direct in Kelder met label "Wordt onderzocht…"
  Brononderzoek loopt op de achtergrond (1–4 min) → melding op Vandaag/Kelder
```

Varianten:
- **Duplicaat:** dezelfde wijn en jaargang bestaan al → alleen een nieuwe aankoop (lot), geen nieuw paspoort.
  Zelfde wijn, andere jaargang → nieuw jaargangpaspoort, producent- en wijngegevens hergebruikt.
- **Onzeker of mislukt:** tekstinvoer met autocomplete op de eigen bibliotheek; jaargang mag "onbekend" of "NV" zijn.
- **Zonder AI** (storing, budget op): handmatige invoer → paspoort "niet onderzocht", later alsnog te onderzoeken.
- **Bulk:** meerdere foto's achter elkaar; identificatie per foto parallel; daarna één bevestigingslijst.

### 6.2 Brononderzoek (achtergrond)

`identificeren → producentdomein vaststellen → zoeken in toegestane bronnen → ophalen →
gestructureerd extraheren → valideren → paspoort publiceren`. Details in [AI.md](./AI.md) en
[SOURCES.md](./SOURCES.md). Je kunt het paspoort openen terwijl het onderzoek nog loopt (Essentie
op basis van de identificatie, daaronder "onderzoek loopt").

### 6.3 Fles openen

```
Wijnpaspoort ─▶ [Open een fles]
  Sheet: Serveeradvies   16–18 °C · decanteren 1 uur · Bourgogneglas
         Welke fles?     (lot/locatie, als er meerdere zijn)
         Gereserveerd?   waarschuwing als dit een gereserveerde fles is
  [ Bevestig — voorraad −1 ]   ← pas na bevestiging
  ─▶ "Wil je een proefnotitie maken?"  [Nu] [Straks herinneren] [Nee]
```

Ook mogelijk: weggegeven, gebroken/kurk, correctie (elk een eigen voorraadgebeurtenis).

### 6.4 Proefnotitie

Eén scherm, alles optioneel behalve het cijfer:
- Cijfer 1–10 (grote cijferrij, halve punten toegestaan)
- Vrije tekst (iOS-dicteren via toetsenbord) → "Structureer" → AI zet de tekst om in aroma's,
  structuur en oordeel. **Alleen wat jij zei**; het voorstel ter controle naast je eigen tekst.
- Gerecht, gelegenheid, gezelschap, foto
- Prijs-kwaliteit (−, ±, +), Opnieuw kopen (ja / twijfel / nee)

### 6.5 Corrigeren

Elk veld in het paspoort heeft "Corrigeer". Een correctie wordt een feit met herkomst
`personal/manual`, gaat altijd voor en wordt bij opnieuw onderzoeken niet overschreven.

## 7. Functionele eisen V1 (samengevat)

- Wijnregistratie: foto, fotobibliotheek, tekst, handmatig, bulk; duplicaatherkenning; onbekende jaargang.
- Wijnpaspoort: drie lagen; bronnen per feit; onbekend expliciet waar relevant.
- Voorraad: aantallen, aankopen, prijs, leverancier, formaat, locatie, reserveringen, historie,
  gedronken/weggegeven/verwijderd, correcties.
- Drinkradar: zes categorieën (Nog bewaren, Drinkbaar, Waarschijnlijk optimaal, Binnenkort
  overwegen, Mogelijk over de piek, Onbekend) — altijd als schatting.
- Proefboek: zie 6.4. Paspoort en historie blijven bestaan bij voorraad 0.
- Export (JSON, CSV, foto's als ZIP) en back-up.
- Offline lezen van de collectie.
