import test from "node:test";
import assert from "node:assert/strict";
import { askAssistant, measuredResult, unsourcedNumbers } from "./ai.mjs";
import { handleApi } from "./index.mjs";

function responseHarness() {
  return { writeHead(status, headers) { this.status = status; this.headers = headers; }, end(body) { this.body = body; } };
}

test("status is limited to server and AI provider state", async () => {
  const res = responseHarness();
  await handleApi({ method: "GET", url: "/api/status" }, res);
  assert.equal(res.status, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.server, "ok");
  assert.equal("openskyConfigured" in body, false);
});

test("removed flight data routes do not return a feed", async () => {
  for (const url of ["/api/live?area=us", "/api/replay"]) {
    const res = responseHarness();
    await handleApi({ method: "GET", url }, res);
    assert.equal(res.status, 404);
  }
});

test("Groq returns a validated proposal using the synthetic demo source", async () => {
  const oldGroqKey = process.env.GROQ_API_KEY;
  const oldGroqModel = process.env.GROQ_MODEL;
  const oldFetch = globalThis.fetch;
  try {
    process.env.GROQ_API_KEY = "test_groq_key";
    process.env.GROQ_MODEL = "openai/gpt-oss-20b";
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
      assert.equal(options.headers.Authorization, "Bearer test_groq_key");
      const request = JSON.parse(options.body);
      assert.equal(request.response_format.type, "json_schema");
      assert.equal(request.response_format.json_schema.strict, true);
      const output = {
        kind: "proposal", answer: "A synthetic JFK closure scenario is ready for review.",
        evidence: ["The current map shows synthetic demo tracks."],
        assumptions: ["Only synthetic aircraft are affected."],
        proposal: { locationId: "JFK", eventType: "runway_closure", durationMinutes: 30,
          syntheticAircraftCount: 12, description: "Hypothetical capacity reduction for 30 minutes." },
      };
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(output) } }] }), { status: 200 });
    };
    const response = await askAssistant({ message: "What if JFK closes for 30 minutes?", context: { mode: "demo", dataState: "synthetic demo", sourceTimestamp: null, aircraft: [] } });
    assert.equal(response.status, 200);
    assert.equal(response.body.kind, "proposal");
    assert.equal(response.body.proposal.locationId, "JFK");
    assert.equal(response.body.proposal.latitude, 40.6413);
    assert.equal(response.body.proposal.syntheticAircraftCount, 12);
    assert.equal(response.body.source, "AeroFlo synthetic traffic demo");
    assert.equal("liveAircraft" in response.body, false);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldGroqKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroqKey;
    if (oldGroqModel === undefined) delete process.env.GROQ_MODEL; else process.env.GROQ_MODEL = oldGroqModel;
  }
});

test("Groq schema mismatch falls back safely and forces a complete hypothetical proposal", async () => {
  const oldGroqKey = process.env.GROQ_API_KEY;
  const oldGroqModel = process.env.GROQ_MODEL;
  const oldFetch = globalThis.fetch;
  let calls = 0;
  try {
    process.env.GROQ_API_KEY = "test_groq_key";
    delete process.env.GROQ_MODEL;
    globalThis.fetch = async (_url, options) => {
      calls += 1;
      const request = JSON.parse(options.body);
      if (calls === 1) {
        assert.equal(request.response_format.type, "json_schema");
        assert.equal(request.response_format.json_schema.strict, true);
        return new Response(JSON.stringify({ error: { message: "Generated JSON does not match the expected schema; failed_generation omitted required fields." } }), { status: 400 });
      }
      if (calls === 2) {
        assert.deepEqual(request.response_format, { type: "json_object" });
        assert.match(request.messages[0].content, /Include every required property/);
        // A valid JSON object can still be incomplete in Groq's JSON Object Mode.
        return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ kind: "answer", answer: "The closure could increase modeled delays." }) } }] }), { status: 200 });
      }
      assert.equal(request.response_format.type, "json_schema");
      assert.deepEqual(request.response_format.json_schema.schema.properties.kind.enum, ["proposal"]);
      assert.equal(request.response_format.json_schema.schema.properties.proposal.type, "object");
      const output = {
        kind: "proposal", answer: "Review this hypothetical JFK runway closure setup.",
        evidence: ["The map is using synthetic traffic."], assumptions: ["Only synthetic traffic is affected."],
        proposal: { locationId: "JFK", eventType: "runway_closure", durationMinutes: 30,
          syntheticAircraftCount: 12, description: "Model a 30 minute runway closure at JFK." },
      };
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(output) } }] }), { status: 200 });
    };

    const response = await askAssistant({
      message: "What might happen during a 30 minute JFK runway closure?",
      context: { view: "us", mode: "simulation", selectedAirport: "JFK", sourceTimestamp: null, aircraft: [] },
    });
    assert.equal(calls, 3);
    assert.equal(response.status, 200);
    assert.equal(response.body.kind, "proposal");
    assert.equal(response.body.proposal.eventType, "runway_closure");
    assert.equal(response.body.proposal.durationMinutes, 30);
    assert.equal(response.body.proposal.syntheticAircraftCount, 12);
    assert.deepEqual(response.body.assumptions, ["Only synthetic traffic is affected."]);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldGroqKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroqKey;
    if (oldGroqModel === undefined) delete process.env.GROQ_MODEL; else process.env.GROQ_MODEL = oldGroqModel;
  }
});

