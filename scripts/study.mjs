// Shared by the benchmark and the sensitivity study, so both test exactly the same disruptions and rules.

// Representative disruptions: severe weather, runway closure, communications and data degradation, plus
// infrastructure and surface cases where no response may help (kept in on purpose).
export const DISRUPTIONS = ["weather", "runway", "comms_tower", "comms_collapse", "feed", "power", "surface"];

// The rule-based playbook: one fixed response per category, started 10 min after onset. Written from the
// response descriptions, not tuned on results.
export const PLAYBOOK = {
  Weather: [["gdp", 10]],                                  // meter arrivals to the reduced capacity
  "Airport surface": [["rwycfg", 10]],                     // move to the best available runway configuration
  Communications: [["backupComms", 10]],                   // switch to backup frequencies
  Data: [["manualProc", 10]],                              // fall back to manual coordination
  Infrastructure: [["backupComms", 10], ["manualProc", 10]],
};
export const playbookLabel = (M, cat) => PLAYBOOK[cat] ? PLAYBOOK[cat].map(([k]) => M.MITS.find(m => m.key === k).name).join(" + ") : "No rule";
export const playbookText = M => Object.entries(PLAYBOOK).map(([c, on]) => `${c} → ${on.map(([k, at]) => `${M.MITS.find(m => m.key === k).name} (+${at} min)`).join(" + ")}`);

// Git commit of the code that produced a result, marked when the working tree has changes.
import { execSync } from "node:child_process";
export function gitCommit() {
  try {
    const run = c => execSync(c, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return run("git rev-parse --short HEAD") + (run("git status --porcelain") ? " (uncommitted changes)" : "");
  } catch { return "unknown"; }
}

// Fingerprint of the code and inputs that produce a result. Tests recompute it and fail when a committed
// report is stale, i.e. the model, advisor or script changed after the report was generated.
// Only the advisor's calculation part is included, not its browser display code.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const ROOT = new URL("../", import.meta.url);
const sha = text => createHash("sha256").update(text).digest("hex").slice(0, 16);
const fileText = p => { const t = readFileSync(new URL(p, ROOT), "utf8"); return p.endsWith("advisor.js") ? t.slice(0, t.indexOf("/* ---------- background runner")) : t; };
export const MODEL_FILES = ["vendor/zip2d/profiles.js", "vendor/zip2d/data.js", "vendor/zip2d/engine.js", "vendor/zip2d/advisor.js", "scripts/study.mjs"];
export function fingerprint(extra = []) {
  const files = [...MODEL_FILES, ...extra];
  return { files, hash: sha(files.map(p => p + "\n" + fileText(p)).join("\n")) };
}

// Run `script --focus <id>` for every airport, each in its own process and several at a time, and prefix its output.
// Airports do not depend on each other, so this changes only how long a study takes, never its numbers.
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
export async function eachAirport(script, ids, args) {
  const width = Math.max(1, Math.min(ids.length, availableParallelism() - 2)), queue = [...ids];
  const one = id => new Promise((ok, bad) => { const c = spawn(process.execPath, [script, ...args, "--focus", id], { stdio: ["ignore", "pipe", "inherit"] });
    c.stdout.on("data", d => process.stdout.write(String(d).split("\n").filter(Boolean).map(l => `[${id}] ${l}\n`).join(""))); c.on("exit", code => code ? bad(new Error(`${id} failed (${code})`)) : ok()); });
  await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await one(queue.shift()); }));
  return width;
}

// Number formats shared by both reports. A score change is "with response minus no response" in weighted
// flight-minutes, so negative is better; a percentage that cannot be read is replaced by the reason.
export const signed = (v, d = 0) => { if (v == null) return "unavailable"; const r = Number(v.toFixed(d)); return r === 0 ? "0" : `${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(d)}`; };
export const pctText = (v, status) => status === "zero" || v == null ? "no % (baseline 0)" : status === "small" ? "not shown (small baseline)" : `${signed(v * 100)}%`;
export const csvCell = v => { const s = v == null ? "" : typeof v === "number" ? String(Math.round(v * 1000) / 1000) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
