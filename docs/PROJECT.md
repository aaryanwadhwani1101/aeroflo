# AeroFlo: project overview

**In one paragraph.** AeroFlo is a browser simulator for a simple question: when an airport loses capacity, does responding help, and would the same response help on a different day? You pick one of eight airports, break something (a storm, a closed runway, a power failure), and AeroFlo tests seven possible responses on synthetic traffic. It chooses one, or none, and then checks that choice on traffic it has never seen. It reports the result even when the response made things worse.

Live site: [aeroflo.vercel.app](https://aeroflo.vercel.app) · Results: [/research](https://aeroflo.vercel.app/research) · Assumptions: [/methods](https://aeroflo.vercel.app/methods)

> Everything is synthetic except the runway layouts. In a [first check against public records](validation/README.md), its delays did not match real ones. It is not for operational use.

Text in **[brackets]** is for the author to fill in, and so are the blanks in [`src/data/about.ts`](../src/data/about.ts), which the [About page](https://aeroflo.vercel.app/about) shows. Nothing in this document has been guessed on the author's behalf.

## What it does

- Simulates a day (08:00–14:00) minute by minute across 30 U.S. airports, with a detailed runway model at one of eight: JFK, LGA, EWR, LAX, ORD, DFW, IAH, DTW.
- Compares the chosen airport with a normal synthetic day, and shows how much delay it passes to other airports.
- Lets you combine disruptions and change their severity, timing and length, or start from a ready-made experiment.
- Tests responses, shows the trade-offs, and says "no response preferred" when that is the better answer.
- Saves experiments from any airport, reopens them exactly, compares the ones that can be compared, and explains when they can't be.
- Exports every run and both studies as CSV and JSON, and imports run files again after checking them.
- Has an optional AI assistant that explains the numbers on screen and can propose a scenario for a person to approve or reject.

## Why I built it

**[Your own words, 3–5 sentences. What made you curious about airport disruptions? What did you want to find out?]**

## What is different about it

Many what-if tools show the best result they found. AeroFlo treats "the best result I found" as a claim to test:

1. **Choosing and testing are separate.** Options are screened on one synthetic traffic day, chosen on 8 more, and tested on others.
2. **"Do nothing" can win.** A response has to beat it by a meaningful amount.
3. **Bad news is published.** The benchmark script writes its own list of weak and surprising results.
4. **Assumptions are tested too.** A second study changes 15 uncertain assumptions and repeats the whole search.

These are standard research habits, not new methods. **[Optional: how your project compares with a tool or paper you have read.]**

## How it is built

| Part | What it is | Where |
| --- | --- | --- |
| Simulator | Plain JavaScript with no framework: traffic, queues, disruptions, responses | [`engine.js`](../vendor/zip2d/engine.js), [`data.js`](../vendor/zip2d/data.js), [`profiles.js`](../vendor/zip2d/profiles.js) |
| Advisor | Screens, chooses and tests responses | [`advisor.js`](../vendor/zip2d/advisor.js) |
| Saved experiments, records and links | Storage, comparison rules, exports | [`experiments.js`](../vendor/zip2d/experiments.js), [`records.js`](../vendor/zip2d/records.js) |
| Airport overview and network impact | The panel on the map, and the normal-day comparison | [`overview.js`](../vendor/zip2d/overview.js) |
| Presets and quick scenarios | Ready-made setups of the same seven problems | [`library.js`](../vendor/zip2d/library.js) |
| Importing | Checks a file, previews it, runs it again and compares the results | [`importer.js`](../vendor/zip2d/importer.js) |
| Portal and pages | React and TypeScript around the simulator | [`src/`](../src/) |
| Server | Small Node.js API for the assistant and voice. It holds the keys | [`server/`](../server/) |
| Background worker | Runs the long calculations away from the page, with a fallback for browsers without workers | [`jobs.js`](../vendor/zip2d/jobs.js) |
| Studies | Scripts that run the same simulator without a browser | [`scripts/`](../scripts/) |

The studies and the website run the same simulation code, so a published number can be reproduced in the app.

## Method

The **disruption score** adds up delay at the focus airport, in weighted flight-minutes. Lower is better:

```
departure delay + ground delay at origins + 1.5 × airborne holding + 120 × diversions + 120 × flights that no longer operate
```

*Example: 10 departures that are each 12 minutes late, 4 arrivals that each hold for 10 minutes, and 1 diversion score 120 + 60 + 120 = 300.*

| Step | Traffic seeds | Purpose |
| --- | --- | --- |
| Selection | 11 | Screen the 7 responses, up to 3 pairs, and 2 other start times |
| Validation | 51–58 | Choose one of the best three, or no response |
| Evaluation | 101–116 | Test the choice. This is the headline in the app |
| Benchmark | 1001–1020 | Test the advisor across all airports and disruptions |

A *seed* is a number that generates one synthetic traffic day. Full details are on the [Methods page](https://aeroflo.vercel.app/methods).

## Findings

All of these describe the model, not real airports. They come from the published files in [`docs/benchmark`](benchmark/) and [`docs/research`](research/), and a test checks them against those files.

- The benchmark covers 56 cases (7 disruptions at 8 airports). The advisor chose a response in 37 and preferred no response in 19.
- Of the 37 choices, 20 consistently improved the score on unseen traffic, 15 gave mixed results and 2 made it worse.
- 29 of the 56 choices were kept in fewer than three-quarters of the assumption sets, so about half of the recommendations depend on unreviewed assumptions.
- 11 of 48 hypothesis checks were supported.
- In a first check against real departures at JFK and LAX, 0 of 10 tests passed, 7 failed and 3 had too few days to judge. On ordinary days the model gives about 2 and 1 minutes of average delay, where about 23 and 22 were observed. See the [validation report](validation/README.md).
- 12 of the 56 cases have so little delay to begin with that a percentage would mislead, so none is shown.

## Limitations

- Traffic, hourly rates, capacity losses and response effects are assumptions. No aviation expert has reviewed them.
- The score weights and verdict rules are the project's own choices.
- The ground delay program is simplified and often scores worse than doing nothing. That may be a flaw in the model rather than a finding.
- Each study case uses one severity and one start time.
- Delay minutes are too low on ordinary days, so they can compare setups inside the model but can't predict delay at a real airport.
- Airports are not ranked against each other, because their synthetic inputs differ.

## Reproduce an experiment

In the browser: save an experiment, then choose **Open in lab**. AeroFlo runs it again and says whether the score matches. **Copy link** lets someone else do the same.

On your computer, with Node.js 22.9 or newer:

```bash
npm ci
npm run dev            # http://127.0.0.1:5173
npm test               # unit tests, including checks that published results match the code
npm run benchmark      # about a minute
npm run sensitivity    # several minutes
npm run validate -- --download   # the check against public records; downloads about 130 MB
npm run soak           # the 15-minute long-session test
```

## What comes next

1. Have someone who works in aviation operations review the assumptions.
2. Give the model a realistic start to the day, then repeat the check against public data with more months. See the [external validation plan](VALIDATION_PLAN.md).
3. Vary severity and timing in the studies.
4. Improve the ground delay program model, then rerun everything.

## Awards

The project has won two hackathon awards.

| | Event | Award or track | Date | Organizer | Link |
| --- | --- | --- | --- | --- | --- |
| 1 | Hack The Nest 2026 | **[award name]** | **[date]** | **[organizer]** | **[Devpost or announcement]** |
| 2 | **[event name]** | **[award name]** | **[date]** | **[organizer]** | **[link]** |

**[State which version won each award. Much of this document describes work done after the first hackathon.]**

## Who did what

AeroFlo began as a team project by [@Jeetski2980](https://github.com/Jeetski2980), [@vyomruppar](https://github.com/vyomruppar) and [@aaryanwadhwani1101](https://github.com/aaryanwadhwani1101). The original code is at [Jeetski2980/EMUHackathon](https://github.com/Jeetski2980/EMUHackathon).

- **My part at the hackathon:** **[what you personally designed, wrote or decided]**
- **My teammates' parts:** **[ask them to confirm this]**
- **My part since then:** **[the decisions you made and why, such as separating selection from evaluation]**
- **How I used AI tools:** **[Describe this plainly. The repository's commit history lists Claude as co-author on most commits, so readers can see it. Say what you asked for, what you checked, and what you changed or rejected.]**

### Development history

From the commit history:

| Date | Milestone |
| --- | --- |
| 15 Nov 2026 | First portal, voice alerts and surface view for several airports |
| 5 Dec 2026 | Tested recommendations, four-step lab, share links, browser tests and CI |
| 8 Dec 2026 | Reproducible runs, first benchmark, Methods page |
| 9 Dec 2026 | Hypotheses written down, then the first sensitivity study |
| 13 Dec 2026 | Eight detailed airports from one profile source |
| 19 Dec 2026 | Selection separated from evaluation, results published on the site, first check against public records, [long-session fixes](PERFORMANCE.md) |
