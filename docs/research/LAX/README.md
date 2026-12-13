# AeroFlo assumption sensitivity: LAX

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: LAX (Los Angeles Intl), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "LAX only" measures are at the focus airport; "all airports" measures are network-wide, including LAX.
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
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 54% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 42% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 13% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 42% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 54% | 38% | 100% | +73% / 0% / −45% | +1047% |
| Runway closure | No response | 58% | 13% | 96% | +138% / 0% / −4% | +99% |
| Tower communications loss | No response | 42% | 50% | 71% | 0% / −5% / −77% | −42% |
| Regional / total comms collapse | Activate backup communications | 92% | 100% | 88% | −21% / −59% / −93% | −59% |
| Data-feed outage | Manual coordination procedures | 71% | 54% | 67% | +55% / −15% / −74% | −50% |
| Power failure cascade | Divert long holds + Manual coordination procedures | 13% | 42% | 21% | +17% / 0% / −18% | −14% |
| Surface incident / taxiway blockage | No response | 100% | 0% | 100% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | +95% to −64% (4) | +73% / −45% | 27 of 27 |
| Runway closure | 0% to 0% (4) | +138% / −4% | 27 of 27 |
| Tower communications loss | 0% to 0% (4) | 0% / −77% | 15 of 27 (otherwise Activate backup communications) |
| Regional / total comms collapse | −47% to −78% (4) | −21% / −93% | 24 of 27 (otherwise Activate backup communications + Divert long holds) |
| Data-feed outage | −30% to −85% (4) | +55% / −74% | 27 of 27 |
| Power failure cascade | +41% to +6% (4) | +17% / −18% | 11 of 27 (otherwise Manual coordination procedures + Ground stop (focus-airport-bound), Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (13), No response (11).
- **Assumptions that matter most:** `lossScale` (ρ = 0.673), `spacingCap` (ρ = -0.428). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 46% of samples; most associated with `lossScale` (ρ = -0.453), `metroScale` (ρ = -0.356), `warmupMin` (ρ = -0.338). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | -1.1 | -2.7 / -0.2 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | -5.5 | -11.1 / -1.1 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | -3.2 | -22.5 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (LAX only; lower) | -1.5 | -3.5 / -0.1 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | -5.7 | -13.2 / -0.2 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 0.7 | 0.0 / 0.0 / 3.5 | 8% |
| Flights operated, flights (LAX only; higher) | 0.3 | -4.7 / 0.0 / 5.3 | 21% |
| Arrivals diverted away, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | -6.1 | -9.5 / -0.5 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.3 | -0.6 / -0.1 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -3.5 | -28.5 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (14), Runway configuration change (9), Increase spacing (1).
- **Assumptions that matter most:** none clearly. The largest is `metroScale` (ρ = -0.297). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 42% of samples; most associated with `rwycfgRwy` (ρ = -0.562), `lossScale` (ρ = 0.537), `gdpRate` (ρ = -0.452). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | 0.0 | -0.6 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | 0.0 | -3.6 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | 0.0 | -0.5 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (LAX only; lower) | 0.0 | -0.7 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | 0.0 | -3.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 0.0 | 0.0 / 0.0 / 1.2 | 0% |
| Flights operated, flights (LAX only; higher) | 0.0 | 0.0 / 0.0 / 5.0 | 8% |
| Arrivals diverted away, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | 0.0 | -2.9 / 0.0 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.1 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -0.5 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (14), No response (10).
- **Assumptions that matter most:** `lossScale` (ρ = 0.667). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 58% of samples; most associated with `lossScale` (ρ = 0.562), `rwycfgRwy` (ρ = -0.378), `spacingCap` (ρ = -0.33). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | 0.0 | -9.6 / -0.9 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | 0.0 | -30.4 / -3.8 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | 0.0 | -70.7 / -0.2 / 0.0 | 0% |
| Avg airborne holding, min (LAX only; lower) | 0.0 | -7.6 / -1.5 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | 0.0 | -30.0 / -6.2 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 0.0 | 0.0 / 2.6 / 20.4 | 0% |
| Flights operated, flights (LAX only; higher) | 0.0 | -6.7 / 0.0 / 11.0 | 29% |
| Arrivals diverted away, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | 0.0 | -31.2 / -7.4 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.8 / -0.2 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -91.5 / -0.2 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (22), Activate backup communications + Divert long holds (2).
- **Assumptions that matter most:** `backupComms` (ρ = -0.776), `focusCapScale` (ρ = 0.45). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 8% of samples; most associated with `focusCapScale` (ρ = -0.436), `lossScale` (ρ = 0.348), `holdLimit` (ρ = -0.262). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | -13.2 | -23.3 / -12.6 / -4.9 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | -38.8 | -57.0 / -34.8 / -22.3 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | -29.7 | -107.0 / -41.2 / 6.5 | 13% |
| Avg airborne holding, min (LAX only; lower) | -8.2 | -18.4 / -8.8 / -2.4 | 8% |
| 95th-percentile airborne holding, min (LAX only; lower) | -22.7 | -48.7 / -26.5 / -9.5 | 4% |
| Operations per hour, ops/hr (LAX only; higher) | 29.6 | 14.0 / 25.6 / 31.8 | 0% |
| Flights operated, flights (LAX only; higher) | 50.3 | -7.2 / 21.3 / 45.5 | 21% |
| Arrivals diverted away, flights (LAX only; lower) | -21.2 | -24.5 / -8.7 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | -22.3 | -34.3 / -22.0 / -15.7 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.2 | -2.2 / -1.1 / 0.2 | 17% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -37.0 | -128.2 / -48.5 / 10.8 | 13% |
| Diversions, all airports, flights (all airports; lower) | -21.2 | -24.5 / -8.7 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.7 | -2.5 / -0.7 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (17), No response (7).
- **Assumptions that matter most:** `lossScale` (ρ = 0.592), `manualProc` (ρ = -0.462), `rwycfgRwy` (ρ = -0.433). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 29% of samples; most associated with `focusCapScale` (ρ = 0.377), `gdpMaxHold` (ρ = -0.377), `lossScale` (ρ = -0.298). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | -3.7 | -8.7 / -2.5 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | -13.6 | -28.4 / -9.6 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | -24.5 | -71.2 / -10.2 / 0.0 | 0% |
| Avg airborne holding, min (LAX only; lower) | -4.0 | -6.1 / -1.8 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | -16.5 | -25.2 / -7.7 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 7.4 | 0.0 / 3.8 / 12.9 | 0% |
| Flights operated, flights (LAX only; higher) | 0.0 | -7.0 / 0.0 / 7.3 | 33% |
| Arrivals diverted away, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | -10.9 | -19.6 / -8.3 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.7 | -1.7 / -0.7 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -29.5 | -97.5 / -14.5 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Manual coordination procedures (6), No response (5), Divert long holds (4), Activate backup communications + Manual coordination procedures (4), Divert long holds + Manual coordination procedures (3), Ground stop (focus-airport-bound) + Manual coordination procedures (1), Activate backup communications (1).
- **Assumptions that matter most:** none clearly. The largest is `holdLimit` (ρ = -0.377). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 88% of samples; most associated with `capacityScale` (ρ = 0.41), `warmupMin` (ρ = -0.337), `rwycfgRwy` (ρ = -0.337). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | -8.9 | -9.6 / -2.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | -7.4 | -6.9 / -4.4 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | -48.7 | -51.7 / -6.7 / 0.0 | 4% |
| Avg airborne holding, min (LAX only; lower) | -10.2 | -10.5 / -1.4 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | -30.5 | -27.2 / -4.7 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 2.0 | -0.1 / 2.1 / 5.8 | 4% |
| Flights operated, flights (LAX only; higher) | -38.5 | -36.5 / 0.0 / 5.0 | 46% |
| Arrivals diverted away, flights (LAX only; lower) | 20.8 | -4.5 / 0.0 / 17.5 | 29% |
| Peak risk index, 0–100 (LAX only; lower) | -4.8 | -16.1 / -4.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.2 | -0.2 / -0.1 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -60.7 | -64.5 / -8.0 / 0.3 | 13% |
| Diversions, all airports, flights (all airports; lower) | 20.8 | -4.5 / 0.0 / 17.5 | 29% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -0.7 / 0.0 / 0.3 | 29% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (24).
- **Assumptions that matter most:** none clearly. The largest is `capacityScale` (ρ = 0). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** never in these samples.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (LAX only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (LAX only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Arrivals diverted away, flights (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (LAX only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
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
npm run sensitivity -- --samples 24 --seeds 4 --focus LAX
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
