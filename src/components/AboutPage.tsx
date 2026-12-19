import { useEffect, type ReactNode } from "react";
import { ArrowLeft, BarChart3, BookOpen, FlaskConical, Plane } from "lucide-react";
import { about } from "../data/about";
import { openAtSection } from "../openAtSection";
import { FACTS } from "./MethodsPage";
// Results come from the study files, so this page can never say something different from the research page.
import benchmark from "../../docs/benchmark/airports.json";
import sensitivity from "../../docs/research/airports.json";
import validation from "../../docs/validation/results.json";

const chosen = benchmark.rows.filter(r => !r.exploratory && r.change), verdict = (v: string) => chosen.filter(r => r.verdict === v).length;
const unsteady = sensitivity.rows.filter(r => r.shares.samePick < 0.75).length;
const checks = Object.values(sensitivity.meta.hypotheses).flat(), supported = checks.filter(h => h.result === "supported").length;
const marks = Object.values(validation.results).flatMap(r => r.marks), passed = marks.filter(m => m.result === "pass").length, failed = marks.filter(m => m.result === "fail").length;

// A blank in src/data/about.ts: a reminder while developing, nothing on the live site.
const Todo = ({ children }: { children: ReactNode }) => import.meta.env.DEV ? <p className="about-todo"><b>To add in src/data/about.ts:</b> {children}</p> : null;
const sections = [["tour", "Two-minute tour"], ["what", "What it does"], ["question", "Research question"], ["found", "What was found"], ["built", "How it is built"], ["decisions", "Decisions"], ["limits", "Limitations"], ["lessons", "Challenges"], ["timeline", "Timeline and awards"], ["next", "What comes next"]];

