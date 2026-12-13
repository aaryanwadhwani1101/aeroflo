# AeroFlo assumption sensitivity: LGA

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: LGA (LaGuardia), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "LGA only" measures are at the focus airport; "all airports" measures are network-wide, including LGA.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 75% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 83% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 58% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 33% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 67% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | No response | 29% | 67% | 100% | 0% / −30% / −48% | +46% |
| Runway closure | No response | 58% | 33% | 67% | 0% / 0% / −36% | −3% |
| Tower communications loss | Activate backup communications | 67% | 75% | 58% | 0% / −33% / −66% | −44% |
| Regional / total comms collapse | Activate backup communications | 46% | 100% | 83% | −18% / −43% / −63% | −19% |
| Data-feed outage | Manual coordination procedures | 67% | 83% | 58% | 0% / −32% / −66% | −34% |
| Power failure cascade | Activate backup communications + Manual coordination procedures | 0% | 58% | 54% | +10% / −21% / −39% | −9% |
| Surface incident / taxiway blockage | No response | 83% | 8% | 92% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | 0% to 0% (4) | 0% / −48% | 21 of 27 (otherwise Runway configuration change) |
| Runway closure | 0% to 0% (4) | 0% / −36% | 27 of 27 |
| Tower communications loss | −29% to −69% (4) | 0% / −66% | 27 of 27 |
| Regional / total comms collapse | −1% to −26% (4) | −18% / −63% | 19 of 27 (otherwise Activate backup communications + Divert long holds) |
| Data-feed outage | −25% to −64% (4) | 0% / −66% | 27 of 27 |
| Power failure cascade | +49% to −16% (4) | +10% / −39% | 20 of 27 (otherwise Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (11), No response (7), Divert long holds + Runway configuration change (3), Divert long holds (2), Ground stop (focus-airport-bound) + Runway configuration change (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.652). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 71% of samples; most associated with `focusCapScale` (ρ = -0.55), `lossScale` (ρ = 0.47), `manualProc` (ρ = -0.444). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 0.0 | -16.9 / -6.6 / 0.0 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | 0.0 | -21.5 / -7.9 / 0.0 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | 0.0 | -67.0 / -19.2 / 0.0 | 4% |
| Avg airborne holding, min (LGA only; lower) | 0.0 | -19.3 / -6.2 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | -24.7 / -12.0 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 0.0 | 0.0 / 3.3 / 9.4 | 4% |
| Flights operated, flights (LGA only; higher) | 0.0 | -2.0 / 0.0 / 16.5 | 25% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -4.5 / 0.0 / 14.3 | 21% |
| Peak risk index, 0–100 (LGA only; lower) | 0.0 | -5.2 / -1.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.0 / -0.4 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -85.2 / -19.7 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -4.5 / 0.0 / 14.3 | 21% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.7 / -0.2 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (14), Divert long holds + Runway configuration change (4), Divert long holds (3), Runway configuration change (2), Increase spacing (1).
- **Assumptions that matter most:** `capacityScale` (ρ = -0.52), `divertHold` (ρ = -0.433). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 42% of samples; most associated with `focusCapScale` (ρ = -0.476), `lossScale` (ρ = 0.391), `capacityScale` (ρ = -0.293). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 0.0 | -18.0 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (LGA only; lower) | 0.0 | -20.3 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (LGA only; lower) | 0.0 | -55.2 / 0.0 / 0.0 | 8% |
| Avg airborne holding, min (LGA only; lower) | 0.0 | -21.0 / 0.0 / 0.0 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | -25.5 / 0.0 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 0.0 | -0.1 / 0.0 / 3.6 | 8% |
| Flights operated, flights (LGA only; higher) | 0.0 | -8.7 / 0.0 / 9.5 | 25% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | 0.0 / 0.0 / 14.3 | 29% |
| Peak risk index, 0–100 (LGA only; lower) | 0.0 | -1.1 / 0.0 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.9 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -64.5 / 0.0 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 14.3 | 29% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (16), No response (4), Increase spacing (1), Divert long holds (1), Ground stop (focus-airport-bound) (1), Activate backup communications + Divert long holds (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.488). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `rwycfgRwy` (ρ = -0.383), `rwyLossScale` (ρ = -0.332), `lossScale` (ρ = -0.319). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -14.0 | -21.5 / -9.2 / 0.0 | 4% |
| 95th-percentile departure delay, min (LGA only; lower) | -19.0 | -29.9 / -11.5 / 0.0 | 8% |
| Departures 15+ min late, flights (LGA only; lower) | -71.2 | -86.7 / -27.2 / 0.0 | 8% |
| Avg airborne holding, min (LGA only; lower) | -12.7 | -20.3 / -6.2 / 0.0 | 4% |
| 95th-percentile airborne holding, min (LGA only; lower) | -18.2 | -25.7 / -9.5 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 12.0 | 0.0 / 9.7 / 17.6 | 4% |
| Flights operated, flights (LGA only; higher) | 12.3 | -5.0 / 12.3 / 25.3 | 21% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -9.2 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (LGA only; lower) | -22.4 | -33.5 / -15.9 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.8 | -1.3 / -0.5 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -111.0 | -118.7 / -50.0 / 0.5 | 13% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -9.2 / 0.0 / 0.0 | 8% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -1.5 / -0.2 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (11), Activate backup communications + Divert long holds (9), Divert long holds (4).
- **Assumptions that matter most:** `backupComms` (ρ = -0.556), `rwycfgRwy` (ρ = 0.508). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 54% of samples; most associated with `focusCapScale` (ρ = -0.598), `capacityScale` (ρ = -0.586), `backupComms` (ρ = 0.332). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -7.7 | -27.3 / -21.2 / -4.2 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -34.7 | -55.7 / -29.2 / -1.4 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | 5.5 | -73.0 / -26.7 / 19.3 | 25% |
| Avg airborne holding, min (LGA only; lower) | -3.2 | -30.9 / -16.8 / -0.2 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | -0.2 | -37.5 / -24.5 / -1.2 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 15.9 | 0.0 / 13.3 / 24.5 | 0% |
| Flights operated, flights (LGA only; higher) | 38.0 | -8.0 / 25.5 / 42.5 | 17% |
| Arrivals diverted away, flights (LGA only; lower) | -17.7 | -19.0 / -4.7 / 17.8 | 42% |
| Peak risk index, 0–100 (LGA only; lower) | -21.7 | -28.2 / -17.2 / 0.0 | 8% |
| Avg departure delay, all airports, min (all airports; lower) | -1.2 | -2.4 / -1.1 / -0.3 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -50.7 | -121.2 / -81.5 / -17.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | -20.2 | -24.7 / -6.0 / 17.8 | 38% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -3.2 | -8.5 / -4.0 / -2.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (16), Divert long holds + Manual coordination procedures (3), No response (2), Increase spacing (1), Ground stop (focus-airport-bound) + Manual coordination procedures (1), Divert long holds (1).
- **Assumptions that matter most:** `manualProc` (ρ = -0.669), `metroScale` (ρ = 0.421). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `holdLimit` (ρ = -0.415), `divertHold` (ρ = -0.365), `gdpMaxHold` (ρ = -0.306). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -17.2 | -23.3 / -10.1 / 0.0 | 4% |
| 95th-percentile departure delay, min (LGA only; lower) | -21.7 | -30.1 / -13.5 / 0.0 | 4% |
| Departures 15+ min late, flights (LGA only; lower) | -53.5 | -85.7 / -18.2 / 0.5 | 13% |
| Avg airborne holding, min (LGA only; lower) | -13.8 | -23.4 / -6.0 / 0.0 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | -20.7 | -25.7 / -11.7 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 10.9 | 0.0 / 8.1 / 13.9 | 4% |
| Flights operated, flights (LGA only; higher) | -0.2 | -0.7 / 13.5 / 25.5 | 13% |
| Arrivals diverted away, flights (LGA only; lower) | -0.2 | -7.2 / 0.0 / 2.3 | 13% |
| Peak risk index, 0–100 (LGA only; lower) | -4.5 | -10.1 / -3.9 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.9 | -1.9 / -0.6 / 0.0 | 8% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -72.7 | -127.5 / -33.5 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | -0.2 | -7.2 / 0.0 / 2.3 | 13% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -3.2 / -1.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Divert long holds (11), No response (4), Divert long holds + Manual coordination procedures (3), Manual coordination procedures (2), Ground stop (focus-airport-bound) + Manual coordination procedures (1), Activate backup communications (1), Activate backup communications + Divert long holds (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `capacityScale` (ρ = -0.681), `focusCapScale` (ρ = -0.435). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 100% of samples; most associated with `capacityScale` (ρ = 0), `warmupMin` (ρ = 0), `lossScale` (ρ = 0). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 2.0 | -24.7 / -12.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -5.4 | -6.0 / -1.3 / 0.0 | 4% |
| Departures 15+ min late, flights (LGA only; lower) | 22.8 | -81.7 / -24.0 / 0.0 | 8% |
| Avg airborne holding, min (LGA only; lower) | 3.0 | -30.2 / -16.1 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | -36.7 / -24.5 / 0.0 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 3.4 | 0.0 / 0.0 / 1.9 | 0% |
| Flights operated, flights (LGA only; higher) | 19.0 | -21.2 / -1.5 / 5.8 | 63% |
| Arrivals diverted away, flights (LGA only; lower) | -6.0 | -1.0 / 14.5 / 23.0 | 63% |
| Peak risk index, 0–100 (LGA only; lower) | -14.9 | -7.5 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.2 / -0.1 / 0.0 | 8% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 19.8 | -97.0 / -30.0 / 1.0 | 13% |
| Diversions, all airports, flights (all airports; lower) | -6.0 | -1.0 / 14.5 / 23.0 | 63% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -2.7 / -1.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (20), Increase spacing (2), Ground delay program (1), Divert long holds (1).
- **Assumptions that matter most:** `metroScale` (ρ = 0.473). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 17% of samples; most associated with `capacityScale` (ρ = -0.501), `spacingCap` (ρ = 0.468), `rwycfgWx` (ρ = 0.436). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| 95th-percentile departure delay, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 1.3 | 13% |
| Departures 15+ min late, flights (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Avg airborne holding, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Operations per hour, ops/hr (LGA only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Flights operated, flights (LGA only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.1 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.8 | 13% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

## Assumptions varied

| Assumption | Default | Range | Meaning |
|---|---|---|---|
| `capacityScale` | 1 | 0.85–1.15 | Multiplies every airport's normal arrival and departure rate (how much spare capacity the network has before any disruption). |
| `warmupMin` | 240 | 180–300 | Minutes simulated before 08:00 to fill the network with aircraft; excluded from results. |
| `lossScale` | 1 | 0.6–1.4 | Multiplies every capacity loss from facility outages, weather and runway closures (disruption severity). |
| `focusCapScale` | 1 | 0.8–1.2 | Multiplies the focus airport's own modeled hourly rate only (the synthetic capacity in its airport profile), on top of capacityScale. |
| `rwyLossScale` | 1 | 0.7–1.3 | Multiplies the focus airport profile's runway-closure loss shares only (synthetic; for the five newer airports they come from the stated flow-role rule). |
| `metroScale` | 1 | 0.5–1.5 | Multiplies how much focus-airport capacity loss spills over to nearby airports. |
| `holdLimit` | 55 | 40–70 | Minutes of airborne holding before a flight diverts. |
| `divertHold` | 20 | 15–30 | Holding limit with the Divert long holds response. |
| `backupComms` | 0.5 | 0.3–0.7 | Share of voice/datalink capacity loss remaining with backup communications. |
| `manualProc` | 0.55 | 0.35–0.75 | Share of radar/ADS-B/flight-data/network loss remaining with manual procedures. |
| `rwycfgWx` | 0.7 | 0.5–0.9 | Share of weather loss remaining after a runway configuration change. |
| `rwycfgRwy` | 0.85 | 0.7–1 | Share of runway-closure loss remaining after a runway configuration change. |
| `spacingCap` | 0.92 | 0.88–0.96 | Focus-airport capacity with increased spacing. |
| `gdpRate` | 0.97 | 0.9–1 | Ground delay program slot rate as a share of the reduced arrival rate. |
| `gdpMaxHold` | 180 | 90–180 | Longest ground delay a program assigns to one flight, minutes. |

## Not tested

These are fixed at their model values in every sample, so the study says nothing about them:

- Individual facility impact factors (IMPACT table) - only scaled together through lossScale
- Weather capacity loss by weather type (WX_LOSS) - only scaled together through lossScale; runway-closure loss shares are scaled together (rwyLossScale), never one runway at a time
- Traffic volume (720 aircraft), the focus airport's share of traffic (15%) and the airport list and weights
- Turnaround times, flight leg times and schedule shape
- The structure of the ground delay program (slot rules, when it starts and ends) - only its rate and maximum hold are varied
- Risk index weights and the 'safer' threshold
- Response start time options (0/10/30 min) and the pairs the advisor tries
- Correlation between assumptions: each range is sampled independently
- Airport profile structure: FAA runway layouts, the modeled flows and which runways they use, diversion alternates and metro groupings are fixed in every sample
- Other network airports' rates individually - only scaled together through capacityScale

## Reproduce

```bash
npm run sensitivity -- --samples 24 --seeds 4 --focus LGA
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
