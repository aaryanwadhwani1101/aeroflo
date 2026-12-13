# AeroFlo

[![CI](https://github.com/aaryanwadhwani1101/aeroflo/actions/workflows/ci.yml/badge.svg)](https://github.com/aaryanwadhwani1101/aeroflo/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

**What happens to U.S. air traffic when an airport breaks?** AeroFlo is an air traffic "what-if" simulator. Start a storm, a runway closure, a radar outage or a power failure at New York's airports, then watch the delays ripple across 30 U.S. airports. An AI assistant turns plain-English questions ("what if LaGuardia lost a runway at 5pm?") into scenarios you can run.

**Live site: [aeroflo.vercel.app](https://aeroflo.vercel.app)** · Try a shared scenario: [severe weather + runway closure at JFK](https://aeroflo.vercel.app/portal?mode=simulation&view=us&scenario=weather,runway&focus=JFK)

![AeroFlo network map with a severe weather and runway closure scenario running](docs/screenshots/network-map.png)

> Educational and research tool. All traffic is synthetic and nothing here is operational guidance.

## Origin

AeroFlo started as a team project at **Hack The Nest 2026**, where it won. <!-- TODO: add the Devpost link and the exact prize/track name -->

Hackathon team:
- [@Jeetski2980](https://github.com/Jeetski2980)
- [@vyomruppar](https://github.com/vyomruppar)
- [@aaryanwadhwani1101](https://github.com/aaryanwadhwani1101)

The original hackathon code is at [Jeetski2980/EMUHackathon](https://github.com/Jeetski2980/EMUHackathon).

### Since the hackathon

[@aaryanwadhwani1101](https://github.com/aaryanwadhwani1101) has kept developing it on their own:

- **Redeployed** the site on new infrastructure after the original deployment went down. It now has automatic deploys from `main`.
- **Recommended response.** AeroFlo now tells you what to do, not just what's happening. For the running scenario it silently simulates every advisory response (and the best pairs and start times) with the same traffic on one selection seed, then ranks them by a transparent disruption score. The chosen response is then evaluated on separate traffic seeds, and that evaluation is the headline. You see the best option, its trade-offs (for example, diversions), what makes things worse, and a one-click replay. The AI assistant answers "what should I do?" from the same ranking.
- **Clearer What-if lab.** The lab is now four numbered steps: choose what goes wrong, set it up, choose a response (each one labeled Recommended, Helps, Makes it worse or No effect), and run it, with results shown in plain language against a normal day.
- **Model fix.** The ground delay program now ends when the capacity problem ends. Before, it stayed on all day.
- **Eight detailed airports.** JFK, LGA, EWR, LAX, ORD, DFW, IAH and DTW can each be the focus airport. Their airport-specific values live in one profile file ([`profiles.js`](vendor/zip2d/profiles.js)): runway layouts from FAA airport data, plus clearly labelled synthetic flows, runway-loss shares and surface items. The other 22 network airports stay network-only. Impact can run the same scenario and response across airports on the same seeds, with airport and network results kept apart.
- **Shareable scenario links.** The URL tracks the running scenarios and the focus airport, so `?scenario=weather,runway&focus=LGA` reopens the same simulation for anyone. Ids are allow-listed on both sides of the iframe boundary.
- **API rate limiting.** A sliding-window limiter applies per-visitor and global caps to the AI and voice endpoints and returns `429` with `Retry-After`. Repeated voice alerts are served from an LRU audio cache, which cuts ElevenLabs spend.
- **Decluttered map and navigation.** The network map is now full-width, and layers, scenarios and airport details open as on-demand popovers. The views are grouped into Explore and Simulate, and the separate alert and degraded-ops pages are merged into one Impact view.
- **Phone layout.** The map, surface view and lab work on a 390 px screen.
- **Accessibility.** The site passes automated WCAG 2 A/AA checks (axe-core), after contrast fixes and ARIA roles on tabs and toggles.
- **Engineering.** Playwright browser tests, GitHub Actions CI, link-preview metadata and image, and Vercel Web Analytics.

## Features

| | |
| --- | --- |
| **Network map.** Synthetic flights move between 30 U.S. airports on a six-hour timeline, with weather cells, en-route sectors and airport congestion. | **What-if lab.** Four guided steps: stack scenarios such as severe weather, runway closure, comms loss, data-feed outage and power-failure cascade. Then test advisory responses (ground delay program, ground stop, diverting long holds) and compare runs. |
| ![Network map](docs/screenshots/network-map.png) | ![What-if lab](docs/screenshots/what-if-lab.png) |
| **Impact.** A recommended response, tested against the running scenario, sits at the top. Below it, alerts and consistency checks show how instructions diverge from observed activity as comms, radar and data degrade, and each alert explains its uncertainty. | **Surface.** Runway configuration, crosswind, departure queue, arrival flow and taxiway congestion for JFK, LGA and EWR. |
| ![Impact view](docs/screenshots/impact.png) | ![Surface view](docs/screenshots/surface.png) |

It also includes:

- **AI assistant (Groq).** It answers questions about the current simulation snapshot and drafts scenarios. Every proposal is labeled and needs a human to apply it, and its details are kept in exported run records. [What it sends to Groq](https://aeroflo.vercel.app/methods#ai) is documented.
- **Voice alerts (ElevenLabs).** New or escalating alerts are read aloud. Without a key, the browser's built-in voice is used, and you can mute alerts from the sidebar.
- **Works on phones.**

<img src="docs/screenshots/phone.png" alt="AeroFlo on a phone" width="260">

## Research use

AeroFlo is a synthetic model, and its results are conditional model outputs, not operational advice. The full assumptions are on the [Methods & limitations](https://aeroflo.vercel.app/methods) page ([source](src/components/MethodsPage.tsx)).

- **Reproducible runs.** The model is deterministic: the same setup, traffic seed and model version always give the same numbers.
  - Every saved run records its model version (`MODEL` in [`engine.js`](vendor/zip2d/engine.js)), airport profile and its version, seed, focus airport, scenarios, responses with their timing, objective and baseline. Metrics are split into focus-airport and network-wide groups.
  - Step 4 of the lab exports runs as JSON or CSV ([`records.js`](vendor/zip2d/records.js)).
  - Records say `reproducible: false`, with reasons, when something is missing.
  - Scenario links carry the exact setup (`?setup=`) and model version (`?model=`).
- **Selection kept apart from evaluation.** Each recommendation shows, in this order:
  - the median change in the disruption score across 16 evaluation seeds (101–116, configurable to 8 or 32) and how many improved, got worse or were unchanged, with n and a "limited sample" label below 30;
  - the same summary for each individual measure, in two separate groups: at the focus airport (delays, late departures, holding, operations per hour, flights operated, arrivals diverted away, peak risk) and network-wide (delay and late departures at all airports, diversions anywhere, other airports affected), each in its own direction, with unavailable measures marked rather than zeroed;
  - the selection-seed result (seed 11), labelled as such because it was used to choose the response;
  - "First in X of the 27 tested score-weight combinations";
  - per-seed values, score parts and limits, with CSV/JSON export of the evaluation.
  The seed design, its rationale and the score are on the Methods page, whose figures are checked against the code by `npm test`.
- **Benchmark.** `npm run benchmark` runs at all 8 detailed airports and compares no response, a fixed rule-based playbook, and AeroFlo's pick on 20 held-out seeds (1001–1020) across seven disruptions, with identical scenario templates, policies and seeds everywhere. It reports mean ± SD and median [min–max] per measure (airport and network measures labelled), paired same-seed comparisons, and automatically flags weak, mixed or surprising results at the top. Airport profiles are not held equal, so it is not a like-for-like airport ranking, and it is not validation against real airport performance. Per-airport reports are in `docs/benchmark/<airport>/`, and [`docs/benchmark/README.md`](docs/benchmark/README.md) compares airports. `npm test` fails if any report is stale.
- **Assumption sensitivity.** `npm run sensitivity` varies the model's own uncertain assumptions (network and focus-airport capacity, severity, runway-loss shares, spill-over, warm-up, holding limits, response effects, ground delay program settings) by Latin hypercube sampling at each of the 8 detailed airports. It reports how stable each recommendation is, what is preferred instead, how airport and network measures change, which assumptions drive it, and whether the hypotheses written beforehand hold. Seed, assumption and score-weight variation are shown side by side, not added. The ranges are placeholders, not expert-reviewed. [`docs/research/README.md`](docs/research/README.md) compares airports.
- **First experiment.** [`/portal?mode=simulation&experiment=first`](https://aeroflo.vercel.app/portal?mode=simulation&view=us&experiment=first) walks through one disruption and its recommended response.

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
| `npm run benchmark` | Multi-seed benchmark at all 8 detailed airports; writes `docs/benchmark/<airport>/` and `docs/benchmark/README.md` (a few minutes). Options: `--seeds 40 --focus LGA` |
| `npm run test:e2e` | Playwright browser tests: navigation, map popovers, share and setup links, the first experiment, run export, phone layout and accessibility. The first time, run `npx playwright install chromium`. |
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
