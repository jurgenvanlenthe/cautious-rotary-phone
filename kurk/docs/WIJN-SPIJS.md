# Wijn en spijs — het kader van de Keldermeester

Dit kader staat als `PAIR_KADER` in `app/index.html` en gaat mee in elke vraag aan de
Keldermeester (kelder én wijnkaart) en bij "Verras me" op de wijnpagina. Het zijn
**redeneerregels**, geen feiten die in de app getoond worden; de app toont alleen het advies,
en elke verrassende combinatie gaat langs de tweede, aparte controle (`checkClaims`).

## Hoe de Keldermeester kijkt

1. **Gerecht ontleden**: wat domineert (vaak saus, bereiding of garnering), gewicht en
   intensiteit, vet, eiwit, zout, zuur, zoet, umami, bitter, pittigheid, kruiden, aroma's.
2. **Wijn tot in zijn herkomst kennen**: structuur (zuur, tannine, body, alcohol, restzoet,
   hout, mousse), aromaprofiel en rijpheid; klimaat, bodem, druif, bereiding en rijping
   verklaren dat profiel. De kelderlijst geeft daarom per fles ook stijl, aroma's en alcohol mee.
3. **Vaste wisselwerkingen** (zie bronnen):
   - zoet en umami in het eten → wijn droger, bitterder, zuurder, minder fruitig [1][2]
   - zout en zuur in het eten → wijn zachter, ronder, fruitiger [1][2]
   - zuur gerecht vraagt minstens zoveel zuur in de wijn [1]
   - zoet gerecht: wijn minstens zo zoet
   - pittigheid versterkt alcohol, tannine, bitterheid en zuur; restzoet tempert [1][3]
   - vet en eiwit verzachten tannine (tannine bindt aan eiwitten; lipiden vangen tannine weg) [4][5]
   - zuur en mousse frissen vet en frituur op [6]
   - sommige rode wijnen geven bij vis/schaaldieren een visachtige, metaalachtige nasmaak,
     in onderzoek gekoppeld aan ijzer in de wijn [7]
4. **Strategieën**: gelijk gewicht, aanvullen (gedeeld aroma als brug), contrast, streek bij streek.

## De verrassende optie

- **Keldermeester (kelder)**: naast de keuzes uit de kelder en de beste match om te kopen
  altijd één `verrassing`: een fles uit de kelder óf een stijl om te zoeken, met *principe*,
  *waarom* en *let op*. Nooit een herhaling van de andere adviezen.
- **Wijnkaart**: rollen *beste*, *veilig* en *verrassend* (oude waarde `avontuurlijk` wordt
  als *verrassend* gelezen), elk met een *principe*.
- **Wijnpagina**: het paspoort krijgt `spijsVerrassing {gerecht, waarom, check}`; voor wijnen
  met een ouder paspoort maakt de knop "Verras me" alleen dat onderdeel ("Iets anders" voor een nieuw idee).
- Controle: de combinatie zelf en eventuele voorbeeldwijnen gaan langs `checkClaims`.
  *fout* = weg; *twijfel* = zichtbaar als "niet zeker" met zoeklink.

## Bronnen (geraadpleegd 2026-12-09, via zoekresultaten)

1. Decanter, *Chinese food and wine matching (WSET Level 2)* — https://www.decanter.com/learn/wset/chinese-food-and-wine-matching-wset-level-2-296275/
2. Wine Companion, *Quick tips: food and wine simplified* — https://www.winecompanion.com.au/resources/food-and-wine/quick-tips-food-and-wine-simplified
3. InsideHook, *7 Essential Wine and Spicy Food Pairings* — https://www.insidehook.com/article/booze/wine-spicy-food-pairings
4. McRae & Kennedy, *Wine and Grape Tannin Interactions with Salivary Proteins* (Molecules, 2011) — https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6259628/
5. ScienceDaily, *Dietary fats interact with grape tannins* (Géan et al., 2021) — https://www.sciencedaily.com/releases/2021/03/210303081358.htm
6. Wine Folly, *Fried Chicken Wine Pairings* — https://winefolly.com/wine-pairing/fried-chicken-wine-pairings/
7. ScienceDaily, *Red wine with fish: iron is the culprit* (Tamura et al., 2009) — https://www.sciencedaily.com/releases/2009/10/091021115013.htm

Bronnen 1–3 zijn secundair (vakbladen/studiemateriaal) maar onderling consistent; over umami
lopen de adviezen uiteen, daarom staat alleen het algemeen erkende effect in het kader.
