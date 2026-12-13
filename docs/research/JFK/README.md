# AeroFlo assumption sensitivity: JFK

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-13 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit 31c8162 (uncommitted changes).

## Design

- **What varies:** 13 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `1a09525b653f9206`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

**The design changed after these hypotheses were written:**

- 2026-12-13: Added capacityScale and warmupMin (13 assumptions instead of 11). Hypotheses H1-H6 were registered on 2026-12-09 for the 11-assumption design, so results from before and after this change are not directly comparable. In the 11-assumption run, H1 was supported (96%), H2 supported (92%), H3 not supported (75%), H4 supported (100%), H5 not supported (33%) and H6 supported (96%).

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 88% | **Not supported** |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 96% | Supported |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 63% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 42% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 83% | Supported |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 67% | 79% | 100% | 0% / −40% / −56% | +91% |
| Runway closure | Runway configuration change | 46% | 42% | 71% | +5% / 0% / −29% | −3% |
| Tower communications loss | Activate backup communications | 83% | 88% | 50% | 0% / −48% / −68% | −49% |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 38% | 100% | 79% | −12% / −44% / −57% | −23% |
| Data-feed outage | Manual coordination procedures | 88% | 96% | 58% | −16% / −38% / −71% | −38% |
| Power failure cascade | Divert long holds + Manual coordination procedures | 13% | 63% | 46% | 0% / −10% / −38% | −8% |
| Surface incident / taxiway blockage | No response | 96% | 0% | 96% | 0% / 0% / 0% | 0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

## Three separate sources of variation

These answer different questions and are not added together.

- **Traffic seed** (assumptions and weights at defaults): the pick's score change on each of 4 evaluation seeds. The app reports this with 16 seeds by default, and the benchmark with 20.
- **Model assumptions** (weights at defaults, mean over the 4 seeds): the spread across the 24 assumption sets above.
- **Score weights only** (assumptions at defaults, selection seed 11): how many of the 27 tested weightings keep the same first choice. This grid is small and does not establish general robustness.

| Disruption | Seed variation: score change, worst to best seed (n) | Assumption variation: worst 10% / best 10% | Weights only: same first choice |
|---|---|---|---|
| Severe weather | −21% to −38% (4) | 0% / −56% | 27 of 27 |
| Runway closure | +62% to −27% (4) | +5% / −29% | 27 of 27 |
| Tower communications loss | −37% to −77% (4) | 0% / −68% | 27 of 27 |
| Regional / total comms collapse | −37% to −49% (4) | −12% / −57% | 27 of 27 |
| Data-feed outage | −9% to −52% (4) | −16% / −71% | 27 of 27 |
| Power failure cascade | +13% to −40% (4) | 0% / −38% | 26 of 27 (otherwise Manual coordination procedures) |
| Surface incident / taxiway blockage | 0% to 0% (4) | 0% / 0% | 27 of 27 |

### Severe weather

