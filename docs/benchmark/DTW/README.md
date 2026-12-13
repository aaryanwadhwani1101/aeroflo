# AeroFlo benchmark: DTW

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus DTW` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 16 / 4 / 0 |
| Tower communications loss | Activate backup communications | −78% | −75% | 16 / 4 / 0 | 0 / 0 / 20 |
| Regional / total comms collapse | Activate backup communications + Divert long holds | −57% | −56% | 20 / 0 / 0 | 19 / 1 / 0 |
| Data-feed outage | Manual coordination procedures | −67% | −53% | 15 / 5 / 0 | 0 / 0 / 20 |
| Power failure cascade | Ground stop (focus-airport-bound) | −17% | +4% | 6 / 14 / 0 | 2 / 18 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: the advisor found no response that helps; nothing to evaluate.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 16 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Tower communications loss: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−67%) but its improvement on new seeds is not distinguishable from zero (better in 15 of 20, worse in 5).
- Data-feed outage: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- Power failure cascade: AeroFlo's pick (Ground stop (focus-airport-bound)) looked good on its selection seed (−17%) but its improvement on new seeds is not distinguishable from zero (better in 6 of 20, worse in 14).
- Power failure cascade: the evaluation median (+4%) is less than half the selection-seed result (−17%).
- Power failure cascade: AeroFlo's pick worsens avg departure delay (airport) on 14 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick worsens 95th-pct departure delay (airport) on 11 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick worsens departures 15+ min late (airport) on 11 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- Power failure cascade: AeroFlo's pick worsens avg departure delay, all airports (network) on 20 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 16 of 20 seeds (higher than no response).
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
| Disruption score (weighted min; airport; lower) | 1521.0 ± 1262.0; 925.5 [435.6–4571.0] | 13067.0 ± 2598.1; 12885.1 [8175.5–18440.0] | 1521.0 ± 1262.0; 925.5 [435.6–4571.0] |
| Avg departure delay (min; airport; lower) | 3.7 ± 2.8; 2.6 [1.1–10.5] | 14.4 ± 2.9; 14.0 [10.8–21.8] | 3.7 ± 2.8; 2.6 [1.1–10.5] |
| 95th-pct departure delay (min; airport; lower) | 14.9 ± 9.9; 10.6 [4.2–40.7] | 74.2 ± 6.7; 73.0 [59.1–86.0] | 14.9 ± 9.9; 10.6 [4.2–40.7] |
| Departures 15+ min late (flights; airport; lower) | 14.6 ± 23.0; 1.5 [0.0–66.0] | 51.3 ± 21.1; 42.5 [31.0–103.0] | 14.6 ± 23.0; 1.5 [0.0–66.0] |
| Avg airborne holding (min; airport; lower) | 2.4 ± 2.2; 1.3 [0.1–8.6] | 2.5 ± 1.8; 1.9 [0.6–6.6] | 2.4 ± 2.2; 1.3 [0.1–8.6] |
| 95th-pct airborne holding (min; airport; lower) | 11.1 ± 8.1; 6.5 [1.0–29.0] | 11.4 ± 7.5; 8.5 [3.0–29.0] | 11.1 ± 8.1; 6.5 [1.0–29.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 69.9 ± 4.1; 70.1 [62.8–79.0] | 63.1 ± 4.4; 61.1 [56.9–72.3] | 69.9 ± 4.1; 70.1 [62.8–79.0] |
| Flights operated (flights; airport; higher) | 411.5 ± 26.5; 405.5 [373.0–472.0] | 398.6 ± 24.9; 394.0 [360.0–440.0] | 411.5 ± 26.5; 405.5 [373.0–472.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 27.8 ± 7.4; 26.2 [17.6–41.1] | 26.9 ± 7.3; 24.6 [16.0–41.1] | 27.8 ± 7.4; 26.2 [17.6–41.1] |
| Avg departure delay, all airports (min; network; lower) | 1.4 ± 0.8; 1.1 [0.7–3.4] | 4.8 ± 1.0; 4.7 [3.6–7.1] | 1.4 ± 0.8; 1.1 [0.7–3.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 20.4 ± 33.9; 1.5 [0.0–104.0] | 105.8 ± 35.8; 89.5 [67.0–196.0] | 20.4 ± 33.9; 1.5 [0.0–104.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 4.7 ± 2.2; 4.0 [0.0–9.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 7599.1 ± 1291.9; 7556.0 [5426.0–10016.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +11321.5; 0 / 20 / 0 | −11321.5; 20 / 0 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | +10.7; 0 / 20 / 0 | −10.7; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | +60.6; 0 / 20 / 0 | −60.6; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | +37.0; 0 / 20 / 0 | −37.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | +0.2; 6 / 14 / 0 | −0.2; 14 / 6 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 7 / 9 | 0.0; 7 / 4 / 9 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −6.5; 0 / 20 / 0 | +6.5; 20 / 0 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −14.5; 5 / 14 / 1 | +14.5; 14 / 5 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 7 / 1 / 12 | 0.0; 1 / 7 / 12 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | +3.5; 0 / 20 / 0 | −3.5; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | +85.5; 0 / 20 / 0 | −85.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +4.0; 0 / 19 / 1 | −4.0; 19 / 0 / 1 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +7556.0; 0 / 20 / 0 | −7556.0; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"3L/21R","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 401.0 ± 390.1; 211.3 [126.9–1438.9] | 1233.3 ± 1040.5; 1062.4 [148.9–3985.0] | 401.0 ± 390.1; 211.3 [126.9–1438.9] |
| Avg departure delay (min; airport; lower) | 1.1 ± 0.8; 0.7 [0.5–3.3] | 1.0 ± 0.7; 0.7 [0.5–2.8] | 1.1 ± 0.8; 0.7 [0.5–3.3] |
| 95th-pct departure delay (min; airport; lower) | 4.6 ± 4.6; 2.6 [1.1–16.6] | 4.1 ± 4.1; 2.0 [1.0–14.9] | 4.6 ± 4.6; 2.6 [1.1–16.6] |
| Departures 15+ min late (flights; airport; lower) | 1.6 ± 4.2; 0.0 [0.0–16.0] | 0.7 ± 2.1; 0.0 [0.0–8.0] | 1.6 ± 4.2; 0.0 [0.0–16.0] |
| Avg airborne holding (min; airport; lower) | 0.6 ± 0.7; 0.2 [0.1–2.2] | 0.5 ± 0.6; 0.2 [0.1–1.8] | 0.6 ± 0.7; 0.2 [0.1–2.2] |
| 95th-pct airborne holding (min; airport; lower) | 3.8 ± 4.1; 2.0 [0.0–13.0] | 3.2 ± 3.5; 2.0 [0.0–11.0] | 3.8 ± 4.1; 2.0 [0.0–13.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 70.0 ± 5.1; 68.5 [62.7–81.0] | 70.3 ± 5.4; 68.2 [62.3–81.6] | 70.0 ± 5.1; 68.5 [62.7–81.0] |
| Flights operated (flights; airport; higher) | 404.1 ± 29.5; 405.0 [343.0–446.0] | 404.0 ± 32.5; 412.0 [330.0–455.0] | 404.1 ± 29.5; 405.0 [343.0–446.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 10.8 ± 6.9; 8.8 [4.4–23.9] | 10.7 ± 6.8; 8.8 [4.4–23.3] | 10.8 ± 6.9; 8.8 [4.4–23.9] |
| Avg departure delay, all airports (min; network; lower) | 0.7 ± 0.2; 0.6 [0.5–1.4] | 0.7 ± 0.2; 0.6 [0.5–1.2] | 0.7 ± 0.2; 0.6 [0.5–1.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 1.6 ± 4.5; 0.0 [0.0–17.0] | 0.7 ± 2.2; 0.0 [0.0–8.0] | 1.6 ± 4.5; 0.0 [0.0–17.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +644.4; 4 / 16 / 0 | −644.4; 16 / 4 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −0.0; 19 / 1 / 0 | +0.0; 1 / 19 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −0.4; 16 / 4 / 0 | +0.4; 4 / 16 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 5 / 0 / 15 | 0.0; 0 / 5 / 15 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −0.0; 15 / 5 / 0 | +0.0; 5 / 15 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 9 / 1 / 10 | 0.0; 1 / 9 / 10 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +0.4; 13 / 7 / 0 | −0.4; 7 / 13 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −6.5; 7 / 13 / 0 | +6.5; 13 / 7 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 7 / 2 / 11 | 0.0; 2 / 7 / 11 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.0; 20 / 0 / 0 | +0.0; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 5 / 0 / 15 | 0.0; 0 / 5 / 15 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **Activate backup communications** (−78% score on its selection seed; −75% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 3145.6 ± 1410.0; 2423.6 [1465.7–6282.6] | 1509.3 ± 1443.3; 1025.7 [198.8–5297.1] | 1509.3 ± 1443.3; 1025.7 [198.8–5297.1] |
| Avg departure delay (min; airport; lower) | 6.9 ± 2.9; 6.2 [3.4–14.1] | 1.5 ± 1.2; 1.0 [0.6–4.8] | 1.5 ± 1.2; 1.0 [0.6–4.8] |
| 95th-pct departure delay (min; airport; lower) | 26.7 ± 7.8; 24.8 [16.6–43.0] | 6.4 ± 6.1; 3.7 [1.4–21.2] | 6.4 ± 6.1; 3.7 [1.4–21.2] |
| Departures 15+ min late (flights; airport; lower) | 43.7 ± 20.4; 40.0 [13.0–86.0] | 3.4 ± 8.1; 0.0 [0.0–29.0] | 3.4 ± 8.1; 0.0 [0.0–29.0] |
| Avg airborne holding (min; airport; lower) | 5.7 ± 2.5; 4.8 [2.4–11.2] | 1.3 ± 1.4; 0.8 [0.2–4.5] | 1.3 ± 1.4; 0.8 [0.2–4.5] |
| 95th-pct airborne holding (min; airport; lower) | 28.8 ± 8.7; 26.0 [17.0–47.0] | 8.4 ± 7.2; 5.5 [1.0–25.0] | 8.4 ± 7.2; 5.5 [1.0–25.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 60.7 ± 3.1; 60.2 [56.2–67.6] | 70.8 ± 5.4; 69.6 [63.0–82.5] | 70.8 ± 5.4; 69.6 [63.0–82.5] |
| Flights operated (flights; airport; higher) | 403.4 ± 25.6; 399.5 [356.0–444.0] | 405.8 ± 22.3; 402.5 [373.0–446.0] | 405.8 ± 22.3; 402.5 [373.0–446.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 54.5 ± 2.9; 54.3 [50.5–59.9] | 33.3 ± 4.7; 32.2 [28.2–41.4] | 33.3 ± 4.7; 32.2 [28.2–41.4] |
| Avg departure delay, all airports (min; network; lower) | 1.7 ± 0.5; 1.6 [1.0–2.7] | 0.8 ± 0.3; 0.7 [0.5–1.7] | 0.8 ± 0.3; 0.7 [0.5–1.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 63.9 ± 36.9; 55.5 [13.0–150.0] | 4.3 ± 10.5; 0.0 [0.0–38.0] | 4.3 ± 10.5; 0.0 [0.0–38.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.3; 0.0 [0.0–1.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2027.9; 16 / 4 / 0 | −2027.9; 16 / 4 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.2; 20 / 0 / 0 | −5.2; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −20.9; 20 / 0 / 0 | −20.9; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −40.0; 20 / 0 / 0 | −40.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −4.1; 20 / 0 / 0 | −4.1; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −22.0; 20 / 0 / 0 | −22.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +9.6; 20 / 0 / 0 | +9.6; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +3.5; 12 / 6 / 2 | +3.5; 12 / 6 / 2 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −22.6; 20 / 0 / 0 | −22.6; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.0; 20 / 0 / 0 | −1.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −55.5; 20 / 0 / 0 | −55.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 2 / 0 / 18 | 0.0; 2 / 0 / 18 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -1636 (95% CI -2502 to -771).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications + Divert long holds** (−57% score on its selection seed; −56% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 10605.8 ± 1302.5; 10481.6 [8168.5–13771.3] | 6638.3 ± 1776.1; 6137.5 [4050.5–10531.4] | 4899.9 ± 1379.7; 4436.0 [3304.8–8923.9] |
| Avg departure delay (min; airport; lower) | 23.9 ± 2.7; 22.8 [19.0–29.8] | 15.6 ± 3.7; 15.1 [9.8–22.9] | 9.5 ± 2.9; 8.9 [5.3–15.5] |
| 95th-pct departure delay (min; airport; lower) | 80.9 ± 7.3; 80.4 [65.5–94.1] | 46.7 ± 8.6; 44.6 [29.9–65.7] | 40.1 ± 9.2; 40.2 [25.8–57.0] |
| Departures 15+ min late (flights; airport; lower) | 82.4 ± 9.6; 81.0 [62.0–104.0] | 79.6 ± 12.2; 77.0 [63.0–103.0] | 46.8 ± 11.7; 44.0 [29.0–76.0] |
| Avg airborne holding (min; airport; lower) | 13.6 ± 1.6; 13.6 [11.4–17.5] | 11.0 ± 2.6; 10.8 [5.9–16.2] | 4.1 ± 0.6; 4.1 [2.9–5.6] |
| 95th-pct airborne holding (min; airport; lower) | 52.1 ± 2.3; 53.0 [46.0–54.0] | 40.9 ± 8.0; 39.5 [24.0–53.0] | 19.1 ± 0.8; 19.0 [17.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 32.8 ± 1.7; 33.1 [29.5–36.2] | 54.6 ± 1.8; 55.0 [51.1–58.0] | 53.8 ± 1.6; 54.0 [50.9–56.5] |
| Flights operated (flights; airport; higher) | 361.1 ± 22.1; 363.5 [313.0–400.0] | 403.6 ± 26.3; 406.5 [353.0–460.0] | 378.6 ± 15.1; 379.5 [343.0–400.0] |
| Arrivals diverted away (flights; airport; lower) | 21.8 ± 5.8; 20.5 [13.0–35.0] | 1.3 ± 2.8; 0.0 [0.0–10.0] | 14.2 ± 6.0; 12.5 [3.0–26.0] |
| Peak risk index (0–100; airport; lower) | 64.2 ± 3.0; 63.9 [59.5–70.1] | 43.3 ± 3.7; 42.2 [37.3–50.1] | 43.2 ± 3.8; 42.0 [37.8–50.1] |
| Avg departure delay, all airports (min; network; lower) | 3.0 ± 0.4; 3.0 [2.2–3.8] | 3.1 ± 0.6; 3.1 [2.0–4.3] | 2.6 ± 0.6; 2.5 [1.6–3.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 125.0 ± 12.8; 124.5 [98.0–147.0] | 127.5 ± 19.6; 123.0 [96.0–166.0] | 75.4 ± 20.8; 73.5 [41.0–122.0] |
| Diversions, all airports (flights; network; lower) | 21.8 ± 5.8; 20.5 [13.0–35.0] | 1.3 ± 2.8; 0.0 [0.0–10.0] | 14.2 ± 6.0; 12.5 [3.0–26.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.8 ± 1.6; 2.5 [0.0–6.0] | 1.1 ± 0.9; 1.0 [0.0–3.0] | 0.3 ± 0.4; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −5717.4; 20 / 0 / 0 | −4084.6; 20 / 0 / 0 | −1698.3; 19 / 1 / 0 |
| Avg departure delay (airport) | −14.3; 20 / 0 / 0 | −8.1; 20 / 0 / 0 | −5.9; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −40.7; 20 / 0 / 0 | −35.8; 20 / 0 / 0 | −4.5; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −34.0; 20 / 0 / 0 | −5.5; 14 / 6 / 0 | −29.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −9.7; 20 / 0 / 0 | −2.4; 17 / 3 / 0 | −6.3; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −34.0; 20 / 0 / 0 | −11.5; 17 / 1 / 2 | −20.5; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +21.0; 20 / 0 / 0 | +21.9; 20 / 0 / 0 | −0.8; 0 / 20 / 0 |
| Flights operated (airport) | +14.5; 18 / 2 / 0 | +38.0; 20 / 0 / 0 | −27.0; 4 / 16 / 0 |
| Arrivals diverted away (airport) | −8.0; 20 / 0 / 0 | −20.5; 20 / 0 / 0 | +12.5; 0 / 20 / 0 |
| Peak risk index (airport) | −22.4; 20 / 0 / 0 | −22.1; 20 / 0 / 0 | 0.0; 8 / 3 / 9 |
| Avg departure delay, all airports (network) | −0.5; 18 / 2 / 0 | −0.0; 11 / 9 / 0 | −0.4; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −49.5; 20 / 0 / 0 | 0.0; 9 / 9 / 2 | −45.5; 20 / 0 / 0 |
| Diversions, all airports (network) | −8.0; 20 / 0 / 0 | −20.5; 20 / 0 / 0 | +12.5; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −2.0; 19 / 0 / 1 | −2.0; 15 / 1 / 4 | −1.0; 12 / 2 / 6 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -5706 (95% CI -6067 to -5345).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **Manual coordination procedures** (−67% score on its selection seed; −53% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 3556.4 ± 1576.6; 2750.5 [1900.4–7170.4] | 2858.9 ± 2707.2; 2035.1 [317.5–8652.1] | 2858.9 ± 2707.2; 2035.1 [317.5–8652.1] |
| Avg departure delay (min; airport; lower) | 8.5 ± 3.3; 7.3 [5.0–16.4] | 2.6 ± 1.9; 1.9 [0.8–7.5] | 2.6 ± 1.9; 1.9 [0.8–7.5] |
| 95th-pct departure delay (min; airport; lower) | 30.9 ± 8.5; 28.7 [19.0–48.5] | 11.3 ± 7.5; 9.2 [2.8–29.6] | 11.3 ± 7.5; 9.2 [2.8–29.6] |
| Departures 15+ min late (flights; airport; lower) | 52.6 ± 19.4; 48.5 [21.0–92.0] | 8.4 ± 15.2; 0.5 [0.0–51.0] | 8.4 ± 15.2; 0.5 [0.0–51.0] |
| Avg airborne holding (min; airport; lower) | 5.7 ± 2.6; 4.7 [2.4–11.8] | 1.7 ± 1.7; 0.9 [0.3–5.8] | 1.7 ± 1.7; 0.9 [0.3–5.8] |
| 95th-pct airborne holding (min; airport; lower) | 28.2 ± 9.9; 25.5 [14.0–49.0] | 9.6 ± 7.9; 5.5 [3.0–28.0] | 9.6 ± 7.9; 5.5 [3.0–28.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 61.9 ± 2.6; 60.9 [58.2–67.5] | 69.9 ± 4.3; 69.0 [64.8–79.5] | 69.9 ± 4.3; 69.0 [64.8–79.5] |
| Flights operated (flights; airport; higher) | 411.6 ± 23.5; 411.0 [369.0–452.0] | 401.3 ± 23.3; 403.5 [365.0–466.0] | 401.3 ± 23.3; 403.5 [365.0–466.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 30.2 ± 3.1; 30.1 [23.9–35.8] | 17.4 ± 6.6; 16.5 [6.6–30.1] | 17.4 ± 6.6; 16.5 [6.6–30.1] |
| Avg departure delay, all airports (min; network; lower) | 2.3 ± 0.6; 2.2 [1.3–3.5] | 1.1 ± 0.5; 1.0 [0.6–2.5] | 1.1 ± 0.5; 1.0 [0.6–2.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 82.4 ± 36.1; 75.5 [25.0–159.0] | 11.7 ± 22.5; 0.5 [0.0–82.0] | 11.7 ± 22.5; 0.5 [0.0–82.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.5 ± 0.8; 0.0 [0.0–3.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1449.2; 15 / 5 / 0 | −1449.2; 15 / 5 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −5.9; 20 / 0 / 0 | −5.9; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −19.5; 20 / 0 / 0 | −19.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −45.0; 20 / 0 / 0 | −45.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −3.6; 20 / 0 / 0 | −3.6; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −20.0; 20 / 0 / 0 | −20.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +7.2; 20 / 0 / 0 | +7.2; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | −3.5; 8 / 11 / 1 | −3.5; 8 / 11 / 1 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −13.0; 20 / 0 / 0 | −13.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −74.5; 20 / 0 / 0 | −74.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 7 / 0 / 13 | 0.0; 7 / 0 / 13 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -698 (95% CI -1813 to 418).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Ground stop (focus-airport-bound)** (−17% score on its selection seed; +4% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Ground stop (focus-airport-bound) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 7939.3 ± 1250.4; 7910.6 [6091.8–10219.7] | 6803.0 ± 1570.0; 6857.7 [4362.3–10133.0] | 8647.5 ± 1861.2; 8381.3 [5785.7–12417.0] |
| Avg departure delay (min; airport; lower) | 19.2 ± 2.2; 19.1 [15.4–23.6] | 16.6 ± 2.7; 16.3 [11.5–21.8] | 19.7 ± 2.5; 19.2 [16.5–24.2] |
| 95th-pct departure delay (min; airport; lower) | 58.6 ± 6.0; 57.6 [50.3–75.5] | 53.0 ± 6.1; 51.7 [44.9–70.1] | 58.7 ± 5.7; 57.7 [50.2–74.4] |
| Departures 15+ min late (flights; airport; lower) | 83.7 ± 12.9; 82.0 [63.0–107.0] | 77.7 ± 12.9; 79.5 [59.0–97.0] | 83.0 ± 12.0; 81.0 [62.0–102.0] |
| Avg airborne holding (min; airport; lower) | 12.1 ± 2.2; 11.8 [8.7–16.3] | 9.6 ± 2.8; 10.6 [5.3–14.1] | 10.6 ± 2.3; 10.3 [7.2–14.4] |
| 95th-pct airborne holding (min; airport; lower) | 49.8 ± 3.4; 50.0 [43.0–54.0] | 42.0 ± 7.0; 44.0 [28.0–52.0] | 49.3 ± 3.5; 50.0 [42.0–54.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 48.0 ± 3.0; 48.5 [43.1–54.6] | 52.7 ± 3.2; 53.4 [46.9–59.8] | 48.0 ± 3.0; 48.4 [43.1–54.6] |
| Flights operated (flights; airport; higher) | 394.4 ± 20.4; 389.5 [364.0–435.0] | 402.8 ± 28.4; 393.0 [366.0–467.0] | 393.9 ± 26.9; 392.5 [342.0–437.0] |
| Arrivals diverted away (flights; airport; lower) | 4.7 ± 4.9; 2.5 [0.0–16.0] | 1.4 ± 2.7; 0.0 [0.0–9.0] | 4.5 ± 4.9; 2.5 [0.0–16.0] |
| Peak risk index (0–100; airport; lower) | 64.1 ± 2.6; 63.7 [59.3–69.3] | 49.4 ± 2.0; 49.6 [46.2–53.5] | 64.0 ± 2.6; 63.7 [59.3–69.3] |
| Avg departure delay, all airports (min; network; lower) | 2.5 ± 0.3; 2.5 [1.9–3.1] | 2.5 ± 0.3; 2.4 [2.0–3.1] | 3.3 ± 0.4; 3.2 [2.8–4.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 129.8 ± 18.1; 127.5 [98.0–156.0] | 122.5 ± 19.3; 127.0 [94.0–157.0] | 142.0 ± 18.9; 138.0 [111.0–179.0] |
| Diversions, all airports (flights; network; lower) | 4.7 ± 4.9; 2.5 [0.0–16.0] | 1.4 ± 2.7; 0.0 [0.0–9.0] | 4.5 ± 4.9; 2.5 [0.0–16.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.5 ± 1.3; 1.0 [0.0–4.0] | 1.3 ± 1.5; 1.0 [0.0–6.0] | 2.8 ± 1.8; 3.0 [0.0–8.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | +302.3; 6 / 14 / 0 | −1313.1; 17 / 3 / 0 | +1382.9; 2 / 18 / 0 |
| Avg departure delay (airport) | +0.5; 6 / 14 / 0 | −2.2; 18 / 2 / 0 | +3.0; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | +0.1; 6 / 11 / 3 | −6.3; 20 / 0 / 0 | +5.8; 0 / 20 / 0 |
| Departures 15+ min late (airport) | +1.0; 9 / 11 / 0 | −6.0; 14 / 6 / 0 | +4.0; 6 / 13 / 1 |
| Avg airborne holding (airport) | −1.3; 17 / 3 / 0 | −3.0; 16 / 4 / 0 | +1.6; 8 / 12 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 6 / 2 / 12 | −8.0; 18 / 0 / 2 | +7.5; 0 / 18 / 2 |
| Operations per hour (window) (airport) | 0.0; 10 / 9 / 1 | +4.8; 20 / 0 / 0 | −4.8; 0 / 20 / 0 |
| Flights operated (airport) | −1.5; 9 / 11 / 0 | +4.5; 12 / 6 / 2 | −12.0; 4 / 16 / 0 |
| Arrivals diverted away (airport) | 0.0; 3 / 0 / 17 | −2.5; 17 / 0 / 3 | +2.5; 0 / 16 / 4 |
| Peak risk index (airport) | 0.0; 4 / 2 / 14 | −14.7; 20 / 0 / 0 | +14.5; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | +0.8; 0 / 20 / 0 | −0.0; 12 / 8 / 0 | +0.8; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | +15.5; 4 / 16 / 0 | −7.0; 11 / 7 / 2 | +21.0; 2 / 17 / 1 |
| Diversions, all airports (network) | 0.0; 3 / 0 / 17 | −2.5; 17 / 0 / 3 | +2.5; 0 / 16 / 4 |
| Other airports with peak delay over 15 min (network) | +0.5; 5 / 10 / 5 | −1.0; 11 / 4 / 5 | +1.0; 0 / 15 / 5 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 708 (95% CI -23 to 1439).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 598.3 ± 488.0; 376.3 [185.2–1980.5] | 598.3 ± 488.0; 376.3 [185.2–1980.5] | 598.3 ± 488.0; 376.3 [185.2–1980.5] |
| Avg departure delay (min; airport; lower) | 1.5 ± 0.9; 1.2 [0.7–4.2] | 1.5 ± 0.9; 1.2 [0.7–4.2] | 1.5 ± 0.9; 1.2 [0.7–4.2] |
| 95th-pct departure delay (min; airport; lower) | 7.0 ± 4.4; 5.4 [2.2–18.3] | 7.0 ± 4.4; 5.4 [2.2–18.3] | 7.0 ± 4.4; 5.4 [2.2–18.3] |
| Departures 15+ min late (flights; airport; lower) | 2.0 ± 4.9; 0.0 [0.0–20.0] | 2.0 ± 4.9; 0.0 [0.0–20.0] | 2.0 ± 4.9; 0.0 [0.0–20.0] |
| Avg airborne holding (min; airport; lower) | 0.9 ± 0.9; 0.6 [0.1–3.2] | 0.9 ± 0.9; 0.6 [0.1–3.2] | 0.9 ± 0.9; 0.6 [0.1–3.2] |
| 95th-pct airborne holding (min; airport; lower) | 6.4 ± 5.6; 4.0 [1.0–19.0] | 6.4 ± 5.6; 4.0 [1.0–19.0] | 6.4 ± 5.6; 4.0 [1.0–19.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 69.8 ± 6.0; 69.3 [60.5–84.1] | 69.8 ± 6.0; 69.3 [60.5–84.1] | 69.8 ± 6.0; 69.3 [60.5–84.1] |
| Flights operated (flights; airport; higher) | 404.9 ± 31.2; 402.0 [345.0–460.0] | 404.9 ± 31.2; 402.0 [345.0–460.0] | 404.9 ± 31.2; 402.0 [345.0–460.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 14.1 ± 7.0; 12.1 [4.4–26.4] | 14.1 ± 7.0; 12.1 [4.4–26.4] | 14.1 ± 7.0; 12.1 [4.4–26.4] |
| Avg departure delay, all airports (min; network; lower) | 0.8 ± 0.2; 0.7 [0.6–1.4] | 0.8 ± 0.2; 0.7 [0.6–1.4] | 0.8 ± 0.2; 0.7 [0.6–1.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 2.3 ± 5.8; 0.0 [0.0–24.0] | 2.3 ± 5.8; 0.0 [0.0–24.0] | 2.3 ± 5.8; 0.0 [0.0–24.0] |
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

Detroit Metro (DTW), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 3L/21R, 3R/21L, 4L/22R, 4R/22L, 9L/27R, 9R/27L. Modeled hourly rate 60 (synthetic). Synthetic: flows 21 / 22 flow (south) / 3 / 4 flow (north); runway-loss shares 3L/21R 21%, 3R/21L 21%, 4L/22R 21%, 4R/22L 21%, 9L/27R 7%, 9R/27L 7%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus DTW
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport DTW; default model assumptions.
- Outputs: `docs/benchmark/DTW/README.md`, `docs/benchmark/DTW/results.json`, `docs/benchmark/DTW/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
