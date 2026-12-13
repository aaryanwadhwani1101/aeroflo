# AeroFlo benchmark: IAH

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus IAH` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 14 / 5 / 1 |
| Tower communications loss | Activate backup communications | −54% | −56% | 16 / 4 / 0 | 0 / 0 / 20 |
| Regional / total comms collapse | Activate backup communications | −66% | −57% | 20 / 0 / 0 | 20 / 0 / 0 |
| Data-feed outage | Manual coordination procedures | −56% | −49% | 15 / 5 / 0 | 0 / 0 / 20 |
| Power failure cascade | Manual coordination procedures + Activate backup communications | −26% | −21% | 16 / 4 / 0 | 0 / 0 / 20 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: the advisor found no response that helps; nothing to evaluate.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 14 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Tower communications loss: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Regional / total comms collapse: AeroFlo's pick worsens avg departure delay, all airports (network) on 12 of 20 seeds (higher than no response).
- Regional / total comms collapse: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 11 of 20 seeds (higher than no response).
- Data-feed outage: AeroFlo's pick is better on average but worse than no response on 5 of 20 seeds.
- Data-feed outage: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- Power failure cascade: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- Power failure cascade: AeroFlo and the playbook are not distinguishable (0 better, 0 worse, 20 tied).
- Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.

## Design

- **Disruptions** (lab defaults; settings below and in `results.json`): Severe weather, Runway closure, Tower communications loss, Regional / total comms collapse, Data-feed outage, Power failure cascade, Surface incident / taxiway blockage.
- **Policies**: no response; a fixed rule-based playbook; and AeroFlo's pick, chosen by the in-app advisor on selection seed 11.
- **Playbook rules** (fixed in advance, start 10 min after onset): Weather → Ground delay program (+10 min); Airport surface → Runway configuration change (+10 min); Communications → Activate backup communications (+10 min); Data → Manual coordination procedures (+10 min); Infrastructure → Activate backup communications (+10 min) + Manual coordination procedures (+10 min).
- **Evaluation**: every policy runs the same scenario settings on the same 20 traffic seeds (1001–1020). None is the selection seed (11) or an in-app evaluation seed (101–132).
- **Reported**: per policy, mean ± standard deviation; median [min–max] across seeds. Paired differences use the same seed for both policies: median difference, a 95% t-interval for the mean difference, and the count of seeds better, worse and tied in each measure's own direction.
- **Disruption score** = departure delay + origin ground delay + 1.5 × airborne holding + 120 min per diversion + 120 min per flight not operated (vs no response). Lower is better. It is a composite; the individual measures are reported separately.

## Results

### Severe weather

Scenario: `weather`, starts at minute 30, lasts 120 min; parameters `{"type":"Thunderstorms","sev":0.7,"scope":"Metro area"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1147.2 ± 649.0; 1048.7 [300.0–2557.1] | 10474.3 ± 2181.5; 10023.8 [7224.1–15515.3] | 1147.2 ± 649.0; 1048.7 [300.0–2557.1] |
| Avg departure delay (min; airport; lower) | 4.4 ± 2.3; 4.2 [1.3–10.1] | 13.4 ± 2.3; 12.8 [10.5–20.1] | 4.4 ± 2.3; 4.2 [1.3–10.1] |
| 95th-pct departure delay (min; airport; lower) | 13.4 ± 6.1; 13.3 [3.9–26.4] | 65.6 ± 8.7; 63.6 [48.5–79.2] | 13.4 ± 6.1; 13.3 [3.9–26.4] |
| Departures 15+ min late (flights; airport; lower) | 14.2 ± 23.0; 3.0 [0.0–80.0] | 49.3 ± 23.1; 38.5 [31.0–116.0] | 14.2 ± 23.0; 3.0 [0.0–80.0] |
| Avg airborne holding (min; airport; lower) | 0.5 ± 0.6; 0.2 [0.0–1.9] | 0.6 ± 0.4; 0.5 [0.2–1.6] | 0.5 ± 0.6; 0.2 [0.0–1.9] |
| 95th-pct airborne holding (min; airport; lower) | 3.4 ± 3.5; 2.0 [0.0–12.0] | 3.7 ± 2.3; 3.0 [1.0–10.0] | 3.4 ± 3.5; 2.0 [0.0–12.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 77.3 ± 5.1; 77.4 [68.0–86.7] | 74.3 ± 4.9; 75.4 [66.3–82.6] | 77.3 ± 5.1; 77.4 [68.0–86.7] |
| Flights operated (flights; airport; higher) | 422.4 ± 23.3; 424.0 [371.0–465.0] | 407.7 ± 17.9; 406.0 [370.0–448.0] | 422.4 ± 23.3; 424.0 [371.0–465.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 21.2 ± 6.3; 21.0 [13.5–35.5] | 20.6 ± 5.6; 21.0 [13.5–30.8] | 21.2 ± 6.3; 21.0 [13.5–35.5] |
| Avg departure delay, all airports (min; network; lower) | 1.8 ± 0.9; 1.8 [0.7–3.8] | 5.3 ± 1.1; 5.0 [4.1–8.4] | 1.8 ± 0.9; 1.8 [0.7–3.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 18.1 ± 31.5; 3.0 [0.0–105.0] | 101.2 ± 33.7; 90.5 [68.0–206.0] | 18.1 ± 31.5; 3.0 [0.0–105.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 3.8 ± 2.0; 4.0 [1.0–10.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 5503.6 ± 1105.5; 5590.5 [3336.0–7457.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +9120.5; 0 / 20 / 0 | −9120.5; 20 / 0 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | +9.2; 0 / 20 / 0 | −9.2; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | +53.8; 0 / 20 / 0 | −53.8; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | +35.0; 0 / 20 / 0 | −35.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | +0.2; 4 / 16 / 0 | −0.2; 16 / 4 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | +1.0; 3 / 13 / 4 | −1.0; 13 / 3 / 4 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −3.1; 0 / 20 / 0 | +3.1; 20 / 0 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −14.0; 2 / 17 / 1 | +14.0; 17 / 2 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 0 / 17 | 0.0; 0 / 3 / 17 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | +3.5; 0 / 20 / 0 | −3.5; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | +79.5; 0 / 20 / 0 | −79.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +4.0; 0 / 20 / 0 | −4.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +5590.5; 0 / 20 / 0 | −5590.5; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"8L/26R","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 744.2 ± 340.4; 699.9 [302.9–1653.3] | 1912.7 ± 1640.5; 1360.9 [302.9–5940.6] | 744.2 ± 340.4; 699.9 [302.9–1653.3] |
| Avg departure delay (min; airport; lower) | 3.2 ± 1.4; 3.1 [1.3–6.9] | 3.1 ± 1.4; 3.0 [1.3–6.7] | 3.2 ± 1.4; 3.1 [1.3–6.9] |
| 95th-pct departure delay (min; airport; lower) | 11.0 ± 5.2; 11.0 [3.6–25.1] | 10.6 ± 5.1; 10.3 [3.6–24.4] | 11.0 ± 5.2; 11.0 [3.6–25.1] |
| Departures 15+ min late (flights; airport; lower) | 6.3 ± 13.6; 1.0 [0.0–58.0] | 5.3 ± 13.0; 1.0 [0.0–57.0] | 6.3 ± 13.6; 1.0 [0.0–58.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.1 [0.0–0.3] | 0.1 ± 0.1; 0.1 [0.0–0.2] | 0.1 ± 0.1; 0.1 [0.0–0.3] |
| 95th-pct airborne holding (min; airport; lower) | 0.9 ± 0.6; 1.0 [0.0–2.0] | 0.8 ± 0.6; 1.0 [0.0–2.0] | 0.9 ± 0.6; 1.0 [0.0–2.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 80.0 ± 4.8; 80.7 [73.5–88.1] | 79.7 ± 4.8; 80.0 [73.6–87.3] | 80.0 ± 4.8; 80.7 [73.5–88.1] |
| Flights operated (flights; airport; higher) | 422.1 ± 22.2; 422.5 [380.0–458.0] | 417.1 ± 15.8; 417.0 [390.0–443.0] | 422.1 ± 22.2; 422.5 [380.0–458.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 8.4 ± 2.6; 7.8 [4.4–13.8] | 8.3 ± 2.5; 7.8 [4.4–13.8] | 8.4 ± 2.6; 7.8 [4.4–13.8] |
| Avg departure delay, all airports (min; network; lower) | 1.4 ± 0.6; 1.4 [0.7–3.0] | 1.4 ± 0.6; 1.4 [0.7–2.9] | 1.4 ± 0.6; 1.4 [0.7–3.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 8.4 ± 21.1; 1.5 [0.0–93.0] | 7.0 ± 19.6; 1.0 [0.0–87.0] | 8.4 ± 21.1; 1.5 [0.0–93.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +206.4; 5 / 14 / 1 | −206.4; 14 / 5 / 1 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −0.1; 15 / 4 / 1 | +0.1; 4 / 15 / 1 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −0.1; 11 / 1 / 8 | +0.1; 1 / 11 / 8 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 6 / 0 / 14 | 0.0; 0 / 6 / 14 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −0.0; 11 / 8 / 1 | +0.0; 8 / 11 / 1 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 1 / 15 | 0.0; 1 / 4 / 15 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −0.2; 7 / 12 / 1 | +0.2; 12 / 7 / 1 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −2.0; 7 / 12 / 1 | +2.0; 12 / 7 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 5 / 3 / 12 | 0.0; 3 / 5 / 12 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.1; 17 / 2 / 1 | +0.1; 2 / 17 / 1 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 9 / 0 / 11 | 0.0; 0 / 9 / 11 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **Activate backup communications** (−54% score on its selection seed; −56% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2758.1 ± 921.6; 2785.9 [1206.9–4587.3] | 1635.6 ± 1204.4; 1365.6 [349.2–5242.8] | 1635.6 ± 1204.4; 1365.6 [349.2–5242.8] |
| Avg departure delay (min; airport; lower) | 9.6 ± 3.3; 9.8 [3.6–16.0] | 4.3 ± 2.0; 4.3 [1.4–8.3] | 4.3 ± 2.0; 4.3 [1.4–8.3] |
| 95th-pct departure delay (min; airport; lower) | 32.9 ± 9.5; 34.3 [15.8–49.2] | 15.1 ± 7.0; 16.7 [4.1–31.8] | 15.1 ± 7.0; 16.7 [4.1–31.8] |
| Departures 15+ min late (flights; airport; lower) | 57.2 ± 24.1; 60.0 [12.0–105.0] | 19.7 ± 20.8; 16.5 [0.0–65.0] | 19.7 ± 20.8; 16.5 [0.0–65.0] |
| Avg airborne holding (min; airport; lower) | 2.1 ± 0.9; 2.0 [0.8–4.1] | 0.2 ± 0.1; 0.1 [0.0–0.7] | 0.2 ± 0.1; 0.1 [0.0–0.7] |
| 95th-pct airborne holding (min; airport; lower) | 12.9 ± 4.4; 11.0 [6.0–22.0] | 1.4 ± 1.3; 1.0 [0.0–5.0] | 1.4 ± 1.3; 1.0 [0.0–5.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 76.2 ± 3.3; 77.2 [70.7–80.4] | 83.1 ± 5.6; 85.1 [73.6–92.5] | 83.1 ± 5.6; 85.1 [73.6–92.5] |
| Flights operated (flights; airport; higher) | 416.9 ± 25.1; 420.5 [360.0–449.0] | 421.1 ± 21.7; 427.0 [383.0–460.0] | 421.1 ± 21.7; 427.0 [383.0–460.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 57.6 ± 5.9; 58.9 [45.5–67.4] | 35.0 ± 4.0; 35.1 [27.9–42.0] | 35.0 ± 4.0; 35.1 [27.9–42.0] |
| Avg departure delay, all airports (min; network; lower) | 3.9 ± 1.3; 4.1 [1.7–6.7] | 2.3 ± 1.1; 2.2 [0.8–4.6] | 2.3 ± 1.1; 2.2 [0.8–4.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 91.8 ± 44.4; 99.0 [13.0–175.0] | 25.9 ± 31.3; 17.5 [0.0–114.0] | 25.9 ± 31.3; 17.5 [0.0–114.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.5; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1330.3; 16 / 4 / 0 | −1330.3; 16 / 4 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.3; 20 / 0 / 0 | −5.3; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −19.3; 20 / 0 / 0 | −19.3; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −35.5; 20 / 0 / 0 | −35.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −10.5; 20 / 0 / 0 | −10.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +7.3; 20 / 0 / 0 | +7.3; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +2.0; 11 / 8 / 1 | +2.0; 11 / 8 / 1 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −23.1; 20 / 0 / 0 | −23.1; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −69.5; 20 / 0 / 0 | −69.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 1 / 0 / 19 | 0.0; 1 / 0 / 19 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -1122 (95% CI -1635 to -610).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−66% score on its selection seed; −57% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 12313.7 ± 1924.5; 12320.5 [9453.8–17059.8] | 6121.9 ± 1602.5; 6095.1 [3183.9–8879.1] | 5239.3 ± 1591.1; 5208.5 [3002.1–8127.2] |
| Avg departure delay (min; airport; lower) | 34.0 ± 6.1; 32.0 [26.1–44.8] | 19.9 ± 5.3; 20.6 [10.0–30.6] | 17.6 ± 5.0; 18.0 [9.0–26.9] |
| 95th-pct departure delay (min; airport; lower) | 101.8 ± 8.9; 104.0 [85.1–119.5] | 57.1 ± 11.2; 58.5 [35.5–73.1] | 51.9 ± 11.6; 53.0 [29.1–69.1] |
| Departures 15+ min late (flights; airport; lower) | 105.8 ± 19.6; 103.5 [78.0–166.0] | 97.0 ± 23.2; 96.5 [64.0–154.0] | 91.7 ± 24.3; 94.0 [54.0–153.0] |
| Avg airborne holding (min; airport; lower) | 12.7 ± 2.4; 12.7 [9.1–17.7] | 5.2 ± 1.9; 4.9 [2.5–9.8] | 4.0 ± 2.0; 4.1 [0.9–8.5] |
| 95th-pct airborne holding (min; airport; lower) | 51.4 ± 3.1; 52.5 [44.0–55.0] | 22.9 ± 6.5; 22.5 [12.0–33.0] | 19.1 ± 7.3; 19.0 [6.0–30.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 43.0 ± 1.6; 43.4 [39.8–45.3] | 67.3 ± 1.9; 67.4 [64.4–70.2] | 69.0 ± 2.1; 69.4 [65.4–71.8] |
| Flights operated (flights; airport; higher) | 396.1 ± 20.6; 398.0 [347.0–426.0] | 421.8 ± 24.3; 423.5 [375.0–483.0] | 423.3 ± 18.1; 421.0 [395.0–462.0] |
| Arrivals diverted away (flights; airport; lower) | 13.5 ± 2.5; 12.5 [10.0–19.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 72.4 ± 3.4; 74.2 [64.5–75.1] | 49.1 ± 3.2; 49.6 [42.9–54.1] | 45.9 ± 6.1; 47.7 [31.8–54.7] |
| Avg departure delay, all airports (min; network; lower) | 4.9 ± 0.7; 4.8 [3.9–6.8] | 5.5 ± 1.2; 5.5 [3.4–8.1] | 5.1 ± 1.2; 5.1 [2.8–7.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 143.4 ± 23.6; 138.5 [116.0–222.0] | 153.9 ± 33.5; 155.5 [101.0–232.0] | 144.7 ± 36.2; 146.0 [82.0–238.0] |
| Diversions, all airports (flights; network; lower) | 13.5 ± 2.5; 12.5 [10.0–19.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 5.1 ± 2.3; 5.0 [2.0–10.0] | 1.8 ± 2.0; 1.0 [0.0–7.0] | 1.3 ± 1.1; 1.0 [0.0–4.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −7000.3; 20 / 0 / 0 | −6188.8; 20 / 0 / 0 | −852.2; 20 / 0 / 0 |
| Avg departure delay (airport) | −16.7; 20 / 0 / 0 | −14.1; 20 / 0 / 0 | −2.4; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −49.8; 20 / 0 / 0 | −44.7; 20 / 0 / 0 | −5.2; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −14.0; 16 / 2 / 2 | −10.0; 16 / 4 / 0 | −6.0; 16 / 3 / 1 |
| Avg airborne holding (airport) | −9.1; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | −1.4; 18 / 2 / 0 |
| 95th-pct airborne holding (airport) | −31.5; 20 / 0 / 0 | −29.5; 20 / 0 / 0 | −4.0; 18 / 1 / 1 |
| Operations per hour (window) (airport) | +26.4; 20 / 0 / 0 | +24.6; 20 / 0 / 0 | +2.0; 20 / 0 / 0 |
| Flights operated (airport) | +26.0; 18 / 2 / 0 | +24.0; 15 / 5 / 0 | +3.0; 13 / 7 / 0 |
| Arrivals diverted away (airport) | −12.5; 20 / 0 / 0 | −12.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −25.0; 20 / 0 / 0 | −24.3; 20 / 0 / 0 | −0.8; 12 / 5 / 3 |
| Avg departure delay, all airports (network) | +0.4; 8 / 12 / 0 | +0.8; 4 / 16 / 0 | −0.4; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | +6.0; 9 / 11 / 0 | +9.5; 5 / 14 / 1 | −9.0; 18 / 2 / 0 |
| Diversions, all airports (network) | −12.5; 20 / 0 / 0 | −12.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −3.5; 20 / 0 / 0 | −3.0; 18 / 1 / 1 | 0.0; 9 / 6 / 5 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -7074 (95% CI -7399 to -6750).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **Manual coordination procedures** (−56% score on its selection seed; −49% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 3263.3 ± 1073.2; 3391.0 [1873.0–5395.6] | 2275.0 ± 1433.8; 1788.6 [774.6–5247.5] | 2275.0 ± 1433.8; 1788.6 [774.6–5247.5] |
| Avg departure delay (min; airport; lower) | 12.2 ± 4.0; 12.6 [5.3–20.1] | 5.8 ± 2.8; 5.9 [1.7–11.3] | 5.8 ± 2.8; 5.9 [1.7–11.3] |
| 95th-pct departure delay (min; airport; lower) | 40.4 ± 10.8; 42.3 [19.5–56.0] | 18.9 ± 8.4; 19.1 [4.7–34.1] | 18.9 ± 8.4; 19.1 [4.7–34.1] |
| Departures 15+ min late (flights; airport; lower) | 69.0 ± 24.2; 70.5 [21.0–114.0] | 31.2 ± 27.7; 30.0 [0.0–89.0] | 31.2 ± 27.7; 30.0 [0.0–89.0] |
| Avg airborne holding (min; airport; lower) | 1.9 ± 1.1; 1.8 [0.2–4.2] | 0.2 ± 0.2; 0.2 [0.0–0.8] | 0.2 ± 0.2; 0.2 [0.0–0.8] |
| 95th-pct airborne holding (min; airport; lower) | 11.5 ± 5.4; 11.0 [2.0–23.0] | 1.9 ± 1.6; 2.0 [0.0–7.0] | 1.9 ± 1.6; 2.0 [0.0–7.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 74.3 ± 2.6; 75.2 [70.0–77.7] | 81.0 ± 4.6; 81.8 [73.8–89.0] | 81.0 ± 4.6; 81.8 [73.8–89.0] |
| Flights operated (flights; airport; higher) | 419.4 ± 20.7; 420.5 [377.0–454.0] | 418.6 ± 21.7; 420.0 [377.0–471.0] | 418.6 ± 21.7; 420.0 [377.0–471.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 31.7 ± 7.4; 32.0 [15.7–43.9] | 13.5 ± 4.3; 12.8 [6.3–20.4] | 13.5 ± 4.3; 12.8 [6.3–20.4] |
| Avg departure delay, all airports (min; network; lower) | 4.4 ± 1.3; 4.6 [2.1–7.2] | 2.7 ± 1.2; 2.9 [0.8–5.2] | 2.7 ± 1.2; 2.9 [0.8–5.2] |
| Departures 15+ min late, all airports (flights; network; lower) | 115.0 ± 42.7; 121.0 [27.0–188.0] | 46.0 ± 45.1; 36.0 [0.0–147.0] | 46.0 ± 45.1; 36.0 [0.0–147.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.6 ± 0.8; 0.0 [0.0–3.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1437.4; 15 / 5 / 0 | −1437.4; 15 / 5 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −6.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −22.8; 20 / 0 / 0 | −22.8; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −35.5; 20 / 0 / 0 | −35.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.5; 20 / 0 / 0 | −1.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +6.4; 20 / 0 / 0 | +6.4; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | −2.0; 7 / 11 / 2 | −2.0; 7 / 11 / 2 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −18.5; 20 / 0 / 0 | −18.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.8; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −65.5; 20 / 0 / 0 | −65.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 8 / 0 / 12 | 0.0; 8 / 0 / 12 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -988 (95% CI -1634 to -342).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures + Activate backup communications** (−26% score on its selection seed; −21% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6992.2 ± 1618.1; 6689.7 [4503.9–9853.8] | 6196.1 ± 2152.8; 6489.6 [3043.2–11878.6] | 6196.1 ± 2152.8; 6489.6 [3043.2–11878.6] |
| Avg departure delay (min; airport; lower) | 19.0 ± 4.0; 19.4 [13.2–27.3] | 15.1 ± 3.7; 15.1 [9.5–22.7] | 15.1 ± 3.7; 15.1 [9.5–22.7] |
| 95th-pct departure delay (min; airport; lower) | 58.4 ± 8.9; 58.5 [43.2–74.2] | 48.9 ± 8.5; 49.0 [33.0–66.0] | 48.9 ± 8.5; 49.0 [33.0–66.0] |
| Departures 15+ min late (flights; airport; lower) | 88.0 ± 23.3; 82.0 [61.0–161.0] | 75.7 ± 23.2; 73.5 [47.0–149.0] | 75.7 ± 23.2; 73.5 [47.0–149.0] |
| Avg airborne holding (min; airport; lower) | 9.0 ± 2.2; 9.1 [5.3–12.4] | 6.4 ± 2.3; 6.4 [2.8–10.2] | 6.4 ± 2.3; 6.4 [2.8–10.2] |
| 95th-pct airborne holding (min; airport; lower) | 43.6 ± 6.7; 44.5 [29.0–54.0] | 33.4 ± 7.8; 34.0 [20.0–50.0] | 33.4 ± 7.8; 34.0 [20.0–50.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 63.7 ± 2.8; 64.5 [57.9–68.0] | 68.3 ± 3.1; 69.1 [61.8–72.3] | 68.3 ± 3.1; 69.1 [61.8–72.3] |
| Flights operated (flights; airport; higher) | 420.4 ± 18.8; 420.0 [389.0–454.0] | 418.3 ± 17.8; 419.5 [388.0–455.0] | 418.3 ± 17.8; 419.5 [388.0–455.0] |
| Arrivals diverted away (flights; airport; lower) | 0.5 ± 1.2; 0.0 [0.0–5.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 66.0 ± 3.6; 66.5 [58.1–71.8] | 49.4 ± 3.4; 49.0 [42.8–55.8] | 49.4 ± 3.4; 49.0 [42.8–55.8] |
| Avg departure delay, all airports (min; network; lower) | 3.8 ± 1.0; 3.6 [1.9–6.1] | 3.5 ± 1.0; 3.3 [1.7–5.8] | 3.5 ± 1.0; 3.3 [1.7–5.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 126.5 ± 32.7; 121.0 [90.0–237.0] | 110.7 ± 32.4; 105.0 [73.0–221.0] | 110.7 ± 32.4; 105.0 [73.0–221.0] |
| Diversions, all airports (flights; network; lower) | 0.5 ± 1.2; 0.0 [0.0–5.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.3 ± 1.2; 1.0 [0.0–4.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1286.7; 16 / 4 / 0 | −1286.7; 16 / 4 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −4.0; 20 / 0 / 0 | −4.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −9.7; 20 / 0 / 0 | −9.7; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −12.0; 20 / 0 / 0 | −12.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.5; 20 / 0 / 0 | −2.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −9.0; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +4.5; 20 / 0 / 0 | +4.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +1.0; 11 / 9 / 0 | +1.0; 11 / 9 / 0 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 5 / 0 / 15 | 0.0; 5 / 0 / 15 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −16.7; 20 / 0 / 0 | −16.7; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.3; 19 / 1 / 0 | −0.3; 19 / 1 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −16.0; 20 / 0 / 0 | −16.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 5 / 0 / 15 | 0.0; 5 / 0 / 15 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 12 / 0 / 8 | −1.0; 12 / 0 / 8 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -796 (95% CI -1421 to -171).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1145.8 ± 512.0; 1170.7 [366.8–2210.8] | 1145.8 ± 512.0; 1170.7 [366.8–2210.8] | 1145.8 ± 512.0; 1170.7 [366.8–2210.8] |
| Avg departure delay (min; airport; lower) | 5.0 ± 2.1; 5.1 [1.7–9.4] | 5.0 ± 2.1; 5.1 [1.7–9.4] | 5.0 ± 2.1; 5.1 [1.7–9.4] |
| 95th-pct departure delay (min; airport; lower) | 18.2 ± 7.8; 19.6 [5.5–35.2] | 18.2 ± 7.8; 19.6 [5.5–35.2] | 18.2 ± 7.8; 19.6 [5.5–35.2] |
| Departures 15+ min late (flights; airport; lower) | 24.2 ± 20.9; 23.0 [0.0–67.0] | 24.2 ± 20.9; 23.0 [0.0–67.0] | 24.2 ± 20.9; 23.0 [0.0–67.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.1 [0.0–0.5] | 0.1 ± 0.1; 0.1 [0.0–0.5] | 0.1 ± 0.1; 0.1 [0.0–0.5] |
| 95th-pct airborne holding (min; airport; lower) | 0.9 ± 1.1; 1.0 [0.0–4.0] | 0.9 ± 1.1; 1.0 [0.0–4.0] | 0.9 ± 1.1; 1.0 [0.0–4.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 85.2 ± 5.6; 87.2 [75.4–94.3] | 85.2 ± 5.6; 87.2 [75.4–94.3] | 85.2 ± 5.6; 87.2 [75.4–94.3] |
| Flights operated (flights; airport; higher) | 416.6 ± 16.7; 415.0 [386.0–441.0] | 416.6 ± 16.7; 415.0 [386.0–441.0] | 416.6 ± 16.7; 415.0 [386.0–441.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 12.1 ± 4.0; 11.1 [3.8–20.4] | 12.1 ± 4.0; 11.1 [3.8–20.4] | 12.1 ± 4.0; 11.1 [3.8–20.4] |
| Avg departure delay, all airports (min; network; lower) | 2.8 ± 1.2; 2.8 [1.0–5.5] | 2.8 ± 1.2; 2.8 [1.0–5.5] | 2.8 ± 1.2; 2.8 [1.0–5.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 36.4 ± 34.9; 30.5 [0.0–118.0] | 36.4 ± 34.9; 30.5 [0.0–118.0] | 36.4 ± 34.9; 30.5 [0.0–118.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

## Airport profile

Houston Intercontinental (IAH), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 8L/26R, 8R/26L, 9/27, 15L/33R, 15R/33L. Modeled hourly rate 70 (synthetic). Synthetic: flows 26 / 27 flow (west) / 8 / 9 flow (east); runway-loss shares 8L/26R 23%, 8R/26L 23%, 9/27 23%, 15L/33R 15%, 15R/33L 15%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus IAH
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport IAH; default model assumptions.
- Outputs: `docs/benchmark/IAH/README.md`, `docs/benchmark/IAH/results.json`, `docs/benchmark/IAH/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
