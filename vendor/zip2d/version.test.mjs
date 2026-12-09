// The public Methods page, the model and the benchmark must agree on the model version.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadModel } from "./model-node.mjs";

test("Methods page states the model's version and date", () => {
  const { MODEL } = loadModel(), page = readFileSync(new URL("../../src/components/MethodsPage.tsx", import.meta.url), "utf8");
  assert.match(page, new RegExp(`MODEL_VERSION = "${MODEL.version.replace(/\./g, "\\.")}"`));
  assert.match(page, new RegExp(`MODEL_DATE = "${MODEL.date}"`));
});

test("checked-in benchmark was produced by the current model version", () => {
  const { MODEL } = loadModel(), bench = JSON.parse(readFileSync(new URL("../../docs/benchmark/JFK/results.json", import.meta.url), "utf8"));
  assert.equal(bench.meta.model.version, MODEL.version, "re-run `npm run benchmark` after changing the model");
  assert.ok(!bench.meta.evaluationSeeds.includes(bench.meta.selectionSeed), "evaluation seeds must not include the selection seed");
});
