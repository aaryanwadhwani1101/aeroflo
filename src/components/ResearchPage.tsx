import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Download, FlaskConical, Info, Plane } from "lucide-react";
import { openAtSection } from "../openAtSection";
import { FACTS } from "./MethodsPage";
// The study outputs themselves, so every number on this page is one the scripts wrote. Nothing is retyped here.
import benchmarkJson from "../../docs/benchmark/airports.json";
import sensitivityJson from "../../docs/research/airports.json";
import validationJson from "../../docs/validation/results.json";
import protocolJson from "../../research/validation-protocol.json";

type Verdict = "improved" | "mixed" | "insufficient" | "worsened" | "none";
type Pct = "ok" | "small" | "zero" | null;
type Measure = { median: number; improved?: number; worsened?: number; unchanged?: number; n?: number; p10?: number; p90?: number; worseShare?: number } | null;
type Benchmark = {
  meta: { model: { name: string; version: string }; advisorMethod: { version: string }; profileVersion: string; airports: string[]; generated: string; command: string; evaluationSeeds: number[]; selectionSeed: number; validationSeeds: number[]; smallBaselineBelow: number; playbook: string[]; fingerprint: { hash: string };
    metrics: { key: string; label: string; unit: string; betterWhen: string; scope: "airport" | "network" }[] };
  rows: { airport: string; disruption: string; name: string; choice: string; tested: string | null; exploratory: boolean; selection: { change: number; base: number; pctStatus: Pct } | null; validation: { change: number; improved: number; worsened: number; unchanged: number; n: number } | null;
    noResponseScore: number; withScore: number | null; change: { median: number; q1: number; q3: number; ci95: number[] | null } | null; pctChange: number | null; pctStatus: Pct; improved: number | null; worsened: number | null; unchanged: number | null; n: number | null; verdict: Verdict | null; verdictLabel: string | null;
    playbook: { label: string; change: number; verdict: Verdict; verdictLabel: string }; measures: Record<string, Measure> | null }[];
  flags: Record<string, string[]>;
};
type Sensitivity = {
  meta: { model: { name: string; version: string }; advisorMethod: { version: string }; airports: string[]; samples: number; seeds: number; evaluationSeeds: number[]; generated: string; command: string; tested: string[]; notTested: string[]; rangesStatus: string; correlationThreshold: number;
    ranges: Record<string, { default: number; low: number; high: number; meaning: string; why: string }>; scoreWeightGrid: { hold: number[]; diversion: number[]; missing: number[] };
    hypotheses: Record<string, { id: string; observed: number; result: string }[]>; hypothesisText: { id: string; statement: string; atLeast: number }[] };
  rows: { airport: string; disruption: string; name: string; defaultPick: string; defaults: { noResponseScore: number; change: number }; shares: { samePick: number; improved: number; worse: number; unchanged: number; beatsPlaybook: number; smallBaseline: number };
    change: { p10: number; median: number; p90: number }; alternatives: { label: string; n: number }[]; topDriver: { param: string; rho: number }; seedVariation: { min: number; max: number; n: number }; weightsOnly: { same: number; total: number }; measures: Record<string, Measure> }[];
};
const bench = benchmarkJson as unknown as Benchmark, sens = sensitivityJson as unknown as Sensitivity;

type Mark = { id: string; result: "pass" | "fail" | "not enough data"; modeled?: number; observed?: number; correlation?: number; modeledPeakHour?: number; observedPeakHour?: number; modeledIncrease?: number; observedIncrease?: number; modelError?: number; simpleError?: number };
type Observed = { days: number; flights: number; mean: number; late15: number };
type Validation = { meta: { generated: string; periods: { calibration: string[]; heldOut: string[] } }; results: Record<string, { marks: Mark[]; days: Record<"calibration" | "heldOut", { ordinary: number; adverse: number; excluded: number }>;
  observed: { heldOut: { ordinary: Observed; adverse: Observed } }; model: { ordinary: { mean: number } }; hourlyRate: { model: number; visual: number[]; instrument: number[] }; modelDeparturesPerDay: number; observedDeparturesPerDay: number }> };
const val = validationJson as unknown as Validation, checked = Object.keys(val.results), marks = checked.flatMap(id => val.results[id].marks), markCount = (result: Mark["result"]) => marks.filter(x => x.result === result).length;
const MARKS = { pass: ["improved", "Pass"], fail: ["worsened", "Fail"], "not enough data": ["mixed", "Not enough days"] } as const;
// What was measured for each check, in words.
const markDetail = (x: Mark) => x.id === "V2" ? `${share(x.modeled!)} modeled, ${share(x.observed!)} observed` : x.id === "V3" ? `correlation ${signed(x.correlation, 2)}; busiest delay hour ${x.modeledPeakHour}:00 modeled, ${x.observedPeakHour}:00 observed`
  : x.id === "V4" ? `${signed(x.modeledIncrease, 1)} min modeled, ${signed(x.observedIncrease, 1)} min observed` : x.id === "V5" ? `average error ${x.modelError!.toFixed(1)} min with the model, ${x.simpleError!.toFixed(1)} min with a simple average` : `${x.modeled!.toFixed(1)} min modeled, ${x.observed!.toFixed(1)} min observed`;

