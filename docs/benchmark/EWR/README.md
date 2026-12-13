# AeroFlo benchmark: EWR

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus EWR` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | Runway configuration change | −33% | −34% | 17 / 3 / 0 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 8 / 12 / 0 |
| Tower communications loss | Activate backup communications | −46% | −52% | 19 / 1 / 0 | 6 / 14 / 0 |
| Regional / total comms collapse | Activate backup communications | −75% | −28% | 19 / 1 / 0 | 14 / 6 / 0 |
| Data-feed outage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 2 / 18 / 0 |
| Power failure cascade | Manual coordination procedures + Divert long holds | −46% | −24% | 18 / 2 / 0 | 15 / 5 / 0 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: AeroFlo's pick is better on average but worse than no response on 3 of 20 seeds.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Tower communications loss: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- Tower communications loss: AeroFlo's pick worsens flights operated (airport) on 12 of 20 seeds (lower than no response).
- Regional / total comms collapse: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- Regional / total comms collapse: the evaluation median (−28%) is less than half the selection-seed result (−75%).
- Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- Power failure cascade: AeroFlo's pick is better on average but worse than no response on 2 of 20 seeds.
- Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 19 of 20 seeds (lower than no response).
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

AeroFlo's pick: **Runway configuration change** (−33% score on its selection seed; −34% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5293.8 ± 2890.2; 4439.1 [414.0–10880.0] | 14491.3 ± 2354.7; 14295.1 [11021.3–20217.1] | 3315.4 ± 1796.0; 3062.0 [664.3–7428.9] |
| Avg departure delay (min; airport; lower) | 10.8 ± 5.1; 9.9 [1.5–20.0] | 16.4 ± 3.1; 16.3 [10.5–22.5] | 5.1 ± 2.8; 5.0 [0.8–11.9] |
| 95th-pct departure delay (min; airport; lower) | 28.0 ± 8.8; 27.4 [5.9–42.8] | 71.4 ± 7.8; 69.2 [59.6–90.2] | 15.7 ± 6.2; 16.7 [2.0–26.1] |
| Departures 15+ min late (flights; airport; lower) | 66.8 ± 39.6; 62.0 [0.0–133.0] | 68.9 ± 25.9; 71.5 [25.0–115.0] | 22.5 ± 24.6; 16.0 [0.0–93.0] |
| Avg airborne holding (min; airport; lower) | 10.3 ± 5.6; 8.7 [0.6–21.3] | 5.9 ± 2.9; 5.6 [0.3–13.0] | 5.4 ± 3.5; 4.8 [0.2–14.8] |
| 95th-pct airborne holding (min; airport; lower) | 29.3 ± 10.1; 30.0 [4.0–46.0] | 23.8 ± 9.0; 24.0 [2.0–39.0] | 18.2 ± 7.6; 20.5 [2.0–30.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 60.5 ± 3.2; 60.2 [54.6–65.8] | 59.0 ± 3.8; 59.5 [49.5–64.8] | 65.3 ± 4.5; 65.0 [53.0–71.7] |
| Flights operated (flights; airport; higher) | 392.4 ± 27.0; 401.0 [349.0–431.0] | 377.3 ± 30.9; 382.0 [316.0–424.0] | 394.1 ± 23.7; 391.5 [350.0–440.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 34.0 ± 4.7; 34.2 [17.0–39.2] | 33.5 ± 5.8; 34.5 [13.2–39.9] | 30.6 ± 5.3; 32.4 [12.6–36.1] |
| Avg departure delay, all airports (min; network; lower) | 1.8 ± 0.6; 1.7 [0.7–3.0] | 5.1 ± 0.9; 5.0 [3.4–7.0] | 1.2 ± 0.4; 1.1 [0.6–2.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 82.8 ± 51.0; 73.5 [0.0–174.0] | 126.8 ± 38.2; 131.0 [60.0–195.0] | 24.8 ± 27.6; 17.5 [0.0–103.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.3; 0.0 [0.0–1.0] | 4.5 ± 2.1; 4.0 [2.0–10.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 7737.9 ± 1088.9; 7751.0 [6036.0–10072.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −1505.9; 17 / 3 / 0 | +9076.7; 0 / 20 / 0 | −11089.5; 20 / 0 / 0 |
| Avg departure delay (airport) | −5.2; 20 / 0 / 0 | +5.3; 0 / 20 / 0 | −11.4; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −13.1; 20 / 0 / 0 | +42.2; 0 / 20 / 0 | −53.5; 20 / 0 / 0 |
| Departures 15+ min late (airport) | −45.5; 18 / 0 / 2 | +4.5; 9 / 11 / 0 | −42.5; 19 / 1 / 0 |
| Avg airborne holding (airport) | −4.1; 20 / 0 / 0 | −3.2; 20 / 0 / 0 | −1.2; 14 / 6 / 0 |
| 95th-pct airborne holding (airport) | −12.0; 20 / 0 / 0 | −5.0; 19 / 0 / 1 | −5.5; 16 / 3 / 1 |
| Operations per hour (window) (airport) | +5.0; 19 / 1 / 0 | −1.1; 1 / 19 / 0 | +6.4; 20 / 0 / 0 |
| Flights operated (airport) | 0.0; 9 / 9 / 2 | −10.0; 2 / 18 / 0 | +14.5; 15 / 5 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −1.9; 18 / 2 / 0 | 0.0; 8 / 5 / 7 | −1.9; 16 / 1 / 3 |
| Avg departure delay, all airports (network) | −0.6; 20 / 0 / 0 | +3.2; 0 / 20 / 0 | −3.8; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −53.0; 18 / 0 / 2 | +43.5; 1 / 19 / 0 | −97.5; 20 / 0 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 2 / 1 / 17 | +4.0; 0 / 20 / 0 | −4.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +7751.0; 0 / 20 / 0 | −7751.0; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: -1978 (95% CI -2768 to -1188).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"4L/22R","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 2715.2 ± 1574.2; 2416.0 [194.6–5893.1] | 2496.4 ± 1793.0; 2002.0 [347.7–6604.4] | 2715.2 ± 1574.2; 2416.0 [194.6–5893.1] |
| Avg departure delay (min; airport; lower) | 5.3 ± 2.6; 4.9 [0.8–11.2] | 3.6 ± 2.1; 3.1 [0.9–8.7] | 5.3 ± 2.6; 4.9 [0.8–11.2] |
| 95th-pct departure delay (min; airport; lower) | 17.1 ± 6.7; 16.3 [2.0–27.2] | 12.5 ± 5.6; 11.9 [3.4–22.4] | 17.1 ± 6.7; 16.3 [2.0–27.2] |
| Departures 15+ min late (flights; airport; lower) | 23.6 ± 21.7; 15.0 [0.0–63.0] | 11.4 ± 17.8; 3.0 [0.0–49.0] | 23.6 ± 21.7; 15.0 [0.0–63.0] |
| Avg airborne holding (min; airport; lower) | 5.5 ± 3.2; 5.1 [0.2–10.6] | 3.8 ± 2.4; 2.8 [0.6–8.4] | 5.5 ± 3.2; 5.1 [0.2–10.6] |
| 95th-pct airborne holding (min; airport; lower) | 19.0 ± 8.4; 19.5 [1.0–31.0] | 14.6 ± 7.0; 14.5 [3.0–25.0] | 19.0 ± 8.4; 19.5 [1.0–31.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 63.8 ± 4.2; 63.9 [52.5–70.4] | 65.2 ± 4.5; 65.3 [53.0–72.8] | 63.8 ± 4.2; 63.9 [52.5–70.4] |
| Flights operated (flights; airport; higher) | 390.6 ± 23.5; 388.5 [353.0–445.0] | 391.3 ± 20.2; 392.5 [351.0–426.0] | 390.6 ± 23.5; 388.5 [353.0–445.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 22.2 ± 5.1; 23.9 [8.8–27.6] | 20.8 ± 5.3; 22.9 [8.8–27.0] | 22.2 ± 5.1; 23.9 [8.8–27.6] |
| Avg departure delay, all airports (min; network; lower) | 1.2 ± 0.4; 1.0 [0.6–2.0] | 1.0 ± 0.3; 0.9 [0.6–1.6] | 1.2 ± 0.4; 1.0 [0.6–2.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 27.0 ± 26.1; 15.5 [0.0–81.0] | 13.1 ± 20.9; 3.0 [0.0–57.0] | 27.0 ± 26.1; 15.5 [0.0–81.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −160.8; 12 / 8 / 0 | +160.8; 8 / 12 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −1.6; 19 / 1 / 0 | +1.6; 1 / 19 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −4.6; 19 / 1 / 0 | +4.6; 1 / 19 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −11.0; 17 / 0 / 3 | +11.0; 0 / 17 / 3 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −1.5; 17 / 3 / 0 | +1.5; 3 / 17 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −4.5; 17 / 2 / 1 | +4.5; 2 / 17 / 1 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +1.3; 20 / 0 / 0 | −1.3; 0 / 20 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −1.0; 8 / 11 / 1 | +1.0; 11 / 8 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −0.6; 11 / 2 / 7 | +0.6; 2 / 11 / 7 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.1; 20 / 0 / 0 | +0.1; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −12.5; 17 / 1 / 2 | +12.5; 1 / 17 / 2 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 1 / 0 / 19 | 0.0; 0 / 1 / 19 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **Activate backup communications** (−46% score on its selection seed; −52% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 5615.0 ± 2418.6; 5289.1 [1017.2–9916.4] | 2557.7 ± 1293.8; 2369.1 [483.3–5274.9] | 3203.4 ± 1677.1; 2522.1 [447.3–6668.8] |
| Avg departure delay (min; airport; lower) | 12.4 ± 4.5; 12.1 [2.9–18.3] | 3.3 ± 1.7; 3.2 [0.9–7.2] | 5.1 ± 2.5; 4.7 [1.2–9.5] |
| 95th-pct departure delay (min; airport; lower) | 30.6 ± 6.5; 31.8 [16.8–39.9] | 11.4 ± 4.7; 12.4 [2.9–19.1] | 16.1 ± 5.5; 17.4 [4.6–24.5] |
| Departures 15+ min late (flights; airport; lower) | 81.3 ± 32.7; 85.0 [9.0–127.0] | 7.2 ± 11.3; 1.5 [0.0–42.0] | 21.8 ± 22.5; 15.5 [0.0–77.0] |
| Avg airborne holding (min; airport; lower) | 10.6 ± 4.7; 9.4 [1.9–20.3] | 3.1 ± 2.0; 2.5 [0.4–7.2] | 4.5 ± 2.8; 4.3 [0.6–10.5] |
| 95th-pct airborne holding (min; airport; lower) | 28.9 ± 7.8; 30.0 [9.0–41.0] | 11.5 ± 5.4; 10.0 [2.0–20.0] | 14.9 ± 6.4; 15.0 [4.0–25.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 51.0 ± 2.5; 50.7 [45.1–55.9] | 62.1 ± 4.8; 61.8 [50.9–69.5] | 59.9 ± 3.8; 60.2 [51.4–65.8] |
| Flights operated (flights; airport; higher) | 390.1 ± 21.4; 390.5 [338.0–422.0] | 390.1 ± 27.5; 386.5 [330.0–434.0] | 389.4 ± 25.3; 393.5 [316.0–443.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 54.9 ± 4.6; 55.2 [39.2–61.1] | 30.6 ± 3.6; 29.6 [26.0–37.0] | 40.0 ± 5.7; 40.1 [27.9–48.9] |
| Avg departure delay, all airports (min; network; lower) | 2.0 ± 0.5; 2.1 [1.2–3.0] | 1.0 ± 0.4; 0.9 [0.6–2.0] | 1.4 ± 0.5; 1.4 [0.7–2.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 113.3 ± 47.6; 115.0 [14.0–178.0] | 7.8 ± 12.3; 1.5 [0.0–44.0] | 26.1 ± 27.4; 21.0 [0.0–95.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.3 ± 0.6; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −2696.3; 19 / 1 / 0 | −3163.7; 19 / 1 / 0 | +223.7; 6 / 14 / 0 |
| Avg departure delay (airport) | −7.2; 20 / 0 / 0 | −9.0; 20 / 0 / 0 | +2.0; 1 / 19 / 0 |
| 95th-pct departure delay (airport) | −15.2; 20 / 0 / 0 | −20.3; 20 / 0 / 0 | +5.5; 2 / 18 / 0 |
| Departures 15+ min late (airport) | −55.5; 20 / 0 / 0 | −72.5; 20 / 0 / 0 | +13.0; 2 / 16 / 2 |
| Avg airborne holding (airport) | −6.3; 20 / 0 / 0 | −7.1; 20 / 0 / 0 | +1.4; 4 / 16 / 0 |
| 95th-pct airborne holding (airport) | −15.0; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | +4.0; 2 / 15 / 3 |
| Operations per hour (window) (airport) | +9.4; 20 / 0 / 0 | +11.7; 20 / 0 / 0 | −2.3; 1 / 19 / 0 |
| Flights operated (airport) | −4.0; 8 / 12 / 0 | −4.5; 7 / 12 / 1 | +4.0; 10 / 9 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.2; 20 / 0 / 0 | −24.9; 20 / 0 / 0 | +9.9; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.7; 20 / 0 / 0 | −1.1; 20 / 0 / 0 | +0.5; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | −85.5; 20 / 0 / 0 | −112.5; 20 / 0 / 0 | +15.0; 2 / 16 / 2 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 6 / 0 / 14 | 0.0; 6 / 0 / 14 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -2412 (95% CI -3270 to -1553).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−75% score on its selection seed; −28% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 15228.8 ± 2942.2; 15254.0 [10047.8–20578.7] | 11921.6 ± 3365.7; 12613.7 [4522.8–17889.1] | 11131.1 ± 3412.4; 11310.0 [4649.5–18114.6] |
| Avg departure delay (min; airport; lower) | 36.1 ± 6.0; 35.3 [26.4–49.5] | 28.0 ± 6.7; 29.8 [12.5–41.3] | 26.3 ± 6.6; 26.9 [12.1–35.5] |
| 95th-pct departure delay (min; airport; lower) | 91.7 ± 6.9; 90.9 [82.0–103.2] | 54.5 ± 7.4; 54.8 [39.1–68.2] | 51.5 ± 7.9; 51.7 [31.5–65.2] |
| Departures 15+ min late (flights; airport; lower) | 119.5 ± 24.5; 116.0 [84.0–165.0] | 133.3 ± 28.4; 141.5 [62.0–177.0] | 125.7 ± 28.2; 122.0 [70.0–180.0] |
| Avg airborne holding (min; airport; lower) | 23.4 ± 5.0; 23.1 [15.8–33.6] | 21.6 ± 6.0; 21.8 [8.2–32.5] | 20.2 ± 6.3; 20.1 [8.8–34.5] |
| 95th-pct airborne holding (min; airport; lower) | 53.8 ± 1.4; 54.0 [50.0–55.0] | 47.3 ± 7.3; 48.0 [27.0–55.0] | 45.5 ± 8.1; 47.5 [26.0–54.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 27.7 ± 1.4; 27.8 [24.0–30.9] | 44.2 ± 1.5; 44.2 [40.3–47.4] | 45.5 ± 1.6; 45.5 [41.5–49.0] |
| Flights operated (flights; airport; higher) | 347.4 ± 17.1; 344.0 [320.0–376.0] | 385.6 ± 19.2; 387.0 [340.0–417.0] | 384.4 ± 19.5; 385.5 [339.0–421.0] |
| Arrivals diverted away (flights; airport; lower) | 19.4 ± 5.8; 19.5 [4.0–29.0] | 1.3 ± 2.3; 0.0 [0.0–8.0] | 0.9 ± 1.9; 0.0 [0.0–7.0] |
| Peak risk index (0–100; airport; lower) | 64.3 ± 2.5; 63.5 [60.1–69.5] | 43.0 ± 2.1; 42.9 [39.5–46.8] | 42.7 ± 2.2; 42.6 [39.0–46.8] |
| Avg departure delay, all airports (min; network; lower) | 4.7 ± 0.5; 4.7 [3.8–5.9] | 3.4 ± 0.6; 3.4 [2.5–4.2] | 3.1 ± 0.6; 3.2 [2.2–3.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 227.8 ± 25.5; 226.5 [191.0–298.0] | 184.0 ± 34.2; 187.5 [98.0–233.0] | 171.7 ± 33.2; 176.5 [94.0–229.0] |
| Diversions, all airports (flights; network; lower) | 23.2 ± 6.4; 24.0 [8.0–36.0] | 1.3 ± 2.3; 0.0 [0.0–8.0] | 0.9 ± 1.9; 0.0 [0.0–7.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.0 ± 1.5; 8.0 [5.0–10.0] | 2.0 ± 1.3; 2.0 [0.0–5.0] | 1.9 ± 1.3; 2.0 [0.0–5.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −4361.0; 19 / 1 / 0 | −3103.3; 19 / 1 / 0 | −1156.0; 14 / 6 / 0 |
| Avg departure delay (airport) | −9.6; 20 / 0 / 0 | −7.9; 20 / 0 / 0 | −1.6; 16 / 4 / 0 |
| 95th-pct departure delay (airport) | −38.0; 20 / 0 / 0 | −34.8; 20 / 0 / 0 | −2.9; 18 / 2 / 0 |
| Departures 15+ min late (airport) | −0.5; 10 / 9 / 1 | +12.5; 4 / 16 / 0 | −5.0; 14 / 6 / 0 |
| Avg airborne holding (airport) | −2.3; 13 / 7 / 0 | −1.4; 11 / 9 / 0 | −2.1; 14 / 6 / 0 |
| 95th-pct airborne holding (airport) | −5.5; 18 / 0 / 2 | −5.0; 17 / 1 / 2 | −1.5; 16 / 1 / 3 |
| Operations per hour (window) (airport) | +18.0; 20 / 0 / 0 | +16.5; 20 / 0 / 0 | +1.5; 20 / 0 / 0 |
| Flights operated (airport) | +36.5; 19 / 1 / 0 | +37.0; 19 / 1 / 0 | +4.5; 11 / 9 / 0 |
| Arrivals diverted away (airport) | −19.5; 20 / 0 / 0 | −19.0; 20 / 0 / 0 | 0.0; 5 / 1 / 14 |
| Peak risk index (airport) | −21.4; 20 / 0 / 0 | −21.5; 20 / 0 / 0 | 0.0; 9 / 7 / 4 |
| Avg departure delay, all airports (network) | −1.6; 20 / 0 / 0 | −1.4; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −59.5; 20 / 0 / 0 | −39.0; 18 / 2 / 0 | −12.5; 13 / 7 / 0 |
| Diversions, all airports (network) | −22.0; 20 / 0 / 0 | −21.5; 20 / 0 / 0 | 0.0; 5 / 1 / 14 |
| Other airports with peak delay over 15 min (network) | −6.0; 20 / 0 / 0 | −6.0; 20 / 0 / 0 | 0.0; 6 / 3 / 11 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -4098 (95% CI -5172 to -3023).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 6802.5 ± 3083.0; 6177.9 [1571.5–13757.4] | 3818.4 ± 2798.8; 3416.0 [388.1–10744.0] | 6802.5 ± 3083.0; 6177.9 [1571.5–13757.4] |
| Avg departure delay (min; airport; lower) | 15.9 ± 5.7; 15.5 [4.9–30.1] | 5.6 ± 3.3; 5.0 [1.4–14.3] | 15.9 ± 5.7; 15.5 [4.9–30.1] |
| 95th-pct departure delay (min; airport; lower) | 37.0 ± 7.3; 35.7 [22.1–50.8] | 17.2 ± 6.9; 16.4 [5.7–31.8] | 37.0 ± 7.3; 35.7 [22.1–50.8] |
| Departures 15+ min late (flights; airport; lower) | 100.2 ± 40.8; 99.0 [11.0–188.0] | 27.1 ± 30.5; 16.0 [0.0–108.0] | 100.2 ± 40.8; 99.0 [11.0–188.0] |
| Avg airborne holding (min; airport; lower) | 12.2 ± 5.4; 11.2 [3.3–21.9] | 4.3 ± 2.8; 3.6 [0.5–10.9] | 12.2 ± 5.4; 11.2 [3.3–21.9] |
| 95th-pct airborne holding (min; airport; lower) | 31.1 ± 7.9; 31.5 [14.0–43.0] | 15.6 ± 7.0; 15.5 [3.0–29.0] | 31.1 ± 7.9; 31.5 [14.0–43.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 51.1 ± 2.1; 50.9 [46.0–55.4] | 61.0 ± 3.6; 61.1 [52.3–66.3] | 51.1 ± 2.1; 50.9 [46.0–55.4] |
| Flights operated (flights; airport; higher) | 388.9 ± 31.4; 388.5 [322.0–454.0] | 386.6 ± 25.4; 392.0 [335.0–424.0] | 388.9 ± 31.4; 388.5 [322.0–454.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 31.2 ± 3.2; 31.1 [23.9–37.0] | 23.4 ± 5.5; 24.8 [11.0–30.8] | 31.2 ± 3.2; 31.1 [23.9–37.0] |
| Avg departure delay, all airports (min; network; lower) | 2.6 ± 0.6; 2.6 [1.5–3.5] | 1.5 ± 0.6; 1.4 [0.7–2.7] | 2.6 ± 0.6; 2.6 [1.5–3.5] |
| Departures 15+ min late, all airports (flights; network; lower) | 141.0 ± 53.0; 142.0 [17.0–245.0] | 33.9 ± 41.1; 16.5 [0.0–151.0] | 141.0 ± 53.0; 142.0 [17.0–245.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.7 ± 0.9; 0.0 [0.0–3.0] | 0.1 ± 0.3; 0.0 [0.0–1.0] | 0.7 ± 0.9; 0.0 [0.0–3.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −3464.3; 18 / 2 / 0 | +3464.3; 2 / 18 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −9.8; 20 / 0 / 0 | +9.8; 0 / 20 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −19.0; 20 / 0 / 0 | +19.0; 0 / 20 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −69.0; 20 / 0 / 0 | +69.0; 0 / 20 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −7.0; 20 / 0 / 0 | +7.0; 0 / 20 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −15.0; 20 / 0 / 0 | +15.0; 0 / 20 / 0 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +10.4; 20 / 0 / 0 | −10.4; 0 / 20 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +1.5; 10 / 9 / 1 | −1.5; 9 / 10 / 1 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −6.3; 20 / 0 / 0 | +6.3; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −1.1; 20 / 0 / 0 | +1.1; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −103.5; 20 / 0 / 0 | +103.5; 0 / 20 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 9 / 1 / 10 | 0.0; 1 / 9 / 10 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Manual coordination procedures + Divert long holds** (−46% score on its selection seed; −24% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 12863.1 ± 2494.9; 13455.9 [6444.8–16825.8] | 11701.9 ± 2610.5; 12004.4 [4308.4–15826.2] | 10054.0 ± 2017.7; 10410.7 [4203.4–13503.2] |
| Avg departure delay (min; airport; lower) | 28.6 ± 4.3; 29.2 [18.1–36.9] | 26.0 ± 4.9; 26.7 [13.0–34.0] | 11.5 ± 2.6; 11.3 [7.5–17.0] |
| 95th-pct departure delay (min; airport; lower) | 60.2 ± 6.0; 59.0 [52.1–71.6] | 54.3 ± 4.7; 53.2 [47.1–63.1] | 54.3 ± 8.5; 54.6 [34.6–67.3] |
| Departures 15+ min late (flights; airport; lower) | 121.2 ± 20.5; 125.0 [76.0–155.0] | 116.7 ± 25.4; 118.0 [57.0–162.0] | 41.4 ± 11.8; 39.0 [24.0–73.0] |
| Avg airborne holding (min; airport; lower) | 23.4 ± 4.5; 24.3 [12.6–30.2] | 21.2 ± 5.1; 22.1 [7.7–28.6] | 4.5 ± 1.0; 4.6 [2.8–7.3] |
| 95th-pct airborne holding (min; airport; lower) | 53.5 ± 2.5; 54.0 [45.0–55.0] | 50.8 ± 6.1; 53.0 [31.0–55.0] | 18.8 ± 1.6; 19.0 [13.0–20.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 40.5 ± 2.7; 40.2 [34.3–46.3] | 44.2 ± 2.9; 44.1 [37.9–50.3] | 42.7 ± 2.8; 42.5 [36.5–48.6] |
| Flights operated (flights; airport; higher) | 374.8 ± 17.7; 374.5 [344.0–405.0] | 380.1 ± 21.8; 388.0 [340.0–409.0] | 345.9 ± 21.1; 344.5 [304.0–385.0] |
| Arrivals diverted away (flights; airport; lower) | 7.4 ± 4.7; 7.0 [0.0–15.0] | 3.0 ± 3.3; 1.0 [0.0–10.0] | 27.4 ± 6.8; 27.0 [10.0–37.0] |
| Peak risk index (0–100; airport; lower) | 60.8 ± 2.6; 60.9 [55.0–65.6] | 45.8 ± 2.5; 45.6 [41.1–50.1] | 55.0 ± 2.7; 54.7 [49.7–59.7] |
| Avg departure delay, all airports (min; network; lower) | 2.2 ± 0.3; 2.3 [1.4–2.9] | 2.1 ± 0.3; 2.1 [1.5–2.8] | 2.1 ± 0.4; 2.1 [1.3–2.8] |
| Departures 15+ min late, all airports (flights; network; lower) | 157.7 ± 22.6; 160.0 [108.0–192.0] | 153.7 ± 29.2; 154.5 [81.0–201.0] | 61.5 ± 16.4; 60.0 [36.0–100.0] |
| Diversions, all airports (flights; network; lower) | 7.4 ± 4.7; 7.0 [0.0–15.0] | 3.0 ± 3.3; 1.0 [0.0–10.0] | 27.4 ± 6.8; 27.0 [10.0–37.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.6 ± 1.5; 3.0 [0.0–6.0] | 1.7 ± 1.3; 1.0 [0.0–4.0] | 0.8 ± 0.9; 1.0 [0.0–3.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3197.2; 18 / 2 / 0 | −983.4; 19 / 1 / 0 | −2004.0; 15 / 5 / 0 |
| Avg departure delay (airport) | −17.6; 20 / 0 / 0 | −1.7; 17 / 3 / 0 | −15.1; 20 / 0 / 0 |
| 95th-pct departure delay (airport) | −4.5; 20 / 0 / 0 | −6.9; 19 / 1 / 0 | +2.3; 7 / 13 / 0 |
| Departures 15+ min late (airport) | −77.0; 20 / 0 / 0 | −4.0; 12 / 8 / 0 | −72.5; 20 / 0 / 0 |
| Avg airborne holding (airport) | −18.9; 20 / 0 / 0 | −1.2; 14 / 6 / 0 | −17.7; 20 / 0 / 0 |
| 95th-pct airborne holding (airport) | −35.0; 20 / 0 / 0 | −1.0; 14 / 2 / 4 | −33.5; 20 / 0 / 0 |
| Operations per hour (window) (airport) | +2.2; 20 / 0 / 0 | +3.9; 20 / 0 / 0 | −1.6; 0 / 20 / 0 |
| Flights operated (airport) | −32.5; 1 / 19 / 0 | +5.5; 12 / 6 / 2 | −32.0; 1 / 19 / 0 |
| Arrivals diverted away (airport) | +21.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +26.0; 0 / 20 / 0 |
| Peak risk index (airport) | −5.9; 20 / 0 / 0 | −15.3; 20 / 0 / 0 | +9.4; 0 / 20 / 0 |
| Avg departure delay, all airports (network) | −0.1; 20 / 0 / 0 | −0.1; 18 / 2 / 0 | −0.0; 15 / 5 / 0 |
| Departures 15+ min late, all airports (network) | −91.5; 20 / 0 / 0 | −3.5; 11 / 8 / 1 | −90.5; 20 / 0 / 0 |
| Diversions, all airports (network) | +21.0; 0 / 20 / 0 | −5.0; 18 / 0 / 2 | +26.0; 0 / 20 / 0 |
| Other airports with peak delay over 15 min (network) | −2.0; 16 / 1 / 3 | −0.5; 10 / 3 / 7 | −1.0; 12 / 3 / 5 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -2809 (95% CI -3645 to -1973).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway P (west parallel)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1058.2 ± 641.8; 824.4 [293.8–2597.5] | 1058.2 ± 641.8; 824.4 [293.8–2597.5] | 1058.2 ± 641.8; 824.4 [293.8–2597.5] |
| Avg departure delay (min; airport; lower) | 2.8 ± 1.3; 2.7 [1.1–5.8] | 2.8 ± 1.3; 2.7 [1.1–5.8] | 2.8 ± 1.3; 2.7 [1.1–5.8] |
| 95th-pct departure delay (min; airport; lower) | 10.8 ± 4.4; 10.3 [4.8–19.9] | 10.8 ± 4.4; 10.3 [4.8–19.9] | 10.8 ± 4.4; 10.3 [4.8–19.9] |
| Departures 15+ min late (flights; airport; lower) | 4.0 ± 7.0; 0.0 [0.0–23.0] | 4.0 ± 7.0; 0.0 [0.0–23.0] | 4.0 ± 7.0; 0.0 [0.0–23.0] |
| Avg airborne holding (min; airport; lower) | 1.6 ± 1.3; 1.0 [0.3–5.4] | 1.6 ± 1.3; 1.0 [0.3–5.4] | 1.6 ± 1.3; 1.0 [0.3–5.4] |
| 95th-pct airborne holding (min; airport; lower) | 6.9 ± 3.3; 6.5 [2.0–15.0] | 6.9 ± 3.3; 6.5 [2.0–15.0] | 6.9 ± 3.3; 6.5 [2.0–15.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 61.4 ± 5.5; 60.9 [49.9–71.5] | 61.4 ± 5.5; 60.9 [49.9–71.5] | 61.4 ± 5.5; 60.9 [49.9–71.5] |
| Flights operated (flights; airport; higher) | 392.8 ± 28.7; 394.0 [345.0–446.0] | 392.8 ± 28.7; 394.0 [345.0–446.0] | 392.8 ± 28.7; 394.0 [345.0–446.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 16.1 ± 5.2; 16.5 [7.5–25.8] | 16.1 ± 5.2; 16.5 [7.5–25.8] | 16.1 ± 5.2; 16.5 [7.5–25.8] |
| Avg departure delay, all airports (min; network; lower) | 1.1 ± 0.4; 0.9 [0.6–1.9] | 1.1 ± 0.4; 0.9 [0.6–1.9] | 1.1 ± 0.4; 0.9 [0.6–1.9] |
| Departures 15+ min late, all airports (flights; network; lower) | 4.7 ± 8.7; 0.0 [0.0–29.0] | 4.7 ± 8.7; 0.0 [0.0–29.0] | 4.7 ± 8.7; 0.0 [0.0–29.0] |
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

Newark Liberty (EWR), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4L/22R, 4R/22L, 11/29. Modeled hourly rate 45 (synthetic). Synthetic: flows 22 / 29 flow / 4 flow; runway-loss shares 4L/22R 30%, 4R/22L 28%, 11/29 15%; metro neighbours JFK, LGA.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus EWR
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport EWR; default model assumptions.
- Outputs: `docs/benchmark/EWR/README.md`, `docs/benchmark/EWR/results.json`, `docs/benchmark/EWR/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
