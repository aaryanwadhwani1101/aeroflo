# AeroFlo benchmark: JFK

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus JFK` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 4617 | −3492 | −1323 | **−2071** (−3130 to −1494) | −48% | 18 / 1 / 1 | Consistently improved in the tested simulations |
| Runway closure | No response<br>_exploratory: Runway configuration change_ | 2350 | −2375 | +47 | **−134** (−512 to +239) | −7% | 11 / 7 / 2 | Mixed results |
| Tower communications loss | Activate backup communications | 5171 | −4772 | −4411 | **−3852** (−4647 to −3024) | −74% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Regional / total comms collapse | Divert long holds + Activate backup communications | 15934 | −9006 | −8647 | **−8682** (−10687 to −7147) | −56% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 5599 | −5364 | −4619 | **−3694** (−4807 to −2737) | −63% | 19 / 0 / 1 | Consistently improved in the tested simulations |
| Power failure cascade | Manual coordination procedures + Divert long holds | 13572 | −5503 | −4932 | **−4041** (−5812 to −2344) | −28% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Surface incident / taxiway blockage | No response<br>_exploratory: Ground stop (focus-airport-bound)_ | 749 | +3171 | +400 | **+1106** (+476 to +1980) | +107% | 0 / 19 / 1 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Mixed results" on the benchmark seeds (11 of 20 seeds improved, 7 got worse).
- Regional / total comms collapse: AeroFlo's choice makes arrivals diverted away (airport) worse on 13 of 20 seeds.
- Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 9 seeds, worse on 4, about equal on 7).
- Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 20 of 20 seeds.
- Power failure cascade: AeroFlo's choice makes arrivals diverted away (airport) worse on 20 of 20 seeds.
- Power failure cascade: AeroFlo's choice makes diversions, all airports (network) worse on 20 of 20 seeds.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 19 got worse).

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

AeroFlo's choice: **Runway configuration change**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4616.7 [3429.9–6857.9] | 14770.4 [13206.6–15688.1] | 2535.5 [1560.3–3374.5] |
| Avg departure delay (min; airport; lower) | 9.8 [7.9–13.8] | 16.3 [15.0–18.1] | 4.3 [2.9–5.4] |
| 95th-percentile departure delay (min; airport; lower) | 26.8 [22.9–31.0] | 72.6 [66.0–82.4] | 13.8 [10.9–16.6] |
| Departures 15+ min late (flights; airport; lower) | 59.5 [40.8–91.3] | 60.5 [54.3–80.3] | 7.0 [3.3–15.0] |
| Avg airborne holding (min; airport; lower) | 9.0 [6.8–13.8] | 6.8 [5.3–7.5] | 4.1 [2.8–5.9] |
| 95th-percentile airborne holding (min; airport; lower) | 30.0 [25.8–33.3] | 23.0 [20.0–24.8] | 18.0 [13.8–19.5] |
| Operations per hour (ops/hr; airport; higher) | 59.4 [57.9–61.5] | 58.3 [56.5–60.2] | 64.7 [61.6–67.0] |
| Flights operated (flights; airport; higher) | 389.0 [378.5–402.0] | 386.5 [375.0–399.5] | 392.0 [385.0–400.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 34.9 [33.4–36.3] | 33.9 [32.9–35.5] | 32.0 [30.5–33.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 8267.0 [7160.8–9258.8] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.7 [1.4–2.1] | 5.1 [4.7–5.6] | 1.0 [0.8–1.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 69.5 [49.0–110.3] | 118.0 [107.0–141.0] | 7.5 [3.3–16.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 5.0 [3.0–6.5] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2071; 18 / 1 / 1 | +9581; 0 / 20 / 0 | −11917; 20 / 0 / 0 |
| Avg departure delay (airport) | −6.0; 20 / 0 / 0 | +6.5; 0 / 19 / 1 | −12.1; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −13.8; 20 / 0 / 0 | +45.4; 0 / 20 / 0 | −57.0; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −45.5; 19 / 0 / 1 | +6.0; 8 / 12 / 0 | −51.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −4.8; 20 / 0 / 0 | −3.3; 18 / 2 / 0 | −2.3; 17 / 3 / 0 |
| 95th-percentile airborne holding (airport) | −12.5; 20 / 0 / 0 | −5.5; 19 / 1 / 0 | −6.0; 20 / 0 / 0 |
| Operations per hour (airport) | +5.0; 19 / 1 / 0 | −1.3; 0 / 16 / 4 | +6.3; 20 / 0 / 0 |
| Flights operated (airport) | +3.5; 12 / 8 / 0 | −3.5; 9 / 11 / 0 | +5.5; 13 / 7 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −3.1; 20 / 0 / 0 | 0; 9 / 4 / 7 | −3.0; 19 / 0 / 1 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +8267.0; 0 / 20 / 0 | −8267.0; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −0.8; 20 / 0 / 0 | +3.4; 0 / 20 / 0 | −3.9; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −61.0; 19 / 0 / 1 | +47.5; 0 / 19 / 1 | −106.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 3 / 0 / 17 | +4.5; 0 / 20 / 0 | −5.0; 20 / 0 / 0 |

AeroFlo vs no response, score: median −2071 (95% interval −3130 to −1494); mean −2214, SD 1394 (95% t-interval −2865 to −1562); range −4677 to +309; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"13R/31L","r2":"None"}`.

