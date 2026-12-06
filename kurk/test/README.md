# Proefrondes voor KURK.

Lokale tests met een nagebootste `window.claude` (database, Claude-antwoorden, foto-opslag) en een gevulde testkelder.

```
cd kurk/app && python3 -m http.server 8765 &
cd kurk/test
node func.js        # functionele controles (zoeken, filters, corrigeren, reserveren, archief, verwijderen, export, geen zijwaarts scrollen)
node tour.js        # schermafdrukken van alle schermen in l/ (licht)
node tour.js dark   # idem in d/ (donker)
```

- `seed.js` — testkelder met acht wijnen, proefnotities, winkels en verlanglijst (alleen testdata).
- `mock.js` — nagebootste capabilities; Claude-antwoorden zijn vaste voorbeelden per soort vraag.
- `img/` — gegenereerde etiketfoto's voor de test.
