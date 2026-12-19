#!/usr/bin/env node
// External validation: compares AeroFlo's departure delay with observed departures at JFK and LAX, following
// research/validation-protocol.json, which was written before the data was downloaded.
//
//   npm run validate -- --download   get the public files into data/validation/ (about 125 MB, not kept in git)
//   npm run validate                 run the study on those files
//
// Writes docs/validation/results.json (every number), days.csv (one row per day) and README.md (the report).
// Nothing here changes the engine. Needs the `unzip` command.
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { loadModel } from "../vendor/zip2d/model-node.mjs";
import { csvCell, fingerprint } from "./study.mjs";
import { HOURS, csvRow, dayType, errors, judge, mean, observedDelay, quantile, summarize } from "./validation-lib.mjs";

const root = new URL("../", import.meta.url), file = p => new URL(p, root), RAW = "data/validation/";
const FAA = JSON.parse(readFileSync(new URL("../research/faa-capacity-profiles.json", import.meta.url), "utf8"));
const P = JSON.parse(readFileSync(file("research/validation-protocol.json"), "utf8"));
const months = [...P.periods.calibration, ...P.periods.heldOut], airports = Object.keys(P.airports);
const btsName = m => `bts-${m}.zip`, asosName = (id, m) => `asos-${id}-${m}.csv`;
const btsUrl = m => P.sources[0].file.replace("{year}", m.slice(0, 4)).replace("{month}", String(Number(m.slice(5))));
function asosUrl(id, m) {
  const [y, mo] = m.split("-").map(Number), end = new Date(Date.UTC(y, mo, 1)), q = new URLSearchParams({ station: id, year1: y, month1: mo, day1: 1, year2: end.getUTCFullYear(), month2: end.getUTCMonth() + 1, day2: 1, tz: P.airports[id].timeZone, format: "onlycomma", latlon: "no", missing: "M", trace: "T", direct: "no" });
  for (const f of ["vsby", "gust", "skyc1", "skyc2", "skyc3", "skyc4", "skyl1", "skyl2", "skyl3", "skyl4", "wxcodes"]) q.append("data", f);
  for (const t of ["3", "4"]) q.append("report_type", t); // routine and special reports
  return `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?${q}`;
}

