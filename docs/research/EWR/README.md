# AeroFlo assumption sensitivity: EWR

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: EWR (Newark Liberty), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "EWR only" measures are at the focus airport; "all airports" measures are network-wide, including EWR.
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
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 67% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 71% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 21% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 71% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 67% | 54% | 100% | +18% / −7% / −51% | +183% |
| Runway closure | No response | 71% | 21% | 79% | 0% / 0% / −20% | +1% |
| Tower communications loss | Activate backup communications | 71% | 67% | 58% | +34% / −38% / −63% | −43% |
| Regional / total comms collapse | Activate backup communications | 63% | 96% | 88% | −20% / −40% / −78% | −25% |
| Data-feed outage | No response | 29% | 67% | 63% | 0% / −30% / −58% | −32% |
| Power failure cascade | Divert long holds + Manual coordination procedures | 17% | 71% | 67% | +2% / −15% / −37% | −8% |
| Surface incident / taxiway blockage | No response | 92% | 8% | 100% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | +49% to −30% (4) | +18% / −51% | 27 of 27 |
| Runway closure | 0% to 0% (4) | 0% / −20% | 27 of 27 |
| Tower communications loss | −56% to −64% (4) | +34% / −63% | 27 of 27 |
| Regional / total comms collapse | −21% to −37% (4) | −20% / −78% | 27 of 27 |
| Data-feed outage | 0% to 0% (4) | 0% / −58% | 24 of 27 (otherwise Manual coordination procedures) |
| Power failure cascade | +7% to −43% (4) | +2% / −37% | 20 of 27 (otherwise Manual coordination procedures + Activate backup communications, Activate backup communications + Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (16), No response (6), Ground stop (focus-airport-bound) (1), Divert long holds (1).
- **Assumptions that matter most:** none clearly. The largest is `rwycfgWx` (ρ = -0.397). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `lossScale` (ρ = -0.485), `manualProc` (ρ = 0.383), `focusCapScale` (ρ = 0.319). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -3.7 | -10.9 / -3.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (EWR only; lower) | -8.7 | -18.7 / -8.7 / 0.0 | 4% |
| Departures 15+ min late, flights (EWR only; lower) | -31.2 | -55.2 / -13.0 / 0.0 | 8% |
| Avg airborne holding, min (EWR only; lower) | -2.9 | -8.5 / -1.8 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -9.0 | -17.7 / -4.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 3.8 | 0.0 / 2.8 / 6.5 | 4% |
| Flights operated, flights (EWR only; higher) | 10.8 | -5.2 / 0.0 / 13.0 | 33% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -6.7 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | -3.9 | -6.9 / -2.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.5 | -1.0 / -0.4 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -40.7 | -70.5 / -14.2 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -6.7 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.0 / 0.0 / 0.0 | 8% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (17), Runway configuration change (5), Divert long holds + Runway configuration change (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.482), `rwycfgRwy` (ρ = -0.437). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 29% of samples; most associated with `warmupMin` (ρ = 0.378), `backupComms` (ρ = 0.298), `gdpRate` (ρ = 0.298). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | 0.0 | -5.8 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (EWR only; lower) | 0.0 | -8.4 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (EWR only; lower) | 0.0 | -22.0 / 0.0 / 0.0 | 8% |
| Avg airborne holding, min (EWR only; lower) | 0.0 | -5.3 / 0.0 / 0.0 | 4% |
| 95th-percentile airborne holding, min (EWR only; lower) | 0.0 | -8.5 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 0.0 | 0.0 / 0.0 / 3.8 | 4% |
| Flights operated, flights (EWR only; higher) | 0.0 | 0.0 / 0.0 / 10.3 | 4% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | 0.0 | -1.6 / 0.0 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.4 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -33.5 / 0.0 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -0.2 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.5 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (17), No response (5), Activate backup communications + Ground stop (focus-airport-bound) (1), Divert long holds (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.567). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 29% of samples; most associated with `lossScale` (ρ = -0.417), `backupComms` (ρ = 0.404), `rwyLossScale` (ρ = -0.364). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -5.4 | -13.9 / -6.3 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -14.4 | -25.8 / -16.8 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | -48.5 | -75.0 / -34.7 / 0.0 | 4% |
| Avg airborne holding, min (EWR only; lower) | -5.0 | -11.7 / -4.5 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -14.2 | -25.0 / -12.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 8.8 | 0.0 / 9.9 / 15.6 | 0% |
| Flights operated, flights (EWR only; higher) | 8.5 | -10.2 / 0.0 / 15.3 | 42% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -8.2 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | -15.9 | -25.1 / -15.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.7 | -1.1 / -0.4 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -67.7 | -108.7 / -52.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -8.2 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.5 / -0.2 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (15), Activate backup communications + Divert long holds (7), No response (1), Divert long holds (1).
- **Assumptions that matter most:** `backupComms` (ρ = -0.605). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 38% of samples; most associated with `focusCapScale` (ρ = -0.553), `capacityScale` (ρ = -0.417), `gdpRate` (ρ = 0.28). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -9.4 | -25.5 / -15.1 / -5.3 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -43.0 | -55.3 / -32.0 / -14.7 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | 12.8 | -71.7 / -17.7 / 6.8 | 29% |
| Avg airborne holding, min (EWR only; lower) | -3.6 | -20.8 / -11.4 / -0.8 | 4% |
| 95th-percentile airborne holding, min (EWR only; lower) | -9.2 | -40.7 / -20.2 / -3.5 | 4% |
| Operations per hour, ops/hr (EWR only; higher) | 17.6 | 6.0 / 15.2 / 27.2 | 0% |
| Flights operated, flights (EWR only; higher) | 35.3 | 0.0 / 24.0 / 44.5 | 8% |
| Arrivals diverted away, flights (EWR only; lower) | -17.5 | -19.5 / -8.7 / 11.0 | 21% |
| Peak risk index, 0–100 (EWR only; lower) | -22.0 | -29.2 / -17.9 / -11.9 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.9 | -2.4 / -1.1 / -0.1 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -57.0 | -131.7 / -49.5 / -22.2 | 4% |
| Diversions, all airports, flights (all airports; lower) | -19.7 | -25.0 / -11.5 / 2.3 | 17% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -6.0 | -7.0 / -5.2 / -2.5 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (16), No response (7), Divert long holds (1).
- **Assumptions that matter most:** none clearly. The largest is `lossScale` (ρ = 0.296). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 71% of samples; most associated with `capacityScale` (ρ = -0.417), `focusCapScale` (ρ = -0.298), `gdpRate` (ρ = 0.205). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | 0.0 | -17.6 / -6.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | 0.0 | -25.3 / -12.9 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | 0.0 | -75.5 / -20.7 / 0.0 | 4% |
| Avg airborne holding, min (EWR only; lower) | 0.0 | -15.2 / -3.4 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | 0.0 | -23.7 / -8.7 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 0.0 | 0.0 / 6.7 / 15.3 | 0% |
| Flights operated, flights (EWR only; higher) | 0.0 | -6.0 / 3.3 / 14.3 | 21% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -6.7 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | 0.0 | -11.4 / -4.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.4 / -0.5 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -103.2 / -24.5 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -6.7 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -2.5 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Divert long holds (6), Divert long holds + Manual coordination procedures (4), Manual coordination procedures (4), Activate backup communications + Manual coordination procedures (4), No response (3), Activate backup communications (1), Activate backup communications + Divert long holds (1), Divert long holds + Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.557). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 83% of samples; most associated with `capacityScale` (ρ = 0.436), `focusCapScale` (ρ = 0.339), `manualProc` (ρ = 0.275). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -15.4 | -20.4 / -5.4 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -5.7 | -8.9 / -4.1 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | -85.2 | -77.0 / -12.2 / 0.0 | 8% |
| Avg airborne holding, min (EWR only; lower) | -17.4 | -25.3 / -4.6 / 0.0 | 4% |
| 95th-percentile airborne holding, min (EWR only; lower) | -34.0 | -33.0 / -10.2 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 2.2 | 0.0 / 1.5 / 3.7 | 0% |
| Flights operated, flights (EWR only; higher) | -30.5 | -20.0 / -1.5 / 16.3 | 54% |
| Arrivals diverted away, flights (EWR only; lower) | 18.8 | -4.2 / 8.5 / 18.8 | 50% |
| Peak risk index, 0–100 (EWR only; lower) | -5.5 | -14.6 / -5.4 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.1 | -0.2 / -0.1 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -105.2 | -88.0 / -12.5 / 0.8 | 17% |
| Diversions, all airports, flights (all airports; lower) | 18.8 | -4.2 / 8.5 / 18.8 | 50% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.2 | -1.7 / -0.5 / 0.3 | 17% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (22), Ground stop (focus-airport-bound) (1), Divert long holds (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.438), `metroScale` (ρ = 0.417). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 8% of samples; most associated with `focusCapScale` (ρ = -0.436), `metroScale` (ρ = 0.414), `capacityScale` (ρ = -0.37). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Avg airborne holding, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (EWR only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |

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
npm run sensitivity -- --samples 24 --seeds 4 --focus EWR
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
