# AeroFlo benchmark across detailed airports

> **Internal comparison inside a synthetic model, not real-world evidence, not validation against real airport performance, and not for operational use.** Generated 2026-12-13 by `npm run benchmark -- --seeds 20` with AeroFlo ZIP 2D network model 2.0.0, airport profiles 1.0.0, commit 59ccbee (uncommitted changes).

## Design

- **Airports**: JFK, LGA, EWR, LAX, ORD, DFW, IAH, DTW: every airport with a detailed profile in `vendor/zip2d/profiles.js`. Runway layouts are FAA data (FAA NASR airport data (NFDC airport display), effective 11/26/2026 - 12/24/2026); hourly rates, flows, runway-loss shares and surface items are synthetic assumptions.
- **Matched setup**: at every airport, the same 7 disruption templates (lab defaults resolved at that airport; a runway closure closes the runway with the largest modeled loss share), the same three policies (no response, the fixed playbook, AeroFlo's pick on selection seed 11) and the same 20 evaluation seeds (1001–1020).
- **Not controlled**: each airport keeps its own capacity, runway layout, traffic share and neighbours. Only New York has metro neighbours in the network, so only New York airports pass capacity loss to neighbours. Read differences between airports as differences between synthetic profiles, not as findings about real airports.
- **Scopes**: "airport" columns are the focus airport only; "network" columns are all 30 network airports, including the focus airport.

## AeroFlo's pick vs no response, by airport

Score change (negative is better) on the selection seed and the median across evaluation seeds; the no-response score shows how much disruption there was to reduce (a large percentage of a small score is a few minutes). Then evaluation seeds better / worse / tied, and the median paired change in airport and network measures.

| Airport | Disruption | AeroFlo's pick | Selection seed | Evaluation median | No-response score | vs no response (b/w/t) | vs playbook (b/w/t) | Airport: avg dep delay | Network: avg dep delay | Network: diversions |
|---|---|---|---|---|---|---|---|---|---|---|
| JFK | Severe weather | Runway configuration change | −72% | −48% | 4617 | 19 / 1 / 0 | 20 / 0 / 0 | −6.0 | −0.8 | 0.0 |
| JFK | Runway closure | Runway configuration change | −66% | −7% | 2350 | 11 / 9 / 0 | 0 / 0 / 20 | −1.7 | −0.2 | 0.0 |
| JFK | Tower communications loss | Activate backup communications | −78% | −74% | 5171 | 20 / 0 / 0 | 15 / 4 / 1 | −9.9 | −1.2 | 0.0 |
| JFK | Regional / total comms collapse | Divert long holds + Activate backup communications | −56% | −56% | 15934 | 20 / 0 / 0 | 20 / 0 / 0 | −22.7 | −1.5 | −2.0 |
| JFK | Data-feed outage | Manual coordination procedures | −69% | −63% | 5599 | 20 / 0 / 0 | 14 / 6 / 0 | −9.8 | −1.3 | 0.0 |
| JFK | Power failure cascade | Manual coordination procedures + Divert long holds | −39% | −28% | 13572 | 20 / 0 / 0 | 19 / 1 / 0 | −17.8 | −0.2 | +18.0 |
| JFK | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 749 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| LGA | Severe weather | No response (advisor found none that helps) | — | — | 6611 | 0 / 0 / 20 | 20 / 0 / 0 | 0.0 | 0.0 | 0.0 |
| LGA | Runway closure | No response (advisor found none that helps) | — | — | 4416 | 0 / 0 / 20 | 6 / 14 / 0 | 0.0 | 0.0 | 0.0 |
| LGA | Tower communications loss | Activate backup communications | −65% | −49% | 7514 | 20 / 0 / 0 | 0 / 0 / 20 | −10.9 | −1.0 | 0.0 |
| LGA | Regional / total comms collapse | Activate backup communications | −53% | −20% | 15770 | 18 / 2 / 0 | 14 / 6 / 0 | −7.1 | −1.5 | −21.5 |
| LGA | Data-feed outage | Manual coordination procedures | −83% | −52% | 9336 | 20 / 0 / 0 | 14 / 6 / 0 | −12.7 | −1.1 | 0.0 |
| LGA | Power failure cascade | Activate backup communications + Manual coordination procedures | −31% | −4% | 14360 | 15 / 5 / 0 | 0 / 0 / 20 | −0.9 | −0.1 | −5.0 |
| LGA | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 1646 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| EWR | Severe weather | Runway configuration change | −33% | −34% | 4439 | 17 / 3 / 0 | 20 / 0 / 0 | −5.2 | −0.6 | 0.0 |
| EWR | Runway closure | No response (advisor found none that helps) | — | — | 2416 | 0 / 0 / 20 | 8 / 12 / 0 | 0.0 | 0.0 | 0.0 |
| EWR | Tower communications loss | Activate backup communications | −46% | −52% | 5289 | 19 / 1 / 0 | 6 / 14 / 0 | −7.2 | −0.7 | 0.0 |
| EWR | Regional / total comms collapse | Activate backup communications | −75% | −28% | 15254 | 19 / 1 / 0 | 14 / 6 / 0 | −9.6 | −1.6 | −22.0 |
| EWR | Data-feed outage | No response (advisor found none that helps) | — | — | 6178 | 0 / 0 / 20 | 2 / 18 / 0 | 0.0 | 0.0 | 0.0 |
| EWR | Power failure cascade | Manual coordination procedures + Divert long holds | −46% | −24% | 13456 | 18 / 2 / 0 | 15 / 5 / 0 | −17.6 | −0.1 | +21.0 |
| EWR | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 824 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| LAX | Severe weather | Runway configuration change | −56% | −31% | 527 | 13 / 7 / 0 | 20 / 0 / 0 | −0.5 | −0.1 | 0.0 |
| LAX | Runway closure | No response (advisor found none that helps) | — | — | 170 | 0 / 0 / 20 | 4 / 2 / 14 | 0.0 | 0.0 | 0.0 |
| LAX | Tower communications loss | No response (advisor found none that helps) | — | — | 1190 | 0 / 0 / 20 | 8 / 12 / 0 | 0.0 | 0.0 | 0.0 |
| LAX | Regional / total comms collapse | Activate backup communications | −68% | −69% | 12060 | 20 / 0 / 0 | 18 / 2 / 0 | −17.5 | −1.6 | −17.0 |
| LAX | Data-feed outage | Manual coordination procedures | −85% | −69% | 1495 | 12 / 8 / 0 | 5 / 8 / 7 | −2.2 | −0.5 | 0.0 |
| LAX | Power failure cascade | Manual coordination procedures + Divert long holds | −19% | +17% | 8518 | 3 / 17 / 0 | 1 / 19 / 0 | −9.3 | −0.1 | +20.5 |
| LAX | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 186 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| ORD | Severe weather | No response (advisor found none that helps) | — | — | 211 | 0 / 0 / 20 | 20 / 0 / 0 | 0.0 | 0.0 | 0.0 |
| ORD | Runway closure | No response (advisor found none that helps) | — | — | 139 | 0 / 0 / 20 | 9 / 2 / 9 | 0.0 | 0.0 | 0.0 |
| ORD | Tower communications loss | No response (advisor found none that helps) | — | — | 1158 | 0 / 0 / 20 | 7 / 13 / 0 | 0.0 | 0.0 | 0.0 |
| ORD | Regional / total comms collapse | Activate backup communications | −91% | −77% | 9830 | 20 / 0 / 0 | 19 / 1 / 0 | −16.7 | −1.7 | −17.0 |
| ORD | Data-feed outage | No response (advisor found none that helps) | — | — | 1122 | 0 / 0 / 20 | 7 / 13 / 0 | 0.0 | 0.0 | 0.0 |
| ORD | Power failure cascade | Manual coordination procedures | −20% | +17% | 4491 | 9 / 11 / 0 | 3 / 17 / 0 | −1.6 | −0.1 | 0.0 |
| ORD | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 200 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| DFW | Severe weather | No response (advisor found none that helps) | — | — | 171 | 0 / 0 / 20 | 20 / 0 / 0 | 0.0 | 0.0 | 0.0 |
| DFW | Runway closure | No response (advisor found none that helps) | — | — | 146 | 0 / 0 / 20 | 4 / 0 / 16 | 0.0 | 0.0 | 0.0 |
| DFW | Tower communications loss | No response (advisor found none that helps) | — | — | 522 | 0 / 0 / 20 | 7 / 13 / 0 | 0.0 | 0.0 | 0.0 |
| DFW | Regional / total comms collapse | Activate backup communications | −61% | −65% | 9558 | 20 / 0 / 0 | 1 / 19 / 0 | −12.6 | −0.8 | −8.5 |
| DFW | Data-feed outage | No response (advisor found none that helps) | — | — | 676 | 0 / 0 / 20 | 6 / 14 / 0 | 0.0 | 0.0 | 0.0 |
| DFW | Power failure cascade | Manual coordination procedures | −16% | −18% | 4217 | 17 / 3 / 0 | 7 / 13 / 0 | −1.5 | −0.1 | 0.0 |
| DFW | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 207 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| IAH | Severe weather | No response (advisor found none that helps) | — | — | 1049 | 0 / 0 / 20 | 20 / 0 / 0 | 0.0 | 0.0 | 0.0 |
| IAH | Runway closure | No response (advisor found none that helps) | — | — | 700 | 0 / 0 / 20 | 14 / 5 / 1 | 0.0 | 0.0 | 0.0 |
| IAH | Tower communications loss | Activate backup communications | −54% | −56% | 2786 | 16 / 4 / 0 | 0 / 0 / 20 | −5.3 | −1.8 | 0.0 |
| IAH | Regional / total comms collapse | Activate backup communications | −66% | −57% | 12321 | 20 / 0 / 0 | 20 / 0 / 0 | −16.7 | +0.4 | −12.5 |
| IAH | Data-feed outage | Manual coordination procedures | −56% | −49% | 3391 | 15 / 5 / 0 | 0 / 0 / 20 | −6.3 | −1.8 | 0.0 |
| IAH | Power failure cascade | Manual coordination procedures + Activate backup communications | −26% | −21% | 6690 | 16 / 4 / 0 | 0 / 0 / 20 | −4.0 | −0.3 | 0.0 |
| IAH | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 1171 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |
| DTW | Severe weather | No response (advisor found none that helps) | — | — | 926 | 0 / 0 / 20 | 20 / 0 / 0 | 0.0 | 0.0 | 0.0 |
| DTW | Runway closure | No response (advisor found none that helps) | — | — | 211 | 0 / 0 / 20 | 16 / 4 / 0 | 0.0 | 0.0 | 0.0 |
| DTW | Tower communications loss | Activate backup communications | −78% | −75% | 2424 | 16 / 4 / 0 | 0 / 0 / 20 | −5.2 | −1.0 | 0.0 |
| DTW | Regional / total comms collapse | Activate backup communications + Divert long holds | −57% | −56% | 10482 | 20 / 0 / 0 | 19 / 1 / 0 | −14.3 | −0.5 | −8.0 |
| DTW | Data-feed outage | Manual coordination procedures | −67% | −53% | 2750 | 15 / 5 / 0 | 0 / 0 / 20 | −5.9 | −1.1 | 0.0 |
| DTW | Power failure cascade | Ground stop (focus-airport-bound) | −17% | +4% | 7911 | 6 / 14 / 0 | 2 / 18 / 0 | +0.5 | +0.8 | 0.0 |
| DTW | Surface incident / taxiway blockage | No response (advisor found none that helps) | — | — | 376 | 0 / 0 / 20 | 0 / 0 / 20 | 0.0 | 0.0 | 0.0 |

## Weak, mixed or surprising results

- **JFK**: Severe weather: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- **JFK**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **JFK**: Runway closure: AeroFlo's pick (Runway configuration change) looked good on its selection seed (−66%) but its improvement on new seeds is not distinguishable from zero (better in 11 of 20, worse in 9).
- **JFK**: Runway closure: the evaluation median (−7%) is less than half the selection-seed result (−66%).
- **JFK**: Runway closure: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **JFK**: Tower communications loss: AeroFlo and the playbook are not distinguishable (15 better, 4 worse, 1 tied).
- **JFK**: Regional / total comms collapse: AeroFlo's pick worsens arrivals diverted away (airport) on 13 of 20 seeds (higher than no response).
- **JFK**: Data-feed outage: AeroFlo and the playbook are not distinguishable (14 better, 6 worse, 0 tied).
- **JFK**: Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 20 of 20 seeds (lower than no response).
- **JFK**: Power failure cascade: AeroFlo's pick worsens arrivals diverted away (airport) on 20 of 20 seeds (higher than no response).
- **JFK**: Power failure cascade: AeroFlo's pick worsens diversions, all airports (network) on 20 of 20 seeds (higher than no response).
- **JFK**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **LGA**: Severe weather: the advisor found no response that helps; nothing to evaluate.
- **LGA**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **LGA**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **LGA**: Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **LGA**: Regional / total comms collapse: AeroFlo's pick is better on average but worse than no response on 2 of 20 seeds.
- **LGA**: Regional / total comms collapse: the evaluation median (−20%) is less than half the selection-seed result (−53%).
- **LGA**: Regional / total comms collapse: AeroFlo and the playbook are not distinguishable (14 better, 6 worse, 0 tied).
- **LGA**: Regional / total comms collapse: AeroFlo's pick worsens departures 15+ min late (airport) on 14 of 20 seeds (higher than no response).
- **LGA**: Power failure cascade: AeroFlo's pick is better on average but worse than no response on 5 of 20 seeds.
- **LGA**: Power failure cascade: the evaluation median (−4%) is less than half the selection-seed result (−31%).
- **LGA**: Power failure cascade: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **LGA**: Power failure cascade: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 12 of 20 seeds (higher than no response).
- **LGA**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **EWR**: Severe weather: AeroFlo's pick is better on average but worse than no response on 3 of 20 seeds.
- **EWR**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **EWR**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **EWR**: Tower communications loss: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- **EWR**: Tower communications loss: AeroFlo's pick worsens flights operated (airport) on 12 of 20 seeds (lower than no response).
- **EWR**: Regional / total comms collapse: AeroFlo's pick is better on average but worse than no response on 1 of 20 seeds.
- **EWR**: Regional / total comms collapse: the evaluation median (−28%) is less than half the selection-seed result (−75%).
- **EWR**: Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- **EWR**: Power failure cascade: AeroFlo's pick is better on average but worse than no response on 2 of 20 seeds.
- **EWR**: Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 19 of 20 seeds (lower than no response).
- **EWR**: Power failure cascade: AeroFlo's pick worsens arrivals diverted away (airport) on 20 of 20 seeds (higher than no response).
- **EWR**: Power failure cascade: AeroFlo's pick worsens diversions, all airports (network) on 20 of 20 seeds (higher than no response).
- **EWR**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **LAX**: Severe weather: AeroFlo's pick (Runway configuration change) looked good on its selection seed (−56%) but its improvement on new seeds is not distinguishable from zero (better in 13 of 20, worse in 7).
- **LAX**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **LAX**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **LAX**: Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- **LAX**: Data-feed outage: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−85%) but its improvement on new seeds is not distinguishable from zero (better in 12 of 20, worse in 8).
- **LAX**: Data-feed outage: AeroFlo and the playbook are not distinguishable (5 better, 8 worse, 7 tied).
- **LAX**: Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- **LAX**: Power failure cascade: AeroFlo's pick (Manual coordination procedures + Divert long holds) looked good on its selection seed (−19%) but its improvement on new seeds is not distinguishable from zero (better in 3 of 20, worse in 17).
- **LAX**: Power failure cascade: the evaluation median (+17%) is less than half the selection-seed result (−19%).
- **LAX**: Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 20 of 20 seeds (lower than no response).
- **LAX**: Power failure cascade: AeroFlo's pick worsens arrivals diverted away (airport) on 20 of 20 seeds (higher than no response).
- **LAX**: Power failure cascade: AeroFlo's pick worsens diversions, all airports (network) on 20 of 20 seeds (higher than no response).
- **LAX**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **ORD**: Severe weather: the advisor found no response that helps; nothing to evaluate.
- **ORD**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **ORD**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **ORD**: Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 9 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **ORD**: Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- **ORD**: Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- **ORD**: Power failure cascade: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−20%) but its improvement on new seeds is not distinguishable from zero (better in 9 of 20, worse in 11).
- **ORD**: Power failure cascade: the evaluation median (+17%) is less than half the selection-seed result (−20%).
- **ORD**: Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 12 of 20 seeds (lower than no response).
- **ORD**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **DFW**: Severe weather: the advisor found no response that helps; nothing to evaluate.
- **DFW**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DFW**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **DFW**: Tower communications loss: the advisor found no response that helps; nothing to evaluate.
- **DFW**: Data-feed outage: the advisor found no response that helps; nothing to evaluate.
- **DFW**: Power failure cascade: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−16%) but its improvement on new seeds is not distinguishable from zero (better in 17 of 20, worse in 3).
- **DFW**: Power failure cascade: AeroFlo and the playbook are not distinguishable (7 better, 13 worse, 0 tied).
- **DFW**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **IAH**: Severe weather: the advisor found no response that helps; nothing to evaluate.
- **IAH**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **IAH**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **IAH**: Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 14 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **IAH**: Tower communications loss: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- **IAH**: Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **IAH**: Regional / total comms collapse: AeroFlo's pick worsens avg departure delay, all airports (network) on 12 of 20 seeds (higher than no response).
- **IAH**: Regional / total comms collapse: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 11 of 20 seeds (higher than no response).
- **IAH**: Data-feed outage: AeroFlo's pick is better on average but worse than no response on 5 of 20 seeds.
- **IAH**: Data-feed outage: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **IAH**: Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- **IAH**: Power failure cascade: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- **IAH**: Power failure cascade: AeroFlo and the playbook are not distinguishable (0 better, 0 worse, 20 tied).
- **IAH**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.
- **DTW**: Severe weather: the advisor found no response that helps; nothing to evaluate.
- **DTW**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (worse in 20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DTW**: Runway closure: the advisor found no response that helps; nothing to evaluate.
- **DTW**: Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (worse in 16 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DTW**: Tower communications loss: AeroFlo's pick is better on average but worse than no response on 4 of 20 seeds.
- **DTW**: Tower communications loss: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **DTW**: Data-feed outage: AeroFlo's pick (Manual coordination procedures) looked good on its selection seed (−67%) but its improvement on new seeds is not distinguishable from zero (better in 15 of 20, worse in 5).
- **DTW**: Data-feed outage: AeroFlo picked exactly the playbook's response, so the two cannot differ here.
- **DTW**: Data-feed outage: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- **DTW**: Power failure cascade: AeroFlo's pick (Ground stop (focus-airport-bound)) looked good on its selection seed (−17%) but its improvement on new seeds is not distinguishable from zero (better in 6 of 20, worse in 14).
- **DTW**: Power failure cascade: the evaluation median (+4%) is less than half the selection-seed result (−17%).
- **DTW**: Power failure cascade: AeroFlo's pick worsens avg departure delay (airport) on 14 of 20 seeds (higher than no response).
- **DTW**: Power failure cascade: AeroFlo's pick worsens 95th-pct departure delay (airport) on 11 of 20 seeds (higher than no response).
- **DTW**: Power failure cascade: AeroFlo's pick worsens departures 15+ min late (airport) on 11 of 20 seeds (higher than no response).
- **DTW**: Power failure cascade: AeroFlo's pick worsens flights operated (airport) on 11 of 20 seeds (lower than no response).
- **DTW**: Power failure cascade: AeroFlo's pick worsens avg departure delay, all airports (network) on 20 of 20 seeds (higher than no response).
- **DTW**: Power failure cascade: AeroFlo's pick worsens departures 15+ min late, all airports (network) on 16 of 20 seeds (higher than no response).
- **DTW**: Surface incident / taxiway blockage: the advisor found no response that helps; nothing to evaluate.

## Per-airport reports

- [JFK](JFK/README.md): per-policy, per-measure, per-seed results ([CSV](JFK/results.csv), [JSON](JFK/results.json)).
- [LGA](LGA/README.md): per-policy, per-measure, per-seed results ([CSV](LGA/results.csv), [JSON](LGA/results.json)).
- [EWR](EWR/README.md): per-policy, per-measure, per-seed results ([CSV](EWR/results.csv), [JSON](EWR/results.json)).
- [LAX](LAX/README.md): per-policy, per-measure, per-seed results ([CSV](LAX/results.csv), [JSON](LAX/results.json)).
- [ORD](ORD/README.md): per-policy, per-measure, per-seed results ([CSV](ORD/results.csv), [JSON](ORD/results.json)).
- [DFW](DFW/README.md): per-policy, per-measure, per-seed results ([CSV](DFW/results.csv), [JSON](DFW/results.json)).
- [IAH](IAH/README.md): per-policy, per-measure, per-seed results ([CSV](IAH/results.csv), [JSON](IAH/results.json)).
- [DTW](DTW/README.md): per-policy, per-measure, per-seed results ([CSV](DTW/results.csv), [JSON](DTW/results.json)).

## Reproduce

```bash
npm run benchmark -- --seeds 20
```

Deterministic: the same command and code give the same numbers. Outputs: `docs/benchmark/README.md`, `docs/benchmark/airports.json`, `docs/benchmark/airports.csv` and `docs/benchmark/<airport>/`.
