# AeroFlo benchmark: DFW

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus DFW` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | No response<br>_exploratory: Runway configuration change_ | 171 | +1667 | −3 | **−7** (−19 to +488) | not shown (small baseline) | 2 / 8 / 10 | No meaningful improvement over no response |
| Runway closure | No response<br>_exploratory: Increase spacing_ | 146 | +484 | +5 | **+12** (+3 to +477) | not shown (small baseline) | 0 / 7 / 13 | No meaningful improvement over no response |
| Tower communications loss | Activate backup communications | 522 | +237 | −246 | **−260** (−411 to +748) | not shown (small baseline) | 13 / 7 / 0 | Mixed results |
| Regional / total comms collapse | Activate backup communications | 9558 | −5399 | −5888 | **−6082** (−6319 to −5390) | −65% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 676 | +1556 | −443 | **−324** (−523 to +1568) | −60% | 14 / 6 / 0 | Mixed results |
| Power failure cascade | Manual coordination procedures + Activate backup communications | 4217 | +148 | −752 | **−725** (−1167 to −546) | −21% | 17 / 3 / 0 | Mixed results |
| Surface incident / taxiway blockage | No response<br>_exploratory: Increase spacing_ | 207 | +2043 | +150 | **+44** (+16 to +966) | not shown (small baseline) | 0 / 9 / 11 | No meaningful improvement over no response |

## Weak, mixed or surprising results

- Severe weather: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "No meaningful improvement over no response" on the benchmark seeds (2 of 20 seeds improved, 8 got worse).
- Severe weather: the median no-response score is only 171 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 7 got worse).
- Runway closure: the median no-response score is only 146 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 7 got worse).
- Tower communications loss: the median no-response score is only 522 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (14 of 20 seeds improved, 6 got worse).
- Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Power failure cascade: AeroFlo chose Manual coordination procedures + Activate backup communications, but the benchmark verdict is "Mixed results" (17 of 20 seeds improved, 3 got worse).
- Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 9 got worse).
- Surface incident / taxiway blockage: the median no-response score is only 207 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.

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
| Disruption score (weighted min; airport; lower) | 170.5 [148.5–196.4] | 8350.0 [7105.9–9310.7] | 170.5 [148.5–196.4] | 199.2 [146.8–731.2] |
| Avg departure delay (min; airport; lower) | 0.6 [0.6–0.7] | 9.9 [8.9–11.5] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| 95th-percentile departure delay (min; airport; lower) | 1.6 [1.4–1.8] | 66.3 [60.6–70.0] | 1.6 [1.4–1.8] | 1.3 [1.0–1.6] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 41.0 [37.0–47.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.0–0.1] | 0.1 [0.1–0.1] | 0.1 [0.0–0.1] | 0.0 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [0.0–1.0] | 1.0 [1.0–1.0] | 1.0 [0.0–1.0] | 0.0 [0.0–0.0] |
| Operations per hour (ops/hr; airport; higher) | 78.7 [76.8–83.3] | 75.6 [72.9–79.8] | 78.7 [76.8–83.3] | 78.6 [76.7–83.6] |
| Flights operated (flights; airport; higher) | 454.0 [437.3–464.3] | 449.5 [437.8–461.3] | 454.0 [437.3–464.3] | 454.0 [439.0–467.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 13.5 [11.8–16.0] | 13.0 [11.5–15.7] | 13.5 [11.8–16.0] | 11.3 [10.2–13.5] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 5002.5 [4482.0–5661.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.5 [0.5–0.6] | 4.2 [3.9–4.6] | 0.5 [0.5–0.6] | 0.5 [0.5–0.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 91.5 [84.0–105.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 5.0 [2.8–5.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | −7; 2 / 8 / 10 | +8194; 0 / 20 / 0 |
| Avg departure delay (airport) | 0; 2 / 0 / 18 | +9.2; 0 / 20 / 0 |
| 95th-percentile departure delay (airport) | −0.3; 16 / 1 / 3 | +65.0; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | +41.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | 0; 2 / 0 / 18 | 0; 0 / 1 / 19 |
| 95th-percentile airborne holding (airport) | −1.0; 13 / 0 / 7 | 0; 1 / 4 / 15 |
| Operations per hour (airport) | +0.1; 10 / 7 / 3 | −3.4; 0 / 20 / 0 |
| Flights operated (airport) | +2.0; 11 / 8 / 1 | +0.5; 10 / 9 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −2.2; 19 / 1 / 0 | 0; 3 / 0 / 17 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +5002.5; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0; 0 / 0 / 20 | +3.7; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | +91.5; 0 / 20 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | +5.0; 0 / 19 / 1 |

Exploratory candidate vs no response, score: median −7 (95% interval −19 to +488); mean +597, SD 1371 (95% t-interval −44 to +1238); range −117 to +5967; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"17C/35C","r2":"None"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 145.7 [137.3–156.2] | 150.5 [138.2–173.7] | 145.7 [137.3–156.2] | 187.4 [148.3–643.8] |
| Avg departure delay (min; airport; lower) | 0.6 [0.6–0.6] | 0.6 [0.6–0.6] | 0.6 [0.6–0.6] | 0.6 [0.6–0.6] |
| 95th-percentile departure delay (min; airport; lower) | 1.3 [1.0–1.6] | 1.2 [1.0–1.6] | 1.3 [1.0–1.6] | 1.2 [1.1–1.7] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Operations per hour (ops/hr; airport; higher) | 81.5 [79.6–86.5] | 81.5 [79.6–86.5] | 81.5 [79.6–86.5] | 81.5 [79.8–86.6] |
| Flights operated (flights; airport; higher) | 448.5 [440.0–461.0] | 451.0 [439.8–461.0] | 448.5 [440.0–461.0] | 451.0 [438.3–467.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.4 [2.2–5.0] | 4.4 [2.2–5.0] | 4.4 [2.2–5.0] | 3.3 [3.1–5.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] | 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +12; 0 / 7 / 13 | 0; 0 / 3 / 17 |
| Avg departure delay (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | 0; 2 / 7 / 11 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 1 / 1 / 18 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | 0; 7 / 3 / 10 | 0; 2 / 0 / 18 |
| Flights operated (airport) | +0.5; 10 / 7 / 3 | 0; 1 / 3 / 16 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 12 / 4 / 4 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +12 (95% interval +3 to +477); mean +342, SD 577 (95% t-interval +72 to +612); range −7 to +2040; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 521.9 [373.8–696.5] | 230.7 [183.3–1735.3] | 230.7 [183.3–1735.3] |
| Avg departure delay (min; airport; lower) | 1.7 [1.2–2.0] | 0.7 [0.6–0.8] | 0.7 [0.6–0.8] |
| 95th-percentile departure delay (min; airport; lower) | 8.7 [5.5–10.8] | 1.7 [1.2–3.3] | 1.7 [1.2–3.3] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–1.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.3 [0.2–1.0] | 0.1 [0.0–0.1] | 0.1 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 2.0 [1.8–7.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Operations per hour (ops/hr; airport; higher) | 82.6 [79.7–87.6] | 82.6 [79.9–89.0] | 82.6 [79.9–89.0] |
| Flights operated (flights; airport; higher) | 456.5 [439.5–467.0] | 456.5 [447.0–468.3] | 456.5 [447.0–468.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 39.0 [35.3–43.8] | 30.1 [27.9–31.9] | 30.1 [27.9–31.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.0 [0.8–1.3] | 0.6 [0.5–0.7] | 0.6 [0.5–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–1.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −260; 13 / 7 / 0 | −260; 13 / 7 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −0.9; 20 / 0 / 0 | −0.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −6.2; 20 / 0 / 0 | −6.2; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0; 6 / 0 / 14 | 0; 6 / 0 / 14 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −0.2; 15 / 0 / 5 | −0.2; 15 / 0 / 5 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −2.0; 19 / 0 / 1 | −2.0; 19 / 0 / 1 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +0.5; 14 / 5 / 1 | +0.5; 14 / 5 / 1 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +3.0; 13 / 7 / 0 | +3.0; 13 / 7 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −9.0; 19 / 0 / 1 | −9.0; 19 / 0 / 1 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.4; 20 / 0 / 0 | −0.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 6 / 0 / 14 | 0; 6 / 0 / 14 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −260 (95% interval −411 to +748); mean +220, SD 1186 (95% t-interval −334 to +775); range −1790 to +2602; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 9558.5 [8971.0–10154.6] | 2180.5 [1626.1–2862.8] | 3206.8 [2910.2–3956.8] |
| Avg departure delay (min; airport; lower) | 22.2 [20.4–23.2] | 6.4 [5.3–7.1] | 9.2 [8.2–10.4] |
| 95th-percentile departure delay (min; airport; lower) | 81.7 [79.1–83.9] | 25.4 [21.8–29.8] | 36.4 [32.3–40.5] |
| Departures 15+ min late (flights; airport; lower) | 88.5 [84.3–93.5] | 44.0 [36.8–50.3] | 62.5 [58.8–73.5] |
| Avg airborne holding (min; airport; lower) | 11.3 [10.5–12.7] | 0.9 [0.6–1.9] | 3.5 [2.6–4.6] |
| 95th-percentile airborne holding (min; airport; lower) | 51.0 [49.0–52.3] | 6.5 [4.5–10.0] | 17.5 [14.0–21.0] |
| Operations per hour (ops/hr; airport; higher) | 51.9 [51.5–54.8] | 78.9 [76.9–82.2] | 76.7 [74.3–79.3] |
| Flights operated (flights; airport; higher) | 441.0 [425.3–450.5] | 444.5 [426.5–460.3] | 453.0 [437.0–465.8] |
| Arrivals diverted away (flights; airport; lower) | 8.5 [4.8–11.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 69.5 [66.3–70.4] | 39.9 [38.0–43.0] | 58.2 [55.1–60.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.5 [4.3–4.6] | 2.7 [2.4–3.1] | 3.7 [3.5–4.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 137.0 [124.8–141.0] | 64.5 [51.8–84.5] | 111.0 [98.5–125.0] |
| Diversions, all airports (flights; network; lower) | 8.5 [4.8–11.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 3.5 [2.0–5.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −6082; 20 / 0 / 0 | −7115; 20 / 0 / 0 | +1322; 1 / 17 / 2 |
| Avg departure delay (airport) | −12.6; 20 / 0 / 0 | −15.6; 20 / 0 / 0 | +3.0; 0 / 20 / 0 |
| 95th-percentile departure delay (airport) | −44.9; 20 / 0 / 0 | −54.8; 20 / 0 / 0 | +11.2; 0 / 20 / 0 |
| Departures 15+ min late (airport) | −21.0; 19 / 1 / 0 | −41.5; 20 / 0 / 0 | +17.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | −7.4; 20 / 0 / 0 | −9.8; 20 / 0 / 0 | +2.3; 0 / 20 / 0 |
| 95th-percentile airborne holding (airport) | −32.5; 20 / 0 / 0 | −42.5; 20 / 0 / 0 | +11.0; 0 / 20 / 0 |
| Operations per hour (airport) | +23.9; 20 / 0 / 0 | +26.1; 20 / 0 / 0 | −2.6; 0 / 20 / 0 |
| Flights operated (airport) | +14.5; 16 / 3 / 1 | +6.5; 13 / 7 / 0 | +12.0; 14 / 6 / 0 |
| Arrivals diverted away (airport) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −10.6; 20 / 0 / 0 | −28.2; 20 / 0 / 0 | +16.6; 0 / 20 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.8; 18 / 1 / 1 | −1.8; 19 / 1 / 0 | +1.0; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | −16.5; 17 / 3 / 0 | −65.0; 19 / 1 / 0 | +45.5; 0 / 20 / 0 |
| Diversions, all airports (network) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −3.0; 20 / 0 / 0 | −3.5; 20 / 0 / 0 | 0; 1 / 3 / 16 |

AeroFlo vs no response, score: median −6082 (95% interval −6319 to −5390); mean −6019, SD 760 (95% t-interval −6374 to −5664); range −7525 to −4422; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 675.5 [467.6–735.6] | 245.2 [200.8–2333.8] | 245.2 [200.8–2333.8] |
| Avg departure delay (min; airport; lower) | 2.1 [1.7–2.8] | 0.7 [0.6–0.9] | 0.7 [0.6–0.9] |
| 95th-percentile departure delay (min; airport; lower) | 10.8 [8.1–14.3] | 1.9 [1.5–3.9] | 1.9 [1.5–3.9] |
| Departures 15+ min late (flights; airport; lower) | 1.0 [0.0–11.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.1–0.5] | 0.0 [0.0–0.1] | 0.0 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [1.0–3.5] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] |
| Operations per hour (ops/hr; airport; higher) | 81.3 [78.5–86.4] | 81.7 [78.7–87.5] | 81.7 [78.7–87.5] |
| Flights operated (flights; airport; higher) | 457.5 [437.3–473.3] | 450.5 [436.5–482.5] | 450.5 [436.5–482.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 10.3 [8.1–16.0] | 6.1 [3.0–6.6] | 6.1 [3.0–6.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.3 [1.0–1.6] | 0.6 [0.6–0.7] | 0.6 [0.6–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.0 [0.0–14.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −324; 14 / 6 / 0 | −324; 14 / 6 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −1.4; 20 / 0 / 0 | −1.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −8.4; 20 / 0 / 0 | −8.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −1.0; 11 / 0 / 9 | −1.0; 11 / 0 / 9 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −0.1; 10 / 0 / 10 | −0.1; 10 / 0 / 10 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −1.0; 17 / 0 / 3 | −1.0; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +0.7; 12 / 6 / 2 | +0.7; 12 / 6 / 2 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +4.0; 14 / 6 / 0 | +4.0; 14 / 6 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −5.3; 19 / 1 / 0 | −5.3; 19 / 1 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.6; 20 / 0 / 0 | −0.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −1.0; 11 / 0 / 9 | −1.0; 11 / 0 / 9 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −324 (95% interval −523 to +1568); mean +621, SD 2031 (95% t-interval −328 to +1570); range −1741 to +4825; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Manual coordination procedures + Activate backup communications**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4216.5 [3405.6–4850.6] | 3320.5 [2908.1–3998.0] | 3320.5 [2908.1–3998.0] |
| Avg departure delay (min; airport; lower) | 9.4 [8.2–10.9] | 7.2 [6.4–8.3] | 7.2 [6.4–8.3] |
| 95th-percentile departure delay (min; airport; lower) | 40.3 [37.6–43.3] | 33.7 [31.1–37.6] | 33.7 [31.1–37.6] |
| Departures 15+ min late (flights; airport; lower) | 62.5 [52.5–68.3] | 51.5 [47.5–59.5] | 51.5 [47.5–59.5] |
| Avg airborne holding (min; airport; lower) | 5.8 [4.9–6.8] | 3.9 [3.5–4.3] | 3.9 [3.5–4.3] |
| 95th-percentile airborne holding (min; airport; lower) | 36.0 [31.8–39.5] | 26.0 [25.0–28.3] | 26.0 [25.0–28.3] |
| Operations per hour (ops/hr; airport; higher) | 71.9 [70.4–74.6] | 75.1 [73.1–79.3] | 75.1 [73.1–79.3] |
| Flights operated (flights; airport; higher) | 443.5 [427.3–467.3] | 454.0 [430.8–469.0] | 454.0 [430.8–469.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 62.1 [60.0–64.5] | 46.8 [44.5–49.1] | 46.8 [44.5–49.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.1 [1.9–2.5] | 2.0 [1.8–2.3] | 2.0 [1.8–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 94.5 [84.0–109.0] | 83.0 [72.3–95.3] | 83.0 [72.3–95.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −725; 17 / 3 / 0 | −725; 17 / 3 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −2.1; 20 / 0 / 0 | −2.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −6.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −7.5; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −9.0; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +3.6; 20 / 0 / 0 | +3.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +4.0; 11 / 9 / 0 | +4.0; 11 / 9 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.4; 20 / 0 / 0 | −15.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 10 / 0 / 10 | −0.1; 10 / 0 / 10 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −11.0; 20 / 0 / 0 | −11.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 6 / 1 / 13 | 0; 6 / 1 / 13 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −725 (95% interval −1167 to −546); mean −669, SD 753 (95% t-interval −1021 to −317); range −1734 to +1153; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 207.2 [169.7–227.2] | 207.2 [169.7–227.2] | 207.2 [169.7–227.2] | 302.5 [179.6–1338.4] |
| Avg departure delay (min; airport; lower) | 0.8 [0.7–0.9] | 0.8 [0.7–0.9] | 0.8 [0.7–0.9] | 0.9 [0.7–1.0] |
| 95th-percentile departure delay (min; airport; lower) | 2.9 [2.0–3.4] | 2.9 [2.0–3.4] | 2.9 [2.0–3.4] | 2.9 [2.1–3.9] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Operations per hour (ops/hr; airport; higher) | 85.8 [83.1–91.3] | 85.8 [83.1–91.3] | 85.8 [83.1–91.3] | 85.7 [83.2–91.2] |
| Flights operated (flights; airport; higher) | 454.5 [441.0–458.0] | 454.5 [441.0–458.0] | 454.5 [441.0–458.0] | 448.0 [432.5–458.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.4 [2.5–6.6] | 4.4 [2.5–6.6] | 4.4 [2.5–6.6] | 3.3 [2.9–6.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.7 [0.6–0.7] | 0.7 [0.6–0.7] | 0.7 [0.6–0.7] | 0.7 [0.6–0.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +44; 0 / 9 / 11 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.1; 0 / 5 / 15 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +0.2; 2 / 12 / 6 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 1 / 19 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 0 / 3 / 17 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | 0; 6 / 5 / 9 | 0; 0 / 0 / 20 |
| Flights operated (airport) | 0; 9 / 8 / 3 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.4; 12 / 3 / 5 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 0 / 2 / 18 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +44 (95% interval +16 to +966); mean +635, SD 877 (95% t-interval +225 to +1044); range −1 to +2307; n = 20.

## Airport profile

Dallas/Fort Worth (DFW), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 13L/31R, 13R/31L, 17C/35C, 17L/35R, 17R/35L, 18L/36R, 18R/36L. Modeled hourly rate 100 (synthetic). Synthetic: flows 17 / 18 flow (south) / 35 / 36 flow (north); runway-loss shares 13L/31R 6%, 13R/31L 6%, 17C/35C 18%, 17L/35R 18%, 17R/35L 18%, 18L/36R 18%, 18R/36L 18%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus DFW
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport DFW; default model assumptions.
- Outputs: `docs/benchmark/DFW/README.md`, `docs/benchmark/DFW/results.json`, `docs/benchmark/DFW/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
