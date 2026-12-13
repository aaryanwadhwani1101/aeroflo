# AeroFlo benchmark: LGA

> **Internal comparison inside a synthetic model, not real-world evidence and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20 --focus LGA` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes), code fingerprint `15515004ee172e06`.

## At a glance

Score change for AeroFlo's pick versus no response (negative is better): on its selection seed, and the median across the 20 evaluation seeds. Then how many evaluation seeds it was better, worse or tied against no response and against the playbook.

| Disruption | AeroFlo's pick | Selection seed | Evaluation median | vs no response (better / worse / tied) | vs playbook (better / worse / tied) |
|---|---|---|---|---|---|
| Severe weather | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 20 / 0 / 0 |
| Runway closure | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 6 / 14 / 0 |
| Tower communications loss | Activate backup communications | −65% | −49% | 20 / 0 / 0 | 0 / 0 / 20 |
| Regional / total comms collapse | Activate backup communications | −53% | −20% | 18 / 2 / 0 | 14 / 6 / 0 |
| Data-feed outage | Manual coordination procedures | −83% | −52% | 20 / 0 / 0 | 14 / 6 / 0 |
| Power failure cascade | Activate backup communications + Manual coordination procedures | −31% | −4% | 15 / 5 / 0 | 0 / 0 / 20 |
| Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 0 / 0 / 20 | 0 / 0 / 20 |

## Weak, mixed or surprising results

- Severe weather: the advisor found no response that helps; nothing to evaluate.
- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: the advisor found no response that helps; nothing to evaluate.
- Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Regional / total comms collapse: AeroFlo's pick is better on average but worse than no response on 2 of 20 seeds.
- Regional / total comms collapse: the evaluation median (−20%) is less than half the selection-seed result (−53%).
- Regional / total comms collapse: AeroFlo and the playbook are not distinguishable (14 better, 6 worse, 0 tied).
- Regional / total comms collapse: AeroFlo's pick worsens departures 15+ min late (airport) on 14 of 20 seeds (higher than no response).
- Power failure cascade: AeroFlo's pick is better on average but worse than no response on 5 of 20 seeds.
- Power failure cascade: the evaluation median (−4%) is less than half the selection-seed result (−31%).
- Power failure cascade: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- Power failure cascade: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 12 of 20 seeds (higher than no response).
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
| Disruption score (weighted min; airport; lower) | 7223.0 ± 2631.0; 6610.8 [2689.7–12766.1] | 15452.6 ± 2628.9; 15580.0 [10960.3–21056.6] | 7223.0 ± 2631.0; 6610.8 [2689.7–12766.1] |
| Avg departure delay (min; airport; lower) | 16.4 ± 5.4; 15.8 [6.7–29.6] | 21.4 ± 4.3; 20.9 [13.8–33.3] | 16.4 ± 5.4; 15.8 [6.7–29.6] |
| 95th-pct departure delay (min; airport; lower) | 36.3 ± 8.9; 36.1 [16.7–55.6] | 76.8 ± 8.2; 78.6 [63.5–92.8] | 36.3 ± 8.9; 36.1 [16.7–55.6] |
| Departures 15+ min late (flights; airport; lower) | 93.4 ± 32.8; 93.0 [14.0–147.0] | 93.8 ± 23.6; 94.0 [45.0–142.0] | 93.4 ± 32.8; 93.0 [14.0–147.0] |
| Avg airborne holding (min; airport; lower) | 14.7 ± 4.9; 13.6 [5.2–23.6] | 9.9 ± 3.2; 9.0 [5.8–16.1] | 14.7 ± 4.9; 13.6 [5.2–23.6] |
| 95th-pct airborne holding (min; airport; lower) | 38.0 ± 9.1; 37.5 [16.0–54.0] | 33.0 ± 8.4; 33.5 [19.0–47.0] | 38.0 ± 9.1; 37.5 [16.0–54.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 56.4 ± 2.4; 57.4 [49.5–59.3] | 55.8 ± 2.5; 56.7 [49.6–59.3] | 56.4 ± 2.4; 57.4 [49.5–59.3] |
| Flights operated (flights; airport; higher) | 371.1 ± 21.6; 371.0 [337.0–407.0] | 370.3 ± 21.4; 373.0 [335.0–403.0] | 371.1 ± 21.6; 371.0 [337.0–407.0] |
| Arrivals diverted away (flights; airport; lower) | 0.1 ± 0.5; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.1 ± 0.5; 0.0 [0.0–2.0] |
| Peak risk index (0–100; airport; lower) | 36.5 ± 2.0; 36.4 [33.6–40.5] | 36.3 ± 2.6; 35.8 [29.5–41.1] | 36.5 ± 2.0; 36.4 [33.6–40.5] |
| Avg departure delay, all airports (min; network; lower) | 2.4 ± 0.8; 2.3 [1.3–4.0] | 5.6 ± 1.1; 5.6 [4.0–8.1] | 2.4 ± 0.8; 2.3 [1.3–4.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 120.3 ± 42.6; 124.0 [15.0–195.0] | 161.4 ± 39.4; 161.5 [83.0–251.0] | 120.3 ± 42.6; 124.0 [15.0–195.0] |
| Diversions, all airports (flights; network; lower) | 0.1 ± 0.5; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.1 ± 0.5; 0.0 [0.0–2.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.5 ± 0.6; 0.0 [0.0–2.0] | 5.8 ± 2.2; 6.0 [2.0–10.0] | 0.5 ± 0.6; 0.0 [0.0–2.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 7866.5 ± 1389.7; 7942.0 [5793.0–10572.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | +8334.0; 0 / 20 / 0 | −8334.0; 20 / 0 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | +5.2; 2 / 18 / 0 | −5.2; 18 / 2 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | +39.5; 0 / 20 / 0 | −39.5; 20 / 0 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | +0.5; 10 / 10 / 0 | −0.5; 10 / 10 / 0 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −5.2; 18 / 2 / 0 | +5.2; 2 / 18 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −5.0; 19 / 1 / 0 | +5.0; 1 / 19 / 0 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | −0.6; 3 / 16 / 1 | +0.6; 16 / 3 / 1 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | −0.5; 10 / 10 / 0 | +0.5; 10 / 10 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 0 / 18 | 0.0; 0 / 2 / 18 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | 0.0; 2 / 4 / 14 | 0.0; 4 / 2 / 14 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | +3.3; 0 / 20 / 0 | −3.3; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | +46.0; 2 / 18 / 0 | −46.0; 18 / 2 / 0 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 2 / 0 / 18 | 0.0; 0 / 2 / 18 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | +6.0; 0 / 20 / 0 | −6.0; 20 / 0 / 0 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | +7942.0; 0 / 20 / 0 | −7942.0; 20 / 0 / 0 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Runway closure

Scenario: `runway`, starts at minute 20, lasts 120 min; parameters `{"r1":"13/31","r2":"None"}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 4831.1 ± 2451.3; 4416.1 [680.2–10684.8] | 3985.2 ± 2121.9; 3638.8 [750.5–9282.8] | 4831.1 ± 2451.3; 4416.1 [680.2–10684.8] |
| Avg departure delay (min; airport; lower) | 10.4 ± 5.1; 9.6 [1.6–23.3] | 7.9 ± 4.1; 7.2 [1.8–19.4] | 10.4 ± 5.1; 9.6 [1.6–23.3] |
| 95th-pct departure delay (min; airport; lower) | 25.7 ± 9.1; 25.9 [5.8–42.7] | 21.7 ± 7.9; 21.3 [6.4–38.1] | 25.7 ± 9.1; 25.9 [5.8–42.7] |
| Departures 15+ min late (flights; airport; lower) | 58.0 ± 39.7; 51.5 [0.0–143.0] | 40.0 ± 34.0; 33.5 [0.0–130.0] | 58.0 ± 39.7; 51.5 [0.0–143.0] |
| Avg airborne holding (min; airport; lower) | 10.0 ± 4.8; 10.6 [1.5–20.2] | 7.8 ± 4.1; 7.6 [1.4–16.5] | 10.0 ± 4.8; 10.6 [1.5–20.2] |
| 95th-pct airborne holding (min; airport; lower) | 27.8 ± 9.5; 29.0 [7.0–43.0] | 23.9 ± 8.0; 24.0 [6.0–39.0] | 27.8 ± 9.5; 29.0 [7.0–43.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 60.5 ± 2.9; 61.8 [52.8–63.4] | 62.2 ± 3.2; 63.4 [54.2–65.5] | 60.5 ± 2.9; 61.8 [52.8–63.4] |
| Flights operated (flights; airport; higher) | 376.1 ± 23.1; 378.5 [343.0–412.0] | 385.8 ± 21.6; 388.0 [347.0–429.0] | 376.1 ± 23.1; 378.5 [343.0–412.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 25.0 ± 2.9; 25.1 [15.1–28.9] | 24.3 ± 3.3; 24.5 [11.6–28.3] | 25.0 ± 2.9; 25.1 [15.1–28.9] |
| Avg departure delay, all airports (min; network; lower) | 1.6 ± 0.7; 1.6 [0.8–3.3] | 1.4 ± 0.6; 1.3 [0.7–3.0] | 1.6 ± 0.7; 1.6 [0.8–3.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 69.7 ± 50.5; 62.5 [0.0–189.0] | 47.1 ± 42.5; 38.5 [0.0–163.0] | 69.7 ± 50.5; 62.5 [0.0–189.0] |
| Diversions, all airports (flights; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.3 ± 0.5; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.3 ± 0.5; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | 0.0; 0 / 0 / 20 | −875.3; 14 / 6 / 0 | +875.3; 6 / 14 / 0 |
| Avg departure delay (airport) | 0.0; 0 / 0 / 20 | −2.2; 17 / 3 / 0 | +2.2; 3 / 17 / 0 |
| 95th-pct departure delay (airport) | 0.0; 0 / 0 / 20 | −4.3; 17 / 3 / 0 | +4.3; 3 / 17 / 0 |
| Departures 15+ min late (airport) | 0.0; 0 / 0 / 20 | −13.5; 16 / 3 / 1 | +13.5; 3 / 16 / 1 |
| Avg airborne holding (airport) | 0.0; 0 / 0 / 20 | −2.2; 17 / 3 / 0 | +2.2; 3 / 17 / 0 |
| 95th-pct airborne holding (airport) | 0.0; 0 / 0 / 20 | −4.0; 18 / 1 / 1 | +4.0; 1 / 18 / 1 |
| Operations per hour (window) (airport) | 0.0; 0 / 0 / 20 | +1.8; 20 / 0 / 0 | −1.8; 0 / 20 / 0 |
| Flights operated (airport) | 0.0; 0 / 0 / 20 | +2.5; 14 / 6 / 0 | −2.5; 6 / 14 / 0 |
| Arrivals diverted away (airport) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | 0.0; 0 / 0 / 20 | −0.6; 13 / 2 / 5 | +0.6; 2 / 13 / 5 |
| Avg departure delay, all airports (network) | 0.0; 0 / 0 / 20 | −0.3; 20 / 0 / 0 | +0.3; 0 / 20 / 0 |
| Departures 15+ min late, all airports (network) | 0.0; 0 / 0 / 20 | −22.0; 17 / 2 / 1 | +22.0; 2 / 17 / 1 |
| Diversions, all airports (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 0 / 0 / 20 | 0.0; 6 / 1 / 13 | 0.0; 1 / 6 / 13 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: 0 (95% CI 0 to 0).

### Tower communications loss

Scenario: `comms_tower`, starts at minute 30, lasts 60 min, 20 min recovery; parameters `{"mode":"Voice only","sev":"Total loss"}`.

AeroFlo's pick: **Activate backup communications** (−65% score on its selection seed; −49% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 7889.8 ± 2819.8; 7514.1 [3094.7–12938.3] | 4054.4 ± 2211.3; 3665.4 [1132.4–9172.6] | 4054.4 ± 2211.3; 3665.4 [1132.4–9172.6] |
| Avg departure delay (min; airport; lower) | 17.9 ± 5.5; 17.3 [8.9–30.3] | 7.0 ± 3.7; 6.6 [2.5–15.8] | 7.0 ± 3.7; 6.6 [2.5–15.8] |
| 95th-pct departure delay (min; airport; lower) | 37.8 ± 6.1; 37.5 [25.7–49.5] | 18.9 ± 6.4; 18.2 [9.9–32.8] | 18.9 ± 6.4; 18.2 [9.9–32.8] |
| Departures 15+ min late (flights; airport; lower) | 106.7 ± 30.1; 105.0 [46.0–150.0] | 31.4 ± 35.4; 26.5 [0.0–117.0] | 31.4 ± 35.4; 26.5 [0.0–117.0] |
| Avg airborne holding (min; airport; lower) | 15.7 ± 5.4; 15.7 [6.1–24.2] | 6.6 ± 3.5; 5.5 [1.8–15.3] | 6.6 ± 3.5; 5.5 [1.8–15.3] |
| 95th-pct airborne holding (min; airport; lower) | 35.8 ± 7.8; 35.0 [21.0–49.0] | 18.9 ± 7.1; 17.5 [7.0–31.0] | 18.9 ± 7.1; 17.5 [7.0–31.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 47.7 ± 2.7; 48.7 [39.7–50.0] | 59.1 ± 3.5; 60.5 [49.8–62.4] | 59.1 ± 3.5; 60.5 [49.8–62.4] |
| Flights operated (flights; airport; higher) | 375.4 ± 21.0; 384.5 [340.0–403.0] | 378.8 ± 24.6; 388.0 [340.0–409.0] | 378.8 ± 24.6; 388.0 [340.0–409.0] |
| Arrivals diverted away (flights; airport; lower) | 0.1 ± 0.5; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 56.4 ± 2.9; 56.8 [49.9–61.1] | 33.5 ± 4.6; 33.0 [26.0–43.9] | 33.5 ± 4.6; 33.0 [26.0–43.9] |
| Avg departure delay, all airports (min; network; lower) | 2.3 ± 0.6; 2.4 [0.8–3.2] | 1.4 ± 0.6; 1.4 [0.6–2.6] | 1.4 ± 0.6; 1.4 [0.6–2.6] |
| Departures 15+ min late, all airports (flights; network; lower) | 151.8 ± 41.5; 153.0 [66.0–207.0] | 39.1 ± 48.3; 30.5 [0.0–172.0] | 39.1 ± 48.3; 30.5 [0.0–172.0] |
| Diversions, all airports (flights; network; lower) | 0.1 ± 0.5; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 0.8 ± 0.9; 0.5 [0.0–3.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] | 0.1 ± 0.2; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3814.6; 20 / 0 / 0 | −3814.6; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −10.9; 20 / 0 / 0 | −10.9; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −19.6; 20 / 0 / 0 | −19.6; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −78.5; 20 / 0 / 0 | −78.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −9.5; 20 / 0 / 0 | −9.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | −17.0; 20 / 0 / 0 | −17.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +12.1; 20 / 0 / 0 | +12.1; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +4.0; 11 / 9 / 0 | +4.0; 11 / 9 / 0 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | 0.0; 1 / 0 / 19 | 0.0; 1 / 0 / 19 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −22.9; 20 / 0 / 0 | −22.9; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −1.0; 20 / 0 / 0 | −1.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | −121.5; 20 / 0 / 0 | −121.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | 0.0; 1 / 0 / 19 | 0.0; 1 / 0 / 19 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | 0.0; 9 / 0 / 11 | 0.0; 9 / 0 / 11 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -3835 (95% CI -4610 to -3061).

### Regional / total comms collapse

Scenario: `comms_collapse`, starts at minute 30, lasts 90 min, 30 min recovery; parameters `{"extent":"Metro area","layers":"Voice + datalink"}`.

AeroFlo's pick: **Activate backup communications** (−53% score on its selection seed; −20% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 16509.0 ± 2177.5; 15770.1 [13107.4–20320.2] | 14393.5 ± 3109.3; 13924.4 [8987.0–20271.6] | 13405.0 ± 3181.7; 13947.6 [7453.2–18474.9] |
| Avg departure delay (min; airport; lower) | 41.4 ± 5.6; 40.9 [30.8–51.8] | 35.6 ± 7.0; 34.7 [25.8–50.8] | 34.0 ± 6.8; 33.7 [22.1–45.7] |
| 95th-pct departure delay (min; airport; lower) | 96.8 ± 7.3; 96.6 [74.3–107.3] | 62.5 ± 7.5; 60.5 [51.3–76.8] | 59.8 ± 7.4; 57.7 [47.9–74.1] |
| Departures 15+ min late (flights; airport; lower) | 125.5 ± 18.3; 126.5 [84.0–150.0] | 138.3 ± 22.5; 140.0 [99.0–168.0] | 136.5 ± 24.6; 137.5 [93.0–168.0] |
| Avg airborne holding (min; airport; lower) | 26.8 ± 4.5; 25.3 [19.3–36.2] | 26.4 ± 5.4; 26.9 [16.2–37.0] | 24.7 ± 5.6; 24.2 [13.9–36.7] |
| 95th-pct airborne holding (min; airport; lower) | 54.5 ± 0.6; 55.0 [53.0–55.0] | 52.6 ± 3.7; 54.0 [42.0–55.0] | 51.4 ± 4.1; 53.5 [41.0–55.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 25.9 ± 1.7; 26.4 [21.5–27.8] | 40.6 ± 1.7; 41.1 [36.0–42.5] | 41.9 ± 1.8; 42.5 [37.0–43.9] |
| Flights operated (flights; airport; higher) | 326.6 ± 13.2; 327.0 [291.0–343.0] | 362.2 ± 15.6; 365.5 [330.0–383.0] | 361.0 ± 18.6; 368.5 [327.0–385.0] |
| Arrivals diverted away (flights; airport; lower) | 23.4 ± 5.4; 23.0 [14.0–34.0] | 5.7 ± 5.1; 4.5 [0.0–17.0] | 4.2 ± 4.4; 3.5 [0.0–13.0] |
| Peak risk index (0–100; airport; lower) | 64.6 ± 2.4; 64.5 [58.2–68.8] | 43.9 ± 2.9; 43.5 [37.8–51.6] | 43.5 ± 2.2; 43.5 [37.3–46.8] |
| Avg departure delay, all airports (min; network; lower) | 4.6 ± 0.6; 4.7 [3.5–5.5] | 3.5 ± 0.6; 3.6 [2.0–4.3] | 3.3 ± 0.6; 3.3 [1.7–4.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 232.6 ± 28.8; 232.0 [180.0–292.0] | 186.4 ± 26.7; 187.5 [136.0–236.0] | 182.9 ± 28.1; 186.0 [131.0–220.0] |
| Diversions, all airports (flights; network; lower) | 26.4 ± 6.3; 26.5 [15.0–36.0] | 5.7 ± 5.1; 4.5 [0.0–17.0] | 4.2 ± 4.4; 3.5 [0.0–13.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 8.1 ± 2.0; 8.0 [5.0–13.0] | 3.3 ± 1.9; 3.0 [1.0–9.0] | 3.1 ± 2.0; 3.0 [0.0–7.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −3006.0; 18 / 2 / 0 | −1712.0; 16 / 4 / 0 | −1346.5; 14 / 6 / 0 |
| Avg departure delay (airport) | −7.1; 19 / 1 / 0 | −4.8; 20 / 0 / 0 | −2.4; 15 / 5 / 0 |
| 95th-pct departure delay (airport) | −39.1; 20 / 0 / 0 | −35.8; 20 / 0 / 0 | −2.8; 19 / 1 / 0 |
| Departures 15+ min late (airport) | +10.5; 6 / 14 / 0 | +16.0; 4 / 16 / 0 | −6.0; 12 / 7 / 1 |
| Avg airborne holding (airport) | −1.6; 12 / 8 / 0 | +0.1; 10 / 10 / 0 | −2.6; 13 / 7 / 0 |
| 95th-pct airborne holding (airport) | −1.5; 16 / 0 / 4 | −1.0; 11 / 1 / 8 | −0.5; 10 / 3 / 7 |
| Operations per hour (window) (airport) | +16.1; 20 / 0 / 0 | +14.7; 20 / 0 / 0 | +1.4; 20 / 0 / 0 |
| Flights operated (airport) | +37.5; 20 / 0 / 0 | +39.0; 19 / 1 / 0 | +2.0; 12 / 8 / 0 |
| Arrivals diverted away (airport) | −19.5; 20 / 0 / 0 | −18.5; 20 / 0 / 0 | −1.0; 13 / 2 / 5 |
| Peak risk index (airport) | −21.1; 20 / 0 / 0 | −21.1; 20 / 0 / 0 | 0.0; 5 / 5 / 10 |
| Avg departure delay, all airports (network) | −1.5; 20 / 0 / 0 | −1.2; 20 / 0 / 0 | −0.2; 20 / 0 / 0 |
| Departures 15+ min late, all airports (network) | −57.5; 19 / 1 / 0 | −48.5; 20 / 0 / 0 | −6.0; 13 / 7 / 0 |
| Diversions, all airports (network) | −21.5; 20 / 0 / 0 | −20.5; 20 / 0 / 0 | −1.0; 13 / 2 / 5 |
| Other airports with peak delay over 15 min (network) | −5.5; 19 / 1 / 0 | −5.0; 19 / 1 / 0 | 0.0; 6 / 5 / 9 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -3104 (95% CI -4297 to -1911).

### Data-feed outage

Scenario: `feed`, starts at minute 30, lasts 75 min, 15 min recovery; parameters `{"feed":"Inter-facility link","scope":"Metro area","sev":"Total loss"}`.

AeroFlo's pick: **Manual coordination procedures** (−83% score on its selection seed; −52% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 9867.6 ± 3622.5; 9335.5 [4265.3–16310.9] | 5547.4 ± 2339.1; 5137.8 [2455.4–10540.2] | 4754.4 ± 2239.9; 4302.2 [1148.4–9138.9] |
| Avg departure delay (min; airport; lower) | 23.9 ± 7.6; 23.3 [11.7–40.6] | 11.2 ± 5.1; 10.0 [3.3–24.5] | 9.9 ± 4.8; 9.2 [2.5–21.8] |
| 95th-pct departure delay (min; airport; lower) | 46.3 ± 7.3; 45.8 [31.9–63.4] | 25.6 ± 7.3; 24.2 [13.7–42.5] | 24.4 ± 8.1; 24.6 [8.8–40.9] |
| Departures 15+ min late (flights; airport; lower) | 124.7 ± 30.4; 119.0 [67.0–178.0] | 66.3 ± 38.4; 58.0 [6.0–137.0] | 55.0 ± 36.8; 56.0 [0.0–132.0] |
| Avg airborne holding (min; airport; lower) | 18.5 ± 6.8; 16.9 [7.3–28.7] | 8.6 ± 3.8; 8.3 [1.1–16.7] | 7.6 ± 3.6; 6.7 [2.1–14.6] |
| 95th-pct airborne holding (min; airport; lower) | 40.0 ± 9.0; 38.0 [26.0–54.0] | 22.9 ± 7.1; 21.5 [7.0–35.0] | 22.6 ± 7.8; 23.0 [9.0–34.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 47.3 ± 2.2; 48.1 [40.7–49.6] | 57.0 ± 2.5; 58.0 [49.7–59.7] | 57.9 ± 2.8; 58.9 [49.9–61.1] |
| Flights operated (flights; airport; higher) | 377.3 ± 16.7; 382.5 [342.0–402.0] | 377.2 ± 20.1; 374.5 [350.0–424.0] | 375.6 ± 14.0; 377.0 [349.0–397.0] |
| Arrivals diverted away (flights; airport; lower) | 0.3 ± 0.8; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 32.2 ± 2.5; 32.0 [25.1–36.4] | 27.1 ± 3.5; 27.6 [16.9–32.6] | 26.5 ± 3.8; 27.0 [16.3–32.6] |
| Avg departure delay, all airports (min; network; lower) | 2.9 ± 0.6; 2.9 [1.2–3.8] | 2.0 ± 0.7; 2.0 [0.7–3.3] | 1.8 ± 0.7; 1.7 [0.7–3.1] |
| Departures 15+ min late, all airports (flights; network; lower) | 172.8 ± 37.0; 171.5 [103.0–241.0] | 86.3 ± 56.6; 71.0 [7.0–198.0] | 71.9 ± 52.3; 64.5 [0.0–179.0] |
| Diversions, all airports (flights; network; lower) | 0.3 ± 0.8; 0.0 [0.0–2.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 1.1 ± 1.7; 1.0 [0.0–7.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.1 ± 0.3; 0.0 [0.0–1.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −5136.3; 20 / 0 / 0 | −3886.9; 20 / 0 / 0 | −1158.1; 14 / 6 / 0 |
| Avg departure delay (airport) | −12.7; 20 / 0 / 0 | −11.7; 20 / 0 / 0 | −1.2; 17 / 3 / 0 |
| 95th-pct departure delay (airport) | −22.3; 20 / 0 / 0 | −20.8; 20 / 0 / 0 | −1.3; 14 / 6 / 0 |
| Departures 15+ min late (airport) | −73.0; 20 / 0 / 0 | −58.5; 20 / 0 / 0 | −9.5; 17 / 2 / 1 |
| Avg airborne holding (airport) | −10.1; 20 / 0 / 0 | −9.1; 20 / 0 / 0 | −0.9; 15 / 5 / 0 |
| 95th-pct airborne holding (airport) | −18.5; 20 / 0 / 0 | −18.0; 20 / 0 / 0 | −0.5; 10 / 9 / 1 |
| Operations per hour (window) (airport) | +11.0; 20 / 0 / 0 | +10.1; 20 / 0 / 0 | +1.0; 20 / 0 / 0 |
| Flights operated (airport) | −1.0; 10 / 10 / 0 | −7.5; 8 / 11 / 1 | −2.0; 9 / 10 / 1 |
| Arrivals diverted away (airport) | 0.0; 4 / 0 / 16 | 0.0; 4 / 0 / 16 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −5.0; 20 / 0 / 0 | −4.4; 20 / 0 / 0 | −0.6; 13 / 1 / 6 |
| Avg departure delay, all airports (network) | −1.1; 20 / 0 / 0 | −0.9; 20 / 0 / 0 | −0.3; 19 / 1 / 0 |
| Departures 15+ min late, all airports (network) | −108.0; 20 / 0 / 0 | −92.5; 19 / 1 / 0 | −15.5; 16 / 3 / 1 |
| Diversions, all airports (network) | 0.0; 4 / 0 / 16 | 0.0; 4 / 0 / 16 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 13 / 1 / 6 | −1.0; 13 / 0 / 7 | 0.0; 0 / 2 / 18 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -5113 (95% CI -5951 to -4275).

### Power failure cascade

Scenario: `power`, starts at minute 20, lasts 100 min, 30 min recovery; parameters `{"depth":"Tower + TRACON"}`.

AeroFlo's pick: **Activate backup communications + Manual coordination procedures** (−31% score on its selection seed; −4% median on the evaluation seeds).

| Measure (scope; better when) | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Activate backup communications + Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 14528.2 ± 2616.1; 14360.1 [10151.1–19743.9] | 13597.2 ± 2424.9; 13716.7 [9723.5–18171.8] | 13597.2 ± 2424.9; 13716.7 [9723.5–18171.8] |
| Avg departure delay (min; airport; lower) | 33.0 ± 4.8; 33.4 [25.4–41.5] | 31.3 ± 4.9; 31.3 [25.0–39.7] | 31.3 ± 4.9; 31.3 [25.0–39.7] |
| 95th-pct departure delay (min; airport; lower) | 65.9 ± 7.7; 66.3 [52.6–79.8] | 59.1 ± 6.8; 57.0 [46.8–73.1] | 59.1 ± 6.8; 57.0 [46.8–73.1] |
| Departures 15+ min late (flights; airport; lower) | 127.8 ± 21.3; 133.5 [85.0–155.0] | 124.3 ± 21.4; 126.5 [88.0–153.0] | 124.3 ± 21.4; 126.5 [88.0–153.0] |
| Avg airborne holding (min; airport; lower) | 26.8 ± 5.3; 26.9 [18.6–40.8] | 25.3 ± 4.8; 24.0 [18.6–36.0] | 25.3 ± 4.8; 24.0 [18.6–36.0] |
| 95th-pct airborne holding (min; airport; lower) | 54.2 ± 1.2; 55.0 [51.0–55.0] | 53.7 ± 1.9; 54.5 [49.0–55.0] | 53.7 ± 1.9; 54.5 [49.0–55.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 38.6 ± 2.4; 39.3 [31.4–41.6] | 41.9 ± 2.6; 42.8 [34.4–45.1] | 41.9 ± 2.6; 42.8 [34.4–45.1] |
| Flights operated (flights; airport; higher) | 355.4 ± 11.4; 358.0 [333.0–372.0] | 361.6 ± 14.4; 366.5 [333.0–377.0] | 361.6 ± 14.4; 366.5 [333.0–377.0] |
| Arrivals diverted away (flights; airport; lower) | 12.3 ± 5.7; 11.5 [3.0–21.0] | 7.1 ± 5.2; 6.5 [0.0–16.0] | 7.1 ± 5.2; 6.5 [0.0–16.0] |
| Peak risk index (0–100; airport; lower) | 61.2 ± 2.1; 61.2 [56.2–65.0] | 46.1 ± 2.0; 45.9 [41.7–49.6] | 46.1 ± 2.0; 45.9 [41.7–49.6] |
| Avg departure delay, all airports (min; network; lower) | 2.4 ± 0.3; 2.4 [1.6–2.9] | 2.3 ± 0.4; 2.3 [1.6–3.0] | 2.3 ± 0.4; 2.3 [1.6–3.0] |
| Departures 15+ min late, all airports (flights; network; lower) | 160.0 ± 22.6; 167.0 [119.0–193.0] | 159.7 ± 23.4; 164.0 [121.0–192.0] | 159.7 ± 23.4; 164.0 [121.0–192.0] |
| Diversions, all airports (flights; network; lower) | 12.3 ± 5.7; 11.5 [3.0–21.0] | 7.1 ± 5.2; 6.5 [0.0–16.0] | 7.1 ± 5.2; 6.5 [0.0–16.0] |
| Other airports with peak delay over 15 min (airports; network; lower) | 2.8 ± 1.6; 2.5 [1.0–6.0] | 1.9 ± 1.3; 2.0 [0.0–5.0] | 1.9 ± 1.3; 2.0 [0.0–5.0] |
| Origin ground delay (GDP) (min; network; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |

Paired, same seed (median difference; seeds better / worse / tied):

| Measure | AeroFlo vs no response | Playbook vs no response | AeroFlo vs playbook |
|---|---|---|---|
| Disruption score (airport) | −654.3; 15 / 5 / 0 | −654.3; 15 / 5 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay (airport) | −0.9; 16 / 4 / 0 | −0.9; 16 / 4 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct departure delay (airport) | −7.0; 20 / 0 / 0 | −7.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late (airport) | −0.5; 10 / 9 / 1 | −0.5; 10 / 9 / 1 | 0.0; 0 / 0 / 20 |
| Avg airborne holding (airport) | −1.1; 13 / 7 / 0 | −1.1; 13 / 7 / 0 | 0.0; 0 / 0 / 20 |
| 95th-pct airborne holding (airport) | 0.0; 7 / 2 / 11 | 0.0; 7 / 2 / 11 | 0.0; 0 / 0 / 20 |
| Operations per hour (window) (airport) | +3.5; 20 / 0 / 0 | +3.5; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Flights operated (airport) | +9.0; 14 / 4 / 2 | +9.0; 14 / 4 / 2 | 0.0; 0 / 0 / 20 |
| Arrivals diverted away (airport) | −5.0; 20 / 0 / 0 | −5.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Peak risk index (airport) | −15.2; 20 / 0 / 0 | −15.2; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Avg departure delay, all airports (network) | −0.1; 18 / 2 / 0 | −0.1; 18 / 2 / 0 | 0.0; 0 / 0 / 20 |
| Departures 15+ min late, all airports (network) | +3.5; 8 / 12 / 0 | +3.5; 8 / 12 / 0 | 0.0; 0 / 0 / 20 |
| Diversions, all airports (network) | −5.0; 20 / 0 / 0 | −5.0; 20 / 0 / 0 | 0.0; 0 / 0 / 20 |
| Other airports with peak delay over 15 min (network) | −1.0; 12 / 4 / 4 | −1.0; 12 / 4 / 4 | 0.0; 0 / 0 / 20 |
| Origin ground delay (GDP) (network) | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 | 0.0; 0 / 0 / 20 |

Mean score difference, AeroFlo vs no response: -931 (95% CI -1709 to -154).

### Surface incident / taxiway blockage

Scenario: `surface`, starts at minute 25, lasts 45 min; parameters `{"loc":"Taxiway B (parallel, south)","sev":0.6}`.

AeroFlo's pick: **No response (advisor found none that helps)**.

| Measure (scope; better when) | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min; airport; lower) | 1978.4 ± 1494.5; 1645.6 [360.2–6574.9] | 1978.4 ± 1494.5; 1645.6 [360.2–6574.9] | 1978.4 ± 1494.5; 1645.6 [360.2–6574.9] |
| Avg departure delay (min; airport; lower) | 5.3 ± 3.7; 4.5 [1.8–17.9] | 5.3 ± 3.7; 4.5 [1.8–17.9] | 5.3 ± 3.7; 4.5 [1.8–17.9] |
| 95th-pct departure delay (min; airport; lower) | 16.6 ± 6.4; 14.9 [8.5–35.9] | 16.6 ± 6.4; 14.9 [8.5–35.9] | 16.6 ± 6.4; 14.9 [8.5–35.9] |
| Departures 15+ min late (flights; airport; lower) | 21.4 ± 32.9; 9.5 [0.0–125.0] | 21.4 ± 32.9; 9.5 [0.0–125.0] | 21.4 ± 32.9; 9.5 [0.0–125.0] |
| Avg airborne holding (min; airport; lower) | 3.4 ± 2.8; 2.8 [0.2–12.0] | 3.4 ± 2.8; 2.8 [0.2–12.0] | 3.4 ± 2.8; 2.8 [0.2–12.0] |
| 95th-pct airborne holding (min; airport; lower) | 11.4 ± 6.7; 10.0 [2.0–30.0] | 11.4 ± 6.7; 10.0 [2.0–30.0] | 11.4 ± 6.7; 10.0 [2.0–30.0] |
| Operations per hour (window) (ops/hr; airport; higher) | 59.8 ± 4.3; 61.6 [48.5–63.9] | 59.8 ± 4.3; 61.6 [48.5–63.9] | 59.8 ± 4.3; 61.6 [48.5–63.9] |
| Flights operated (flights; airport; higher) | 375.5 ± 26.2; 371.0 [336.0–426.0] | 375.5 ± 26.2; 371.0 [336.0–426.0] | 375.5 ± 26.2; 371.0 [336.0–426.0] |
| Arrivals diverted away (flights; airport; lower) | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] | 0.0 ± 0.0; 0.0 [0.0–0.0] |
| Peak risk index (0–100; airport; lower) | 19.9 ± 6.4; 21.2 [4.7–32.0] | 19.9 ± 6.4; 21.2 [4.7–32.0] | 19.9 ± 6.4; 21.2 [4.7–32.0] |
| Avg departure delay, all airports (min; network; lower) | 1.4 ± 0.5; 1.5 [0.6–2.3] | 1.4 ± 0.5; 1.5 [0.6–2.3] | 1.4 ± 0.5; 1.5 [0.6–2.3] |
| Departures 15+ min late, all airports (flights; network; lower) | 26.6 ± 43.9; 11.5 [0.0–172.0] | 26.6 ± 43.9; 11.5 [0.0–172.0] | 26.6 ± 43.9; 11.5 [0.0–172.0] |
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

LaGuardia (LGA), profile 1.0.0. Runways (FAA data, 11/26/2026 - 12/24/2026): 4/22, 13/31. Modeled hourly rate 40 (synthetic). Synthetic: flows 22 / 31 flow / 4 / 13 flow; runway-loss shares 4/22 28%, 13/31 30%; metro neighbours JFK, EWR.

## Reproduce

```bash
npm run benchmark -- --seeds 20 --focus LGA
```

- Model: AeroFlo ZIP 2D network model 2.0.0 (2026-12-08); code fingerprint `15515004ee172e06` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/benchmark.mjs`. `npm test` fails if these files change without re-running the benchmark.
- Seeds: selection 11; evaluation 1001–1020 (n = 20). Horizon 360 min; focus airport LGA; default model assumptions.
- Outputs: `docs/benchmark/LGA/README.md`, `docs/benchmark/LGA/results.json`, `docs/benchmark/LGA/results.csv`. The run is deterministic: the same command and code give the same numbers.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults at this airport (for a runway closure: the runway with the largest modeled loss share); results at other severities or timings may differ.
- Airport profiles differ in capacity, runway layout, flows and neighbours; flows, loss shares and capacities are synthetic assumptions. Runway layouts are FAA data. Results at different airports are not a like-for-like comparison.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.
- Model assumptions are fixed at their defaults here; see docs/research for the assumption-sensitivity study.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including seeds, weights, scenario settings and policy definitions: [`results.json`](results.json).
