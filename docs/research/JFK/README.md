# AeroFlo assumption sensitivity: JFK

> Synthetic model output. **The assumption ranges are placeholders, not expert-reviewed**, so these results show how the method works and where the model is fragile. They are not findings about real operations. Generated 2026-12-10 by `npm run sensitivity` with AeroFlo ZIP 2D network model 2.0.0, commit abdc5d3 (uncommitted changes).

## Design

- **What varies:** 11 model assumptions (listed below), drawn by Latin hypercube sampling: 24 assumption sets, sample seed 2026. Ranges are in [`research/assumptions.json`](../../../research/assumptions.json) (hash `40a84fc364e7c8a1`).
- **For each disruption and assumption set:** the advisor picks a response on selection seed 11, exactly as the app does. No response, the rule-based playbook and the pick are then scored on 4 traffic seeds (2001, 2002, 2003, 2004), and the mean scores are compared.
- **"Improves"** means the pick lowers the mean disruption score by at least 3% versus no response. **"Beats playbook"** means its mean score is no worse than the playbook's.
- **Drivers** are Spearman rank correlations between each assumption and the pick's improvement. With 24 samples, |ρ| below about 0.409 is indistinguishable from noise.
- **Hypotheses** were written before the first run in [`research/hypotheses.json`](../../../research/hypotheses.json) (hash `8659ed07215206ad`).

## Hypotheses

| | Statement | Needed | Observed | Result |
|---|---|---|---|---|
| H1 | For a tower communications loss, AeroFlo's pick lowers the disruption score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 96% | Supported |
| H2 | For a data-feed outage, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 92% | Supported |
| H3 | For a power failure cascade, AeroFlo's pick lowers the score by at least 3% versus no response in at least 90% of assumption samples. | ≥ 90% | 75% | **Not supported** |
| H4 | For severe weather, AeroFlo's pick scores at least as well as the rule-based playbook in at least 80% of assumption samples. | ≥ 80% | 100% | Supported |
| H5 | For a runway closure, AeroFlo's pick lowers the score by at least 3% versus no response in at least half of assumption samples. | ≥ 50% | 33% | **Not supported** |
| H6 | For a tower communications loss, the advisor picks the same response as under the default assumptions in at least 80% of assumption samples. | ≥ 80% | 96% | Supported |

## Results by disruption

| Disruption | Default pick | Same pick | Improves | Beats playbook | Pick's score change (worst 10% / median / best 10%) | Playbook's (median) |
|---|---|---|---|---|---|---|
| Severe weather | Runway configuration change | 88% | 79% | 100% | +7% / −25% / −48% | +113% |
| Runway closure | Runway configuration change | 42% | 33% | 63% | +12% / −0% / −28% | −4% |
| Tower communications loss | Activate backup communications | 96% | 96% | 71% | −19% / −51% / −72% | −44% |
| Regional / total comms collapse | Activate backup communications + Divert long holds | 54% | 100% | 100% | −22% / −44% / −59% | −22% |
| Data-feed outage | Manual coordination procedures | 92% | 92% | 71% | −3% / −49% / −63% | −48% |
| Power failure cascade | Divert long holds + Manual coordination procedures | 25% | 75% | 71% | +7% / −13% / −24% | −3% |
| Surface incident / taxiway blockage | No response | 100% | 0% | 100% | −0% / −0% / −0% | −0% |

Score changes are relative to no response; negative is better, as in the app. "Worst 10%" is the 10th percentile of improvement across assumption sets and "best 10%" the 90th.

### Severe weather

- **Picks across samples:** Runway configuration change (21), No response (1), Divert long holds + Runway configuration change (1), Divert long holds (1).
- **Assumptions that matter most:** `rwycfgWx` (ρ = -0.65), `manualProc` (ρ = -0.506), `lossScale` (ρ = 0.503). Positive ρ means a higher value makes the pick help more.

### Runway closure

- **Picks across samples:** No response (11), Runway configuration change (10), Ground stop (focus-airport-bound) (2), Divert long holds (1).
- **Assumptions that matter most:** `rwycfgRwy` (ρ = -0.513), `lossScale` (ρ = 0.454), `divertHold` (ρ = 0.431). Positive ρ means a higher value makes the pick help more.

### Tower communications loss

- **Picks across samples:** Activate backup communications (23), Divert long holds (1).
- **Assumptions that matter most:** `lossScale` (ρ = 0.697). Positive ρ means a higher value makes the pick help more.

### Regional / total comms collapse

- **Picks across samples:** Activate backup communications + Divert long holds (13), Activate backup communications (9), Divert long holds (2).
- **Assumptions that matter most:** `backupComms` (ρ = -0.699), `lossScale` (ρ = -0.417). Positive ρ means a higher value makes the pick help more.

### Data-feed outage

- **Picks across samples:** Manual coordination procedures (22), No response (1), Divert long holds + Manual coordination procedures (1).
- **Assumptions that matter most:** `manualProc` (ρ = -0.856), `lossScale` (ρ = 0.483). Positive ρ means a higher value makes the pick help more.

### Power failure cascade

- **Picks across samples:** Divert long holds (8), Divert long holds + Manual coordination procedures (6), Activate backup communications + Divert long holds (5), Divert long holds + Ground stop (focus-airport-bound) (3), Manual coordination procedures (1), No response (1).
- **Assumptions that matter most:** `holdLimit` (ρ = 0.542), `manualProc` (ρ = -0.461). Positive ρ means a higher value makes the pick help more.

### Surface incident / taxiway blockage

- **Picks across samples:** No response (24).
- **Assumptions that matter most:** none clearly. The largest is `lossScale` (ρ = 0). Positive ρ means a higher value makes the pick help more.

## Assumptions varied

| Assumption | Default | Range | Meaning |
|---|---|---|---|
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

## Caveats

- The ranges are placeholders. Until aviation experts review them, a result here says the model's conclusion depends on an assumption, not that it is right or wrong.
- Assumptions are varied independently. Real ones may be correlated: for example, a severe disruption may also make responses less effective.
- Each assumption set uses 4 traffic seeds, so seed noise is mixed into each result. Use `--seeds` to reduce it.
- The playbook, scenarios, responses and score are all defined inside the same model. This is an internal analysis, not validation.

Per-sample rows: [`sensitivity.csv`](sensitivity.csv). Full output: [`sensitivity.json`](sensitivity.json).
