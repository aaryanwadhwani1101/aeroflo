import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Download, FlaskConical, Plane } from "lucide-react";
import { openAtSection } from "../openAtSection";
// The study outputs themselves, so every number on this page is one the scripts wrote. Nothing is retyped here.
import benchmarkJson from "../../docs/benchmark/airports.json";
import sensitivityJson from "../../docs/research/airports.json";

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
const sections = [["glance", "What the results show"], ["read", "How to read them"], ["benchmark", "Benchmark"], ["weak", "Weak and mixed results"], ["sensitivity", "Assumption sensitivity"], ["uncertainty", "Three kinds of uncertainty"], ["downloads", "Downloads"], ["limits", "Limitations"]];

export function ResearchPage() {
  const [airport, setAirport] = useState("all");
  const [measure, setMeasure] = useState("avgJfkDep");
  useEffect(() => {
    document.title = "Research results · AeroFlo";
    return openAtSection();
  }, []);
  const shown = <T extends { airport: string }>(rows: T[]) => rows.filter(r => airport === "all" || r.airport === airport);
  const chosen = bench.rows.filter(r => !r.exploratory && r.change), declined = bench.rows.filter(r => r.exploratory), by = (rows: Benchmark["rows"], v: Verdict) => rows.filter(r => r.verdict === v);
  const missed = by(declined, "improved"), small = bench.rows.filter(r => r.pctStatus !== "ok"), gdp = bench.rows.filter(r => r.disruption === "weather" && r.playbook.verdict === "worsened");
  const changed = sens.rows.filter(r => r.shares.samePick < 0.75), metric = bench.meta.metrics.find(m => m.key === measure) ?? bench.meta.metrics[0];
  const m = bench.meta, s = sens.meta, grid = s.scoreWeightGrid, gridSize = grid.hold.length * grid.diversion.length * grid.missing.length;
  const filter = <label className="research-filter">Airport <select aria-label="Airport" value={airport} onChange={event => setAirport(event.target.value)}><option value="all">All {m.airports.length} detailed airports</option>{m.airports.map(id => <option key={id}>{id}</option>)}</select></label>;

  return <div className="methods research">
    <header className="methods-header">
      <a className="landing-brand" href="/" aria-label="AeroFlo home"><span className="brand-glyph"><Plane size={20} fill="currentColor"/></span>AeroFlo</a>
      <nav aria-label="Research page"><a href="/"><ArrowLeft size={15}/> Home</a><a href="/methods"><BookOpen size={15}/> Methods</a><a href="/portal?mode=simulation&view=us&experiment=first"><FlaskConical size={15}/> Run your first experiment</a></nav>
    </header>
    <main id="main" className="research-body">
      <h1>Research results</h1>
      <p className="methods-banner"><b>Synthetic model. Not for operational use.</b> These studies test how AeroFlo's advisor behaves inside its own simulation. They are not evidence about real airports, and the model has not been validated against real operations.</p>
      <nav className="research-toc" aria-label="Contents">{sections.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>

      <section id="glance"><h2>What the results show</h2>
        <p><b>Question.</b> When the advisor chooses a response to a disruption, does that choice still help on synthetic traffic days it has never seen, and does it depend on uncertain assumptions?</p>
        <p>The benchmark covers {bench.rows.length} cases: {bench.rows.length / m.airports.length} disruptions at {m.airports.length} airports, each on {m.evaluationSeeds.length} traffic seeds.</p>
        <ul>
          <li>In <b>{chosen.length}</b> cases the advisor chose a response. On the benchmark seeds, {count(by(chosen, "improved").length, "choice")} consistently improved the disruption score, {by(chosen, "mixed").length} gave mixed results, {by(chosen, "none").length} made no meaningful difference and <b>{by(chosen, "worsened").length}</b> made it worse{by(chosen, "worsened").length ? ` (${list(by(chosen, "worsened"))})` : ""}.</li>
          <li>In <b>{declined.length}</b> cases it preferred no response. Its closest candidate was run anyway as an exploratory check: {by(declined, "worsened").length} made things worse, {by(declined, "none").length} made no meaningful difference, {by(declined, "mixed").length} were mixed, and {missed.length} consistently improved the score{missed.length ? `, so the advisor was too cautious there (${list(missed)})` : ""}.</li>
          <li>A fixed ground delay program, the playbook's answer to severe weather, made the score worse than doing nothing at {gdp.length} of {m.airports.length} airports. That may say more about the model's simple ground delay program than about real ones.</li>
          <li>In {changed.length} of {sens.rows.length} sensitivity cases, the advisor kept its choice in fewer than three-quarters of the assumption sets. Those choices depend on assumptions nobody has reviewed.</li>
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
        <p>The advisor screens options on seed {m.selectionSeed} and chooses on seeds {range(m.validationSeeds)}. This table tests the choice on seeds {range(m.evaluationSeeds)}. Model {m.model.version}, advisor method {m.advisorMethod.version}, airport profiles {m.profileVersion}, generated {m.generated}.</p>
        <div className="research-tools">{filter}<label className="research-filter">Individual measure <select aria-label="Individual measure" value={measure} onChange={event => setMeasure(event.target.value)}>{(["airport", "network"] as const).map(scope => <optgroup key={scope} label={scope === "airport" ? "Focus airport" : "All network airports"}>{m.metrics.filter(x => x.scope === scope).map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</optgroup>)}</select></label></div>
        <Results caption={`Advisor's choice compared with no response on ${m.evaluationSeeds.length} benchmark seeds`}
          cols={["Case", "Advisor's choice", "No-response score", "Selection seed", "Validation", "Benchmark change (95% interval)", "% change", "Improved / worse / unchanged", "Verdict", `${metric.label} (${metric.unit}; ${metric.betterWhen} is better)`, "Playbook instead"]}
          rows={shown(bench.rows).map(r => { const x = r.measures?.[measure]; return { key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, r.exploratory ? <>No response <small>exploratory: {r.tested}</small></> : r.choice, whole(r.noResponseScore), signed(r.selection?.change), signed(r.validation?.change),
            r.change ? <><b>{signed(r.change.median)}</b>{r.change.ci95 && <small>{signed(r.change.ci95[0])} to {signed(r.change.ci95[1])}</small>}</> : "not tested", r.change ? pct(r.pctChange, r.pctStatus) : "—", r.change ? `${r.improved} / ${r.worsened} / ${r.unchanged}` : "—",
            r.verdict ? <span className={`verdict-tag ${r.verdict}`}>{VERDICTS[r.verdict]}</span> : "—", x ? <>{signed(x.median, 1)}<small>{x.improved} / {x.worsened} / {x.unchanged}</small></> : "unavailable", <>{r.playbook.label}<small>{signed(r.playbook.change)}, {VERDICTS[r.playbook.verdict].toLowerCase()}</small></>] }; })}/>
        <p className="research-note">The playbook is a fixed rule per disruption type, written before any results were seen: {m.playbook.join("; ")}. Many comparisons are shown and the intervals are not adjusted for that, so a few apparent effects can be chance.</p>
      </section>

      <section id="weak"><h2>Weak, mixed or surprising results</h2>
        <p>The benchmark script writes this list itself, so unfavourable results cannot be left out.</p>
        {shown(m.airports.map(id => ({ airport: id }))).map(({ airport: id }) => <details key={id} className="research-details"><summary>{id}: {count(bench.flags[id].length, "note")}</summary><ul>{bench.flags[id].map(f => <li key={f}>{f}</li>)}</ul></details>)}
      </section>

      <section id="sensitivity"><h2>Assumption sensitivity</h2>
        <p><b>Question.</b> If the model's uncertain assumptions were different, would the advisor choose the same response, and would it still help?</p>
        <p>The study drew {s.samples} sets of {s.tested.length} assumptions at random within the ranges below (Latin hypercube sampling) and repeated the advisor's whole search for each set, at all {s.airports.length} airports. Each choice was then scored on traffic seeds {range(s.evaluationSeeds)}. Model {s.model.version}, advisor method {s.advisorMethod.version}, generated {s.generated}.</p>
        <p className="methods-banner">The ranges are <b>illustrative and not expert-reviewed</b>. The study shows which conclusions depend on which assumption, not how likely any of them is.</p>
        <div className="research-tools">{filter}</div>
        <Results caption={`How the advisor's choice holds up across ${s.samples} assumption sets`}
          cols={["Case", "Choice at default assumptions", "Same choice", "Improved / unchanged / worse", "Score change: best 10% / median / worst 10%", "Chosen instead (sets)", "Strongest driver (rank correlation)", "Airport: avg departure delay, median (min)", "Network: avg departure delay, median (min)"]}
          rows={shown(sens.rows).map(r => ({ key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, r.defaultPick, <b>{share(r.shares.samePick)}</b>, `${share(r.shares.improved)} / ${share(r.shares.unchanged)} / ${share(r.shares.worse)}`, `${signed(r.change.p10)} / ${signed(r.change.median)} / ${signed(r.change.p90)}`,
            r.alternatives.length ? r.alternatives.map(a => `${a.label} (${a.n})`).join("; ") : "none", Math.abs(r.topDriver.rho) >= s.correlationThreshold ? `${r.topDriver.param} (${r.topDriver.rho})` : "none clearly", signed(r.measures.avgJfkDep?.median, 1), signed(r.measures.avgNet?.median, 1)] }))}/>
        <p className="research-note">Shares are of assumption sets. When the choice is no response, the score cannot change, so that set counts as unchanged. A correlation weaker than about {s.correlationThreshold} cannot be told from noise with {s.samples} sets.</p>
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
        <Results caption="The same cases under each kind of variation (score change in weighted flight-minutes)" cols={["Case", `Traffic seeds: best to worst of ${s.seeds}`, "Assumptions: best 10% to worst 10%", `Same choice across ${gridSize} score weightings`]}
          rows={shown(sens.rows).map(r => ({ key: r.airport + r.disruption, cells: [<><b>{r.airport}</b> {r.name}</>, `${signed(r.seedVariation.min)} to ${signed(r.seedVariation.max)}`, `${signed(r.change.p10)} to ${signed(r.change.p90)}`, `${r.weightsOnly.same} of ${r.weightsOnly.total}`] }))}/>
      </section>

      <section id="downloads"><h2>Downloads</h2>
        <p>The full outputs, with every seed, assumption set, setting, version and code fingerprint. Percentages in the CSV files are in percent; the JSON files say which values are fractions.</p>
        <Results caption="Data files" cols={["Data", "Benchmark", "Sensitivity"]} rows={["airports", ...m.airports].map(id => ({ key: id, cells: [id === "airports" ? "All airports, summary" : `${id}, every run`, ...["benchmark", "sensitivity"].map(kind => <span key={kind} className="research-files">{["csv", "json"].map(ext => <a key={ext} href={`/research-data/${kind}/${id}.${ext}`} download={`aeroflo-${kind}-${id}.${ext}`} aria-label={`${kind} ${id} ${ext.toUpperCase()}`}><Download size={13}/> {ext.toUpperCase()}</a>)}</span>)] }))}/>
        <p>Inputs: <a href="/research-data/assumptions.json">assumption ranges</a> and <a href="/research-data/hypotheses.json">hypotheses</a>. With the project's code, <code>{m.command}</code> and <code>{s.command}</code> give the same numbers every time. Automated tests fail if the model changes without re-running both studies.</p>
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
