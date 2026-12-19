# AeroFlo assumption sensitivity: JFK

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-19 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit d5405d8 (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `4a3503dccb1ba025`).
- **For each disruption and assumption set:** the advisor chooses exactly as the app does (screening on seed 11, then a response or none on validation seeds 51–58). No response, the rule-based playbook and the choice are then scored on 4 other traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: JFK (John F. Kennedy Intl), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "JFK only" measures are at the focus airport; "all airports" measures are network-wide, including JFK.
- **"Improved" and "worse"** mean the choice changes the mean disruption score by at least 3% of the no-response score and at least 60 weighted flight-minutes. Choosing no response always counts as unchanged. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Score changes** are in weighted flight-minutes (choice minus no response; negative is better), because many no-response scores are small: below 600, a percentage mostly shows how small the baseline is. Percentages are kept in the data files with a status flag, and are missing where the baseline is zero.
- **Drivers** are Spearman rank correlations between each assumption and how much the choice lowers the score. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).
- 2026-12-13: Added focusCapScale and rwyLossScale (15 assumptions instead of 13) so the study varies the airport profile's own synthetic capacity and runway-loss shares, and ran it at all 8 detailed airports. Adding parameters changes which assumption sets the Latin hypercube draws, so JFK results differ from the 13-assumption run even though the model's defaults are unchanged.
- 2026-12-19: The advisor now screens on seed 11, chooses between the best candidates (or no response) on validation seeds 51-58, and counts a change only if it is at least 3% and 60 weighted flight-minutes. The study runs this method in every assumption set, reports absolute score changes first, and no longer treats a zero baseline as a 0% change. Assumption sets and ranges are unchanged, but choices and scores are not comparable with earlier runs. H1-H6 keep the 3% definition they were registered with.

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 92% | Supported |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 100% | Supported |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 79% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 42% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 67% | **Not supported** |

## Results by disruption

| Disruption | Choice at defaults | No-response score | Same choice | Improved / unchanged / worse | Beats playbook | Choice's score change (best 10% / median / worst 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 6412 | 58% | 75% / 13% / 13% | 100% | −6948 / −1822 / +139 | +7195 |
| Runway closure | No response | 4397 | 46% | 42% / 50% / 8% | 79% | −4472 / 0 / +72 | −20 |
| Tower communications loss | Activate backup communications | 6667 | 67% | 92% / 8% / 0% | 79% | −8895 / −3551 / −747 | −3133 |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 16326 | 33% | 100% / 0% / 0% | 83% | −11463 / −8595 / −2616 | −3736 |
| Data-feed outage | Manual coordination procedures | 9184 | 75% | 100% / 0% / 0% | 71% | −7114 / −3301 / −632 | −3053 |
| Power failure cascade | Divert long holds + Manual coordination procedures | 14318 | 17% | 79% / 21% / 0% | 71% | −7289 / −1941 / 0 | −846 |
| Surface incident / taxiway blockage | No response | 1415 | 79% | 17% / 79% / 4% | 96% | −661 / 0 / 0 | 0 |

Shares are of the assumption sets. The 10% columns are the 10th and 90th percentiles across assumption sets. The no-response score is at the default assumptions.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the choice's score change on each of the study's 4 seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, validation seeds): how many of the 27 tested weightings keep the same choice. This grid is small. It does not establish general robustness, and agreement across weights says nothing about whether the simulation is realistic.

| Disruption | Seed variation: score change, best to worst seed (n) | Assumption variation: best 10% / worst 10% | Weights only: same choice |
|---|---|---|---|
| Severe weather | −2991 to −1199 (4) | −6948 / +139 | 19 of 27 (otherwise Runway configuration change + Divert long holds) |
| Runway closure | 0 to 0 (4) | −4472 / +72 | 21 of 27 (otherwise Runway configuration change) |
| Tower communications loss | −5976 to −1963 (4) | −8895 / −747 | 27 of 27 |
| Regional / total comms collapse | −8480 to −5734 (4) | −11463 / −2616 | 27 of 27 |
| Data-feed outage | −6374 to −577 (4) | −7114 / −632 | 18 of 27 (otherwise Manual coordination procedures + Divert long holds) |
| Power failure cascade | −6714 to +1499 (4) | −7289 / 0 | 16 of 27 (otherwise Divert long holds, No response) |
| Surface incident / taxiway blockage | 0 to 0 (4) | −661 / 0 | 27 of 27 |

### Severe weather

