# AeroFlo benchmark: LGA

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus LGA` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 6611 | +678 | −1801 | **−2177** (−3351 to −1354) | −33% | 18 / 1 / 1 | Consistently improved in the tested simulations |
| Runway closure | Runway configuration change | 4416 | +474 | −340 | **−875** (−1402 to +70) | −21% | 13 / 6 / 1 | Mixed results |
| Tower communications loss | Activate backup communications | 7514 | −1232 | −3406 | **−3815** (−4970 to −2841) | −49% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 15770 | −6111 | −10097 | **−8027** (−8711 to −6671) | −50% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 9336 | −2188 | −4676 | **−5136** (−6023 to −4379) | −52% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Power failure cascade | No response<br>_exploratory: Activate backup communications_ | 14360 | −1196 | −96 | **+86** (−1031 to +781) | +1% | 7 / 8 / 5 | Mixed results |
| Surface incident / taxiway blockage | No response<br>_exploratory: Ground stop (focus-airport-bound)_ | 1646 | +1222 | +824 | **+415** (+119 to +1229) | +31% | 3 / 16 / 1 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 6 got worse).
- Runway closure: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Regional / total comms collapse: AeroFlo's choice makes arrivals diverted away (airport) worse on 17 of 20 seeds.
- Regional / total comms collapse: AeroFlo's choice makes diversions, all airports (network) worse on 12 of 20 seeds.
- Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 14 seeds, worse on 5, about equal on 1).
- Power failure cascade: AeroFlo chose no response. Its closest candidate (Activate backup communications) came out as "Mixed results" on the benchmark seeds (7 of 20 seeds improved, 8 got worse).
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (3 of 20 seeds improved, 16 got worse).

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

AeroFlo's choice: **Runway configuration change**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6610.8 [5687.7–8605.6] | 15580.0 [13427.3–17304.9] | 4747.9 [3446.0–6562.7] |
| Avg departure delay (min; airport; lower) | 15.8 [13.7–18.2] | 20.9 [18.4–23.1] | 8.4 [6.4–14.2] |
| 95th-percentile departure delay (min; airport; lower) | 36.1 [31.4–41.7] | 78.6 [68.0–83.2] | 24.1 [18.2–29.2] |
| Departures 15+ min late (flights; airport; lower) | 93.0 [79.5–108.8] | 94.0 [86.3–106.3] | 43.5 [23.3–79.5] |
| Avg airborne holding (min; airport; lower) | 13.6 [11.3–17.8] | 9.0 [7.3–12.1] | 8.4 [6.1–12.6] |
| 95th-percentile airborne holding (min; airport; lower) | 37.5 [31.8–45.5] | 33.5 [26.8–38.8] | 27.0 [20.8–32.0] |
| Operations per hour (ops/hr; airport; higher) | 57.4 [54.9–57.7] | 56.7 [54.1–57.3] | 62.5 [59.6–63.4] |
| Flights operated (flights; airport; higher) | 371.0 [354.5–391.3] | 373.0 [356.8–387.0] | 384.0 [374.0–397.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 36.4 [35.5–38.1] | 35.8 [35.3–38.1] | 33.9 [33.0–35.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 7942.0 [6710.0–8941.5] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.3 [1.9–2.8] | 5.6 [4.9–6.2] | 1.6 [1.3–1.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 124.0 [96.5–147.3] | 161.5 [142.3–184.5] | 52.5 [24.8–98.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 6.0 [4.0–7.3] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2177; 18 / 1 / 1 | +8334; 0 / 20 / 0 | −10211; 20 / 0 / 0 |
| Avg departure delay (airport) | −7.7; 20 / 0 / 0 | +5.2; 2 / 18 / 0 | −12.1; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −12.2; 20 / 0 / 0 | +39.5; 0 / 20 / 0 | −51.2; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −37.0; 19 / 1 / 0 | +0.5; 10 / 10 / 0 | −48.0; 18 / 2 / 0 |
| Avg airborne holding (airport) | −6.6; 19 / 1 / 0 | −5.2; 18 / 2 / 0 | −1.1; 12 / 6 / 2 |
| 95th-percentile airborne holding (airport) | −11.0; 20 / 0 / 0 | −5.0; 19 / 1 / 0 | −6.5; 19 / 0 / 1 |
| Operations per hour (airport) | +5.5; 20 / 0 / 0 | −0.6; 1 / 13 / 6 | +5.8; 20 / 0 / 0 |
| Flights operated (airport) | +12.5; 14 / 5 / 1 | −0.5; 10 / 10 / 0 | +10.0; 12 / 7 / 1 |
| Arrivals diverted away (airport) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −1.9; 20 / 0 / 0 | 0; 2 / 4 / 14 | −1.9; 20 / 0 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +7942.0; 0 / 20 / 0 | −7942.0; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −0.8; 20 / 0 / 0 | +3.3; 0 / 20 / 0 | −4.0; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −57.0; 19 / 1 / 0 | +46.0; 2 / 18 / 0 | −101.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0; 2 / 0 / 18 | 0; 2 / 0 / 18 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 8 / 2 / 10 | +6.0; 0 / 20 / 0 | −6.0; 20 / 0 / 0 |

AeroFlo vs no response, score: median −2177 (95% interval −3351 to −1354); mean −2301, SD 1614 (95% t-interval −3055 to −1547); range −4962 to +1506; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"13/31","r2":"None"}`.

