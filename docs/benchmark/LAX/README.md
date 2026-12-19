# AeroFlo benchmark: LAX

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus LAX` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 527 | −256 | −273 | **−87** (−280 to +297) | not shown (small baseline) | 11 / 7 / 2 | Mixed results |
| Runway closure | No response<br>_exploratory: Runway configuration change_ | 170 | +7 | 0 | **0** (0 to 0) | not shown (small baseline) | 0 / 3 / 17 | No meaningful improvement over no response |
| Tower communications loss | Activate backup communications | 1190 | +221 | −1190 | **−263** (−974 to +1890) | −22% | 12 / 8 / 0 | Mixed results |
| Regional / total comms collapse | Activate backup communications | 12060 | −8056 | −7851 | **−8355** (−8785 to −7806) | −69% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 1495 | −1642 | −1439 | **−893** (−1366 to +767) | −69% | 12 / 8 / 0 | Mixed results |
| Power failure cascade | No response<br>_exploratory: Manual coordination procedures + Ground stop (focus-airport-bound)_ | 8518 | −1649 | −4 | **−204** (−1163 to +1056) | −2% | 9 / 8 / 3 | Mixed results |
| Surface incident / taxiway blockage | No response<br>_exploratory: Ground stop (focus-airport-bound)_ | 186 | +2463 | +273 | **+483** (+227 to +1054) | not shown (small baseline) | 0 / 20 / 0 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (11 of 20 seeds improved, 7 got worse).
- Severe weather: the median no-response score is only 527 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 3 got worse).
- Runway closure: the median no-response score is only 170 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (12 of 20 seeds improved, 8 got worse).
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Tower communications loss: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (12 of 20 seeds improved, 8 got worse).
- Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 3 seeds, worse on 5, about equal on 12).
- Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- Power failure cascade: AeroFlo chose no response. Its closest candidate (Manual coordination procedures + Ground stop (focus-airport-bound)) came out as "Mixed results" on the benchmark seeds (9 of 20 seeds improved, 8 got worse).
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 20 got worse).
- Surface incident / taxiway blockage: the median no-response score is only 186 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.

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
| Disruption score (weighted min; airport; lower) | 526.7 [304.2–916.1] | 9176.6 [8452.3–10325.1] | 346.7 [205.7–1174.6] |
| Avg departure delay (min; airport; lower) | 1.1 [0.8–1.5] | 5.1 [4.7–6.0] | 0.7 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 4.5 [2.6–6.8] | 40.1 [24.2–51.5] | 1.8 [1.6–2.0] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 14.0 [12.8–17.3] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.9 [0.4–1.8] | 0.7 [0.4–1.6] | 0.3 [0.1–0.5] |
| 95th-percentile airborne holding (min; airport; lower) | 6.0 [3.0–9.3] | 4.0 [2.8–8.3] | 2.0 [1.0–3.0] |
| Operations per hour (ops/hr; airport; higher) | 75.5 [73.8–76.9] | 73.1 [71.3–74.4] | 75.7 [73.1–77.2] |
| Flights operated (flights; airport; higher) | 432.5 [417.5–443.5] | 411.5 [398.5–427.5] | 434.5 [424.0–448.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 25.6 [19.9–31.0] | 22.6 [20.0–28.7] | 18.2 [17.4–20.3] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 5817.5 [5343.5–6262.5] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.7 [0.6–0.8] | 4.1 [3.7–4.4] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 60.0 [50.8–62.8] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 5.0 [4.0–5.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −87; 11 / 7 / 2 | +8890; 0 / 20 / 0 | −8825; 20 / 0 / 0 |
| Avg departure delay (airport) | −0.5; 18 / 0 / 2 | +3.8; 0 / 20 / 0 | −4.4; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −2.7; 19 / 1 / 0 | +36.4; 0 / 20 / 0 | −38.1; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0; 1 / 0 / 19 | +14.0; 0 / 20 / 0 | −14.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −0.6; 19 / 0 / 1 | −0.1; 10 / 0 / 10 | −0.4; 17 / 0 / 3 |
| 95th-percentile airborne holding (airport) | −4.0; 19 / 0 / 1 | −0.5; 10 / 1 / 9 | −1.5; 19 / 0 / 1 |
| Operations per hour (airport) | +0.1; 11 / 7 / 2 | −2.5; 0 / 20 / 0 | +2.6; 20 / 0 / 0 |
| Flights operated (airport) | +1.5; 11 / 9 / 0 | −19.0; 3 / 17 / 0 | +24.0; 17 / 3 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −7.7; 18 / 0 / 2 | −0.3; 10 / 1 / 9 | −2.4; 17 / 0 / 3 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +5817.5; 0 / 20 / 0 | −5817.5; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −0.1; 10 / 0 / 10 | +3.3; 0 / 20 / 0 | −3.5; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0; 1 / 0 / 19 | +59.5; 0 / 20 / 0 | −60.0; 20 / 0 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | +5.0; 0 / 20 / 0 | −5.0; 20 / 0 / 0 |

AeroFlo vs no response, score: median −87 (95% interval −280 to +297); mean +72, SD 707 (95% t-interval −258 to +402); range −1111 to +1796; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"6L/24R","r2":"None"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Runway configuration change was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Runway configuration change |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 170.3 [158.1–189.2] | 170.3 [158.1–196.8] | 170.3 [158.1–189.2] | 170.3 [158.1–196.8] |
| Avg departure delay (min; airport; lower) | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 1.4 [1.1–1.6] | 1.4 [1.1–1.6] | 1.4 [1.1–1.6] | 1.4 [1.1–1.6] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.1–0.2] | 0.1 [0.1–0.2] | 0.1 [0.1–0.2] | 0.1 [0.1–0.2] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [1.0–2.0] | 1.0 [1.0–1.3] | 1.0 [1.0–2.0] | 1.0 [1.0–1.3] |
| Operations per hour (ops/hr; airport; higher) | 73.8 [72.1–75.1] | 73.8 [72.1–75.1] | 73.8 [72.1–75.1] | 73.8 [72.1–75.1] |
| Flights operated (flights; airport; higher) | 430.5 [419.8–448.0] | 430.5 [418.3–445.8] | 430.5 [419.8–448.0] | 430.5 [418.3–445.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 6.6 [6.0–8.8] | 6.6 [6.0–8.8] | 6.6 [6.0–8.8] | 6.6 [6.0–8.8] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | 0; 0 / 3 / 17 | 0; 0 / 3 / 17 |
| Avg departure delay (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 3 / 0 / 17 | 0; 3 / 0 / 17 |
| Operations per hour (airport) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 |
| Flights operated (airport) | 0; 3 / 3 / 14 | 0; 3 / 3 / 14 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median 0 (95% interval 0 to 0); mean +74, SD 225 (95% t-interval −31 to +179); range −22 to +955; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1190.5 [820.9–1734.7] | 1176.2 [190.4–2852.4] | 1176.2 [190.4–2852.4] |
| Avg departure delay (min; airport; lower) | 2.1 [1.4–2.8] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 10.3 [6.6–12.4] | 1.6 [1.4–1.8] | 1.6 [1.4–1.8] |
| Departures 15+ min late (flights; airport; lower) | 1.0 [0.0–4.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 2.4 [1.8–3.5] | 0.2 [0.1–0.3] | 0.2 [0.1–0.3] |
| 95th-percentile airborne holding (min; airport; lower) | 14.0 [9.5–15.5] | 1.0 [0.8–2.0] | 1.0 [0.8–2.0] |
| Operations per hour (ops/hr; airport; higher) | 66.2 [63.2–68.3] | 70.4 [67.5–72.8] | 70.4 [67.5–72.8] |
| Flights operated (flights; airport; higher) | 431.5 [422.8–449.3] | 429.5 [411.3–445.0] | 429.5 [411.3–445.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 49.3 [47.0–49.9] | 28.2 [26.0–31.2] | 28.2 [26.0–31.2] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.8 [0.6–0.9] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.0 [0.0–4.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −263; 12 / 8 / 0 | −263; 12 / 8 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −1.5; 20 / 0 / 0 | −1.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −8.7; 20 / 0 / 0 | −8.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −1.0; 12 / 0 / 8 | −1.0; 12 / 0 / 8 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.1; 20 / 0 / 0 | −2.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −12.5; 20 / 0 / 0 | −12.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +3.5; 20 / 0 / 0 | +3.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −7.5; 7 / 12 / 1 | −7.5; 7 / 12 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −19.9; 20 / 0 / 0 | −19.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.3; 15 / 0 / 5 | −0.3; 15 / 0 / 5 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −1.0; 12 / 0 / 8 | −1.0; 12 / 0 / 8 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −263 (95% interval −974 to +1890); mean +336, SD 1622 (95% t-interval −422 to +1094); range −1810 to +3324; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 12059.7 [11046.1–12577.6] | 4322.0 [3466.9–4891.0] | 3507.4 [3063.6–4236.4] |
| Avg departure delay (min; airport; lower) | 23.8 [22.3–25.5] | 8.5 [6.9–9.7] | 6.8 [5.0–8.5] |
| 95th-percentile departure delay (min; airport; lower) | 69.4 [63.1–72.1] | 26.8 [22.2–28.3] | 22.6 [20.3–25.3] |
| Departures 15+ min late (flights; airport; lower) | 99.0 [90.8–104.0] | 60.0 [39.5–75.0] | 46.0 [27.5–64.0] |
| Avg airborne holding (min; airport; lower) | 16.7 [15.4–18.6] | 7.6 [6.2–8.3] | 6.4 [5.1–7.0] |
| 95th-percentile airborne holding (min; airport; lower) | 54.0 [52.8–54.3] | 26.5 [23.8–31.0] | 24.0 [21.8–27.3] |
| Operations per hour (ops/hr; airport; higher) | 35.5 [34.1–36.7] | 63.7 [61.8–64.6] | 65.1 [63.0–66.5] |
| Flights operated (flights; airport; higher) | 402.0 [387.8–417.5] | 436.0 [425.5–440.5] | 432.0 [415.0–447.0] |
| Arrivals diverted away (flights; airport; lower) | 17.0 [12.0–19.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 62.0 [60.6–64.5] | 39.5 [37.7–40.6] | 38.4 [37.3–40.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 3.3 [3.1–3.5] | 2.0 [1.6–2.5] | 1.7 [1.3–2.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 123.0 [114.3–133.0] | 66.5 [47.3–93.3] | 52.5 [31.8–72.3] |
| Diversions, all airports (flights; network; lower) | 17.0 [12.0–19.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.0 [0.0–2.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −8355; 20 / 0 / 0 | −7755; 20 / 0 / 0 | −852; 16 / 1 / 3 |
| Avg departure delay (airport) | −17.5; 20 / 0 / 0 | −15.8; 20 / 0 / 0 | −1.8; 16 / 0 / 4 |
| 95th-percentile departure delay (airport) | −45.3; 20 / 0 / 0 | −41.1; 20 / 0 / 0 | −2.8; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −48.5; 20 / 0 / 0 | −41.0; 18 / 1 / 1 | −12.0; 16 / 4 / 0 |
| Avg airborne holding (airport) | −11.6; 20 / 0 / 0 | −10.2; 20 / 0 / 0 | −1.3; 18 / 1 / 1 |
| 95th-percentile airborne holding (airport) | −29.5; 20 / 0 / 0 | −26.5; 20 / 0 / 0 | −3.0; 18 / 1 / 1 |
| Operations per hour (airport) | +29.3; 20 / 0 / 0 | +28.1; 20 / 0 / 0 | +1.8; 19 / 0 / 1 |
| Flights operated (airport) | +30.0; 18 / 2 / 0 | +34.5; 19 / 1 / 0 | 0; 10 / 10 / 0 |
| Arrivals diverted away (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −23.4; 20 / 0 / 0 | −23.3; 20 / 0 / 0 | −0.6; 11 / 6 / 3 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.6; 20 / 0 / 0 | −1.3; 20 / 0 / 0 | −0.2; 13 / 0 / 7 |
| Departures 15+ min late, all airports (network) | −66.5; 20 / 0 / 0 | −64.0; 18 / 2 / 0 | −14.5; 16 / 3 / 1 |
| Diversions, all airports (network) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 13 / 0 / 7 | −1.0; 13 / 0 / 7 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −8355 (95% interval −8785 to −7806); mean −8297, SD 952 (95% t-interval −8742 to −7852); range −9932 to −5713; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1495.1 [1073.6–1971.2] | 674.6 [263.2–1701.0] | 565.5 [261.6–2848.7] |
| Avg departure delay (min; airport; lower) | 3.0 [1.9–3.6] | 0.7 [0.6–0.8] | 0.7 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 11.8 [9.8–14.7] | 1.8 [1.6–2.1] | 1.8 [1.6–1.9] |
| Departures 15+ min late (flights; airport; lower) | 3.5 [1.0–10.5] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 2.8 [2.0–3.8] | 0.2 [0.1–0.5] | 0.2 [0.1–0.4] |
| 95th-percentile airborne holding (min; airport; lower) | 15.0 [11.0–18.3] | 1.5 [1.0–3.3] | 1.5 [1.0–3.0] |
| Operations per hour (ops/hr; airport; higher) | 68.3 [66.6–70.8] | 72.2 [70.8–74.9] | 72.3 [70.7–74.5] |
| Flights operated (flights; airport; higher) | 431.5 [423.8–457.5] | 435.0 [424.0–440.3] | 428.5 [422.5–440.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 24.8 [23.3–26.4] | 9.7 [6.4–13.2] | 8.0 [6.4–13.2] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.1 [0.8–1.3] | 0.6 [0.5–0.6] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 4.0 [1.0–10.8] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −893; 12 / 8 / 0 | −813; 12 / 7 / 1 | 0; 3 / 5 / 12 |
| Avg departure delay (airport) | −2.2; 20 / 0 / 0 | −2.2; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −10.6; 20 / 0 / 0 | −10.8; 20 / 0 / 0 | 0; 6 / 3 / 11 |
| Departures 15+ min late (airport) | −3.5; 17 / 0 / 3 | −3.5; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.5; 20 / 0 / 0 | −2.5; 20 / 0 / 0 | 0; 4 / 0 / 16 |
| 95th-percentile airborne holding (airport) | −13.0; 20 / 0 / 0 | −13.0; 20 / 0 / 0 | 0; 3 / 0 / 17 |
| Operations per hour (airport) | +3.8; 19 / 1 / 0 | +4.0; 20 / 0 / 0 | 0; 3 / 8 / 9 |
| Flights operated (airport) | −1.5; 9 / 11 / 0 | −4.0; 7 / 12 / 1 | 0; 5 / 8 / 7 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.4; 19 / 0 / 1 | −14.6; 19 / 0 / 1 | 0; 4 / 0 / 16 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.5; 20 / 0 / 0 | −0.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −4.0; 17 / 0 / 3 | −4.0; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −893 (95% interval −1366 to +767); mean −129, SD 1886 (95% t-interval −1011 to +752); range −2356 to +3899; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **No response**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Manual coordination procedures + Ground stop (focus-airport-bound) was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: No response | Exploratory: Manual coordination procedures + Ground stop (focus-airport-bound) |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 8518.2 [7349.5–9229.7] | 7096.0 [6472.3–7877.4] | 8518.2 [7349.5–9229.7] | 8952.6 [6986.6–9630.4] |
| Avg departure delay (min; airport; lower) | 17.3 [15.6–18.7] | 14.4 [12.9–15.7] | 17.3 [15.6–18.7] | 15.8 [14.2–18.6] |
| 95th-percentile departure delay (min; airport; lower) | 48.2 [44.3–49.7] | 40.6 [39.7–44.6] | 48.2 [44.3–49.7] | 42.7 [41.6–46.6] |
| Departures 15+ min late (flights; airport; lower) | 93.5 [87.0–102.3] | 85.0 [78.3–93.5] | 93.5 [87.0–102.3] | 97.5 [82.0–102.3] |
| Avg airborne holding (min; airport; lower) | 13.9 [12.3–15.3] | 10.6 [9.2–11.2] | 13.9 [12.3–15.3] | 11.5 [9.3–12.7] |
| 95th-percentile airborne holding (min; airport; lower) | 49.5 [45.0–51.0] | 39.0 [35.8–41.3] | 49.5 [45.0–51.0] | 43.0 [39.8–45.0] |
| Operations per hour (ops/hr; airport; higher) | 50.2 [47.3–51.5] | 54.0 [52.0–56.8] | 50.2 [47.3–51.5] | 52.8 [50.4–55.0] |
| Flights operated (flights; airport; higher) | 434.0 [427.8–444.8] | 428.0 [419.5–437.3] | 434.0 [427.8–444.8] | 427.5 [417.3–437.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 61.2 [59.3–62.6] | 47.3 [46.2–48.6] | 61.2 [59.3–62.6] | 55.7 [54.7–57.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.2 [2.0–2.5] | 2.2 [2.1–2.4] | 2.2 [2.0–2.5] | 3.1 [2.9–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 119.5 [112.5–129.0] | 108.0 [100.5–118.0] | 119.5 [112.5–129.0] | 131.0 [116.8–144.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.3] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | −204; 9 / 8 / 3 | −1252; 17 / 3 / 0 |
| Avg departure delay (airport) | −1.5; 16 / 2 / 2 | −3.1; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −2.6; 20 / 0 / 0 | −4.7; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −0.5; 10 / 9 / 1 | −8.5; 19 / 1 / 0 |
| Avg airborne holding (airport) | −2.6; 19 / 1 / 0 | −3.8; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −6.0; 20 / 0 / 0 | −8.0; 20 / 0 / 0 |
| Operations per hour (airport) | +3.2; 20 / 0 / 0 | +4.4; 20 / 0 / 0 |
| Flights operated (airport) | −6.0; 7 / 13 / 0 | −6.0; 6 / 14 / 0 |
| Arrivals diverted away (airport) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 |
| Peak risk index (airport) | −5.2; 20 / 0 / 0 | −14.1; 20 / 0 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +0.8; 0 / 20 / 0 | 0; 2 / 4 / 14 |
| Departures 15+ min late, all airports (network) | +9.5; 2 / 18 / 0 | −12.0; 18 / 2 / 0 |
| Diversions, all airports (network) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 |
| Other airports with peak delay over 15 min (network) | 0; 6 / 4 / 10 | 0; 5 / 2 / 13 |

Exploratory candidate vs no response, score: median −204 (95% interval −1163 to +1056); mean +11, SD 1472 (95% t-interval −677 to +699); range −2230 to +3284; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Ground stop (focus-airport-bound) was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Ground stop (focus-airport-bound) |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 186.0 [171.4–210.4] | 186.0 [171.4–210.4] | 186.0 [171.4–210.4] | 630.8 [420.1–1288.6] |
| Avg departure delay (min; airport; lower) | 0.7 [0.7–0.8] | 0.7 [0.7–0.8] | 0.7 [0.7–0.8] | 1.6 [1.4–1.7] |
| 95th-percentile departure delay (min; airport; lower) | 2.1 [1.9–2.8] | 2.1 [1.9–2.8] | 2.1 [1.9–2.8] | 5.6 [4.6–7.4] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 6.0 [4.0–7.0] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [1.0–1.0] | 1.0 [1.0–1.0] | 1.0 [1.0–1.0] | 1.0 [0.8–1.0] |
| Operations per hour (ops/hr; airport; higher) | 64.2 [61.7–68.7] | 64.2 [61.7–68.7] | 64.2 [61.7–68.7] | 64.1 [61.3–68.5] |
| Flights operated (flights; airport; higher) | 433.0 [421.5–443.0] | 433.0 [421.5–443.0] | 433.0 [421.5–443.0] | 430.0 [415.5–451.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 6.6 [4.4–6.6] | 6.6 [4.4–6.6] | 6.6 [4.4–6.6] | 6.6 [6.5–7.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.6 [0.5–0.6] | 0.6 [0.5–0.6] | 0.6 [0.5–0.6] | 1.6 [1.4–1.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 19.0 [15.8–24.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +483; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.8; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +2.9; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | +6.0; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 1 / 19 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 2 / 1 / 17 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.3; 1 / 16 / 3 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +0.5; 10 / 10 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 5 / 8 / 7 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +1.0; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +19.0; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 6 / 14 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +483 (95% interval +227 to +1054); mean +934, SD 1082 (95% t-interval +428 to +1439); range +91 to +4321; n = 20.

## Airport profile

Los Angeles Intl (LAX), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 6L/24R, 6R/24L, 7L/25R, 7R/25L. Modeled hourly rate 80 (synthetic). Synthetic: flows 24 / 25 flow (west) / 6 / 7 flow (east); runway-loss shares 6L/24R 25%, 6R/24L 25%, 7L/25R 25%, 7R/25L 25%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus LAX
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport LAX; default model assumptions.
- Outputs: `docs/benchmark/LAX/README.md`, `docs/benchmark/LAX/results.json`, `docs/benchmark/LAX/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
