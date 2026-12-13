# AeroFlo benchmark: JFK

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus JFK` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | Runway configuration change | −72% | −48% | 19 / 1 / 0 | 20 / 0 / 0 |
| Runway closure | Runway configuration change | −66% | −7% | 11 / 9 / 0 | 0 / 0 / 20 |
| Tower communications loss | Activate backup communications | −78% | −74% | 20 / 0 / 0 | 15 / 4 / 1 |
| Regional / total comms collapse | Divert long holds + Activate backup communications | −56% | −56% | 20 / 0 / 0 | 20 / 0 / 0 |
| Data-feed outage | Manual coordination procedures | −69% | −63% | 20 / 0 / 0 | 14 / 6 / 0 |
| Power failure cascade | Manual coordination procedures + Divert long holds | −39% | −28% | 20 / 0 / 0 | 19 / 1 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo's pick (Runway configuration change) looked good on its selection seed (−66%) but its improvement on new seeds is not distinguishable from zero (better in 11 of 20, worse in 9).
- Runway closure: the evaluation median (−7%) is less than half the selection-seed result (−66%).
- Runway closure: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Tower communications loss: AeroFlo and the playbook are not distinguishable (15 better, 4 worse, 1 tied).
- Regional / total comms collapse: AeroFlo's pick worsens arrivals diverted away (airport) on 13 of 20 seeds (higher than no response).
- Data-feed outage: AeroFlo and the playbook are not distinguishable (14 better, 6 worse, 0 tied).
- Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 20 of 20 seeds (lower than no response).
- Power failure cascade: AeroFlo's pick worsens arrivals diverted away (airport) on 20 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick worsens diversions, all airports (network) on 20 of 20 seeds (higher than no response).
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

AeroFlo's pick: **Runway configuration change** (−72% score on its selection seed; −48% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4981.9 ± 2235.6; 4616.7 [744.8–8805.8] | 14397.9 ± 2158.5; 14770.4 [8838.6–17464.4] | 2768.3 ± 1767.2; 2535.5 [515.4–7922.3] |
| Avg departure delay (min; airport; lower) | 10.4 ± 4.0; 9.8 [2.9–18.7] | 16.5 ± 3.0; 16.3 [9.5–24.2] | 4.3 ± 2.3; 4.3 [1.1–10.5] |
| 95th-pct departure delay (min; airport; lower) | 26.8 ± 7.1; 26.8 [10.8–39.4] | 72.6 ± 10.5; 72.6 [52.4–90.2] | 13.9 ± 6.1; 13.8 [2.8–26.7] |
| Departures 15+ min late (flights; airport; lower) | 62.1 ± 33.9; 59.5 [0.0–113.0] | 66.2 ± 23.5; 60.5 [21.0–108.0] | 14.4 ± 19.2; 7.0 [0.0–68.0] |
| Avg airborne holding (min; airport; lower) | 9.8 ± 4.6; 9.0 [1.0–17.4] | 6.4 ± 2.5; 6.8 [1.1–10.9] | 4.5 ± 2.7; 4.1 [0.1–11.9] |
| 95th-pct airborne holding (min; airport; lower) | 28.6 ± 8.1; 30.0 [6.0–42.0] | 22.3 ± 7.2; 23.0 [7.0–39.0] | 16.2 ± 7.1; 18.0 [1.0–30.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 59.6 ± 2.6; 59.4 [53.1–63.9] | 58.1 ± 3.1; 58.3 [51.7–62.6] | 64.1 ± 3.7; 64.7 [56.7–70.5] |
| Flights operated (flights; airport; higher) | 389.6 ± 21.9; 389.0 [335.0–435.0] | 384.3 ± 24.9; 386.5 [327.0–432.0] | 389.4 ± 21.2; 392.0 [331.0–413.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 34.4 ± 3.8; 34.9 [20.2–39.2] | 33.4 ± 4.2; 33.9 [22.0–39.2] | 29.6 ± 6.6; 32.0 [12.6–36.7] |
| Avg departure delay, all airports (min; network; lower) | 1.8 ± 0.6; 1.7 [0.9–3.1] | 5.1 ± 0.7; 5.1 [3.7–6.8] | 1.1 ± 0.4; 1.0 [0.6–2.2] |
| Departures 15+ min late, all airports (flights; network; lower) | 76.3 ± 43.6; 69.5 [0.0–144.0] | 122.2 ± 33.4; 118.0 [56.0–195.0] | 16.4 ± 23.1; 7.5 [0.0–81.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.2 ± 0.5; 0.0 [0.0–2.0] | 5.3 ± 2.6; 5.0 [2.0–11.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 8270.7 ± 1382.9; 8267.0 [5650.0–10668.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2071.2; 19 / 1 / 0 | +9580.9; 0 / 20 / 0 | −11916.8; 20 / 0 / 0 |
| Avg departure delay (airport) | −6.0; 20 / 0 / 0 | +6.5; 1 / 19 / 0 | −12.1; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −13.8; 20 / 0 / 0 | +45.4; 0 / 20 / 0 | −57.0; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −45.5; 19 / 0 / 1 | +6.0; 8 / 12 / 0 | −51.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −4.8; 20 / 0 / 0 | −3.3; 18 / 2 / 0 | −2.3; 17 / 3 / 0 |
| 95th-pct airborne holding (airport) | −12.5; 20 / 0 / 0 | −5.5; 19 / 1 / 0 | −6.0; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +5.0; 19 / 1 / 0 | −1.3; 1 / 19 / 0 | +6.3; 20 / 0 / 0 |
| Flights operated (airport) | +3.5; 12 / 8 / 0 | −3.5; 9 / 11 / 0 | +5.5; 13 / 7 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −3.1; 20 / 0 / 0 | 0.0; 9 / 4 / 7 | −3.0; 19 / 0 / 1 |
| Avg departure delay, all airports (network) | −0.8; 20 / 0 / 0 | +3.4; 0 / 20 / 0 | −3.9; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −61.0; 19 / 0 / 1 | +47.5; 0 / 19 / 1 | −106.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 3 / 0 / 17 | +4.5; 0 / 20 / 0 | −5.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +8267.0; 0 / 20 / 0 | −8267.0; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: -2214 (95% CI -2865 to -1562).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"13R/31L","r2":"None"}`.