- **Choices across samples:** Runway configuration change (14), Divert long holds + Runway configuration change (5), No response (3), Divert long holds (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.626), `lossScale` (ρ = 0.475). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 42% of samples; most associated with `holdLimit` (ρ = -0.403), `divertHold` (ρ = -0.355), `focusCapScale` (ρ = -0.317). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -4.8 | -17.5 / -5.3 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -8.5 | -22.3 / -9.9 / 0.0 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -32.0 | -86.2 / -26.2 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -4.0 | -18.3 / -4.3 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -7.7 | -26.5 / -11.5 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 4.8 | 0.0 / 4.5 / 7.4 | 0% |
| Flights operated, flights (JFK only; higher) | 9.8 | -6.2 / 0.3 / 21.0 | 38% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 12.0 | 29% |
| Peak risk index, 0–100 (JFK only; lower) | -1.6 | -7.9 / -2.2 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.5 | -1.3 / -0.6 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -42.7 | -109.0 / -37.2 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 12.0 | 29% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -1.5 / 0.0 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Runway closure

- **Choices across samples:** No response (11), Runway configuration change (6), Divert long holds (5), Ground stop (focus-airport-bound) + Runway configuration change (1), Divert long holds + Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.447). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 54% of samples; most associated with `focusCapScale` (ρ = -0.489), `rwyLossScale` (ρ = 0.465), `lossScale` (ρ = 0.332). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | 0.0 | -14.2 / -1.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | 0.0 | -12.4 / -0.8 / 0.0 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | 0.0 | -61.2 / 0.0 / 0.0 | 4% |
| Avg airborne holding, min (JFK only; lower) | 0.0 | -16.1 / -1.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | 0.0 | -24.5 / -4.2 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 0.0 | 0.0 / 0.0 / 4.0 | 4% |
| Flights operated, flights (JFK only; higher) | 0.0 | -19.0 / 0.0 / 9.0 | 38% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 16.8 | 25% |
| Peak risk index, 0–100 (JFK only; lower) | 0.0 | -3.3 / 0.0 / 0.0 | 4% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.7 / 0.0 / 0.0 | 8% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -77.2 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 16.8 | 25% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.7 / 0.0 / 0.0 | 4% |

Values are the choice's mean change versus no response over the study's seeds.

### Tower communications loss

- **Choices across samples:** Activate backup communications (16), Activate backup communications + Divert long holds (6), No response (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.654), `lossScale` (ρ = 0.604). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 33% of samples; most associated with `warmupMin` (ρ = 0.409), `focusCapScale` (ρ = -0.383), `metroScale` (ρ = 0.255). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -11.4 | -20.6 / -10.2 / -2.1 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -21.2 | -32.9 / -18.1 / -5.8 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -98.5 | -87.7 / -56.0 / -8.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -8.6 | -19.0 / -8.7 / -1.7 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -18.7 | -31.2 / -16.0 / -5.5 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 10.9 | 3.1 / 10.3 / 17.9 | 0% |
| Flights operated, flights (JFK only; higher) | 3.3 | -10.0 / 9.3 / 20.3 | 25% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | -3.5 / 0.0 / 3.3 | 21% |
| Peak risk index, 0–100 (JFK only; lower) | -32.7 | -35.0 / -18.5 / -9.2 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.4 | -1.6 / -0.7 / -0.1 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -136.7 | -136.7 / -86.0 / -9.7 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -3.5 / 0.0 / 3.3 | 21% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -1.7 / -0.2 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Regional / total comms collapse

- **Choices across samples:** Activate backup communications (12), Activate backup communications + Divert long holds (8), Divert long holds (4).
- **Assumptions that matter most:** `holdLimit` (ρ = 0.607), `backupComms` (ρ = -0.547). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 67% of samples; most associated with `capacityScale` (ρ = 0.472), `focusCapScale` (ρ = 0.434), `holdLimit` (ρ = -0.383). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -23.1 | -29.0 / -19.6 / -5.7 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -40.4 | -58.2 / -36.7 / 0.0 | 8% |
| Departures 15+ min late, flights (JFK only; lower) | -53.0 | -84.0 / -36.0 / 6.5 | 17% |
| Avg airborne holding, min (JFK only; lower) | -18.2 | -27.8 / -17.7 / -1.3 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -34.7 | -38.0 / -28.0 / -1.5 | 4% |
| Operations per hour, ops/hr (JFK only; higher) | 16.0 | 0.0 / 15.8 / 27.3 | 0% |
| Flights operated, flights (JFK only; higher) | 2.0 | -17.0 / 21.0 / 41.5 | 38% |
| Arrivals diverted away, flights (JFK only; lower) | 5.5 | -17.0 / -6.5 / 16.5 | 38% |
| Peak risk index, 0–100 (JFK only; lower) | -21.4 | -29.4 / -18.8 / -0.2 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.5 | -2.1 / -0.8 / -0.2 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -119.5 | -139.2 / -76.7 / -13.2 | 0% |
| Diversions, all airports, flights (all airports; lower) | 2.3 | -23.0 / -7.7 / 16.5 | 38% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -8.0 | -7.7 / -4.0 / -1.0 | 4% |