test("Groq schema errors are sanitized if JSON fallback also fails", async () => {
  const oldGroqKey = process.env.GROQ_API_KEY;
  const oldFetch = globalThis.fetch;
  let calls = 0;
  try {
    process.env.GROQ_API_KEY = "test_groq_key";
    globalThis.fetch = async () => {
      calls += 1;
      if (calls === 1) return new Response(JSON.stringify({ error: { message: "Generated JSON does not match the expected schema." } }), { status: 400 });
      return new Response(JSON.stringify({ error: { message: "failed_generation: private provider detail" } }), { status: 400 });
    };
    const response = await askAssistant({ message: "Explain the map.", context: { view: "us", aircraft: [] } });
    assert.equal(response.status, 502);
    assert.match(response.body.error, /Groq could not format a complete response/);
    assert.doesNotMatch(response.body.error, /failed_generation|private provider detail/);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldGroqKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroqKey;
  }
});

test("Groq strips common copy-and-paste wrappers from its key", async () => {
  const oldGroqKey = process.env.GROQ_API_KEY;
  const oldGroqModel = process.env.GROQ_MODEL;
  const oldFetch = globalThis.fetch;
  try {
    process.env.GROQ_API_KEY = '"Bearer GROQ_API_KEY=test_groq_key"';
    process.env.GROQ_MODEL = "openai/gpt-oss-20b";
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, "Bearer test_groq_key");
      const output = { kind: "answer", answer: "The visible network uses synthetic data.", evidence: [], assumptions: [], proposal: null };
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(output) } }] }), { status: 200 });
    };
    const response = await askAssistant({ message: "Explain the map.", context: { view: "us", aircraft: [] } });
    assert.equal(response.status, 200);
    assert.equal(response.body.kind, "answer");
  } finally {
    globalThis.fetch = oldFetch;
    if (oldGroqKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroqKey;
    if (oldGroqModel === undefined) delete process.env.GROQ_MODEL; else process.env.GROQ_MODEL = oldGroqModel;
  }
});

