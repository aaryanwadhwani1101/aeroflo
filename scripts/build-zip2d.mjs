import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";

/* Builds two files in public/zip2d/:
     airspace.html  the simulator page, with every script and style inside it
     sim-worker.js  the engine and advisor again, without the screens, for the background thread (see jobs.js) */
const root = new URL("../", import.meta.url);
const read = name => readFile(new URL(`vendor/zip2d/${name}`, root), "utf8");
const html = await read("index.html");
const css = await read("styles.css");
const files = ["profiles.js", "data.js", "us-states.js", "michigan.js", "nyc-basemap.js", "engine.js", "advisor.js", "jobs.js", "records.js", "ui_core.js", "weather.js", "experiments.js", "overview.js", "library.js", "importer.js", "ui_views.js", "guided.js", "live-bridge.js"];

// advisor.js has two halves: the method, which the worker needs, and the part that draws on the page.
const method = (await read("advisor.js")).split("/* ---------- background runner")[0];
const worker = [await read("profiles.js"), await read("data.js"), await read("engine.js"), method, await read("jobs.js")].join("\n");
const version = createHash("sha256").update(worker).digest("hex").slice(0, 12); // a new build never uses an old cached worker

const js = [`"use strict";\nconst SIM_WORKER_URL = "sim-worker.js?v=${version}";`, ...(await Promise.all(files.map(read)))].join("\n").replaceAll("</script>", "<\\/script>");
const output = html.replace("/*CSS*/", () => css).replace("/*JS*/", () => js);
const dir = new URL("public/zip2d/", root);
await mkdir(dir, { recursive: true });
await writeFile(new URL("airspace.html", dir), output);
await writeFile(new URL("sim-worker.js", dir), worker);