AeroFlo's pick: **Runway configuration change** (−66% score on its selection seed; −7% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2716.8 ± 1637.7; 2350.0 [349.7–7348.9] | 2686.8 ± 1443.6; 2752.0 [264.6–5132.6] | 2686.8 ± 1443.6; 2752.0 [264.6–5132.6] |
| Avg departure delay (min; airport; lower) | 5.5 ± 2.8; 4.6 [1.2–14.1] | 3.7 ± 1.9; 3.1 [1.1–8.6] | 3.7 ± 1.9; 3.1 [1.1–8.6] |
| 95th-pct departure delay (min; airport; lower) | 17.3 ± 6.9; 16.8 [3.7–35.8] | 12.9 ± 5.5; 13.0 [3.1–26.0] | 12.9 ± 5.5; 13.0 [3.1–26.0] |
| Departures 15+ min late (flights; airport; lower) | 21.6 ± 23.3; 14.5 [0.0–91.0] | 10.1 ± 14.5; 4.0 [0.0–55.0] | 10.1 ± 14.5; 4.0 [0.0–55.0] |
| Avg airborne holding (min; airport; lower) | 5.4 ± 3.4; 4.7 [0.4–14.5] | 3.8 ± 2.4; 3.5 [0.2–9.7] | 3.8 ± 2.4; 3.5 [0.2–9.7] |
| 95th-pct airborne holding (min; airport; lower) | 19.3 ± 7.8; 20.0 [3.0–38.0] | 14.8 ± 6.9; 16.5 [1.0–30.0] | 14.8 ± 6.9; 16.5 [1.0–30.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 62.7 ± 3.5; 62.9 [55.1–67.4] | 64.0 ± 3.6; 64.2 [56.1–69.8] | 64.0 ± 3.6; 64.2 [56.1–69.8] |
| Flights operated (flights; airport; higher) | 391.9 ± 22.4; 390.0 [347.0–427.0] | 391.9 ± 22.4; 394.5 [331.0–429.0] | 391.9 ± 22.4; 394.5 [331.0–429.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 22.9 ± 4.9; 24.2 [8.8–26.4] | 20.9 ± 5.4; 23.3 [6.6–25.8] | 20.9 ± 5.4; 23.3 [6.6–25.8] |
| Avg departure delay, all airports (min; network; lower) | 1.2 ± 0.4; 1.1 [0.6–2.1] | 0.9 ± 0.3; 0.9 [0.6–1.8] | 0.9 ± 0.3; 0.9 [0.6–1.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 24.6 ± 27.8; 16.5 [0.0–110.0] | 11.4 ± 17.2; 4.5 [0.0–67.0] | 11.4 ± 17.2; 4.5 [0.0–67.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −134.2; 11 / 9 / 0 | −134.2; 11 / 9 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −1.7; 20 / 0 / 0 | −1.7; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −4.4; 19 / 1 / 0 | −4.4; 19 / 1 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −9.5; 17 / 1 / 2 | −9.5; 17 / 1 / 2 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.5; 19 / 1 / 0 | −1.5; 19 / 1 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −4.5; 20 / 0 / 0 | −4.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +1.4; 19 / 1 / 0 | +1.4; 19 / 1 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +3.0; 11 / 9 / 0 | +3.0; 11 / 9 / 0 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −0.6; 13 / 1 / 6 | −0.6; 13 / 1 / 6 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.2; 20 / 0 / 0 | −0.2; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −10.0; 17 / 1 / 2 | −10.0; 17 / 1 / 2 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 1 / 0 / 19 | 0.0; 1 / 0 / 19 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -30 (95% CI -616 to 556).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **Activate backup communications** (−78% score on its selection seed; −74% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5638.9 ± 2126.7; 5170.5 [1999.4–10819.6] | 1815.0 ± 939.8; 1569.1 [434.9–4132.3] | 1821.7 ± 1247.4; 1520.2 [296.9–5157.7] |
| Avg departure delay (min; airport; lower) | 12.6 ± 3.7; 12.3 [6.2–22.0] | 3.1 ± 1.5; 2.9 [1.6–7.4] | 2.6 ± 1.2; 2.4 [1.2–5.9] |
| 95th-pct departure delay (min; airport; lower) | 30.1 ± 5.0; 29.0 [23.9–40.7] | 10.8 ± 4.3; 9.7 [4.9–20.2] | 8.4 ± 3.5; 7.9 [3.6–16.4] |
| Departures 15+ min late (flights; airport; lower) | 84.1 ± 29.0; 84.0 [34.0–146.0] | 5.4 ± 10.0; 0.0 [0.0–35.0] | 1.9 ± 4.6; 0.0 [0.0–16.0] |
| Avg airborne holding (min; airport; lower) | 10.7 ± 4.3; 10.1 [2.8–20.9] | 2.7 ± 2.1; 1.9 [0.3–8.6] | 2.3 ± 1.7; 1.9 [0.2–6.9] |
| 95th-pct airborne holding (min; airport; lower) | 27.4 ± 6.6; 27.0 [16.0–43.0] | 9.5 ± 5.9; 7.5 [2.0–23.0] | 8.8 ± 4.7; 7.0 [2.0–19.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 50.5 ± 3.0; 50.3 [41.8–54.1] | 61.6 ± 4.2; 62.0 [50.4–67.8] | 62.0 ± 4.6; 62.2 [50.4–69.7] |
| Flights operated (flights; airport; higher) | 389.6 ± 20.2; 388.0 [344.0–430.0] | 395.9 ± 16.0; 392.5 [370.0–427.0] | 394.6 ± 21.1; 392.5 [362.0–446.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 55.5 ± 2.2; 55.8 [50.5–59.3] | 30.2 ± 4.0; 29.0 [26.0–43.6] | 21.5 ± 5.5; 20.2 [14.2–36.6] |
| Avg departure delay, all airports (min; network; lower) | 2.1 ± 0.4; 2.1 [1.1–2.7] | 1.0 ± 0.3; 0.9 [0.6–1.7] | 0.8 ± 0.3; 0.7 [0.6–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 114.5 ± 39.5; 116.5 [48.0–206.0] | 6.0 ± 10.9; 0.0 [0.0–37.0] | 2.0 ± 4.9; 0.0 [0.0–17.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.2 ± 0.4; 0.0 [0.0–1.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3851.7; 20 / 0 / 0 | −3874.4; 20 / 0 / 0 | −116.4; 15 / 4 / 1 |
| Avg departure delay (airport) | −9.9; 20 / 0 / 0 | −9.4; 20 / 0 / 0 | −0.5; 18 / 1 / 1 |
| 95th-pct departure delay (airport) | −22.5; 20 / 0 / 0 | −20.0; 20 / 0 / 0 | −2.9; 18 / 0 / 2 |
| Departures 15+ min late (airport) | −77.5; 20 / 0 / 0 | −71.5; 20 / 0 / 0 | 0.0; 9 / 1 / 10 |
| Avg airborne holding (airport) | −8.6; 20 / 0 / 0 | −8.1; 20 / 0 / 0 | −0.3; 13 / 6 / 1 |
| 95th-pct airborne holding (airport) | −19.0; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | −0.5; 10 / 6 / 4 |
| Operations per hour (window) (airport) | +12.1; 20 / 0 / 0 | +11.8; 20 / 0 / 0 | +0.2; 16 / 2 / 2 |
| Flights operated (airport) | +5.0; 13 / 7 / 0 | +3.5; 12 / 7 / 1 | +1.5; 11 / 8 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −35.0; 20 / 0 / 0 | −25.0; 20 / 0 / 0 | −7.6; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −1.2; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | −0.1; 17 / 1 / 2 |
| Departures 15+ min late, all airports (network) | −116.0; 20 / 0 / 0 | −111.5; 20 / 0 / 0 | 0.0; 9 / 1 / 10 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 4 / 0 / 16 | 0.0; 4 / 0 / 16 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -3817 (95% CI -4596 to -3039).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Divert long holds + Activate backup communications** (−56% score on its selection seed; −56% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Divert long holds + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 16272.8 ± 2829.6; 15934.4 [11269.8–23091.2] | 12323.8 ± 3166.1; 11925.8 [6429.1–18223.5] | 7165.0 ± 1140.3; 7170.1 [4988.8–9943.8] |
| Avg departure delay (min; airport; lower) | 38.1 ± 4.3; 37.6 [31.5–47.0] | 28.9 ± 5.1; 29.5 [19.2–36.4] | 14.3 ± 2.3; 14.1 [9.0–18.8] |
| 95th-pct departure delay (min; airport; lower) | 92.5 ± 6.0; 92.9 [77.6–100.7] | 54.7 ± 6.5; 53.0 [40.2–67.8] | 51.3 ± 9.2; 51.3 [26.3–64.6] |
| Departures 15+ min late (flights; airport; lower) | 129.2 ± 23.4; 127.5 [87.0–161.0] | 136.6 ± 25.3; 138.5 [87.0–180.0] | 60.1 ± 8.7; 60.0 [39.0–75.0] |
| Avg airborne holding (min; airport; lower) | 25.8 ± 6.7; 24.0 [15.6–39.9] | 22.9 ± 6.7; 21.7 [10.4–35.4] | 6.3 ± 1.4; 6.1 [4.3–9.6] |
| 95th-pct airborne holding (min; airport; lower) | 54.0 ± 1.8; 54.0 [47.0–55.0] | 47.4 ± 7.0; 50.5 [30.0–54.0] | 19.7 ± 0.5; 20.0 [19.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 27.4 ± 1.9; 27.2 [21.7–29.9] | 43.5 ± 1.9; 43.3 [37.6–46.0] | 43.5 ± 1.9; 43.3 [37.7–46.0] |
| Flights operated (flights; airport; higher) | 349.9 ± 16.1; 352.5 [302.0–376.0] | 381.9 ± 18.9; 385.5 [328.0–405.0] | 357.8 ± 16.4; 355.5 [331.0–391.0] |
| Arrivals diverted away (flights; airport; lower) | 19.4 ± 5.0; 20.5 [11.0–30.0] | 1.1 ± 1.9; 0.0 [0.0–6.0] | 20.9 ± 5.7; 21.0 [7.0–30.0] |
| Peak risk index (0–100; airport; lower) | 64.0 ± 2.3; 64.2 [58.2–67.6] | 42.7 ± 2.7; 42.3 [37.3–50.7] | 42.7 ± 2.7; 42.3 [37.8–50.7] |
| Avg departure delay, all airports (min; network; lower) | 4.5 ± 0.4; 4.6 [3.7–5.2] | 3.3 ± 0.5; 3.4 [2.0–4.1] | 3.1 ± 0.5; 3.2 [1.8–4.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 233.3 ± 24.6; 232.5 [197.0–281.0] | 186.9 ± 26.1; 188.0 [134.0–230.0] | 93.4 ± 16.6; 93.0 [54.0–126.0] |
| Diversions, all airports (flights; network; lower) | 23.2 ± 4.8; 23.5 [15.0–32.0] | 1.1 ± 1.9; 0.0 [0.0–6.0] | 20.9 ± 5.7; 21.0 [7.0–30.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.0 ± 1.6; 8.5 [4.0–10.0] | 2.4 ± 1.8; 2.0 [0.0–6.0] | 1.0 ± 1.2; 1.0 [0.0–4.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −8682.3; 20 / 0 / 0 | −3567.3; 17 / 3 / 0 | −4262.1; 20 / 0 / 0 |
| Avg departure delay (airport) | −22.7; 20 / 0 / 0 | −8.2; 19 / 1 / 0 | −14.4; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −40.6; 20 / 0 / 0 | −37.7; 20 / 0 / 0 | −1.8; 15 / 1 / 4 |
| Departures 15+ min late (airport) | −60.5; 20 / 0 / 0 | +9.5; 8 / 12 / 0 | −75.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −18.6; 20 / 0 / 0 | −2.7; 11 / 9 / 0 | −15.6; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −35.0; 20 / 0 / 0 | −3.5; 20 / 0 / 0 | −31.0; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +16.1; 20 / 0 / 0 | +16.1; 20 / 0 / 0 | 0.0; 6 / 6 / 8 |
| Flights operated (airport) | +5.5; 13 / 7 / 0 | +31.5; 19 / 1 / 0 | −27.5; 2 / 18 / 0 |
| Arrivals diverted away (airport) | +2.5; 5 / 13 / 2 | −19.5; 20 / 0 / 0 | +20.0; 0 / 20 / 0 |
| Peak risk index (airport) | −21.6; 20 / 0 / 0 | −21.6; 20 / 0 / 0 | 0.0; 2 / 2 / 16 |
| Avg departure delay, all airports (network) | −1.5; 20 / 0 / 0 | −1.3; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −126.5; 20 / 0 / 0 | −37.5; 20 / 0 / 0 | −92.5; 20 / 0 / 0 |
| Diversions, all airports (network) | −2.0; 13 / 6 / 1 | −22.5; 20 / 0 / 0 | +20.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −7.5; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | −1.0; 14 / 2 / 4 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -9108 (95% CI -10390 to -7826).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **Manual coordination procedures** (−69% score on its selection seed; −63% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6286.3 ± 2441.2; 5598.7 [2436.8–12576.7] | 3111.9 ± 2165.6; 2843.7 [1098.4–10687.3] | 2527.1 ± 1270.5; 2214.4 [1074.5–6044.9] |
| Avg departure delay (min; airport; lower) | 15.2 ± 4.4; 13.8 [8.9–26.3] | 5.2 ± 2.3; 4.7 [2.5–11.3] | 4.6 ± 2.1; 3.7 [2.3–9.3] |
| 95th-pct departure delay (min; airport; lower) | 36.7 ± 6.4; 36.0 [28.1–47.0] | 16.4 ± 5.5; 15.0 [9.2–28.2] | 14.5 ± 4.9; 13.1 [8.0–26.1] |
| Departures 15+ min late (flights; airport; lower) | 94.5 ± 28.5; 88.5 [43.0–153.0] | 18.6 ± 20.9; 10.0 [0.0–66.0] | 13.8 ± 19.1; 3.5 [0.0–61.0] |
| Avg airborne holding (min; airport; lower) | 11.2 ± 4.7; 10.9 [3.0–22.6] | 3.8 ± 2.4; 3.0 [0.2–10.2] | 3.5 ± 2.2; 2.9 [0.2–8.2] |
| 95th-pct airborne holding (min; airport; lower) | 29.8 ± 7.9; 29.5 [15.0–47.0] | 13.8 ± 6.9; 13.0 [1.0–29.0] | 12.8 ± 5.8; 13.0 [1.0–23.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 50.6 ± 2.5; 50.4 [43.2–53.8] | 60.5 ± 3.2; 60.7 [52.5–64.9] | 61.0 ± 3.5; 61.5 [52.4–66.2] |
| Flights operated (flights; airport; higher) | 388.8 ± 20.2; 386.0 [362.0–423.0] | 388.7 ± 22.5; 388.0 [358.0–443.0] | 391.4 ± 20.6; 392.0 [346.0–436.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 31.2 ± 2.0; 31.1 [27.0–34.5] | 22.4 ± 5.5; 23.3 [8.2–28.9] | 22.2 ± 4.9; 22.9 [8.8–29.5] |
| Avg departure delay, all airports (min; network; lower) | 2.6 ± 0.5; 2.6 [1.4–3.4] | 1.4 ± 0.5; 1.4 [0.6–2.4] | 1.3 ± 0.4; 1.2 [0.6–2.2] |
| Departures 15+ min late, all airports (flights; network; lower) | 134.2 ± 39.5; 127.0 [66.0–212.0] | 22.6 ± 27.2; 10.5 [0.0–94.0] | 16.6 ± 24.3; 3.5 [0.0–88.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.3 ± 0.6; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3694.1; 20 / 0 / 0 | −3045.3; 19 / 1 / 0 | −147.4; 14 / 6 / 0 |
| Avg departure delay (airport) | −9.8; 20 / 0 / 0 | −9.6; 20 / 0 / 0 | −0.7; 15 / 5 / 0 |
| 95th-pct departure delay (airport) | −21.9; 20 / 0 / 0 | −20.9; 20 / 0 / 0 | −1.9; 17 / 2 / 1 |
| Departures 15+ min late (airport) | −78.0; 20 / 0 / 0 | −73.0; 20 / 0 / 0 | −4.0; 16 / 1 / 3 |
| Avg airborne holding (airport) | −7.0; 20 / 0 / 0 | −7.3; 20 / 0 / 0 | −0.3; 15 / 5 / 0 |
| 95th-pct airborne holding (airport) | −18.0; 20 / 0 / 0 | −17.5; 20 / 0 / 0 | −1.0; 12 / 6 / 2 |
| Operations per hour (window) (airport) | +10.9; 20 / 0 / 0 | +10.7; 20 / 0 / 0 | +0.5; 18 / 2 / 0 |
| Flights operated (airport) | 0.0; 10 / 10 / 0 | +2.0; 10 / 10 / 0 | 0.0; 10 / 10 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −7.2; 20 / 0 / 0 | −6.7; 20 / 0 / 0 | 0.0; 6 / 7 / 7 |
| Avg departure delay, all airports (network) | −1.3; 20 / 0 / 0 | −1.2; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −107.0; 20 / 0 / 0 | −103.0; 20 / 0 / 0 | −4.0; 16 / 1 / 3 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 4 / 0 / 16 | 0.0; 4 / 0 / 16 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -3759 (95% CI -4599 to -2920).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures + Divert long holds** (−39% score on its selection seed; −28% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 13562.0 ± 2494.2; 13572.3 [8955.4–17162.5] | 12194.5 ± 2476.3; 12282.2 [5542.7–16196.7] | 9241.7 ± 1333.4; 9631.2 [6428.5–11061.4] |
| Avg departure delay (min; airport; lower) | 30.0 ± 3.4; 30.5 [24.1–35.9] | 26.8 ± 4.0; 27.5 [16.1–33.1] | 11.7 ± 1.7; 11.6 [8.9–14.3] |
| 95th-pct departure delay (min; airport; lower) | 59.4 ± 6.0; 59.8 [51.8–74.1] | 53.3 ± 4.6; 52.0 [47.9–66.5] | 54.1 ± 7.7; 55.3 [40.2–70.2] |
| Departures 15+ min late (flights; airport; lower) | 128.5 ± 19.8; 125.5 [99.0–162.0] | 127.5 ± 21.8; 131.0 [79.0–160.0] | 41.1 ± 5.8; 42.0 [30.0–54.0] |
| Avg airborne holding (min; airport; lower) | 25.1 ± 5.0; 24.0 [16.8–33.5] | 22.7 ± 5.1; 22.6 [9.7–31.0] | 5.1 ± 1.1; 4.9 [2.8–6.9] |
| 95th-pct airborne holding (min; airport; lower) | 53.3 ± 2.4; 54.0 [44.0–55.0] | 50.1 ± 5.1; 51.0 [33.0–55.0] | 19.2 ± 0.5; 19.0 [18.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 40.4 ± 2.6; 40.1 [32.3–44.1] | 44.0 ± 2.8; 43.9 [35.4–47.9] | 42.5 ± 2.6; 42.3 [34.2–46.2] |
| Flights operated (flights; airport; higher) | 375.4 ± 15.4; 377.0 [344.0–398.0] | 389.2 ± 13.3; 392.0 [361.0–409.0] | 351.1 ± 15.1; 348.0 [323.0–392.0] |
| Arrivals diverted away (flights; airport; lower) | 6.7 ± 3.9; 6.5 [0.0–16.0] | 1.6 ± 2.8; 0.0 [0.0–8.0] | 24.4 ± 5.3; 25.0 [11.0–34.0] |
| Peak risk index (0–100; airport; lower) | 60.5 ± 2.1; 60.9 [56.2–63.7] | 45.5 ± 1.7; 45.6 [42.3–48.5] | 54.8 ± 2.1; 55.0 [51.0–57.9] |
| Avg departure delay, all airports (min; network; lower) | 2.2 ± 0.3; 2.3 [1.7–2.6] | 2.1 ± 0.2; 2.1 [1.6–2.5] | 2.1 ± 0.3; 2.1 [1.6–2.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 164.7 ± 19.8; 160.0 [130.0–200.0] | 165.1 ± 24.2; 168.0 [107.0–200.0] | 60.4 ± 7.8; 62.0 [42.0–77.0] |
| Diversions, all airports (flights; network; lower) | 6.7 ± 3.9; 6.5 [0.0–16.0] | 1.6 ± 2.8; 0.0 [0.0–8.0] | 24.4 ± 5.3; 25.0 [11.0–34.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.5 ± 1.5; 2.0 [0.0–5.0] | 1.9 ± 1.3; 2.0 [0.0–5.0] | 0.9 ± 0.8; 1.0 [0.0–2.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −4040.9; 20 / 0 / 0 | −1085.3; 15 / 5 / 0 | −2753.1; 19 / 1 / 0 |
| Avg departure delay (airport) | −17.8; 20 / 0 / 0 | −2.3; 18 / 2 / 0 | −15.8; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −4.4; 20 / 0 / 0 | −6.5; 20 / 0 / 0 | +2.2; 6 / 14 / 0 |
| Departures 15+ min late (airport) | −85.0; 20 / 0 / 0 | +6.5; 9 / 11 / 0 | −91.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −19.6; 20 / 0 / 0 | −1.8; 16 / 4 / 0 | −17.8; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −35.0; 20 / 0 / 0 | −2.0; 17 / 0 / 3 | −32.0; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +2.1; 20 / 0 / 0 | +3.6; 20 / 0 / 0 | −1.5; 0 / 20 / 0 |
| Flights operated (airport) | −25.5; 0 / 20 / 0 | +12.0; 17 / 2 / 1 | −38.0; 0 / 20 / 0 |
| Arrivals diverted away (airport) | +18.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +23.0; 0 / 20 / 0 |
| Peak risk index (airport) | −5.9; 20 / 0 / 0 | −15.1; 20 / 0 / 0 | +9.3; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.2; 20 / 0 / 0 | −0.1; 18 / 2 / 0 | −0.0; 12 / 8 / 0 |
| Departures 15+ min late, all airports (network) | −99.0; 20 / 0 / 0 | +9.0; 9 / 11 / 0 | −110.0; 20 / 0 / 0 |
| Diversions, all airports (network) | +18.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +23.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −2.0; 17 / 2 / 1 | 0.0; 9 / 2 / 9 | −1.0; 13 / 3 / 4 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -4320 (95% CI -5437 to -3204).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway B (north loop)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 922.1 ± 530.1; 748.7 [353.9–2589.0] | 922.1 ± 530.1; 748.7 [353.9–2589.0] | 922.1 ± 530.1; 748.7 [353.9–2589.0] |
| Avg departure delay (min; airport; lower) | 2.9 ± 0.9; 2.6 [1.7–5.1] | 2.9 ± 0.9; 2.6 [1.7–5.1] | 2.9 ± 0.9; 2.6 [1.7–5.1] |
| 95th-pct departure delay (min; airport; lower) | 10.7 ± 3.3; 10.5 [6.0–15.8] | 10.7 ± 3.3; 10.5 [6.0–15.8] | 10.7 ± 3.3; 10.5 [6.0–15.8] |
| Departures 15+ min late (flights; airport; lower) | 4.0 ± 5.2; 1.0 [0.0–16.0] | 4.0 ± 5.2; 1.0 [0.0–16.0] | 4.0 ± 5.2; 1.0 [0.0–16.0] |
| Avg airborne holding (min; airport; lower) | 1.2 ± 1.1; 0.9 [0.1–4.5] | 1.2 ± 1.1; 0.9 [0.1–4.5] | 1.2 ± 1.1; 0.9 [0.1–4.5] |
| 95th-pct airborne holding (min; airport; lower) | 5.6 ± 3.8; 4.5 [1.0–14.0] | 5.6 ± 3.8; 4.5 [1.0–14.0] | 5.6 ± 3.8; 4.5 [1.0–14.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 61.0 ± 5.2; 60.5 [46.3–70.0] | 61.0 ± 5.2; 60.5 [46.3–70.0] | 61.0 ± 5.2; 60.5 [46.3–70.0] |
| Flights operated (flights; airport; higher) | 389.4 ± 22.5; 389.0 [338.0–436.0] | 389.4 ± 22.5; 389.0 [338.0–436.0] | 389.4 ± 22.5; 389.0 [338.0–436.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 13.0 ± 5.8; 11.9 [4.4–26.4] | 13.0 ± 5.8; 11.9 [4.4–26.4] | 13.0 ± 5.8; 11.9 [4.4–26.4] |
| Avg departure delay, all airports (min; network; lower) | 1.1 ± 0.3; 1.1 [0.6–1.6] | 1.1 ± 0.3; 1.1 [0.6–1.6] | 1.1 ± 0.3; 1.1 [0.6–1.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 4.5 ± 5.9; 1.0 [0.0–19.0] | 4.5 ± 5.9; 1.0 [0.0–19.0] | 4.5 ± 5.9; 1.0 [0.0–19.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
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

John F. Kennedy Intl (JFK), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 13L/31R, 13R/31L. Modeled hourly rate 44 (synthetic). Synthetic: flows 22 / 31 flow / 4 / 13 flow; runway-loss shares 4L/22R 30%, 4R/22L 20%, 13L/31R 20%, 13R/31L 32%; metro neighbours LGA, EWR.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus JFK
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport JFK; default model assumptions.
- Outputs: `docs/benchmark/JFK/README.md`, `docs/benchmark/JFK/results.json`, `docs/benchmark/JFK/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
