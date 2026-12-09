# AeroFlo benchmark: JFK

> Synthetic model output, not validation against real operations. Generated 2026-12-09 by `npm run benchmark` with AeroFlo ZIP 2D network model 2.0.0, commit 1c9a7ee (uncommitted changes).

## Design

- **Disruptions** (lab defaults): Severe weather, Runway closure, Tower communications loss, Regional / total comms collapse, Data-feed outage, Power failure cascade, Surface incident / taxiway blockage.
- **Policies**: no response; a fixed rule-based playbook; and AeroFlo's pick, chosen by the in-app advisor on selection seed 11.
- **Playbook rules** (fixed in advance, start 10 min after onset): Weather → Ground delay program (+10 min); Airport surface → Runway configuration change (+10 min); Communications → Activate backup communications (+10 min); Data → Manual coordination procedures (+10 min); Infrastructure → Activate backup communications (+10 min) + Manual coordination procedures (+10 min).
- **Evaluation**: every policy on the same 20 traffic seeds (1001–1020), none used for selection. Values are mean ± standard deviation across seeds; paired differences use the same seed for both policies, with a 95% t-interval.
- **Disruption score** = departure delay + origin ground delay + 1.5 × airborne holding + 120 min per diversion + 120 min per flight not operated (vs no response). Lower is better.

## Weak, uncertain or surprising results

- Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- Runway closure: AeroFlo's pick (Runway configuration change) looked good on its selection seed (−65.69%) but its improvement on new seeds is not distinguishable from zero (better in 11 of 20).
- Runway closure: AeroFlo and the playbook are not distinguishable (0 better, 0 worse, 20 tied).
- Tower communications loss: AeroFlo and the playbook are not distinguishable (15 better, 4 worse, 1 tied).
- Data-feed outage: AeroFlo and the playbook are not distinguishable (14 better, 6 worse, 0 tied).
- Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.

## Results

### Severe weather

AeroFlo's pick: **Runway configuration change** (−71.63% score on its selection seed).

| Metric | No response | Playbook: Ground delay program | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min) | 4981.9 ± 2235.6 | 14397.9 ± 2158.5 | 2768.3 ± 1767.2 |
| Avg departure delay (min) | 10.4 ± 4.0 | 16.5 ± 3.0 | 4.3 ± 2.3 |
| 95th-pct departure delay (min) | 26.8 ± 7.1 | 72.6 ± 10.5 | 13.9 ± 6.1 |
| Departures 15+ min late (flights) | 62.1 ± 33.9 | 66.2 ± 23.5 | 14.4 ± 19.2 |
| Avg airborne holding (min) | 9.8 ± 4.6 | 6.4 ± 2.5 | 4.5 ± 2.7 |
| 95th-pct airborne holding (min) | 28.6 ± 8.1 | 22.3 ± 7.2 | 16.2 ± 7.1 |
| Operations per hour (window) (ops/hr) | 59.6 ± 2.6 | 58.1 ± 3.1 | 64.1 ± 3.7 |
| Flights operated (flights) | 389.6 ± 21.9 | 384.3 ± 24.9 | 389.4 ± 21.2 |
| Diversions (flights) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Origin ground delay (min) | 0.0 ± 0.0 | 8270.7 ± 1382.9 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 34.4 ± 3.8 | 33.4 ± 4.2 | 29.6 ± 6.6 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -2214 (95% CI -2865 to -1562); lower in 19 of 20 seeds, higher in 1, tied in 0.
- Playbook vs no response: mean change 9416 (95% CI 8441 to 10391); lower in 0 of 20 seeds, higher in 20, tied in 0.
- AeroFlo vs playbook: mean change -11630 (95% CI -12594 to -10665); lower in 20 of 20 seeds, higher in 0, tied in 0.

### Runway closure

AeroFlo's pick: **Runway configuration change** (−65.69% score on its selection seed).

