# AeroFlo assumption sensitivity: EWR

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-19 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit d5405d8 (uncommitted changes).

## Design

- **What varies:** 15 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `4a3503dccb1ba025`).
- **For each disruption and assumption set:** the advisor chooses exactly as the app does (screening on seed 11, then a response or none on validation seeds 51–58). No response, the rule-based playbook and the choice are then scored on 4 other traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **Score weights grid** (exact values): hold ∈ {1, 1.5, 2.5}, diversion ∈ {60, 120, 240} min, missing flight ∈ {60, 120, 240} min: 27 weightings, defaults hold 1.5, diversion 120, missing 120.
- **Airport profile**: EWR (Newark Liberty), profile 1.0.0. `focusCapScale` and `rwyLossScale` vary this profile's synthetic rate and runway-loss shares; its FAA runway layout, flows, alternates and metro group stay fixed.
- **Scope of measures**: "EWR only" measures are at the focus airport; "all airports" measures are network-wide, including EWR.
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
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 75% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 88% | **Not supported** |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 79% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 25% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 79% | **Not supported** |

## Results by disruption

| Disruption | Choice at defaults | No-response score | Same choice | Improved / unchanged / worse | Beats playbook | Choice's score change (best 10% / median / worst 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 3875 | 50% | 58% / 29% / 13% | 100% | −5060 / −852 / +99 | +7918 |
| Runway closure | Runway configuration change | 1806 | 29% | 25% / 67% / 8% | 83% | −2066 / 0 / +8 | +113 |
| Tower communications loss | Activate backup communications | 4180 | 79% | 75% / 17% / 8% | 75% | −8145 / −2378 / +45 | −1762 |
| Regional / total comms collapse | Activate backup communications | 15172 | 46% | 100% / 0% / 0% | 100% | −12111 / −7353 / −2976 | −3718 |
| Data-feed outage | Manual coordination procedures | 5881 | 63% | 88% / 13% / 0% | 79% | −7551 / −1623 / 0 | −1623 |
| Power failure cascade | Divert long holds + Manual coordination procedures | 12141 | 29% | 79% / 21% / 0% | 71% | −6910 / −1480 / 0 | −839 |
| Surface incident / taxiway blockage | No response | 820 | 96% | 4% / 96% / 0% | 100% | 0 / 0 / 0 | 0 |

Shares are of the assumption sets. The 10% columns are the 10th and 90th percentiles across assumption sets. The no-response score is at the default assumptions.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the choice's score change on each of the study's 4 seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, validation seeds): how many of the 27 tested weightings keep the same choice. This grid is small. It does not establish general robustness, and agreement across weights says nothing about whether the simulation is realistic.

| Disruption | Seed variation: score change, best to worst seed (n) | Assumption variation: best 10% / worst 10% | Weights only: same choice |
|---|---|---|---|
| Severe weather | −1298 to +870 (4) | −5060 / +99 | 27 of 27 |
| Runway closure | −1513 to +193 (4) | −2066 / +8 | 15 of 27 (otherwise No response) |
| Tower communications loss | −3181 to −1558 (4) | −8145 / +45 | 27 of 27 |
| Regional / total comms collapse | −4519 to −3246 (4) | −12111 / −2976 | 21 of 27 (otherwise Activate backup communications + Ground stop (focus-airport-bound)) |
| Data-feed outage | −4837 to +917 (4) | −7551 / 0 | 27 of 27 |
| Power failure cascade | −6735 to +857 (4) | −6910 / 0 | 17 of 27 (otherwise No response, Manual coordination procedures + Activate backup communications) |
| Surface incident / taxiway blockage | 0 to 0 (4) | 0 / 0 | 27 of 27 |

### Severe weather

- **Choices across samples:** Runway configuration change (12), No response (6), Divert long holds + Runway configuration change (2), Ground stop (focus-airport-bound) + Runway configuration change (2), Divert long holds (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.591), `lossScale` (ρ = 0.414). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 50% of samples; most associated with `gdpRate` (ρ = 0.361), `lossScale` (ρ = -0.289), `rwycfgWx` (ρ = 0.277). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -3.7 | -12.8 / -3.1 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -8.7 | -20.3 / -8.0 / 0.0 | 4% |
| Departures 15+ min late, flights (EWR only; lower) | -31.2 | -65.2 / -22.5 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | -2.9 | -14.3 / -2.8 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -9.0 | -22.7 / -8.5 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 3.8 | 0.0 / 2.5 / 6.5 | 4% |
| Flights operated, flights (EWR only; higher) | 10.8 | -11.2 / 0.0 / 10.8 | 38% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | 0.0 / 0.0 / 11.8 | 17% |
| Peak risk index, 0–100 (EWR only; lower) | -3.9 | -7.0 / -2.0 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.5 | -1.1 / -0.5 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -40.7 | -88.2 / -21.2 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 11.8 | 17% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -1.0 / 0.0 / 0.3 | 13% |