test("the assistant receives the simulated response ranking, sanitized, for 'what should I do?'", async () => {
  const oldGroqKey = process.env.GROQ_API_KEY;
  const oldFetch = globalThis.fetch;
  let sent;
  try {
    process.env.GROQ_API_KEY = "test_groq_key";
    globalThis.fetch = async (_url, options) => {
      sent = JSON.parse(options.body);
      const output = { kind: "answer", answer: "Activate backup communications.", evidence: [], assumptions: [], proposal: null };
      return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(output) } }] }), { status: 200 });
    };
    const response = await askAssistant({
      message: "What should I do?",
      context: {
        mode: "simulation", view: "us", aircraft: [],
        responseRanking: [
          { response: "Activate backup communications", selectionSeedChange: -740, selectionSeedChangePct: -74, verdict: "helps", recommended: true, tradeoffs: [], benefits: ["the modeled risk index falls 29 points"],
            evaluation: { seeds: 16, verdict: "Consistently improved in the tested simulations", decision: "Recommended in the model", exploratory: false, noResponseScore: 1000, withResponseScore: 490, interval95: [-700, -310], medianChange: -520, medianChangePct: -52, improved: 15, worsened: 1, unchanged: 0, limitedSample: true, scoreWeights: "first in 27 of the 27 tested score-weight combinations" } },
          { response: "x".repeat(500), selectionSeedChangePct: 99999, verdict: "<script>", recommended: "yes", tradeoffs: "not-an-array", evaluation: { seeds: -3, improved: 1.5, medianChangePct: "big", medianChange: 1e12, verdict: "v".repeat(500) } },
        ],
      },
    });
    assert.equal(response.status, 200);
    const prompt = sent.messages.map(m => m.content).join("\n");
    assert.match(prompt, /responseRanking/);
    const input = JSON.parse(sent.messages.at(-1).content);
    const [best, junk] = input.currentMapContext.responseRanking;
    assert.deepEqual(best, { response: "Activate backup communications", selectionSeedChange: -740, selectionSeedChangePct: -74, verdict: "helps", recommended: true, tradeoffs: [], benefits: ["the modeled risk index falls 29 points"],
      evaluation: { seeds: 16, verdict: "Consistently improved in the tested simulations", decision: "Recommended in the model", exploratory: false, noResponseScore: 1000, withResponseScore: 490, interval95: [-700, -310], medianChange: -520, medianChangePct: -52, improved: 15, worsened: 1, unchanged: 0, limitedSample: true, scoreWeights: "first in 27 of the 27 tested score-weight combinations" } });
    assert.match(prompt, /selection seed|selectionSeedChangePct/);
    assert.equal(junk.response.length, 120);
    assert.equal(junk.selectionSeedChangePct, 1000);
    assert.equal(junk.selectionSeedChange, null);
    assert.match(prompt, /no response is recommended/);
    assert.deepEqual(junk.evaluation, { seeds: null, verdict: "v".repeat(80), decision: "", exploratory: false, noResponseScore: null, withResponseScore: null, interval95: null, medianChange: 1e7, medianChangePct: null, improved: null, worsened: null, unchanged: null, limitedSample: false, scoreWeights: "" });
    assert.equal(junk.verdict, "none");
    assert.equal(junk.recommended, false);
    assert.deepEqual(junk.tradeoffs, []);
  } finally {
    if (oldGroqKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldGroqKey;
    globalThis.fetch = oldFetch;
  }
});

test("numbers that were not in the supplied data are found, and names and times are not mistaken for them", () => {
  const supplied = { medianChange: -2587, noResponseScore: 5745.4, seeds: 16, minute: 32 };
  assert.deepEqual(unsourcedNumbers("The median change is \u22122,587 from 5,745 on 16 seeds at 08:32. AAL1027 (B738) used 31L, 04L/22R.", supplied), []);
  assert.deepEqual(unsourcedNumbers("It saves $45,000 and cuts delay by 73%, or 73 percent.", supplied), ["45,000", "73"]);
});

// The case that used to be flagged by mistake: severe weather at LAX, with a wide interval that includes 0.
const LAX = { seeds: 16, verdict: "Mixed results", decision: "No clear recommendation", noResponseScore: 3120, withResponseScore: 2987, interval95: [-487, 1254], medianChange: -94, medianChangePct: -3, improved: 9, worsened: 7, unchanged: 0 };
const M = "\u2212";
for (const [name, answer, supplied, expected] of [
  ["both ends of an interval, with signs and a thousands separator", `Median ${M}94 weighted flight-minutes, 95% interval ${M}487 to +1,254.`, [LAX, "95%"], []],
  ["an interval in brackets or written with a dash", `The interval is [${M}487, 1,254], or ${M}487\u20131,254.`, LAX, []],
  ["numbers next to each other in an array stay separate", "It is 4,871,254.", LAX, ["4,871,254"]],
  ["a size without a sign", "It fell by 94 and could rise by 1254.", LAX, []],
  ["a flipped sign", `The change is +94, between +487 and ${M}1,254.`, LAX, ["+94", "+487", `${M}1,254`]],
  ["a hyphen used as a minus", "The change is -94 and -487.", LAX, []],
  ["thousands separators on either side", "From 3,120 to 2987, not 31,200.", LAX, ["31,200"]],
  ["decimals, rounded to what the answer shows", "Average 21.4 min, so about 21, not 21.9.", { avg: 21.437 }, ["21.9"]],
  ["a whole number written with a decimal", "It is 45.0.", { v: 45 }, []],
  ["a supplied percentage, with or without rounding", `A ${M}35% change, or 35 percent.`, { medianChangePct: -35 }, []],
  ["a plain number turned into a percentage", "It improved by 94%.", LAX, ["94%"]],
  ["the share of seeds as a percentage", "56% of the seeds improved and 44% worsened.", LAX, []],
  ["a percentage given in text", "Severity is 80%.", "Severity 80% for 120 min", []],
  ["a missing value is never treated as supplied", "The interval is 25 to 90.", { interval95: null, medianChangePct: null }, ["25", "90"]],
  ["no data at all", "It saves 400 minutes.", undefined, ["400"]],
  ["times, runways, call signs and versions", "At 08:32, AAL1027 (B738) left 31L, then 04L/22R, in model 2.0.0.", {}, []],
]) test(`number check: ${name}`, () => assert.deepEqual(unsourcedNumbers(answer, supplied), expected));

