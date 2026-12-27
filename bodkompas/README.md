# Bodkompas

Rekenhulp die het winnende bod op een huis schat als kansverdeling, een bod adviseert binnen je
eigen maximum, en leert van elke echte verkoopprijs die je invoert.

- `index.html`: de pagina. Openen in een browser is genoeg.
- `model.js`: het rekenmodel, zonder dependencies.
- `markt.js`: gegenereerde marktcijfers per regio en woningtype (NVM) en prijsstijging (CBS).
- `data/haal-marktcijfers.py`: ververst `markt.js`. Elk kwartaal draaien, rond de tweede week van
  januari, april, juli en oktober. Draai daarna de tests en werk het artifact bij.
- `test/`: `node --test` vanuit deze map.

## Opslag

Als Claude-artifact staat het logboek in de database van dat artifact. Lokaal geopend staat het in
`localStorage` van die browser. Zet nooit een echt logboek in deze repository.

## Model

Bayesiaanse lineaire regressie op `ln(verkoopprijs / vraagprijs)` met een Student-t als voorspelling.
Startwaarden en hun herkomst staan bij `SPREAD`, `DURATION` en `PRIORS` in `model.js`; wat daar
"aanname" heet, is niet uit data afgeleid. Voorspellingen worden bij het opslaan vastgezet, zodat de
score in de pagina eerlijk meet hoe goed het model vooraf was.
