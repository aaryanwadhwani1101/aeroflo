# AeroFlo assumption sensitivity: DTW

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: DTW (Detroit Metro), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "DTW only" measures are at the focus airport; "all airports" measures are network-wide, including DTW.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 67% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 71% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 46% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 4% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 79% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | No response | 25% | 46% | 100% | +189% / 0% / −51% | +553% |
| Runway closure | No response | 75% | 4% | 88% | +38% / 0% / 0% | +32% |
| Tower communications loss | Activate backup communications | 79% | 67% | 75% | +3% / −37% / −74% | −43% |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 8% | 92% | 88% | −15% / −51% / −81% | −42% |
| Data-feed outage | Manual coordination procedures | 88% | 71% | 75% | +21% / −29% / −82% | −19% |
| Power failure cascade | Ground stop (focus-airport-bound) | 4% | 46% | 29% | +6% / −2% / −19% | −12% |
| Surface incident / taxiway blockage | No response | 100% | 0% | 100% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | 0% to 0% (4) | +189% / −51% | 24 of 27 (otherwise Runway configuration change) |
| Runway closure | 0% to 0% (4) | +38% / 0% | 27 of 27 |
| Tower communications loss | +50% to −59% (4) | +3% / −74% | 27 of 27 |
| Regional / total comms collapse | −43% to −55% (4) | −15% / −81% | 18 of 27 (otherwise Activate backup communications) |
| Data-feed outage | +51% to −61% (4) | +21% / −82% | 27 of 27 |
| Power failure cascade | +56% to −4% (4) | +6% / −19% | 11 of 27 (otherwise Activate backup communications, Activate backup communications + Manual coordination procedures, Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (18), No response (6).
- **Assumptions that matter most:** `lossScale` (ρ = 0.546). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 75% of samples; most associated with `warmupMin` (ρ = -0.417), `spacingCap` (ρ = -0.389), `backupComms` (ρ = 0.292). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | 0.0 | -5.6 / -1.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | 0.0 | -17.0 / -4.0 / 0.0 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | 0.0 | -44.2 / -8.2 / 0.0 | 0% |
| Avg airborne holding, min (DTW only; lower) | 0.0 | -4.9 / -0.5 / 0.0 | 0% |
| 95th-percentile airborne holding, min (DTW only; lower) | 0.0 | -14.5 / -2.7 / 0.0 | 4% |
| Operations per hour, ops/hr (DTW only; higher) | 0.0 | -0.4 / 0.5 / 6.7 | 13% |
| Flights operated, flights (DTW only; higher) | 0.0 | -13.2 / 0.0 / 12.5 | 29% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (DTW only; lower) | 0.0 | -7.6 / -1.6 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.0 / -0.3 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -64.2 / -11.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (18), Runway configuration change (6).
- **Assumptions that matter most:** `gdpRate` (ρ = 0.466). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 25% of samples; most associated with `lossScale` (ρ = 0.57), `spacingCap` (ρ = -0.556), `capacityScale` (ρ = -0.278). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | 0.0 | -1.1 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | 0.0 | -4.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | 0.0 | -5.5 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (DTW only; lower) | 0.0 | -0.8 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (DTW only; lower) | 0.0 | -2.2 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (DTW only; higher) | 0.0 | 0.0 / 0.0 / 1.1 | 4% |
| Flights operated, flights (DTW only; higher) | 0.0 | 0.0 / 0.0 / 4.5 | 4% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (DTW only; lower) | 0.0 | -2.2 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -7.2 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (19), No response (4), Divert long holds (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.757), `rwyLossScale` (ρ = 0.438), `spacingCap` (ρ = -0.429). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 21% of samples; most associated with `backupComms` (ρ = 0.422), `lossScale` (ρ = -0.378), `spacingCap` (ρ = 0.319). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | -6.1 | -10.6 / -4.8 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | -21.0 | -31.1 / -16.2 / 0.0 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | -56.7 | -74.0 / -41.2 / 0.0 | 0% |
| Avg airborne holding, min (DTW only; lower) | -4.9 | -8.1 / -2.6 / 0.0 | 0% |
| 95th-percentile airborne holding, min (DTW only; lower) | -21.2 | -28.2 / -13.0 / 0.0 | 0% |
| Operations per hour, ops/hr (DTW only; higher) | 12.4 | 0.0 / 10.0 / 18.6 | 0% |
| Flights operated, flights (DTW only; higher) | -20.0 | -12.5 / 4.8 / 21.3 | 33% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (DTW only; lower) | -19.0 | -34.6 / -20.5 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.9 | -1.4 / -0.8 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -92.5 | -114.7 / -58.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -1.0 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (21), Activate backup communications + Divert long holds (2), No response (1).
- **Assumptions that matter most:** `backupComms` (ρ = -0.702), `focusCapScale` (ρ = 0.422). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 92% of samples; most associated with `manualProc` (ρ = 0.479), `rwycfgRwy` (ρ = 0.392), `rwyLossScale` (ρ = 0.348). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | -14.8 | -23.9 / -12.2 / -2.5 | 4% |
| 95th-percentile departure delay, min (DTW only; lower) | -37.8 | -59.8 / -33.6 / -20.1 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | -40.2 | -83.2 / -17.5 / 12.8 | 29% |
| Avg airborne holding, min (DTW only; lower) | -10.5 | -15.9 / -7.2 / 0.0 | 8% |
| 95th-percentile airborne holding, min (DTW only; lower) | -33.7 | -40.7 / -22.7 / -1.2 | 4% |
| Operations per hour, ops/hr (DTW only; higher) | 21.3 | 11.0 / 21.8 / 30.1 | 0% |
| Flights operated, flights (DTW only; higher) | 6.3 | 0.0 / 25.8 / 46.0 | 8% |
| Arrivals diverted away, flights (DTW only; lower) | -5.7 | -27.2 / -13.0 / 0.0 | 4% |
| Peak risk index, 0–100 (DTW only; lower) | -19.2 | -38.4 / -21.5 / -15.8 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.2 | -2.4 / -0.4 / 0.4 | 33% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -56.5 | -125.2 / -21.5 / 31.8 | 29% |
| Diversions, all airports, flights (all airports; lower) | -5.7 | -27.2 / -13.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -4.5 | -5.7 / -2.7 / 0.0 | 8% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (21), No response (3).
- **Assumptions that matter most:** `lossScale` (ρ = 0.798), `manualProc` (ρ = -0.548). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 13% of samples; most associated with `gdpMaxHold` (ρ = 0.446), `lossScale` (ρ = -0.337), `gdpRate` (ρ = 0.319). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | -6.5 | -13.0 / -6.2 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | -19.0 | -32.6 / -16.3 / 0.0 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | -46.5 | -63.2 / -37.2 / 0.0 | 0% |
| Avg airborne holding, min (DTW only; lower) | -4.5 | -8.0 / -2.9 / 0.0 | 0% |
| 95th-percentile airborne holding, min (DTW only; lower) | -20.5 | -26.7 / -12.0 / 0.0 | 0% |
| Operations per hour, ops/hr (DTW only; higher) | 9.5 | 0.0 / 7.4 / 16.0 | 0% |
| Flights operated, flights (DTW only; higher) | -14.7 | -14.0 / 3.8 / 22.3 | 33% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (DTW only; lower) | -8.8 | -17.1 / -8.8 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.1 | -1.8 / -0.9 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -84.7 | -104.0 / -62.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.5 | -1.2 / -0.2 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Manual coordination procedures (12), Divert long holds + Manual coordination procedures (3), Activate backup communications + Manual coordination procedures (2), No response (2), Activate backup communications (2), Ground stop (focus-airport-bound) (1), Divert long holds + Ground stop (focus-airport-bound) (1), Divert long holds (1).
- **Assumptions that matter most:** `warmupMin` (ρ = 0.544). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 96% of samples; most associated with `warmupMin` (ρ = 0.316), `holdLimit` (ρ = -0.286), `rwyLossScale` (ρ = -0.256). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | 1.0 | -8.1 / -1.5 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | 0.3 | -6.5 / -3.7 / 0.0 | 4% |
| Departures 15+ min late, flights (DTW only; lower) | -5.5 | -29.2 / -4.2 / 3.3 | 25% |
| Avg airborne holding, min (DTW only; lower) | -1.4 | -8.7 / -1.2 / 0.2 | 13% |
| 95th-percentile airborne holding, min (DTW only; lower) | 0.0 | -22.7 / -2.7 / 0.0 | 4% |
| Operations per hour, ops/hr (DTW only; higher) | 0.0 | 0.0 / 2.2 / 4.2 | 4% |
| Flights operated, flights (DTW only; higher) | -29.0 | -8.5 / 0.0 / 10.3 | 46% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | -2.7 / 0.0 / 12.3 | 21% |
| Peak risk index, 0–100 (DTW only; lower) | -0.2 | -10.4 / -5.7 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.7 | -0.2 / 0.0 / 0.1 | 13% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -2.5 | -46.0 / -6.0 / 6.0 | 33% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -2.7 / 0.0 / 12.3 | 21% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.3 | -2.2 / -0.2 / 0.5 | 29% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (24).
- **Assumptions that matter most:** none clearly. The largest is `capacityScale` (ρ = 0). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** never in these samples.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (DTW only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (DTW only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Arrivals diverted away, flights (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (DTW only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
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
npm run sensitivity -- --samples 24 --seeds 4 --focus DTW
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
