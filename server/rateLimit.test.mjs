import test from "node:test";
import assert from "node:assert/strict";
import { clientIdOf, createRateLimiter } from "./rateLimit.mjs";
import { handleApi } from "./index.mjs";
import { speak } from "./voice.mjs";

test("a visitor is blocked after their per-minute allowance, then allowed again", () => {
  let clock = 0;
  const limiter = createRateLimiter({ perClient: 2, global: 100, windowMs: 60_000, now: () => clock });
  assert.equal(limiter.check("a").ok, true);
  assert.equal(limiter.check("a").ok, true);
  const blocked = limiter.check("a");
  assert.equal(blocked.ok, false);
  assert.equal(blocked.retryAfterSeconds, 60);
  assert.equal(limiter.check("b").ok, true, "other visitors are unaffected");
  clock = 60_000;
  assert.equal(limiter.check("a").ok, true, "the window slides");
});

test("the shared cap stops many visitors together", () => {
  const limiter = createRateLimiter({ perClient: 10, global: 3, windowMs: 60_000, now: () => 0 });
  for (const id of ["a", "b", "c"]) assert.equal(limiter.check(id).ok, true);
  assert.equal(limiter.check("d").ok, false);
});

test("client id comes from the first forwarded address", () => {
  assert.equal(clientIdOf({ headers: { "x-forwarded-for": "203.0.113.7, 10.0.0.1" } }), "203.0.113.7");
  assert.equal(clientIdOf({ headers: { "x-real-ip": "198.51.100.2" } }), "198.51.100.2");
  assert.equal(clientIdOf({}), "unknown");
});

test("the assistant endpoint answers 429 with Retry-After once a visitor is over the limit", async () => {
  const oldKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY; // unconfigured: allowed requests return 503 without calling Groq
  const statuses = [];
  let last;
  for (let i = 0; i < 9; i += 1) {
    const res = { writeHead(status, headers) { this.status = status; this.headers = headers; }, end(body) { this.body = body; } };
    const body = JSON.stringify({ message: "hello" });
    const req = { method: "POST", url: "/api/assistant", headers: { "x-forwarded-for": "192.0.2.50" }, async *[Symbol.asyncIterator]() { yield body; } };
    await handleApi(req, res);
    statuses.push(res.status);
    last = res;
  }
  if (oldKey === undefined) delete process.env.GROQ_API_KEY; else process.env.GROQ_API_KEY = oldKey;
  assert.deepEqual(statuses.slice(0, 8), Array(8).fill(503));
  assert.equal(last.status, 429);
  assert.match(last.headers["Retry-After"], /^\d+$/);
});

test("repeated alert text is served from the audio cache", async () => {
  const oldKey = process.env.ELEVENLABS_API_KEY;
  const oldFetch = globalThis.fetch;
  process.env.ELEVENLABS_API_KEY = "test-key";
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; return new Response(new Uint8Array([1, 2, 3]), { status: 200, headers: { "Content-Type": "audio/mpeg" } }); };
  try {
    const text = "Cache check: runway closure at a unique test airport";
    const first = await speak({ text });
    const second = await speak({ text: `  ${text.toUpperCase()} ` });
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal(second.cached, true);
    assert.equal(calls, 1, "ElevenLabs is called once for the same words");
  } finally {
    globalThis.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.ELEVENLABS_API_KEY; else process.env.ELEVENLABS_API_KEY = oldKey;
  }
});
