# Bronnenonderzoek: werkwijze voor de nachtelijke ronde

KURK. zelf kan niet op internet. Daarom onderzoekt Claude elke nacht buiten de app wijnen
met de zoekmachine (WebSearch) en schrijft de gevonden feiten, met bron, in de database van het
artifact (`db_write` op slug `6290fa44-6a38-401f-a09c-fdc1bd03fd05`).

Directe paginabezoeken (WebFetch) worden in deze omgeving door het netwerk geblokkeerd. Gebruik dus
de zoekmachine; de URL's die die teruggeeft zijn de bronnen. Gebruik nooit een URL die niet in een
zoekresultaat stond.

## Welke wijnen (afspraak met Jurgen, 9 december 2026)

- **Nieuwe wijnen de eerste nacht**: elke wijn zonder `onderzoek.datum` wordt dezelfde nacht onderzocht,
  hoeveel het er ook zijn.
- **Gemarkeerde wijnen** (`bronnenVerzoek: true`) ook altijd dezelfde nacht.
- **Elke wijn eens per twee weken opnieuw**: is `onderzoek.datum` 14 dagen of ouder, dan is hij aan de
  beurt voor een herziening. Om de nachten gelijkmatig te houden: hooguit **3 herzieningen per nacht**,
  oudste `onderzoek.datum` eerst, wijnen met voorraad vóór wijnen met voorraad 0. Wat blijft liggen,
  komt de volgende nacht.

Volgorde binnen een nacht: gemarkeerd → nieuw (nieuwste `aangemaakt` eerst) → herzieningen.
Staat er niets op de lijst, doe dan niets en schrijf niets.

## Herziening (wijn die al onderzocht is)

Zoek opnieuw, gericht op wat nog ontbreekt (`nietGevonden`), op een fiche van precies deze jaargang,
nieuwe oordelen van critici en wat er sinds de vorige keer veranderd is. Schrijf daarna:

- bestaande `bronnen` blijven op hun plaats (de nummers in feiten verwijzen ernaar); nieuwe bronnen
  komen achteraan;
- bestaande feiten blijven staan, tenzij een betere bron ze tegenspreekt: dan gaat het verschil naar
  `afwijkend` en past de tekst zich aan;
- nieuwe feiten erbij; wat nu wel gevonden is, gaat uit `nietGevonden`;
- `onderzoek.datum` wordt de datum van vandaag, ook als er niets nieuws is (dan blijft de rest gelijk).
  Zet bij iets nieuws in `onderzoek.nieuw` één korte zin over wat erbij kwam, anders `null`.

## Wat zoeken

Wat een ervaren sommelier wil weten: druiven en percentages, wijngaard (ligging, bodem, leeftijd
stokken, teeltwijze), vinificatie en opvoeding (vat, maanden, nieuw hout), alcohol, het groeijaar,
oordelen van critici of gidsen (met naam en score), drinkvenster van een criticus, het huis
(eigenaar, geschiedenis, classificatie), de tweede/eerste wijn, en echte weetjes.

Voorkeur voor bronnen: producent (technische fiche) → herkomstorganisatie → wijnpers en critici →
gespecialiseerde handel. Geen pagina's achter een betaalmuur of login.

Zoek 2 tot 4 keer per wijn: producent + naam + jaar + "fiche technique / ficha técnica /
technical sheet", daarna gericht op wat ontbreekt.

## Harde regels

- **Alleen wat er in een zoekresultaat staat**, en elk feit krijgt het nummer van de bron waar het
  vandaan komt. Kun je een feit niet aan een specifieke URL koppelen: weglaten.
- **Jaargang telt.** Geldt een gegeven voor een ander jaar of is het jaar onbekend, zeg dat in de
  tekst ("op een fiche zonder jaartal") en zet het **niet** in `velden`.
- Bronnen spreken elkaar tegen → zet het in `afwijkend`, niet in `velden`.
- **`correcties` nooit aanraken.** Die van Jurgen winnen altijd (de app regelt dat).
- **`paspoort` niet herschrijven**, met één uitzondering: een tekst die duidelijk midden in een woord
  is afgekapt, mag je netjes inkorten tot een hele zin of korte frase (zonder nieuwe inhoud).
