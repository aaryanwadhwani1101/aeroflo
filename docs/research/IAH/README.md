# AeroFlo assumption sensitivity: IAH

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 59ccbee (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `76b99f46c0f972a4`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: IAH (Houston Intercontinental), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "IAH only" measures are at the focus airport; "all airports" measures are network-wide, including IAH.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 63% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 67% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 46% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 4% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 75% | **Not supported** |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | No response | 50% | 29% | 100% | +13% / 0% / −36% | +649% |
| Runway closure | No response | 88% | 4% | 83% | 0% / 0% / 0% | +5% |
| Tower communications loss | Activate backup communications | 75% | 63% | 54% | 0% / −13% / −65% | −34% |
| Regional / total comms collapse | Activate backup communications | 71% | 88% | 88% | 0% / −41% / −75% | −34% |
| Data-feed outage | Manual coordination procedures | 79% | 67% | 75% | +4% / −31% / −56% | −29% |
| Power failure cascade | Activate backup communications + Manual coordination procedures | 21% | 46% | 29% | 0% / −2% / −13% | −8% |
| Surface incident / taxiway blockage | No response | 96% | 0% | 96% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | 0% to 0% (4) | +13% / −36% | 27 of 27 |
| Runway closure | 0% to 0% (4) | 0% / 0% | 27 of 27 |
| Tower communications loss | −43% to −70% (4) | 0% / −65% | 27 of 27 |
| Regional / total comms collapse | −48% to −58% (4) | 0% / −75% | 27 of 27 |
| Data-feed outage | −44% to −63% (4) | +4% / −56% | 27 of 27 |
| Power failure cascade | +10% to −19% (4) | 0% / −13% | 26 of 27 (otherwise Divert long holds) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** No response (12), Runway configuration change (12).
- **Assumptions that matter most:** `divertHold` (ρ = -0.412). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 50% of samples; most associated with `warmupMin` (ρ = -0.614), `lossScale` (ρ = 0.433), `divertHold` (ρ = -0.38). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | 0.0 | -7.1 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | 0.0 | -17.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | 0.0 | -36.7 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (IAH only; lower) | 0.0 | -4.2 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | 0.0 | -12.7 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 0.0 | 0.0 / 0.0 / 6.3 | 4% |
| Flights operated, flights (IAH only; higher) | 0.0 | -10.2 / 0.0 / 5.5 | 33% |
| Arrivals diverted away, flights (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (IAH only; lower) | 0.0 | -7.3 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -1.6 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -53.7 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.7 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** No response (21), Runway configuration change (2), Divert long holds (1).
- **Assumptions that matter most:** none clearly. The largest is `backupComms` (ρ = 0.352). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 13% of samples; most associated with `rwyLossScale` (ρ = 0.391), `lossScale` (ρ = 0.373), `spacingCap` (ρ = -0.373). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (IAH only; lower) | 0.0 | -0.1 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | 0.0 | -0.7 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Flights operated, flights (IAH only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Arrivals diverted away, flights (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (18), No response (6).
- **Assumptions that matter most:** `lossScale` (ρ = 0.747), `warmupMin` (ρ = -0.586), `spacingCap` (ρ = -0.533), `divertHold` (ρ = -0.427). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 25% of samples; most associated with `lossScale` (ρ = -0.514), `gdpMaxHold` (ρ = 0.431), `manualProc` (ρ = 0.32). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | -6.7 | -16.0 / -5.5 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | -21.3 | -39.2 / -18.3 / 0.0 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | -50.2 | -75.2 / -24.2 / 0.0 | 0% |
| Avg airborne holding, min (IAH only; lower) | -2.7 | -6.5 / -2.8 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | -14.0 | -30.5 / -12.0 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 9.8 | 0.0 / 9.8 / 26.0 | 0% |
| Flights operated, flights (IAH only; higher) | 19.8 | -13.2 / 2.0 / 21.5 | 17% |
| Arrivals diverted away, flights (IAH only; lower) | 0.0 | -7.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (IAH only; lower) | -23.2 | -53.3 / -25.4 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.9 | -2.7 / -1.1 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -94.2 | -132.5 / -39.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -7.0 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -4.2 / -0.2 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (17), Activate backup communications + Divert long holds (4), No response (2), Divert long holds (1).
- **Assumptions that matter most:** `backupComms` (ρ = -0.548), `focusCapScale` (ρ = 0.472). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 29% of samples; most associated with `backupComms` (ρ = 0.391), `gdpRate` (ρ = 0.351), `capacityScale` (ρ = -0.271). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | -16.6 | -25.6 / -13.1 / -2.5 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | -46.4 | -60.1 / -40.9 / -0.2 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | -5.2 | -87.0 / -11.5 / 7.5 | 25% |
| Avg airborne holding, min (IAH only; lower) | -8.4 | -12.7 / -5.8 / 0.0 | 4% |
| 95th-percentile airborne holding, min (IAH only; lower) | -28.5 | -49.0 / -21.2 / -3.7 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 25.7 | 0.0 / 22.6 / 31.7 | 4% |
| Flights operated, flights (IAH only; higher) | 40.0 | -8.7 / 21.0 / 49.0 | 21% |
| Arrivals diverted away, flights (IAH only; lower) | -15.7 | -24.5 / -8.2 / 0.0 | 8% |
| Peak risk index, 0–100 (IAH only; lower) | -23.6 | -38.7 / -24.1 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.8 | -2.1 / 0.4 / 1.6 | 54% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 20.5 | -119.2 / 0.0 / 36.8 | 46% |
| Diversions, all airports, flights (all airports; lower) | -15.7 | -24.5 / -8.2 / 0.0 | 8% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -5.2 / -1.7 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (19), No response (5).
- **Assumptions that matter most:** `lossScale` (ρ = 0.535), `gdpRate` (ρ = -0.421). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 21% of samples; most associated with `warmupMin` (ρ = 0.452), `focusCapScale` (ρ = -0.393), `backupComms` (ρ = 0.245). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | -7.8 | -14.8 / -6.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | -23.6 | -34.9 / -16.0 / 0.0 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | -34.0 | -55.2 / -29.7 / 0.0 | 0% |
| Avg airborne holding, min (IAH only; lower) | -2.5 | -6.3 / -1.1 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | -13.0 | -20.5 / -6.0 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 8.2 | 0.0 / 5.7 / 18.3 | 4% |
| Flights operated, flights (IAH only; higher) | 7.5 | -7.5 / 0.5 / 14.0 | 29% |
| Arrivals diverted away, flights (IAH only; lower) | 0.0 | -2.5 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (IAH only; lower) | -21.5 | -21.5 / -8.5 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.7 | -2.4 / -1.1 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -72.0 | -97.7 / -49.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -2.5 / 0.0 / 0.0 | 0% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -4.2 / -0.5 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** No response (10), Manual coordination procedures (6), Activate backup communications + Manual coordination procedures (5), Activate backup communications (2), Divert long holds + Manual coordination procedures (1).
- **Assumptions that matter most:** none clearly. The largest is `gdpRate` (ρ = 0.234). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 79% of samples; most associated with `holdLimit` (ρ = -0.297), `divertHold` (ρ = -0.238), `warmupMin` (ρ = 0.237). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | -3.5 | -4.2 / -1.7 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | -9.5 | -7.2 / -3.3 / 0.0 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | -8.5 | -17.2 / -0.7 / 0.0 | 4% |
| Avg airborne holding, min (IAH only; lower) | -2.0 | -2.7 / -0.7 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | -8.2 | -11.0 / -2.5 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 4.7 | 0.0 / 1.6 / 3.9 | 0% |
| Flights operated, flights (IAH only; higher) | -12.0 | -1.5 / 0.0 / 15.3 | 17% |
| Arrivals diverted away, flights (IAH only; lower) | -0.5 | -1.5 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (IAH only; lower) | -17.0 | -14.9 / -5.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.3 | -0.3 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -9.5 | -22.7 / 0.0 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | -0.5 | -1.5 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.0 | -1.7 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (23), Divert long holds (1).
- **Assumptions that matter most:** none clearly. The largest is `spacingCap` (ρ = 0.316). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 4% of samples; most associated with `spacingCap` (ρ = -0.316), `backupComms` (ρ = -0.286), `capacityScale` (ρ = -0.256). Positive ρ means a higher value makes a different pick more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (IAH only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Flights operated, flights (IAH only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Arrivals diverted away, flights (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (IAH only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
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
npm run sensitivity -- --samples 24 --seeds 4 --focus IAH
```

- Model 2.0.0; code fingerprint `d2b8946158a830f7` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
