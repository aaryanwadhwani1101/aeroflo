# AeroFlo assumption sensitivity: LGA

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-19 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit d5405d8 (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `4a3503dccb1ba025`).
- **For each disruption and assumption set:** the advisor chooses exactly as the app does (screening on seed 11, then a response or none on validation seeds 51–58). No response, the rule-based playbook and the choice are then scored on 4 other traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: LGA (LaGuardia), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "LGA only" measures are at the focus airport; "all airports" measures are network-wide, including LGA.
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
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 96% | Supported |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 88% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 79% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 38% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 79% | **Not supported** |

## Results by disruption

| Disruption | Choice at defaults | No-response score | Same choice | Improved / unchanged / worse | Beats playbook | Choice's score change (best 10% / median / worst 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 11450 | 58% | 83% / 13% / 4% | 100% | −6146 / −2486 / 0 | +5476 |
| Runway closure | Runway configuration change | 8314 | 25% | 38% / 50% / 13% | 79% | −6172 / 0 / +237 | −107 |
| Tower communications loss | Activate backup communications | 11790 | 79% | 96% / 4% / 0% | 83% | −8748 / −4532 / −952 | −2644 |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 19246 | 54% | 100% / 0% / 0% | 88% | −10600 / −7850 / −3046 | −2697 |
| Data-feed outage | Manual coordination procedures | 13169 | 54% | 88% / 13% / 0% | 71% | −8480 / −4399 / 0 | −3120 |
| Power failure cascade | No response | 16834 | 4% | 79% / 17% / 4% | 63% | −7648 / −3124 / +9 | −956 |
| Surface incident / taxiway blockage | No response | 3996 | 92% | 8% / 92% / 0% | 100% | 0 / 0 / 0 | 0 |

Shares are of the assumption sets. The 10% columns are the 10th and 90th percentiles across assumption sets. The no-response score is at the default assumptions.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the choice's score change on each of the study's 4 seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, validation seeds): how many of the 27 tested weightings keep the same choice. This grid is small. It does not establish general robustness, and agreement across weights says nothing about whether the simulation is realistic.

| Disruption | Seed variation: score change, best to worst seed (n) | Assumption variation: best 10% / worst 10% | Weights only: same choice |
|---|---|---|---|
| Severe weather | −5559 to −1927 (4) | −6146 / 0 | 27 of 27 |
| Runway closure | −3076 to +751 (4) | −6172 / +237 | 27 of 27 |
| Tower communications loss | −8212 to −4277 (4) | −8748 / −952 | 27 of 27 |
| Regional / total comms collapse | −10391 to −5583 (4) | −10600 / −3046 | 27 of 27 |
| Data-feed outage | −9809 to −2475 (4) | −8480 / 0 | 27 of 27 |
| Power failure cascade | 0 to 0 (4) | −7648 / +9 | 25 of 27 (otherwise Activate backup communications + Manual coordination procedures) |
| Surface incident / taxiway blockage | 0 to 0 (4) | 0 / 0 | 27 of 27 |

### Severe weather

- **Choices across samples:** Runway configuration change (14), Divert long holds + Runway configuration change (5), Divert long holds (3), No response (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.557), `lossScale` (ρ = 0.503). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 42% of samples; most associated with `focusCapScale` (ρ = -0.574), `rwycfgRwy` (ρ = -0.366), `metroScale` (ρ = 0.317). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -9.6 | -17.1 / -6.6 / -0.5 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -12.9 | -22.3 / -9.2 / -1.5 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | -37.5 | -77.0 / -31.2 / 0.0 | 4% |
| Avg airborne holding, min (LGA only; lower) | -8.9 | -19.9 / -6.2 / -0.1 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | -14.5 | -25.5 / -12.0 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 5.6 | 0.0 / 3.3 / 9.4 | 4% |
| Flights operated, flights (LGA only; higher) | -0.2 | -6.7 / 1.5 / 16.5 | 42% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -1.5 / 0.0 / 14.3 | 29% |
| Peak risk index, 0–100 (LGA only; lower) | -2.0 | -7.5 / -1.7 / 0.0 | 4% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.6 | -1.0 / -0.6 / -0.1 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -43.2 | -92.0 / -39.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -1.5 / 0.0 / 14.3 | 29% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.3 | -1.7 / -0.2 / 0.0 | 4% |

