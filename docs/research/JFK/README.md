# AeroFlo assumption sensitivity: JFK

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: JFK (John F. Kennedy Intl), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "JFK only" measures are at the focus airport; "all airports" measures are network-wide, including JFK.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 79% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 88% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 79% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 29% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 67% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 50% | 67% | 100% | 0% / −28% / −54% | +78% |
| Runway closure | Runway configuration change | 17% | 29% | 71% | 0% / 0% / −22% | −3% |
| Tower communications loss | Activate backup communications | 67% | 79% | 67% | 0% / −46% / −69% | −46% |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 29% | 96% | 75% | −6% / −42% / −71% | −22% |
| Data-feed outage | Manual coordination procedures | 67% | 88% | 58% | 0% / −44% / −63% | −37% |
| Power failure cascade | Divert long holds + Manual coordination procedures | 8% | 79% | 58% | +2% / −16% / −37% | −6% |
| Surface incident / taxiway blockage | No response | 83% | 13% | 96% | 0% / 0% / −11% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | −21% to −38% (4) | 0% / −54% | 27 of 27 |
| Runway closure | +62% to −27% (4) | 0% / −22% | 27 of 27 |
| Tower communications loss | −37% to −77% (4) | 0% / −69% | 27 of 27 |
| Regional / total comms collapse | −37% to −49% (4) | −6% / −71% | 27 of 27 |
| Data-feed outage | −9% to −52% (4) | 0% / −63% | 27 of 27 |
| Power failure cascade | +13% to −40% (4) | +2% / −37% | 26 of 27 (otherwise Manual coordination procedures) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / −11% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (12), No response (6), Divert long holds + Runway configuration change (3), Divert long holds (3).
- **Assumptions that matter most:** `lossScale` (ρ = 0.53). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 50% of samples; most associated with `holdLimit` (ρ = -0.446), `rwycfgWx` (ρ = 0.397), `divertHold` (ρ = -0.35). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -4.8 | -17.5 / -5.3 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -8.5 | -21.8 / -6.6 / 0.0 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -32.0 | -86.2 / -21.0 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -4.0 | -17.2 / -4.3 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -7.7 | -26.5 / -11.5 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 4.8 | 0.0 / 2.9 / 7.4 | 4% |
| Flights operated, flights (JFK only; higher) | 9.8 | -9.7 / 0.0 / 21.0 | 29% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 12.0 | 25% |
| Peak risk index, 0–100 (JFK only; lower) | -1.6 | -7.9 / -1.8 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.5 | -1.2 / -0.4 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -42.7 | -109.0 / -26.5 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 12.0 | 25% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -1.5 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (15), Runway configuration change (4), Divert long holds (3), Divert long holds + Runway configuration change (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.645), `focusCapScale` (ρ = -0.436). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 83% of samples; most associated with `rwyLossScale` (ρ = -0.452), `manualProc` (ρ = 0.388), `gdpRate` (ρ = -0.339). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -2.4 | -12.7 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -4.1 | -8.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (JFK only; lower) | -19.7 | -66.2 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -2.3 | -14.4 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -3.7 | -20.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 1.6 | 0.0 / 0.0 / 4.0 | 4% |
| Flights operated, flights (JFK only; higher) | -6.2 | -18.5 / 0.0 / 8.3 | 25% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 8.5 | 17% |
| Peak risk index, 0–100 (JFK only; lower) | -0.3 | -3.1 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.2 | -0.6 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -23.2 | -80.2 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 8.5 | 17% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.7 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (16), No response (5), Activate backup communications + Divert long holds (3).
- **Assumptions that matter most:** `backupComms` (ρ = -0.493). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `metroScale` (ρ = 0.396), `rwycfgRwy` (ρ = -0.281), `lossScale` (ρ = -0.166). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -11.4 | -20.4 / -8.3 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -21.2 | -30.9 / -14.6 / 0.0 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -98.5 | -87.7 / -44.2 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -8.6 | -19.0 / -6.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -18.7 | -31.2 / -13.5 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 10.9 | 0.0 / 8.8 / 17.9 | 0% |
| Flights operated, flights (JFK only; higher) | 3.3 | -8.2 / 4.0 / 20.8 | 25% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | -4.2 / 0.0 / 1.0 | 13% |
| Peak risk index, 0–100 (JFK only; lower) | -32.7 | -35.2 / -17.4 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.4 | -1.6 / -0.7 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -136.7 | -136.7 / -67.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -4.2 / 0.0 / 1.0 | 13% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -1.7 / -0.2 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (12), Activate backup communications + Divert long holds (7), Divert long holds (4), No response (1).
- **Assumptions that matter most:** `backupComms` (ρ = -0.573), `lossScale` (ρ = -0.445), `holdLimit` (ρ = 0.419). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 71% of samples; most associated with `rwycfgRwy` (ρ = -0.483), `focusCapScale` (ρ = 0.457), `divertHold` (ρ = -0.425). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -23.1 | -29.0 / -18.8 / -5.1 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -40.4 | -58.2 / -36.7 / 0.1 | 13% |
| Departures 15+ min late, flights (JFK only; lower) | -53.0 | -84.0 / -29.7 / 6.5 | 21% |
| Avg airborne holding, min (JFK only; lower) | -18.2 | -25.8 / -15.2 / -0.1 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -34.7 | -38.0 / -26.7 / 0.0 | 8% |
| Operations per hour, ops/hr (JFK only; higher) | 16.0 | 0.0 / 15.8 / 27.3 | 0% |
| Flights operated, flights (JFK only; higher) | 2.0 | -12.0 / 21.3 / 41.5 | 33% |
| Arrivals diverted away, flights (JFK only; lower) | 5.5 | -17.0 / -6.5 / 14.3 | 33% |
| Peak risk index, 0–100 (JFK only; lower) | -21.4 | -29.4 / -18.8 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.5 | -2.1 / -0.8 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -119.5 | -139.2 / -68.0 / -10.7 | 0% |
| Diversions, all airports, flights (all airports; lower) | 2.3 | -20.5 / -7.7 / 14.3 | 33% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -8.0 | -7.7 / -4.0 / -1.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (16), Divert long holds + Manual coordination procedures (4), No response (3), Divert long holds (1).
- **Assumptions that matter most:** `manualProc` (ρ = -0.619). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `divertHold` (ρ = -0.467), `warmupMin` (ρ = -0.441), `gdpRate` (ρ = -0.358). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -14.0 | -21.0 / -10.6 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -23.5 | -32.3 / -16.3 / 0.0 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -94.5 | -98.7 / -42.2 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -9.8 | -19.3 / -7.9 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -18.5 | -26.7 / -13.0 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 10.0 | 0.0 / 8.0 / 15.5 | 0% |
| Flights operated, flights (JFK only; higher) | -18.5 | -2.2 / 1.5 / 15.8 | 21% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | -4.7 / 0.0 / 8.5 | 17% |
| Peak risk index, 0–100 (JFK only; lower) | -6.7 | -11.0 / -5.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.5 | -1.8 / -0.8 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -141.2 | -148.0 / -56.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -4.7 / 0.0 / 8.5 | 17% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.2 | -2.5 / -0.7 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Divert long holds (12), Manual coordination procedures (3), Activate backup communications + Divert long holds (2), No response (2), Divert long holds + Manual coordination procedures (2), Divert long holds + Ground stop (focus-airport-bound) (1), Ground stop (focus-airport-bound) (1), Ground stop (focus-airport-bound) + Manual coordination procedures (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.614), `capacityScale` (ρ = -0.475). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 92% of samples; most associated with `manualProc` (ρ = -0.348), `lossScale` (ρ = 0.283), `rwyLossScale` (ρ = 0.218). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -17.6 | -22.3 / -13.4 / 0.0 | 8% |
| 95th-percentile departure delay, min (JFK only; lower) | -5.4 | -7.4 / -0.9 / 0.2 | 17% |
| Departures 15+ min late, flights (JFK only; lower) | -77.0 | -83.7 / -51.5 / 0.0 | 8% |
| Avg airborne holding, min (JFK only; lower) | -20.0 | -25.8 / -15.2 / 0.0 | 8% |
| 95th-percentile airborne holding, min (JFK only; lower) | -35.0 | -36.2 / -24.2 / -0.5 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 1.9 | 0.0 / 0.0 / 2.9 | 0% |
| Flights operated, flights (JFK only; higher) | -34.5 | -29.5 / -10.7 / 5.3 | 75% |
| Arrivals diverted away, flights (JFK only; lower) | 22.0 | -0.7 / 13.0 / 25.5 | 71% |
| Peak risk index, 0–100 (JFK only; lower) | -6.0 | -7.6 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.1 | -0.2 / -0.1 / 0.6 | 13% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -93.0 | -98.5 / -57.2 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | 22.0 | -0.7 / 13.0 / 25.5 | 71% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -2.0 | -2.2 / -1.0 / 0.5 | 13% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (20), Divert long holds (2), Divert long holds + Ground stop (focus-airport-bound) (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** none clearly. The largest is `focusCapScale` (ρ = -0.376). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 17% of samples; most associated with `focusCapScale` (ρ = -0.598), `holdLimit` (ρ = -0.444), `capacityScale` (ρ = -0.404). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | 0.0 | -4.3 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (JFK only; lower) | 0.0 | -4.1 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (JFK only; lower) | 0.0 | -16.5 / 0.0 / 0.0 | 4% |
| Avg airborne holding, min (JFK only; lower) | 0.0 | -4.0 / 0.0 / 0.0 | 4% |
| 95th-percentile airborne holding, min (JFK only; lower) | 0.0 | -7.2 / 0.0 / 0.0 | 4% |
| Operations per hour, ops/hr (JFK only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Flights operated, flights (JFK only; higher) | 0.0 | -5.0 / 0.0 / 0.0 | 13% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 7.0 | 13% |
| Peak risk index, 0–100 (JFK only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -25.5 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 7.0 | 13% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |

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
npm run sensitivity -- --samples 24 --seeds 4 --focus JFK
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
