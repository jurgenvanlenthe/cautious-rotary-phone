#!/usr/bin/env python3
"""Ververst ../markt.js met de nieuwste kwartaalcijfers van NVM en CBS.

Gebruik: python3 data/haal-marktcijfers.py   (vereist: pdftotext uit poppler-utils)
"""
import json
import re
import subprocess
import tempfile
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

NVM = 'https://www.nvm.nl'
CBS = 'https://opendata.cbs.nl/ODataApi/odata/85773NED/TypedDataSet?$format=json'
TYPES = {'Tussenwoning': 'tussen', 'Hoekwoning': 'hoek', '2-onder-1-kap': 'kap',
         'Vrijstaand': 'vrij', 'Appartement': 'app', 'Totaal': 'totaal'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
        return r.read()


def column(text, start, end):
    """Laatste kwartaal (derde kolom) per woningtype uit een tabel in de pdf."""
    begin = text.index(start)
    segment = text[begin:text.index(end, begin + 10) if end else None]
    out = {}
    for label, key in TYPES.items():
        m = re.search(re.escape(label) + r'\s+(\S+)\s+(\S+)\s+(-?[\d.]+(?:,\d+)?)%?(?=\s|$)', segment)
        if not m:
            raise ValueError(f'{label} niet gevonden onder {start!r}')
        out[key] = float(m.group(3).replace('.', '').replace(',', '.'))
    return out


def read_region(path):
    with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
        f.write(get(NVM + path)); f.flush()
        text = subprocess.run(['pdftotext', '-layout', f.name, '-'], check=True, capture_output=True, text=True).stdout
    title, quarter = re.search(r'kwartaalcijfers\s+(.+?)\s*\|\s*(\de kwartaal \d{4})', text).groups()
    over = column(text, 'Vraag-verkoopprijsverschil', '% Boven')
    above = column(text, '% Boven vraagprijs', None)
    count = column(text, 'Aantal transacties  ', 'Transactieprijs  ')
    price = column(text, 'Transactieprijs  ', 'Transactieprijs per m')
    per_m2 = column(text, 'Transactieprijs per m', 'Verkooptijd  ')
    days = column(text, 'Verkooptijd  ', 'Aantal in aanbod')
    rows = {k: [over[k], above[k], int(count[k]), int(price[k] * 1000), int(per_m2[k]), int(days[k])] for k in TYPES.values()}
    for k, r in rows.items():
        if not 40 < r[3] / r[4] < 320:
            raise ValueError(f'{title} {k}: prijs {r[3]} en m²-prijs {r[4]} passen niet bij elkaar')
    return title.strip(), quarter, rows


def main():
    page = get(NVM + '/wonen/marktinformatie-wonen/').decode()
    links = sorted({m for m in re.findall(r'/media/[^"\\ ]+?\.pdf', page)
                    if re.search(r'/marktoverzicht-(regio-|nederland-\d)', m)})
    with ThreadPoolExecutor(6) as pool:
        regions = list(pool.map(read_region, links))
    quarters = {q for _, q, _ in regions}
    if len(quarters) != 1 or len(regions) < 41:
        raise SystemExit(f'Onverwacht: {len(regions)} overzichten, kwartalen {quarters}. markt.js is niet aangepast.')
    months = [r for r in json.loads(get(CBS))['value'] if 'MM' in r['Perioden']]
    last = max(months, key=lambda r: r['Perioden'])
    data = {
        'kwartaal': quarters.pop(),
        'prijsstijging': last['OntwikkelingTOVEenJaarEerder_3'],
        'prijsmaand': last['Perioden'].replace('MM', '-'),
        'regios': {t: v for t, _, v in sorted(regions, key=lambda r: (r[0] != 'Nederland', r[0]))},
    }
    rows = ',\n'.join(f'    {json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}' for k, v in data.pop('regios').items())
    head = ',\n'.join(f'  {k}: {json.dumps(v)}' for k, v in data.items())
    Path(__file__).parent.parent.joinpath('markt.js').write_text(
        '// Gemaakt door data/haal-marktcijfers.py. Bronnen: NVM-marktoverzichten per regio, CBS-tabel 85773NED.\n'
        '// Per woningtype: [gemiddeld overbod in %, % boven de vraagprijs verkocht, aantal verkopen,\n'
        '// mediane verkoopprijs, mediane prijs per m², verkooptijd in dagen].\n'
        "(function (root, data) { if (typeof module === 'object' && module.exports) module.exports = data; else root.BodkompasMarkt = data; })"
        "(typeof self !== 'undefined' ? self : this, {\n" + head + ',\n  regios: {\n' + rows + '\n  },\n});\n', encoding='utf-8')
    print(f"{len(regions)} overzichten, {data['kwartaal']}, prijsstijging {data['prijsstijging']}% ({data['prijsmaand']})")


if __name__ == '__main__':
    main()