Values are the choice's mean change versus no response over the study's seeds.

### Runway closure

- **Choices across samples:** No response (15), Runway configuration change (7), Ground stop (focus-airport-bound) + Runway configuration change (1), Divert long holds + Runway configuration change (1).
- **Assumptions that matter most:** none clearly. The largest is `capacityScale` (ρ = -0.28). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 71% of samples; most associated with `lossScale` (ρ = -0.47), `manualProc` (ρ = 0.457), `spacingCap` (ρ = 0.364). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -1.0 | -4.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -2.8 | -9.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | -7.7 | -27.7 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | -1.2 | -4.2 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -2.7 | -5.2 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 0.6 | 0.0 / 0.0 / 3.8 | 0% |
| Flights operated, flights (EWR only; higher) | 14.5 | -1.7 / 0.0 / 8.8 | 17% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -3.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | -0.6 | -3.3 / 0.0 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.1 | -0.7 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -9.5 | -33.5 / 0.0 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -3.0 / 0.0 / 0.0 | 4% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -0.5 / 0.0 / 0.0 | 8% |

Values are the choice's mean change versus no response over the study's seeds.

### Tower communications loss

- **Choices across samples:** Activate backup communications (19), No response (3), Activate backup communications + Divert long holds (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.594), `lossScale` (ρ = 0.571). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 21% of samples; most associated with `capacityScale` (ρ = -0.482), `metroScale` (ρ = 0.333), `rwycfgWx` (ρ = 0.304). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -5.4 | -16.8 / -6.4 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -14.4 | -26.8 / -17.0 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | -48.5 | -75.2 / -35.0 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | -5.0 | -15.0 / -5.3 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -14.2 | -25.0 / -13.2 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 8.8 | 0.0 / 9.9 / 15.6 | 0% |
| Flights operated, flights (EWR only; higher) | 8.5 | -8.0 / 2.0 / 10.3 | 38% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -6.2 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (EWR only; lower) | -15.9 | -24.2 / -16.4 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.7 | -1.1 / -0.5 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -67.7 | -108.7 / -53.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -6.2 / 0.0 / 0.0 | 8% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | 0.0 | -2.0 / -0.2 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Regional / total comms collapse

- **Choices across samples:** Activate backup communications + Divert long holds (11), Activate backup communications (11), Divert long holds (2).
- **Assumptions that matter most:** `backupComms` (ρ = -0.651), `rwycfgRwy` (ρ = 0.45). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 54% of samples; most associated with `capacityScale` (ρ = -0.707), `focusCapScale` (ρ = -0.646), `gdpMaxHold` (ρ = -0.356). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -9.4 | -29.2 / -18.8 / -6.1 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -43.0 | -55.3 / -38.7 / -14.7 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | 12.8 | -71.7 / -41.7 / 5.5 | 17% |
| Avg airborne holding, min (EWR only; lower) | -3.6 | -25.2 / -15.0 / -1.6 | 4% |
| 95th-percentile airborne holding, min (EWR only; lower) | -9.2 | -41.0 / -26.7 / -8.5 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 17.6 | 6.0 / 15.2 / 27.2 | 0% |
| Flights operated, flights (EWR only; higher) | 35.3 | -2.2 / 20.3 / 40.8 | 13% |
| Arrivals diverted away, flights (EWR only; lower) | -17.5 | -18.0 / -4.2 / 11.5 | 38% |
| Peak risk index, 0–100 (EWR only; lower) | -22.0 | -29.2 / -17.6 / -11.9 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.9 | -2.4 / -1.2 / -0.3 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -57.0 | -131.7 / -76.7 / -35.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | -19.7 | -19.7 / -7.0 / 11.0 | 33% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -6.0 | -7.2 / -5.2 / -3.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Data-feed outage

