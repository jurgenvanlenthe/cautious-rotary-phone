const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../model.js');

const NOW = '2026-12-01';
const house = (o = {}) => ({ datum: NOW, vraagprijs: 400000, m2: 100, drukte: 'normaal', referenties: [], ...o });
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} is niet ${b} ± ${tol}`);

// Vaste toevalsgenerator zodat de simulatie herhaalbaar is.
function rng(seed) {
  const u = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
}

test('t-verdeling klopt met tabelwaarden', () => {
  near(B.tQuantile(0.975, 10), 2.2281, 1e-3);
  near(B.tQuantile(0.9, 5), 1.4759, 1e-3);
  near(B.tCdf(0, 7), 0.5, 1e-9);
  near(B.tCdf(-1.812, 10), 0.05, 1e-3);
});

test('zonder extra informatie volgt het model de NVM-cijfers', () => {
  const model = B.learn([], {}, NOW), nl = B.MARKT.regios.Nederland;
  for (const type of ['tussen', 'hoek', 'kap', 'app', 'totaal']) {
    const p = B.predict(house({ type }), model);
    near(p.bod(0.5) / 400000, 1 + nl[type][0] / 100, 0.001, `mediaan ${type}`);
    near(1 - p.kans(400000), nl[type][1] / 100, 0.05, `aandeel boven vraagprijs ${type}`);
  }
});

test('marktcijfers zijn volledig en aannemelijk', () => {
  assert.equal(Object.keys(B.MARKT.regios).length, 41);
  for (const [naam, r] of Object.entries(B.MARKT.regios)) for (const [t, [over, boven, n]] of Object.entries(r)) {
    assert.ok(over > -10 && over < 20 && boven >= 0 && boven <= 100 && n > 0, `${naam} ${t}`);
    const o = Math.exp(B.overbid(naam, t)) - 1;
    assert.ok(o > -0.03 && o < 0.12, `${naam} ${t} ${o}`);
  }
});

test('richtprijs schaalt met de grootte rond de mediaan', () => {
  const [, , , prijs, perM2] = B.MARKT.regios.Utrecht.hoek, m2 = prijs / perM2;
  near(B.typicalPrice('Utrecht', 'hoek', m2), prijs, 1);
  near(B.typicalPrice('Utrecht', 'hoek', m2 * 1.1) / prijs, 1.069, 0.001);
});

test('kleine regio wordt afgezwakt, grote regio vrijwel niet', () => {
  const pct = (r, t) => 100 * (Math.exp(B.overbid(r, t)) - 1), raw = (r, t) => B.MARKT.regios[r][t][0];
  assert.ok(pct('Delfzijl en omgeving', 'tussen') < raw('Delfzijl en omgeving', 'tussen') - 3);
  near(pct('Utrecht', 'tussen'), raw('Utrecht', 'tussen'), 0.2);
  assert.equal(B.overbid('Bestaat niet', 'tussen'), B.overbid('Nederland', 'tussen'));
});

test('kans en bod zijn elkaars omgekeerde en stijgen', () => {
  const p = B.predict(house(), B.learn([], {}, NOW));
  let last = 0;
  for (const q of [0.05, 0.25, 0.5, 0.75, 0.95]) {
    assert.ok(p.bod(q) > last); last = p.bod(q);
    near(p.kans(p.bod(q)), q, 1e-6);
  }
});

test('referenties verschuiven de voorspelling en maken haar zekerder', () => {
  const model = B.learn([], {}, NOW);
  const refs = [480000, 485000, 490000].map(prijs => ({ prijs, m2: 100, datum: '2026-10-01' }));
  const a = B.predict(house(), model), b = B.predict(house({ referenties: refs }), model);
  assert.ok(b.bod(0.5) > a.bod(0.5) && b.bod(0.5) < 490000);
  assert.ok(b.bod(0.9) / b.bod(0.1) < a.bod(0.9) / a.bod(0.1));
});

test('WOZ gaat voor m², en onvolledige referenties tellen niet mee', () => {
  const mkt = B.market({ prijsstijging: 0 });
  const ref = B.referenceValue(house({ woz: 360000, referenties: [
    { prijs: 440000, woz: 400000, m2: 50, datum: NOW },
    { prijs: 500000, datum: NOW }, { prijs: 0, m2: 90, datum: NOW }] }), mkt);
  assert.equal(ref.parts.length, 1);
  near(ref.waarde, 396000, 1);
});

test('advies gaat nooit boven het eigen maximum', () => {
  const p = B.predict(house(), B.learn([], {}, NOW));
  const a = B.advise(p, 0.9, 410000);
  assert.equal(a.bod, 410000);
  assert.ok(a.begrensd && a.kans < 0.9);
  assert.ok(B.advise(p, 0.8, 0).kans >= 0.8);
});

test('kenmerken werken in de verwachte richting', () => {
  const m = B.learn([], {}, NOW), mid = o => B.predict(house(o), m).bod(0.5);
  assert.ok(mid({ drukte: 'druk' }) > mid() && mid() > mid({ drukte: 'rustig' }));
  assert.ok(mid({ verlaagd: true }) < mid() && mid({ looptijd: 'half' }) < mid({ looptijd: 'kort' }) && mid({ matig: true }) < mid() && mid({ vanaf: true }) > mid());
});

test('score gebruikt alleen vastgelegde voorspellingen', () => {
  assert.deepEqual(B.score([house({ verkoopprijs: 1 })]), { n: 0 });
  const s = B.score([house({ verkoopprijs: 440000, voorspelling: { laag: 390000, midden: 400000, hoog: 430000, simpel: 420000 } })]);
  near(s.fout, 0.1, 1e-9); assert.equal(s.binnen, 0);
});

// Verzonnen markt die sterk afwijkt van het landelijke gemiddelde: +10% overbod.
function simulate(seed, n) {
  const r = rng(seed), houses = [];
  for (let i = 0; i < n; i++) {
    const m2 = 70 + 80 * r.u(), value = 5200 * m2 * Math.exp(0.05 * r.n());
    const drukte = ['rustig', 'normaal', 'druk'][Math.floor(3 * r.u())];
    const verkoopprijs = value * Math.exp({ rustig: -0.03, normaal: 0, druk: 0.03 }[drukte] + 0.04 * r.n());
    const referenties = Array.from({ length: 3 }, () => {
      const cm = m2 * (0.85 + 0.3 * r.u());
      return { prijs: 5200 * m2 * Math.pow(cm / m2, 0.7) * Math.exp(0.09 * r.n()), m2: cm, datum: NOW };
    });
    houses.push({ datum: NOW, m2, drukte, referenties, vraagprijs: value / 1.10 * Math.exp(0.05 * r.n()), verkoopprijs });
  }
  return houses;
}

test('simulatie: model leert een afwijkende markt en blijft gekalibreerd', () => {
  let inside = 0, total = 0; const early = [], late = [], naive = [];
  for (let seed = 1; seed <= 20; seed++) {
    const hs = simulate(seed, 60);
    hs.forEach((h, i) => {
      const f = B.freeze(h, hs.slice(0, i), {}, NOW), e = Math.abs(h.verkoopprijs / f.midden - 1);
      if (i < 5) early.push(e);
      if (i >= 30) { late.push(e); naive.push(Math.abs(h.verkoopprijs / f.simpel - 1)); total++;
        if (h.verkoopprijs >= f.laag && h.verkoopprijs <= f.hoog) inside++; }
    });
  }
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  console.log(`  fout eerste 5: ${(100 * avg(early)).toFixed(1)}%, na 30: ${(100 * avg(late)).toFixed(1)}%, simpel: ${(100 * avg(naive)).toFixed(1)}%, binnen 80%-marge: ${(100 * inside / total).toFixed(0)}%`);
  assert.ok(avg(late) < avg(early) && avg(late) < avg(naive));
  near(inside / total, 0.8, 0.07, 'dekking');
});
