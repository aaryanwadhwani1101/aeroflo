# AeroFlo benchmark: DFW

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus DFW` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 4 / 0 / 16 |
| Tower communications loss | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 7 / 13 / 0 |
| Regional / total comms collapse | Activate backup communications | −61% | −65% | 20 / 0 / 0 | 1 / 19 / 0 |
| Data-feed outage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 6 / 14 / 0 |
| Power failure cascade | Manual coordination procedures | −16% | −18% | 17 / 3 / 0 | 7 / 13 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: the advisor found no response that helps; nothing to evaluate.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- Power failure cascade: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−16%) but its improvement on new seeds is not distinguishable from zero (better in 17 of 20, worse in 3).
- Power failure cascade: AeroFlo and the playbook are not distinguishable (7 better, 13 worse, 0 tied).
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
| Disruption score (weighted min; airport; lower) | 183.7 ± 53.1; 170.5 [129.4–360.8] | 8637.7 ± 2107.9; 8350.0 [5934.3–14366.2] | 183.7 ± 53.1; 170.5 [129.4–360.8] |
| Avg departure delay (min; airport; lower) | 0.7 ± 0.1; 0.6 [0.6–1.1] | 10.0 ± 1.6; 9.9 [6.9–12.7] | 0.7 ± 0.1; 0.6 [0.6–1.1] |
| 95th-pct departure delay (min; airport; lower) | 1.8 ± 0.7; 1.6 [1.0–3.8] | 64.8 ± 7.0; 66.3 [50.6–78.7] | 1.8 ± 0.7; 1.6 [1.0–3.8] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 41.8 ± 6.6; 41.0 [29.0–54.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.1 ± 0.1; 0.1 [0.0–0.3] | 0.1 ± 0.1; 0.1 [0.0–0.3] | 0.1 ± 0.1; 0.1 [0.0–0.3] |
| 95th-pct airborne holding (min; airport; lower) | 0.8 ± 0.6; 1.0 [0.0–2.0] | 0.9 ± 0.6; 1.0 [0.0–2.0] | 0.8 ± 0.6; 1.0 [0.0–2.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 79.9 ± 4.4; 78.7 [73.3–89.5] | 76.5 ± 4.6; 75.6 [69.7–85.8] | 79.9 ± 4.4; 78.7 [73.3–89.5] |
| Flights operated (flights; airport; higher) | 451.2 ± 23.2; 454.0 [412.0–493.0] | 449.1 ± 20.3; 449.5 [407.0–482.0] | 451.2 ± 23.2; 454.0 [412.0–493.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 14.0 ± 3.1; 13.5 [9.7–22.3] | 13.8 ± 3.1; 13.0 [9.7–22.3] | 14.0 ± 3.1; 13.5 [9.7–22.3] |
| Avg departure delay, all airports (min; network; lower) | 0.6 ± 0.0; 0.5 [0.5–0.7] | 4.2 ± 0.6; 4.2 [2.9–5.1] | 0.6 ± 0.0; 0.5 [0.5–0.7] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 92.6 ± 13.3; 91.5 [63.0–111.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 4.2 ± 2.2; 5.0 [0.0–8.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 5033.4 ± 948.9; 5002.5 [3204.0–6610.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +8194.4; 0 / 20 / 0 | −8194.4; 20 / 0 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | +9.2; 0 / 20 / 0 | −9.2; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | +65.0; 0 / 20 / 0 | −65.0; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | +41.0; 0 / 20 / 0 | −41.0; 20 / 0 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | +0.0; 4 / 16 / 0 | −0.0; 16 / 4 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 1 / 4 / 15 | 0.0; 4 / 1 / 15 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −3.4; 0 / 20 / 0 | +3.4; 20 / 0 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +0.5; 10 / 9 / 1 | −0.5; 9 / 10 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 0 / 17 | 0.0; 0 / 3 / 17 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | +3.7; 0 / 20 / 0 | −3.7; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | +91.5; 0 / 20 / 0 | −91.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +5.0; 0 / 19 / 1 | −5.0; 19 / 0 / 1 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +5002.5; 0 / 20 / 0 | −5002.5; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"17C/35C","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 151.8 ± 24.5; 145.7 [127.6–235.3] | 253.8 ± 323.1; 150.5 [127.6–1561.8] | 151.8 ± 24.5; 145.7 [127.6–235.3] |
| Avg departure delay (min; airport; lower) | 0.6 ± 0.1; 0.6 [0.5–0.9] | 0.6 ± 0.1; 0.6 [0.5–0.9] | 0.6 ± 0.1; 0.6 [0.5–0.9] |
| 95th-pct departure delay (min; airport; lower) | 1.4 ± 0.5; 1.3 [1.0–3.2] | 1.4 ± 0.5; 1.2 [1.0–3.2] | 1.4 ± 0.5; 1.3 [1.0–3.2] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.1] | 0.0 ± 0.0; 0.0 [0.0–0.1] | 0.0 ± 0.0; 0.0 [0.0–0.1] |
| 95th-pct airborne holding (min; airport; lower) | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 82.8 ± 4.6; 81.5 [76.6–92.1] | 82.9 ± 4.6; 81.5 [76.6–92.3] | 82.8 ± 4.6; 81.5 [76.6–92.1] |
| Flights operated (flights; airport; higher) | 449.6 ± 21.0; 448.5 [401.0–495.0] | 450.8 ± 23.5; 451.0 [401.0–495.0] | 449.6 ± 21.0; 448.5 [401.0–495.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.3 ± 1.9; 4.4 [2.2–8.8] | 4.3 ± 1.9; 4.4 [2.2–8.8] | 4.3 ± 1.9; 4.4 [2.2–8.8] |
| Avg departure delay, all airports (min; network; lower) | 0.5 ± 0.0; 0.5 [0.5–0.6] | 0.5 ± 0.0; 0.5 [0.5–0.6] | 0.5 ± 0.0; 0.5 [0.5–0.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 4 / 16 | 0.0; 4 / 0 / 16 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 4 / 0 / 16 | 0.0; 0 / 4 / 16 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 1 / 17 | 0.0; 1 / 2 / 17 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 3 / 1 / 16 | 0.0; 1 / 3 / 16 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 0 / 18 | 0.0; 0 / 2 / 18 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | 0.0; 1 / 3 / 16 | 0.0; 3 / 1 / 16 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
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
| Disruption score (weighted min; airport; lower) | 645.2 ± 434.7; 521.9 [223.1–2152.3] | 865.4 ± 1015.2; 230.7 [148.6–3054.7] | 645.2 ± 434.7; 521.9 [223.1–2152.3] |
| Avg departure delay (min; airport; lower) | 1.9 ± 1.2; 1.7 [0.8–6.4] | 0.7 ± 0.2; 0.7 [0.5–1.3] | 1.9 ± 1.2; 1.7 [0.8–6.4] |
| 95th-pct departure delay (min; airport; lower) | 9.1 ± 5.2; 8.7 [2.9–24.9] | 2.2 ± 1.4; 1.7 [1.0–5.9] | 9.1 ± 5.2; 8.7 [2.9–24.9] |
| Departures 15+ min late (flights; airport; lower) | 3.9 ± 12.1; 0.0 [0.0–53.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 3.9 ± 12.1; 0.0 [0.0–53.0] |
| Avg airborne holding (min; airport; lower) | 0.6 ± 0.6; 0.3 [0.1–1.9] | 0.1 ± 0.1; 0.1 [0.0–0.2] | 0.6 ± 0.6; 0.3 [0.1–1.9] |
| 95th-pct airborne holding (min; airport; lower) | 4.6 ± 4.4; 2.0 [0.0–14.0] | 0.2 ± 0.4; 0.0 [0.0–1.0] | 4.6 ± 4.4; 2.0 [0.0–14.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 83.4 ± 5.3; 82.6 [75.4–95.8] | 84.2 ± 6.4; 82.6 [75.4–101.5] | 83.4 ± 5.3; 82.6 [75.4–95.8] |
| Flights operated (flights; airport; higher) | 454.8 ± 17.5; 456.5 [424.0–484.0] | 458.4 ± 21.7; 456.5 [417.0–505.0] | 454.8 ± 17.5; 456.5 [424.0–484.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 40.3 ± 7.9; 39.0 [30.4–61.8] | 30.4 ± 3.4; 30.1 [26.0–37.0] | 40.3 ± 7.9; 39.0 [30.4–61.8] |
| Avg departure delay, all airports (min; network; lower) | 1.2 ± 0.6; 1.0 [0.7–3.2] | 0.6 ± 0.1; 0.6 [0.5–0.9] | 1.2 ± 0.6; 1.0 [0.7–3.2] |
| Departures 15+ min late, all airports (flights; network; lower) | 5.3 ± 17.6; 0.0 [0.0–78.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 5.3 ± 17.6; 0.0 [0.0–78.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −260.4; 13 / 7 / 0 | +260.4; 7 / 13 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −0.9; 20 / 0 / 0 | +0.9; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −6.2; 20 / 0 / 0 | +6.2; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | 0.0; 6 / 0 / 14 | 0.0; 0 / 6 / 14 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −0.2; 20 / 0 / 0 | +0.2; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −2.0; 19 / 0 / 1 | +2.0; 0 / 19 / 1 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +0.5; 14 / 6 / 0 | −0.5; 6 / 14 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +3.0; 13 / 7 / 0 | −3.0; 7 / 13 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −9.0; 19 / 0 / 1 | +9.0; 0 / 19 / 1 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.4; 20 / 0 / 0 | +0.4; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 6 / 0 / 14 | 0.0; 0 / 6 / 14 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−61% score on its selection seed; −65% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 9648.4 ± 1144.7; 9558.5 [7966.7–12463.6] | 2456.2 ± 1216.0; 2180.5 [764.1–5378.0] | 3629.4 ± 1218.0; 3206.8 [1783.5–7102.5] |
| Avg departure delay (min; airport; lower) | 22.3 ± 2.6; 22.2 [18.4–29.4] | 6.6 ± 2.8; 6.4 [2.9–16.0] | 9.7 ± 2.7; 9.2 [5.3–18.4] |
| 95th-pct departure delay (min; airport; lower) | 81.5 ± 5.5; 81.7 [69.2–94.4] | 26.4 ± 8.0; 25.4 [14.7–49.6] | 36.9 ± 6.9; 36.4 [27.1–56.3] |
| Departures 15+ min late (flights; airport; lower) | 87.6 ± 9.2; 88.5 [68.0–102.0] | 45.5 ± 19.1; 44.0 [10.0–99.0] | 66.5 ± 14.5; 62.5 [41.0–104.0] |
| Avg airborne holding (min; airport; lower) | 11.3 ± 1.5; 11.3 [8.0–13.8] | 1.5 ± 1.4; 0.9 [0.3–5.2] | 3.8 ± 1.8; 3.5 [1.4–8.6] |
| 95th-pct airborne holding (min; airport; lower) | 50.8 ± 2.0; 51.0 [47.0–53.0] | 8.3 ± 5.4; 6.5 [3.0–21.0] | 18.3 ± 6.3; 17.5 [9.0–32.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 52.6 ± 2.3; 51.9 [47.5–56.1] | 79.5 ± 3.7; 78.9 [73.7–85.8] | 76.9 ± 3.1; 76.7 [72.3–81.8] |
| Flights operated (flights; airport; higher) | 436.1 ± 21.6; 441.0 [375.0–468.0] | 444.9 ± 21.2; 444.5 [412.0–492.0] | 453.5 ± 20.2; 453.0 [424.0–495.0] |
| Arrivals diverted away (flights; airport; lower) | 8.6 ± 4.8; 8.5 [2.0–18.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 69.2 ± 3.0; 69.5 [64.5–75.1] | 40.8 ± 4.6; 39.9 [33.4–51.0] | 57.4 ± 5.3; 58.2 [46.0–67.6] |
| Avg departure delay, all airports (min; network; lower) | 4.5 ± 0.4; 4.5 [3.9–5.3] | 2.9 ± 0.9; 2.7 [1.5–5.5] | 3.9 ± 0.8; 3.7 [2.5–6.2] |
| Departures 15+ min late, all airports (flights; network; lower) | 134.8 ± 12.7; 137.0 [110.0–157.0] | 69.5 ± 36.7; 64.5 [11.0–176.0] | 115.8 ± 26.4; 111.0 [69.0–190.0] |
| Diversions, all airports (flights; network; lower) | 8.6 ± 4.8; 8.5 [2.0–18.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 3.5 ± 1.7; 3.5 [1.0–6.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.3 ± 0.8; 0.0 [0.0–3.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −6081.6; 20 / 0 / 0 | −7114.8; 20 / 0 / 0 | +1322.4; 1 / 19 / 0 |
| Avg departure delay (airport) | −12.6; 20 / 0 / 0 | −15.6; 20 / 0 / 0 | +3.0; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | −44.9; 20 / 0 / 0 | −54.8; 20 / 0 / 0 | +11.2; 0 / 20 / 0 |
| Departures 15+ min late (airport) | −21.0; 19 / 1 / 0 | −41.5; 20 / 0 / 0 | +17.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | −7.4; 20 / 0 / 0 | −9.8; 20 / 0 / 0 | +2.3; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | −32.5; 20 / 0 / 0 | −42.5; 20 / 0 / 0 | +11.0; 0 / 20 / 0 |
| Operations per hour (window) (airport) | +23.9; 20 / 0 / 0 | +26.1; 20 / 0 / 0 | −2.6; 0 / 20 / 0 |
| Flights operated (airport) | +14.5; 16 / 3 / 1 | +6.5; 13 / 7 / 0 | +12.0; 14 / 6 / 0 |
| Arrivals diverted away (airport) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −10.6; 20 / 0 / 0 | −28.2; 20 / 0 / 0 | +16.6; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.8; 18 / 2 / 0 | −1.8; 19 / 1 / 0 | +1.0; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | −16.5; 17 / 3 / 0 | −65.0; 19 / 1 / 0 | +45.5; 0 / 20 / 0 |
| Diversions, all airports (network) | −8.5; 20 / 0 / 0 | −8.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −3.0; 20 / 0 / 0 | −3.5; 20 / 0 / 0 | 0.0; 1 / 3 / 16 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -6019 (95% CI -6374 to -5664).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 737.9 ± 474.5; 675.5 [309.7–2412.5] | 1359.2 ± 1854.8; 245.2 [142.4–5303.2] | 737.9 ± 474.5; 675.5 [309.7–2412.5] |
| Avg departure delay (min; airport; lower) | 2.6 ± 1.8; 2.1 [1.1–9.0] | 0.8 ± 0.4; 0.7 [0.6–2.3] | 2.6 ± 1.8; 2.1 [1.1–9.0] |
| 95th-pct departure delay (min; airport; lower) | 12.4 ± 6.5; 10.8 [5.3–32.9] | 2.8 ± 2.1; 1.9 [1.0–9.8] | 12.4 ± 6.5; 10.8 [5.3–32.9] |
| Departures 15+ min late (flights; airport; lower) | 8.7 ± 15.8; 1.0 [0.0–62.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 8.7 ± 15.8; 1.0 [0.0–62.0] |
| Avg airborne holding (min; airport; lower) | 0.4 ± 0.4; 0.1 [0.0–1.4] | 0.1 ± 0.1; 0.0 [0.0–0.2] | 0.4 ± 0.4; 0.1 [0.0–1.4] |
| 95th-pct airborne holding (min; airport; lower) | 2.6 ± 2.8; 1.0 [0.0–9.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] | 2.6 ± 2.8; 1.0 [0.0–9.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 82.5 ± 4.8; 81.3 [75.0–93.1] | 83.0 ± 6.0; 81.7 [75.7–98.3] | 82.5 ± 4.8; 81.3 [75.0–93.1] |
| Flights operated (flights; airport; higher) | 454.2 ± 24.8; 457.5 [411.0–501.0] | 456.9 ± 27.1; 450.5 [418.0–508.0] | 454.2 ± 24.8; 457.5 [411.0–501.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 12.8 ± 6.7; 10.3 [6.0–27.3] | 5.6 ± 2.8; 6.1 [2.2–11.0] | 12.8 ± 6.7; 10.3 [6.0–27.3] |
| Avg departure delay, all airports (min; network; lower) | 1.5 ± 0.7; 1.3 [0.8–3.9] | 0.7 ± 0.2; 0.6 [0.5–1.5] | 1.5 ± 0.7; 1.3 [0.8–3.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 12.9 ± 27.1; 1.0 [0.0–113.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 12.9 ± 27.1; 1.0 [0.0–113.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −323.7; 14 / 6 / 0 | +323.7; 6 / 14 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −1.4; 20 / 0 / 0 | +1.4; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −8.4; 20 / 0 / 0 | +8.4; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −1.0; 11 / 0 / 9 | +1.0; 0 / 11 / 9 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −0.1; 19 / 1 / 0 | +0.1; 1 / 19 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −1.0; 17 / 0 / 3 | +1.0; 0 / 17 / 3 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +0.7; 13 / 7 / 0 | −0.7; 7 / 13 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +4.0; 14 / 6 / 0 | −4.0; 6 / 14 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −5.3; 19 / 1 / 0 | +5.3; 1 / 19 / 0 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.6; 20 / 0 / 0 | +0.6; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −1.0; 11 / 0 / 9 | +1.0; 0 / 11 / 9 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures** (−16% score on its selection seed; −18% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4206.6 ± 1009.0; 4216.5 [2718.2–6076.2] | 3537.6 ± 1129.7; 3320.5 [1845.7–6583.8] | 4086.7 ± 1789.5; 3616.3 [2158.2–9544.3] |
| Avg departure delay (min; airport; lower) | 9.7 ± 2.1; 9.4 [7.3–14.9] | 7.5 ± 1.4; 7.2 [5.5–10.7] | 8.2 ± 1.6; 7.6 [6.4–12.0] |
| 95th-pct departure delay (min; airport; lower) | 40.7 ± 4.7; 40.3 [33.8–52.9] | 34.4 ± 4.4; 33.7 [26.9–44.9] | 36.7 ± 4.3; 36.1 [31.2–48.8] |
| Departures 15+ min late (flights; airport; lower) | 60.6 ± 11.1; 62.5 [43.0–80.0] | 53.0 ± 9.6; 51.5 [38.0–71.0] | 55.5 ± 10.1; 53.5 [40.0–75.0] |
| Avg airborne holding (min; airport; lower) | 6.0 ± 1.5; 5.8 [3.5–8.8] | 3.8 ± 1.1; 3.9 [1.7–6.0] | 4.5 ± 1.4; 4.3 [2.0–7.3] |
| 95th-pct airborne holding (min; airport; lower) | 35.5 ± 6.2; 36.0 [19.0–46.0] | 25.8 ± 4.2; 26.0 [13.0–32.0] | 28.9 ± 5.0; 30.0 [14.0–36.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 72.4 ± 3.7; 71.9 [66.9–81.1] | 76.1 ± 4.2; 75.1 [70.3–85.7] | 75.1 ± 3.8; 74.2 [69.6–83.9] |
| Flights operated (flights; airport; higher) | 446.7 ± 22.0; 443.5 [419.0–480.0] | 455.6 ± 27.1; 454.0 [416.0–509.0] | 452.3 ± 23.6; 444.5 [421.0–501.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 62.4 ± 3.1; 62.1 [58.1–71.2] | 47.2 ± 2.9; 46.8 [42.8–53.0] | 56.5 ± 3.2; 56.3 [52.2–64.7] |
| Avg departure delay, all airports (min; network; lower) | 2.3 ± 0.4; 2.1 [1.8–3.3] | 2.1 ± 0.3; 2.0 [1.7–2.9] | 2.2 ± 0.4; 2.1 [1.8–3.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 95.7 ± 17.1; 94.5 [70.0–126.0] | 83.5 ± 15.7; 83.0 [59.0–116.0] | 86.1 ± 17.0; 81.5 [65.0–123.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.3 ± 0.6; 0.0 [0.0–2.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −582.4; 17 / 3 / 0 | −724.8; 17 / 3 / 0 | +215.5; 7 / 13 / 0 |
| Avg departure delay (airport) | −1.5; 20 / 0 / 0 | −2.1; 20 / 0 / 0 | +0.5; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | −3.3; 20 / 0 / 0 | −6.3; 20 / 0 / 0 | +1.9; 0 / 20 / 0 |
| Departures 15+ min late (airport) | −5.0; 20 / 0 / 0 | −7.5; 20 / 0 / 0 | +2.0; 3 / 15 / 2 |
| Avg airborne holding (airport) | −1.4; 20 / 0 / 0 | −1.8; 20 / 0 / 0 | +0.4; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | −6.0; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | +2.0; 0 / 20 / 0 |
| Operations per hour (window) (airport) | +2.6; 20 / 0 / 0 | +3.6; 20 / 0 / 0 | −0.9; 0 / 20 / 0 |
| Flights operated (airport) | +7.0; 14 / 6 / 0 | +4.0; 11 / 9 / 0 | −1.0; 9 / 11 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −5.9; 20 / 0 / 0 | −15.4; 20 / 0 / 0 | +9.1; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.1; 15 / 5 / 0 | −0.1; 18 / 2 / 0 | +0.0; 1 / 19 / 0 |
| Departures 15+ min late, all airports (network) | −11.0; 18 / 1 / 1 | −11.0; 20 / 0 / 0 | +1.0; 7 / 12 / 1 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 6 / 1 / 13 | 0.0; 6 / 1 / 13 | 0.0; 1 / 1 / 18 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -120 (95% CI -833 to 593).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Main parallel taxiway (illustrative)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 214.4 ± 66.4; 207.2 [145.5–429.9] | 214.4 ± 66.4; 207.2 [145.5–429.9] | 214.4 ± 66.4; 207.2 [145.5–429.9] |
| Avg departure delay (min; airport; lower) | 0.9 ± 0.3; 0.8 [0.6–1.7] | 0.9 ± 0.3; 0.8 [0.6–1.7] | 0.9 ± 0.3; 0.8 [0.6–1.7] |
| 95th-pct departure delay (min; airport; lower) | 3.1 ± 1.5; 2.9 [1.3–7.8] | 3.1 ± 1.5; 2.9 [1.3–7.8] | 3.1 ± 1.5; 2.9 [1.3–7.8] |
| Departures 15+ min late (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Avg airborne holding (min; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.1] | 0.0 ± 0.0; 0.0 [0.0–0.1] | 0.0 ± 0.0; 0.0 [0.0–0.1] |
| 95th-pct airborne holding (min; airport; lower) | 0.1 ± 0.3; 0.0 [0.0–1.0] | 0.1 ± 0.3; 0.0 [0.0–1.0] | 0.1 ± 0.3; 0.0 [0.0–1.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 87.6 ± 7.0; 85.8 [77.1–106.1] | 87.6 ± 7.0; 85.8 [77.1–106.1] | 87.6 ± 7.0; 85.8 [77.1–106.1] |
| Flights operated (flights; airport; higher) | 450.0 ± 17.9; 454.5 [415.0–482.0] | 450.0 ± 17.9; 454.5 [415.0–482.0] | 450.0 ± 17.9; 454.5 [415.0–482.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 4.7 ± 2.0; 4.4 [2.2–8.8] | 4.7 ± 2.0; 4.4 [2.2–8.8] | 4.7 ± 2.0; 4.4 [2.2–8.8] |
| Avg departure delay, all airports (min; network; lower) | 0.7 ± 0.1; 0.7 [0.5–1.2] | 0.7 ± 0.1; 0.7 [0.5–1.2] | 0.7 ± 0.1; 0.7 [0.5–1.2] |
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

Dallas/Fort Worth (DFW), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 13L/31R, 13R/31L, 17C/35C, 17L/35R, 17R/35L, 18L/36R, 18R/36L. Modeled hourly rate 100 (synthetic). Synthetic: flows 17 / 18 flow (south) / 35 / 36 flow (north); runway-loss shares 13L/31R 6%, 13R/31L 6%, 17C/35C 18%, 17L/35R 18%, 17R/35L 18%, 18L/36R 18%, 18R/36L 18%; metro neighbours none in the network.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus DFW
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport DFW; default model assumptions.
- Outputs: `docs/benchmark/DFW/README.md`, `docs/benchmark/DFW/results.json`, `docs/benchmark/DFW/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
