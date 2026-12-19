// Copies the checked-in study outputs to public/research-data/, so the website can offer the full data as downloads.
// The repository is private, so links into docs/ would not work for visitors. Nothing is recalculated here.
import { cp, mkdir, rm } from "node:fs/promises";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url), out = new URL("public/research-data/", root);
const copy = async (from, to) => { const dest = new URL(to, out); await mkdir(new URL("./", dest), { recursive: true }); await cp(new URL(from, root), dest); };
const { airports } = JSON.parse(readFileSync(new URL("docs/benchmark/airports.json", root), "utf8")).meta;
await rm(out, { recursive: true, force: true }); // this folder only ever holds the copies made below
await Promise.all([
  ...["csv", "json"].flatMap(ext => [
    copy(`docs/benchmark/airports.${ext}`, `benchmark/airports.${ext}`), copy(`docs/research/airports.${ext}`, `sensitivity/airports.${ext}`),
    ...airports.flatMap(id => [copy(`docs/benchmark/${id}/results.${ext}`, `benchmark/${id}.${ext}`), copy(`docs/research/${id}/sensitivity.${ext}`, `sensitivity/${id}.${ext}`)]),
  ]),
  copy("docs/validation/results.json", "validation/results.json"), copy("docs/validation/days.csv", "validation/days.csv"), copy("research/validation-protocol.json", "validation/protocol.json"),
  copy("research/assumptions.json", "assumptions.json"), copy("research/hypotheses.json", "hypotheses.json"),
]);
