# AeroFlo benchmark: DTW

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus DTW` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | No response<br>_exploratory: Divert long holds_ | 926 | +924 | 0 | **0** (0 to 0) | 0% | 2 / 4 / 14 | No meaningful improvement over no response |
| Runway closure | No response<br>_exploratory: Runway configuration change_ | 211 | +3255 | +41 | **+644** (+20 to +1074) | not shown (small baseline) | 1 / 13 / 6 | Worsened in the tested simulations |
| Tower communications loss | Activate backup communications | 2424 | −3025 | −2069 | **−2028** (−2583 to −1328) | −75% | 16 / 4 / 0 | Mixed results |
| Regional / total comms collapse | Activate backup communications | 10482 | −5864 | −4803 | **−4748** (−5382 to −3776) | −49% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 2750 | −2853 | −1920 | **−1449** (−2047 to −229) | −53% | 15 / 5 / 0 | Mixed results |
| Power failure cascade | Activate backup communications + Manual coordination procedures | 7911 | −1927 | −752 | **−1313** (−1729 to −459) | −14% | 16 / 2 / 2 | Consistently improved in the tested simulations |
| Surface incident / taxiway blockage | No response<br>_exploratory: Increase spacing_ | 376 | +3405 | +403 | **+493** (+223 to +851) | not shown (small baseline) | 0 / 19 / 1 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo chose no response. Its closest candidate (Divert long holds) came out as "No meaningful improvement over no response" on the benchmark seeds (2 of 20 seeds improved, 4 got worse).
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (1 of 20 seeds improved, 13 got worse).
- Runway closure: the median no-response score is only 211 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (13 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (16 of 20 seeds improved, 4 got worse).
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (15 of 20 seeds improved, 5 got worse).
- Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- Power failure cascade: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 19 got worse).
- Surface incident / taxiway blockage: the median no-response score is only 376 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.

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

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Divert long holds was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: No response | Exploratory: Divert long holds |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 925.5 [653.4–2039.4] | 12885.1 [11631.6–13825.2] | 925.5 [653.4–2039.4] | 925.5 [653.4–2431.8] |
| Avg departure delay (min; airport; lower) | 2.6 [1.9–4.2] | 14.0 [12.1–15.9] | 2.6 [1.9–4.2] | 2.6 [1.9–3.5] |
| 95th-percentile departure delay (min; airport; lower) | 10.6 [8.5–19.9] | 73.0 [70.0–78.4] | 10.6 [8.5–19.9] | 10.6 [8.5–17.0] |
| Departures 15+ min late (flights; airport; lower) | 1.5 [0.0–21.5] | 42.5 [37.3–58.0] | 1.5 [0.0–21.5] | 1.5 [0.0–15.8] |
| Avg airborne holding (min; airport; lower) | 1.3 [0.9–3.8] | 1.9 [1.2–3.6] | 1.3 [0.9–3.8] | 1.3 [0.9–3.5] |
| 95th-percentile airborne holding (min; airport; lower) | 6.5 [6.0–18.3] | 8.5 [6.8–16.8] | 6.5 [6.0–18.3] | 6.5 [6.0–16.3] |
| Operations per hour (ops/hr; airport; higher) | 70.1 [67.1–72.1] | 61.1 [60.0–65.6] | 70.1 [67.1–72.1] | 69.6 [67.1–71.5] |
| Flights operated (flights; airport; higher) | 405.5 [390.8–430.5] | 394.0 [378.8–420.0] | 405.5 [390.8–430.5] | 405.5 [389.5–430.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–2.0] |
| Peak risk index (0–100; airport; lower) | 26.2 [21.2–33.9] | 24.6 [21.8–33.9] | 26.2 [21.2–33.9] | 26.2 [21.2–33.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 7556.0 [6651.3–8278.8] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.1 [0.9–1.6] | 4.7 [4.0–5.3] | 1.1 [0.9–1.6] | 1.1 [0.9–1.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.5 [0.0–25.3] | 89.5 [81.0–124.0] | 1.5 [0.0–25.3] | 1.5 [0.0–19.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–2.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 4.0 [3.0–6.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | 0; 2 / 4 / 14 | +11321; 0 / 20 / 0 |
| Avg departure delay (airport) | 0; 6 / 0 / 14 | +10.7; 0 / 20 / 0 |
| 95th-percentile departure delay (airport) | 0; 5 / 1 / 14 | +60.6; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0; 6 / 0 / 14 | +37.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | 0; 6 / 0 / 14 | +0.2; 6 / 13 / 1 |
| 95th-percentile airborne holding (airport) | 0; 6 / 0 / 14 | 0; 4 / 7 / 9 |
| Operations per hour (airport) | 0; 0 / 6 / 14 | −6.5; 0 / 20 / 0 |
| Flights operated (airport) | 0; 1 / 4 / 15 | −14.5; 5 / 14 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 6 / 14 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 4 / 0 / 16 | 0; 7 / 1 / 12 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +7556.0; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0; 5 / 0 / 15 | +3.5; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0; 5 / 0 / 15 | +85.5; 0 / 20 / 0 |
| Diversions, all airports (network) | 0; 0 / 6 / 14 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | +4.0; 0 / 19 / 1 |

Exploratory candidate vs no response, score: median 0 (95% interval 0 to 0); mean +223, SD 783 (95% t-interval −143 to +589); range −1259 to +2124; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"3L/21R","r2":"None"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Runway configuration change was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Runway configuration change |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 211.3 [174.8–395.7] | 1062.4 [372.9–1752.3] | 211.3 [174.8–395.7] | 1062.4 [372.9–1752.3] |
| Avg departure delay (min; airport; lower) | 0.7 [0.7–1.1] | 0.7 [0.6–1.1] | 0.7 [0.7–1.1] | 0.7 [0.6–1.1] |
| 95th-percentile departure delay (min; airport; lower) | 2.6 [1.7–4.7] | 2.0 [1.7–4.2] | 2.6 [1.7–4.7] | 2.0 [1.7–4.2] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.2 [0.1–0.6] | 0.2 [0.1–0.6] | 0.2 [0.1–0.6] | 0.2 [0.1–0.6] |
| 95th-percentile airborne holding (min; airport; lower) | 2.0 [1.0–4.0] | 2.0 [1.0–3.8] | 2.0 [1.0–4.0] | 2.0 [1.0–3.8] |
| Operations per hour (ops/hr; airport; higher) | 68.5 [66.4–74.1] | 68.2 [66.7–74.7] | 68.5 [66.4–74.1] | 68.2 [66.7–74.7] |
| Flights operated (flights; airport; higher) | 405.0 [386.0–432.0] | 412.0 [377.0–427.3] | 405.0 [386.0–432.0] | 412.0 [377.0–427.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 8.8 [4.9–13.8] | 8.8 [4.4–12.1] | 8.8 [4.9–13.8] | 8.8 [4.4–12.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.6 [0.6–0.7] | 0.6 [0.5–0.7] | 0.6 [0.6–0.7] | 0.6 [0.5–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +644; 1 / 13 / 6 | +644; 1 / 13 / 6 |
| Avg departure delay (airport) | 0; 6 / 0 / 14 | 0; 6 / 0 / 14 |
| 95th-percentile departure delay (airport) | −0.4; 14 / 2 / 4 | −0.4; 14 / 2 / 4 |
| Departures 15+ min late (airport) | 0; 5 / 0 / 15 | 0; 5 / 0 / 15 |
| Avg airborne holding (airport) | 0; 5 / 2 / 13 | 0; 5 / 2 / 13 |
| 95th-percentile airborne holding (airport) | 0; 9 / 1 / 10 | 0; 9 / 1 / 10 |
| Operations per hour (airport) | +0.4; 11 / 6 / 3 | +0.4; 11 / 6 / 3 |
| Flights operated (airport) | −6.5; 7 / 13 / 0 | −6.5; 7 / 13 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 7 / 2 / 11 | 0; 7 / 2 / 11 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 |
| Departures 15+ min late, all airports (network) | 0; 5 / 0 / 15 | 0; 5 / 0 / 15 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +644 (95% interval +20 to +1074); mean +832, SD 994 (95% t-interval +368 to +1297); range −155 to +3148; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2423.6 [2218.9–3715.9] | 1025.7 [413.9–2177.0] | 1025.7 [413.9–2177.0] |
| Avg departure delay (min; airport; lower) | 6.2 [4.9–8.7] | 1.0 [0.8–1.8] | 1.0 [0.8–1.8] |
| 95th-percentile departure delay (min; airport; lower) | 24.8 [21.0–30.0] | 3.7 [2.8–7.8] | 3.7 [2.8–7.8] |
| Departures 15+ min late (flights; airport; lower) | 40.0 [28.8–55.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 4.8 [3.9–7.5] | 0.8 [0.4–1.9] | 0.8 [0.4–1.9] |
| 95th-percentile airborne holding (min; airport; lower) | 26.0 [22.8–32.8] | 5.5 [3.0–11.5] | 5.5 [3.0–11.5] |
| Operations per hour (ops/hr; airport; higher) | 60.2 [58.5–62.4] | 69.6 [66.8–74.7] | 69.6 [66.8–74.7] |
| Flights operated (flights; airport; higher) | 399.5 [386.0–425.3] | 402.5 [386.5–421.0] | 402.5 [386.5–421.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 54.3 [52.4–56.0] | 32.2 [30.0–37.6] | 32.2 [30.0–37.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.6 [1.4–1.9] | 0.7 [0.6–0.9] | 0.7 [0.6–0.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 55.5 [34.5–88.8] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2028; 16 / 4 / 0 | −2028; 16 / 4 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.2; 20 / 0 / 0 | −5.2; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −20.9; 20 / 0 / 0 | −20.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −40.0; 20 / 0 / 0 | −40.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −4.1; 20 / 0 / 0 | −4.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −22.0; 20 / 0 / 0 | −22.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +9.6; 20 / 0 / 0 | +9.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +3.5; 12 / 6 / 2 | +3.5; 12 / 6 / 2 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −22.6; 20 / 0 / 0 | −22.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.0; 20 / 0 / 0 | −1.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −55.5; 20 / 0 / 0 | −55.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −2028 (95% interval −2583 to −1328); mean −1636, SD 1852 (95% t-interval −2502 to −771); range −3937 to +3147; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 10481.6 [9776.8–11528.1] | 6137.5 [5582.0–7685.3] | 5137.2 [4666.4–7518.2] |
| Avg departure delay (min; airport; lower) | 22.8 [22.3–25.4] | 15.1 [13.0–17.3] | 13.9 [11.3–16.8] |
| 95th-percentile departure delay (min; airport; lower) | 80.4 [76.4–85.9] | 44.6 [39.8–51.6] | 41.7 [38.0–48.8] |
| Departures 15+ min late (flights; airport; lower) | 81.0 [75.8–88.3] | 77.0 [68.8–89.0] | 70.0 [62.0–84.5] |
| Avg airborne holding (min; airport; lower) | 13.6 [12.4–14.4] | 10.8 [9.0–13.0] | 8.5 [7.5–12.4] |
| 95th-percentile airborne holding (min; airport; lower) | 53.0 [51.8–53.3] | 39.5 [36.0–48.3] | 34.0 [31.0–44.0] |
| Operations per hour (ops/hr; airport; higher) | 33.1 [31.4–33.6] | 55.0 [53.3–55.6] | 56.2 [54.9–57.5] |
| Flights operated (flights; airport; higher) | 363.5 [347.3–374.0] | 406.5 [385.3–421.5] | 405.5 [396.5–416.0] |
| Arrivals diverted away (flights; airport; lower) | 20.5 [18.0–24.5] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 63.9 [62.0–65.9] | 42.2 [40.8–46.0] | 42.3 [40.5–43.3] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 3.0 [2.8–3.3] | 3.1 [2.7–3.4] | 2.8 [2.4–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 124.5 [116.8–133.3] | 123.0 [112.8–141.8] | 110.5 [99.3–133.0] |
| Diversions, all airports (flights; network; lower) | 20.5 [18.0–24.5] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.5 [2.0–3.3] | 1.0 [0.0–1.3] | 0.0 [0.0–1.3] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −4748; 20 / 0 / 0 | −4085; 20 / 0 / 0 | −716; 15 / 0 / 5 |
| Avg departure delay (airport) | −10.2; 20 / 0 / 0 | −8.1; 20 / 0 / 0 | −1.6; 16 / 4 / 0 |
| 95th-percentile departure delay (airport) | −38.2; 20 / 0 / 0 | −35.8; 20 / 0 / 0 | −3.0; 18 / 1 / 1 |
| Departures 15+ min late (airport) | −10.0; 16 / 3 / 1 | −5.5; 14 / 6 / 0 | −3.5; 16 / 4 / 0 |
| Avg airborne holding (airport) | −4.4; 18 / 2 / 0 | −2.4; 16 / 3 / 1 | −1.3; 18 / 2 / 0 |
| 95th-percentile airborne holding (airport) | −17.0; 19 / 1 / 0 | −11.5; 17 / 1 / 2 | −4.0; 19 / 1 / 0 |
| Operations per hour (airport) | +23.7; 20 / 0 / 0 | +21.9; 20 / 0 / 0 | +1.7; 20 / 0 / 0 |
| Flights operated (airport) | +41.5; 18 / 1 / 1 | +38.0; 20 / 0 / 0 | −3.0; 10 / 10 / 0 |
| Arrivals diverted away (airport) | −20.5; 20 / 0 / 0 | −20.5; 20 / 0 / 0 | 0; 4 / 0 / 16 |
| Peak risk index (airport) | −21.9; 20 / 0 / 0 | −22.1; 20 / 0 / 0 | 0; 8 / 8 / 4 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.2; 14 / 4 / 2 | 0; 6 / 6 / 8 | −0.2; 15 / 0 / 5 |
| Departures 15+ min late, all airports (network) | −12.5; 14 / 6 / 0 | 0; 9 / 9 / 2 | −5.0; 16 / 4 / 0 |
| Diversions, all airports (network) | −20.5; 20 / 0 / 0 | −20.5; 20 / 0 / 0 | 0; 4 / 0 / 16 |
| Other airports with peak delay over 15 min (network) | −2.0; 14 / 1 / 5 | −2.0; 15 / 1 / 4 | 0; 7 / 4 / 9 |

AeroFlo vs no response, score: median −4748 (95% interval −5382 to −3776); mean −4674, SD 1029 (95% t-interval −5155 to −4193); range −6860 to −3023; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2750.5 [2526.6–4320.4] | 2035.1 [565.7–4034.5] | 2035.1 [565.7–4034.5] |
| Avg departure delay (min; airport; lower) | 7.3 [5.8–10.6] | 1.9 [1.3–3.5] | 1.9 [1.3–3.5] |
| 95th-percentile departure delay (min; airport; lower) | 28.7 [25.1–37.0] | 9.2 [6.0–14.0] | 9.2 [6.0–14.0] |
| Departures 15+ min late (flights; airport; lower) | 48.5 [42.0–65.3] | 0.5 [0.0–6.8] | 0.5 [0.0–6.8] |
| Avg airborne holding (min; airport; lower) | 4.7 [4.0–7.1] | 0.9 [0.6–2.6] | 0.9 [0.6–2.6] |
| 95th-percentile airborne holding (min; airport; lower) | 25.5 [21.8–34.5] | 5.5 [4.0–13.3] | 5.5 [4.0–13.3] |
| Operations per hour (ops/hr; airport; higher) | 60.9 [60.0–63.7] | 69.0 [66.2–73.0] | 69.0 [66.2–73.0] |
| Flights operated (flights; airport; higher) | 411.0 [394.5–433.3] | 403.5 [387.0–411.8] | 403.5 [387.0–411.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 30.1 [28.1–31.8] | 16.5 [13.0–22.5] | 16.5 [13.0–22.5] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.2 [1.8–2.6] | 1.0 [0.8–1.4] | 1.0 [0.8–1.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 75.5 [55.8–108.3] | 0.5 [0.0–7.8] | 0.5 [0.0–7.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1449; 15 / 5 / 0 | −1449; 15 / 5 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.9; 20 / 0 / 0 | −5.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −19.5; 20 / 0 / 0 | −19.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −45.0; 20 / 0 / 0 | −45.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −3.6; 20 / 0 / 0 | −3.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −20.0; 20 / 0 / 0 | −20.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +7.2; 20 / 0 / 0 | +7.2; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −3.5; 8 / 11 / 1 | −3.5; 8 / 11 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −13.0; 20 / 0 / 0 | −13.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −74.5; 20 / 0 / 0 | −74.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 7 / 0 / 13 | 0; 7 / 0 / 13 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −1449 (95% interval −2047 to −229); mean −698, SD 2388 (95% t-interval −1813 to +418); range −3850 to +5384; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Activate backup communications + Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Activate backup communications + Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 7910.6 [6979.0–9063.7] | 6857.7 [5611.9–7914.3] | 6857.7 [5611.9–7914.3] |
| Avg departure delay (min; airport; lower) | 19.1 [17.4–21.0] | 16.3 [14.4–18.8] | 16.3 [14.4–18.8] |
| 95th-percentile departure delay (min; airport; lower) | 57.6 [54.8–61.0] | 51.7 [49.9–55.4] | 51.7 [49.9–55.4] |
| Departures 15+ min late (flights; airport; lower) | 82.0 [72.5–95.0] | 79.5 [64.8–87.3] | 79.5 [64.8–87.3] |
| Avg airborne holding (min; airport; lower) | 11.8 [10.6–13.0] | 10.6 [7.1–11.4] | 10.6 [7.1–11.4] |
| 95th-percentile airborne holding (min; airport; lower) | 50.0 [47.8–53.0] | 44.0 [37.3–48.0] | 44.0 [37.3–48.0] |
| Operations per hour (ops/hr; airport; higher) | 48.5 [46.0–49.8] | 53.4 [50.7–54.5] | 53.4 [50.7–54.5] |
| Flights operated (flights; airport; higher) | 389.5 [380.3–404.0] | 393.0 [383.0–422.0] | 393.0 [383.0–422.0] |
| Arrivals diverted away (flights; airport; lower) | 2.5 [1.0–7.0] | 0.0 [0.0–0.8] | 0.0 [0.0–0.8] |
| Peak risk index (0–100; airport; lower) | 63.7 [62.3–65.6] | 49.6 [48.2–50.7] | 49.6 [48.2–50.7] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.5 [2.3–2.7] | 2.4 [2.3–2.6] | 2.4 [2.3–2.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 127.5 [115.5–143.8] | 127.0 [103.3–136.8] | 127.0 [103.3–136.8] |
| Diversions, all airports (flights; network; lower) | 2.5 [1.0–7.0] | 0.0 [0.0–0.8] | 0.0 [0.0–0.8] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.0 [0.8–2.3] | 1.0 [0.0–1.3] | 1.0 [0.0–1.3] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1313; 16 / 2 / 2 | −1313; 16 / 2 / 2 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −2.2; 17 / 2 / 1 | −2.2; 17 / 2 / 1 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −6.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −6.0; 14 / 6 / 0 | −6.0; 14 / 6 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −3.0; 16 / 4 / 0 | −3.0; 16 / 4 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −8.0; 18 / 0 / 2 | −8.0; 18 / 0 / 2 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +4.8; 20 / 0 / 0 | +4.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +4.5; 12 / 6 / 2 | +4.5; 12 / 6 / 2 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | −2.5; 17 / 0 / 3 | −2.5; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −14.7; 20 / 0 / 0 | −14.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0; 7 / 1 / 12 | 0; 7 / 1 / 12 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −7.0; 11 / 7 / 2 | −7.0; 11 / 7 / 2 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | −2.5; 17 / 0 / 3 | −2.5; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 11 / 4 / 5 | −1.0; 11 / 4 / 5 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −1313 (95% interval −1729 to −459); mean −1136, SD 898 (95% t-interval −1556 to −717); range −2481 to +354; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 376.3 [299.5–813.8] | 376.3 [299.5–813.8] | 376.3 [299.5–813.8] | 1151.5 [616.4–2061.6] |
| Avg departure delay (min; airport; lower) | 1.2 [1.0–1.9] | 1.2 [1.0–1.9] | 1.2 [1.0–1.9] | 1.5 [1.2–2.4] |
| 95th-percentile departure delay (min; airport; lower) | 5.4 [4.3–9.6] | 5.4 [4.3–9.6] | 5.4 [4.3–9.6] | 7.0 [5.6–11.1] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.5] |
| Avg airborne holding (min; airport; lower) | 0.6 [0.3–1.1] | 0.6 [0.3–1.1] | 0.6 [0.3–1.1] | 0.8 [0.4–1.7] |
| 95th-percentile airborne holding (min; airport; lower) | 4.0 [2.8–8.8] | 4.0 [2.8–8.8] | 4.0 [2.8–8.8] | 6.5 [3.0–10.8] |
| Operations per hour (ops/hr; airport; higher) | 69.3 [66.0–72.9] | 69.3 [66.0–72.9] | 69.3 [66.0–72.9] | 68.9 [65.2–71.1] |
| Flights operated (flights; airport; higher) | 402.0 [384.8–428.0] | 402.0 [384.8–428.0] | 402.0 [384.8–428.0] | 403.0 [388.5–424.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 12.1 [8.8–21.3] | 12.1 [8.8–21.3] | 12.1 [8.8–21.3] | 12.4 [8.1–16.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.7 [0.7–0.8] | 0.7 [0.7–0.8] | 0.7 [0.7–0.8] | 0.8 [0.7–0.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] | 0.0 [0.0–2.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +493; 0 / 19 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.3; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +1.3; 1 / 19 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0; 1 / 6 / 13 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | +0.3; 0 / 17 / 3 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | +2.0; 1 / 16 / 3 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.6; 0 / 19 / 1 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +0.5; 10 / 10 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 13 / 4 / 3 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +0.1; 0 / 3 / 17 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0; 1 / 6 / 13 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +493 (95% interval +223 to +851); mean +990, SD 1346 (95% t-interval +361 to +1619); range +28 to +4578; n = 20.

## Airport profile

Detroit Metro (DTW), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 3L/21R, 3R/21L, 4L/22R, 4R/22L, 9L/27R, 9R/27L. Modeled hourly rate 60 (synthetic). Synthetic: flows 21 / 22 flow (south) / 3 / 4 flow (north); runway-loss shares 3L/21R 21%, 3R/21L 21%, 4L/22R 21%, 4R/22L 21%, 9L/27R 7%, 9R/27L 7%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus DTW
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport DTW; default model assumptions.
- Outputs: `docs/benchmark/DTW/README.md`, `docs/benchmark/DTW/results.json`, `docs/benchmark/DTW/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