export function AboutPage() {
  useEffect(() => { document.title = "About · AeroFlo"; return openAtSection(); }, []);
  const awards = about.awards.filter(a => a.event);
  return <div className="methods about">
    <header className="methods-header">
      <a className="landing-brand" href="/" aria-label="AeroFlo home"><span className="brand-glyph"><Plane size={20} fill="currentColor"/></span>AeroFlo</a>
      <nav aria-label="About page"><a href="/"><ArrowLeft size={15}/> Home</a><a href="/research"><BarChart3 size={15}/> Research results</a><a href="/methods"><BookOpen size={15}/> Methods</a></nav>
    </header>
    <div className="methods-body">
      <nav className="methods-toc" aria-label="Contents"><h2>Contents</h2><ol>{sections.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol></nav>
      <main id="main">
        <h1>About AeroFlo</h1>
        <p className="about-lead">When an airport loses capacity, does responding help, and would the same response help on a different day? AeroFlo is a simulator built to test that question, and to show the answer even when it is no.</p>
        <p><a className="button-primary" href="/portal?mode=simulation&view=us&experiment=first">Run your first experiment <FlaskConical size={18}/></a></p>

        <section id="tour"><h2>Two-minute tour</h2>
          <ol>
            <li><b>See the problem.</b> Open the <a href="/portal?mode=simulation&view=us&focus=JFK&scenario=weather&tab=net">storm at JFK</a> and press 60×. The panel on the left compares the airport with a normal day and shows delay spreading to other airports.</li>
            <li><b>See the advice.</b> Open Impact. It names a response, how much it changed delay on new traffic, and what got worse.</li>
            <li><b>See where it fails.</b> Read <a href="/research#weak">the weak and surprising results</a> and <a href="/research#validation">the check against real data</a>.</li>
          </ol>
          <p>Short on time? <a href="/research#glance">What the results show</a> is the research summary.</p>
        </section>

        <section id="what"><h2>What it does</h2>
          <p>You choose one of {FACTS.detailedAirports.length} airports and a problem, such as a storm or a closed runway. AeroFlo simulates a six-hour day across {FACTS.networkAirports} U.S. airports, tries seven possible responses, and chooses one, or none. It then tests that choice on traffic it has not seen.</p>
          <p>Every flight is made up. Only the runway layouts come from real FAA data. AeroFlo is for learning and research, never for real air traffic decisions.</p>
          {about.whyIBuiltIt ? <><h3>Why I built it</h3><p>{about.whyIBuiltIt}</p></> : <Todo>why you built it, in three to five sentences.</Todo>}
        </section>

        <section id="question"><h2>Research question</h2>
          <p>Can a simple simulate-and-choose advisor pick a response that still reduces delay on synthetic traffic it has not seen, and does that choice survive changes to the model's uncertain assumptions?</p>
        </section>

        <section id="found"><h2>What was found</h2>
          <ul>
            <li><b>Choices often failed to hold up.</b> Across {benchmark.rows.length} cases the advisor chose a response in {chosen.length}. On new traffic, {verdict("improved")} of those consistently helped, {verdict("mixed")} were mixed and {verdict("worsened")} made things worse.</li>
            <li><b>Many depend on assumptions.</b> {unsteady} of {sensitivity.rows.length} choices were kept in fewer than three-quarters of the assumption sets. {supported} of {checks.length} hypothesis checks were supported.</li>
            <li><b>The model does not match real delays.</b> In a first check against public records, {passed} of {marks.length} tests passed, {failed} failed and {marks.length - passed - failed} had too little data.</li>
          </ul>
          <p>These results describe the model. See the <a href="/research">full results</a>.</p>
        </section>

        <section id="built"><h2>How it is built</h2>
          <ul>
            <li><b>Simulator.</b> Plain JavaScript, minute by minute. The same code runs in the browser and in the study scripts, so any published number can be reproduced.</li>
            <li><b>Background worker.</b> The long calculations run on a second thread, so the map stays responsive.</li>
            <li><b>Portal and pages.</b> React and TypeScript.</li>
            <li><b>Server.</b> A small Node.js service for the optional AI assistant and voice alerts. It holds the keys, so they never reach the browser.</li>
            <li><b>Checks.</b> Automated tests run on every change, and fail if the model changes without the studies being run again.</li>
          </ul>
          {about.myContributions.length ? <><h3>What I built</h3><ul>{about.myContributions.map(item => <li key={item}>{item}</li>)}</ul></> : <Todo>what you personally designed, wrote or decided.</Todo>}
          {about.teamContributions ? <><h3>The team</h3><p>{about.teamContributions}</p></> : <Todo>your teammates' parts, agreed with them.</Todo>}
          {about.howIUsedAi ? <><h3>How AI tools were used</h3><p>{about.howIUsedAi}</p></> : <Todo>how you used AI tools. The commit history lists Claude as co-author, so say it plainly.</Todo>}
        </section>

        <section id="decisions"><h2>Decisions</h2>
          <ul>
            <li><b>Choosing and testing use different traffic.</b> A response that looks best on one day is often just lucky, so the headline is always the result on new days.</li>
            <li><b>Doing nothing can win.</b> A response has to beat it by a meaningful amount.</li>
            <li><b>Bad results are published.</b> The study script writes its own list of weak results, so none can be left out.</li>
            <li><b>Predictions come first.</b> Hypotheses and pass marks were written down before the sensitivity study and the check against real data.</li>
          </ul>
        </section>

        <section id="limits"><h2>Limitations</h2>
          <ul>
            <li><b>The traffic is made up.</b> Results describe this model, not any real airport.</li>
            <li><b>Many numbers are assumptions.</b> Hourly rates, weather losses and response effects were chosen for the project. No aviation expert has reviewed them.</li>
            <li><b>Airports differ in more than one way.</b> Their rates, traffic and runways are all different, so a gap between two airports has no single cause.</li>
            <li><b>The tests are narrow.</b> The studies cover one severity and one time of day for each problem.</li>
          </ul>
          <p>The <a href="/research#limits">research page</a> has the full list.</p>
        </section>

        <section id="lessons"><h2>Challenges</h2>
          <ul>
            <li><b>The first headline was too optimistic.</b> It came from the same traffic used to choose the response. Separating the two made the results less impressive and more honest.</li>
            <li><b>Long sessions felt slow.</b> Measuring showed that the map was redrawn in full on every frame, even behind other panels, while simulations ran on the same thread. Both were fixed at the source.</li>
            <li><b>The AI assistant doubted correct numbers.</b> Its checker read the range from −487 to 1,254 as one long number. It now reads the data itself instead of its text.</li>
          </ul>
          {about.whatILearned ? <><h3>What I learned</h3><p>{about.whatILearned}</p></> : <Todo>the most useful thing you learned.</Todo>}
        </section>

        <section id="timeline"><h2>Timeline and awards</h2>
          <p>AeroFlo began as a three-person team project at Hack The Nest 2026 and has been developed further since. It has won two hackathon awards.</p>
          <ul className="about-awards">{awards.map(a => <li key={a.event}><b>{a.event}</b>{a.award && `: ${a.award}`}{a.date && `, ${a.date}`}{a.link && <> · <a href={a.link}>details</a></>}</li>)}</ul>
          {about.awards.some(a => !a.event || !a.award || !a.date) && <Todo>both award names and dates, and the second event.</Todo>}
          <ol className="about-timeline">
            <li><time dateTime="2026-11-15">15 Nov 2026</time> First portal, voice alerts and surface view</li>
            <li><time dateTime="2026-12-05">5 Dec 2026</time> Tested recommendations, the What-if lab, share links and browser tests</li>
            <li><time dateTime="2026-12-08">8 Dec 2026</time> Reproducible runs and the first benchmark</li>
            <li><time dateTime="2026-12-09">9 Dec 2026</time> Hypotheses written down, then the first sensitivity study</li>
            <li><time dateTime="2026-12-13">13 Dec 2026</time> Eight detailed airports from one source</li>
            <li><time dateTime="2026-12-19">19 Dec 2026</time> Choosing separated from testing, and a first check against real data</li>
          </ol>
        </section>

        <section id="next"><h2>What comes next</h2>
          <ol>
            <li>A review of the assumptions by someone who works in aviation operations. None has happened yet.</li>
            <li>A realistic start to the day, then a second check against real data.</li>
            <li>Different severities and start times in the studies.</li>
            <li>A better ground delay program, which often scores worse than doing nothing in this model.</li>
          </ol>
          {about.contact ? <p>Contact: <a href={about.contact}>{about.contact.replace(/^https?:\/\//, "")}</a></p> : <Todo>a contact link you are happy to publish.</Todo>}
        </section>
      </main>
    </div>
    <footer className="methods-footer">Synthetic traffic and simulations for education and research. Not for operational use.</footer>
  </div>;
}
