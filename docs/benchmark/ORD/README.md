# AeroFlo benchmark: ORD

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus ORD` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 9 / 2 / 9 |
| Tower communications loss | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 7 / 13 / 0 |
| Regional / total comms collapse | Activate backup communications | −91% | −77% | 20 / 0 / 0 | 19 / 1 / 0 |
| Data-feed outage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 7 / 13 / 0 |
| Power failure cascade | Manual coordination procedures | −20% | +17% | 9 / 11 / 0 | 3 / 17 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: the advisor found no response that helps; nothing to evaluate.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 9 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- Power failure cascade: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−20%) but its improvement on new seeds is not distinguishable from zero (better in 9 of 20, worse in 11).
- Power failure cascade: the evaluation median (+17%) is less than half the selection-seed result (−20%).
- Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 12 of 20 seeds (lower than no response).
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
| Disruption score (weighted min; airport; lower) | 263.0 ± 176.6; 211.0 [127.5–902.0] | 12100.2 ± 1727.7; 11729.5 [9185.1–16135.4] | 263.0 ± 176.6; 211.0 [127.5–902.0] |
| Avg departure delay (min; airport; lower) | 0.9 ± 0.6; 0.7 [0.6–3.1] | 12.1 ± 1.7; 12.1 [9.5–15.8] | 0.9 ± 0.6; 0.7 [0.6–3.1] |
| 95th-pct departure delay (min; airport; lower) | 3.3 ± 3.2; 2.1 [1.0–14.6] | 73.0 ± 7.0; 73.0 [60.7–83.9] | 3.3 ± 3.2; 2.1 [1.0–14.6] |
| Departures 15+ min late (flights; airport; lower) | 0.6 ± 2.5; 0.0 [0.0–11.0] | 46.1 ± 6.6; 48.5 [33.0–57.0] | 0.6 ± 2.5; 0.0 [0.0–11.0] |
| Avg airborne holding (min; airport; lower) | 0.2 ± 0.1; 0.1 [0.0–0.5] | 0.3 ± 0.2; 0.2 [0.1–0.8] | 0.2 ± 0.1; 0.1 [0.0–0.5] |
| 95th-pct airborne holding (min; airport; lower) | 1.2 ± 1.0; 1.0 [0.0–4.0] | 1.8 ± 1.0; 1.0 [1.0–4.0] | 1.2 ± 1.0; 1.0 [0.0–4.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 79.6 ± 6.7; 78.1 [69.5–94.4] | 73.5 ± 6.5; 72.0 [62.9–88.5] | 79.6 ± 6.7; 78.1 [69.5–94.4] |
| Flights operated (flights; airport; higher) | 461.5 ± 24.3; 462.5 [412.0–502.0] | 451.9 ± 28.6; 451.0 [397.0–519.0] | 461.5 ± 24.3; 462.5 [412.0–502.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 16.8 ± 3.2; 16.3 [11.3–22.3] | 16.3 ± 3.4; 15.7 [11.3–22.3] | 16.8 ± 3.2; 16.3 [11.3–22.3] |
| Avg departure delay, all airports (min; network; lower) | 0.6 ± 0.2; 0.6 [0.5–1.5] | 4.7 ± 0.6; 4.7 [3.5–5.9] | 0.6 ± 0.2; 0.6 [0.5–1.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.7 ± 2.9; 0.0 [0.0–13.0] | 102.5 ± 14.4; 104.5 [75.0–127.0] | 0.7 ± 2.9; 0.0 [0.0–13.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 6.0 ± 1.9; 6.0 [3.0–9.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 7546.6 ± 1184.7; 7359.5 [5298.0–9463.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +11537.1; 0 / 20 / 0 | −11537.1; 20 / 0 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | +11.0; 0 / 20 / 0 | −11.0; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | +69.5; 0 / 20 / 0 | −69.5; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | +46.0; 0 / 20 / 0 | −46.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | +0.1; 2 / 18 / 0 | −0.1; 18 / 2 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 9 / 11 | 0.0; 9 / 0 / 11 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −6.0; 0 / 20 / 0 | +6.0; 20 / 0 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −9.0; 5 / 14 / 1 | +9.0; 14 / 5 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 1 / 15 | 0.0; 1 / 4 / 15 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | +4.1; 0 / 20 / 0 | −4.1; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | +103.0; 0 / 20 / 0 | −103.0; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +6.0; 0 / 20 / 0 | −6.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +7359.5; 0 / 20 / 0 | −7359.5; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"9C/27C","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 149.7 ± 37.7; 139.0 [113.4–261.4] | 782.9 ± 1205.1; 144.2 [113.4–4990.9] | 149.7 ± 37.7; 139.0 [113.4–261.4] |
| Avg departure delay (min; airport; lower) | 0.6 ± 0.1; 0.6 [0.5–0.8] | 0.6 ± 0.0; 0.6 [0.5–0.7] | 0.6 ± 0.1; 0.6 [0.5–0.8] |
| 95th-pct departure delay (min; airport; lower) | 1.2 ± 0.4; 1.0 [0.9–2.4] | 1.1 ± 0.3; 1.0 [0.9–2.2] | 1.2 ± 0.4; 1.0 [0.9–2.4] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.0 [0.0–0.2] | 0.1 ± 0.1; 0.0 [0.0–0.2] | 0.1 ± 0.1; 0.0 [0.0–0.2] |
| 95th-pct airborne holding (min; airport; lower) | 0.3 ± 0.5; 0.0 [0.0–1.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 79.7 ± 6.7; 78.3 [68.5–95.3] | 79.5 ± 6.7; 78.3 [68.5–95.2] | 79.7 ± 6.7; 78.3 [68.5–95.3] |
| Flights operated (flights; airport; higher) | 460.9 ± 26.7; 457.0 [418.0–532.0] | 458.3 ± 26.1; 452.0 [418.0–522.0] | 460.9 ± 26.7; 457.0 [418.0–532.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.8 ± 2.9; 4.4 [2.2–11.0] | 4.7 ± 2.9; 4.4 [2.2–11.0] | 4.8 ± 2.9; 4.4 [2.2–11.0] |
| Avg departure delay, all airports (min; network; lower) | 0.5 ± 0.0; 0.5 [0.5–0.6] | 0.5 ± 0.0; 0.5 [0.5–0.6] | 0.5 ± 0.0; 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 9 / 9 | 0.0; 9 / 2 / 9 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 7 / 4 / 9 | 0.0; 4 / 7 / 9 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 7 / 1 / 12 | 0.0; 1 / 7 / 12 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 5 / 6 / 9 | 0.0; 6 / 5 / 9 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 1 / 1 / 18 | 0.0; 1 / 1 / 18 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 3 / 13 | 0.0; 3 / 4 / 13 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 8 / 10 | 0.0; 8 / 2 / 10 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 1 / 0 / 19 | 0.0; 0 / 1 / 19 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 8 / 3 / 9 | 0.0; 3 / 8 / 9 |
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
| Disruption score (weighted min; airport; lower) | 1205.7 ± 615.5; 1158.2 [424.5–2684.2] | 1454.2 ± 1902.3; 327.9 [132.3–5916.4] | 1205.7 ± 615.5; 1158.2 [424.5–2684.2] |
| Avg departure delay (min; airport; lower) | 3.0 ± 1.6; 2.3 [1.0–7.6] | 0.7 ± 0.2; 0.6 [0.5–1.6] | 3.0 ± 1.6; 2.3 [1.0–7.6] |
| 95th-pct departure delay (min; airport; lower) | 13.3 ± 5.5; 12.5 [3.7–27.8] | 1.7 ± 1.2; 1.4 [1.0–6.2] | 13.3 ± 5.5; 12.5 [3.7–27.8] |
| Departures 15+ min late (flights; airport; lower) | 12.4 ± 16.7; 5.5 [0.0–59.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 12.4 ± 16.7; 5.5 [0.0–59.0] |
| Avg airborne holding (min; airport; lower) | 1.5 ± 0.9; 1.5 [0.0–2.9] | 0.2 ± 0.2; 0.1 [0.0–0.7] | 1.5 ± 0.9; 1.5 [0.0–2.9] |
| 95th-pct airborne holding (min; airport; lower) | 10.7 ± 5.8; 11.0 [0.0–20.0] | 1.8 ± 2.1; 1.0 [0.0–7.0] | 10.7 ± 5.8; 11.0 [0.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 79.7 ± 6.9; 78.7 [70.0–95.3] | 82.4 ± 8.8; 80.9 [71.2–103.4] | 79.7 ± 6.9; 78.7 [70.0–95.3] |
| Flights operated (flights; airport; higher) | 454.8 ± 27.1; 458.0 [405.0–507.0] | 454.4 ± 16.3; 454.5 [422.0–493.0] | 454.8 ± 27.1; 458.0 [405.0–507.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 48.7 ± 7.8; 50.2 [32.9–62.0] | 32.6 ± 4.9; 31.5 [26.0–43.6] | 48.7 ± 7.8; 50.2 [32.9–62.0] |
| Avg departure delay, all airports (min; network; lower) | 1.5 ± 0.6; 1.2 [0.7–3.3] | 0.6 ± 0.1; 0.5 [0.5–1.1] | 1.5 ± 0.6; 1.2 [0.7–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 15.6 ± 24.9; 5.5 [0.0–101.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 15.6 ± 24.9; 5.5 [0.0–101.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −371.5; 13 / 7 / 0 | +371.5; 7 / 13 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −1.7; 20 / 0 / 0 | +1.7; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −10.6; 20 / 0 / 0 | +10.6; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −5.5; 16 / 0 / 4 | +5.5; 0 / 16 / 4 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −1.2; 20 / 0 / 0 | +1.2; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −9.5; 19 / 0 / 1 | +9.5; 0 / 19 / 1 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +2.1; 19 / 1 / 0 | −2.1; 1 / 19 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +4.5; 11 / 9 / 0 | −4.5; 9 / 11 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −16.0; 20 / 0 / 0 | +16.0; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.7; 20 / 0 / 0 | +0.7; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −5.5; 16 / 0 / 4 | +5.5; 0 / 16 / 4 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−91% score on its selection seed; −77% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 10257.7 ± 1576.6; 9830.1 [7777.4–13508.5] | 3277.4 ± 1369.3; 3197.1 [1372.5–6439.3] | 2397.1 ± 1002.4; 2217.0 [967.5–5071.7] |
| Avg departure delay (min; airport; lower) | 23.7 ± 3.3; 22.7 [17.9–31.3] | 8.7 ± 3.5; 7.3 [3.6–17.8] | 7.0 ± 3.0; 5.8 [2.5–14.8] |
| 95th-pct departure delay (min; airport; lower) | 78.8 ± 6.0; 78.7 [67.1–91.3] | 33.2 ± 9.2; 32.0 [16.7–55.5] | 29.4 ± 9.2; 27.9 [14.1–52.2] |
| Departures 15+ min late (flights; airport; lower) | 88.1 ± 11.2; 84.5 [75.0–113.0] | 57.0 ± 22.6; 53.5 [13.0–107.0] | 46.7 ± 20.5; 40.0 [10.0–96.0] |
| Avg airborne holding (min; airport; lower) | 10.8 ± 2.4; 10.5 [6.5–17.1] | 3.3 ± 1.8; 3.5 [0.2–6.3] | 1.9 ± 1.3; 2.1 [0.0–4.4] |
| 95th-pct airborne holding (min; airport; lower) | 48.9 ± 4.3; 48.5 [41.0–54.0] | 16.8 ± 7.4; 17.5 [2.0–26.0] | 10.8 ± 6.9; 11.5 [0.0–21.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 46.9 ± 3.2; 46.3 [42.5–53.6] | 76.0 ± 4.1; 75.2 [69.3–84.9] | 76.8 ± 5.0; 76.4 [67.8–86.9] |
| Flights operated (flights; airport; higher) | 420.4 ± 27.1; 414.0 [378.0–477.0] | 453.1 ± 27.2; 453.0 [394.0–503.0] | 454.4 ± 34.0; 454.0 [403.0–519.0] |
| Arrivals diverted away (flights; airport; lower) | 15.7 ± 5.0; 17.0 [1.0–22.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 69.8 ± 3.7; 70.1 [63.9–75.1] | 44.3 ± 5.8; 45.3 [33.0–54.5] | 36.3 ± 8.1; 37.7 [23.4–52.5] |
| Avg departure delay, all airports (min; network; lower) | 4.2 ± 0.5; 4.2 [3.1–5.2] | 3.1 ± 1.0; 2.8 [1.6–5.5] | 2.6 ± 0.9; 2.3 [1.2–5.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 144.3 ± 18.7; 140.0 [120.0–186.0] | 90.7 ± 37.8; 78.5 [19.0–172.0] | 73.5 ± 35.2; 64.5 [12.0–159.0] |
| Diversions, all airports (flights; network; lower) | 15.7 ± 5.0; 17.0 [1.0–22.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 5.5 ± 2.0; 5.0 [3.0–10.0] | 0.3 ± 0.4; 0.0 [0.0–1.0] | 0.3 ± 0.6; 0.0 [0.0–2.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −7472.2; 20 / 0 / 0 | −7030.1; 20 / 0 / 0 | −915.9; 19 / 1 / 0 |
| Avg departure delay (airport) | −16.7; 20 / 0 / 0 | −14.7; 20 / 0 / 0 | −1.6; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −49.4; 20 / 0 / 0 | −45.5; 20 / 0 / 0 | −3.4; 19 / 1 / 0 |
| Departures 15+ min late (airport) | −42.5; 20 / 0 / 0 | −35.0; 20 / 0 / 0 | −11.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | −8.9; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | −1.5; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −37.5; 20 / 0 / 0 | −31.5; 20 / 0 / 0 | −6.0; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +31.4; 20 / 0 / 0 | +30.5; 20 / 0 / 0 | +0.7; 16 / 4 / 0 |
| Flights operated (airport) | +23.0; 17 / 3 / 0 | +33.5; 18 / 2 / 0 | +1.5; 10 / 9 / 1 |
| Arrivals diverted away (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −32.9; 20 / 0 / 0 | −24.6; 20 / 0 / 0 | −6.6; 20 / 0 / 0 |
| Avg departure delay, all airports (network) | −1.7; 20 / 0 / 0 | −1.3; 19 / 1 / 0 | −0.5; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −68.0; 20 / 0 / 0 | −55.0; 20 / 0 / 0 | −15.0; 20 / 0 / 0 |
| Diversions, all airports (network) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −5.0; 20 / 0 / 0 | −5.0; 20 / 0 / 0 | 0.0; 5 / 5 / 10 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -7861 (95% CI -8331 to -7391).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1291.3 ± 669.6; 1121.9 [353.7–3040.4] | 1310.5 ± 1544.3; 581.4 [135.6–6257.3] | 1291.3 ± 669.6; 1121.9 [353.7–3040.4] |
| Avg departure delay (min; airport; lower) | 4.1 ± 2.1; 3.2 [1.4–10.1] | 0.9 ± 0.6; 0.7 [0.5–3.2] | 4.1 ± 2.1; 3.2 [1.4–10.1] |
| 95th-pct departure delay (min; airport; lower) | 19.1 ± 7.4; 17.8 [7.0–37.8] | 3.1 ± 3.1; 2.0 [1.0–13.8] | 19.1 ± 7.4; 17.8 [7.0–37.8] |
| Departures 15+ min late (flights; airport; lower) | 23.6 ± 18.1; 21.5 [0.0–65.0] | 0.5 ± 2.2; 0.0 [0.0–10.0] | 23.6 ± 18.1; 21.5 [0.0–65.0] |
| Avg airborne holding (min; airport; lower) | 1.0 ± 0.8; 0.8 [0.0–2.3] | 0.2 ± 0.2; 0.1 [0.0–0.7] | 1.0 ± 0.8; 0.8 [0.0–2.3] |
| 95th-pct airborne holding (min; airport; lower) | 7.1 ± 4.9; 6.5 [0.0–15.0] | 1.6 ± 1.9; 1.0 [0.0–6.0] | 7.1 ± 4.9; 6.5 [0.0–15.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 79.5 ± 6.8; 79.2 [68.7–94.2] | 81.3 ± 8.1; 80.3 [70.2–100.0] | 79.5 ± 6.8; 79.2 [68.7–94.2] |
| Flights operated (flights; airport; higher) | 458.6 ± 24.1; 464.0 [410.0–497.0] | 455.4 ± 25.2; 457.0 [414.0–490.0] | 458.6 ± 24.1; 464.0 [410.0–497.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 20.5 ± 8.5; 21.0 [7.5–34.5] | 8.3 ± 5.0; 6.9 [2.2–20.4] | 20.5 ± 8.5; 21.0 [7.5–34.5] |
| Avg departure delay, all airports (min; network; lower) | 1.9 ± 0.8; 1.6 [0.9–4.0] | 0.7 ± 0.3; 0.6 [0.5–1.8] | 1.9 ± 0.8; 1.6 [0.9–4.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 34.6 ± 31.1; 23.5 [0.0–110.0] | 0.7 ± 2.9; 0.0 [0.0–13.0] | 34.6 ± 31.1; 23.5 [0.0–110.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −508.2; 13 / 7 / 0 | +508.2; 7 / 13 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −2.6; 20 / 0 / 0 | +2.6; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −16.1; 20 / 0 / 0 | +16.1; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −21.5; 18 / 0 / 2 | +21.5; 0 / 18 / 2 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −0.6; 19 / 1 / 0 | +0.6; 1 / 19 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −5.0; 17 / 0 / 3 | +5.0; 0 / 17 / 3 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +1.6; 17 / 3 / 0 | −1.6; 3 / 17 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +3.0; 10 / 9 / 1 | −3.0; 9 / 10 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −10.9; 20 / 0 / 0 | +10.9; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −1.1; 20 / 0 / 0 | +1.1; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −23.5; 18 / 0 / 2 | +23.5; 0 / 18 / 2 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 1 / 0 / 19 | 0.0; 0 / 1 / 19 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures** (−20% score on its selection seed; +17% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4929.6 ± 1405.3; 4490.6 [2548.4–7138.6] | 4517.1 ± 1895.8; 4380.0 [1409.1–8362.3] | 5731.6 ± 2407.8; 4922.8 [2503.9–12170.8] |
| Avg departure delay (min; airport; lower) | 13.3 ± 2.7; 13.6 [9.5–21.0] | 10.3 ± 2.5; 10.4 [5.7–15.9] | 11.6 ± 2.5; 11.6 [7.8–17.8] |
| 95th-pct departure delay (min; airport; lower) | 50.1 ± 5.8; 50.9 [40.5–66.2] | 43.4 ± 5.5; 42.5 [34.5–57.7] | 46.3 ± 5.4; 45.5 [37.6–61.6] |
| Departures 15+ min late (flights; airport; lower) | 72.1 ± 14.4; 71.5 [43.0–97.0] | 61.5 ± 15.8; 59.5 [30.0–92.0] | 65.5 ± 14.2; 63.0 [37.0–92.0] |
| Avg airborne holding (min; airport; lower) | 5.4 ± 2.4; 5.1 [1.6–9.8] | 3.3 ± 1.8; 2.7 [0.5–7.8] | 4.0 ± 2.0; 3.5 [0.9–8.8] |
| 95th-pct airborne holding (min; airport; lower) | 31.6 ± 10.0; 32.0 [12.0–46.0] | 22.9 ± 9.2; 21.5 [5.0–39.0] | 25.4 ± 9.9; 24.5 [7.0–41.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 67.0 ± 4.8; 65.3 [60.8–77.4] | 71.0 ± 5.0; 68.9 [63.7–82.9] | 69.7 ± 4.9; 67.9 [62.9–80.3] |
| Flights operated (flights; airport; higher) | 457.6 ± 23.3; 464.0 [405.0–488.0] | 463.3 ± 28.6; 457.0 [419.0–528.0] | 448.1 ± 28.6; 445.5 [406.0–504.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 68.3 ± 3.1; 68.1 [63.1–72.5] | 51.3 ± 3.7; 51.5 [41.9–56.3] | 61.9 ± 3.4; 61.6 [55.3–66.6] |
| Avg departure delay, all airports (min; network; lower) | 2.9 ± 0.4; 2.7 [2.3–4.2] | 2.6 ± 0.4; 2.5 [1.9–3.8] | 2.8 ± 0.4; 2.6 [2.2–4.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 118.7 ± 23.9; 115.0 [71.0–165.0] | 101.7 ± 27.3; 99.0 [54.0–151.0] | 108.3 ± 23.9; 105.5 [62.0–160.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.4 ± 1.6; 1.0 [0.0–5.0] | 0.8 ± 0.6; 1.0 [0.0–2.0] | 1.1 ± 0.9; 1.0 [0.0–4.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | +615.7; 9 / 11 / 0 | −1056.4; 14 / 6 / 0 | +535.0; 3 / 17 / 0 |
| Avg departure delay (airport) | −1.6; 20 / 0 / 0 | −2.8; 20 / 0 / 0 | +1.3; 1 / 19 / 0 |
| 95th-pct departure delay (airport) | −3.9; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | +2.2; 0 / 20 / 0 |
| Departures 15+ min late (airport) | −6.0; 20 / 0 / 0 | −10.0; 20 / 0 / 0 | +4.0; 1 / 16 / 3 |
| Avg airborne holding (airport) | −1.2; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | +0.7; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | −5.0; 20 / 0 / 0 | −8.0; 20 / 0 / 0 | +2.0; 0 / 19 / 1 |
| Operations per hour (window) (airport) | +2.8; 20 / 0 / 0 | +4.0; 20 / 0 / 0 | −1.1; 0 / 20 / 0 |
| Flights operated (airport) | −12.5; 7 / 12 / 1 | +8.0; 13 / 7 / 0 | −18.5; 5 / 15 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −6.2; 20 / 0 / 0 | −16.6; 20 / 0 / 0 | +10.3; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.1; 17 / 3 / 0 | −0.2; 18 / 2 / 0 | +0.1; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | −9.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | +7.0; 2 / 18 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 5 / 6 / 9 | −0.5; 10 / 5 / 5 | 0.0; 2 / 7 / 11 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 802 (95% CI -141 to 1745).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 236.8 ± 128.6; 199.9 [146.9–716.1] | 236.8 ± 128.6; 199.9 [146.9–716.1] | 236.8 ± 128.6; 199.9 [146.9–716.1] |
| Avg departure delay (min; airport; lower) | 0.9 ± 0.3; 0.8 [0.6–1.9] | 0.9 ± 0.3; 0.8 [0.6–1.9] | 0.9 ± 0.3; 0.8 [0.6–1.9] |
| 95th-pct departure delay (min; airport; lower) | 3.0 ± 1.6; 2.7 [1.6–8.3] | 3.0 ± 1.6; 2.7 [1.6–8.3] | 3.0 ± 1.6; 2.7 [1.6–8.3] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.0 [0.0–0.5] | 0.1 ± 0.1; 0.0 [0.0–0.5] | 0.1 ± 0.1; 0.0 [0.0–0.5] |
| 95th-pct airborne holding (min; airport; lower) | 0.8 ± 1.3; 0.0 [0.0–4.0] | 0.8 ± 1.3; 0.0 [0.0–4.0] | 0.8 ± 1.3; 0.0 [0.0–4.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 83.3 ± 9.2; 80.4 [71.8–105.6] | 83.3 ± 9.2; 80.4 [71.8–105.6] | 83.3 ± 9.2; 80.4 [71.8–105.6] |
| Flights operated (flights; airport; higher) | 456.3 ± 25.0; 451.5 [418.0–529.0] | 456.3 ± 25.0; 451.5 [418.0–529.0] | 456.3 ± 25.0; 451.5 [418.0–529.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 6.2 ± 4.0; 4.4 [2.2–18.2] | 6.2 ± 4.0; 4.4 [2.2–18.2] | 6.2 ± 4.0; 4.4 [2.2–18.2] |
| Avg departure delay, all airports (min; network; lower) | 0.7 ± 0.1; 0.6 [0.6–1.3] | 0.7 ± 0.1; 0.6 [0.6–1.3] | 0.7 ± 0.1; 0.6 [0.6–1.3] |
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

Chicago O'Hare (ORD), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 9C/27C, 9L/27R, 9R/27L, 10C/28C, 10L/28R, 10R/28L. Modeled hourly rate 100 (synthetic). Synthetic: flows 27 / 28 flow (west) / 9 / 10 flow (east); runway-loss shares 4L/22R 6%, 4R/22L 6%, 9C/27C 17%, 9L/27R 17%, 9R/27L 17%, 10C/28C 17%, 10L/28R 17%, 10R/28L 6%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus ORD
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport ORD; default model assumptions.
- Outputs: `docs/benchmark/ORD/README.md`, `docs/benchmark/ORD/results.json`, `docs/benchmark/ORD/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
