# SOURCES — Bronnenbeleid (harde eis)

> Alle professionele wijninformatie is herleidbaar naar een werkelijke, controleerbare bron.
> Geen bron → geen feit. Een AI-inschatting is toegestaan, maar alleen als ze zichtbaar als
> inschatting is gelabeld.

## 1. Wat het onderzoek in de planningsfase opleverde (december 2026)

- **Criticus-API's zijn niet bedoeld voor particulieren.** De API's van JancisRobinson.com, Robert
  Parker Wine Advocate en Vinous lopen via **Liv-ex**, vereisen een (bedrijfs)lidmaatschap en
  zijn niet beschikbaar voor privépersonen. Vinous vraagt daarnaast een Enterprise-abonnement.
- **JancisRobinson.com** verbiedt in de lidmaatschapsvoorwaarden uitdrukkelijk het automatisch
  crawlen of uitlezen van de proefnotitiedatabase. Commercieel hergebruik van notities is voorbehouden
  aan professionele leden.
- **Wine Advocate, Vinous, Wine Spectator, RVF en Gambero Rosso**: de inhoud (scores en notities)
  staat overwegend achter een betaalmuur. Openbaar zijn artikelen, nieuws, regio- en jaargangoverzichten
  en soms de score zonder de notitie.
- **Decanter**: deels gratis artikelen en regiogidsen; notities en scores grotendeels achter Premium.
- **Producenten en officiële organisaties** publiceren vrijwel altijd openbaar: technische fiches
  (vaak als pdf), wijngaardinformatie, oogstverslagen en appellatieregels.

**Conclusie:** de AI haalt geen criticusnotities of -scores op van achter een betaalmuur en scraapt
ze ook niet. Het geautomatiseerde onderzoek steunt op de producent, officiële organisaties en
openbare vakinhoud. Oordelen van critici voeg je zelf toe vanuit je eigen abonnementen, als
privéreferentie.

## 2. Bronniveaus

| Niveau | Soort | Voorbeelden (startlijst, te valideren in M4) | Automatisch zoeken | Automatisch ophalen |
|---|---|---|---|---|
| **A — Producent** | Officiële site van de producent, technische fiches, oogstverslagen | per wijn vastgesteld domein | ✓ | ✓ |
| **B — Officieel** | Herkomstorganisaties, consorzi, consejos reguladores, interprofessies, registers | `inao.gouv.fr`, `ec.europa.eu` (eAmbrosia-register), `riojawine.com`, `bourgogne-wines.com`, `bordeaux.com`, `champagne.fr`, `barolobarbaresco.com` / Consorzio-sites, `chianticlassico.com`, `vinsalsace.com`, `vins-rhone.com`, `deutscheweine.de`, `austrianwine.com`, `winesofportugal.info`, `ivdp.pt` | ✓ | ✓ |
| **C — Vakpublicaties (openbaar deel)** | Openbare artikelen, regio- en jaargangoverzichten, educatief materiaal | `decanter.com`, `jancisrobinson.com` (alleen artikelen en verwijzingen; zie §4), `winespectator.com`, `vinous.com`, `robertparker.com`, `larvf.com`, `gamberorosso.it`, `wsetglobal.com`, `guildsomm.com` | ✓ | per domein (`fetch_allowed`) |
| **D — Eigen abonnement** | Jouw handmatige criticusreferentie | wat jij invoert | — | — |

**Uitgesloten als inhoudelijke autoriteit:** Vivino en andere consumentenrecensies, forums,
willekeurige blogs, Wikipedia (alleen eventueel om een producentdomein te vinden, nooit als bron
van een feit), webwinkels en verkoopteksten van handelaren. Ook niet toegestaan als "producent": de
pagina van een importeur, tenzij het een technische fiche ván de producent is.

De lijst leeft in de tabel `library.trusted_domains` en wordt door jou beheerd. Een nieuw domein
wordt pas toegevoegd na jouw goedkeuring.

## 3. Wat we per bron vastleggen

URL (genormaliseerd), titel, brontype, auteur (indien bekend), publicatiedatum (indien bekend),
**raadpleegdatum**, waarop de bron betrekking heeft (wijn en jaargang), hoe hij gevonden is, een hash
van de inhoud en **alleen de korte geciteerde fragmenten** die een feit onderbouwen. We bewaren
geen volledige pagina's.

## 4. Auteursrecht en voorwaarden

- **Geen omzeiling** van een betaalmuur, login, robots-uitsluiting of rate limit. Ophalen gebeurt
  uitsluitend via de web_fetch-tool van Anthropic, op openbaar bereikbare pagina's.
- Per domein bepaalt `fetch_allowed` of ophalen mag. Voor `jancisrobinson.com` staat het
  standaard **uit**: zoekresultaten mogen als verwijzing en link dienen, de proefnotitiedatabase
  wordt niet uitgelezen.
- In het paspoort komen **eigen Nederlandstalige samenvattingen** van feiten en hooguit korte
  citaten (één zin) ter onderbouwing, altijd met de bron. Geen integrale proefnotities van
  critici, tenzij jij die zelf invoert voor privégebruik.
- Een criticusscore uit een openbare bron (bijv. een openbaar artikel) mag als feit met bron worden
  opgenomen. Een score van achter een betaalmuur alleen via jouw handmatige invoer.
- Exports bedoeld om te delen (wijnkaart, PDF; V3) bevatten nooit criticusinhoud uit niveau D.

*Dit is een zorgvuldige werkwijze, geen juridisch advies. Voor privégebruik zonder openbaarmaking
zijn de risico's klein; de regels hierboven houden het ook zo.*

## 5. Herkomstcategorieën (zichtbaar in de UI)

| Categorie | Betekenis | Bron vereist |
|---|---|---|
| **Bronfeit** | Feitelijke informatie uit niveau B of C | ja |
| **Producent** | Zegt de producent over zijn eigen wijn (kan wervend zijn — zo gelabeld) | ja |
| **Criticus** | Onafhankelijk professioneel oordeel | ja (link; bij niveau D handmatig) |
| **AI-inschatting** | Afgeleid door AI uit bronfeiten en algemene kennis, met onderbouwing | nee — wel `basis` |
| **Persoonlijk** | Jouw proefervaring of correctie | nee |

## 6. Specificiteit: gaat dit wel over déze wijn?

Elk feit krijgt een `scope`: `this_vintage`, `this_wine` (alle jaargangen), `producer`,
`appellation`, `region_general` of `style_general`. Controles:
- `this_vintage` vereist dat de jaargang in het geciteerde fragment staat, of in de titel of URL van de bron.
- `this_wine` vereist dat de cuvéenaam in het fragment, de titel of de URL staat.
- Twijfel → de scope wordt verbreed (bijv. naar `producer`) en niet verkleind.
- In de UI krijgt algemene informatie een prefix: "Algemeen voor Rioja Reserva: …".

## 7. Drinkvensters

Rangorde: (1) producent, specifiek voor de jaargang; (2) criticus (openbaar of handmatig); (3) officiële
of vakpublicatie over de jaargang en de regio (vintage chart). Is geen van deze er, dan (4) een
**AI-inschatting** (alleen als `settings.allow_ai_estimates`) met de onderbouwing (stijl,
appellatie, jaargangkarakter met bron, bewaarcondities) en zekerheid **laag** of **middel**. Anders: Onbekend.
