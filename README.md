# AeroFlo

[![CI](https://github.com/aaryanwadhwani1101/aeroflo/actions/workflows/ci.yml/badge.svg)](https://github.com/aaryanwadhwani1101/aeroflo/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

**What happens to U.S. air traffic when an airport breaks?** AeroFlo is an air traffic "what-if" simulator. Start a storm, a runway closure, a radar outage or a power failure at one of eight detailed airports, then watch the delays ripple across 30 U.S. airports. An AI assistant turns plain-English questions ("what if LaGuardia lost a runway at 5pm?") into scenarios you can run.

**Live site: [aeroflo.vercel.app](https://aeroflo.vercel.app)** · Try a shared scenario: [severe weather + runway closure at JFK](https://aeroflo.vercel.app/portal?mode=simulation&view=us&scenario=weather,runway&focus=JFK)

![AeroFlo network map with a severe weather and runway closure scenario running](docs/screenshots/network-map.png)

**New here?** Read the [project overview](docs/PROJECT.md): what it does, how it was tested, what was found, and who did what.

> Educational and research tool. All traffic is synthetic and nothing here is operational guidance.

## Origin

AeroFlo started as a team project at **Hack The Nest 2026**, where it won. <!-- TODO: add the Devpost link and the exact prize/track name -->

Hackathon team:
- [@Jeetski2980](https://github.com/Jeetski2980)
- [@vyomruppar](https://github.com/vyomruppar)
- [@aaryanwadhwani1101](https://github.com/aaryanwadhwani1101)

The original hackathon code is at [Jeetski2980/EMUHackathon](https://github.com/Jeetski2980/EMUHackathon).

### Since the hackathon

[@aaryanwadhwani1101](https://github.com/aaryanwadhwani1101) and [@Jeetski2980](https://github.com/Jeetski2980) have kept developing it on their own:

- **Redeployed** the site on new infrastructure after the original deployment went down. It now has automatic deploys from `main`.
- **Recommended response.** AeroFlo now tells you what to do, not just what's happening. For the running scenario it silently simulates every advisory response (and the best pairs and start times) with the same traffic on one selection seed, then compares the best few on validation seeds and chooses one, or no response. The choice is then evaluated on untouched traffic seeds, and that evaluation is the headline. You see the result, its trade-offs (for example, diversions), what makes things worse, and a one-click replay. The AI assistant answers "what should I do?" from the same ranking.
- **Clearer What-if lab.** The lab is now four numbered steps: choose what goes wrong, set it up, choose a response (each one labeled with its simulated result), and run it, with results shown in plain language against a normal day.
- **Model fix.** The ground delay program now ends when the capacity problem ends. Before, it stayed on all day.
- **Eight detailed airports.** JFK, LGA, EWR, LAX, ORD, DFW, IAH and DTW can each be the focus airport. Their airport-specific values live in one profile file ([`profiles.js`](vendor/zip2d/profiles.js)): runway layouts from FAA airport data, plus clearly labelled synthetic flows, runway-loss shares and surface items. The other 22 network airports stay network-only. Impact can compare airports in two ways, on the same seeds: the same response everywhere, or the response selected at each airport. Airport and network results are kept apart.
- **Shareable scenario links.** The URL tracks the running scenarios and the focus airport, so `?scenario=weather,runway&focus=LGA` reopens the same simulation for anyone. Ids are allow-listed on both sides of the iframe boundary.
- **API rate limiting.** A sliding-window limiter applies per-visitor and global caps to the AI and voice endpoints and returns `429` with `Retry-After`. Repeated voice alerts are served from an LRU audio cache, which cuts ElevenLabs spend.
- **Decluttered map and navigation.** The network map has one foldable airport panel, and layers and scenarios open on demand. The views are grouped into Explore and Simulate, and the separate alert and degraded-ops pages are merged into one Impact view.
- **Research results page.** [`/research`](https://aeroflo.vercel.app/research) shows the benchmark and the assumption-sensitivity study for all eight airports, including weak and negative results, with CSV and JSON downloads.
- **Phone layout.** The portal works from 320 px wide, with a compact airport picker, a menu, and tables that become cards.
- **Accessibility.** The site passes automated WCAG 2 A/AA checks (axe-core), after contrast fixes and ARIA roles on tabs and toggles.
- **Long sessions.** Simulations run in a background worker and the map redraws only what changed. [Measurements](docs/PERFORMANCE.md) come from a repeatable 15-minute test (`npm run soak`).
- **Engineering.** Playwright browser tests, GitHub Actions CI, link-preview metadata and image, and Vercel Web Analytics.

## Features

| | |
| --- | --- |
| **Network map.** Synthetic flights move between 30 U.S. airports on a six-hour timeline, with weather cells, en-route sectors and airport congestion. The airport overview compares queues, holding and delay with a normal synthetic day and shows delay spreading to other airports. Quick scenario loads any problem or ready-made experiment. | **What-if lab.** Four guided steps: stack scenarios such as severe weather, runway closure, comms loss, data-feed outage and power-failure cascade. Then test advisory responses (ground delay program, ground stop, diverting long holds) and compare runs. |
| ![Network map](docs/screenshots/network-map.png) | ![What-if lab](docs/screenshots/what-if-lab.png) |
| **Impact.** The tested response for the running scenario, or a clear "no response preferred", sits at the top. Below it, alerts and consistency checks show how instructions diverge from observed activity as comms, radar and data degrade, and each alert explains its uncertainty. | **Surface.** Runway configuration, crosswind, departure queue, arrival flow and taxiway congestion for the chosen detailed airport. |
| ![Impact view](docs/screenshots/impact.png) | ![Surface view](docs/screenshots/surface.png) |

**Saved experiments.** Runs from any airport stay in your browser. AeroFlo compares them side by side when that is fair, and explains why when it is not. Export them as JSON and import them in another browser: each one is checked, previewed, run again and compared with the numbers in the file.

![Saved experiments](docs/screenshots/saved-experiments.png)

It also includes:

- **AI assistant (Groq).** It answers questions about the current simulation snapshot and drafts scenarios. Every proposal is labeled and needs a human to apply it, and its details are kept in exported run records. [What it sends to Groq](https://aeroflo.vercel.app/methods#ai) is documented.
- **Voice alerts (ElevenLabs).** New or escalating alerts are read aloud. Without a key, the browser's built-in voice is used, and you can mute alerts from the sidebar.
- **Works on phones.**

<img src="docs/screenshots/phone.png" alt="AeroFlo on a phone" width="260">

## Research use

AeroFlo is a synthetic model, and its results are conditional model outputs, not operational advice. The full assumptions are on the [Methods & limitations](https://aeroflo.vercel.app/methods) page ([source](src/components/MethodsPage.tsx)).

- **Reproducible runs.** The model is deterministic: the same setup, traffic seed and model version always give the same numbers.
  - Every saved run records its model version (`MODEL` in [`engine.js`](vendor/zip2d/engine.js)), airport profile and its version, seed, focus airport, scenarios, responses with their timing, objective and baseline. Metrics are split into focus-airport and network-wide groups.
  - Saved experiments stay in the browser when you switch airports or refresh. Each keeps its own airport, seed, versions and baseline, and can be reopened, renamed, compared or exported as JSON or CSV ([`experiments.js`](vendor/zip2d/experiments.js), [`records.js`](vendor/zip2d/records.js)).
  - Records say `reproducible: false`, with reasons, when something is missing.
  - Scenario links carry the exact setup (`?setup=`) and model version (`?model=`). If a link can't be restored exactly, the portal says why. Custom scenarios can't go in links.
- **Selection kept apart from evaluation.** Three separate groups of traffic seeds:
  - *Selection* (seed 11) screens every response, a few pairs and start times.
  - *Validation* (seeds 51–58) compares the best three with no response and chooses one, or no response.
  - *Evaluation* (seeds 101–116 by default; 8, 16 or 32) tests the choice. It is the headline, and it never changes which response was chosen.
  Each result gets one of five verdicts from fixed rules: consistently improved, mixed, insufficient evidence, no meaningful improvement, or worsened. When no response is preferred, the closest candidate is still evaluated and labelled exploratory.
- **Changes before percentages.** Results lead with the median paired change in weighted flight-minutes, with n, counts and an interval. A percentage is left out when the no-response score is too small, and marked undefined when it is zero. Each individual measure is reported in its own direction, at the focus airport and network-wide, and unavailable measures are marked, not zeroed. Everything exports per seed as CSV or JSON.
- **Benchmark.** `npm run benchmark` runs at all 8 detailed airports and compares no response, a fixed rule-based playbook, and the advisor's choice on 20 held-out seeds (1001–1020) across seven disruptions. When the advisor prefers no response, its closest candidate is run too, so that decision is tested. Reports flag weak, mixed and surprising results automatically. Airport profiles are not held equal, so it is not a ranking of airports, and it is not validation against real airport performance. Reports: [`docs/benchmark/README.md`](docs/benchmark/README.md).
- **Assumption sensitivity.** `npm run sensitivity` varies 15 of the model's uncertain assumptions by Latin hypercube sampling at each airport. It reports how stable each choice is, what is chosen instead, how measures change, which assumptions drive it, and whether the hypotheses written beforehand hold. The ranges are illustrative, not expert-reviewed. Reports: [`docs/research/README.md`](docs/research/README.md).
- **Both studies are on the website** at [aeroflo.vercel.app/research](https://aeroflo.vercel.app/research). `npm test` fails if either is stale.
- **First experiment.** [`/portal?mode=simulation&experiment=first`](https://aeroflo.vercel.app/portal?mode=simulation&view=us&experiment=first) walks through choosing an airport and a problem, reading the result, comparing airports and saving it.
- **Check against real data.** `npm run validate` compares the model with public flight and weather records at JFK and LAX. The rules were written before the download. **0 of 10 checks passed, 7 failed and 3 had too few days**, so AeroFlo's minutes should not be read as predictions. See the [report](docs/validation/README.md) and the [wider plan](docs/VALIDATION_PLAN.md).

## Tech stack

- **Frontend:** React 19, TypeScript and Vite 7. The simulation engine and map are a Canvas 2D workspace (vanilla JS) embedded as a same-origin iframe.
- **Backend:** a small Node.js API (`server/`). It runs locally as a standalone server and on Vercel as a serverless function (`api/[...path].mjs`).
- **AI and voice:** Groq (OpenAI-compatible chat completions) and the ElevenLabs text-to-speech API. Keys stay on the server.
- **Quality:** Node's built-in test runner for the API, Playwright and axe-core for browser and accessibility tests, and GitHub Actions for CI.
- **Hosting:** Vercel, with Web Analytics.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    P["React portal<br/>(nav, AI assistant, alerts, share links)"]
    M["Simulation + Canvas map<br/>(iframe, vendor/zip2d)"]
    P <-- "postMessage<br/>(view, focus, scenarios, snapshots)" --> M
  end
  P -- "/api/assistant" --> A["Node API<br/>rate limited"]
  P -- "/api/speak" --> A
  A --> G[(Groq)]
  A --> E[(ElevenLabs)]
```

- The simulation runs entirely in the browser and is deterministic, with no flight-data feed. The iframe publishes a bounded, synthetic-only snapshot about once a second. The portal uses it for alerts, the flight list and the AI assistant's context.
- Messages crossing the iframe boundary are origin-checked and validated, including scenario ids, airports and AI proposals.
- `scripts/build-research.mjs` copies the checked-in study outputs to `public/research-data/` for the results page's downloads. The copies are not committed.
- `scripts/build-zip2d.mjs` bundles `vendor/zip2d/` into `public/zip2d/airspace.html` on every `dev` and `build` run. The generated file is not committed.

## Run it locally

Requires **Node.js 22.9 or newer**.

```bash
npm install
cp .env.example .env.local   # optional: add API keys for the assistant and voice
npm run dev                  # http://127.0.0.1:5173
```

The map and the simulation work without any keys. Without `GROQ_API_KEY`, the assistant shows a setup message. Without `ELEVENLABS_API_KEY`, alerts use the browser's voice.

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Server-only key for the AI assistant. Never add a `VITE_` prefix. |
| `GROQ_MODEL` | Optional model override. The default is `openai/gpt-oss-20b`. |
| `ELEVENLABS_API_KEY` | Server-only key for spoken alerts. |
| `ELEVENLABS_VOICE_ID` | Optional voice override. |

Keep keys in `.env.local`, which Git ignores. On Vercel, add them as project environment variables and redeploy.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite and the local API server |
| `npm test` | API, data, advisor and model-version unit tests (`node --test`) |
| `npm run sensitivity` | Assumption-sensitivity sweep at all 8 detailed airports in parallel; writes `docs/research/<airport>/` and `docs/research/README.md` (several minutes). Options: `--samples 64 --seeds 6 --focus EWR` |
| `npm run benchmark` | Multi-seed benchmark at all 8 detailed airports; writes `docs/benchmark/<airport>/` and `docs/benchmark/README.md` (well under a minute on a 10-core laptop). Options: `--seeds 40 --focus LGA` |
| `npm run test:e2e` | Playwright browser tests: navigation, the airport overview, quick scenarios, saved experiments, importing, links at all 8 airports, the guided experiment, exports, the assistant with a mocked service, phone and tablet layouts, and accessibility. The first time, run `npx playwright install chromium`. |
| `npm run typecheck` | `tsc -b` |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the production build with the local API |

## API

| Endpoint | Notes |
| --- | --- |
| `GET /api/status` | Reports whether the AI and voice are configured. It never returns key values. |
| `POST /api/assistant` | Groq-backed assistant. Limited to 8 requests a minute per visitor and 60 a minute overall. |
| `POST /api/speak` | Takes alert text and returns MP3 audio. Limited to 20 a minute per visitor and 60 a minute overall, with cached repeats. |

When a request is limited, the API returns `429 Too Many Requests` with a `Retry-After` header. The limiter is in memory (`server/rateLimit.mjs`), so on serverless it applies per warm instance. It is a cost guard, not a security boundary.

## Data and credits

- State boundaries come from Natural Earth Admin-1. Michigan's multipart outline is adapted from the [PublicaMundi U.S. states GeoJSON](https://github.com/PublicaMundi/MappingAPI/blob/master/data/geojson/us-states.json).
- En-route sector regions are schematic, not official ARTCC boundaries.
- All flights, callsigns, schedules and scenario outcomes are generated by the model, not observed data.

## License

[MIT](LICENSE)