Values are the choice's mean change versus no response over the study's seeds.

### Runway closure

- **Choices across samples:** No response (11), Runway configuration change (6), Divert long holds + Runway configuration change (4), Divert long holds (2), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** none clearly. The largest is `lossScale` (ρ = 0.404). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 75% of samples; most associated with `rwycfgWx` (ρ = 0.5), `lossScale` (ρ = -0.403), `capacityScale` (ρ = -0.348). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -6.0 | -18.0 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (LGA only; lower) | -6.1 | -20.3 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (LGA only; lower) | -40.0 | -49.7 / 0.0 / 0.0 | 8% |
| Avg airborne holding, min (LGA only; lower) | -6.2 | -21.0 / 0.0 / 0.0 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | -6.0 | -25.5 / 0.0 / 0.0 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 1.8 | 0.0 / 0.0 / 3.6 | 0% |
| Flights operated, flights (LGA only; higher) | -10.0 | -8.7 / 0.0 / 10.0 | 29% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -0.2 / 0.0 / 13.0 | 25% |
| Peak risk index, 0–100 (LGA only; lower) | -0.5 | -1.1 / 0.0 / 0.0 | 4% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.3 | -0.9 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -52.2 | -62.0 / 0.0 / 0.0 | 8% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -0.2 / 0.0 / 13.0 | 25% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.0 / 0.0 / 0.0 | 8% |

Values are the choice's mean change versus no response over the study's seeds.

### Tower communications loss

- **Choices across samples:** Activate backup communications (19), Activate backup communications + Divert long holds (3), Divert long holds (2).
- **Assumptions that matter most:** `lossScale` (ρ = 0.509), `focusCapScale` (ρ = -0.414). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 21% of samples; most associated with `focusCapScale` (ρ = -0.6), `holdLimit` (ρ = -0.415), `metroScale` (ρ = 0.393). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -14.0 | -20.8 / -10.5 / -3.1 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -19.0 | -30.4 / -17.2 / -8.5 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | -71.2 | -95.2 / -43.5 / -18.0 | 4% |
| Avg airborne holding, min (LGA only; lower) | -12.7 | -20.3 / -10.5 / -2.6 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | -18.2 | -25.7 / -16.7 / -7.2 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 12.0 | 3.0 / 10.8 / 16.8 | 0% |
| Flights operated, flights (LGA only; higher) | 12.3 | -5.0 / 12.3 / 21.5 | 29% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -6.5 / 0.0 / 5.3 | 21% |
| Peak risk index, 0–100 (LGA only; lower) | -22.4 | -33.5 / -18.6 / -7.5 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.8 | -1.3 / -0.7 / -0.3 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -111.0 | -140.2 / -63.2 / -21.2 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -6.5 / 0.0 / 5.3 | 21% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -1.5 / -0.5 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Regional / total comms collapse

- **Choices across samples:** Activate backup communications + Divert long holds (13), Activate backup communications (8), Divert long holds (3).
- **Assumptions that matter most:** `backupComms` (ρ = -0.552), `rwycfgRwy` (ρ = 0.442), `holdLimit` (ρ = 0.423). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 46% of samples; most associated with `focusCapScale` (ρ = 0.61), `capacityScale` (ρ = 0.417), `gdpRate` (ρ = 0.296). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -26.4 | -31.9 / -22.8 / -4.2 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -36.7 | -55.7 / -33.2 / -1.5 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | -47.7 | -78.0 / -30.0 / 19.3 | 25% |
| Avg airborne holding, min (LGA only; lower) | -22.7 | -30.9 / -18.5 / -0.2 | 8% |
| 95th-percentile airborne holding, min (LGA only; lower) | -34.5 | -42.5 / -26.0 / -3.5 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 14.7 | 0.0 / 13.3 / 24.5 | 0% |
| Flights operated, flights (LGA only; higher) | 9.0 | -8.0 / 25.5 / 42.5 | 21% |
| Arrivals diverted away, flights (LGA only; lower) | 5.8 | -16.7 / -0.7 / 15.3 | 46% |
| Peak risk index, 0–100 (LGA only; lower) | -21.5 | -28.2 / -17.1 / 0.0 | 4% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.2 | -2.4 / -1.1 / -0.3 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -114.0 | -121.5 / -86.5 / -18.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 3.3 | -22.2 / -5.7 / 12.3 | 42% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -5.5 | -8.5 / -5.0 / -2.2 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Data-feed outage