Values are the choice's mean change versus no response over the study's seeds.

### Data-feed outage

- **Choices across samples:** Manual coordination procedures (18), Divert long holds + Manual coordination procedures (3), Ground stop (focus-airport-bound) + Manual coordination procedures (2), Divert long holds (1).
- **Assumptions that matter most:** `manualProc` (ρ = -0.62), `lossScale` (ρ = 0.615), `focusCapScale` (ρ = -0.549). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 25% of samples; most associated with `focusCapScale` (ρ = -0.57), `capacityScale` (ρ = -0.431), `backupComms` (ρ = -0.417). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -14.0 | -20.6 / -10.6 / -3.4 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -23.5 | -32.3 / -15.4 / -8.6 | 0% |
| Departures 15+ min late, flights (JFK only; lower) | -94.5 | -98.7 / -42.2 / -19.2 | 0% |
| Avg airborne holding, min (JFK only; lower) | -9.8 | -17.4 / -7.9 / -2.1 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -18.5 | -26.7 / -13.2 / -7.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 10.0 | 4.2 / 8.9 / 15.5 | 0% |
| Flights operated, flights (JFK only; higher) | -18.5 | -2.2 / 2.5 / 15.8 | 29% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | -4.7 / 0.0 / 4.3 | 13% |
| Peak risk index, 0–100 (JFK only; lower) | -6.7 | -14.2 / -5.6 / -2.5 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.5 | -1.8 / -0.9 / -0.3 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -141.2 | -148.0 / -56.7 / -28.5 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -4.7 / 0.0 / 4.3 | 13% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.2 | -2.2 / -0.7 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Power failure cascade

- **Choices across samples:** Divert long holds (13), Divert long holds + Manual coordination procedures (4), No response (4), Divert long holds + Ground stop (focus-airport-bound) (1), Activate backup communications + Manual coordination procedures (1), Manual coordination procedures (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.672), `capacityScale` (ρ = -0.474). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 83% of samples; most associated with `gdpRate` (ρ = -0.371), `divertHold` (ρ = -0.364), `manualProc` (ρ = -0.162). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | -17.6 | -23.1 / -14.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | -5.4 | -8.3 / -0.9 / 0.1 | 8% |
| Departures 15+ min late, flights (JFK only; lower) | -77.0 | -83.7 / -52.5 / 0.0 | 0% |
| Avg airborne holding, min (JFK only; lower) | -20.0 | -26.8 / -16.2 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | -35.0 | -36.0 / -24.7 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 1.9 | 0.0 / 0.0 / 3.2 | 0% |
| Flights operated, flights (JFK only; higher) | -34.5 | -36.5 / -11.0 / 0.0 | 75% |
| Arrivals diverted away, flights (JFK only; lower) | 22.0 | 0.0 / 16.0 / 25.3 | 75% |
| Peak risk index, 0–100 (JFK only; lower) | -6.0 | -6.9 / 0.0 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.1 | -0.2 / -0.1 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -93.0 | -104.5 / -61.7 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 22.0 | 0.0 / 16.0 / 25.3 | 75% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -2.0 | -2.7 / -1.0 / 0.0 | 4% |

Values are the choice's mean change versus no response over the study's seeds.

### Surface incident / taxiway blockage