| Metric | No response | Playbook: Runway configuration change | AeroFlo: Runway configuration change |
|---|---|---|---|
| Disruption score (weighted min) | 2716.8 ± 1637.7 | 2686.8 ± 1443.6 | 2686.8 ± 1443.6 |
| Avg departure delay (min) | 5.5 ± 2.8 | 3.7 ± 1.9 | 3.7 ± 1.9 |
| 95th-pct departure delay (min) | 17.3 ± 6.9 | 12.9 ± 5.5 | 12.9 ± 5.5 |
| Departures 15+ min late (flights) | 21.6 ± 23.3 | 10.1 ± 14.5 | 10.1 ± 14.5 |
| Avg airborne holding (min) | 5.4 ± 3.4 | 3.8 ± 2.4 | 3.8 ± 2.4 |
| 95th-pct airborne holding (min) | 19.3 ± 7.8 | 14.8 ± 6.9 | 14.8 ± 6.9 |
| Operations per hour (window) (ops/hr) | 62.7 ± 3.5 | 64.0 ± 3.6 | 64.0 ± 3.6 |
| Flights operated (flights) | 391.9 ± 22.4 | 391.9 ± 22.4 | 391.9 ± 22.4 |
| Diversions (flights) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 22.9 ± 4.9 | 20.9 ± 5.4 | 20.9 ± 5.4 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -30 (95% CI -616 to 556); lower in 11 of 20 seeds, higher in 9, tied in 0.
- Playbook vs no response: mean change -30 (95% CI -616 to 556); lower in 11 of 20 seeds, higher in 9, tied in 0.
- AeroFlo vs playbook: mean change 0 (95% CI 0 to 0); lower in 0 of 20 seeds, higher in 0, tied in 20.

### Tower communications loss

AeroFlo's pick: **Activate backup communications** (−78.13% score on its selection seed).

| Metric | No response | Playbook: Activate backup communications | AeroFlo: Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min) | 5638.9 ± 2126.7 | 1815.0 ± 939.8 | 1821.7 ± 1247.4 |
| Avg departure delay (min) | 12.6 ± 3.7 | 3.1 ± 1.5 | 2.6 ± 1.2 |
| 95th-pct departure delay (min) | 30.1 ± 5.0 | 10.8 ± 4.3 | 8.4 ± 3.5 |
| Departures 15+ min late (flights) | 84.1 ± 29.0 | 5.4 ± 10.0 | 1.9 ± 4.6 |
| Avg airborne holding (min) | 10.7 ± 4.3 | 2.7 ± 2.1 | 2.3 ± 1.7 |
| 95th-pct airborne holding (min) | 27.4 ± 6.6 | 9.5 ± 5.9 | 8.8 ± 4.7 |
| Operations per hour (window) (ops/hr) | 50.5 ± 3.0 | 61.6 ± 4.2 | 62.0 ± 4.6 |
| Flights operated (flights) | 389.6 ± 20.2 | 395.9 ± 16.0 | 394.6 ± 21.1 |
| Diversions (flights) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 55.5 ± 2.2 | 30.2 ± 4.0 | 21.5 ± 5.5 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -3817 (95% CI -4596 to -3039); lower in 20 of 20 seeds, higher in 0, tied in 0.
- Playbook vs no response: mean change -3824 (95% CI -4532 to -3116); lower in 20 of 20 seeds, higher in 0, tied in 0.
- AeroFlo vs playbook: mean change 7 (95% CI -470 to 484); lower in 15 of 20 seeds, higher in 4, tied in 1.

### Regional / total comms collapse

AeroFlo's pick: **Divert long holds + Activate backup communications** (−56.41% score on its selection seed).

