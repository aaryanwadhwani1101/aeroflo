# AeroFlo benchmark: LAX

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus LAX` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | Runway configuration change | −56% | −31% | 13 / 7 / 0 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 4 / 2 / 14 |
| Tower communications loss | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 8 / 12 / 0 |
| Regional / total comms collapse | Activate backup communications | −68% | −69% | 20 / 0 / 0 | 18 / 2 / 0 |
| Data-feed outage | Manual coordination procedures | −85% | −69% | 12 / 8 / 0 | 5 / 8 / 7 |
| Power failure cascade | Manual coordination procedures + Divert long holds | −19% | +17% | 3 / 17 / 0 | 1 / 19 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's pick (Runway configuration change) looked good on its selection seed (−56%) but its improvement on new seeds is not distinguishable from zero (better in 13 of 20, worse in 7).
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- Data-feed outage: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−85%) but its improvement on new seeds is not distinguishable from zero (better in 12 of 20, worse in 8).
- Data-feed outage: AeroFlo and the playbook are not distinguishable (5 better, 8 worse, 7 tied).
- Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- Power failure cascade: AeroFlo's pick (Manual coordination procedures + Divert long holds) looked good on its selection seed (−19%) but its improvement on new seeds is not distinguishable from zero (better in 3 of 20, worse in 17).
- Power failure cascade: the evaluation median (+17%) is less than half the selection-seed result (−19%).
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

AeroFlo's pick: **Runway configuration change** (−56% score on its selection seed; −31% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 642.4 ± 406.6; 526.7 [144.1–1747.2] | 9611.9 ± 1553.9; 9176.6 [7440.4–12996.9] | 714.4 ± 692.9; 346.7 [143.3–2838.4] |
| Avg departure delay (min; airport; lower) | 1.3 ± 0.6; 1.1 [0.6–3.4] | 5.3 ± 1.1; 5.1 [3.1–7.5] | 0.7 ± 0.2; 0.7 [0.6–1.6] |
| 95th-pct departure delay (min; airport; lower) | 5.1 ± 3.1; 4.5 [1.2–13.8] | 38.2 ± 19.4; 40.1 [3.9–70.6] | 2.1 ± 1.3; 1.8 [1.0–7.2] |
| Departures 15+ min late (flights; airport; lower) | 0.3 ± 1.6; 0.0 [0.0–7.0] | 14.4 ± 4.4; 14.0 [7.0–25.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 1.1 ± 0.8; 0.9 [0.1–3.3] | 1.0 ± 0.7; 0.7 [0.1–2.8] | 0.3 ± 0.2; 0.3 [0.0–0.8] |
| 95th-pct airborne holding (min; airport; lower) | 6.3 ± 3.9; 6.0 [1.0–14.0] | 5.5 ± 3.9; 4.0 [1.0–14.0] | 2.3 ± 1.5; 2.0 [0.0–6.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 75.5 ± 3.0; 75.5 [69.0–82.2] | 72.8 ± 3.7; 73.1 [64.3–79.7] | 75.7 ± 3.5; 75.7 [69.2–83.7] |
| Flights operated (flights; airport; higher) | 433.4 ± 21.1; 432.5 [391.0–479.0] | 415.1 ± 24.2; 411.5 [372.0–468.0] | 435.5 ± 23.6; 434.5 [382.0–488.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 25.2 ± 6.8; 25.6 [14.8–36.1] | 23.6 ± 6.1; 22.6 [13.5–33.0] | 18.7 ± 3.6; 18.2 [13.5–26.7] |
| Avg departure delay, all airports (min; network; lower) | 0.7 ± 0.2; 0.7 [0.5–1.3] | 4.0 ± 0.7; 4.1 [3.0–5.5] | 0.6 ± 0.1; 0.5 [0.5–0.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.3 ± 1.6; 0.0 [0.0–7.0] | 58.4 ± 10.8; 60.0 [37.0–87.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 4.9 ± 1.6; 5.0 [3.0–9.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 5905.9 ± 1004.6; 5817.5 [3794.0–8121.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −87.3; 13 / 7 / 0 | +8890.2; 0 / 20 / 0 | −8824.8; 20 / 0 / 0 |
| Avg departure delay (airport) | −0.5; 20 / 0 / 0 | +3.8; 0 / 20 / 0 | −4.4; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −2.7; 19 / 1 / 0 | +36.4; 0 / 20 / 0 | −38.1; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 1 / 0 / 19 | +14.0; 0 / 20 / 0 | −14.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −0.6; 20 / 0 / 0 | −0.1; 17 / 3 / 0 | −0.4; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −4.0; 19 / 0 / 1 | −0.5; 10 / 1 / 9 | −1.5; 19 / 0 / 1 |
| Operations per hour (window) (airport) | +0.1; 12 / 8 / 0 | −2.5; 0 / 20 / 0 | +2.6; 20 / 0 / 0 |
| Flights operated (airport) | +1.5; 11 / 9 / 0 | −19.0; 3 / 17 / 0 | +24.0; 17 / 3 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −7.7; 18 / 0 / 2 | −0.3; 10 / 1 / 9 | −2.4; 17 / 0 / 3 |
| Avg departure delay, all airports (network) | −0.1; 20 / 0 / 0 | +3.3; 0 / 20 / 0 | −3.5; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 1 / 0 / 19 | +59.5; 0 / 20 / 0 | −60.0; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +5.0; 0 / 20 / 0 | −5.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +5817.5; 0 / 20 / 0 | −5817.5; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 72 (95% CI -258 to 402).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"6L/24R","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 187.0 ± 72.3; 170.3 [110.2–438.7] | 260.9 ± 256.7; 170.3 [110.2–1165.5] | 187.0 ± 72.3; 170.3 [110.2–438.7] |
| Avg departure delay (min; airport; lower) | 0.6 ± 0.1; 0.6 [0.5–1.2] | 0.6 ± 0.1; 0.6 [0.5–1.1] | 0.6 ± 0.1; 0.6 [0.5–1.2] |
| 95th-pct departure delay (min; airport; lower) | 1.6 ± 0.9; 1.4 [1.0–5.2] | 1.5 ± 0.8; 1.4 [1.0–4.5] | 1.6 ± 0.9; 1.4 [1.0–5.2] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.2 ± 0.1; 0.1 [0.0–0.5] | 0.1 ± 0.1; 0.1 [0.0–0.4] | 0.2 ± 0.1; 0.1 [0.0–0.5] |
| 95th-pct airborne holding (min; airport; lower) | 1.3 ± 1.1; 1.0 [0.0–4.0] | 1.1 ± 0.9; 1.0 [0.0–3.0] | 1.3 ± 1.1; 1.0 [0.0–4.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 73.9 ± 3.6; 73.8 [66.7–81.5] | 74.0 ± 3.6; 73.8 [66.7–81.7] | 73.9 ± 3.6; 73.8 [66.7–81.5] |
| Flights operated (flights; airport; higher) | 430.7 ± 18.7; 430.5 [395.0–463.0] | 431.1 ± 19.0; 430.5 [395.0–462.0] | 430.7 ± 18.7; 430.5 [395.0–463.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 7.2 ± 2.9; 6.6 [2.2–13.2] | 7.1 ± 2.7; 6.6 [2.2–11.0] | 7.2 ± 2.9; 6.6 [2.2–13.2] |
| Avg departure delay, all airports (min; network; lower) | 0.5 ± 0.1; 0.5 [0.5–0.7] | 0.5 ± 0.1; 0.5 [0.5–0.7] | 0.5 ± 0.1; 0.5 [0.5–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 4 / 14 | 0.0; 4 / 2 / 14 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 2 / 14 | 0.0; 2 / 4 / 14 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 3 / 14 | 0.0; 3 / 3 / 14 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 5 / 1 / 14 | 0.0; 1 / 5 / 14 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 0 / 17 | 0.0; 0 / 3 / 17 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 0 / 16 | 0.0; 0 / 4 / 16 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 3 / 14 | 0.0; 3 / 3 / 14 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 1 / 0 / 19 | 0.0; 0 / 1 / 19 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 3 / 1 / 16 | 0.0; 1 / 3 / 16 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1283.9 ± 593.7; 1190.5 [355.5–2419.1] | 1620.0 ± 1565.3; 1176.2 [127.6–4285.9] | 1283.9 ± 593.7; 1190.5 [355.5–2419.1] |
| Avg departure delay (min; airport; lower) | 2.2 ± 1.0; 2.1 [0.8–4.3] | 0.6 ± 0.1; 0.6 [0.5–0.8] | 2.2 ± 1.0; 2.1 [0.8–4.3] |
| 95th-pct departure delay (min; airport; lower) | 10.1 ± 4.2; 10.3 [3.2–18.1] | 1.6 ± 0.5; 1.6 [1.0–3.5] | 10.1 ± 4.2; 10.3 [3.2–18.1] |
| Departures 15+ min late (flights; airport; lower) | 4.1 ± 6.2; 1.0 [0.0–21.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 4.1 ± 6.2; 1.0 [0.0–21.0] |
| Avg airborne holding (min; airport; lower) | 2.4 ± 1.1; 2.4 [0.6–4.1] | 0.2 ± 0.2; 0.2 [0.0–0.7] | 2.4 ± 1.1; 2.4 [0.6–4.1] |
| 95th-pct airborne holding (min; airport; lower) | 12.8 ± 5.1; 14.0 [4.0–22.0] | 1.5 ± 1.4; 1.0 [0.0–5.0] | 12.8 ± 5.1; 14.0 [4.0–22.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 66.0 ± 3.3; 66.2 [58.1–70.5] | 70.4 ± 4.7; 70.4 [59.3–80.6] | 66.0 ± 3.3; 66.2 [58.1–70.5] |
| Flights operated (flights; airport; higher) | 436.4 ± 18.3; 431.5 [404.0–472.0] | 428.3 ± 23.8; 429.5 [383.0–478.0] | 436.4 ± 18.3; 431.5 [404.0–472.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 47.6 ± 4.5; 49.3 [37.6–53.0] | 29.1 ± 3.4; 28.2 [26.0–37.0] | 47.6 ± 4.5; 49.3 [37.6–53.0] |
| Avg departure delay, all airports (min; network; lower) | 0.8 ± 0.2; 0.8 [0.6–1.4] | 0.5 ± 0.0; 0.5 [0.5–0.6] | 0.8 ± 0.2; 0.8 [0.6–1.4] |
| Departures 15+ min late, all airports (flights; network; lower) | 4.5 ± 7.1; 1.0 [0.0–25.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 4.5 ± 7.1; 1.0 [0.0–25.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −263.3; 12 / 8 / 0 | +263.3; 8 / 12 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −1.5; 20 / 0 / 0 | +1.5; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −8.7; 20 / 0 / 0 | +8.7; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −1.0; 12 / 0 / 8 | +1.0; 0 / 12 / 8 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −2.1; 20 / 0 / 0 | +2.1; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −12.5; 20 / 0 / 0 | +12.5; 0 / 20 / 0 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +3.5; 20 / 0 / 0 | −3.5; 0 / 20 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −7.5; 7 / 12 / 1 | +7.5; 12 / 7 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −19.9; 20 / 0 / 0 | +19.9; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.3; 20 / 0 / 0 | +0.3; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −1.0; 12 / 0 / 8 | +1.0; 0 / 12 / 8 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−68% score on its selection seed; −69% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 11814.5 ± 1127.0; 12059.7 [9983.0–14029.7] | 4127.6 ± 1227.6; 4322.0 [1522.6–6534.8] | 3517.9 ± 1001.5; 3507.4 [1586.4–5418.2] |
| Avg departure delay (min; airport; lower) | 23.7 ± 2.4; 23.8 [18.6–26.8] | 8.2 ± 2.3; 8.5 [3.0–13.6] | 6.9 ± 2.1; 6.8 [3.0–11.6] |
| 95th-pct departure delay (min; airport; lower) | 68.6 ± 7.0; 69.4 [56.8–80.6] | 25.6 ± 5.3; 26.8 [11.4–35.0] | 22.7 ± 4.6; 22.6 [12.4–30.9] |
| Departures 15+ min late (flights; airport; lower) | 97.7 ± 9.1; 99.0 [83.0–113.0] | 56.4 ± 23.4; 60.0 [4.0–95.0] | 46.5 ± 22.6; 46.0 [5.0–91.0] |
| Avg airborne holding (min; airport; lower) | 17.1 ± 2.5; 16.7 [12.6–22.4] | 7.1 ± 2.2; 7.6 [2.7–10.1] | 5.9 ± 2.1; 6.4 [1.9–9.8] |
| 95th-pct airborne holding (min; airport; lower) | 53.3 ± 1.7; 54.0 [48.0–55.0] | 26.0 ± 6.8; 26.5 [12.0–36.0] | 23.2 ± 6.1; 24.0 [10.0–31.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 35.3 ± 1.9; 35.5 [31.1–39.1] | 63.1 ± 1.9; 63.7 [59.3–65.7] | 64.8 ± 2.3; 65.1 [59.8–68.1] |
| Flights operated (flights; airport; higher) | 403.3 ± 19.9; 402.0 [361.0–447.0] | 433.8 ± 17.3; 436.0 [393.0–469.0] | 432.9 ± 20.3; 432.0 [402.0–474.0] |
| Arrivals diverted away (flights; airport; lower) | 15.5 ± 4.8; 17.0 [5.0–23.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 62.1 ± 2.4; 62.0 [58.2–65.7] | 39.5 ± 2.7; 39.5 [35.6–45.7] | 38.7 ± 1.9; 38.4 [36.1–42.3] |
| Avg departure delay, all airports (min; network; lower) | 3.3 ± 0.4; 3.3 [2.5–4.1] | 2.0 ± 0.6; 2.0 [1.1–3.1] | 1.8 ± 0.5; 1.7 [1.1–2.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 122.5 ± 12.1; 123.0 [102.0–143.0] | 68.2 ± 30.6; 66.5 [4.0–125.0] | 53.4 ± 28.0; 52.5 [5.0–114.0] |
| Diversions, all airports (flights; network; lower) | 15.5 ± 4.8; 17.0 [5.0–23.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.1 ± 1.0; 1.0 [0.0–3.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −8355.4; 20 / 0 / 0 | −7754.5; 20 / 0 / 0 | −852.0; 18 / 2 / 0 |
| Avg departure delay (airport) | −17.5; 20 / 0 / 0 | −15.8; 20 / 0 / 0 | −1.8; 17 / 3 / 0 |
| 95th-pct departure delay (airport) | −45.3; 20 / 0 / 0 | −41.1; 20 / 0 / 0 | −2.8; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −48.5; 20 / 0 / 0 | −41.0; 18 / 1 / 1 | −12.0; 16 / 4 / 0 |
| Avg airborne holding (airport) | −11.6; 20 / 0 / 0 | −10.2; 20 / 0 / 0 | −1.3; 19 / 1 / 0 |
| 95th-pct airborne holding (airport) | −29.5; 20 / 0 / 0 | −26.5; 20 / 0 / 0 | −3.0; 18 / 1 / 1 |
| Operations per hour (window) (airport) | +29.3; 20 / 0 / 0 | +28.1; 20 / 0 / 0 | +1.8; 19 / 1 / 0 |
| Flights operated (airport) | +30.0; 18 / 2 / 0 | +34.5; 19 / 1 / 0 | 0.0; 10 / 10 / 0 |
| Arrivals diverted away (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −23.4; 20 / 0 / 0 | −23.3; 20 / 0 / 0 | −0.6; 11 / 6 / 3 |
| Avg departure delay, all airports (network) | −1.6; 20 / 0 / 0 | −1.3; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −66.5; 20 / 0 / 0 | −64.0; 18 / 2 / 0 | −14.5; 16 / 3 / 1 |
| Diversions, all airports (network) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 13 / 0 / 7 | −1.0; 13 / 0 / 7 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -8297 (95% CI -8742 to -7852).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **Manual coordination procedures** (−85% score on its selection seed; −69% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1535.6 ± 686.3; 1495.1 [537.9–2761.7] | 1139.4 ± 1042.4; 674.6 [166.3–3137.7] | 1406.1 ± 1572.5; 565.5 [166.3–4504.7] |
| Avg departure delay (min; airport; lower) | 3.0 ± 1.2; 3.0 [1.2–5.7] | 0.7 ± 0.2; 0.7 [0.6–1.2] | 0.7 ± 0.1; 0.7 [0.6–1.2] |
| 95th-pct departure delay (min; airport; lower) | 12.6 ± 4.0; 11.8 [5.5–20.5] | 2.2 ± 1.2; 1.8 [1.0–5.6] | 2.1 ± 1.2; 1.8 [1.0–6.3] |
| Departures 15+ min late (flights; airport; lower) | 8.3 ± 10.5; 3.5 [0.0–34.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 2.7 ± 1.3; 2.8 [0.3–4.2] | 0.3 ± 0.3; 0.2 [0.0–1.2] | 0.3 ± 0.3; 0.2 [0.0–1.2] |
| 95th-pct airborne holding (min; airport; lower) | 14.2 ± 5.6; 15.0 [3.0–23.0] | 2.4 ± 2.1; 1.5 [0.0–8.0] | 2.3 ± 2.0; 1.5 [0.0–8.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 68.5 ± 2.9; 68.3 [61.2–72.9] | 72.5 ± 4.3; 72.2 [61.7–81.5] | 72.3 ± 4.2; 72.3 [61.7–81.4] |
| Flights operated (flights; airport; higher) | 434.6 ± 21.6; 431.5 [397.0–473.0] | 432.8 ± 19.2; 435.0 [380.0–472.0] | 431.6 ± 21.3; 428.5 [380.0–472.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 24.0 ± 4.3; 24.8 [11.3–29.5] | 10.1 ± 4.9; 9.7 [4.4–22.0] | 9.7 ± 4.8; 8.0 [4.4–22.0] |
| Avg departure delay, all airports (min; network; lower) | 1.1 ± 0.4; 1.1 [0.7–1.8] | 0.6 ± 0.1; 0.6 [0.5–0.8] | 0.6 ± 0.1; 0.5 [0.5–0.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 8.8 ± 11.2; 4.0 [0.0–36.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −893.1; 12 / 8 / 0 | −813.5; 12 / 8 / 0 | 0.0; 5 / 8 / 7 |
| Avg departure delay (airport) | −2.2; 20 / 0 / 0 | −2.2; 20 / 0 / 0 | 0.0; 9 / 4 / 7 |
| 95th-pct departure delay (airport) | −10.6; 20 / 0 / 0 | −10.8; 20 / 0 / 0 | 0.0; 7 / 6 / 7 |
| Departures 15+ min late (airport) | −3.5; 17 / 0 / 3 | −3.5; 17 / 0 / 3 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −2.5; 20 / 0 / 0 | −2.5; 20 / 0 / 0 | 0.0; 10 / 3 / 7 |
| 95th-pct airborne holding (airport) | −13.0; 20 / 0 / 0 | −13.0; 20 / 0 / 0 | 0.0; 3 / 0 / 17 |
| Operations per hour (window) (airport) | +3.8; 19 / 1 / 0 | +4.0; 20 / 0 / 0 | 0.0; 4 / 9 / 7 |
| Flights operated (airport) | −1.5; 9 / 11 / 0 | −4.0; 7 / 12 / 1 | 0.0; 5 / 8 / 7 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.4; 19 / 0 / 1 | −14.6; 19 / 0 / 1 | 0.0; 4 / 0 / 16 |
| Avg departure delay, all airports (network) | −0.5; 20 / 0 / 0 | −0.5; 20 / 0 / 0 | 0.0; 11 / 2 / 7 |
| Departures 15+ min late, all airports (network) | −4.0; 17 / 0 / 3 | −4.0; 17 / 0 / 3 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -129 (95% CI -1011 to 752).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures + Divert long holds** (−19% score on its selection seed; +17% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 8298.5 ± 1478.7; 8518.2 [5668.1–11152.0] | 7187.9 ± 1589.0; 7096.0 [3899.7–11677.4] | 9707.7 ± 2574.9; 9628.4 [4338.4–14879.0] |
| Avg departure delay (min; airport; lower) | 17.4 ± 2.4; 17.3 [13.8–22.6] | 14.3 ± 1.9; 14.4 [10.5–17.4] | 8.1 ± 1.4; 8.2 [5.7–11.5] |
| 95th-pct departure delay (min; airport; lower) | 47.1 ± 3.4; 48.2 [41.5–52.9] | 41.8 ± 3.3; 40.6 [37.2–49.3] | 38.7 ± 5.2; 37.6 [29.5–50.3] |
| Departures 15+ min late (flights; airport; lower) | 94.5 ± 11.3; 93.5 [78.0–116.0] | 85.8 ± 10.6; 85.0 [64.0–105.0] | 40.8 ± 7.3; 41.5 [30.0–55.0] |
| Avg airborne holding (min; airport; lower) | 13.7 ± 2.7; 13.9 [8.6–19.6] | 10.1 ± 2.3; 10.6 [6.0–13.7] | 3.2 ± 0.8; 3.1 [1.9–4.4] |
| 95th-pct airborne holding (min; airport; lower) | 47.6 ± 4.7; 49.5 [39.0–54.0] | 38.5 ± 5.2; 39.0 [27.0–48.0] | 17.5 ± 2.3; 18.0 [13.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 49.4 ± 3.2; 50.2 [43.6–53.8] | 53.9 ± 3.3; 54.0 [47.1–58.3] | 51.4 ± 3.2; 51.7 [45.5–55.6] |
| Flights operated (flights; airport; higher) | 433.6 ± 17.8; 434.0 [381.0–457.0] | 429.0 ± 17.5; 428.0 [400.0–463.0] | 394.8 ± 22.3; 391.5 [360.0–430.0] |
| Arrivals diverted away (flights; airport; lower) | 0.4 ± 0.9; 0.0 [0.0–3.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 21.0 ± 5.3; 20.5 [10.0–30.0] |
| Peak risk index (0–100; airport; lower) | 61.3 ± 2.4; 61.2 [58.1–67.5] | 47.4 ± 2.6; 47.3 [43.4–54.6] | 56.2 ± 2.4; 55.7 [52.9–62.9] |
| Avg departure delay, all airports (min; network; lower) | 2.3 ± 0.3; 2.2 [1.8–3.0] | 2.3 ± 0.3; 2.2 [1.8–3.1] | 2.1 ± 0.3; 2.0 [1.6–2.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 120.0 ± 13.0; 119.5 [95.0–140.0] | 107.8 ± 12.7; 108.0 [78.0–130.0] | 53.0 ± 9.3; 54.5 [36.0–70.0] |
| Diversions, all airports (flights; network; lower) | 0.4 ± 0.9; 0.0 [0.0–3.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 21.0 ± 5.3; 20.5 [10.0–30.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.5 ± 0.6; 0.0 [0.0–2.0] | 0.3 ± 0.4; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | +1270.4; 3 / 17 / 0 | −1251.7; 17 / 3 / 0 | +2427.3; 1 / 19 / 0 |
| Avg departure delay (airport) | −9.3; 20 / 0 / 0 | −3.1; 20 / 0 / 0 | −6.4; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −8.5; 20 / 0 / 0 | −4.7; 20 / 0 / 0 | −2.8; 14 / 4 / 2 |
| Departures 15+ min late (airport) | −53.0; 20 / 0 / 0 | −8.5; 19 / 1 / 0 | −45.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −10.5; 20 / 0 / 0 | −3.8; 20 / 0 / 0 | −7.1; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −31.5; 20 / 0 / 0 | −8.0; 20 / 0 / 0 | −20.0; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +1.9; 20 / 0 / 0 | +4.4; 20 / 0 / 0 | −2.5; 0 / 20 / 0 |
| Flights operated (airport) | −36.5; 0 / 20 / 0 | −6.0; 6 / 14 / 0 | −37.0; 0 / 20 / 0 |
| Arrivals diverted away (airport) | +20.5; 0 / 20 / 0 | 0.0; 4 / 0 / 16 | +20.5; 0 / 20 / 0 |
| Peak risk index (airport) | −5.2; 20 / 0 / 0 | −14.1; 20 / 0 / 0 | +8.8; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.1; 20 / 0 / 0 | +0.0; 9 / 11 / 0 | −0.2; 19 / 1 / 0 |
| Departures 15+ min late, all airports (network) | −69.5; 20 / 0 / 0 | −12.0; 18 / 2 / 0 | −54.0; 20 / 0 / 0 |
| Diversions, all airports (network) | +20.5; 0 / 20 / 0 | 0.0; 4 / 0 / 16 | +20.5; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | 0.0; 8 / 1 / 11 | 0.0; 5 / 2 / 13 | 0.0; 5 / 1 / 14 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 1409 (95% CI 602 to 2217).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 195.8 ± 42.0; 186.0 [138.1–297.0] | 195.8 ± 42.0; 186.0 [138.1–297.0] | 195.8 ± 42.0; 186.0 [138.1–297.0] |
| Avg departure delay (min; airport; lower) | 0.7 ± 0.1; 0.7 [0.6–0.9] | 0.7 ± 0.1; 0.7 [0.6–0.9] | 0.7 ± 0.1; 0.7 [0.6–0.9] |
| 95th-pct departure delay (min; airport; lower) | 2.3 ± 0.6; 2.1 [1.4–3.5] | 2.3 ± 0.6; 2.1 [1.4–3.5] | 2.3 ± 0.6; 2.1 [1.4–3.5] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.1 [0.0–0.3] | 0.1 ± 0.1; 0.1 [0.0–0.3] | 0.1 ± 0.1; 0.1 [0.0–0.3] |
| 95th-pct airborne holding (min; airport; lower) | 1.0 ± 0.7; 1.0 [0.0–3.0] | 1.0 ± 0.7; 1.0 [0.0–3.0] | 1.0 ± 0.7; 1.0 [0.0–3.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 65.3 ± 5.1; 64.2 [54.4–74.5] | 65.3 ± 5.1; 64.2 [54.4–74.5] | 65.3 ± 5.1; 64.2 [54.4–74.5] |
| Flights operated (flights; airport; higher) | 431.6 ± 17.8; 433.0 [400.0–461.0] | 431.6 ± 17.8; 433.0 [400.0–461.0] | 431.6 ± 17.8; 433.0 [400.0–461.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 6.1 ± 1.9; 6.6 [2.8–11.0] | 6.1 ± 1.9; 6.6 [2.8–11.0] | 6.1 ± 1.9; 6.6 [2.8–11.0] |
| Avg departure delay, all airports (min; network; lower) | 0.6 ± 0.0; 0.6 [0.5–0.6] | 0.6 ± 0.0; 0.6 [0.5–0.6] | 0.6 ± 0.0; 0.6 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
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

Los Angeles Intl (LAX), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 6L/24R, 6R/24L, 7L/25R, 7R/25L. Modeled hourly rate 80 (synthetic). Synthetic: flows 24 / 25 flow (west) / 6 / 7 flow (east); runway-loss shares 6L/24R 25%, 6R/24L 25%, 7L/25R 25%, 7R/25L 25%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus LAX
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport LAX; default model assumptions.
- Outputs: `docs/benchmark/LAX/README.md`, `docs/benchmark/LAX/results.json`, `docs/benchmark/LAX/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
