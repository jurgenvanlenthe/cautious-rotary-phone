# KURK. — Tussen Kurk & Kelder

## Identiteit
Een persoonlijke digitale wijnkelder. Redactioneel, Bourgondisch, eigenzinnig, premium zonder snobisme. Het logo is een digitaal overgetrokken en opgeschoonde versie van de twee gekozen beeldreferenties; het is geen geïdentificeerd commercieel lettertype. De SVG's bevatten paden en vereisen geen fontbestand.

## Kleur
- Bordeaux `#60091D`: primair merk, koppen en acties.
- Crème `#F4E7D7`: warme merkachtergrond.
- Oker `#C88719`: de kenmerkende punt en kleine accenten. Niet voor kleine tekst op crème.
- Mosgroen `#26372B`: secundaire typografie.
- Off-white `#FFFAF4`, tekst `#32252A`, lijn `#D9C9BD`: interface.

## Logo's
- `kurk-logo.svg`: primair woordmerk, transparant. Gebruik in de appheader, vanaf ongeveer 90 px breed.
- `kurk-logo-met-payoff.svg`: volledig merk, transparant. Gebruik bij onboarding en grotere redactionele toepassingen; vanaf circa 280 px breed.
- `kurk-beeldmerk.svg`: compact K.-monogram, transparant. Gebruik in kleine UI-onderdelen.
- `*-inverse.svg`: crèmekleurig logo met okerpunt voor bordeaux of donkere ondergronden.
- `kurk-app-icon.svg` / PNG: appicoon met bordeauxgolf en crème achtergrond, zonder ingebakken afgeronde hoeken. Het OS past zelf een masker toe.
- `kurk-app-icon-maskable-512.png`: aparte Android/PWA maskable variant.
- `kurk-favicon.svg`, `favicon.ico`: browsericoon.

## Gebruik
Laat rond logo's minimaal de diameter van de okergele punt vrij. Rek de logo's niet uit, voeg geen slagschaduw of verloop toe, verander de punt niet van kleur en plaats het woordmerk niet op een drukke foto. De golf hoort bij het appicoon en mag als redactioneel motief terugkomen; niet standaard onder ieder woordmerk.

Gebruik een elegante serif voor redactionele koppen (Georgia als eenvoudige fallback) en een heldere systeem-sans voor bediening. Gebruik de SVG's voor het logo, typ het niet na met een font.

## Claude Code
Kopieer de assets naar `public/brand/`. Gebruik de SVG als primaire logoasset, de 180px PNG als apple-touch-icon en de 192/512 PNG's in het PWA-manifest. Voeg de maskable variant toe met `purpose: "maskable"`. Neem de kleurvariabelen uit `brand-tokens.css` op in het design system. `manifest-icons.json` is een voorbeeldfragment; voeg `start_url`, `scope` en overige projectinstellingen toe aan het daadwerkelijke manifest.

Voorbeeld: `<img src="/brand/kurk-logo.svg" alt="KURK." width="120" />`

Voorbeeld: `<link rel="apple-touch-icon" href="/brand/kurk-app-icon-180.png" />`

## Status
Merkassets zijn digitale uitwerkingen van de gekozen inspiratie. Naam- en merkrechten zijn niet onderzocht. De appiconen zijn niet op een fysiek toestel getest.
