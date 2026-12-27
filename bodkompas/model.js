// Bodkompas: het rekenmodel. Geen dependencies; werkt in de browser en in Node.
//
// We voorspellen y = ln(verkoopprijs / vraagprijs) met een Bayesiaanse lineaire
// regressie. De startwaarden (PRIORS) komen uit landelijke cijfers of zijn een
// expliciete aanname; elke verkoop die de gebruiker invoert schuift ze op.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./markt.js'));
  else root.Bodkompas = factory(root.BodkompasMarkt);
})(typeof self !== 'undefined' ? self : this, function (MARKT) {
  'use strict';

  const DEFAULT_MARKET = { prijsstijging: MARKT.prijsstijging }; // % per jaar (CBS)

  // Spreiding van ln(verkoopprijs / vraagprijs) binnen een regio en woningtype.
  // Geschat uit 516 NVM-cellen (regio x type x kwartaal, minstens 60 verkopen) als
  // helling van het gemiddelde overbod op z(aandeel boven vraagprijs). Voor
  // vrijstaand kwam daar 0,050 uit, maar veel verkopen precies op de vraagprijs
  // drukken dat getal; daar houden we voorzichtig de waarde van de andere huizen aan.
  const SPREAD = { tussen: 0.067, hoek: 0.067, kap: 0.067, vrij: 0.067, app: 0.086, totaal: 0.072 };

  // Gemiddeld overbod naar verkooptijd, tegenover 3,3% voor alles (NVM, 3e kw. 2026).
  const DURATION = { kort: Math.log(1.042 / 1.033), half: Math.log(0.982 / 1.033), lang: Math.log(0.971 / 1.033) };

  // [verwachting, onzekerheid] per kenmerk, in log-punten (0,01 is ongeveer 1%).
  const PRIORS = {
    regio: [0, 0.02],          // jouw buurt en dit moment tegenover het NVM-cijfer (aanname)
    waarde: [1, 0.25],         // gewicht van de referentiewaarde (aanname)
    drukte: [0.025, 0.015],    // rustig = -1, druk = +1 (aanname)
    verlaagd: [-0.01, 0.01],   // vraagprijs eerder verlaagd (aanname)
    looptijd: [1, 0.3],        // vermenigvuldigt DURATION
    vanaf: [0.04, 0.03],       // 'bieden vanaf' in plaats van vraagprijs (aanname)
    matig: [Math.log(1.018 / 1.033), 0.01], // lage kwaliteitsscore: 1,8% overbod (NVM, 3e kw. 2026)
  };
  const PRIOR_DF = 12;          // hoe stevig we aan de start-onzekerheid vasthouden
  const COMP_SD = 0.12;         // ruis van een enkele referentiewoning (aanname)
  const COMP_FLOOR = 0.05;      // wat referenties nooit zien: sfeer, staat, ligging
  const SIZE_ELASTICITY = 0.7;  // 10% groter is ongeveer 7% duurder (aanname)
  const HALF_LIFE_MONTHS = 18;  // oude verkopen in het logboek tellen minder mee
  const DAY = 86400000;

  // ---------- Kansrekening ----------
  function lnGamma(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
    let y = x, s = 1.000000000190015;
    const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
    for (const k of c) s += k / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betaFraction(a, b, x) {
    const tiny = 1e-300;
    let c = 1, d = 1 - (a + b) * x / (a + 1);
    d = 1 / (Math.abs(d) < tiny ? tiny : d);
    let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m;
      for (const k of [m * (b - m) * x / ((a + m2 - 1) * (a + m2)),
        -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1))]) {
        d = 1 + k * d; d = 1 / (Math.abs(d) < tiny ? tiny : d);
        c = 1 + k / c; if (Math.abs(c) < tiny) c = tiny;
        h *= d * c;
        if (k !== 0 && Math.abs(d * c - 1) < 1e-13) return h;
      }
    }
    return h;
  }
  function incompleteBeta(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const f = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? f * betaFraction(a, b, x) / a : 1 - f * betaFraction(b, a, 1 - x) / b;
  }
  function tCdf(t, df) {
    const tail = 0.5 * incompleteBeta(df / 2, 0.5, df / (df + t * t));
    return t > 0 ? 1 - tail : tail;
  }
  function tQuantile(p, df) {
    let lo = -200, hi = 200;
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (tCdf(mid, df) < p) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function invert(matrix) {
    const n = matrix.length;
    const a = matrix.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
      [a[i], a[p]] = [a[p], a[i]];
      const d = a[i][i];
      for (let j = 0; j < 2 * n; j++) a[i][j] /= d;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = a[r][i];
        for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[i][j];
      }
    }
    return a.map(r => r.slice(n));
  }
  const mul = (m, v) => m.map(r => r.reduce((s, x, i) => s + x * v[i], 0));
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

  // ---------- Marktniveau ----------
  // Kleine regio's schommelen per kwartaal sterk (13 verkopen zeggen weinig). Daarom
  // trekken we elk cijfer naar 'landelijk type + regio-effect', met gewicht 60 verkopen.
  // Getoetst door het ene kwartaal uit het andere te voorspellen: 40 tot 100 is het best.
  function overbid(regio, type) {
    const nl = MARKT.regios.Nederland, r = MARKT.regios[regio], t = SPREAD[type] ? type : 'totaal';
    if (!r || r === nl) return Math.log(1 + nl[t][0] / 100);
    const kinds = Object.keys(nl).filter(k => k !== 'totaal');
    const all = kinds.reduce((s, k) => s + r[k][2], 0);
    const effect = kinds.reduce((s, k) => s + r[k][2] * (r[k][0] - nl[k][0]), 0) / all;
    const [own, , n] = r[t];
    return Math.log(1 + (n * own + 60 * (nl[t][0] + effect * all / (all + 60))) / (n + 60) / 100);
  }
  // Ruwe prijs van een huis van deze grootte: mediaan van regio en type, omgerekend
  // naar m². De mediane grootte benaderen we met prijs / prijs per m².
  function typicalPrice(regio, type, m2) {
    const [, , , price, perM2] = (MARKT.regios[regio] || MARKT.regios.Nederland)[type];
    return price * Math.pow(m2 / (price / perM2), SIZE_ELASTICITY);
  }
  function market(settings) {
    const m = { ...DEFAULT_MARKET, ...(settings || {}) };
    return { growth: m.prijsstijging / 100 };
  }

  // ---------- Referentiewaarde ----------
  const monthsBetween = (from, to) => Math.max(0, (new Date(to) - new Date(from)) / (DAY * 30.4375));

  function referenceValue(house, mkt) {
    const date = house.datum;
    const parts = [];
    for (const c of house.referenties || []) {
      if (!(c.prijs > 0) || !c.datum) continue;
      const months = monthsBetween(c.datum, date);
      const time = Math.pow(1 + mkt.growth, months / 12);
      let factor, basis;
      if (c.woz > 0 && house.woz > 0) { factor = house.woz / c.woz; basis = 'WOZ'; }
      else if (c.m2 > 0 && house.m2 > 0) { factor = Math.pow(house.m2 / c.m2, SIZE_ELASTICITY); basis = 'm²'; }
      else continue;
      // Recente en vergelijkbaar grote woningen tellen zwaarder.
      const weight = Math.pow(0.5, months / 12) * Math.exp(-2 * Math.abs(Math.log(factor)));
      parts.push({ naam: c.naam || '', basis, waarde: c.prijs * time * factor, weight });
    }
    if (!parts.length) return null;
    const w = parts.reduce((s, p) => s + p.weight, 0);
    const logValue = parts.reduce((s, p) => s + p.weight * Math.log(p.waarde), 0) / w;
    // Spreiding: mix van de aanname en wat de referenties zelf laten zien.
    const seen = parts.reduce((s, p) => s + p.weight * (Math.log(p.waarde) - logValue) ** 2, 0);
    const variance = (4 * COMP_SD ** 2 + seen) / (4 + Math.max(0, w - 1));
    return { waarde: Math.exp(logValue), variance: COMP_FLOOR ** 2 + variance / w, parts };
  }

  function features(house, mkt) {
    const ref = referenceValue(house, mkt);
    const base = overbid(house.regio, house.type), sd = SPREAD[house.type] || SPREAD.totaal;
    const r = ref ? sd ** 2 / (sd ** 2 + ref.variance) : 0;
    const gap = ref ? Math.log(ref.waarde / house.vraagprijs) - base : 0;
    return {
      x: [1, r * gap, { rustig: -1, druk: 1 }[house.drukte] || 0, house.verlaagd ? 1 : 0,
        DURATION[house.looptijd] || 0, house.vanaf ? 1 : 0, house.matig ? 1 : 0],
      base,
      // Ruis ten opzichte van een tussenwoning zonder referenties.
      k2: (1 - r) * (sd / SPREAD.tussen) ** 2,
      ref,
    };
  }

  // ---------- Leren ----------
  function learn(sold, settings, now) {
    const mkt = market(settings);
    const priors = Object.values(PRIORS);
    const s2 = SPREAD.tussen ** 2 - PRIORS.regio[1] ** 2;
    const m0 = priors.map(p => p[0]);
    const P0 = priors.map((p, i) => priors.map((_, j) => (i === j ? s2 / p[1] ** 2 : 0)));
    const P = P0.map(r => r.slice());
    const h = mul(P0, m0);
    let n = 0, sum = dot(m0, h);
    for (const house of sold) {
      if (!(house.verkoopprijs > 0) || !(house.vraagprijs > 0)) continue;
      const { x, k2, base } = features(house, mkt);
      const y = Math.log(house.verkoopprijs / house.vraagprijs) - base;
      const age = Math.pow(0.5, monthsBetween(house.datum, now || new Date()) / HALF_LIFE_MONTHS);
      const w = age / k2;
      for (let i = 0; i < x.length; i++) {
        h[i] += w * x[i] * y;
        for (let j = 0; j < x.length; j++) P[i][j] += w * x[i] * x[j];
      }
      sum += w * y * y; n += age;
    }
    const V = invert(P);
    const mean = mul(V, h);
    const df = PRIOR_DF + n;
    const scale2 = Math.max(1e-6, (PRIOR_DF * s2 + sum - dot(mean, h)) / df);
    return { mkt, mean, V, df, scale2, n, names: Object.keys(PRIORS) };
  }

  // ---------- Voorspellen ----------
  function predict(house, model) {
    const { x, k2, ref, base } = features(house, model.mkt);
    const loc = base + dot(x, model.mean);
    const scale = Math.sqrt(model.scale2 * (k2 + dot(x, mul(model.V, x))));
    const ask = house.vraagprijs;
    return {
      ref,
      kans: bid => (bid > 0 ? tCdf((Math.log(bid / ask) - loc) / scale, model.df) : 0),
      bod: p => ask * Math.exp(loc + scale * tQuantile(p, model.df)),
    };
  }

  // Bod voor de gewenste winkans, nooit boven het eigen maximum.
  function advise(prediction, target, max) {
    const wanted = Math.ceil(prediction.bod(target) / 500) * 500;
    const capped = max > 0 && wanted > max;
    const bid = capped ? max : wanted;
    return { bod: bid, kans: prediction.kans(bid), begrensd: capped, nodig: wanted };
  }

  // ---------- Score ----------
  const median = a => {
    const s = [...a].sort((p, q) => p - q), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  // Telt alleen voorspellingen die zijn vastgelegd zonder de uitkomst te gebruiken.
  function score(houses) {
    const rows = houses.filter(h => h.verkoopprijs > 0 && h.voorspelling);
    if (!rows.length) return { n: 0 };
    const err = rows.map(h => h.verkoopprijs / h.voorspelling.midden - 1);
    return {
      n: rows.length,
      fout: median(err.map(Math.abs)),
      afwijking: median(err),
      binnen: rows.filter(h => h.verkoopprijs >= h.voorspelling.laag && h.verkoopprijs <= h.voorspelling.hoog).length,
      foutSimpel: median(rows.map(h => Math.abs(h.verkoopprijs / h.voorspelling.simpel - 1))),
    };
  }
  function freeze(house, others, settings, now) {
    const model = learn(others, settings, now);
    const p = predict(house, model);
    return {
      laag: Math.round(p.bod(0.1)), midden: Math.round(p.bod(0.5)), hoog: Math.round(p.bod(0.9)),
      simpel: Math.round(house.vraagprijs * Math.exp(overbid(house.regio, house.type))),
    };
  }

  return { DEFAULT_MARKET, MARKT, PRIORS, overbid, typicalPrice, tCdf, tQuantile, market, referenceValue, learn, predict, advise, score, freeze };
});