- **Choices across samples:** Manual coordination procedures (15), Divert long holds + Manual coordination procedures (4), No response (3), Ground stop (focus-airport-bound) + Manual coordination procedures (1), Divert long holds (1).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.606), `lossScale` (ρ = 0.473), `capacityScale` (ρ = -0.413). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 38% of samples; most associated with `manualProc` (ρ = 0.292), `capacityScale` (ρ = -0.28), `focusCapScale` (ρ = -0.28). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -9.6 | -21.3 / -8.2 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -20.6 | -31.4 / -18.0 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | -86.7 | -75.5 / -44.2 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | -7.2 | -18.6 / -5.7 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -16.2 | -24.0 / -14.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 9.9 | 0.0 / 7.6 / 15.3 | 0% |
| Flights operated, flights (EWR only; higher) | -6.2 | -11.0 / 4.0 / 16.5 | 25% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | -1.0 / 0.0 / 7.5 | 21% |
| Peak risk index, 0–100 (EWR only; lower) | -8.3 | -12.5 / -5.6 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -1.2 | -1.5 / -0.7 / 0.0 | 4% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -115.7 | -103.2 / -64.5 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | -1.0 / 0.0 / 7.5 | 21% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -0.2 | -3.5 / -0.5 / 0.0 | 0% |

Values are the choice's mean change versus no response over the study's seeds.

### Power failure cascade

- **Choices across samples:** Divert long holds + Manual coordination procedures (7), No response (4), Manual coordination procedures (4), Divert long holds (4), Activate backup communications + Manual coordination procedures (3), Activate backup communications + Divert long holds (2).
- **Assumptions that matter most:** `focusCapScale` (ρ = -0.531), `capacityScale` (ρ = -0.45). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 71% of samples; most associated with `backupComms` (ρ = -0.47), `rwycfgRwy` (ρ = 0.311), `focusCapScale` (ρ = 0.285). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | -15.4 | -20.8 / -7.8 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | -5.7 | -9.7 / -5.2 / 0.0 | 4% |
| Departures 15+ min late, flights (EWR only; lower) | -85.2 | -78.5 / -34.2 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | -17.4 | -25.3 / -7.9 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | -34.0 | -33.0 / -19.5 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 2.2 | 0.0 / 2.1 / 3.5 | 0% |
| Flights operated, flights (EWR only; higher) | -30.5 | -21.5 / -3.2 / 11.5 | 63% |
| Arrivals diverted away, flights (EWR only; lower) | 18.8 | -0.5 / 9.0 / 22.0 | 54% |
| Peak risk index, 0–100 (EWR only; lower) | -5.5 | -11.4 / -5.8 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | -0.1 | -0.2 / -0.1 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | -105.2 | -89.7 / -26.7 / 0.0 | 4% |
| Diversions, all airports, flights (all airports; lower) | 18.8 | -0.5 / 9.0 / 22.0 | 54% |
| Other airports with peak delay over 15 min, airports (all airports; lower) | -1.2 | -2.0 / -0.7 / 0.0 | 4% |

Values are the choice's mean change versus no response over the study's seeds.

### Surface incident / taxiway blockage

- **Choices across samples:** No response (23), Divert long holds (1).
- **Assumptions that matter most:** none clearly. The largest is `focusCapScale` (ρ = -0.346). Positive ρ means a higher value makes the choice help more.
- **When the choice changes:** in 4% of samples; most associated with `focusCapScale` (ρ = -0.346), `metroScale` (ρ = 0.346), `spacingCap` (ρ = 0.346). Positive ρ means a higher value makes a different choice more likely.

| Measure (scope; better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the choice made it worse |
|---|---|---|---|
| Avg departure delay, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, flights (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg airborne holding, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| 95th-percentile airborne holding, min (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (EWR only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Flights operated, flights (EWR only; higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Arrivals diverted away, flights (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (EWR only; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Ground delay at origin airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Avg departure delay, all airports, min (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Departures 15+ min late, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Diversions, all airports, flights (all airports; lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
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
npm run sensitivity -- --samples 24 --seeds 4 --focus EWR
```

- Model 2.0.0; code fingerprint `d87427ac63a987ea` over `vendor/zip2d/profiles.js`, `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; validation seeds 51–58; study seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation, and it says nothing about real-world validity.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
