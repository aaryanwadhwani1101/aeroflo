# AeroFlo benchmark: ORD

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus ORD` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | No response<br>_exploratory: Runway configuration change_ | 211 | +1169 | +750 | **+1645** (−45 to +2352) | not shown (small baseline) | 5 / 12 / 3 | Worsened in the tested simulations |
| Runway closure | No response<br>_exploratory: Increase spacing_ | 139 | −1 | +7 | **+191** (+7 to +1652) | not shown (small baseline) | 0 / 10 / 10 | Worsened in the tested simulations |
| Tower communications loss | Activate backup communications | 1158 | +58 | −772 | **−372** (−800 to +772) | −68% | 13 / 7 / 0 | Mixed results |
| Regional / total comms collapse | Activate backup communications | 9830 | −8755 | −8666 | **−7472** (−8741 to −7224) | −77% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 1122 | +762 | −623 | **−508** (−1195 to +1038) | −66% | 13 / 6 / 1 | Mixed results |
| Power failure cascade | Manual coordination procedures | 4491 | −788 | −851 | **+616** (−1004 to +1838) | +17% | 9 / 11 / 0 | Worsened in the tested simulations |
| Surface incident / taxiway blockage | No response<br>_exploratory: Increase spacing_ | 200 | +364 | +59 | **+38** (+30 to +532) | not shown (small baseline) | 0 / 8 / 12 | No meaningful improvement over no response |

## Weak, mixed or surprising results

- Severe weather: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (5 of 20 seeds improved, 12 got worse).
- Severe weather: the median no-response score is only 211 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 10 got worse).
- Runway closure: the median no-response score is only 139 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 7 got worse).
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 6 got worse).
- Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Power failure cascade: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Worsened in the tested simulations" (9 of 20 seeds improved, 11 got worse).
- Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 8 got worse).
- Surface incident / taxiway blockage: the median no-response score is only 200 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.

## Design

- **Disruptions** (lab defaults; settings below and in `results.json`): Severe weather, Runway closure, Tower communications loss, Regional / total comms collapse, Data-feed outage, Power failure cascade, Surface incident / taxiway blockage.
- **Policies**: no response; a fixed rule-based playbook; AeroFlo's choice; and, where that is no response, its closest candidate as an exploratory run.
- **AeroFlo's choice**: screening on seed 11, then the best candidates against no response on validation seeds 51–58. In the app, the choice is then evaluated on seeds from 101, which can lower its verdict but never changes the choice.
- **Playbook rules** (fixed in advance, start 10 min after onset): Weather → Ground delay program (+10 min); Airport surface → Runway configuration change (+10 min); Communications → Activate backup communications (+10 min); Data → Manual coordination procedures (+10 min); Infrastructure → Activate backup communications (+10 min) + Manual coordination procedures (+10 min).
- **Benchmark seeds**: 1001–1020, the same for every policy. None is a selection, validation or in-app evaluation seed.
- **Reported**: medians with quartiles. Paired differences use the same seed for both policies: the median, a distribution-free 95% interval for it, the mean with a 95% t-interval, and how many seeds improved, worsened or were unchanged. A score change counts only if it is at least 3% of the no-response score and at least 60 weighted flight-minutes.
- **Percentages** are the median of the per-seed percentage changes. They are not shown when the median no-response score is under 600, where a small absolute change looks huge; `results.json` keeps them with a status flag. A zero baseline has no percentage.
- **Disruption score** = departure delay + origin ground delay + 1.5 × airborne holding + 120 min per diversion + 120 min per flight not operated (vs no response). Lower is better. It is a composite; the individual measures are reported separately.

## Results

### Severe weather

Scenario: `weather`, starts at minute 30, lasts 120 min; parameters `{"type":"Thunderstorms","sev":0.7,"scope":"Metro area"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Runway configuration change was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: No response | Exploratory: Runway configuration change |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 211.0 [186.8–258.7] | 11729.5 [11050.3–12811.7] | 211.0 [186.8–258.7] | 1818.7 [181.2–2523.6] |
| Avg departure delay (min; airport; lower) | 0.7 [0.6–0.8] | 12.1 [10.7–13.3] | 0.7 [0.6–0.8] | 0.6 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 2.1 [1.8–3.2] | 73.0 [67.6–78.7] | 2.1 [1.8–3.2] | 1.3 [1.0–1.8] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 48.5 [41.0–51.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.1–0.2] | 0.2 [0.1–0.3] | 0.1 [0.1–0.2] | 0.1 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [0.8–2.0] | 1.0 [1.0–2.0] | 1.0 [0.8–2.0] | 0.5 [0.0–1.0] |
| Operations per hour (ops/hr; airport; higher) | 78.1 [75.4–85.5] | 72.0 [69.3–77.4] | 78.1 [75.4–85.5] | 77.4 [75.5–84.3] |
| Flights operated (flights; airport; higher) | 462.5 [453.0–474.8] | 451.0 [434.0–470.3] | 462.5 [453.0–474.8] | 446.0 [437.3–467.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 16.3 [14.4–18.5] | 15.7 [13.5–18.5] | 16.3 [14.4–18.5] | 12.8 [11.3–15.7] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 7359.5 [6782.8–8473.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.6 [0.5–0.6] | 4.7 [4.2–4.9] | 0.6 [0.5–0.6] | 0.5 [0.5–0.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 104.5 [89.8–111.5] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 6.0 [4.8–8.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +1645; 5 / 12 / 3 | +11537; 0 / 20 / 0 |
| Avg departure delay (airport) | −0.1; 13 / 0 / 7 | +11.0; 0 / 20 / 0 |
| 95th-percentile departure delay (airport) | −0.9; 19 / 0 / 1 | +69.5; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0; 1 / 0 / 19 | +46.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | −0.1; 9 / 0 / 11 | +0.1; 0 / 6 / 14 |
| 95th-percentile airborne holding (airport) | −0.5; 10 / 0 / 10 | 0; 0 / 9 / 11 |
| Operations per hour (airport) | 0; 10 / 10 / 0 | −6.0; 0 / 20 / 0 |
| Flights operated (airport) | −14.0; 8 / 12 / 0 | −9.0; 5 / 14 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −2.8; 19 / 0 / 1 | 0; 4 / 1 / 15 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +7359.5; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.1; 3 / 0 / 17 | +4.1; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0; 1 / 0 / 19 | +103.0; 0 / 20 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | +6.0; 0 / 20 / 0 |

Exploratory candidate vs no response, score: median +1645 (95% interval −45 to +2352); mean +1463, SD 1634 (95% t-interval +699 to +2227); range −485 to +5172; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"9C/27C","r2":"None"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 139.0 [125.3–151.1] | 144.2 [129.6–939.9] | 139.0 [125.3–151.1] | 369.8 [138.4–1980.3] |
| Avg departure delay (min; airport; lower) | 0.6 [0.5–0.6] | 0.6 [0.5–0.6] | 0.6 [0.5–0.6] | 0.6 [0.6–0.6] |
| 95th-percentile departure delay (min; airport; lower) | 1.0 [1.0–1.2] | 1.0 [1.0–1.2] | 1.0 [1.0–1.2] | 1.1 [1.0–1.4] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] |
| Operations per hour (ops/hr; airport; higher) | 78.3 [75.6–84.5] | 78.3 [75.2–84.4] | 78.3 [75.6–84.5] | 78.3 [75.2–83.9] |
| Flights operated (flights; airport; higher) | 457.0 [443.8–475.0] | 452.0 [440.5–473.5] | 457.0 [443.8–475.0] | 458.0 [443.5–466.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.4 [2.2–6.6] | 4.4 [2.2–6.6] | 4.4 [2.2–6.6] | 3.8 [2.2–5.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.5 [0.5–0.5] | 0.5 [0.5–0.5] | 0.5 [0.5–0.5] | 0.5 [0.5–0.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +191; 0 / 10 / 10 | 0; 0 / 8 / 12 |
| Avg departure delay (airport) | 0; 0 / 1 / 19 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | 0; 0 / 5 / 15 | 0; 3 / 0 / 17 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 1 / 19 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 0 / 4 / 16 | 0; 1 / 1 / 18 |
| Operations per hour (airport) | −0.1; 3 / 10 / 7 | 0; 2 / 3 / 15 |
| Flights operated (airport) | −1.5; 9 / 10 / 1 | 0; 2 / 8 / 10 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 12 / 1 / 7 | 0; 1 / 0 / 19 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +191 (95% interval +7 to +1652); mean +915, SD 1221 (95% t-interval +344 to +1485); range −2 to +3715; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1158.2 [791.2–1596.0] | 327.9 [160.1–2347.9] | 327.9 [160.1–2347.9] |
| Avg departure delay (min; airport; lower) | 2.3 [2.0–4.1] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 12.5 [10.0–17.0] | 1.4 [1.0–1.9] | 1.4 [1.0–1.9] |
| Departures 15+ min late (flights; airport; lower) | 5.5 [1.0–20.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 1.5 [0.7–2.2] | 0.1 [0.1–0.3] | 0.1 [0.1–0.3] |
| 95th-percentile airborne holding (min; airport; lower) | 11.0 [5.8–15.3] | 1.0 [0.0–2.5] | 1.0 [0.0–2.5] |
| Operations per hour (ops/hr; airport; higher) | 78.7 [75.2–84.0] | 80.9 [75.8–88.3] | 80.9 [75.8–88.3] |
| Flights operated (flights; airport; higher) | 458.0 [430.8–473.3] | 454.5 [444.0–459.8] | 454.5 [444.0–459.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 50.2 [43.1–54.6] | 31.5 [29.1–35.4] | 31.5 [29.1–35.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.2 [1.0–1.9] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 5.5 [1.0–23.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −372; 13 / 7 / 0 | −372; 13 / 7 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −1.7; 20 / 0 / 0 | −1.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −10.6; 20 / 0 / 0 | −10.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −5.5; 16 / 0 / 4 | −5.5; 16 / 0 / 4 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.2; 19 / 0 / 1 | −1.2; 19 / 0 / 1 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −9.5; 19 / 0 / 1 | −9.5; 19 / 0 / 1 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +2.1; 19 / 1 / 0 | +2.1; 19 / 1 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +4.5; 11 / 9 / 0 | +4.5; 11 / 9 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −16.0; 20 / 0 / 0 | −16.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.7; 20 / 0 / 0 | −0.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −5.5; 16 / 0 / 4 | −5.5; 16 / 0 / 4 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −372 (95% interval −800 to +772); mean +249, SD 1867 (95% t-interval −624 to +1121); range −2059 to +4553; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 9830.1 [9224.4–11348.6] | 3197.1 [2485.3–3970.9] | 2217.0 [1726.1–3087.2] |
| Avg departure delay (min; airport; lower) | 22.7 [21.7–25.0] | 7.3 [6.2–10.9] | 5.8 [4.7–8.8] |
| 95th-percentile departure delay (min; airport; lower) | 78.7 [75.5–83.1] | 32.0 [26.2–38.9] | 27.9 [22.5–34.8] |
| Departures 15+ min late (flights; airport; lower) | 84.5 [78.8–99.0] | 53.5 [42.5–67.5] | 40.0 [31.8–58.8] |
| Avg airborne holding (min; airport; lower) | 10.5 [9.8–11.6] | 3.5 [2.0–5.0] | 2.1 [0.7–3.0] |
| 95th-percentile airborne holding (min; airport; lower) | 48.5 [45.8–53.3] | 17.5 [11.8–23.0] | 11.5 [5.5–16.3] |
| Operations per hour (ops/hr; airport; higher) | 46.3 [44.2–49.1] | 75.2 [73.7–78.2] | 76.4 [74.1–79.8] |
| Flights operated (flights; airport; higher) | 414.0 [398.3–435.5] | 453.0 [433.8–471.5] | 454.0 [428.3–475.0] |
| Arrivals diverted away (flights; airport; lower) | 17.0 [13.8–19.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 70.1 [67.3–72.3] | 45.3 [41.4–48.0] | 37.7 [29.1–41.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.2 [3.8–4.6] | 2.8 [2.4–3.8] | 2.3 [1.9–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 140.0 [130.3–159.8] | 78.5 [68.5–113.5] | 64.5 [48.0–97.5] |
| Diversions, all airports (flights; network; lower) | 17.0 [13.8–19.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 5.0 [4.0–7.0] | 0.0 [0.0–0.3] | 0.0 [0.0–0.3] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −7472; 20 / 0 / 0 | −7030; 20 / 0 / 0 | −916; 18 / 1 / 1 |
| Avg departure delay (airport) | −16.7; 20 / 0 / 0 | −14.7; 20 / 0 / 0 | −1.6; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −49.4; 20 / 0 / 0 | −45.5; 20 / 0 / 0 | −3.4; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −42.5; 20 / 0 / 0 | −35.0; 20 / 0 / 0 | −11.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −8.9; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | −1.5; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −37.5; 20 / 0 / 0 | −31.5; 20 / 0 / 0 | −6.0; 20 / 0 / 0 |
| Operations per hour (airport) | +31.4; 20 / 0 / 0 | +30.5; 20 / 0 / 0 | +0.7; 16 / 4 / 0 |
| Flights operated (airport) | +23.0; 17 / 3 / 0 | +33.5; 18 / 2 / 0 | +1.5; 10 / 9 / 1 |
| Arrivals diverted away (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −32.9; 20 / 0 / 0 | −24.6; 20 / 0 / 0 | −6.6; 20 / 0 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.7; 20 / 0 / 0 | −1.3; 19 / 1 / 0 | −0.5; 19 / 0 / 1 |
| Departures 15+ min late, all airports (network) | −68.0; 20 / 0 / 0 | −55.0; 20 / 0 / 0 | −15.0; 20 / 0 / 0 |
| Diversions, all airports (network) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −5.0; 20 / 0 / 0 | −5.0; 20 / 0 / 0 | 0; 5 / 5 / 10 |

AeroFlo vs no response, score: median −7472 (95% interval −8741 to −7224); mean −7861, SD 1006 (95% t-interval −8331 to −7391); range −9494 to −6605; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1121.9 [760.5–1678.1] | 581.4 [215.2–1855.5] | 581.4 [215.2–1855.5] |
| Avg departure delay (min; airport; lower) | 3.2 [2.8–5.3] | 0.7 [0.6–0.9] | 0.7 [0.6–0.9] |
| 95th-percentile departure delay (min; airport; lower) | 17.8 [14.2–23.6] | 2.0 [1.8–2.9] | 2.0 [1.8–2.9] |
| Departures 15+ min late (flights; airport; lower) | 21.5 [8.8–36.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.8 [0.4–1.6] | 0.1 [0.1–0.2] | 0.1 [0.1–0.2] |
| 95th-percentile airborne holding (min; airport; lower) | 6.5 [3.5–11.3] | 1.0 [0.0–2.3] | 1.0 [0.0–2.3] |
| Operations per hour (ops/hr; airport; higher) | 79.2 [75.6–83.7] | 80.3 [75.1–87.0] | 80.3 [75.1–87.0] |
| Flights operated (flights; airport; higher) | 464.0 [446.8–476.3] | 457.0 [434.8–479.0] | 457.0 [434.8–479.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 21.0 [14.4–27.6] | 6.9 [4.4–10.9] | 6.9 [4.4–10.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.6 [1.3–2.4] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 23.5 [10.3–57.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −508; 13 / 6 / 1 | −508; 13 / 6 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −2.6; 20 / 0 / 0 | −2.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −16.1; 20 / 0 / 0 | −16.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −21.5; 18 / 0 / 2 | −21.5; 18 / 0 / 2 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −0.6; 17 / 0 / 3 | −0.6; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −5.0; 17 / 0 / 3 | −5.0; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +1.6; 16 / 2 / 2 | +1.6; 16 / 2 / 2 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +3.0; 10 / 9 / 1 | +3.0; 10 / 9 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −10.9; 20 / 0 / 0 | −10.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −23.5; 18 / 0 / 2 | −23.5; 18 / 0 / 2 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −508 (95% interval −1195 to +1038); mean +19, SD 1836 (95% t-interval −839 to +877); range −2053 to +5604; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4490.6 [3926.9–6004.9] | 4380.0 [3011.5–5847.8] | 4922.8 [4162.0–6874.4] |
| Avg departure delay (min; airport; lower) | 13.6 [11.1–14.2] | 10.4 [8.5–11.5] | 11.6 [9.9–12.9] |
| 95th-percentile departure delay (min; airport; lower) | 50.9 [46.0–52.5] | 42.5 [40.8–46.2] | 45.5 [43.2–49.0] |
| Departures 15+ min late (flights; airport; lower) | 71.5 [62.8–80.8] | 59.5 [52.8–69.0] | 63.0 [57.8–72.3] |
| Avg airborne holding (min; airport; lower) | 5.1 [3.5–7.5] | 2.7 [2.1–4.5] | 3.5 [2.4–5.3] |
| 95th-percentile airborne holding (min; airport; lower) | 32.0 [24.5–40.5] | 21.5 [18.0–28.3] | 24.5 [19.8–32.0] |
| Operations per hour (ops/hr; airport; higher) | 65.3 [63.6–69.6] | 68.9 [67.3–73.9] | 67.9 [66.3–72.8] |
| Flights operated (flights; airport; higher) | 464.0 [443.0–475.3] | 457.0 [445.3–483.5] | 445.5 [421.5–464.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 68.1 [66.5–71.8] | 51.5 [50.5–54.4] | 61.6 [60.4–64.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.7 [2.6–3.1] | 2.5 [2.4–2.8] | 2.6 [2.5–3.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 115.0 [106.3–129.8] | 99.0 [88.5–116.8] | 105.5 [94.5–122.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.0 [0.0–3.0] | 1.0 [0.0–1.0] | 1.0 [1.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | +616; 9 / 11 / 0 | −1056; 13 / 5 / 2 | +535; 3 / 17 / 0 |
| Avg departure delay (airport) | −1.6; 20 / 0 / 0 | −2.8; 20 / 0 / 0 | +1.3; 1 / 19 / 0 |
| 95th-percentile departure delay (airport) | −3.9; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | +2.2; 0 / 20 / 0 |
| Departures 15+ min late (airport) | −6.0; 20 / 0 / 0 | −10.0; 20 / 0 / 0 | +4.0; 1 / 16 / 3 |
| Avg airborne holding (airport) | −1.2; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | +0.7; 0 / 18 / 2 |
| 95th-percentile airborne holding (airport) | −5.0; 20 / 0 / 0 | −8.0; 20 / 0 / 0 | +2.0; 0 / 19 / 1 |
| Operations per hour (airport) | +2.8; 20 / 0 / 0 | +4.0; 20 / 0 / 0 | −1.1; 0 / 20 / 0 |
| Flights operated (airport) | −12.5; 7 / 12 / 1 | +8.0; 13 / 7 / 0 | −18.5; 5 / 15 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −6.2; 20 / 0 / 0 | −16.6; 20 / 0 / 0 | +10.3; 0 / 20 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 8 / 0 / 12 | −0.2; 14 / 0 / 6 | +0.1; 0 / 11 / 9 |
| Departures 15+ min late, all airports (network) | −9.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | +7.0; 2 / 18 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 5 / 6 / 9 | −0.5; 10 / 5 / 5 | 0; 2 / 7 / 11 |

AeroFlo vs no response, score: median +616 (95% interval −1004 to +1838); mean +802, SD 2017 (95% t-interval −141 to +1745); range −1416 to +5036; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 199.9 [171.9–243.1] | 199.9 [171.9–243.1] | 199.9 [171.9–243.1] | 264.9 [203.8–899.6] |
| Avg departure delay (min; airport; lower) | 0.8 [0.7–0.9] | 0.8 [0.7–0.9] | 0.8 [0.7–0.9] | 0.9 [0.8–1.0] |
| 95th-percentile departure delay (min; airport; lower) | 2.7 [2.0–3.4] | 2.7 [2.0–3.4] | 2.7 [2.0–3.4] | 3.1 [2.2–4.5] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] | 0.1 [0.1–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 1.0 [0.0–1.0] |
| Operations per hour (ops/hr; airport; higher) | 80.4 [77.1–88.5] | 80.4 [77.1–88.5] | 80.4 [77.1–88.5] | 80.2 [77.0–88.6] |
| Flights operated (flights; airport; higher) | 451.5 [444.0–466.8] | 451.5 [444.0–466.8] | 451.5 [444.0–466.8] | 460.0 [450.8–477.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.4 [4.2–7.1] | 4.4 [4.2–7.1] | 4.4 [4.2–7.1] | 3.8 [3.3–6.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] | 0.7 [0.6–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +38; 0 / 8 / 12 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.1; 0 / 7 / 13 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +0.5; 1 / 13 / 6 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 3 / 17 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | +1.0; 0 / 11 / 9 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.1; 2 / 8 / 10 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +7.5; 14 / 6 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.8; 12 / 5 / 3 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 0 / 2 / 18 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +38 (95% interval +30 to +532); mean +639, SD 1327 (95% t-interval +19 to +1259); range −2 to +5519; n = 20.

## Airport profile

Chicago O'Hare (ORD), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 9C/27C, 9L/27R, 9R/27L, 10C/28C, 10L/28R, 10R/28L. Modeled hourly rate 100 (synthetic). Synthetic: flows 27 / 28 flow (west) / 9 / 10 flow (east); runway-loss shares 4L/22R 6%, 4R/22L 6%, 9C/27C 17%, 9L/27R 17%, 9R/27L 17%, 10C/28C 17%, 10L/28R 17%, 10R/28L 6%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus ORD
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport ORD; default model assumptions.
- Outputs: `docs/benchmark/ORD/README.md`, `docs/benchmark/ORD/results.json`, `docs/benchmark/ORD/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
