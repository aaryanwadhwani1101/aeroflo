# AeroFlo benchmark: EWR

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus EWR` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 4439 | −537 | −1439 | **−1506** (−2554 to −1005) | −34% | 17 / 2 / 1 | Consistently improved in the tested simulations |
| Runway closure | Runway configuration change | 2416 | +574 | −133 | **−161** (−627 to +186) | −10% | 10 / 7 / 3 | Mixed results |
| Tower communications loss | Activate backup communications | 5289 | −382 | −1995 | **−2696** (−3224 to −1622) | −52% | 19 / 1 / 0 | Consistently improved in the tested simulations |
| Regional / total comms collapse | Activate backup communications | 15254 | −9595 | −4651 | **−4361** (−5378 to −2591) | −28% | 19 / 1 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 6178 | +720 | −2540 | **−3464** (−4013 to −1866) | −56% | 18 / 2 / 0 | Consistently improved in the tested simulations |
| Power failure cascade | Manual coordination procedures + Divert long holds | 13456 | −3967 | −2577 | **−3197** (−4242 to −2241) | −24% | 18 / 2 / 0 | Consistently improved in the tested simulations |
| Surface incident / taxiway blockage | No response<br>_exploratory: Ground stop (focus-airport-bound)_ | 824 | +447 | +526 | **+1361** (+399 to +2029) | +101% | 1 / 19 / 0 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (10 of 20 seeds improved, 7 got worse).
- Runway closure: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Runway closure: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- Tower communications loss: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- Tower communications loss: AeroFlo and the playbook are not distinguishable (AeroFlo better on 4 seeds, worse on 10, about equal on 6).
- Tower communications loss: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- Regional / total comms collapse: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- Regional / total comms collapse: AeroFlo and the playbook are not distinguishable (AeroFlo better on 14 seeds, worse on 3, about equal on 3).
- Data-feed outage: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Power failure cascade: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 19 of 20 seeds.
- Power failure cascade: AeroFlo's choice makes arrivals diverted away (airport) worse on 20 of 20 seeds.
- Power failure cascade: AeroFlo's choice makes diversions, all airports (network) worse on 20 of 20 seeds.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (1 of 20 seeds improved, 19 got worse).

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
| Disruption score (weighted min; airport; lower) | 4439.1 [3577.5–7452.0] | 14295.1 [12663.6–15683.8] | 3062.0 [1834.8–4318.4] |
| Avg departure delay (min; airport; lower) | 9.9 [7.8–15.2] | 16.3 [14.6–18.1] | 5.0 [3.2–6.7] |
| 95th-percentile departure delay (min; airport; lower) | 27.4 [23.8–33.0] | 69.2 [66.1–75.5] | 16.7 [11.6–19.9] |
| Departures 15+ min late (flights; airport; lower) | 62.0 [42.3–99.8] | 71.5 [50.8–86.0] | 16.0 [1.8–36.3] |
| Avg airborne holding (min; airport; lower) | 8.7 [6.4–12.9] | 5.6 [4.5–7.0] | 4.8 [2.9–7.0] |
| 95th-percentile airborne holding (min; airport; lower) | 30.0 [24.0–35.8] | 24.0 [19.5–28.3] | 20.5 [12.5–24.3] |
| Operations per hour (ops/hr; airport; higher) | 60.2 [59.4–62.8] | 59.5 [57.2–61.5] | 65.0 [63.8–67.8] |
| Flights operated (flights; airport; higher) | 401.0 [368.5–413.5] | 382.0 [357.8–395.8] | 391.5 [380.3–407.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 34.2 [33.0–36.7] | 34.5 [33.0–36.0] | 32.4 [29.4–33.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 7751.0 [7151.0–8075.8] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.7 [1.5–2.2] | 5.0 [4.5–5.7] | 1.1 [0.9–1.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 73.5 [50.8–125.3] | 131.0 [97.5–151.8] | 17.5 [1.8–37.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 4.0 [3.0–5.3] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1506; 17 / 2 / 1 | +9077; 0 / 20 / 0 | −11089; 20 / 0 / 0 |
| Avg departure delay (airport) | −5.2; 20 / 0 / 0 | +5.3; 0 / 20 / 0 | −11.4; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −13.1; 20 / 0 / 0 | +42.2; 0 / 20 / 0 | −53.5; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −45.5; 18 / 0 / 2 | +4.5; 9 / 11 / 0 | −42.5; 19 / 1 / 0 |
| Avg airborne holding (airport) | −4.1; 20 / 0 / 0 | −3.2; 20 / 0 / 0 | −1.2; 13 / 6 / 1 |
| 95th-percentile airborne holding (airport) | −12.0; 20 / 0 / 0 | −5.0; 19 / 0 / 1 | −5.5; 16 / 3 / 1 |
| Operations per hour (airport) | +5.0; 19 / 1 / 0 | −1.1; 1 / 19 / 0 | +6.4; 20 / 0 / 0 |
| Flights operated (airport) | 0; 9 / 9 / 2 | −10.0; 2 / 18 / 0 | +14.5; 15 / 5 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −1.9; 18 / 2 / 0 | 0; 8 / 5 / 7 | −1.9; 16 / 1 / 3 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +7751.0; 0 / 20 / 0 | −7751.0; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −0.6; 20 / 0 / 0 | +3.2; 0 / 20 / 0 | −3.8; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −53.0; 18 / 0 / 2 | +43.5; 1 / 19 / 0 | −97.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 2 / 1 / 17 | +4.0; 0 / 20 / 0 | −4.0; 20 / 0 / 0 |

AeroFlo vs no response, score: median −1506 (95% interval −2554 to −1005); mean −1978, SD 1690 (95% t-interval −2768 to −1188); range −5232 to +339; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"4L/22R","r2":"None"}`.