- **Choices across samples:** No response (19), Divert long holds (3), Divert long holds + Ground stop (focus-airport-bound) (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `holdLimit` (ρ = -0.507), `focusCapScale` (ρ = -0.47). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 21% of samples; most associated with `focusCapScale` (ρ = -0.615), `capacityScale` (ρ = -0.437), `holdLimit` (ρ = -0.252). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (JFK only; lower) | 0.0 | -4.3 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (JFK only; lower) | 0.0 | -4.1 / 0.0 / 0.0 | 8% |
| Departures 15+ min late, flights (JFK only; lower) | 0.0 | -16.5 / 0.0 / 0.0 | 4% |
| Avg airborne holding, min (JFK only; lower) | 0.0 | -4.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (JFK only; lower) | 0.0 | -7.2 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (JFK only; higher) | 0.0 | -0.1 / 0.0 / 0.0 | 8% |
| Flights operated, flights (JFK only; higher) | 0.0 | -7.7 / 0.0 / 0.0 | 21% |
| Arrivals diverted away, flights (JFK only; lower) | 0.0 | 0.0 / 0.0 / 7.0 | 17% |
| Peak risk index, 0–100 (JFK only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.1 / 0.0 / 0.0 | 8% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -25.5 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 7.0 | 17% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |

Values are the choice's mean change versus no response over the study's seeds.

## Assumptions varied

The ranges are illustrative and **not expert-reviewed**. The last column says why each was used, not that it is right.

| Assumption | Default | Range | Meaning | Why this range |
|---|---|---|---|---|
| `capacityScale` | 1 | 0.85–1.15 | Multiplies every airport's normal arrival and departure rate (how much spare capacity the network has before any disruption). | Illustrative ±15%. Wide enough to change how much slack every airport has, narrow enough that a day with no disruption still runs. |
| `warmupMin` | 240 | 180–300 | Minutes simulated before 08:00 to fill the network with aircraft; excluded from results. | One hour either side of the default, to check that results do not depend on how long the network fills before 08:00. |
| `lossScale` | 1 | 0.6–1.4 | Multiplies every capacity loss from facility outages, weather and runway closures (disruption severity). | Illustrative ±40%. Disruption severity is the least certain input, so it has the widest relative range of the scale factors. |
| `focusCapScale` | 1 | 0.8–1.2 | Multiplies the focus airport's own modeled hourly rate only (the synthetic capacity in its airport profile), on top of capacityScale. | Illustrative ±20%. The airport rates are synthetic round numbers, so they are varied more than the network as a whole. |
| `rwyLossScale` | 1 | 0.7–1.3 | Multiplies the focus airport profile's runway-closure loss shares only (synthetic; for the five newer airports they come from the stated flow-role rule). | Illustrative ±30%. Runway-loss shares come from a simple rule or the authors' judgement, not from measured capacity. |
| `metroScale` | 1 | 0.5–1.5 | Multiplies how much focus-airport capacity loss spills over to nearby airports. | Half to one and a half times the default. There is no source for how strongly nearby airports are linked, so the range is wide. |
| `holdLimit` | 55 | 40–70 | Minutes of airborne holding before a flight diverts. | 15 minutes either side of the default. Real limits depend on fuel and weather, which are not modeled. |
| `divertHold` | 20 | 15–30 | Holding limit with the Divert long holds response. | From 5 minutes below to 10 above the default, staying under the lowest ordinary holding limit (40) so the response always has an effect. |
| `backupComms` | 0.5 | 0.3–0.7 | Share of voice/datalink capacity loss remaining with backup communications. | 0.2 either side of the default: backup communications recover between 30% and 70% of the loss. |
| `manualProc` | 0.55 | 0.35–0.75 | Share of radar/ADS-B/flight-data/network loss remaining with manual procedures. | 0.2 either side of the default: manual procedures recover between 25% and 65% of the loss. |
| `rwycfgWx` | 0.7 | 0.5–0.9 | Share of weather loss remaining after a runway configuration change. | 0.2 either side of the default: from half of the weather loss recovered to almost none. |
| `rwycfgRwy` | 0.85 | 0.7–1 | Share of runway-closure loss remaining after a runway configuration change. | 0.15 either side of the default. The upper end (1.0) means a configuration change recovers nothing after a closure. |
| `spacingCap` | 0.92 | 0.88–0.96 | Focus-airport capacity with increased spacing. | 0.04 either side of the default: a capacity cost of 4% to 12% for extra spacing. |
| `gdpRate` | 0.97 | 0.9–1 | Ground delay program slot rate as a share of the reduced arrival rate. | From 90% of the reduced arrival rate up to all of it, because a program is not expected to release more flights than the airport can land. |
| `gdpMaxHold` | 180 | 90–180 | Longest ground delay a program assigns to one flight, minutes. | Only shorter limits than the default are tried (down to 90 minutes), because the default is already the longest delay allowed. |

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

- Model 2.0.0; code fingerprint `d87427ac63a987ea` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; validation seeds 51–58; study seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
