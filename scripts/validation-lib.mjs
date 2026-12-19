// Calculations for the external validation study (scripts/validate.mjs). No files and no network here, so every rule
// in research/validation-protocol.json can be tested with made-up rows.

export const HOURS = [8, 9, 10, 11, 12, 13];
export const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
export const quantile = (xs, q) => { if (!xs.length) return null; const v = [...xs].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.max(0, Math.ceil(q * v.length) - 1))]; };
export function correlation(a, b) {
  const ma = mean(a), mb = mean(b); let ab = 0, aa = 0, bb = 0;
  a.forEach((x, i) => { ab += (x - ma) * (b[i] - mb); aa += (x - ma) ** 2; bb += (b[i] - mb) ** 2; });
  return aa && bb ? ab / Math.sqrt(aa * bb) : null;
}

/* One line of a CSV file, with quoted fields. */
export function csvRow(line) {
  const out = []; let cell = "", quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) { if (c === '"' && line[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true; else if (c === ",") { out.push(cell); cell = ""; } else cell += c;
  }
  out.push(cell); return out;
}

/* ---- weather ---- */
const num = v => v === undefined || v === "" || v === "M" ? null : v === "T" ? 0 : Number(v);
/* Lowest cloud layer that counts as a ceiling (broken, overcast or an obscured sky), in feet. null: no ceiling. */
export function ceiling(ob) {
  const layers = [1, 2, 3, 4].filter(i => ["BKN", "OVC", "VV"].includes((ob[`skyc${i}`] || "").trim())).map(i => num(ob[`skyl${i}`])).filter(v => v !== null);
  return layers.length ? Math.min(...layers) : null;
}
export const thunder = ob => /TS/.test(ob.wxcodes || "");
export const isAdverse = ob => { const v = num(ob.vsby), c = ceiling(ob); return thunder(ob) || (v !== null && v < 3) || (c !== null && c < 1000); };
const isOrdinary = ob => { const v = num(ob.vsby), c = ceiling(ob), g = num(ob.gust); return !thunder(ob) && v !== null && v >= 5 && (c === null || c >= 3000) && (g === null || g < 25); };
/* Sort one day by its weather alone. `obs` are that day's observations, with `valid` as "YYYY-MM-DD HH:MM" local time. */
export function dayType(obs) {
  const at = h => obs.filter(o => Number(o.valid.slice(11, 13)) === h);
  if (HOURS.some(h => !at(h).length)) return { type: "excluded", why: "an hour without an observation" };
  const bad = HOURS.filter(h => at(h).some(isAdverse)), day = HOURS.flatMap(at);
  if (bad.length >= 2) return { type: "adverse", from: bad[0], to: bad.at(-1) + 1, hours: bad.length, thunder: day.some(thunder) };
  return day.every(isOrdinary) ? { type: "ordinary" } : { type: "excluded", why: "in between" };
}

/* ---- delays ---- */
/* Summary of one set of flights: [{ hour, delay }]. */
export function summarize(flights) {
  const d = flights.map(f => f.delay);
  return { flights: d.length, mean: mean(d), p95: quantile(d, 0.95), late15: d.length ? d.filter(x => x >= 15).length / d.length : null,
    hourly: HOURS.map(h => mean(flights.filter(f => f.hour === h).map(f => f.delay))) };
}
/* Observed departure delay up to take-off: gate delay plus taxi-out above the unimpeded time. */
export const observedDelay = (row, unimpeded) => Math.max(0, row.gateDelay) + Math.max(0, row.taxiOut - unimpeded);

/* ---- errors and pass marks ---- */
export const errors = (pred, obs) => ({ n: obs.length, mae: mean(obs.map((o, i) => Math.abs(pred[i] - o))), bias: mean(obs.map((o, i) => pred[i] - o)) });
/* `calibrated` is the set of adverse days the severity and the simple baseline were fitted on. V5 needs enough of those too. */
export function judge({ minimumDays, ordinary, adverse, calibrated, model, maeModel, maeSimple }) {
  const enough = (...sets) => sets.every(s => s && s.days >= minimumDays), mark = (id, ok, sets, detail) => ({ id, result: !enough(...sets) ? "not enough data" : ok() ? "pass" : "fail", ...detail });
  const ratio = ordinary.mean ? model.ordinary.mean / ordinary.mean : null, late = model.ordinary.late15 - ordinary.late15;
  const r = correlation(model.ordinary.hourly, ordinary.hourly), peak = h => HOURS[h.indexOf(Math.max(...h))], gap = peak(model.ordinary.hourly) - peak(ordinary.hourly);
  const rise = adverse.mean === null ? null : adverse.mean - ordinary.mean, rose = model.adverse?.mean == null ? null : model.adverse.mean - model.ordinary.mean;
  return [
    mark("V1", () => Math.abs(ratio - 1) <= 0.25, [ordinary], { modeled: model.ordinary.mean, observed: ordinary.mean, ratio }),
    mark("V2", () => Math.abs(late) <= 0.1, [ordinary], { modeled: model.ordinary.late15, observed: ordinary.late15, difference: late }),
    mark("V3", () => r !== null && r >= 0.6 && Math.abs(gap) <= 1, [ordinary], { correlation: r, modeledPeakHour: peak(model.ordinary.hourly), observedPeakHour: peak(ordinary.hourly) }),
    mark("V4", () => rise > 0 && rose / rise >= 0.5 && rose / rise <= 2, [ordinary, adverse], { modeledIncrease: rose, observedIncrease: rise, ratio: rise ? rose / rise : null }),
    mark("V5", () => maeModel < maeSimple, [adverse, calibrated], { modelError: maeModel, simpleError: maeSimple }),
  ];
}