- Voorraad, aankopen, gebeurtenissen en foto's nooit aanraken.
- Niet gevonden is niet gevonden: zet het in `nietGevonden`.
- Schrijf in het Nederlands, je-vorm, kort en precies.

## Drinkvenster: elke fles heeft er een (afspraak 9 december 2026)

Jurgen wil bij elke fles een drinkradar. Volgorde in de app: `correcties` → `onderzoek.velden.drinkvenster`
(venster van een criticus of producent, met bron) → `vensterSchatting` → `paspoort.drinkvenster`.

- Vind je een drinkvenster van een criticus of de producent voor **precies deze jaargang**: zet het in
  `onderzoek.velden.drinkvenster` met bron.
- Zo niet, en heeft de wijn nog geen `vensterSchatting`, of is het paspoortvenster een inschatting met
  zekerheid `laag`: schrijf een **onderbouwde inschatting** in `vensterSchatting`:
  `{ waarde: {van, piekVan, piekTot, tot}, onderbouwing: '1–2 zinnen', zekerheid: 'laag'|'middel'|'hoog', bron: [n], datum, door: 'onderzoek' }`.
  Baseer je op wat de bronnen zeggen (opvoeding, alcohol, zuur, restsuiker, bewaaradvies van een handel,
  vensters van andere jaargangen) en op hoe dit type wijn doorgaans rijpt. Liever voorzichtig dan te lang.
  Zonder jaargang: reken vanaf de aankoopdatum. De `bron`-nummers wijzen naar `bronnen`; de redenering
  zelf is een inschatting en staat in de app ook zo gelabeld.
- Bij een herziening: pas `vensterSchatting` alleen aan als er nieuw bewijs is.

## Formaat (in het wijndocument)

```js
bronnen: [ { url, titel, type: 'producent'|'herkomstorganisatie'|'pers'|'criticus'|'wijnhandel', geraadpleegd: 'YYYY-MM-DD' } ],
onderzoek: {
  datum: 'YYYY-MM-DD', methode: 'zoekmachine',
  samenvatting: 'twee zinnen: wat de bronnen bevestigen of toevoegen',
  nieuw: 'bij een herziening: één zin over wat erbij kwam, anders null',
  velden: { druiven: { waarde: [{naam, pct}], bron: [1] }, drinkvenster: { waarde: {van,piekVan,piekTot,tot}, bron: [n] } },
  verdieping: { huis|wijngaard|terroir|klimaat|vinificatie|jaargang|bijzonder: { tekst, bron: [n] } },
  feiten: [ { soort: 'feit'|'oordeel'|'weetje', tekst, bron: [n] } ],
  afwijkend: [ { tekst, bron: [n] } ],
  nietGevonden: [ 'kort label' ]
}
```

Bronnummers zijn 1-based posities in `bronnen`. `velden` gebruikt dezelfde sleutels als het
paspoort (`druiven`, `drinkvenster`, `serveren`, `structuur`, ...) en wint in de app van het
paspoort, maar niet van `correcties`. Zet `bronnenVerzoek: false` na het onderzoek.

**Na een identiteitswijziging** (Jurgen paste naam, producent of jaargang aan) zet de app
`idGewijzigd: "<datum>"`, maakt `onderzoek.velden` leeg, verwijdert `vensterSchatting` en markeert de
wijn (`bronnenVerzoek: true`). Onderzoek zo'n wijn dan **als nieuw** voor de nieuwe gegevens: vervang
`samenvatting`, `feiten`, `afwijkend`, `nietGevonden` en `verdieping` volledig (oude teksten die
alleen bij de vorige jaargang of wijn hoorden niet laten staan; een `verdieping`-sleutel die vervalt
verwijder je met `{"__delete__": true}`), en verwijder daarna de markering met
`"idGewijzigd": {"__delete__": true}`. Bronnen die niet meer bij de wijn horen blijven in `bronnen`
staan (nummers verschuiven anders), maar er wordt niet meer naar verwezen.

Schrijf met `db_write` op `update` met `ifVersion` van je laatste `db_get`. Een conflict = opnieuw
lezen en opnieuw schrijven. Herlees na het schrijven en controleer dat elk bronnummer bestaat.

## Afsluiten

Meld kort welke wijnen nieuw zijn onderzocht, welke herzien en wat er opviel (of dat er niets te doen
was). Geen commits nodig: het onderzoek staat in de database, niet in de repository.