AeroFlo's choice: **No response**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Runway configuration change was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Runway configuration change |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2350.0 [1811.0–3575.1] | 2752.0 [1608.3–3684.5] | 2350.0 [1811.0–3575.1] | 2752.0 [1608.3–3684.5] |
| Avg departure delay (min; airport; lower) | 4.6 [4.0–6.2] | 3.1 [2.7–4.4] | 4.6 [4.0–6.2] | 3.1 [2.7–4.4] |
| 95th-percentile departure delay (min; airport; lower) | 16.8 [14.3–19.3] | 13.0 [9.4–15.7] | 16.8 [14.3–19.3] | 13.0 [9.4–15.7] |
| Departures 15+ min late (flights; airport; lower) | 14.5 [8.5–27.3] | 4.0 [1.0–12.5] | 14.5 [8.5–27.3] | 4.0 [1.0–12.5] |
| Avg airborne holding (min; airport; lower) | 4.7 [3.7–7.3] | 3.5 [2.3–5.0] | 4.7 [3.7–7.3] | 3.5 [2.3–5.0] |
| 95th-percentile airborne holding (min; airport; lower) | 20.0 [17.5–22.5] | 16.5 [11.0–18.3] | 20.0 [17.5–22.5] | 16.5 [11.0–18.3] |
| Operations per hour (ops/hr; airport; higher) | 62.9 [60.7–65.3] | 64.2 [62.5–67.0] | 62.9 [60.7–65.3] | 64.2 [62.5–67.0] |
| Flights operated (flights; airport; higher) | 390.0 [381.3–411.0] | 394.5 [380.0–405.0] | 390.0 [381.3–411.0] | 394.5 [380.0–405.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 24.2 [23.7–24.5] | 23.3 [20.3–24.0] | 24.2 [23.7–24.5] | 23.3 [20.3–24.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.1 [0.9–1.4] | 0.9 [0.7–1.1] | 1.1 [0.9–1.4] | 0.9 [0.7–1.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 16.5 [8.5–30.0] | 4.5 [1.0–15.5] | 16.5 [8.5–30.0] | 4.5 [1.0–15.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | −134; 11 / 7 / 2 | −134; 11 / 7 / 2 |
| Avg departure delay (airport) | −1.7; 20 / 0 / 0 | −1.7; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −4.4; 19 / 1 / 0 | −4.4; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −9.5; 17 / 1 / 2 | −9.5; 17 / 1 / 2 |
| Avg airborne holding (airport) | −1.5; 18 / 1 / 1 | −1.5; 18 / 1 / 1 |
| 95th-percentile airborne holding (airport) | −4.5; 20 / 0 / 0 | −4.5; 20 / 0 / 0 |
| Operations per hour (airport) | +1.4; 19 / 1 / 0 | +1.4; 19 / 1 / 0 |
| Flights operated (airport) | +3.0; 11 / 9 / 0 | +3.0; 11 / 9 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 13 / 1 / 6 | −0.6; 13 / 1 / 6 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.2; 15 / 0 / 5 | −0.2; 15 / 0 / 5 |
| Departures 15+ min late, all airports (network) | −10.0; 17 / 1 / 2 | −10.0; 17 / 1 / 2 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 |

Exploratory candidate vs no response, score: median −134 (95% interval −512 to +239); mean −30, SD 1254 (95% t-interval −616 to +556); range −2532 to +2776; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5170.5 [4314.7–7096.7] | 1569.1 [1300.0–2452.3] | 1520.2 [851.0–2555.7] |
| Avg departure delay (min; airport; lower) | 12.3 [10.2–15.1] | 2.9 [2.2–3.4] | 2.4 [1.8–2.8] |
| 95th-percentile departure delay (min; airport; lower) | 29.0 [26.4–32.6] | 9.7 [7.5–13.8] | 7.9 [5.7–9.8] |
| Departures 15+ min late (flights; airport; lower) | 84.0 [66.8–103.3] | 0.0 [0.0–6.5] | 0.0 [0.0–1.0] |
| Avg airborne holding (min; airport; lower) | 10.1 [8.0–13.8] | 1.9 [1.3–4.2] | 1.9 [1.1–3.6] |
| 95th-percentile airborne holding (min; airport; lower) | 27.0 [23.8–30.0] | 7.5 [6.0–12.0] | 7.0 [5.8–11.5] |
| Operations per hour (ops/hr; airport; higher) | 50.3 [49.1–53.2] | 62.0 [59.0–64.6] | 62.2 [59.0–65.5] |
| Flights operated (flights; airport; higher) | 388.0 [377.8–403.8] | 392.5 [385.0–408.0] | 392.5 [381.3–407.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 55.8 [53.6–56.9] | 29.0 [27.9–31.6] | 20.2 [17.8–24.5] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.1 [1.8–2.4] | 0.9 [0.8–1.2] | 0.7 [0.7–1.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 116.5 [90.0–146.0] | 0.0 [0.0–7.5] | 0.0 [0.0–1.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3852; 20 / 0 / 0 | −3874; 20 / 0 / 0 | −116; 10 / 4 / 6 |
| Avg departure delay (airport) | −9.9; 20 / 0 / 0 | −9.4; 20 / 0 / 0 | −0.5; 17 / 0 / 3 |
| 95th-percentile departure delay (airport) | −22.5; 20 / 0 / 0 | −20.0; 20 / 0 / 0 | −2.9; 18 / 0 / 2 |
| Departures 15+ min late (airport) | −77.5; 20 / 0 / 0 | −71.5; 20 / 0 / 0 | 0; 9 / 1 / 10 |
| Avg airborne holding (airport) | −8.6; 20 / 0 / 0 | −8.1; 20 / 0 / 0 | −0.3; 11 / 3 / 6 |
| 95th-percentile airborne holding (airport) | −19.0; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | −0.5; 10 / 6 / 4 |
| Operations per hour (airport) | +12.1; 20 / 0 / 0 | +11.8; 20 / 0 / 0 | +0.2; 12 / 0 / 8 |
| Flights operated (airport) | +5.0; 13 / 7 / 0 | +3.5; 12 / 7 / 1 | +1.5; 11 / 8 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −35.0; 20 / 0 / 0 | −25.0; 20 / 0 / 0 | −7.6; 20 / 0 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.2; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | −0.1; 12 / 0 / 8 |
| Departures 15+ min late, all airports (network) | −116.0; 20 / 0 / 0 | −111.5; 20 / 0 / 0 | 0; 9 / 1 / 10 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −3852 (95% interval −4647 to −3024); mean −3817, SD 1666 (95% t-interval −4596 to −3039); range −7444 to −631; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Divert long holds + Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Divert long holds + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 15934.4 [14789.3–17390.0] | 11925.8 [10250.5–13998.3] | 7170.1 [6700.1–7864.8] |
| Avg departure delay (min; airport; lower) | 37.6 [35.3–40.6] | 29.5 [26.6–32.2] | 14.1 [13.4–15.9] |
| 95th-percentile departure delay (min; airport; lower) | 92.9 [90.8–96.7] | 53.0 [50.8–58.5] | 51.3 [46.4–58.6] |
| Departures 15+ min late (flights; airport; lower) | 127.5 [111.8–154.0] | 138.5 [121.8–143.8] | 60.0 [57.0–64.3] |
| Avg airborne holding (min; airport; lower) | 24.0 [21.3–29.4] | 21.7 [18.8–27.5] | 6.1 [5.3–7.0] |
| 95th-percentile airborne holding (min; airport; lower) | 54.0 [54.0–55.0] | 50.5 [43.0–53.0] | 20.0 [19.0–20.0] |
| Operations per hour (ops/hr; airport; higher) | 27.2 [26.7–29.0] | 43.3 [42.8–45.1] | 43.3 [42.8–44.7] |
| Flights operated (flights; airport; higher) | 352.5 [342.0–360.3] | 385.5 [377.0–394.5] | 355.5 [347.3–368.8] |
| Arrivals diverted away (flights; airport; lower) | 20.5 [15.8–22.3] | 0.0 [0.0–1.3] | 21.0 [18.0–25.0] |
| Peak risk index (0–100; airport; lower) | 64.2 [62.6–65.7] | 42.3 [41.6–44.0] | 42.3 [41.2–44.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.6 [4.2–4.8] | 3.4 [3.2–3.6] | 3.2 [2.9–3.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 232.5 [213.5–255.3] | 188.0 [175.5–197.3] | 93.0 [86.8–103.3] |
| Diversions, all airports (flights; network; lower) | 23.5 [19.5–25.5] | 0.0 [0.0–1.3] | 21.0 [18.0–25.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.5 [7.0–9.0] | 2.0 [1.0–3.3] | 1.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −8682; 20 / 0 / 0 | −3567; 17 / 2 / 1 | −4262; 20 / 0 / 0 |
| Avg departure delay (airport) | −22.7; 20 / 0 / 0 | −8.2; 19 / 1 / 0 | −14.4; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −40.6; 20 / 0 / 0 | −37.7; 20 / 0 / 0 | −1.8; 15 / 1 / 4 |
| Departures 15+ min late (airport) | −60.5; 20 / 0 / 0 | +9.5; 8 / 12 / 0 | −75.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −18.6; 20 / 0 / 0 | −2.7; 11 / 9 / 0 | −15.6; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −35.0; 20 / 0 / 0 | −3.5; 20 / 0 / 0 | −31.0; 20 / 0 / 0 |
| Operations per hour (airport) | +16.1; 20 / 0 / 0 | +16.1; 20 / 0 / 0 | 0; 0 / 1 / 19 |
| Flights operated (airport) | +5.5; 13 / 7 / 0 | +31.5; 19 / 1 / 0 | −27.5; 2 / 18 / 0 |
| Arrivals diverted away (airport) | +2.5; 5 / 13 / 2 | −19.5; 20 / 0 / 0 | +20.0; 0 / 20 / 0 |
| Peak risk index (airport) | −21.6; 20 / 0 / 0 | −21.6; 20 / 0 / 0 | 0; 2 / 2 / 16 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.5; 20 / 0 / 0 | −1.3; 20 / 0 / 0 | −0.2; 19 / 0 / 1 |
| Departures 15+ min late, all airports (network) | −126.5; 20 / 0 / 0 | −37.5; 20 / 0 / 0 | −92.5; 20 / 0 / 0 |
| Diversions, all airports (network) | −2.0; 13 / 6 / 1 | −22.5; 20 / 0 / 0 | +20.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −7.5; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | −1.0; 14 / 2 / 4 |

AeroFlo vs no response, score: median −8682 (95% interval −10687 to −7147); mean −9108, SD 2743 (95% t-interval −10390 to −7826); range −15239 to −5063; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5598.7 [4898.5–7133.8] | 2843.7 [1600.9–3746.0] | 2214.4 [1560.7–3440.3] |
| Avg departure delay (min; airport; lower) | 13.8 [12.2–17.4] | 4.7 [3.5–6.3] | 3.7 [3.2–5.6] |
| 95th-percentile departure delay (min; airport; lower) | 36.0 [32.3–40.8] | 15.0 [12.2–20.2] | 13.1 [11.2–18.7] |
| Departures 15+ min late (flights; airport; lower) | 88.5 [77.8–105.8] | 10.0 [2.8–32.8] | 3.5 [0.0–21.3] |
| Avg airborne holding (min; airport; lower) | 10.9 [8.1–13.1] | 3.0 [2.3–5.0] | 2.9 [2.0–4.5] |
| 95th-percentile airborne holding (min; airport; lower) | 29.5 [24.8–33.3] | 13.0 [9.8–17.3] | 13.0 [9.0–17.0] |
| Operations per hour (ops/hr; airport; higher) | 50.4 [49.5–52.7] | 60.7 [58.6–63.3] | 61.5 [59.0–63.6] |
| Flights operated (flights; airport; higher) | 386.0 [374.3–403.3] | 388.0 [371.5–398.5] | 392.0 [383.5–404.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 31.1 [30.0–32.8] | 23.3 [20.1–27.0] | 22.9 [20.2–25.3] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.6 [2.3–2.9] | 1.4 [1.1–1.9] | 1.2 [0.9–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 127.0 [108.3–150.8] | 10.5 [2.8–42.0] | 3.5 [0.0–24.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3694; 19 / 0 / 1 | −3045; 19 / 1 / 0 | −147; 9 / 4 / 7 |
| Avg departure delay (airport) | −9.8; 20 / 0 / 0 | −9.6; 20 / 0 / 0 | −0.7; 14 / 3 / 3 |
| 95th-percentile departure delay (airport) | −21.9; 20 / 0 / 0 | −20.9; 20 / 0 / 0 | −1.9; 17 / 2 / 1 |
| Departures 15+ min late (airport) | −78.0; 20 / 0 / 0 | −73.0; 20 / 0 / 0 | −4.0; 16 / 1 / 3 |
| Avg airborne holding (airport) | −7.0; 20 / 0 / 0 | −7.3; 20 / 0 / 0 | −0.3; 14 / 4 / 2 |
| 95th-percentile airborne holding (airport) | −18.0; 20 / 0 / 0 | −17.5; 20 / 0 / 0 | −1.0; 12 / 6 / 2 |
| Operations per hour (airport) | +10.9; 20 / 0 / 0 | +10.7; 20 / 0 / 0 | +0.5; 15 / 2 / 3 |
| Flights operated (airport) | 0; 10 / 10 / 0 | +2.0; 10 / 10 / 0 | 0; 10 / 10 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −7.2; 20 / 0 / 0 | −6.7; 20 / 0 / 0 | 0; 6 / 7 / 7 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.3; 20 / 0 / 0 | −1.2; 20 / 0 / 0 | −0.2; 14 / 0 / 6 |
| Departures 15+ min late, all airports (network) | −107.0; 20 / 0 / 0 | −103.0; 20 / 0 / 0 | −4.0; 16 / 1 / 3 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −3694 (95% interval −4807 to −2737); mean −3759, SD 1796 (95% t-interval −4599 to −2920); range −6652 to −34; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Manual coordination procedures + Divert long holds**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 13572.3 [11990.6–15364.7] | 12282.2 [11879.0–12942.8] | 9631.2 [8384.4–10239.6] |
| Avg departure delay (min; airport; lower) | 30.5 [27.6–31.7] | 27.5 [26.0–28.4] | 11.6 [10.6–13.2] |
| 95th-percentile departure delay (min; airport; lower) | 59.8 [54.5–61.3] | 52.0 [50.4–54.2] | 55.3 [49.6–57.1] |
| Departures 15+ min late (flights; airport; lower) | 125.5 [113.0–144.0] | 131.0 [114.0–137.3] | 42.0 [37.5–45.0] |
| Avg airborne holding (min; airport; lower) | 24.0 [21.9–28.0] | 22.6 [21.3–24.6] | 4.9 [4.3–5.9] |
| 95th-percentile airborne holding (min; airport; lower) | 54.0 [53.0–54.0] | 51.0 [50.0–52.3] | 19.0 [19.0–19.3] |
| Operations per hour (ops/hr; airport; higher) | 40.1 [39.7–42.0] | 43.9 [43.1–45.8] | 42.3 [41.6–44.1] |
| Flights operated (flights; airport; higher) | 377.0 [363.8–387.5] | 392.0 [380.8–398.3] | 348.0 [342.8–359.3] |
| Arrivals diverted away (flights; airport; lower) | 6.5 [4.0–9.0] | 0.0 [0.0–1.5] | 25.0 [22.0–27.0] |
| Peak risk index (0–100; airport; lower) | 60.9 [59.2–61.5] | 45.6 [44.9–46.3] | 55.0 [53.8–56.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.3 [2.1–2.5] | 2.1 [2.0–2.3] | 2.1 [1.9–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 160.0 [151.0–178.3] | 168.0 [154.5–178.3] | 62.0 [57.0–64.0] |
| Diversions, all airports (flights; network; lower) | 6.5 [4.0–9.0] | 0.0 [0.0–1.5] | 25.0 [22.0–27.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.0 [1.0–4.0] | 2.0 [1.0–3.0] | 1.0 [0.0–2.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −4041; 20 / 0 / 0 | −1085; 14 / 3 / 3 | −2753; 17 / 1 / 2 |
| Avg departure delay (airport) | −17.8; 20 / 0 / 0 | −2.3; 17 / 2 / 1 | −15.8; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −4.4; 20 / 0 / 0 | −6.5; 20 / 0 / 0 | +2.2; 6 / 14 / 0 |
| Departures 15+ min late (airport) | −85.0; 20 / 0 / 0 | +6.5; 9 / 11 / 0 | −91.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −19.6; 20 / 0 / 0 | −1.8; 16 / 4 / 0 | −17.8; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −35.0; 20 / 0 / 0 | −2.0; 17 / 0 / 3 | −32.0; 20 / 0 / 0 |
| Operations per hour (airport) | +2.1; 20 / 0 / 0 | +3.6; 20 / 0 / 0 | −1.5; 0 / 20 / 0 |
| Flights operated (airport) | −25.5; 0 / 20 / 0 | +12.0; 17 / 2 / 1 | −38.0; 0 / 20 / 0 |
| Arrivals diverted away (airport) | +18.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +23.0; 0 / 20 / 0 |
| Peak risk index (airport) | −5.9; 20 / 0 / 0 | −15.1; 20 / 0 / 0 | +9.3; 0 / 20 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.2; 19 / 0 / 1 | −0.1; 15 / 0 / 5 | 0; 2 / 0 / 18 |
| Departures 15+ min late, all airports (network) | −99.0; 20 / 0 / 0 | +9.0; 9 / 11 / 0 | −110.0; 20 / 0 / 0 |
| Diversions, all airports (network) | +18.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +23.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −2.0; 17 / 2 / 1 | 0; 9 / 2 / 9 | −1.0; 13 / 3 / 4 |

AeroFlo vs no response, score: median −4041 (95% interval −5812 to −2344); mean −4320, SD 2389 (95% t-interval −5437 to −3204); range −9561 to −905; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway B (north loop)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Ground stop (focus-airport-bound) was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Ground stop (focus-airport-bound) |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 748.7 [626.2–990.3] | 748.7 [626.2–990.3] | 748.7 [626.2–990.3] | 2441.1 [1099.9–2942.5] |
| Avg departure delay (min; airport; lower) | 2.6 [2.1–3.4] | 2.6 [2.1–3.4] | 2.6 [2.1–3.4] | 3.8 [3.5–4.5] |
| 95th-percentile departure delay (min; airport; lower) | 10.5 [8.0–13.6] | 10.5 [8.0–13.6] | 10.5 [8.0–13.6] | 17.3 [14.6–20.3] |
| Departures 15+ min late (flights; airport; lower) | 1.0 [0.0–7.0] | 1.0 [0.0–7.0] | 1.0 [0.0–7.0] | 12.0 [9.0–15.5] |
| Avg airborne holding (min; airport; lower) | 0.9 [0.5–1.6] | 0.9 [0.5–1.6] | 0.9 [0.5–1.6] | 1.0 [0.6–1.1] |
| 95th-percentile airborne holding (min; airport; lower) | 4.5 [3.0–6.5] | 4.5 [3.0–6.5] | 4.5 [3.0–6.5] | 5.0 [3.8–6.0] |
| Operations per hour (ops/hr; airport; higher) | 60.5 [58.8–64.9] | 60.5 [58.8–64.9] | 60.5 [58.8–64.9] | 60.0 [58.7–64.1] |
| Flights operated (flights; airport; higher) | 389.0 [377.0–405.3] | 389.0 [377.0–405.3] | 389.0 [377.0–405.3] | 387.0 [371.5–402.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 11.9 [8.8–14.8] | 11.9 [8.8–14.8] | 11.9 [8.8–14.8] | 12.2 [9.0–14.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.1 [1.0–1.3] | 1.1 [1.0–1.3] | 1.1 [1.0–1.3] | 2.1 [1.8–2.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.0 [0.0–8.0] | 1.0 [0.0–8.0] | 1.0 [0.0–8.0] | 27.0 [22.8–35.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +1106; 0 / 19 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +1.7; 1 / 19 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +6.2; 1 / 19 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | +10.0; 1 / 19 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 8 / 9 / 3 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 7 / 9 / 4 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.4; 1 / 14 / 5 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +1.5; 10 / 10 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | +0.3; 7 / 10 / 3 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +1.1; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +24.5; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 7 / 13 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +1106 (95% interval +476 to +1980); mean +1538, SD 1602 (95% t-interval +789 to +2286); range −56 to +7019; n = 20.

## Airport profile

John F. Kennedy Intl (JFK), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 13L/31R, 13R/31L. Modeled hourly rate 44 (synthetic). Synthetic: flows 22 / 31 flow / 4 / 13 flow; runway-loss shares 4L/22R 30%, 4R/22L 20%, 13L/31R 20%, 13R/31L 32%; metro neighbours LGA, EWR.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus JFK
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport JFK; default model assumptions.
- Outputs: `docs/benchmark/JFK/README.md`, `docs/benchmark/JFK/results.json`, `docs/benchmark/JFK/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
