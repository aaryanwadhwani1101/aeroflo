# AeroFlo benchmark: IAH

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20 --focus IAH` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, commit d5405d8 (uncommitted changes), code fingerprint `79b9260a082942f6`.

## At a glance

Changes are the response minus no response on the same seed, in weighted flight-minutes: **negative is better**. The choice was made on the selection and validation seeds; the benchmark column is the test, on 20 other seeds. Where AeroFlo chose no response, the closest candidate was run anyway and is marked exploratory.

| Disruption | AeroFlo's choice | No-response score (median) | Selection seed | Validation median | Benchmark median (95% interval) | Median % change | Improved / worse / unchanged | Verdict on the benchmark seeds |
|---|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 1049 | +3579 | −140 | **+177** (−261 to +1502) | +14% | 8 / 10 / 2 | Worsened in the tested simulations |
| Runway closure | No response<br>_exploratory: Runway configuration change_ | 700 | +32 | −4 | **+206** (0 to +2093) | +45% | 0 / 12 / 8 | Worsened in the tested simulations |
| Tower communications loss | Activate backup communications | 2786 | −958 | −1876 | **−1330** (−1992 to −828) | −56% | 16 / 4 / 0 | Mixed results |
| Regional / total comms collapse | Activate backup communications | 12321 | −6705 | −7461 | **−7000** (−7360 to −6478) | −57% | 20 / 0 / 0 | Consistently improved in the tested simulations |
| Data-feed outage | Manual coordination procedures | 3391 | −1183 | −1426 | **−1437** (−2002 to −367) | −49% | 15 / 4 / 1 | Mixed results |
| Power failure cascade | Manual coordination procedures + Activate backup communications | 6690 | −1137 | −2106 | **−1287** (−1721 to −192) | −21% | 14 / 3 / 3 | Mixed results |
| Surface incident / taxiway blockage | No response<br>_exploratory: Increase spacing_ | 1171 | +1525 | +180 | **+551** (+127 to +1587) | +58% | 0 / 20 / 0 | Worsened in the tested simulations |

## Weak, mixed or surprising results

- Severe weather: AeroFlo chose Runway configuration change, but the benchmark verdict is "Worsened in the tested simulations" (8 of 20 seeds improved, 10 got worse).
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Severe weather: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 12 got worse).
- Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (12 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (16 of 20 seeds improved, 4 got worse).
- Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Regional / total comms collapse: AeroFlo's choice makes avg departure delay, all airports (network) worse on 11 of 20 seeds.
- Regional / total comms collapse: AeroFlo's choice makes departures 15+ min late, all airports (network) worse on 11 of 20 seeds.
- Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (15 of 20 seeds improved, 4 got worse).
- Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- Power failure cascade: AeroFlo chose Manual coordination procedures + Activate backup communications, but the benchmark verdict is "Mixed results" (14 of 20 seeds improved, 3 got worse).
- Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 20 got worse).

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
| Disruption score (weighted min; airport; lower) | 1048.7 [609.6–1314.9] | 10023.8 [9223.7–11796.2] | 1319.8 [752.9–2710.1] |
| Avg departure delay (min; airport; lower) | 4.2 [2.7–5.2] | 12.8 [11.6–14.8] | 3.2 [2.0–3.9] |
| 95th-percentile departure delay (min; airport; lower) | 13.3 [8.8–16.9] | 63.6 [58.6–72.6] | 11.1 [7.2–13.4] |
| Departures 15+ min late (flights; airport; lower) | 3.0 [0.0–14.8] | 38.5 [35.5–54.5] | 1.0 [0.0–4.8] |
| Avg airborne holding (min; airport; lower) | 0.2 [0.1–0.6] | 0.5 [0.3–0.7] | 0.1 [0.1–0.2] |
| 95th-percentile airborne holding (min; airport; lower) | 2.0 [1.0–4.3] | 3.0 [2.0–4.0] | 1.0 [0.8–2.0] |
| Operations per hour (ops/hr; airport; higher) | 77.4 [72.9–80.8] | 75.4 [70.0–77.5] | 77.7 [73.4–81.0] |
| Flights operated (flights; airport; higher) | 424.0 [406.5–434.0] | 406.0 [396.8–418.3] | 417.0 [403.5–431.3] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 21.0 [16.0–24.2] | 21.0 [16.0–24.2] | 15.7 [13.5–18.7] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 5590.5 [4885.5–6069.8] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.8 [1.1–2.1] | 5.0 [4.5–5.8] | 1.3 [1.0–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 3.0 [0.0–17.3] | 90.5 [80.5–106.3] | 1.0 [0.0–5.0] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 4.0 [2.8–4.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | +177; 8 / 10 / 2 | +9120; 0 / 20 / 0 | −8345; 20 / 0 / 0 |
| Avg departure delay (airport) | −1.1; 18 / 0 / 2 | +9.2; 0 / 20 / 0 | −10.1; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −1.5; 17 / 0 / 3 | +53.8; 0 / 20 / 0 | −56.0; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −1.0; 11 / 0 / 9 | +35.0; 0 / 20 / 0 | −36.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −0.1; 11 / 1 / 8 | +0.2; 4 / 15 / 1 | −0.4; 19 / 0 / 1 |
| 95th-percentile airborne holding (airport) | −1.0; 15 / 1 / 4 | +1.0; 3 / 13 / 4 | −2.0; 19 / 0 / 1 |
| Operations per hour (airport) | −0.1; 9 / 10 / 1 | −3.1; 0 / 20 / 0 | +3.1; 20 / 0 / 0 |
| Flights operated (airport) | −5.0; 8 / 11 / 1 | −14.0; 2 / 17 / 1 | +8.5; 15 / 5 / 0 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −2.8; 19 / 0 / 1 | 0; 3 / 0 / 17 | −2.8; 18 / 1 / 1 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | +5590.5; 0 / 20 / 0 | −5590.5; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −0.4; 14 / 0 / 6 | +3.5; 0 / 20 / 0 | −3.6; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −1.0; 13 / 0 / 7 | +79.5; 0 / 20 / 0 | −87.0; 20 / 0 / 0 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | +4.0; 0 / 20 / 0 | −4.0; 20 / 0 / 0 |

AeroFlo vs no response, score: median +177 (95% interval −261 to +1502); mean +894, SD 1662 (95% t-interval +118 to +1671); range −1049 to +4165; n = 20.

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"8L/26R","r2":"None"}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Runway configuration change was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Runway configuration change |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 699.9 [472.7–876.7] | 1360.9 [679.2–2796.0] | 699.9 [472.7–876.7] | 1360.9 [679.2–2796.0] |
| Avg departure delay (min; airport; lower) | 3.1 [2.0–3.8] | 3.0 [2.0–3.7] | 3.1 [2.0–3.8] | 3.0 [2.0–3.7] |
| 95th-percentile departure delay (min; airport; lower) | 11.0 [7.4–13.6] | 10.3 [7.1–13.0] | 11.0 [7.4–13.6] | 10.3 [7.1–13.0] |
| Departures 15+ min late (flights; airport; lower) | 1.0 [0.0–4.5] | 1.0 [0.0–3.3] | 1.0 [0.0–4.5] | 1.0 [0.0–3.3] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] | 0.1 [0.1–0.1] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [1.0–1.0] | 1.0 [0.0–1.0] | 1.0 [1.0–1.0] | 1.0 [0.0–1.0] |
| Operations per hour (ops/hr; airport; higher) | 80.7 [75.6–83.2] | 80.0 [75.5–83.3] | 80.7 [75.6–83.2] | 80.0 [75.5–83.3] |
| Flights operated (flights; airport; higher) | 422.5 [405.8–436.5] | 417.0 [409.0–431.0] | 422.5 [405.8–436.5] | 417.0 [409.0–431.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 7.8 [6.6–10.1] | 7.8 [6.6–9.6] | 7.8 [6.6–10.1] | 7.8 [6.6–9.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 1.4 [1.0–1.6] | 1.4 [1.0–1.6] | 1.4 [1.0–1.6] | 1.4 [1.0–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.5 [0.0–5.3] | 1.0 [0.0–3.3] | 1.5 [0.0–5.3] | 1.0 [0.0–3.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +206; 0 / 12 / 8 | +206; 0 / 12 / 8 |
| Avg departure delay (airport) | −0.1; 10 / 1 / 9 | −0.1; 10 / 1 / 9 |
| 95th-percentile departure delay (airport) | −0.1; 10 / 0 / 10 | −0.1; 10 / 0 / 10 |
| Departures 15+ min late (airport) | 0; 6 / 0 / 14 | 0; 6 / 0 / 14 |
| Avg airborne holding (airport) | 0; 0 / 1 / 19 | 0; 0 / 1 / 19 |
| 95th-percentile airborne holding (airport) | 0; 4 / 1 / 15 | 0; 4 / 1 / 15 |
| Operations per hour (airport) | −0.2; 7 / 10 / 3 | −0.2; 7 / 10 / 3 |
| Flights operated (airport) | −2.0; 7 / 12 / 1 | −2.0; 7 / 12 / 1 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | 0; 5 / 2 / 13 | 0; 5 / 2 / 13 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 1 / 0 / 19 | −0.1; 1 / 0 / 19 |
| Departures 15+ min late, all airports (network) | 0; 9 / 0 / 11 | 0; 9 / 0 / 11 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +206 (95% interval 0 to +2093); mean +1169, SD 1514 (95% t-interval +461 to +1876); range −29 to +4573; n = 20.

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2785.9 [2025.1–3221.7] | 1365.6 [828.3–1979.9] | 1365.6 [828.3–1979.9] |
| Avg departure delay (min; airport; lower) | 9.8 [7.2–11.5] | 4.3 [2.8–5.4] | 4.3 [2.8–5.4] |
| 95th-percentile departure delay (min; airport; lower) | 34.3 [26.2–39.4] | 16.7 [9.1–18.3] | 16.7 [9.1–18.3] |
| Departures 15+ min late (flights; airport; lower) | 60.0 [39.0–67.0] | 16.5 [0.8–32.8] | 16.5 [0.8–32.8] |
| Avg airborne holding (min; airport; lower) | 2.0 [1.5–2.6] | 0.1 [0.1–0.2] | 0.1 [0.1–0.2] |
| 95th-percentile airborne holding (min; airport; lower) | 11.0 [10.0–15.8] | 1.0 [0.8–2.0] | 1.0 [0.8–2.0] |
| Operations per hour (ops/hr; airport; higher) | 77.2 [73.0–78.7] | 85.1 [78.6–86.4] | 85.1 [78.6–86.4] |
| Flights operated (flights; airport; higher) | 420.5 [402.3–437.3] | 427.0 [402.8–440.0] | 427.0 [402.8–440.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 58.9 [53.2–61.8] | 35.1 [31.6–38.4] | 35.1 [31.6–38.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.1 [3.1–4.5] | 2.2 [1.5–2.7] | 2.2 [1.5–2.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 99.0 [64.0–113.5] | 17.5 [1.5–36.3] | 17.5 [1.5–36.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1330; 16 / 4 / 0 | −1330; 16 / 4 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.3; 20 / 0 / 0 | −5.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −19.3; 20 / 0 / 0 | −19.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −35.5; 20 / 0 / 0 | −35.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −10.5; 20 / 0 / 0 | −10.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +7.3; 20 / 0 / 0 | +7.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +2.0; 11 / 8 / 1 | +2.0; 11 / 8 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −23.1; 20 / 0 / 0 | −23.1; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −69.5; 20 / 0 / 0 | −69.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 0 / 19 | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −1330 (95% interval −1992 to −828); mean −1122, SD 1096 (95% t-interval −1635 to −610); range −2647 to +920; n = 20.

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's choice: **Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 12320.5 [11207.2–12950.0] | 6095.1 [5150.4–7095.8] | 5208.5 [4053.6–6078.4] |
| Avg departure delay (min; airport; lower) | 32.0 [29.1–38.9] | 20.6 [16.3–23.0] | 18.0 [13.3–20.8] |
| 95th-percentile departure delay (min; airport; lower) | 104.0 [95.3–107.8] | 58.5 [50.5–66.3] | 53.0 [44.9–61.2] |
| Departures 15+ min late (flights; airport; lower) | 103.5 [92.8–115.5] | 96.5 [78.5–107.0] | 94.0 [70.8–101.8] |
| Avg airborne holding (min; airport; lower) | 12.7 [10.9–13.9] | 4.9 [3.5–6.5] | 4.1 [2.5–4.8] |
| 95th-percentile airborne holding (min; airport; lower) | 52.5 [49.0–54.0] | 22.5 [17.0–29.0] | 19.0 [13.8–24.3] |
| Operations per hour (ops/hr; airport; higher) | 43.4 [42.0–44.2] | 67.4 [65.6–68.7] | 69.4 [67.5–70.8] |
| Flights operated (flights; airport; higher) | 398.0 [382.3–410.8] | 423.5 [411.0–436.0] | 421.0 [409.0–436.5] |
| Arrivals diverted away (flights; airport; lower) | 12.5 [12.0–16.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 74.2 [70.6–75.1] | 49.6 [46.9–51.0] | 47.7 [43.4–49.9] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.8 [4.5–5.3] | 5.5 [4.7–6.2] | 5.1 [4.3–5.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 138.5 [130.0–150.0] | 155.5 [129.3–171.5] | 146.0 [114.3–161.5] |
| Diversions, all airports (flights; network; lower) | 12.5 [12.0–16.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 5.0 [3.0–7.0] | 1.0 [0.0–2.3] | 1.0 [0.8–2.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −7000; 20 / 0 / 0 | −6189; 20 / 0 / 0 | −852; 19 / 0 / 1 |
| Avg departure delay (airport) | −16.7; 20 / 0 / 0 | −14.1; 20 / 0 / 0 | −2.4; 20 / 0 / 0 |
| 95th-percentile departure delay (airport) | −49.8; 20 / 0 / 0 | −44.7; 20 / 0 / 0 | −5.2; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −14.0; 16 / 2 / 2 | −10.0; 16 / 4 / 0 | −6.0; 16 / 3 / 1 |
| Avg airborne holding (airport) | −9.1; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | −1.4; 18 / 2 / 0 |
| 95th-percentile airborne holding (airport) | −31.5; 20 / 0 / 0 | −29.5; 20 / 0 / 0 | −4.0; 18 / 1 / 1 |
| Operations per hour (airport) | +26.4; 20 / 0 / 0 | +24.6; 20 / 0 / 0 | +2.0; 20 / 0 / 0 |
| Flights operated (airport) | +26.0; 18 / 2 / 0 | +24.0; 15 / 5 / 0 | +3.0; 13 / 7 / 0 |
| Arrivals diverted away (airport) | −12.5; 20 / 0 / 0 | −12.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −25.0; 20 / 0 / 0 | −24.3; 20 / 0 / 0 | −0.8; 12 / 5 / 3 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +0.4; 8 / 11 / 1 | +0.8; 3 / 16 / 1 | −0.4; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | +6.0; 9 / 11 / 0 | +9.5; 5 / 14 / 1 | −9.0; 18 / 2 / 0 |
| Diversions, all airports (network) | −12.5; 20 / 0 / 0 | −12.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −3.5; 20 / 0 / 0 | −3.0; 18 / 1 / 1 | 0; 9 / 6 / 5 |

AeroFlo vs no response, score: median −7000 (95% interval −7360 to −6478); mean −7074, SD 695 (95% t-interval −7399 to −6750); range −8933 to −6130; n = 20.

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's choice: **Manual coordination procedures**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 3391.0 [2356.8–3733.3] | 1788.6 [1319.0–2674.4] | 1788.6 [1319.0–2674.4] |
| Avg departure delay (min; airport; lower) | 12.6 [9.3–14.6] | 5.9 [4.0–7.2] | 5.9 [4.0–7.2] |
| 95th-percentile departure delay (min; airport; lower) | 42.3 [33.8–49.1] | 19.1 [13.4–24.3] | 19.1 [13.4–24.3] |
| Departures 15+ min late (flights; airport; lower) | 70.5 [52.0–79.8] | 30.0 [6.3–51.3] | 30.0 [6.3–51.3] |
| Avg airborne holding (min; airport; lower) | 1.8 [1.1–2.5] | 0.2 [0.1–0.3] | 0.2 [0.1–0.3] |
| 95th-percentile airborne holding (min; airport; lower) | 11.0 [8.0–16.0] | 2.0 [1.0–2.3] | 2.0 [1.0–2.3] |
| Operations per hour (ops/hr; airport; higher) | 75.2 [72.4–76.3] | 81.8 [76.7–84.2] | 81.8 [76.7–84.2] |
| Flights operated (flights; airport; higher) | 420.5 [400.8–434.0] | 420.0 [402.5–427.5] | 420.0 [402.5–427.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 32.0 [27.5–37.1] | 12.8 [10.2–17.3] | 12.8 [10.2–17.3] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 4.6 [3.6–5.1] | 2.9 [1.8–3.3] | 2.9 [1.8–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 121.0 [90.3–137.3] | 36.0 [6.5–72.3] | 36.0 [6.5–72.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–1.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1437; 15 / 4 / 1 | −1437; 15 / 4 / 1 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −6.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −22.8; 20 / 0 / 0 | −22.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −35.5; 20 / 0 / 0 | −35.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.5; 20 / 0 / 0 | −1.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +6.4; 20 / 0 / 0 | +6.4; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −2.0; 7 / 11 / 2 | −2.0; 7 / 11 / 2 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −18.5; 20 / 0 / 0 | −18.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −65.5; 20 / 0 / 0 | −65.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 8 / 0 / 12 | 0; 8 / 0 / 12 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −1437 (95% interval −2002 to −367); mean −988, SD 1382 (95% t-interval −1634 to −342); range −2534 to +2800; n = 20.

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's choice: **Manual coordination procedures + Activate backup communications**. It cleared the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11 and lowered the score on the 8 validation seeds.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6689.7 [5985.4–8023.0] | 6489.6 [4465.9–7315.0] | 6489.6 [4465.9–7315.0] |
| Avg departure delay (min; airport; lower) | 19.4 [15.5–20.9] | 15.1 [12.6–17.1] | 15.1 [12.6–17.1] |
| 95th-percentile departure delay (min; airport; lower) | 58.5 [51.1–64.5] | 49.0 [42.4–54.6] | 49.0 [42.4–54.6] |
| Departures 15+ min late (flights; airport; lower) | 82.0 [75.5–93.3] | 73.5 [62.3–83.5] | 73.5 [62.3–83.5] |
| Avg airborne holding (min; airport; lower) | 9.1 [7.2–10.8] | 6.4 [4.2–8.2] | 6.4 [4.2–8.2] |
| 95th-percentile airborne holding (min; airport; lower) | 44.5 [40.8–48.0] | 34.0 [28.8–38.0] | 34.0 [28.8–38.0] |
| Operations per hour (ops/hr; airport; higher) | 64.5 [62.0–65.4] | 69.1 [66.3–70.8] | 69.1 [66.3–70.8] |
| Flights operated (flights; airport; higher) | 420.0 [407.5–435.0] | 419.5 [406.5–428.0] | 419.5 [406.5–428.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 66.5 [63.1–68.9] | 49.0 [47.0–52.4] | 49.0 [47.0–52.4] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 3.6 [3.2–4.3] | 3.3 [2.9–4.0] | 3.3 [2.9–4.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 121.0 [105.0–136.0] | 105.0 [92.3–119.5] | 105.0 [92.3–119.5] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.3] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.0 [0.0–2.0] | 0.0 [0.0–1.0] | 0.0 [0.0–1.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1287; 14 / 3 / 3 | −1287; 14 / 3 / 3 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | −4.0; 20 / 0 / 0 | −4.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | −9.7; 20 / 0 / 0 | −9.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −12.0; 20 / 0 / 0 | −12.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.5; 20 / 0 / 0 | −2.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | −9.0; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | +4.5; 20 / 0 / 0 | +4.5; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Flights operated (airport) | +1.0; 11 / 9 / 0 | +1.0; 11 / 9 / 0 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 5 / 0 / 15 | 0; 5 / 0 / 15 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −16.7; 20 / 0 / 0 | −16.7; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.3; 19 / 0 / 1 | −0.3; 19 / 0 / 1 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −16.0; 20 / 0 / 0 | −16.0; 20 / 0 / 0 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 5 / 0 / 15 | 0; 5 / 0 / 15 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 12 / 0 / 8 | −1.0; 12 / 0 / 8 | 0; 0 / 0 / 20 |

AeroFlo vs no response, score: median −1287 (95% interval −1721 to −192); mean −796, SD 1337 (95% t-interval −1421 to −171); range −2458 to +2099; n = 20.

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's choice: **No response**. It did not clear the screening threshold (3% and 60 weighted flight-minutes) on selection seed 11, and no candidate reliably lowered the score on the 8 validation seeds, so no response is preferred. Increase spacing was the closest, so it was evaluated as an exploratory candidate.

Median [quartiles] across seeds:

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response | Exploratory: Increase spacing |
|---|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1170.7 [819.9–1414.7] | 1170.7 [819.9–1414.7] | 1170.7 [819.9–1414.7] | 1974.9 [1216.5–2880.0] |
| Avg departure delay (min; airport; lower) | 5.1 [3.5–6.2] | 5.1 [3.5–6.2] | 5.1 [3.5–6.2] | 5.7 [3.8–6.7] |
| 95th-percentile departure delay (min; airport; lower) | 19.6 [11.8–23.0] | 19.6 [11.8–23.0] | 19.6 [11.8–23.0] | 21.5 [14.2–25.8] |
| Departures 15+ min late (flights; airport; lower) | 23.0 [4.0–36.3] | 23.0 [4.0–36.3] | 23.0 [4.0–36.3] | 27.5 [8.3–41.3] |
| Avg airborne holding (min; airport; lower) | 0.1 [0.0–0.1] | 0.1 [0.0–0.1] | 0.1 [0.0–0.1] | 0.1 [0.1–0.2] |
| 95th-percentile airborne holding (min; airport; lower) | 1.0 [0.0–1.3] | 1.0 [0.0–1.3] | 1.0 [0.0–1.3] | 1.0 [0.0–2.0] |
| Operations per hour (ops/hr; airport; higher) | 87.2 [80.4–89.0] | 87.2 [80.4–89.0] | 87.2 [80.4–89.0] | 86.5 [80.3–88.4] |
| Flights operated (flights; airport; higher) | 415.0 [404.0–430.5] | 415.0 [404.0–430.5] | 415.0 [404.0–430.5] | 419.0 [403.5–424.5] |
| Arrivals diverted away (flights; airport; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 11.1 [9.4–14.7] | 11.1 [9.4–14.7] | 11.1 [9.4–14.7] | 9.9 [8.1–12.6] |
| Ground delay at origin airports (min; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Avg departure delay, all airports (min; network; lower) | 2.8 [2.0–3.4] | 2.8 [2.0–3.4] | 2.8 [2.0–3.4] | 2.9 [2.2–3.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 30.5 [4.0–55.0] | 30.5 [4.0–55.0] | 30.5 [4.0–55.0] | 39.5 [9.8–63.3] |
| Diversions, all airports (flights; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] | 0.0 [0.0–0.0] |

Paired, same seed: median change; seeds improved / worse / unchanged:

| Measure | Exploratory candidate vs no response | Playbook vs no response |
|---|---|---|
| Disruption score (airport) | +551; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| Avg departure delay (airport) | +0.4; 0 / 20 / 0 | 0; 0 / 0 / 20 |
| 95th-percentile departure delay (airport) | +2.0; 0 / 19 / 1 | 0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | +2.5; 0 / 15 / 5 | 0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0; 0 / 2 / 18 | 0; 0 / 0 / 20 |
| 95th-percentile airborne holding (airport) | 0; 1 / 6 / 13 | 0; 0 / 0 / 20 |
| Operations per hour (airport) | −0.5; 1 / 18 / 1 | 0; 0 / 0 / 20 |
| Flights operated (airport) | −3.5; 9 / 10 / 1 | 0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Peak risk index (airport) | −2.0; 15 / 1 / 4 | 0; 0 / 0 / 20 |
| Ground delay at origin airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | +0.2; 0 / 18 / 2 | 0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +5.5; 1 / 15 / 4 | 0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0; 0 / 0 / 20 | 0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0; 1 / 0 / 19 | 0; 0 / 0 / 20 |

Exploratory candidate vs no response, score: median +551 (95% interval +127 to +1587); mean +946, SD 953 (95% t-interval +501 to +1392); range +70 to +3077; n = 20.

## Airport profile

Houston Intercontinental (IAH), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 8L/26R, 8R/26L, 9/27, 15L/33R, 15R/33L. Modeled hourly rate 70 (synthetic). Synthetic: flows 26 / 27 flow (west) / 8 / 9 flow (east); runway-loss shares 8L/26R 23%, 8R/26L 23%, 9/27 23%, 15L/33R 15%, 15R/33L 15%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus IAH
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); advisor method 3.0.0 (2026-12-19); code fingerprint `79b9260a082942f6` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; validation 51–58; benchmark 1001–1020 (n = 20). Horizon 360 min; focus airport IAH; default model assumptions.
- Outputs: `docs/benchmark/IAH/README.md`, `docs/benchmark/IAH/results.json`, `docs/benchmark/IAH/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The response is chosen on other seeds than it is tested on, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component measures are reported so readers can weigh them differently. A lower risk index is a change in a synthetic composite, not a safety result.
- Seven disruptions at eight airports are many comparisons. The intervals are not adjusted for that, so a few apparent effects can be chance.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