if (process.argv.includes("--download")) {
  mkdirSync(file(RAW), { recursive: true });
  const get = async (url, name) => { if (existsSync(file(RAW + name))) return; const r = await fetch(url); if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`); writeFileSync(file(RAW + name), Buffer.from(await r.arrayBuffer())); console.log("saved", name); };
  await Promise.all(months.map(m => get(btsUrl(m), btsName(m))));
  // A free university service that limits how often it can be asked, so: one file at a time, with a pause before each.
  for (const id of airports) for (const m of months) if (!existsSync(file(RAW + asosName(id, m)))) { await new Promise(r => setTimeout(r, 12000)); await get(asosUrl(id, m), asosName(id, m)); }
  process.exit(0);
}

/* ---- observed data ---- */
const sources = [];
const hash = name => { const b = readFileSync(file(RAW + name)); sources.push({ file: name, bytes: b.length, sha256: createHash("sha256").update(b).digest("hex") }); return b; };
/* Flights from the study airports scheduled 08:00-13:59, read line by line because a month is 250 MB unpacked. */
async function flights(m) {
  hash(btsName(m)); const unzip = spawn("unzip", ["-p", file(RAW + btsName(m)).pathname.replaceAll("%20", " "), "*.csv"]); let at = null; const out = [];
  for await (const line of createInterface({ input: unzip.stdout })) {
    const c = csvRow(line);
    if (!at) { at = Object.fromEntries(P.sources[0].fields.map(f => [f, c.indexOf(f)])); if (Object.values(at).includes(-1)) throw new Error(`${m}: a field is missing`); continue; }
    const hour = Math.floor(Number(c[at.CRSDepTime]) / 100); if (!airports.includes(c[at.Origin]) || !HOURS.includes(hour)) continue;
    out.push({ airport: c[at.Origin], date: c[at.FlightDate], hour, cancelled: Number(c[at.Cancelled]) === 1, gateDelay: Number(c[at.DepDelayMinutes]), taxiOut: c[at.TaxiOut] === "" ? null : Number(c[at.TaxiOut]) });
  }
  return out;
}
const weather = (id, m) => { const [head, ...rows] = String(hash(asosName(id, m))).trim().split("\n"), keys = head.split(","); return rows.map(r => Object.fromEntries(r.split(",").map((v, i) => [keys[i], v]))); };

const all = (await Promise.all(months.map(flights))).flat(), days = [], taxi = {};
for (const id of airports) {
  const cal = all.filter(f => f.airport === id && !f.cancelled && f.taxiOut !== null && P.periods.calibration.includes(f.date.slice(0, 7)));
  taxi[id] = quantile(cal.map(f => f.taxiOut), 0.1);
  const obs = months.flatMap(m => weather(id, m));
  for (const date of [...new Set(all.filter(f => f.airport === id).map(f => f.date))].sort()) {
    const planned = all.filter(f => f.airport === id && f.date === date), flown = planned.filter(f => !f.cancelled && f.taxiOut !== null);
    days.push({ airport: id, date, period: P.periods.calibration.includes(date.slice(0, 7)) ? "calibration" : "heldOut", ...dayType(obs.filter(o => o.valid.startsWith(date))),
      cancelled: planned.length - flown.length, planned: planned.length, flights: flown.map(f => ({ hour: f.hour, delay: observedDelay(f, taxi[id]), gate: f.gateDelay })) });
  }
}

/* ---- the model ---- */
const M = loadModel(), SEV = [0.3, 0.5, 0.7, 0.9, 1], ORDINARY_SEEDS = Array.from({ length: 20 }, (_, i) => 3001 + i);
/* Every departure of one simulated day scheduled 08:00-13:59, with two extra hours so that late ones are counted. */
function simulate(stack, seed) {
  const s = new M.Sim(M.advCfg(stack, []), { seed }), out = [], push = s.depDelays.push;
  s.depDelays.push = function (delay) { const sched = s.t - delay; if (sched >= 0 && sched < 360) out.push({ hour: 8 + Math.floor(sched / 60), delay }); return push.call(this, delay); };
  while (s.t < 480) s.step();
  return out;
}
const storm = (day, sev) => [M.inst("weather", { start: (day.from - 8) * 60, dur: (day.to - day.from) * 60, p: { type: day.thunder ? "Thunderstorms" : "Low visibility / fog", sev, scope: "Airport only" } })];
const pool = list => ({ days: list.length, ...summarize(list.flatMap(d => d.flights)) });

const results = {};
for (const id of airports) {
  M.applyAirfield(id);
  const pick = (period, type) => days.filter(d => d.airport === id && d.period === period && d.type === type);
  const ordinaryRuns = ORDINARY_SEEDS.map(seed => simulate([], seed)), ordinary = summarize(ordinaryRuns.flat());
  // Each adverse day is simulated with its own observed hours. Days with the same hours share their runs.
  const seen = new Map(), dayMean = (day, sev) => mean(stormRuns(day, sev).map(f => f.delay));
  function stormRuns(day, sev) { const k = [day.from, day.to, day.thunder, sev].join(); if (!seen.has(k)) seen.set(k, ORDINARY_SEEDS.slice(0, 8).flatMap(seed => simulate(storm(day, sev), seed))); return seen.get(k); }
  const obsMean = day => mean(day.flights.map(f => f.delay));
  const cal = { ordinary: pool(pick("calibration", "ordinary")), adverse: pool(pick("calibration", "adverse")) }, held = { ordinary: pool(pick("heldOut", "ordinary")), adverse: pool(pick("heldOut", "adverse")) };
  const offset = cal.ordinary.mean === null ? null : cal.ordinary.mean - ordinary.mean;
  const bad = { calibration: pick("calibration", "adverse"), heldOut: pick("heldOut", "adverse") }, score = (list, predict) => errors(list.map(predict), list.map(obsMean));
  const fit = SEV.map(sev => ({ severity: sev, ...score(bad.calibration, d => dayMean(d, sev) + offset) })), best = bad.calibration.length ? fit.reduce((a, b) => b.mae < a.mae ? b : a).severity : 0.7;
  const adverseDays = { uncalibrated: score(bad.heldOut, d => dayMean(d, 0.7)), offset: score(bad.heldOut, d => dayMean(d, 0.7) + offset), offsetAndSeverity: score(bad.heldOut, d => dayMean(d, best) + offset), simple: score(bad.heldOut, () => cal.adverse.mean) };
  const good = pick("heldOut", "ordinary"), ordinaryDays = { uncalibrated: score(good, () => ordinary.mean), offset: score(good, () => ordinary.mean + offset), simple: score(good, () => cal.ordinary.mean) };
  const model = { ordinary, adverse: bad.heldOut.length ? summarize(bad.heldOut.flatMap(d => stormRuns(d, 0.7))) : null };
  const both = days.filter(d => d.airport === id), share = list => { const p = list.reduce((a, d) => a + d.planned, 0); return p ? list.reduce((a, d) => a + d.cancelled, 0) / p : null; };
  results[id] = { unimpededTaxiOut: taxi[id], days: Object.fromEntries(["calibration", "heldOut"].map(p => [p, Object.fromEntries(["ordinary", "adverse", "excluded"].map(t => [t, pick(p, t).length]))])),
    hourlyRate: { model: 2 * M.AP[id].cap, ...Object.fromEntries(["visual", "marginal", "instrument"].map(k => [k, FAA.airports[id][k]])),
      modelWeatherLoss: { thunderstorms: 0.7 * M.WX_LOSS["Thunderstorms"], lowVisibility: 0.7 * M.WX_LOSS["Low visibility / fog"] } }, modelDeparturesPerDay: ordinary.flights / ORDINARY_SEEDS.length, observedDeparturesPerDay: both.reduce((a, d) => a + d.planned, 0) / both.length,
    observed: { calibration: cal, heldOut: held }, gateDelayOnly: { heldOutOrdinary: mean(good.flatMap(d => d.flights.map(f => f.gate))), heldOutAdverse: mean(bad.heldOut.flatMap(d => d.flights.map(f => f.gate))) },
    cancelledShare: { ordinary: share(good), adverse: share(bad.heldOut) }, model, calibration: { offset, severity: best, fit }, heldOutError: { ordinaryDays, adverseDays },
    marks: judge({ minimumDays: P.minimumDays, ordinary: held.ordinary, adverse: held.adverse, calibrated: cal.adverse, model, maeModel: adverseDays.offsetAndSeverity.mae, maeSimple: adverseDays.simple.mae }) };
}

/* ---- output ---- */
const tidy = (k, v) => typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 1e5) / 1e5 : v;
const protocol = createHash("sha256").update(readFileSync(file("research/validation-protocol.json"))).digest("hex");
const meta = { title: P.title, generated: new Date().toISOString().slice(0, 10), model: M.MODEL, profileVersion: M.PROFILE_VERSION, fingerprint: fingerprint(["scripts/validate.mjs", "scripts/validation-lib.mjs", "research/validation-protocol.json", "research/faa-capacity-profiles.json"]), protocolSha256: protocol, periods: P.periods, sources: sources.sort((a, b) => a.file.localeCompare(b.file)) };
mkdirSync(file("docs/validation/"), { recursive: true });
writeFileSync(file("docs/validation/results.json"), JSON.stringify({ meta, results }, tidy, 1) + "\n");
writeFileSync(file("docs/validation/days.csv"), ["airport,date,period,day_type,adverse_from,adverse_to,thunder,planned_departures,cancelled,mean_delay_min,share_late_15", ...days.map(d => { const s = summarize(d.flights); return [d.airport, d.date, d.period, d.type, d.from, d.to, d.thunder ?? "", d.planned, d.cancelled, s.mean, s.late15].map(csvCell).join(","); })].join("\n") + "\n");

/* ---- report ---- */
const f1 = v => v === null || v === undefined ? "n/a" : v.toFixed(1), pc = v => v === null || v === undefined ? "n/a" : `${Math.round(v * 100)}%`;
const NAMES = { pass: "Pass", fail: "**Fail**", "not enough data": "Not enough data" }, n = marks => airports.map(id => results[id].marks).flat().filter(m => m.result === marks).length;
const detail = { V1: m => `${f1(m.modeled)} min modeled, ${f1(m.observed)} min observed`, V2: m => `${pc(m.modeled)} modeled, ${pc(m.observed)} observed`,
  V3: m => `correlation ${m.correlation.toFixed(2).replace(/^-0\.00$/, "0.00").replace("-", "−")}; peak hour ${m.modeledPeakHour}:00 modeled, ${m.observedPeakHour}:00 observed`, V4: m => `+${f1(m.modeledIncrease)} min modeled, ${m.observedIncrease < 0 ? "" : "+"}${f1(m.observedIncrease)} min observed`,
  V5: m => `average error ${f1(m.modelError)} min with the model, ${f1(m.simpleError)} min with the simple average` };
const span = m => `${m[0]} and ${m[1]}`, range = a => a ? a.join("–") : "n/a";
const report = `# External validation: first check against real departures

Generated by \`npm run validate\` on ${meta.generated}. Model ${M.MODEL.version}. The rules were written in [\`research/validation-protocol.json\`](../../research/validation-protocol.json) before any data was downloaded.

## Result

**AeroFlo does not reproduce real departure delays.** Of ${airports.length * P.passMarks.length} checks (${P.passMarks.length} at each of ${airports.length} airports), ${n("pass")} passed, ${n("fail")} failed and ${n("not enough data")} had too few days to judge.

On ordinary days the model gives an average departure delay of ${airports.map(id => `${f1(results[id].model.ordinary.mean)} minutes at ${id}`).join(" and ")}. The observed averages were ${airports.map(id => f1(results[id].observed.heldOut.ordinary.mean)).join(" and ")} minutes.

| Check | ${airports.join(" | ")} |
| --- | ${airports.map(() => "---").join(" | ")} |
${P.passMarks.map((q, i) => `| ${q.question} | ${airports.map(id => { const m = results[id].marks[i]; return `${NAMES[m.result]}: ${detail[m.id](m)}`; }).join(" | ")} |`).join("\n")}

Pass marks: ${P.passMarks.map(q => `**${q.id}** ${q.rule}.`).join(" ")}

## What this means

- Read AeroFlo's delay minutes as a way to compare setups inside the model, not as predictions for JFK or LAX.
- The model leaves out late inbound aircraft from earlier in the day, crews, maintenance, gates and airline decisions. Its ordinary day starts almost on time, and real days do not.
- Nothing here tests whether a *response* works. Public records show one outcome per day, never what would have happened with a different decision.

## Question, data and method

**Question.** ${P.title}

**Data.** ${P.sources.map(x => `[${x.name}](${x.url}). ${x.limits}`).join(" ")} Checksums of the exact files are in [\`results.json\`](results.json).

**Days.** ${P.measures.cancelled} Departures scheduled 08:00–13:59 local time. Days are chosen by weather only:

| | ${airports.map(id => `${id} calibration | ${id} held out`).join(" | ")} |
| --- | ${airports.map(() => "--- | ---").join(" | ")} |
| Months | ${airports.map(() => `${span(P.periods.calibration)} | ${span(P.periods.heldOut)}`).join(" | ")} |
${["ordinary", "adverse", "excluded"].map(t => `| ${{ ordinary: "Ordinary days", adverse: "Bad-weather days", excluded: "In between, not used" }[t]} | ${airports.map(id => `${results[id].days.calibration[t]} | ${results[id].days.heldOut[t]}`).join(" | ")} |`).join("\n")}

A bad-weather day has at least 2 hours with thunder, visibility under 3 miles or a ceiling under 1,000 feet. An ordinary day has none of these, and good visibility, ceiling and wind throughout.

**What is compared.** ${P.measures.observedDelay} ${P.measures.modelDelay}

**Simulation.** ${P.model.adverse}

**Calibration.** ${P.calibration.offset} ${P.calibration.severity}

## Errors on held-out days

Average error per day in minutes. Lower is better. The simple average uses no simulation.

| | ${airports.map(id => `${id} ordinary | ${id} bad weather`).join(" | ")} |
| --- | ${airports.map(() => "--- | ---").join(" | ")} |
${[["uncalibrated", "Model as it is"], ["offset", "Model with offset"], ["offsetAndSeverity", "Model with offset and severity"], ["simple", "Simple average"]].map(([k, label]) => `| ${label} | ${airports.map(id => { const e = results[id].heldOutError; return `${f1((k === "offsetAndSeverity" ? e.ordinaryDays.offset : e.ordinaryDays[k]).mae)} | ${f1(e.adverseDays[k].mae)}`; }).join(" | ")} |`).join("\n")}

The offset is ${airports.map(id => `${f1(results[id].calibration.offset)} minutes at ${id}`).join(" and ")}, far more than the delay the model produces itself. On ordinary days the model with an offset is the same as the simple average by construction, so it adds nothing there.

${airports.map(id => `At ${id}, calibration used ${results[id].days.calibration.adverse} bad-weather days and the held-out months have ${results[id].days.heldOut.adverse}.`).join(" ")} The minimum for judging a check is ${P.minimumDays}.

## Hourly rates compared with FAA profiles

Runway operations per hour. ${FAA.limits}

| | Model, normal | FAA visual | FAA marginal | FAA instrument |
| --- | --- | --- | --- | --- |
${airports.map(id => { const h = results[id].hourlyRate; return `| [${id}](${FAA.airports[id].url}) | ${h.model} | ${range(h.visual)} | ${range(h.marginal)} | ${range(h.instrument)} |`; }).join("\n")}

The normal rates are close to FAA's, so capacity is not the main reason ordinary delay is too low. The default severe weather removes ${pc(results[airports[0]].hourlyRate.modelWeatherLoss.thunderstorms)} of capacity in thunderstorms and ${pc(results[airports[0]].hourlyRate.modelWeatherLoss.lowVisibility)} in low visibility. FAA's instrument rates are ${airports.map(id => { const h = results[id].hourlyRate; return `${pc(1 - h.instrument[1] / h.visual[1])} to ${pc(1 - h.instrument[0] / h.visual[0])} below visual at ${id}`; }).join(" and ")}, but they describe low cloud and visibility, not thunderstorms.

## Limits of this check

- Two airports, in June and July of two years. They do not represent other seasons or airports.
- The flight data leaves out international, cargo and private flights: about ${Math.round(results.JFK.observedDeparturesPerDay)} departures a day in this window at JFK, where the model has ${Math.round(results.JFK.modelDeparturesPerDay)}.
- Observed delay includes every cause. The delay at the gate alone averaged ${airports.map(id => `${f1(results[id].gateDelayOnly.heldOutOrdinary)} minutes at ${id}`).join(" and ")} on held-out ordinary days, so the gap remains without the taxi-out part.
- Weather is measured at the airport. A storm along a route can cause delay on a day counted as ordinary.
- Cancelled flights have no delay to measure. They were ${airports.map(id => `${(100 * results[id].cancelledShare.ordinary).toFixed(1)}% on ordinary and ${(100 * results[id].cancelledShare.adverse).toFixed(1)}% on bad-weather days at ${id}`).join(", and ")}.

## What remains

1. Add months until each group has at least ${P.minimumDays} days, with a new protocol written first.
2. Give the model a realistic start: aircraft that arrive late from earlier flights, sampled from the calibration months only.
3. Check causes with FAA OPSNET or ASPM. We did not check whether those need an account.
4. Ask someone who works in airport or air traffic operations to review the method.

## Run it again

\`\`\`bash
npm run validate -- --download   # about 130 MB from BTS and Iowa State University
npm run validate                 # well under a minute
\`\`\`
`;
writeFileSync(file("docs/validation/README.md"), report);
console.log(JSON.stringify(results, tidy, 1));