AeroFlo's choice: **Runway configuration change**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2416.0 [1701.7–3962.8] | 2002.0 [1173.8–3453.7] | 2002.0 [1173.8–3453.7] |
| Avg departure delay (min; airport; lower) | 4.9 [3.3–6.8] | 3.1 [2.2–4.3] | 3.1 [2.2–4.3] |
| 95th-percentile departure delay (min; airport; lower) | 16.3 [14.7–22.4] | 11.9 [9.4–14.6] | 11.9 [9.4–14.6] |
| Departures 15+ min late (flights; airport; lower) | 15.0 [8.0–45.0] | 3.0 [0.0–9.3] | 3.0 [0.0–9.3] |
| Avg airborne holding (min; airport; lower) | 5.1 [3.5–8.6] | 2.8 [2.1–4.9] | 2.8 [2.1–4.9] |
| 95th-percentile airborne holding (min; airport; lower) | 19.5 [15.5–26.3] | 14.5 [9.8–19.0] | 14.5 [9.8–19.0] |
| Operations per hour (ops/hr; airport; higher) | 63.9 [62.4–66.4] | 65.3 [63.1–67.7] | 65.3 [63.1–67.7] |
| Flights operated (flights; airport; higher) | 388.5 [373.5–407.0] | 392.5 [384.5–403.0] | 392.5 [384.5–403.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 23.9 [22.6–25.1] | 22.9 [18.7–24.5] | 22.9 [18.7–24.5] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.0 [0.9–1.4] | 0.9 [0.8–1.1] | 0.9 [0.8–1.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 15.5 [8.3–50.3] | 3.0 [0.0–9.5] | 3.0 [0.0–9.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −161; 10 / 7 / 3 | −161; 10 / 7 / 3 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −1.6; 18 / 1 / 1 | −1.6; 18 / 1 / 1 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −4.6; 19 / 1 / 0 | −4.6; 19 / 1 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −11.0; 17 / 0 / 3 | −11.0; 17 / 0 / 3 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.5; 17 / 2 / 1 | −1.5; 17 / 2 / 1 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −4.5; 17 / 2 / 1 | −4.5; 17 / 2 / 1 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +1.3; 20 / 0 / 0 | +1.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −1.0; 8 / 11 / 1 | −1.0; 8 / 11 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 11 / 2 / 7 | −0.6; 11 / 2 / 7 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 13 / 0 / 7 | −0.1; 13 / 0 / 7 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −12.5; 17 / 1 / 2 | −12.5; 17 / 1 / 2 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −161 (95% interval −627 to +186); mean −219, SD 908 (95% t-interval −643 to +206); range −1790 to +1690; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5289.1 [4517.3–7806.7] | 2369.1 [1595.4–3646.8] | 2522.1 [2126.2–4422.5] |
| Avg departure delay (min; airport; lower) | 12.1 [9.9–16.6] | 3.2 [2.0–4.2] | 4.7 [3.8–6.6] |
| 95th-percentile departure delay (min; airport; lower) | 31.8 [26.4–34.4] | 12.4 [8.1–14.4] | 17.4 [12.3–20.4] |
| Departures 15+ min late (flights; airport; lower) | 85.0 [64.5–109.3] | 1.5 [0.0–8.3] | 15.5 [3.0–33.8] |
| Avg airborne holding (min; airport; lower) | 9.4 [8.4–13.8] | 2.5 [1.9–4.9] | 4.3 [2.3–5.7] |
| 95th-percentile airborne holding (min; airport; lower) | 30.0 [24.5–34.5] | 10.0 [7.8–16.3] | 15.0 [10.0–20.3] |
| Operations per hour (ops/hr; airport; higher) | 50.7 [49.5–52.1] | 61.8 [60.7–65.0] | 60.2 [58.6–62.1] |
| Flights operated (flights; airport; higher) | 390.5 [378.3–408.3] | 386.5 [377.8–409.5] | 393.5 [381.0–402.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 55.2 [54.1–57.4] | 29.6 [27.9–33.4] | 40.1 [36.9–43.1] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.1 [1.6–2.4] | 0.9 [0.6–1.2] | 1.4 [0.9–1.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 115.0 [92.3–153.8] | 1.5 [0.0–10.0] | 21.0 [3.0–38.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2696; 19 / 1 / 0 | −3164; 19 / 1 / 0 | +224; 4 / 10 / 6 |
| Avg departure delay (airport) | −7.2; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | +2.0; 0 / 19 / 1 |
| 95th-percentile departure delay (airport) | −15.2; 20 / 0 / 0 | −20.3; 20 / 0 / 0 | +5.5; 2 / 18 / 0 |
| Departures 15+ min late (airport) | −55.5; 20 / 0 / 0 | −72.5; 20 / 0 / 0 | +13.0; 2 / 16 / 2 |
| Avg airborne holding (airport) | −6.3; 20 / 0 / 0 | −7.1; 20 / 0 / 0 | +1.4; 3 / 15 / 2 |
| 95th-percentile airborne holding (airport) | −15.0; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | +4.0; 2 / 15 / 3 |
| Operations per hour (airport) | +9.4; 20 / 0 / 0 | +11.7; 20 / 0 / 0 | −2.3; 1 / 19 / 0 |
| Flights operated (airport) | −4.0; 8 / 12 / 0 | −4.5; 7 / 12 / 1 | +4.0; 10 / 9 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.2; 20 / 0 / 0 | −24.9; 20 / 0 / 0 | +9.9; 0 / 20 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.7; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | +0.5; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | −85.5; 20 / 0 / 0 | −112.5; 20 / 0 / 0 | +15.0; 2 / 16 / 2 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 6 / 0 / 14 | 0; 6 / 0 / 14 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −2696 (95% interval −3224 to −1622); mean −2412, SD 1837 (95% t-interval −3270 to −1553); range −4913 to +3560; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 15254.0 [12843.7–17029.3] | 12613.7 [10312.6–14820.1] | 11310.0 [9059.5–13412.1] |
| Avg departure delay (min; airport; lower) | 35.3 [32.3–38.2] | 29.8 [25.4–31.5] | 26.9 [24.1–30.1] |
| 95th-percentile departure delay (min; airport; lower) | 90.9 [85.8–96.2] | 54.8 [49.9–57.9] | 51.7 [48.3–54.8] |
| Departures 15+ min late (flights; airport; lower) | 116.0 [103.3–137.5] | 141.5 [116.8–147.0] | 122.0 [115.0–142.3] |
| Avg airborne holding (min; airport; lower) | 23.1 [20.2–25.9] | 21.8 [18.4–25.8] | 20.1 [15.9–24.5] |
| 95th-percentile airborne holding (min; airport; lower) | 54.0 [53.0–55.0] | 48.0 [43.0–54.0] | 47.5 [39.8–52.0] |
| Operations per hour (ops/hr; airport; higher) | 27.8 [26.8–28.3] | 44.2 [43.3–44.8] | 45.5 [44.6–46.2] |
| Flights operated (flights; airport; higher) | 344.0 [333.8–365.0] | 387.0 [373.8–400.5] | 385.5 [374.3–396.3] |
| Arrivals diverted away (flights; airport; lower) | 19.5 [15.8–24.0] | 0.0 [0.0–2.0] | 0.0 [0.0–0.5] |
| Peak risk index (0–100; airport; lower) | 63.5 [62.6–66.3] | 42.9 [41.6–44.6] | 42.6 [41.6–44.0] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.7 [4.3–5.0] | 3.4 [2.9–3.7] | 3.2 [2.6–3.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 226.5 [210.8–239.5] | 187.5 [166.8–205.5] | 176.5 [159.0–190.5] |
| Diversions, all airports (flights; network; lower) | 24.0 [19.8–25.8] | 0.0 [0.0–2.0] | 0.0 [0.0–0.5] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.0 [7.0–9.0] | 2.0 [1.0–3.0] | 2.0 [1.0–3.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −4361; 19 / 1 / 0 | −3103; 18 / 1 / 1 | −1156; 14 / 3 / 3 |
| Avg departure delay (airport) | −9.6; 20 / 0 / 0 | −7.9; 20 / 0 / 0 | −1.6; 16 / 4 / 0 |
| 95th-percentile departure delay (airport) | −38.0; 20 / 0 / 0 | −34.8; 20 / 0 / 0 | −2.9; 18 / 2 / 0 |
| Departures 15+ min late (airport) | −0.5; 10 / 9 / 1 | +12.5; 4 / 16 / 0 | −5.0; 14 / 6 / 0 |
| Avg airborne holding (airport) | −2.3; 13 / 7 / 0 | −1.4; 11 / 9 / 0 | −2.1; 13 / 6 / 1 |
| 95th-percentile airborne holding (airport) | −5.5; 18 / 0 / 2 | −5.0; 17 / 1 / 2 | −1.5; 16 / 1 / 3 |
| Operations per hour (airport) | +18.0; 20 / 0 / 0 | +16.5; 20 / 0 / 0 | +1.5; 20 / 0 / 0 |
| Flights operated (airport) | +36.5; 19 / 1 / 0 | +37.0; 19 / 1 / 0 | +4.5; 11 / 9 / 0 |
| Arrivals diverted away (airport) | −19.5; 20 / 0 / 0 | −19.0; 20 / 0 / 0 | 0; 5 / 1 / 14 |
| Peak risk index (airport) | −21.4; 20 / 0 / 0 | −21.5; 20 / 0 / 0 | 0; 9 / 7 / 4 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.6; 20 / 0 / 0 | −1.4; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −59.5; 20 / 0 / 0 | −39.0; 18 / 2 / 0 | −12.5; 13 / 7 / 0 |
| Diversions, all airports (network) | −22.0; 20 / 0 / 0 | −21.5; 20 / 0 / 0 | 0; 5 / 1 / 14 |
| Other airports with peak delay over 15 min (network) | −6.0; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | 0; 6 / 3 / 11 |

AeroFlo vs no response, score: median −4361 (95% interval −5378 to −2591); mean −4098, SD 2299 (95% t-interval −5172 to −3023); range −8510 to +939; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6177.9 [5248.1–8205.9] | 3416.0 [1974.4–4690.1] | 3416.0 [1974.4–4690.1] |
| Avg departure delay (min; airport; lower) | 15.5 [14.0–19.0] | 5.0 [4.1–6.5] | 5.0 [4.1–6.5] |
| 95th-percentile departure delay (min; airport; lower) | 35.7 [32.7–41.5] | 16.4 [13.3–22.9] | 16.4 [13.3–22.9] |
| Departures 15+ min late (flights; airport; lower) | 99.0 [86.5–114.8] | 16.0 [5.5–39.3] | 16.0 [5.5–39.3] |
| Avg airborne holding (min; airport; lower) | 11.2 [8.9–15.4] | 3.6 [2.5–5.5] | 3.6 [2.5–5.5] |
| 95th-percentile airborne holding (min; airport; lower) | 31.5 [26.8–35.5] | 15.5 [11.0–18.3] | 15.5 [11.0–18.3] |
| Operations per hour (ops/hr; airport; higher) | 50.9 [50.1–52.3] | 61.1 [60.1–63.5] | 61.1 [60.1–63.5] |
| Flights operated (flights; airport; higher) | 388.5 [369.0–409.3] | 392.0 [371.0–406.0] | 392.0 [371.0–406.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 31.1 [30.0–32.8] | 24.8 [23.1–26.4] | 24.8 [23.1–26.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.6 [2.1–3.0] | 1.4 [0.9–1.8] | 1.4 [0.9–1.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 142.0 [125.8–160.5] | 16.5 [5.5–50.3] | 16.5 [5.5–50.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3464; 18 / 2 / 0 | −3464; 18 / 2 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −9.8; 20 / 0 / 0 | −9.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −19.0; 20 / 0 / 0 | −19.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −69.0; 20 / 0 / 0 | −69.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −7.0; 20 / 0 / 0 | −7.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −15.0; 20 / 0 / 0 | −15.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +10.4; 20 / 0 / 0 | +10.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +1.5; 10 / 9 / 1 | +1.5; 10 / 9 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −6.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −103.5; 20 / 0 / 0 | −103.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 9 / 1 / 10 | 0; 9 / 1 / 10 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −3464 (95% interval −4013 to −1866); mean −2984, SD 2036 (95% t-interval −3936 to −2032); range −6374 to +1663; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Manual coordination procedures + Divert long holds**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 13455.9 [11281.9–14597.5] | 12004.4 [10158.5–13812.5] | 10410.7 [9613.1–11300.4] |
| Avg departure delay (min; airport; lower) | 29.2 [25.1–30.9] | 26.7 [23.0–28.6] | 11.3 [9.9–12.6] |
| 95th-percentile departure delay (min; airport; lower) | 59.0 [54.8–63.2] | 53.2 [51.2–56.1] | 54.6 [49.7–59.0] |
| Departures 15+ min late (flights; airport; lower) | 125.0 [104.3–134.0] | 118.0 [99.5–132.3] | 39.0 [36.0–45.0] |
| Avg airborne holding (min; airport; lower) | 24.3 [19.9–27.1] | 22.1 [19.4–24.8] | 4.6 [4.0–5.0] |
| 95th-percentile airborne holding (min; airport; lower) | 54.0 [54.0–55.0] | 53.0 [50.5–54.0] | 19.0 [18.8–20.0] |
| Operations per hour (ops/hr; airport; higher) | 40.2 [39.0–42.0] | 44.1 [42.9–45.9] | 42.5 [41.3–44.2] |
| Flights operated (flights; airport; higher) | 374.5 [360.8–387.0] | 388.0 [360.8–395.5] | 344.5 [331.8–362.3] |
| Arrivals diverted away (flights; airport; lower) | 7.0 [3.8–11.0] | 1.0 [0.0–5.3] | 27.0 [24.0–33.0] |
| Peak risk index (0–100; airport; lower) | 60.9 [59.3–62.5] | 45.6 [44.0–47.5] | 54.7 [53.3–56.8] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.3 [2.0–2.5] | 2.1 [1.9–2.4] | 2.1 [1.9–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 160.0 [143.3–175.5] | 154.5 [138.3–177.3] | 60.0 [51.8–64.0] |
| Diversions, all airports (flights; network; lower) | 7.0 [3.8–11.0] | 1.0 [0.0–5.3] | 27.0 [24.0–33.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 3.0 [1.0–4.0] | 1.0 [1.0–2.3] | 1.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3197; 18 / 2 / 0 | −983; 15 / 0 / 5 | −2004; 14 / 3 / 3 |
| Avg departure delay (airport) | −17.6; 20 / 0 / 0 | −1.7; 17 / 2 / 1 | −15.1; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −4.5; 20 / 0 / 0 | −6.9; 19 / 1 / 0 | +2.3; 7 / 13 / 0 |
| Departures 15+ min late (airport) | −77.0; 20 / 0 / 0 | −4.0; 12 / 8 / 0 | −72.5; 20 / 0 / 0 |
| Avg airborne holding (airport) | −18.9; 20 / 0 / 0 | −1.2; 14 / 6 / 0 | −17.7; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −35.0; 20 / 0 / 0 | −1.0; 14 / 2 / 4 | −33.5; 20 / 0 / 0 |
| Operations per hour (airport) | +2.2; 20 / 0 / 0 | +3.9; 20 / 0 / 0 | −1.6; 0 / 20 / 0 |
| Flights operated (airport) | −32.5; 1 / 19 / 0 | +5.5; 12 / 6 / 2 | −32.0; 1 / 19 / 0 |
| Arrivals diverted away (airport) | +21.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +26.0; 0 / 20 / 0 |
| Peak risk index (airport) | −5.9; 20 / 0 / 0 | −15.3; 20 / 0 / 0 | +9.4; 0 / 20 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 19 / 0 / 1 | −0.1; 12 / 1 / 7 | 0; 2 / 0 / 18 |
| Departures 15+ min late, all airports (network) | −91.5; 20 / 0 / 0 | −3.5; 11 / 8 / 1 | −90.5; 20 / 0 / 0 |
| Diversions, all airports (network) | +21.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +26.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −2.0; 16 / 1 / 3 | −0.5; 10 / 3 / 7 | −1.0; 12 / 3 / 5 |

AeroFlo vs no response, score: median −3197 (95% interval −4242 to −2241); mean −2809, SD 1788 (95% t-interval −3645 to −1973); range −5134 to +1631; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway P (west parallel)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Ground stop (focus-airport-bound) was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Ground stop (focus-airport-bound) |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 824.4 [592.0–1326.7] | 824.4 [592.0–1326.7] | 824.4 [592.0–1326.7] | 2482.7 [1412.0–3805.4] |
| Avg departure delay (min; airport; lower) | 2.7 [1.8–3.5] | 2.7 [1.8–3.5] | 2.7 [1.8–3.5] | 3.8 [3.4–4.4] |
| 95th-percentile departure delay (min; airport; lower) | 10.3 [6.8–13.7] | 10.3 [6.8–13.7] | 10.3 [6.8–13.7] | 19.2 [15.3–21.9] |
| Departures 15+ min late (flights; airport; lower) | 0.0 [0.0–5.0] | 0.0 [0.0–5.0] | 0.0 [0.0–5.0] | 12.0 [10.5–15.5] |
| Avg airborne holding (min; airport; lower) | 1.0 [0.8–2.3] | 1.0 [0.8–2.3] | 1.0 [0.8–2.3] | 0.9 [0.7–1.5] |
| 95th-percentile airborne holding (min; airport; lower) | 6.5 [4.8–9.3] | 6.5 [4.8–9.3] | 6.5 [4.8–9.3] | 5.0 [4.0–7.3] |
| Operations per hour (ops/hr; airport; higher) | 60.9 [58.9–64.7] | 60.9 [58.9–64.7] | 60.9 [58.9–64.7] | 60.2 [58.2–64.1] |
| Flights operated (flights; airport; higher) | 394.0 [365.0–410.0] | 394.0 [365.0–410.0] | 394.0 [365.0–410.0] | 386.5 [370.3–405.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 16.5 [11.5–19.9] | 16.5 [11.5–19.9] | 16.5 [11.5–19.9] | 13.0 [9.9–18.2] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 0.9 [0.7–1.3] | 0.9 [0.7–1.3] | 0.9 [0.7–1.3] | 2.0 [1.8–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 [0.0–5.0] | 0.0 [0.0–5.0] | 0.0 [0.0–5.0] | 28.5 [25.8–33.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +1361; 1 / 19 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +1.5; 2 / 18 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +8.2; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | +9.5; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −0.1; 11 / 5 / 4 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −0.5; 10 / 5 / 5 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.6; 1 / 14 / 5 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −11.0; 7 / 13 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −1.6; 11 / 3 / 6 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +1.0; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +25.5; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 2 / 18 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +1361 (95% interval +399 to +2029); mean +1450, SD 1297 (95% t-interval +844 to +2057); range −289 to +4140; n = 20.

## Airport profile

Newark Liberty (EWR), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 11/29. Modeled hourly rate 45 (synthetic). Synthetic: flows 22 / 29 flow / 4 flow; runway-loss shares 4L/22R 30%, 4R/22L 28%, 11/29 15%; metro neighbours JFK, LGA.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus EWR
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport EWR; default model assumptions.
- Outputs: `docs/benchmark/EWR/README.md`, `docs/benchmark/EWR/results.json`, `docs/benchmark/EWR/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