// The words used on this page and in the app, for someone who has never seen them.
const TERMS: [string, ReactNode][] = [
  ["Weighted flight-minutes", <>The unit of the disruption score. One flight delayed by one minute counts as 1. Some minutes count for more: a minute of circling in the air counts as {FACTS.weights.hold}, and a diverted flight adds {FACTS.weights.diversion}. Example: 10 departures that are each 12 minutes late score 120.</>],
  ["Weighted flight-minutes are not real delay", <>Delay in public records is the minutes between a flight's scheduled and actual times. The score is different in three ways: its flights are made up, it adds up a whole airport's day instead of averaging per flight, and it counts some minutes more than others. A change of −500 means 500 fewer weighted minutes in the model. It does not mean passengers would save 500 minutes.</>],
  ["Baseline", <>The same problem on the same traffic with <b>no response</b>. Every change is measured from it.</>],
  ["Traffic seed", <>A number that generates one made-up day of flights. The same seed always gives the same day, so two setups can be compared fairly. Different seeds show whether a result was luck.</>],
  ["Screening", <>Trying every response on one traffic day to find the few worth a closer look.</>],
  ["Validation seeds", <>More traffic days, used to choose between those few, or to choose no response. This is not the same as checking the model against real airports.</>],
  ["Evaluation", <>Testing the choice on traffic days that played no part in making it. Only this result is a fair test, so it is the headline.</>],
  ["Uncertainty interval", <>The range the typical change could plausibly have, given how much the traffic days differ. If it runs from below 0 to above 0, the data cannot say whether the response helps.</>],
  ["Sensitivity analysis", <>Changing the model's uncertain assumptions and repeating everything, to see which conclusions survive.</>],
  ["Why a response can make things worse", <>Every response costs something. Holding flights on the ground prevents circling later, but it adds delay now. If the problem is short or mild, that cost is larger than the benefit.</>],
  ["Why small baselines mislead", <>If a problem causes only 20 minutes of delay, saving 10 minutes is a 50% improvement that nobody would notice. AeroFlo shows the minutes and leaves the percentage out when the baseline is under {FACTS.smallBaseline}.</>],
];

const VERDICTS: Record<Verdict, string> = { improved: "Consistently improved", mixed: "Mixed results", insufficient: "Insufficient evidence", worsened: "Worsened", none: "No meaningful improvement" };
const signed = (v: number | null | undefined, d = 0) => { if (v == null) return "unavailable"; const r = Number(v.toFixed(d)); return r === 0 ? "0" : `${r > 0 ? "+" : "−"}${Math.abs(r).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`; };
const whole = (v: number) => Math.round(v).toLocaleString("en-US");
const share = (v: number) => `${Math.round(v * 100)}%`;
const pct = (v: number | null, status: Pct) => status === "zero" || v == null ? "no % (baseline is 0)" : status === "small" ? "not shown (small baseline)" : `${signed(v * 100)}%`;
const range = (a: number[]) => `${a[0]}–${a[a.length - 1]}`;
const list = (rows: { airport: string; name: string }[]) => rows.map(r => `${r.airport} ${r.name.toLowerCase()}`).join(", ");
const count = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

// A real table on wide screens and labelled cards on narrow ones; the roles keep it a table for screen readers.
function Results({ caption, cols, rows }: { caption: string; cols: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  return <div className="research-scroll" role="region" aria-label={caption} tabIndex={0}><table role="table"><caption>{caption}</caption>
    <thead role="rowgroup"><tr role="row">{cols.map(c => <th key={c} role="columnheader" scope="col">{c}</th>)}</tr></thead>
    <tbody role="rowgroup">{rows.map(r => <tr key={r.key} role="row">{r.cells.map((c, i) => i === 0 ? <th key={i} role="rowheader" scope="row">{c}</th> : <td key={i} role="cell" data-label={cols[i]}><span>{c}</span></td>)}</tr>)}</tbody></table></div>;
}
type Row = Benchmark["rows"][number];
// What happened in a case, in the words of the filter. Every case has exactly one outcome.
const OUTCOMES = { improved: "Response chosen: improved", mixed: "Response chosen: mixed or no real change", worsened: "Response chosen: made it worse", declined: "No response preferred" } as const;
type Outcome = keyof typeof OUTCOMES;
const outcomeOf = (r: Row): Outcome => r.exploratory ? "declined" : r.verdict === "improved" ? "improved" : r.verdict === "worsened" ? "worsened" : "mixed";

// Two bars per case on one shared scale: no response, and the tested response. The numbers are printed, so nothing depends on color or length alone.
function BaselineChart({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.flatMap(r => [r.noResponseScore, r.withScore ?? 0]));
  const bar = (value: number, kind: string) => <div className="bar-line"><span className={`bar ${kind}`} style={{ width: `${Math.max(0.4, value / max * 100)}%` }}/><span className="bar-value">{whole(value)}</span></div>;
  return <figure className="base-chart"><figcaption>Median disruption score without and with the response, in weighted flight-minutes. Shorter is better.
    <span className="chart-legend"><span><i className="bar none"/>No response</span><span><i className="bar with"/>With the response tested</span></span></figcaption>
    <ul tabIndex={0} aria-label="Chart rows">{rows.map(r => <li key={r.airport + r.disruption}><div className="bar-label"><b>{r.airport}</b> {r.name}<small>{r.exploratory ? `exploratory: ${r.tested}` : r.choice}</small></div>
      <div className="bars" aria-label={`No response ${whole(r.noResponseScore)}${r.withScore == null ? "" : `, with the response ${whole(r.withScore)}`}`} role="img">{bar(r.noResponseScore, "none")}{r.withScore != null && bar(r.withScore, "with")}</div>
      <div className="bar-change"><b>{signed(r.change?.median)}</b><small>{r.pctStatus === "ok" ? pct(r.pctChange, r.pctStatus) : "small baseline"}</small></div></li>)}</ul></figure>;
}
const sections = [["glance", "What the results show"], ["validation", "Checked against real data"], ["words", "What the words mean"], ["question", "Question and hypotheses"], ["model", "Model and data"], ["read", "How to read them"], ["benchmark", "Benchmark"], ["weak", "Weak and mixed results"], ["sensitivity", "Assumption sensitivity"], ["uncertainty", "Three kinds of uncertainty"], ["downloads", "Downloads"], ["reproduce", "Reproduce it"], ["limits", "Limitations"]];

export function ResearchPage() {
  const [airport, setAirport] = useState("all");
  const [disruption, setDisruption] = useState("all");
  const [outcome, setOutcome] = useState<"all" | Outcome>("all");
  const [measure, setMeasure] = useState("avgJfkDep");
  useEffect(() => {
    document.title = "Research results · AeroFlo";
    return openAtSection();
  }, []);
  const shown = <T extends { airport: string; disruption?: string }>(rows: T[]) => rows.filter(r => (airport === "all" || r.airport === airport) && (disruption === "all" || !r.disruption || r.disruption === disruption));
  const cases = shown(bench.rows).filter(r => outcome === "all" || outcomeOf(r) === outcome), tally = (o: Outcome) => cases.filter(r => outcomeOf(r) === o).length;
  const disruptions = [...new Map(bench.rows.map(r => [r.disruption, r.name]))], checks = Object.values(sens.meta.hypotheses).flat();
  const chosen = bench.rows.filter(r => !r.exploratory && r.change), declined = bench.rows.filter(r => r.exploratory), by = (rows: Benchmark["rows"], v: Verdict) => rows.filter(r => r.verdict === v);
  const missed = by(declined, "improved"), small = bench.rows.filter(r => r.pctStatus !== "ok"), gdp = bench.rows.filter(r => r.disruption === "weather" && r.playbook.verdict === "worsened");
  const changed = sens.rows.filter(r => r.shares.samePick < 0.75), metric = bench.meta.metrics.find(m => m.key === measure) ?? bench.meta.metrics[0];
  const m = bench.meta, s = sens.meta, grid = s.scoreWeightGrid, gridSize = grid.hold.length * grid.diversion.length * grid.missing.length;
  const filter = <label className="research-filter">Airport <select aria-label="Airport" value={airport} onChange={event => setAirport(event.target.value)}><option value="all">All {m.airports.length} detailed airports</option>{m.airports.map(id => <option key={id}>{id}</option>)}</select></label>;
  const filterType = <label className="research-filter">Disruption <select aria-label="Disruption" value={disruption} onChange={event => setDisruption(event.target.value)}><option value="all">All {disruptions.length} types</option>{disruptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>;
  const atAirport = bench.rows.filter(r => r.airport === airport), smallHere = atAirport.filter(r => r.pctStatus !== "ok");

  return <div className="methods research">
    <header className="methods-header">
      <a className="landing-brand" href="/" aria-label="AeroFlo home"><span className="brand-glyph"><Plane size={20} fill="currentColor"/></span>AeroFlo</a>
      <nav aria-label="Research page"><a href="/"><ArrowLeft size={15}/> Home</a><a href="/about"><Info size={15}/> About</a><a href="/methods"><BookOpen size={15}/> Methods</a><a href="/portal?mode=simulation&view=us&experiment=first"><FlaskConical size={15}/> Run your first experiment</a></nav>
    </header>
    <main id="main" className="research-body">
      <h1>Research results</h1>
      <p className="methods-banner"><b>Synthetic model. Not for operational use.</b> These studies test how AeroFlo's advisor behaves inside its own simulation. They are not evidence about real airports. In a <a href="#validation">first check against real departures</a>, the model passed {markCount("pass")} of {marks.length} tests.</p>
      <nav className="research-toc" aria-label="Contents">{sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>

      <section id="glance"><h2>What the results show</h2>
        <p><b>Question.</b> When the advisor chooses a response to a disruption, does that choice still help on synthetic traffic days it has never seen, and does it depend on uncertain assumptions?</p>
        <p><b>Short answer.</b> Sometimes. {by(chosen, "improved").length} of {chosen.length} chosen responses consistently helped on new traffic, {changed.length} of {sens.rows.length} choices depend on assumptions nobody has reviewed, and the delays do not match real airports.</p>
        <p>The benchmark covers {bench.rows.length} cases: {bench.rows.length / m.airports.length} disruptions at {m.airports.length} airports, each on {m.evaluationSeeds.length} traffic seeds.</p>
        <ul>
          <li>In <b>{chosen.length}</b> cases the advisor chose a response. On the benchmark seeds, {count(by(chosen, "improved").length, "choice")} consistently improved the disruption score, {by(chosen, "mixed").length} gave mixed results, {by(chosen, "none").length} made no meaningful difference and <b>{by(chosen, "worsened").length}</b> made it worse{by(chosen, "worsened").length ? ` (${list(by(chosen, "worsened"))})` : ""}.</li>
          <li>In <b>{declined.length}</b> cases it preferred no response. Its closest candidate was run anyway as an exploratory check: {by(declined, "worsened").length} made things worse, {by(declined, "none").length} made no meaningful difference, {by(declined, "mixed").length} were mixed, and {missed.length} consistently improved the score{missed.length ? `, so the advisor was too cautious there (${list(missed)})` : ""}.</li>
          <li>A fixed ground delay program, the playbook's answer to severe weather, made the score worse than doing nothing at {gdp.length} of {m.airports.length} airports. That may say more about the model's simple ground delay program than about real ones.</li>
          <li>In {changed.length} of {sens.rows.length} sensitivity cases, the advisor kept its choice in fewer than three-quarters of the assumption sets. Those choices depend on assumptions nobody has reviewed.</li>
          <li><b>The model does not reproduce real delay.</b> On ordinary days it gives about {checked.map(id => `${val.results[id].model.ordinary.mean.toFixed(0)} min at ${id}`).join(" and ")}, where about {checked.map(id => val.results[id].observed.heldOut.ordinary.mean.toFixed(0)).join(" and ")} were observed. <a href="#validation">See the check</a>.</li>
        </ul>
      </section>

      <section id="validation"><h2>Checked against real data</h2>
        <p><b>Question.</b> {protocolJson.title}</p>
        <p className="methods-banner"><b>No, not yet.</b> Of {marks.length} checks at {checked.join(" and ")}, {markCount("pass")} passed, {markCount("fail")} failed and {markCount("not enough data")} had too few days to judge. Use AeroFlo's minutes to compare setups inside the model, not to predict delay at a real airport.</p>
        <Results caption={`Model compared with observed departures, ${val.meta.periods.heldOut.join(" and ")}`} cols={["Check", ...checked]} rows={protocolJson.passMarks.map((mark, i) => ({ key: mark.id, cells: [<><b>{mark.question}</b><small>{mark.rule}</small></>,
          ...checked.map(id => { const x = val.results[id].marks[i], [tone, label] = MARKS[x.result]; return <><span className={`verdict-tag ${tone}`}>{label}</span><small>{markDetail(x)}</small></>; })] }))}/>
        <ul>
          <li><b>Why ordinary delay is too low.</b> The model's day starts almost on time. It leaves out aircraft that arrive late from earlier flights, crews, maintenance and gates. Its hourly rates are close to FAA's published ones ({checked.map(id => `${id}: ${val.results[id].hourlyRate.model} in the model, ${val.results[id].hourlyRate.visual.join("–")} in good weather from FAA`).join("; ")}), so capacity is not the main reason.</li>
          <li><b>What this cannot show.</b> Whether a response works. Records show one outcome per day, never what would have happened with a different decision.</li>
        </ul>
        <details className="research-details"><summary>Data, method and limits</summary>
          <p>The tests and pass marks were written before the data was downloaded. Two months ({val.meta.periods.calibration.join(", ")}) were for calibration and two ({val.meta.periods.heldOut.join(", ")}) were held back for testing. Days were chosen by their weather, not by their delay. The model was not changed afterwards.</p>
          <ul>{protocolJson.sources.map(x => <li key={x.id}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a>. {x.limits}</li>)}
            <li>{protocolJson.measures.observedDelay}</li>
            <li>Days used: {checked.map(id => { const d = val.results[id].days; return `${id} ${d.calibration.ordinary + d.heldOut.ordinary} ordinary and ${d.calibration.adverse + d.heldOut.adverse} bad-weather`; }).join("; ")}. The other days were in between and were left out.</li>
            <li>Two airports, in June and July of two years, say nothing about other seasons or airports.</li></ul>
          <p className="research-files">{[["validation/results.json", "Results (JSON)"], ["validation/days.csv", "One row per day (CSV)"], ["validation/protocol.json", "Protocol (JSON)"]].map(([file, label]) => <a key={file} href={`/research-data/${file}`} download><Download size={14}/>{label}</a>)}</p></details>
        <details className="research-details"><summary>What is still needed</summary><ul>
          <li>More months, so that every group has at least {protocolJson.minimumDays} days, with a new protocol written first.</li>
          <li>A realistic start to the day, with aircraft already running late, fitted on the calibration months only.</li>
          <li>Delay causes from FAA's <a href="https://www.aspm.faa.gov/aspmhelp/index/OPSNET__Delays.html" target="_blank" rel="noopener noreferrer">OPSNET reports</a>.</li>
          <li>A review by someone who works in airport or air traffic operations.</li></ul></details>
      </section>

      <section id="words"><h2>What the words mean</h2>
        <p>New to this? These are the terms used here and in the app.</p>
        {TERMS.map(([term, text]) => <details key={term} className="research-details"><summary>{term}</summary><p>{text}</p></details>)}
      </section>

      <section id="question"><h2>Question and hypotheses</h2>
        <p><b>Research question.</b> When one airport's capacity is disrupted, can a simple simulate-and-choose advisor pick a response that still reduces delay on synthetic traffic it has not seen, and does that choice survive changes to the model's uncertain assumptions?</p>
        <p>Six hypotheses were written down before the first sensitivity run. Each was checked at {s.airports.length} airports, which makes {checks.length} checks. <b>{checks.filter(h => h.result === "supported").length} of {checks.length} were supported.</b></p>
        <ol className="research-hypotheses">{s.hypothesisText.map(h => <li key={h.id}><b>{h.id}.</b> {h.statement} <small>Supported at {s.airports.filter(id => s.hypotheses[id].find(x => x.id === h.id)?.result === "supported").length} of {s.airports.length} airports.</small></li>)}</ol>
        <p className="research-note">They were written for JFK and an earlier version of the advisor, so treat them as a consistency check. The <a href="#sensitivity">sensitivity section</a> has the result at each airport.</p>
      </section>

      <section id="model"><h2>Model and data</h2>
        <p>AeroFlo simulates 08:00–14:00 minute by minute on a synthetic network of U.S. airports. Flights queue for a limited hourly capacity. A disruption lowers that capacity, and a response changes how flights are held, spaced or routed. One airport at a time has the detailed model, with runways.</p>
        <Results caption="What is real here, and what is not" cols={["Kind", "What it covers", "Where it comes from"]} rows={[
          { key: "observed", cells: [<b>Observed public information</b>, "Runway layouts of the detailed airports: names, positions and lengths", "FAA airport data (NASR)"] },
          { key: "synthetic", cells: [<b>Synthetic inputs</b>, "Every flight, schedule, traffic flow, call sign and disruption", "Generated by the model from a traffic seed"] },
          { key: "estimated", cells: [<b>Assumed parameters</b>, "Hourly rates, runway-loss shares, weather losses, response effects and score weights", "Chosen by the project. Not fitted to data and not reviewed by experts"] },
          { key: "simulated", cells: [<b>Simulated outcomes</b>, "Every delay, queue, score, change and verdict on this page", "Calculated by running the model"] }]}/>
        <ul>
          <li><b>Airport profiles.</b> Each detailed airport combines its real runway layout with assumed flows, an assumed hourly rate and an assumed share of capacity lost per closed runway. See <a href="/methods#profiles">how profiles are built</a>.</li>
          <li><b>Score.</b> Departure delay + ground delay at origins + {FACTS.weights.hold} × airborne holding + {FACTS.weights.diversion} × diversions + {FACTS.weights.missing} × flights that no longer operate, at the focus airport. See <a href="/methods#ranking">the formula and why</a>.</li>
          <li><b>Choosing.</b> Options are screened on seed {m.selectionSeed}, chosen on seeds {range(m.validationSeeds)}, and tested on seeds that played no part in the choice.</li>
          <li><b>Versions.</b> Model {m.model.version}, advisor method {m.advisorMethod.version}, airport profiles {m.profileVersion}. Benchmark {m.generated}, sensitivity study {s.generated}. Code fingerprint <code>{m.fingerprint.hash.slice(0, 12)}</code>.</li>
        </ul>
      </section>

      <section id="read"><h2>How to read them</h2>
        <ul>
          <li><b>Score change</b> is the response minus no response on the same traffic seed, in weighted flight-minutes. <b>Negative is better.</b> Tables show the median of those paired changes.</li>
          <li><b>Percentages</b> are the median of the per-seed percentage changes. They are left out when the no-response score is under {m.smallBaselineBelow}, where a few delayed flights look like a huge change. That applies to {small.length} of {bench.rows.length} cases here.</li>
          <li><b>Verdicts</b> follow <a href="/methods#uncertainty">written rules</a>, applied the same way to every case.</li>
          <li><b>Airport measures</b> count the focus airport only. <b>Network measures</b> cover all network airports, including it.</li>
          <li><b>Airports are not ranked.</b> Each one keeps its own synthetic rate, runways, flows and neighbours. A difference between two airports can come from those profiles rather than from the response.</li>
        </ul>
      </section>

      <section id="benchmark"><h2>Benchmark: the advisor's choice on unseen traffic</h2>
        <div className="research-tools">{filter}{filterType}<label className="research-filter">Outcome <select aria-label="Outcome" value={outcome} onChange={event => setOutcome(event.target.value as "all" | Outcome)}><option value="all">All outcomes</option>{(Object.keys(OUTCOMES) as Outcome[]).map(o => <option key={o} value={o}>{OUTCOMES[o]}</option>)}</select></label></div>
        <dl className="research-cards" aria-live="polite"><div><dt>Cases shown</dt><dd>{cases.length}<small>of {bench.rows.length}</small></dd></div>{(Object.keys(OUTCOMES) as Outcome[]).map(o => <div key={o} className={o}><dt>{OUTCOMES[o]}</dt><dd>{tally(o)}</dd></div>)}<div><dt>Small baseline</dt><dd>{cases.filter(r => r.pctStatus !== "ok").length}</dd></div></dl>
        {airport !== "all" && smallHere.length > 0 && <p className="methods-banner"><b>Why {airport} may show little improvement.</b> In {smallHere.length} of {atAirport.length} disruptions, {airport} scores under {m.smallBaselineBelow} with no response. There is little delay to remove, so a response cannot help much and can easily add some. This comes from {airport}'s assumed hourly rate and traffic, not from its real performance.</p>}
        {cases.length ? <BaselineChart rows={cases}/> : <p className="research-empty" role="status">No case matches these filters. <button className="research-clear" onClick={() => { setAirport("all"); setDisruption("all"); setOutcome("all"); }}>Show all cases</button></p>}
        <p className="research-note">The number on the right is the median of the paired changes, seed by seed. It is usually not the same as subtracting the two bars, which are separate medians. Bars share one scale, so a short gray bar means there was little disruption to begin with. Different airports are not a ranking.</p>
        <details className="research-details wide"><summary>Every number: all {cases.length} cases shown, with intervals, seed counts and individual measures</summary>
        <p>The advisor screens options on seed {m.selectionSeed} and chooses on seeds {range(m.validationSeeds)}. This table tests the choice on seeds {range(m.evaluationSeeds)}. Model {m.model.version}, advisor method {m.advisorMethod.version}, airport profiles {m.profileVersion}, generated {m.generated}.</p>
        <div className="research-tools"><label className="research-filter">Individual measure <select aria-label="Individual measure" value={measure} onChange={event => setMeasure(event.target.value)}>{(["airport", "network"] as const).map(scope => <optgroup key={scope} label={scope === "airport" ? "Focus airport" : "All network airports"}>{m.metrics.filter(x => x.scope === scope).map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</optgroup>)}</select></label></div>
        <Results caption={`Advisor's choice compared with no response on ${m.evaluationSeeds.length} benchmark seeds`}
          cols={["Case", "Advisor's choice", "No-response score", "Score with the response", "Selection seed", "Validation", "Benchmark change (95% interval)", "% change", "Improved / worse / unchanged", "Verdict", `${metric.label} (${metric.unit}; ${metric.betterWhen} is better)`, "Playbook instead"]}
          rows={cases.map(r => { const x = r.measures?.[measure]; return { key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, r.exploratory ? <>No response <small>exploratory: {r.tested}</small></> : r.choice, whole(r.noResponseScore), r.withScore == null ? "not tested" : whole(r.withScore), signed(r.selection?.change), signed(r.validation?.change),
            r.change ? <><b>{signed(r.change.median)}</b>{r.change.ci95 && <small>{signed(r.change.ci95[0])} to {signed(r.change.ci95[1])}</small>}</> : "not tested", r.change ? pct(r.pctChange, r.pctStatus) : "—", r.change ? `${r.improved} / ${r.worsened} / ${r.unchanged}` : "—",
            r.verdict ? <span className={`verdict-tag ${r.verdict}`}>{VERDICTS[r.verdict]}</span> : "—", x ? <>{signed(x.median, 1)}<small>{x.improved} / {x.worsened} / {x.unchanged}</small></> : "unavailable", <>{r.playbook.label}<small>{signed(r.playbook.change)}, {VERDICTS[r.playbook.verdict].toLowerCase()}</small></>] }; })}/>
        <p className="research-note">The playbook is a fixed rule per disruption type, written before any results were seen: {m.playbook.join("; ")}. Many comparisons are shown and the intervals are not adjusted for that, so a few apparent effects can be chance.</p>
        </details>
      </section>

      <section id="weak"><h2>Weak, mixed or surprising results</h2>
        <p>The benchmark script writes this list itself, so unfavourable results cannot be left out. The main failure cases are:</p>
        <ul>
          <li><b>The choice backfired.</b> {list(by(chosen, "worsened")) || "None"}. The advisor's own validation seeds favoured the response, and the unseen seeds did not.</li>
          <li><b>The choice was inconsistent.</b> {by(chosen, "mixed").length} cases gave mixed results.</li>
          <li><b>The advisor was too cautious.</b> {missed.length ? `It preferred no response for ${list(missed)}, but the candidate it turned down improved the benchmark.` : "No case: whenever it preferred no response, the candidate it turned down did not consistently improve the benchmark."}</li>
          <li><b>The choice depends on assumptions.</b> {changed.length} of {sens.rows.length} choices were kept in fewer than three-quarters of the assumption sets.</li>
        </ul>
        {shown(m.airports.map(id => ({ airport: id }))).map(({ airport: id }) => <details key={id} className="research-details"><summary>{id}: {count(bench.flags[id].length, "note")}</summary><ul>{bench.flags[id].map(f => <li key={f}>{f}</li>)}</ul></details>)}
      </section>

      <section id="sensitivity"><h2>Assumption sensitivity</h2>
        <p><b>Question.</b> If the model's uncertain assumptions were different, would the advisor choose the same response, and would it still help?</p>
        <p>The study drew {s.samples} sets of {s.tested.length} assumptions at random within the ranges below (Latin hypercube sampling) and repeated the advisor's whole search for each set, at all {s.airports.length} airports. Each choice was then scored on traffic seeds {range(s.evaluationSeeds)}. Model {s.model.version}, advisor method {s.advisorMethod.version}, generated {s.generated}.</p>
        <p className="methods-banner">The ranges are <b>illustrative and not expert-reviewed</b>. The study shows which conclusions depend on which assumption, not how likely any of them is.</p>
        <div className="research-tools">{filter}{filterType}</div>
        <p>The advisor kept its choice in at least three-quarters of the assumption sets in <b>{sens.rows.length - changed.length} of {sens.rows.length}</b> cases. In the other {changed.length}, a different assumption would often have led to a different choice.</p>
        <details className="research-details wide"><summary>Every case: how often the choice was kept, and what changed it</summary>
        <Results caption={`How the advisor's choice holds up across ${s.samples} assumption sets`}
          cols={["Case", "Choice at default assumptions", "Same choice", "Improved / unchanged / worse", "Score change: best 10% / median / worst 10%", "Chosen instead (sets)", "Strongest driver (rank correlation)", "Airport: avg departure delay, median (min)", "Network: avg departure delay, median (min)"]}
          rows={shown(sens.rows).map(r => ({ key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, r.defaultPick, <b>{share(r.shares.samePick)}</b>, `${share(r.shares.improved)} / ${share(r.shares.unchanged)} / ${share(r.shares.worse)}`, `${signed(r.change.p10)} / ${signed(r.change.median)} / ${signed(r.change.p90)}`,
            r.alternatives.length ? r.alternatives.map(a => `${a.label} (${a.n})`).join("; ") : "none", Math.abs(r.topDriver.rho) >= s.correlationThreshold ? `${r.topDriver.param} (${r.topDriver.rho})` : "none clearly", signed(r.measures.avgJfkDep?.median, 1), signed(r.measures.avgNet?.median, 1)] }))}/>
        <p className="research-note">Shares are of assumption sets. When the choice is no response, the score cannot change, so that set counts as unchanged. A correlation weaker than about {s.correlationThreshold} cannot be told from noise with {s.samples} sets.</p>
        </details>
        <details className="research-details"><summary>What was varied, and why these ranges</summary>
          <Results caption="Assumptions varied in the study" cols={["Assumption", "Default", "Range", "Meaning", "Why this range"]} rows={Object.entries(s.ranges).map(([k, p]) => ({ key: k, cells: [<code>{k}</code>, p.default, `${p.low} to ${p.high}`, p.meaning, p.why] }))}/></details>
        <details className="research-details"><summary>What was held fixed</summary><ul>{s.notTested.map(t => <li key={t}>{t}</li>)}</ul></details>
        <details className="research-details"><summary>Hypotheses written before the first run</summary>
          <p>They were written for JFK under an earlier version of the advisor. The design has changed since (see the changes listed in <a href="/research-data/assumptions.json">assumptions.json</a>), so read them as a consistency check.</p>
          <Results caption="Hypotheses and the share of assumption sets that met them" cols={["Hypothesis", "Needed", ...s.airports]} rows={s.hypothesisText.map(h => ({ key: h.id, cells: [<>{h.id}. {h.statement}</>, `at least ${share(h.atLeast)}`, ...s.airports.map(id => { const x = s.hypotheses[id].find(y => y.id === h.id); return x ? <>{share(x.observed)}<small>{x.result}</small></> : "—"; })] }))}/></details>
      </section>

      <section id="uncertainty"><h2>Three kinds of uncertainty</h2>
        <p>These answer different questions and are never added together.</p>
        <ul>
          <li><b>Traffic seeds.</b> Would the result hold on another synthetic day? The app and the benchmark both answer this with separate seeds.</li>
          <li><b>Score weights.</b> Would a different view of what matters change the choice? The app re-scores its validation runs under {gridSize} weightings: holding {grid.hold.join(", ")}; diversion {grid.diversion.join(", ")} min; flight not operated {grid.missing.join(", ")} min. Agreement across that grid does not show that the simulation is realistic.</li>
          <li><b>Model assumptions.</b> Would the result hold if capacities, losses and response effects were different? Only the sensitivity study addresses this.</li>
        </ul>
        <details className="research-details wide"><summary>The same cases under each kind of variation</summary>
        <Results caption="The same cases under each kind of variation (score change in weighted flight-minutes)" cols={["Case", `Traffic seeds: best to worst of ${s.seeds}`, "Assumptions: best 10% to worst 10%", `Same choice across ${gridSize} score weightings`]}
          rows={shown(sens.rows).map(r => ({ key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, `${signed(r.seedVariation.min)} to ${signed(r.seedVariation.max)}`, `${signed(r.change.p10)} to ${signed(r.change.p90)}`, `${r.weightsOnly.same} of ${r.weightsOnly.total}`] }))}/>
        </details>
      </section>

      <section id="downloads"><h2>Downloads</h2>
        <p>The full outputs, with every seed, assumption set, setting, version and code fingerprint. Percentages in the CSV files are in percent; the JSON files say which values are fractions.</p>
        <Results caption="Data files" cols={["Data", "Benchmark", "Sensitivity"]} rows={["airports", ...m.airports].map(id => ({ key: id, cells: [id === "airports" ? "All airports, summary" : `${id}, every run`, ...["benchmark", "sensitivity"].map(kind => <span key={kind} className="research-files">{["csv", "json"].map(ext => <a key={ext} href={`/research-data/${kind}/${id}.${ext}`} download={`aeroflo-${kind}-${id}.${ext}`} aria-label={`${kind} ${id} ${ext.toUpperCase()}`}><Download size={13}/> {ext.toUpperCase()}</a>)}</span>)] }))}/>
        <p>Inputs: <a href="/research-data/assumptions.json">assumption ranges</a> and <a href="/research-data/hypotheses.json">hypotheses</a>. With the project's code, <code>{m.command}</code> and <code>{s.command}</code> give the same numbers every time. Automated tests fail if the model changes without re-running both studies.</p>
      </section>

      <section id="reproduce"><h2>Reproduce it</h2>
        <p><b>One result, in the browser.</b> Open <a href="/portal?mode=simulation&view=us&scenario=weather&focus=JFK&tab=alr">severe weather at JFK</a> and wait for the analysis. The same setup, seeds and version always give the same numbers. The app tests on fewer seeds than the benchmark, so its median differs slightly. Save the experiment and export it to keep the full record.</p>
        <p><b>Both studies, from the project's code.</b> You need Node.js 22 or later.</p>
        <ol>
          <li><code>npm ci</code> installs the tools.</li>
          <li><code>npm test</code> checks the model, the rules and that these published files match the code.</li>
          <li><code>{m.command}</code> rebuilds the benchmark in about a minute.</li>
          <li><code>{s.command}</code> rebuilds the sensitivity study in several minutes.</li>
          <li>Compare the new files in <code>docs/</code> with the downloads above. Only the generation date should differ.</li>
        </ol>
      </section>

      <section id="limits"><h2>Limitations</h2>
        <ul>
          <li>The scenarios, responses, playbook and score all come from one synthetic model. Good results here say nothing about real operations.</li>
          <li>Hourly rates, flows, runway-loss shares and response effects are assumptions, not FAA figures. Only the runway layouts come from FAA data.</li>
          <li>Each disruption is tested at one severity and one time of day.</li>
          <li>The sensitivity study uses {s.seeds} traffic seeds per assumption set, so seed noise is mixed into each result. Assumptions are varied independently, although real ones may be linked.</li>
          <li>The risk index is a composite made for this model. A lower value is not a safety result.</li>
          <li>The score, its weights, the verdict rules and the assumption ranges need review by people with aviation and statistics expertise.</li>
        </ul>
      </section>

    </main>
    <footer className="methods-footer">Synthetic traffic and simulations for education and research. Not for operational use.</footer>
  </div>;
}