- **Choices across samples:** Manual coordination procedures (13), Divert long holds + Manual coordination procedures (8), No response (3).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.701), `manualProc` (ρ = -0.476), `capacityScale` (ρ = -0.452), `lossScale` (ρ = 0.416). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 46% of samples; most associated with `holdLimit` (ρ = -0.357), `focusCapScale` (ρ = -0.332), `capacityScale` (ρ = -0.223). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | -17.2 | -23.3 / -11.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | -21.7 | -30.1 / -15.3 / 0.0 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | -53.5 | -93.5 / -28.7 / 0.0 | 4% |
| Avg airborne holding, min (LGA only; lower) | -13.8 | -22.8 / -9.1 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | -20.7 | -25.7 / -14.2 / 0.0 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 10.9 | 0.0 / 8.1 / 13.9 | 0% |
| Flights operated, flights (LGA only; higher) | -0.2 | -7.0 / 9.8 / 21.3 | 25% |
| Arrivals diverted away, flights (LGA only; lower) | -0.2 | -3.0 / 0.0 / 9.5 | 29% |
| Peak risk index, 0–100 (LGA only; lower) | -4.5 | -10.1 / -4.1 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.9 | -1.8 / -0.6 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -72.7 | -147.0 / -45.2 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | -0.2 | -3.0 / 0.0 / 9.5 | 29% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.5 | -3.2 / -0.7 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Power failure cascade

- **Choices across samples:** Divert long holds (11), Divert long holds + Manual coordination procedures (5), Manual coordination procedures (3), Ground stop (focus-airport-bound) + Manual coordination procedures (1), No response (1), Activate backup communications + Manual coordination procedures (1), Activate backup communications (1), Activate backup communications + Divert long holds (1).
- **Assumptions that matter most:** `capacityScale` (ρ = -0.606), `focusCapScale` (ρ = -0.529), `holdLimit` (ρ = 0.478). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 96% of samples; most associated with `manualProc` (ρ = -0.346), `gdpRate` (ρ = -0.316), `gdpMaxHold` (ρ = -0.316). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 0.0 | -25.1 / -14.5 / -0.3 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | 0.0 | -10.4 / -1.5 / 0.0 | 4% |
| Departures 15+ min late, flights (LGA only; lower) | 0.0 | -82.5 / -27.2 / 2.8 | 21% |
| Avg airborne holding, min (LGA only; lower) | 0.0 | -29.8 / -16.5 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | -39.0 / -24.7 / -0.2 | 4% |
| Operations per hour, ops/hr (LGA only; higher) | 0.0 | 0.0 / 0.9 / 2.8 | 0% |
| Flights operated, flights (LGA only; higher) | 0.0 | -21.2 / -2.5 / 8.8 | 71% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | -2.7 / 14.8 / 23.0 | 71% |
| Peak risk index, 0–100 (LGA only; lower) | 0.0 | -9.2 / -0.6 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | -0.2 / -0.1 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | -97.0 / -37.2 / 3.5 | 21% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -2.7 / 14.8 / 23.0 | 71% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -2.7 / -1.0 / 0.5 | 17% |

Values are the choice's mean change versus no response over the study's seeds.

### Surface incident / taxiway blockage

- **Choices across samples:** No response (22), Divert long holds (1), Divert long holds + Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.438), `metroScale` (ρ = 0.417). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 8% of samples; most associated with `focusCapScale` (ρ = -0.436), `metroScale` (ρ = 0.414), `capacityScale` (ρ = -0.37). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (LGA only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (LGA only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Arrivals diverted away, flights (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (LGA only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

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
npm run sensitivity -- --samples 24 --seeds 4 --focus LGA
```

- Model 2.0.0; code fingerprint `d87427ac63a987ea` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; validation seeds 51–58; study seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
