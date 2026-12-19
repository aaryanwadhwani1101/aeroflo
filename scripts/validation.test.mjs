import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { HOURS, ceiling, correlation, csvRow, dayType, errors, judge, observedDelay, quantile, summarize } from "./validation-lib.mjs";

const clear = { vsby: "10.00", gust: "M", skyc1: "CLR", skyl1: "M", wxcodes: "M" };
const day = (changes = {}) => HOURS.map(h => ({ ...clear, valid: `2024-06-01 ${String(h).padStart(2, "0")}:51`, ...changes[h] }));

test("days are sorted by weather alone", () => {
  assert.equal(dayType(day()).type, "ordinary");
  assert.deepEqual(dayType(day({ 9: { wxcodes: "+TSRA" }, 12: { vsby: "2.00" } })), { type: "adverse", from: 9, to: 13, hours: 2, thunder: true });
  assert.equal(dayType(day({ 9: { vsby: "2.00" } })).type, "excluded", "one bad hour is neither");
  assert.equal(dayType(day({ 9: { gust: "27.00" } })).type, "excluded");
  assert.match(dayType(day().slice(1)).why, /without an observation/);
  assert.equal(dayType(day({ 9: { vsby: "M" } })).type, "excluded", "missing visibility is not good visibility");
});
test("a ceiling is the lowest broken, overcast or obscured layer", () => {
  assert.equal(ceiling({ skyc1: "FEW", skyl1: "500.00", skyc2: "OVC", skyl2: "900.00" }), 900);
  assert.equal(ceiling({ skyc1: "SCT", skyl1: "800.00" }), null);
  assert.equal(ceiling({ skyc1: "VV ", skyl1: "200.00" }), 200);
});
test("delay counts lateness at the gate and extra taxi time, never less than zero", () => {
  assert.equal(observedDelay({ gateDelay: 0, taxiOut: 12 }, 14), 0);
  assert.equal(observedDelay({ gateDelay: 20, taxiOut: 30 }, 14), 36);
});
test("summaries, errors and CSV cells", () => {
  const s = summarize([{ hour: 8, delay: 0 }, { hour: 8, delay: 30 }, { hour: 9, delay: 15 }]);
  assert.equal(s.mean, 15); assert.equal(s.late15, 2 / 3); assert.deepEqual(s.hourly.slice(0, 3), [15, 15, null]);
  assert.deepEqual(errors([10, 20], [12, 14]), { n: 2, mae: 4, bias: 2 });
  assert.equal(quantile([], 0.5), null); assert.equal(correlation([1, 2, 3], [2, 4, 6]), 1); assert.equal(correlation([1, 1], [1, 2]), null);
  assert.deepEqual(csvRow('a,"b, c","d ""e""",'), ["a", "b, c", 'd "e"', ""]);
});
test("a pass mark with too few days is reported as not enough data, and failures stay failures", () => {
  const set = (days, mean, late15 = 0.2) => ({ days, mean, late15, hourly: [1, 2, 3, 4, 5, 6] });
  const base = { minimumDays: 8, ordinary: set(20, 10), adverse: set(10, 30), calibrated: set(9, 30), model: { ordinary: set(0, 11), adverse: set(0, 25) }, maeModel: 5, maeSimple: 7 };
  assert.deepEqual(judge(base).map(m => m.result), ["pass", "pass", "pass", "pass", "pass"]);
  assert.deepEqual(judge({ ...base, adverse: set(3, 30) }).map(m => m.result), ["pass", "pass", "pass", "not enough data", "not enough data"]);
  assert.equal(judge({ ...base, calibrated: set(5, 30) })[4].result, "not enough data", "fitted on too few days");
  assert.deepEqual(judge({ ...base, maeModel: 9, model: { ordinary: set(0, 2, 0.5), adverse: set(0, 3) } }).map(m => m.result), ["fail", "fail", "pass", "fail", "fail"]);
});
test("the published results used the protocol and code in this repository", { skip: !existsSync(new URL("../docs/validation/results.json", import.meta.url)) }, async () => {
  const { meta } = JSON.parse(readFileSync(new URL("../docs/validation/results.json", import.meta.url), "utf8")), { fingerprint } = await import("./study.mjs");
  assert.equal(meta.protocolSha256, createHash("sha256").update(readFileSync(new URL("../research/validation-protocol.json", import.meta.url))).digest("hex"));
  assert.equal(meta.fingerprint.hash, fingerprint(["scripts/validate.mjs", "scripts/validation-lib.mjs", "research/validation-protocol.json", "research/faa-capacity-profiles.json"]).hash, "run npm run validate again");
});