- **Picks across samples:** Runway configuration change (16), Divert long holds + Runway configuration change (3), No response (3), Ground stop (focus-airport-bound) + Runway configuration change (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `rwycfgWx` (ρ = -0.674), `lossScale` (ρ = 0.645), `holdLimit` (ρ = 0.492), `warmupMin` (ρ = -0.489). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 33% of samples; most associated with `rwycfgWx` (ρ = 0.728), `spacingCap` (ρ = 0.345), `gdpMaxHold` (ρ = -0.243). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -4.8 | -15.2 / -7.3 / 0.0 | 4% |
| 95th-percentile departure delay, min (lower) | -8.5 | -22.1 / -11.6 / 0.0 | 4% |
| Departures 15+ min late, flights (lower) | -32.0 | -90.0 / -47.5 / 0.0 | 4% |
| Avg airborne holding, min (lower) | -4.0 | -13.1 / -6.5 / 0.0 | 0% |
| 95th-percentile airborne holding, min (lower) | -7.7 | -21.0 / -14.0 / 0.0 | 4% |
| Operations per hour, ops/hr (higher) | 4.8 | 0.0 / 5.2 / 7.9 | 0% |
| Flights operated, flights (higher) | 9.8 | -8.0 / 0.0 / 14.3 | 42% |
| Diversions, flights (lower) | 0.0 | -1.5 / 0.0 / 4.0 | 13% |
| Peak risk index, 0–100 (lower) | -1.6 | -8.8 / -2.8 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Runway closure

- **Picks across samples:** Runway configuration change (11), No response (10), Divert long holds (2), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.775). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 54% of samples; most associated with `holdLimit` (ρ = -0.544), `rwycfgRwy` (ρ = 0.489), `lossScale` (ρ = -0.405). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -2.4 | -5.8 / -0.5 / 0.0 | 4% |
| 95th-percentile departure delay, min (lower) | -4.1 | -10.1 / -1.0 / 0.0 | 4% |
| Departures 15+ min late, flights (lower) | -19.7 | -36.7 / -0.2 / 0.0 | 4% |
| Avg airborne holding, min (lower) | -2.3 | -5.2 / -0.7 / 0.0 | 0% |
| 95th-percentile airborne holding, min (lower) | -3.7 | -9.2 / -1.5 / 0.0 | 0% |
| Operations per hour, ops/hr (higher) | 1.6 | 0.0 / 0.0 / 3.9 | 0% |
| Flights operated, flights (higher) | -6.2 | -4.0 / 0.0 / 15.5 | 21% |
| Diversions, flights (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (lower) | -0.3 | -1.9 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Tower communications loss

- **Picks across samples:** Activate backup communications (20), No response (3), Activate backup communications + Divert long holds (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.566). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 17% of samples; most associated with `spacingCap` (ρ = 0.501), `gdpRate` (ρ = 0.258), `rwycfgRwy` (ρ = -0.21). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -11.4 | -18.6 / -11.2 / 0.0 | 0% |
| 95th-percentile departure delay, min (lower) | -21.2 | -33.4 / -19.1 / 0.0 | 0% |
| Departures 15+ min late, flights (lower) | -98.5 | -102.0 / -55.2 / 0.0 | 0% |
| Avg airborne holding, min (lower) | -8.6 | -15.6 / -9.1 / 0.0 | 0% |
| 95th-percentile airborne holding, min (lower) | -18.7 | -28.5 / -17.5 / 0.0 | 0% |
| Operations per hour, ops/hr (higher) | 10.9 | 0.0 / 10.9 / 20.2 | 0% |
| Flights operated, flights (higher) | 3.3 | -11.5 / -1.5 / 10.0 | 54% |
| Diversions, flights (lower) | 0.0 | -2.2 / 0.0 / 0.0 | 4% |
| Peak risk index, 0–100 (lower) | -32.7 | -36.3 / -22.3 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications (10), Activate backup communications + Divert long holds (9), Divert long holds (5).
- **Assumptions that matter most:** `backupComms` (ρ = -0.557), `divertHold` (ρ = -0.523), `rwycfgWx` (ρ = -0.519). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 63% of samples; most associated with `warmupMin` (ρ = -0.379), `rwycfgWx` (ρ = 0.342), `manualProc` (ρ = -0.23). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -23.1 | -28.5 / -16.9 / -6.4 | 4% |
| 95th-percentile departure delay, min (lower) | -40.4 | -56.2 / -33.2 / -0.3 | 0% |
| Departures 15+ min late, flights (lower) | -53.0 | -72.5 / -39.2 / 4.8 | 13% |
| Avg airborne holding, min (lower) | -18.2 | -30.7 / -14.5 / -1.8 | 4% |
| 95th-percentile airborne holding, min (lower) | -34.7 | -43.5 / -22.5 / -6.0 | 4% |
| Operations per hour, ops/hr (higher) | 16.0 | 0.0 / 14.0 / 26.0 | 0% |
| Flights operated, flights (higher) | 2.0 | -12.7 / 14.3 / 47.0 | 38% |
| Diversions, flights (lower) | 2.3 | -27.7 / -6.0 / 26.5 | 38% |
| Peak risk index, 0–100 (lower) | -21.4 | -28.1 / -19.4 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (21), Divert long holds (2), No response (1).
- **Assumptions that matter most:** `manualProc` (ρ = -0.543), `divertHold` (ρ = -0.472), `lossScale` (ρ = 0.432), `rwycfgWx` (ρ = -0.43). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 13% of samples; most associated with `metroScale` (ρ = 0.464), `gdpRate` (ρ = 0.428), `capacityScale` (ρ = -0.41). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -14.0 | -18.5 / -8.8 / -3.8 | 0% |
| 95th-percentile departure delay, min (lower) | -23.5 | -32.0 / -15.7 / -6.8 | 0% |
| Departures 15+ min late, flights (lower) | -94.5 | -92.7 / -51.5 / -21.0 | 0% |
| Avg airborne holding, min (lower) | -9.8 | -16.4 / -6.6 / -2.9 | 0% |
| 95th-percentile airborne holding, min (lower) | -18.5 | -29.0 / -12.5 / -8.5 | 0% |
| Operations per hour, ops/hr (higher) | 10.0 | 0.0 / 8.4 / 17.2 | 0% |
| Flights operated, flights (higher) | -18.5 | -6.7 / 0.0 / 13.5 | 50% |
| Diversions, flights (lower) | 0.0 | -3.2 / 0.0 / 0.0 | 8% |
| Peak risk index, 0–100 (lower) | -6.7 | -16.0 / -4.7 / -0.2 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Power failure cascade

- **Picks across samples:** Divert long holds (9), Manual coordination procedures (4), No response (4), Divert long holds + Manual coordination procedures (3), Activate backup communications + Divert long holds (2), Divert long holds + Ground stop (focus-airport-bound) (1), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** `capacityScale` (ρ = -0.494), `warmupMin` (ρ = -0.425). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 88% of samples; most associated with `spacingCap` (ρ = 0.337), `lossScale` (ρ = 0.246), `holdLimit` (ρ = 0.246). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | -17.6 | -24.9 / -11.0 / 0.0 | 0% |
| 95th-percentile departure delay, min (lower) | -5.4 | -7.5 / -0.4 / 0.3 | 13% |
| Departures 15+ min late, flights (lower) | -77.0 | -95.7 / -33.7 / 0.0 | 4% |
| Avg airborne holding, min (lower) | -20.0 | -29.4 / -12.2 / 0.0 | 4% |
| 95th-percentile airborne holding, min (lower) | -35.0 | -42.2 / -18.5 / 0.0 | 0% |
| Operations per hour, ops/hr (higher) | 1.9 | 0.0 / 0.0 / 2.6 | 4% |
| Flights operated, flights (higher) | -34.5 | -41.0 / -12.5 / 10.0 | 71% |
| Diversions, flights (lower) | 22.0 | -1.5 / 13.8 / 28.8 | 63% |
| Peak risk index, 0–100 (lower) | -6.0 | -7.9 / 0.0 / 0.0 | 4% |

Values are the pick's mean change versus no response over the evaluation seeds.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (23), Ground stop (focus-airport-bound) (1).
- **Assumptions that matter most:** none clearly. The largest is `capacityScale` (ρ = 0.346). Positive ρ means a higher value makes the pick help more.
- **When the pick changes:** in 4% of samples; most associated with `capacityScale` (ρ = -0.346), `metroScale` (ρ = 0.286), `rwycfgRwy` (ρ = 0.286). Positive ρ means a higher value makes a different pick more likely.

| Measure (better when) | At defaults | Across assumption sets: 10th pct / median / 90th pct | Samples where the pick made it worse |
|---|---|---|---|
| Avg departure delay, min (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| 95th-percentile departure delay, min (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Departures 15+ min late, flights (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Avg airborne holding, min (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| 95th-percentile airborne holding, min (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Operations per hour, ops/hr (higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Flights operated, flights (higher) | 0.0 | 0.0 / 0.0 / 0.0 | 4% |
| Diversions, flights (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |
| Peak risk index, 0–100 (lower) | 0.0 | 0.0 / 0.0 / 0.0 | 0% |

Values are the pick's mean change versus no response over the evaluation seeds.

## Assumptions varied

| Assumption | Default | Range | Meaning |
|---|---|---|---|
| `capacityScale` | 1 | 0.85–1.15 | Multiplies every airport's normal arrival and departure rate (how much spare capacity the network has before any disruption). |
| `warmupMin` | 240 | 180–300 | Minutes simulated before 08:00 to fill the network with aircraft; excluded from results. |
| `lossScale` | 1 | 0.6–1.4 | Multiplies every capacity loss from facility outages, weather and runway closures (disruption severity). |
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
- Weather capacity loss by weather type (WX_LOSS) and runway-closure loss by runway (RWY_LOSS) - only scaled together through lossScale
- Traffic volume (720 aircraft), the focus airport's share of traffic (15%) and the airport list and weights
- Turnaround times, flight leg times and schedule shape
- The structure of the ground delay program (slot rules, when it starts and ends) - only its rate and maximum hold are varied
- Risk index weights and the 'safer' threshold
- Response start time options (0/10/30 min) and the pairs the advisor tries
- Correlation between assumptions: each range is sampled independently

## Reproduce

```bash
npm run sensitivity -- --samples 24 --seeds 4 --focus JFK
```

- Model 2.0.0; code fingerprint `12df7577f05b037f` over `vendor/zip2d/data.js`, `vendor/zip2d/engine.js`, `vendor/zip2d/advisor.js`, `scripts/study.mjs`, `scripts/sensitivity.mjs`, `research/assumptions.json`, `research/hypotheses.json`. `npm test` fails if these change without re-running the study.
- Sample seed 2026; selection seed 11; evaluation seeds 2001, 2002, 2003, 2004. Deterministic: the same command and code give the same numbers.

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