| Metric | No response | Playbook: Activate backup communications | AeroFlo: Divert long holds + Activate backup communications |
|---|---|---|---|
| Disruption score (weighted min) | 16272.8 ± 2829.6 | 12323.8 ± 3166.1 | 7165.0 ± 1140.3 |
| Avg departure delay (min) | 38.1 ± 4.3 | 28.9 ± 5.1 | 14.3 ± 2.3 |
| 95th-pct departure delay (min) | 92.5 ± 6.0 | 54.7 ± 6.5 | 51.3 ± 9.2 |
| Departures 15+ min late (flights) | 129.2 ± 23.4 | 136.6 ± 25.3 | 60.1 ± 8.7 |
| Avg airborne holding (min) | 25.8 ± 6.7 | 22.9 ± 6.7 | 6.3 ± 1.4 |
| 95th-pct airborne holding (min) | 54.0 ± 1.8 | 47.4 ± 7.0 | 19.7 ± 0.5 |
| Operations per hour (window) (ops/hr) | 27.4 ± 1.9 | 43.5 ± 1.9 | 43.5 ± 1.9 |
| Flights operated (flights) | 349.9 ± 16.1 | 381.9 ± 18.9 | 357.8 ± 16.4 |
| Diversions (flights) | 23.2 ± 4.8 | 1.1 ± 1.9 | 20.9 ± 5.7 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 64.0 ± 2.3 | 42.7 ± 2.7 | 42.7 ± 2.7 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -9108 (95% CI -10390 to -7826); lower in 20 of 20 seeds, higher in 0, tied in 0.
- Playbook vs no response: mean change -3949 (95% CI -5566 to -2332); lower in 17 of 20 seeds, higher in 3, tied in 0.
- AeroFlo vs playbook: mean change -5159 (95% CI -6380 to -3938); lower in 20 of 20 seeds, higher in 0, tied in 0.

### Data-feed outage

AeroFlo's pick: **Manual coordination procedures** (−68.51% score on its selection seed).

| Metric | No response | Playbook: Manual coordination procedures | AeroFlo: Manual coordination procedures |
|---|---|---|---|
| Disruption score (weighted min) | 6286.3 ± 2441.2 | 3111.9 ± 2165.6 | 2527.1 ± 1270.5 |
| Avg departure delay (min) | 15.2 ± 4.4 | 5.2 ± 2.3 | 4.6 ± 2.1 |
| 95th-pct departure delay (min) | 36.7 ± 6.4 | 16.4 ± 5.5 | 14.5 ± 4.9 |
| Departures 15+ min late (flights) | 94.5 ± 28.5 | 18.6 ± 20.9 | 13.8 ± 19.1 |
| Avg airborne holding (min) | 11.2 ± 4.7 | 3.8 ± 2.4 | 3.5 ± 2.2 |
| 95th-pct airborne holding (min) | 29.8 ± 7.9 | 13.8 ± 6.9 | 12.8 ± 5.8 |
| Operations per hour (window) (ops/hr) | 50.6 ± 2.5 | 60.5 ± 3.2 | 61.0 ± 3.5 |
| Flights operated (flights) | 388.8 ± 20.2 | 388.7 ± 22.5 | 391.4 ± 20.6 |
| Diversions (flights) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 31.2 ± 2.0 | 22.4 ± 5.5 | 22.2 ± 4.9 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -3759 (95% CI -4599 to -2920); lower in 20 of 20 seeds, higher in 0, tied in 0.
- Playbook vs no response: mean change -3174 (95% CI -4016 to -2333); lower in 19 of 20 seeds, higher in 1, tied in 0.
- AeroFlo vs playbook: mean change -585 (95% CI -1221 to 52); lower in 14 of 20 seeds, higher in 6, tied in 0.

### Power failure cascade

AeroFlo's pick: **Manual coordination procedures + Divert long holds** (−38.81% score on its selection seed).

