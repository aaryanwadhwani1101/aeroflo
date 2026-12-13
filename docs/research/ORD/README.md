# AeroFlo assumption sensitivity: ORD

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: ORD (Chicago O'Hare), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "ORD only" measures are at the focus airport; "all airports" measures are network-wide, including ORD.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 50% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 50% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 29% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 0% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 25% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | No response | 75% | 8% | 100% | +21% / 0% / 0% | +4323% |
| Runway closure | No response | 96% | 0% | 92% | 0% / 0% / 0% | +17% |
| Tower communications loss | No response | 25% | 50% | 63% | +212% / −51% / −79% | −27% |
| Regional / total comms collapse | Activate backup communications | 100% | 100% | 88% | −38% / −71% / −95% | −66% |
| Data-feed outage | No response | 29% | 50% | 71% | +66% / −14% / −65% | −28% |
| Power failure cascade | Manual coordination procedures | 42% | 29% | 46% | +24% / 0% / −10% | −6% |
| Surface incident / taxiway blockage | No response | 100% | 0% | 100% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | 0% to 0% (4) | +21% / 0% | 27 of 27 |
| Runway closure | 0% to 0% (4) | 0% / 0% | 27 of 27 |
| Tower communications loss | 0% to 0% (4) | +212% / −79% | 18 of 27 (otherwise Activate backup communications) |
| Regional / total comms collapse | −73% to −84% (4) | −38% / −95% | 27 of 27 |
| Data-feed outage | 0% to 0% (4) | +66% / −65% | 27 of 27 |
| Power failure cascade | +1% to −22% (4) | +24% / −10% | 24 of 27 (otherwise Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** No response (18), Runway configuration change (6).
- **Assumptions that matter most:** `metroScale` (ρ = -0.482), `warmupMin` (ρ = -0.42). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 25% of samples; most associated with `lossScale` (ρ = 0.431), `focusCapScale` (ρ = -0.375), `rwyLossScale` (ρ = 0.264). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | 0.0 | -1.3 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | 0.0 | -6.5 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | 0.0 | -2.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (ORD only; lower) | 0.0 | -1.8 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | 0.0 | -7.5 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 0.0 | 0.0 / 0.0 / 0.4 | 8% |
| Flights operated, flights (ORD only; higher) | 0.0 | 0.0 / 0.0 / 3.8 | 8% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | 0.0 | -10.1 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.4 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -2.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (23), Increase spacing (1).
- **Assumptions that matter most:** none clearly. The largest is `divertHold` (ρ = -0.347). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 4% of samples; most associated with `divertHold` (ρ = 0.347), `warmupMin` (ρ = 0.316), `rwycfgWx` (ρ = -0.316). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Operations per hour, ops/hr (ORD only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Flights operated, flights (ORD only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (18), No response (6).
- **Assumptions that matter most:** `lossScale` (ρ = 0.666), `rwyLossScale` (ρ = 0.56), `backupComms` (ρ = -0.5), `gdpMaxHold` (ρ = -0.457). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 75% of samples; most associated with `lossScale` (ρ = 0.417), `focusCapScale` (ρ = -0.278), `metroScale` (ρ = -0.236). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | 0.0 | -10.3 / -1.9 / 0.0 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | 0.0 | -32.3 / -9.9 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | 0.0 | -55.7 / -15.2 / 0.0 | 0% |
| Avg airborne holding, min (ORD only; lower) | 0.0 | -5.4 / -0.4 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | 0.0 | -28.2 / -3.0 / 0.0 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 0.0 | 0.0 / 1.5 / 19.5 | 0% |
| Flights operated, flights (ORD only; higher) | 0.0 | -12.2 / 4.3 / 14.5 | 25% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | 0.0 | -44.8 / -19.6 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -2.0 / -0.6 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -104.5 / -20.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (24).
- **Assumptions that matter most:** `backupComms` (ρ = -0.822), `focusCapScale` (ρ = 0.457). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** never in these samples.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | -16.8 | -20.6 / -12.5 / -5.8 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | -49.1 | -59.5 / -43.2 / -26.9 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | -40.7 | -85.2 / -39.5 / 4.5 | 13% |
| Avg airborne holding, min (ORD only; lower) | -9.1 | -12.3 / -7.4 / -2.9 | 8% |
| 95th-percentile airborne holding, min (ORD only; lower) | -37.7 | -46.7 / -33.0 / -13.7 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 29.8 | 13.7 / 24.5 / 35.5 | 0% |
| Flights operated, flights (ORD only; higher) | 17.0 | 1.8 / 26.0 / 44.3 | 8% |
| Arrivals diverted away, flights (ORD only; lower) | -13.5 | -27.0 / -13.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | -34.1 | -46.5 / -28.7 / -19.7 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.4 | -3.4 / -1.8 / 0.4 | 17% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -64.2 | -143.0 / -76.0 / 13.0 | 17% |
| Diversions, all airports, flights (all airports; lower) | -13.5 | -27.0 / -13.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -6.0 | -5.5 / -3.2 / -0.2 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (17), No response (7).
- **Assumptions that matter most:** `lossScale` (ρ = 0.717), `spacingCap` (ρ = -0.413). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 71% of samples; most associated with `focusCapScale` (ρ = -0.483), `backupComms` (ρ = -0.338), `manualProc` (ρ = -0.324). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | 0.0 | -6.1 / -2.6 / 0.0 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | 0.0 | -26.1 / -13.7 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | 0.0 | -54.0 / -22.2 / 0.0 | 0% |
| Avg airborne holding, min (ORD only; lower) | 0.0 | -3.7 / -0.2 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | 0.0 | -18.7 / -1.5 / 0.0 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 0.0 | 0.0 / 1.9 / 9.9 | 8% |
| Flights operated, flights (ORD only; higher) | 0.0 | -7.2 / 0.0 / 12.3 | 38% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | 0.0 | -22.6 / -5.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.9 / -0.7 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -78.0 / -30.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Manual coordination procedures (10), No response (8), Activate backup communications + Manual coordination procedures (4), Activate backup communications (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.472), `divertHold` (ρ = 0.428), `capacityScale` (ρ = -0.424). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 58% of samples; most associated with `lossScale` (ρ = -0.391), `rwyLossScale` (ρ = -0.378), `holdLimit` (ρ = -0.348). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | -2.1 | -3.4 / -0.7 / 0.0 | 4% |
| 95th-percentile departure delay, min (ORD only; lower) | -5.3 | -8.0 / -2.8 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | -8.5 | -11.5 / -1.2 / 0.0 | 4% |
| Avg airborne holding, min (ORD only; lower) | -1.6 | -2.1 / -0.8 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | -7.7 | -8.2 / -2.7 / 0.0 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 3.2 | 0.0 / 2.2 / 5.0 | 0% |
| Flights operated, flights (ORD only; higher) | -0.2 | -13.2 / 0.0 / 7.3 | 33% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | -6.3 | -16.5 / -6.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.2 | -0.3 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -16.0 | -23.7 / -2.7 / 1.8 | 13% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.5 / 0.0 / 0.5 | 13% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (24).
- **Assumptions that matter most:** none clearly. The largest is `capacityScale` (ρ = 0). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** never in these samples.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (ORD only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (ORD only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Arrivals diverted away, flights (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (ORD only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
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
npm run sensitivity -- --samples 24 --seeds 4 --focus ORD
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