async function withGroq(reply, run) {
  const key = process.env.GROQ_API_KEY, fetchWas = globalThis.fetch;
  try { process.env.GROQ_API_KEY = "test_groq_key"; globalThis.fetch = reply; return await run(); }
  finally { globalThis.fetch = fetchWas; if (key === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = key; }
}
const says = output => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ evidence: [], assumptions: [], proposal: null, kind: "answer", ...output }) } }] }), { status: 200 });

test("the assistant is told which airport the results belong to, apart from the airport open on the map", async () => {
  let input;
  const response = await withGroq(async (_url, options) => { input = JSON.parse(JSON.parse(options.body).messages.at(-1).content); return says({ answer: "Delays at LAX fell by 9,999 minutes." }); },
    () => askAssistant({ message: "Explain this", context: { mode: "simulation", view: "us", aircraft: [], focusAirport: "LAX", selectedAirport: "DEN" } }));
  assert.equal(input.currentMapContext.focusAirport, "LAX");
  assert.deepEqual(response.body.unsourcedNumbers, ["9,999"]);
  await withGroq(async (_url, options) => { input = JSON.parse(JSON.parse(options.body).messages.at(-1).content); return says({ answer: "ok" }); },
    () => askAssistant({ message: "Explain this", context: { mode: "simulation", view: "us", aircraft: [], focusAirport: "<script>" } }));
  assert.equal(input.currentMapContext.focusAirport, null);
});

test("a service outage gives a plain error without provider details, and no key is a clear setup message", async () => {
  for (const status of [401, 429, 500]) {
    const r = await withGroq(async () => new Response(JSON.stringify({ error: { message: "org_secret_detail" } }), { status }), () => askAssistant({ message: "Explain", context: { view: "us", aircraft: [] } }));
    assert.ok(r.status >= 400, String(status)); assert.ok(r.body.error.length > 10); assert.doesNotMatch(r.body.error, /org_secret_detail|test_groq_key/);
  }
  const key = process.env.GROQ_API_KEY; delete process.env.GROQ_API_KEY;
  try { const r = await askAssistant({ message: "Explain", context: { view: "us", aircraft: [] } }); assert.ok(r.status >= 400); assert.match(r.body.error, /configured|GROQ_API_KEY/i); }
  finally { if (key !== undefined) process.env.GROQ_API_KEY = key; }
});

test("a mixed result reaches the assistant whole, raises no false warning, and is restated exactly by code", async () => {
  let input;
  const context = { mode: "simulation", view: "us", aircraft: [], focusAirport: "LAX", analysisStatus: "done", activeScenario: [{ id: "weather", name: "Severe weather" }],
    responseRanking: [{ response: "Runway configuration change", selectionSeedChange: -910, selectionSeedChangePct: -22, verdict: "helps", recommended: false, evaluation: LAX }] };
  const r = await withGroq(async (_url, options) => { input = JSON.parse(JSON.parse(options.body).messages.at(-1).content); return says({ answer: `At LAX the result is mixed: median ${M}94, 95% interval ${M}487 to +1,254; 9 of 16 seeds improved and 7 worsened.` }); },
    () => askAssistant({ message: "Explain the results", context }));
  assert.deepEqual(input.currentMapContext.responseRanking[0].evaluation.interval95, [-487, 1254]);
  assert.equal(input.currentMapContext.analysisStatus, "done");
  assert.deepEqual(r.body.unsourcedNumbers, []);
  assert.equal(r.body.measuredResult, `LAX, Severe weather. No clear recommendation: Runway configuration change. Median change ${M}94 weighted flight-min, 95% interval ${M}487 to +1,254. 9 of 16 evaluation seeds improved, 7 worsened, 0 unchanged.`);
});

test("no measured result is shown when there is none, or when parts of it are missing", () => {
  const base = { focusAirport: "LAX", activeScenario: [] };
  assert.equal(measuredResult({ ...base, responseRanking: [] }), null);
  assert.equal(measuredResult({ ...base, responseRanking: [{ response: "A", evaluation: { ...LAX, medianChange: null } }] }), null);
  assert.doesNotMatch(measuredResult({ ...base, responseRanking: [{ response: "A", evaluation: { ...LAX, interval95: null } }] }), /interval|null/);
});