AeroFlo's choice: **Runway configuration change**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but it lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4416.1 [3096.5–6463.2] | 3638.8 [2617.4–4382.1] | 3638.8 [2617.4–4382.1] |
| Avg departure delay (min; airport; lower) | 9.6 [7.1–13.5] | 7.2 [5.4–9.0] | 7.2 [5.4–9.0] |
| 95th-percentile departure delay (min; airport; lower) | 25.9 [19.4–31.8] | 21.3 [17.6–25.1] | 21.3 [17.6–25.1] |
| Departures 15+ min late (flights; airport; lower) | 51.5 [27.8–84.5] | 33.5 [18.3–52.5] | 33.5 [18.3–52.5] |
| Avg airborne holding (min; airport; lower) | 10.6 [6.1–14.1] | 7.6 [4.2–8.9] | 7.6 [4.2–8.9] |
| 95th-percentile airborne holding (min; airport; lower) | 29.0 [21.5–36.3] | 24.0 [19.5–29.0] | 24.0 [19.5–29.0] |
| Operations per hour (ops/hr; airport; higher) | 61.8 [58.7–62.4] | 63.4 [60.4–64.5] | 63.4 [60.4–64.5] |
| Flights operated (flights; airport; higher) | 378.5 [357.0–394.5] | 388.0 [374.8–395.0] | 388.0 [374.8–395.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 25.1 [23.9–26.5] | 24.5 [23.9–25.4] | 24.5 [23.9–25.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.6 [1.2–1.9] | 1.3 [1.1–1.6] | 1.3 [1.1–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 62.5 [33.3–97.5] | 38.5 [22.0–58.8] | 38.5 [22.0–58.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −875; 13 / 6 / 1 | −875; 13 / 6 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −2.2; 17 / 2 / 1 | −2.2; 17 / 2 / 1 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −4.3; 17 / 3 / 0 | −4.3; 17 / 3 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −13.5; 16 / 3 / 1 | −13.5; 16 / 3 / 1 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.2; 17 / 3 / 0 | −2.2; 17 / 3 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −4.0; 18 / 1 / 1 | −4.0; 18 / 1 / 1 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +1.8; 20 / 0 / 0 | +1.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +2.5; 14 / 6 / 0 | +2.5; 14 / 6 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 13 / 2 / 5 | −0.6; 13 / 2 / 5 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.3; 15 / 0 / 5 | −0.3; 15 / 0 / 5 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −22.0; 17 / 2 / 1 | −22.0; 17 / 2 / 1 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 6 / 1 / 13 | 0; 6 / 1 / 13 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −875 (95% interval −1402 to +70); mean −846, SD 1061 (95% t-interval −1342 to −350); range −3199 to +513; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 7514.1 [6452.3–10579.6] | 3665.4 [2345.3–5605.8] | 3665.4 [2345.3–5605.8] |
| Avg departure delay (min; airport; lower) | 17.3 [15.1–21.1] | 6.6 [4.4–7.8] | 6.6 [4.4–7.8] |
| 95th-percentile departure delay (min; airport; lower) | 37.5 [34.2–41.1] | 18.2 [13.8–21.5] | 18.2 [13.8–21.5] |
| Departures 15+ min late (flights; airport; lower) | 105.0 [93.3–129.5] | 26.5 [6.5–30.0] | 26.5 [6.5–30.0] |
| Avg airborne holding (min; airport; lower) | 15.7 [13.0–21.1] | 5.5 [4.1–8.4] | 5.5 [4.1–8.4] |
| 95th-percentile airborne holding (min; airport; lower) | 35.0 [32.8–39.8] | 17.5 [13.8–23.0] | 17.5 [13.8–23.0] |
| Operations per hour (ops/hr; airport; higher) | 48.7 [47.6–49.2] | 60.5 [56.8–61.5] | 60.5 [56.8–61.5] |
| Flights operated (flights; airport; higher) | 384.5 [359.5–391.0] | 388.0 [358.0–401.0] | 388.0 [358.0–401.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 56.8 [55.3–58.2] | 33.0 [30.9–34.9] | 33.0 [30.9–34.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.4 [2.0–2.7] | 1.4 [1.0–1.8] | 1.4 [1.0–1.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 153.0 [132.8–185.8] | 30.5 [6.5–34.8] | 30.5 [6.5–34.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.5 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3815; 20 / 0 / 0 | −3815; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −10.9; 20 / 0 / 0 | −10.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −19.6; 20 / 0 / 0 | −19.6; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −78.5; 20 / 0 / 0 | −78.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −9.5; 20 / 0 / 0 | −9.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +12.1; 20 / 0 / 0 | +12.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +4.0; 11 / 9 / 0 | +4.0; 11 / 9 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −22.9; 20 / 0 / 0 | −22.9; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.0; 20 / 0 / 0 | −1.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −121.5; 20 / 0 / 0 | −121.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 9 / 0 / 11 | 0; 9 / 0 / 11 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −3815 (95% interval −4970 to −2841); mean −3835, SD 1657 (95% t-interval −4610 to −3061); range −7080 to −1340; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications + Divert long holds**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 15770.1 [14966.0–18548.0] | 13924.4 [11861.4–16226.4] | 8478.4 [7482.8–9680.3] |
| Avg departure delay (min; airport; lower) | 40.9 [37.9–44.3] | 34.7 [30.7–39.3] | 16.8 [15.8–21.1] |
| 95th-percentile departure delay (min; airport; lower) | 96.6 [93.5–102.2] | 60.5 [57.9–68.6] | 59.2 [56.1–66.5] |
| Departures 15+ min late (flights; airport; lower) | 126.5 [111.0–140.8] | 140.0 [123.0–158.0] | 66.0 [59.8–78.0] |
| Avg airborne holding (min; airport; lower) | 25.3 [23.6–28.6] | 26.9 [23.2–29.4] | 7.0 [5.9–8.8] |
| 95th-percentile airborne holding (min; airport; lower) | 55.0 [54.0–55.0] | 54.0 [52.8–55.0] | 20.0 [20.0–20.0] |
| Operations per hour (ops/hr; airport; higher) | 26.4 [25.6–27.1] | 41.1 [40.2–41.7] | 41.1 [40.1–41.7] |
| Flights operated (flights; airport; higher) | 327.0 [323.8–335.3] | 365.5 [356.5–373.3] | 332.5 [323.8–351.5] |
| Arrivals diverted away (flights; airport; lower) | 23.0 [20.0–26.0] | 4.5 [1.0–8.3] | 26.0 [22.8–32.3] |
| Peak risk index (0–100; airport; lower) | 64.5 [64.5–65.9] | 43.5 [42.9–44.9] | 43.5 [42.9–44.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.7 [4.3–4.9] | 3.6 [3.1–3.7] | 3.3 [3.0–3.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 232.0 [214.0–247.5] | 187.5 [167.0–208.5] | 101.5 [94.0–118.8] |
| Diversions, all airports (flights; network; lower) | 26.5 [21.0–31.5] | 4.5 [1.0–8.3] | 26.0 [22.8–32.3] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.0 [6.8–9.0] | 3.0 [2.0–4.0] | 1.0 [0.0–2.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −8027; 20 / 0 / 0 | −1712; 16 / 1 / 3 | −5908; 20 / 0 / 0 |
| Avg departure delay (airport) | −22.8; 20 / 0 / 0 | −4.8; 20 / 0 / 0 | −17.6; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −37.2; 20 / 0 / 0 | −35.8; 20 / 0 / 0 | −1.2; 15 / 2 / 3 |
| Departures 15+ min late (airport) | −54.0; 20 / 0 / 0 | +16.0; 4 / 16 / 0 | −68.5; 20 / 0 / 0 |
| Avg airborne holding (airport) | −18.3; 20 / 0 / 0 | +0.1; 9 / 10 / 1 | −19.2; 20 / 0 / 0 |
| 95th-percentile airborne holding (airport) | −35.0; 20 / 0 / 0 | −1.0; 11 / 1 / 8 | −34.0; 20 / 0 / 0 |
| Operations per hour (airport) | +14.7; 20 / 0 / 0 | +14.7; 20 / 0 / 0 | 0; 0 / 2 / 18 |
| Flights operated (airport) | +8.0; 13 / 6 / 1 | +39.0; 19 / 1 / 0 | −28.0; 1 / 19 / 0 |
| Arrivals diverted away (airport) | +3.0; 2 / 17 / 1 | −18.5; 20 / 0 / 0 | +22.0; 0 / 20 / 0 |
| Peak risk index (airport) | −21.1; 20 / 0 / 0 | −21.1; 20 / 0 / 0 | 0; 2 / 2 / 16 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.5; 20 / 0 / 0 | −1.2; 20 / 0 / 0 | −0.2; 17 / 0 / 3 |
| Departures 15+ min late, all airports (network) | −124.5; 20 / 0 / 0 | −48.5; 20 / 0 / 0 | −81.0; 20 / 0 / 0 |
| Diversions, all airports (network) | +1.0; 8 / 12 / 0 | −20.5; 20 / 0 / 0 | +22.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −7.0; 20 / 0 / 0 | −5.0; 19 / 1 / 0 | −2.5; 17 / 1 / 2 |

AeroFlo vs no response, score: median −8027 (95% interval −8711 to −6671); mean −7924, SD 1883 (95% t-interval −8804 to −7044); range −11912 to −4272; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 9335.5 [7582.2–12257.3] | 5137.8 [4195.9–6433.6] | 4302.2 [3267.7–6025.4] |
| Avg departure delay (min; airport; lower) | 23.3 [19.4–28.0] | 10.0 [8.2–13.3] | 9.2 [7.2–11.2] |
| 95th-percentile departure delay (min; airport; lower) | 45.8 [41.3–50.0] | 24.2 [20.2–30.2] | 24.6 [19.7–29.5] |
| Departures 15+ min late (flights; airport; lower) | 119.0 [106.5–149.3] | 58.0 [39.3–91.3] | 56.0 [27.5–70.8] |
| Avg airborne holding (min; airport; lower) | 16.9 [13.3–25.6] | 8.3 [6.2–10.2] | 6.7 [4.9–10.0] |
| 95th-percentile airborne holding (min; airport; lower) | 38.0 [32.8–48.0] | 21.5 [18.8–27.3] | 23.0 [16.5–29.3] |
| Operations per hour (ops/hr; airport; higher) | 48.1 [46.8–48.7] | 58.0 [54.9–58.6] | 58.9 [56.3–59.6] |
| Flights operated (flights; airport; higher) | 382.5 [370.8–388.0] | 374.5 [364.3–384.3] | 377.0 [366.3–386.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 32.0 [31.2–33.6] | 27.6 [25.8–29.7] | 27.0 [25.1–29.5] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.9 [2.5–3.2] | 2.0 [1.5–2.5] | 1.7 [1.3–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 171.5 [149.8–198.0] | 71.0 [48.3–120.0] | 64.5 [37.8–88.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −5136; 20 / 0 / 0 | −3887; 20 / 0 / 0 | −1158; 14 / 5 / 1 |
| Avg departure delay (airport) | −12.7; 20 / 0 / 0 | −11.7; 20 / 0 / 0 | −1.2; 17 / 3 / 0 |
| 95th-percentile departure delay (airport) | −22.3; 20 / 0 / 0 | −20.8; 20 / 0 / 0 | −1.3; 13 / 6 / 1 |
| Departures 15+ min late (airport) | −73.0; 20 / 0 / 0 | −58.5; 20 / 0 / 0 | −9.5; 17 / 2 / 1 |
| Avg airborne holding (airport) | −10.1; 20 / 0 / 0 | −9.1; 20 / 0 / 0 | −0.9; 15 / 5 / 0 |
| 95th-percentile airborne holding (airport) | −18.5; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | −0.5; 10 / 9 / 1 |
| Operations per hour (airport) | +11.0; 20 / 0 / 0 | +10.1; 20 / 0 / 0 | +1.0; 18 / 0 / 2 |
| Flights operated (airport) | −1.0; 10 / 10 / 0 | −7.5; 8 / 11 / 1 | −2.0; 9 / 10 / 1 |
| Arrivals diverted away (airport) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −5.0; 20 / 0 / 0 | −4.4; 20 / 0 / 0 | −0.6; 13 / 1 / 6 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −0.9; 20 / 0 / 0 | −0.3; 18 / 0 / 2 |
| Departures 15+ min late, all airports (network) | −108.0; 20 / 0 / 0 | −92.5; 19 / 1 / 0 | −15.5; 16 / 3 / 1 |
| Diversions, all airports (network) | 0; 4 / 0 / 16 | 0; 4 / 0 / 16 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 13 / 1 / 6 | −1.0; 13 / 0 / 7 | 0; 0 / 2 / 18 |

AeroFlo vs no response, score: median −5136 (95% interval −6023 to −4379); mean −5113, SD 1793 (95% t-interval −5951 to −4275); range −8630 to −1698; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **No response**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, but no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Activate backup communications was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: No response | Exploratory: Activate backup communications |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 14360.1 [12809.7–16361.0] | 13716.7 [11852.1–15636.4] | 14360.1 [12809.7–16361.0] | 14160.2 [13213.2–16012.2] |
| Avg departure delay (min; airport; lower) | 33.4 [30.2–35.8] | 31.3 [26.6–35.6] | 33.4 [30.2–35.8] | 33.3 [28.4–35.1] |
| 95th-percentile departure delay (min; airport; lower) | 66.3 [60.8–71.3] | 57.0 [54.6–63.8] | 66.3 [60.8–71.3] | 61.7 [58.0–68.3] |
| Departures 15+ min late (flights; airport; lower) | 133.5 [114.8–144.5] | 126.5 [108.3–141.8] | 133.5 [114.8–144.5] | 132.5 [112.5–143.8] |
| Avg airborne holding (min; airport; lower) | 26.9 [23.3–29.6] | 24.0 [22.8–27.0] | 26.9 [23.3–29.6] | 25.8 [23.9–27.7] |
| 95th-percentile airborne holding (min; airport; lower) | 55.0 [53.8–55.0] | 54.5 [53.8–55.0] | 55.0 [53.8–55.0] | 54.0 [54.0–55.0] |
| Operations per hour (ops/hr; airport; higher) | 39.3 [37.2–40.3] | 42.8 [40.0–43.8] | 39.3 [37.2–40.3] | 40.5 [38.0–41.5] |
| Flights operated (flights; airport; higher) | 358.0 [345.3–363.3] | 366.5 [351.0–373.0] | 358.0 [345.3–363.3] | 356.0 [346.8–362.0] |
| Arrivals diverted away (flights; airport; lower) | 11.5 [8.5–16.3] | 6.5 [2.8–10.3] | 11.5 [8.5–16.3] | 11.0 [6.5–13.5] |
| Peak risk index (0–100; airport; lower) | 61.2 [60.4–62.6] | 45.9 [45.5–47.5] | 61.2 [60.4–62.6] | 52.5 [51.4–53.8] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.4 [2.1–2.6] | 2.3 [2.0–2.5] | 2.4 [2.1–2.6] | 2.3 [2.1–2.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 167.0 [139.8–173.5] | 164.0 [138.5–179.5] | 167.0 [139.8–173.5] | 168.5 [142.5–180.5] |
| Diversions, all airports (flights; network; lower) | 11.5 [8.5–16.3] | 6.5 [2.8–10.3] | 11.5 [8.5–16.3] | 11.0 [6.5–13.5] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.5 [1.0–4.0] | 2.0 [1.0–2.3] | 2.5 [1.0–4.0] | 2.0 [1.0–3.3] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +86; 7 / 8 / 5 | −654; 12 / 3 / 5 |
| Avg departure delay (airport) | −1.5; 12 / 8 / 0 | −0.9; 16 / 4 / 0 |
| 95th-percentile departure delay (airport) | −2.7; 18 / 1 / 1 | −7.0; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −0.5; 10 / 9 / 1 | −0.5; 10 / 9 / 1 |
| Avg airborne holding (airport) | −1.6; 12 / 8 / 0 | −1.1; 12 / 6 / 2 |
| 95th-percentile airborne holding (airport) | 0; 3 / 3 / 14 | 0; 7 / 2 / 11 |
| Operations per hour (airport) | +1.2; 20 / 0 / 0 | +3.5; 20 / 0 / 0 |
| Flights operated (airport) | −0.5; 9 / 10 / 1 | +9.0; 14 / 4 / 2 |
| Arrivals diverted away (airport) | −2.0; 17 / 0 / 3 | −5.0; 20 / 0 / 0 |
| Peak risk index (airport) | −8.8; 20 / 0 / 0 | −15.2; 20 / 0 / 0 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 0 / 0 / 20 | −0.1; 8 / 0 / 12 |
| Departures 15+ min late, all airports (network) | +2.5; 9 / 11 / 0 | +3.5; 8 / 12 / 0 |
| Diversions, all airports (network) | −2.0; 17 / 0 / 3 | −5.0; 20 / 0 / 0 |
| Other airports with peak delay over 15 min (network) | −0.5; 10 / 5 / 5 | −1.0; 12 / 4 / 4 |

Exploratory candidate vs no response, score: median +86 (95% interval −1031 to +781); mean −4, SD 1555 (95% t-interval −731 to +723); range −2965 to +2591; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway B (parallel, south)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Ground stop (focus-airport-bound) was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Ground stop (focus-airport-bound) |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1645.6 [1079.7–2187.4] | 1645.6 [1079.7–2187.4] | 1645.6 [1079.7–2187.4] | 1977.6 [1434.7–5162.3] |
| Avg departure delay (min; airport; lower) | 4.5 [3.6–5.2] | 4.5 [3.6–5.2] | 4.5 [3.6–5.2] | 5.6 [4.0–6.0] |
| 95th-percentile departure delay (min; airport; lower) | 14.9 [13.2–19.1] | 14.9 [13.2–19.1] | 14.9 [13.2–19.1] | 19.3 [14.1–22.4] |
| Departures 15+ min late (flights; airport; lower) | 9.5 [6.8–21.0] | 9.5 [6.8–21.0] | 9.5 [6.8–21.0] | 20.0 [8.8–27.5] |
| Avg airborne holding (min; airport; lower) | 2.8 [1.5–4.0] | 2.8 [1.5–4.0] | 2.8 [1.5–4.0] | 2.2 [1.4–3.1] |
| 95th-percentile airborne holding (min; airport; lower) | 10.0 [6.8–13.5] | 10.0 [6.8–13.5] | 10.0 [6.8–13.5] | 9.0 [6.8–11.3] |
| Operations per hour (ops/hr; airport; higher) | 61.6 [57.2–62.9] | 61.6 [57.2–62.9] | 61.6 [57.2–62.9] | 61.3 [57.3–62.9] |
| Flights operated (flights; airport; higher) | 371.0 [356.0–398.0] | 371.0 [356.0–398.0] | 371.0 [356.0–398.0] | 376.5 [353.8–386.8] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 21.2 [15.4–23.3] | 21.2 [15.4–23.3] | 21.2 [15.4–23.3] | 19.8 [15.3–22.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.5 [1.1–1.6] | 1.5 [1.1–1.6] | 1.5 [1.1–1.6] | 2.5 [1.8–2.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 11.5 [6.8–24.0] | 11.5 [6.8–24.0] | 11.5 [6.8–24.0] | 34.5 [20.0–41.8] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +415; 3 / 16 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.9; 5 / 15 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +2.9; 3 / 17 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | +6.5; 3 / 15 / 2 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −0.3; 12 / 5 / 3 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −0.5; 10 / 5 / 5 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | 0; 3 / 8 / 9 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −1.0; 10 / 10 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 7 / 4 / 9 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +0.8; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +17.5; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 4 / 15 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +415 (95% interval +119 to +1229); mean +1036, SD 1653 (95% t-interval +263 to +1808); range −904 to +4345; n = 20.

## Airport profile

LaGuardia (LGA), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4/22, 13/31. Modeled hourly rate 40 (synthetic). Synthetic: flows 22 / 31 flow / 4 / 13 flow; runway-loss shares 4/22 28%, 13/31 30%; metro neighbours JFK, EWR.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus LGA
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport LGA; default model assumptions.
- Outputs: `docs/benchmark/LGA/README.md`, `docs/benchmark/LGA/results.json`, `docs/benchmark/LGA/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
