# Bronnenonderzoek: werkwijze voor de nachtelijke ronde

KURK. zelf kan niet op internet. Daarom onderzoekt Claude elke nacht buiten de app een paar wijnen
met de zoekmachine (WebSearch) en schrijft de gevonden feiten, met bron, in de database van het
artifact (`db_write` op slug `6290fa44-6a38-401f-a09c-fdc1bd03fd05`).

Directe paginabezoeken (WebFetch) worden in deze omgeving door het netwerk geblokkeerd. Gebruik dus
de zoekmachine; de URL's die die teruggeeft zijn de bronnen. Gebruik nooit een URL die niet in een
zoekresultaat stond.

## Welke wijnen

Maximaal **3 wijnen per nacht**, in deze volgorde:

1. `bronnenVerzoek: true` (gemarkeerd door Jurgen; ook als ze al eerder onderzocht zijn);
2. wijnen zonder `onderzoek.datum`, met voorraad > 0, nieuwste (`aangemaakt`) eerst;
3. wijnen zonder `onderzoek.datum` met voorraad 0;
4. niets anders. Een wijn die al onderzocht is, gaat pas opnieuw als hij gemarkeerd is.

Staat er niets op de lijst, doe dan niets en schrijf niets.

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

## Formaat (in het wijndocument)

```js
bronnen: [ { url, titel, type: 'producent'|'herkomstorganisatie'|'pers'|'criticus'|'wijnhandel', geraadpleegd: 'YYYY-MM-DD' } ],
onderzoek: {
  datum: 'YYYY-MM-DD', methode: 'zoekmachine',
  samenvatting: 'twee zinnen: wat de bronnen bevestigen of toevoegen',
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

Schrijf met `db_write` op `update` met `ifVersion` van je laatste `db_get`. Een conflict = opnieuw
lezen en opnieuw schrijven. Herlees na het schrijven en controleer dat elk bronnummer bestaat.

## Afsluiten

Meld in één korte alinea welke wijnen zijn onderzocht en wat er opviel (of dat er niets te doen
was). Geen commits nodig: het onderzoek staat in de database, niet in de repository.