| Metric | No response | Playbook: Activate backup communications + Manual coordination procedures | AeroFlo: Manual coordination procedures + Divert long holds |
|---|---|---|---|
| Disruption score (weighted min) | 13562.0 ± 2494.2 | 12194.5 ± 2476.3 | 9241.7 ± 1333.4 |
| Avg departure delay (min) | 30.0 ± 3.4 | 26.8 ± 4.0 | 11.7 ± 1.7 |
| 95th-pct departure delay (min) | 59.4 ± 6.0 | 53.3 ± 4.6 | 54.1 ± 7.7 |
| Departures 15+ min late (flights) | 128.5 ± 19.8 | 127.5 ± 21.8 | 41.1 ± 5.8 |
| Avg airborne holding (min) | 25.1 ± 5.0 | 22.7 ± 5.1 | 5.1 ± 1.1 |
| 95th-pct airborne holding (min) | 53.3 ± 2.4 | 50.1 ± 5.1 | 19.2 ± 0.5 |
| Operations per hour (window) (ops/hr) | 40.4 ± 2.6 | 44.0 ± 2.8 | 42.5 ± 2.6 |
| Flights operated (flights) | 375.4 ± 15.4 | 389.2 ± 13.3 | 351.1 ± 15.1 |
| Diversions (flights) | 6.7 ± 3.9 | 1.6 ± 2.8 | 24.4 ± 5.3 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 60.5 ± 2.1 | 45.5 ± 1.7 | 54.8 ± 2.1 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change -4320 (95% CI -5437 to -3204); lower in 20 of 20 seeds, higher in 0, tied in 0.
- Playbook vs no response: mean change -1368 (95% CI -2222 to -513); lower in 15 of 20 seeds, higher in 5, tied in 0.
- AeroFlo vs playbook: mean change -2953 (95% CI -4092 to -1814); lower in 19 of 20 seeds, higher in 1, tied in 0.

### Surface incident / taxiway blockage

AeroFlo's pick: **No response (advisor found none that helps)**.

| Metric | No response | Playbook: Runway configuration change | AeroFlo: No response (advisor found none that helps) |
|---|---|---|---|
| Disruption score (weighted min) | 922.1 ± 530.1 | 922.1 ± 530.1 | 922.1 ± 530.1 |
| Avg departure delay (min) | 2.9 ± 0.9 | 2.9 ± 0.9 | 2.9 ± 0.9 |
| 95th-pct departure delay (min) | 10.7 ± 3.3 | 10.7 ± 3.3 | 10.7 ± 3.3 |
| Departures 15+ min late (flights) | 4.0 ± 5.2 | 4.0 ± 5.2 | 4.0 ± 5.2 |
| Avg airborne holding (min) | 1.2 ± 1.1 | 1.2 ± 1.1 | 1.2 ± 1.1 |
| 95th-pct airborne holding (min) | 5.6 ± 3.8 | 5.6 ± 3.8 | 5.6 ± 3.8 |
| Operations per hour (window) (ops/hr) | 61.0 ± 5.2 | 61.0 ± 5.2 | 61.0 ± 5.2 |
| Flights operated (flights) | 389.4 ± 22.5 | 389.4 ± 22.5 | 389.4 ± 22.5 |
| Diversions (flights) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Origin ground delay (min) | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.0 ± 0.0 |
| Peak risk index (0–100) | 13.0 ± 5.8 | 13.0 ± 5.8 | 13.0 ± 5.8 |

Paired disruption-score differences (negative = better):

- AeroFlo vs no response: mean change 0 (95% CI 0 to 0); lower in 0 of 20 seeds, higher in 0, tied in 20.
- Playbook vs no response: mean change 0 (95% CI 0 to 0); lower in 0 of 20 seeds, higher in 0, tied in 20.
- AeroFlo vs playbook: mean change 0 (95% CI 0 to 0); lower in 0 of 20 seeds, higher in 0, tied in 20.

## Caveats

- All traffic is synthetic and generated from the seed; nothing is observed data.
- The AeroFlo response is selected on seed 11 and evaluated on different seeds, but the playbook, scenarios, responses and score are all defined inside the same model, so this is an internal comparison, not independent validation.
- Scenario parameters are the lab defaults; results at other severities, timings or airports may differ.
- The disruption score is a design choice; component metrics are reported so readers can weigh them differently.

Raw per-seed rows: [`results.csv`](results.csv). Full output, including the seeds and weights: [`results.json`](results.json).
