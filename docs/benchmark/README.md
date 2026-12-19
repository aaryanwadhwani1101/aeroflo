# AeroFlo benchmark across detailed airports

> **Internal comparison inside a synthetic model, not real-world evidence, not validation against real airport performance, and not for operational use.** Generated 2026-12-19 by `npm run benchmark -- --seeds 20` with AeroFlo ZIP 2D network model 2.0.0, advisor method 3.0.0, airport profiles 1.0.0, commit d5405d8 (uncommitted changes).

## Design

- **Airports**: JFK, LGA, EWR, LAX, ORD, DFW, IAH, DTW: every airport with a detailed profile in `vendor/zip2d/profiles.js`. Runway layouts are FAA data (FAA NASR airport data (NFDC airport display), effective 11/26/2026 - 12/24/2026); hourly rates, flows, runway-loss shares and surface items are synthetic assumptions.
- **Matched setup**: at every airport, the same 7 disruption templates (lab defaults resolved at that airport; a runway closure closes the runway with the largest modeled loss share), the same policies and the same 20 benchmark seeds (1001–1020).
- **Separate seeds**: AeroFlo screens on seed 11 and chooses on seeds 51–58. It never sees the benchmark seeds.
- **Not controlled**: each airport keeps its own capacity, runway layout, traffic share and neighbours. Only New York has metro neighbours in the network, so only New York airports pass capacity loss to neighbours. Read differences between airports as differences between synthetic profiles, not as findings about real airports.
- **Scopes**: "airport" columns are the focus airport only; "network" columns are all 30 network airports, including the focus airport.

## AeroFlo's choice vs no response, by airport

Changes are the response minus no response, in weighted flight-minutes: negative is better. Where AeroFlo chose no response, the row shows its closest candidate, marked _exploratory_. Percentages are not shown when the no-response score is under 600.

| Airport | Disruption | AeroFlo's choice | No-response score | Selection seed | Validation | Benchmark median (95% interval) | Median % | Improved / worse / unchanged | Verdict | Airport: avg dep delay (min) | Network: avg dep delay (min) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| JFK | Severe weather | Runway configuration change | 4617 | −3492 | −1323 | −2071 (−3130 to −1494) | −48% | 18 / 1 / 1 | Consistently improved in the tested simulations | −6.0 | −0.8 |
| JFK | Runway closure | No response; _exploratory: Runway configuration change_ | 2350 | −2375 | +47 | −134 (−512 to +239) | −7% | 11 / 7 / 2 | Mixed results | −1.7 | −0.2 |
| JFK | Tower communications loss | Activate backup communications | 5171 | −4772 | −4411 | −3852 (−4647 to −3024) | −74% | 20 / 0 / 0 | Consistently improved in the tested simulations | −9.9 | −1.2 |
| JFK | Regional / total comms collapse | Divert long holds + Activate backup communications | 15934 | −9006 | −8647 | −8682 (−10687 to −7147) | −56% | 20 / 0 / 0 | Consistently improved in the tested simulations | −22.7 | −1.5 |
| JFK | Data-feed outage | Manual coordination procedures | 5599 | −5364 | −4619 | −3694 (−4807 to −2737) | −63% | 19 / 0 / 1 | Consistently improved in the tested simulations | −9.8 | −1.3 |
| JFK | Power failure cascade | Manual coordination procedures + Divert long holds | 13572 | −5503 | −4932 | −4041 (−5812 to −2344) | −28% | 20 / 0 / 0 | Consistently improved in the tested simulations | −17.8 | −0.2 |
| JFK | Surface incident / taxiway blockage | No response; _exploratory: Ground stop (focus-airport-bound)_ | 749 | +3171 | +400 | +1106 (+476 to +1980) | +107% | 0 / 19 / 1 | Worsened in the tested simulations | +1.7 | +1.1 |
| LGA | Severe weather | Runway configuration change | 6611 | +678 | −1801 | −2177 (−3351 to −1354) | −33% | 18 / 1 / 1 | Consistently improved in the tested simulations | −7.7 | −0.8 |
| LGA | Runway closure | Runway configuration change | 4416 | +474 | −340 | −875 (−1402 to +70) | −21% | 13 / 6 / 1 | Mixed results | −2.2 | −0.3 |
| LGA | Tower communications loss | Activate backup communications | 7514 | −1232 | −3406 | −3815 (−4970 to −2841) | −49% | 20 / 0 / 0 | Consistently improved in the tested simulations | −10.9 | −1.0 |
| LGA | Regional / total comms collapse | Activate backup communications + Divert long holds | 15770 | −6111 | −10097 | −8027 (−8711 to −6671) | −50% | 20 / 0 / 0 | Consistently improved in the tested simulations | −22.8 | −1.5 |
| LGA | Data-feed outage | Manual coordination procedures | 9336 | −2188 | −4676 | −5136 (−6023 to −4379) | −52% | 20 / 0 / 0 | Consistently improved in the tested simulations | −12.7 | −1.1 |
| LGA | Power failure cascade | No response; _exploratory: Activate backup communications_ | 14360 | −1196 | −96 | +86 (−1031 to +781) | +1% | 7 / 8 / 5 | Mixed results | −1.5 | −0.1 |
| LGA | Surface incident / taxiway blockage | No response; _exploratory: Ground stop (focus-airport-bound)_ | 1646 | +1222 | +824 | +415 (+119 to +1229) | +31% | 3 / 16 / 1 | Worsened in the tested simulations | +0.9 | +0.8 |
| EWR | Severe weather | Runway configuration change | 4439 | −537 | −1439 | −1506 (−2554 to −1005) | −34% | 17 / 2 / 1 | Consistently improved in the tested simulations | −5.2 | −0.6 |
| EWR | Runway closure | Runway configuration change | 2416 | +574 | −133 | −161 (−627 to +186) | −10% | 10 / 7 / 3 | Mixed results | −1.6 | −0.1 |
| EWR | Tower communications loss | Activate backup communications | 5289 | −382 | −1995 | −2696 (−3224 to −1622) | −52% | 19 / 1 / 0 | Consistently improved in the tested simulations | −7.2 | −0.7 |
| EWR | Regional / total comms collapse | Activate backup communications | 15254 | −9595 | −4651 | −4361 (−5378 to −2591) | −28% | 19 / 1 / 0 | Consistently improved in the tested simulations | −9.6 | −1.6 |
| EWR | Data-feed outage | Manual coordination procedures | 6178 | +720 | −2540 | −3464 (−4013 to −1866) | −56% | 18 / 2 / 0 | Consistently improved in the tested simulations | −9.8 | −1.1 |
| EWR | Power failure cascade | Manual coordination procedures + Divert long holds | 13456 | −3967 | −2577 | −3197 (−4242 to −2241) | −24% | 18 / 2 / 0 | Consistently improved in the tested simulations | −17.6 | −0.1 |
| EWR | Surface incident / taxiway blockage | No response; _exploratory: Ground stop (focus-airport-bound)_ | 824 | +447 | +526 | +1361 (+399 to +2029) | +101% | 1 / 19 / 0 | Worsened in the tested simulations | +1.5 | +1.0 |
| LAX | Severe weather | Runway configuration change | 527 | −256 | −273 | −87 (−280 to +297) | not shown (small baseline) | 11 / 7 / 2 | Mixed results | −0.5 | −0.1 |
| LAX | Runway closure | No response; _exploratory: Runway configuration change_ | 170 | +7 | 0 | 0 (0 to 0) | not shown (small baseline) | 0 / 3 / 17 | No meaningful improvement over no response | 0 | 0 |
| LAX | Tower communications loss | Activate backup communications | 1190 | +221 | −1190 | −263 (−974 to +1890) | −22% | 12 / 8 / 0 | Mixed results | −1.5 | −0.3 |
| LAX | Regional / total comms collapse | Activate backup communications | 12060 | −8056 | −7851 | −8355 (−8785 to −7806) | −69% | 20 / 0 / 0 | Consistently improved in the tested simulations | −17.5 | −1.6 |
| LAX | Data-feed outage | Manual coordination procedures | 1495 | −1642 | −1439 | −893 (−1366 to +767) | −69% | 12 / 8 / 0 | Mixed results | −2.2 | −0.5 |
| LAX | Power failure cascade | No response; _exploratory: Manual coordination procedures + Ground stop (focus-airport-bound)_ | 8518 | −1649 | −4 | −204 (−1163 to +1056) | −2% | 9 / 8 / 3 | Mixed results | −1.5 | +0.8 |
| LAX | Surface incident / taxiway blockage | No response; _exploratory: Ground stop (focus-airport-bound)_ | 186 | +2463 | +273 | +483 (+227 to +1054) | not shown (small baseline) | 0 / 20 / 0 | Worsened in the tested simulations | +0.8 | +1.0 |
| ORD | Severe weather | No response; _exploratory: Runway configuration change_ | 211 | +1169 | +750 | +1645 (−45 to +2352) | not shown (small baseline) | 5 / 12 / 3 | Worsened in the tested simulations | −0.1 | −0.1 |
| ORD | Runway closure | No response; _exploratory: Increase spacing_ | 139 | −1 | +7 | +191 (+7 to +1652) | not shown (small baseline) | 0 / 10 / 10 | Worsened in the tested simulations | 0 | 0 |
| ORD | Tower communications loss | Activate backup communications | 1158 | +58 | −772 | −372 (−800 to +772) | −68% | 13 / 7 / 0 | Mixed results | −1.7 | −0.7 |
| ORD | Regional / total comms collapse | Activate backup communications | 9830 | −8755 | −8666 | −7472 (−8741 to −7224) | −77% | 20 / 0 / 0 | Consistently improved in the tested simulations | −16.7 | −1.7 |
| ORD | Data-feed outage | Manual coordination procedures | 1122 | +762 | −623 | −508 (−1195 to +1038) | −66% | 13 / 6 / 1 | Mixed results | −2.6 | −1.1 |
| ORD | Power failure cascade | Manual coordination procedures | 4491 | −788 | −851 | +616 (−1004 to +1838) | +17% | 9 / 11 / 0 | Worsened in the tested simulations | −1.6 | −0.1 |
| ORD | Surface incident / taxiway blockage | No response; _exploratory: Increase spacing_ | 200 | +364 | +59 | +38 (+30 to +532) | not shown (small baseline) | 0 / 8 / 12 | No meaningful improvement over no response | +0.1 | 0 |
| DFW | Severe weather | No response; _exploratory: Runway configuration change_ | 171 | +1667 | −3 | −7 (−19 to +488) | not shown (small baseline) | 2 / 8 / 10 | No meaningful improvement over no response | 0 | 0 |
| DFW | Runway closure | No response; _exploratory: Increase spacing_ | 146 | +484 | +5 | +12 (+3 to +477) | not shown (small baseline) | 0 / 7 / 13 | No meaningful improvement over no response | 0 | 0 |
| DFW | Tower communications loss | Activate backup communications | 522 | +237 | −246 | −260 (−411 to +748) | not shown (small baseline) | 13 / 7 / 0 | Mixed results | −0.9 | −0.4 |
| DFW | Regional / total comms collapse | Activate backup communications | 9558 | −5399 | −5888 | −6082 (−6319 to −5390) | −65% | 20 / 0 / 0 | Consistently improved in the tested simulations | −12.6 | −0.8 |
| DFW | Data-feed outage | Manual coordination procedures | 676 | +1556 | −443 | −324 (−523 to +1568) | −60% | 14 / 6 / 0 | Mixed results | −1.4 | −0.6 |
| DFW | Power failure cascade | Manual coordination procedures + Activate backup communications | 4217 | +148 | −752 | −725 (−1167 to −546) | −21% | 17 / 3 / 0 | Mixed results | −2.1 | −0.1 |
| DFW | Surface incident / taxiway blockage | No response; _exploratory: Increase spacing_ | 207 | +2043 | +150 | +44 (+16 to +966) | not shown (small baseline) | 0 / 9 / 11 | No meaningful improvement over no response | +0.1 | 0 |
| IAH | Severe weather | Runway configuration change | 1049 | +3579 | −140 | +177 (−261 to +1502) | +14% | 8 / 10 / 2 | Worsened in the tested simulations | −1.1 | −0.4 |
| IAH | Runway closure | No response; _exploratory: Runway configuration change_ | 700 | +32 | −4 | +206 (0 to +2093) | +45% | 0 / 12 / 8 | Worsened in the tested simulations | −0.1 | −0.1 |
| IAH | Tower communications loss | Activate backup communications | 2786 | −958 | −1876 | −1330 (−1992 to −828) | −56% | 16 / 4 / 0 | Mixed results | −5.3 | −1.8 |
| IAH | Regional / total comms collapse | Activate backup communications | 12321 | −6705 | −7461 | −7000 (−7360 to −6478) | −57% | 20 / 0 / 0 | Consistently improved in the tested simulations | −16.7 | +0.4 |
| IAH | Data-feed outage | Manual coordination procedures | 3391 | −1183 | −1426 | −1437 (−2002 to −367) | −49% | 15 / 4 / 1 | Mixed results | −6.3 | −1.8 |
| IAH | Power failure cascade | Manual coordination procedures + Activate backup communications | 6690 | −1137 | −2106 | −1287 (−1721 to −192) | −21% | 14 / 3 / 3 | Mixed results | −4.0 | −0.3 |
| IAH | Surface incident / taxiway blockage | No response; _exploratory: Increase spacing_ | 1171 | +1525 | +180 | +551 (+127 to +1587) | +58% | 0 / 20 / 0 | Worsened in the tested simulations | +0.4 | +0.2 |
| DTW | Severe weather | No response; _exploratory: Divert long holds_ | 926 | +924 | 0 | 0 (0 to 0) | 0% | 2 / 4 / 14 | No meaningful improvement over no response | 0 | 0 |
| DTW | Runway closure | No response; _exploratory: Runway configuration change_ | 211 | +3255 | +41 | +644 (+20 to +1074) | not shown (small baseline) | 1 / 13 / 6 | Worsened in the tested simulations | 0 | 0 |
| DTW | Tower communications loss | Activate backup communications | 2424 | −3025 | −2069 | −2028 (−2583 to −1328) | −75% | 16 / 4 / 0 | Mixed results | −5.2 | −1.0 |
| DTW | Regional / total comms collapse | Activate backup communications | 10482 | −5864 | −4803 | −4748 (−5382 to −3776) | −49% | 20 / 0 / 0 | Consistently improved in the tested simulations | −10.2 | −0.2 |
| DTW | Data-feed outage | Manual coordination procedures | 2750 | −2853 | −1920 | −1449 (−2047 to −229) | −53% | 15 / 5 / 0 | Mixed results | −5.9 | −1.1 |
| DTW | Power failure cascade | Activate backup communications + Manual coordination procedures | 7911 | −1927 | −752 | −1313 (−1729 to −459) | −14% | 16 / 2 / 2 | Consistently improved in the tested simulations | −2.2 | 0 |
| DTW | Surface incident / taxiway blockage | No response; _exploratory: Increase spacing_ | 376 | +3405 | +403 | +493 (+223 to +851) | not shown (small baseline) | 0 / 19 / 1 | Worsened in the tested simulations | +0.3 | +0.1 |

## Weak, mixed or surprising results

- **JFK**: Severe weather: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- **JFK**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **JFK**: Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Mixed results" on the benchmark seeds (11 of 20 seeds improved, 7 got worse).
- **JFK**: Regional / total comms collapse: AeroFlo's choice makes arrivals diverted away (airport) worse on 13 of 20 seeds.
- **JFK**: Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 9 seeds, worse on 4, about equal on 7).
- **JFK**: Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 20 of 20 seeds.
- **JFK**: Power failure cascade: AeroFlo's choice makes arrivals diverted away (airport) worse on 20 of 20 seeds.
- **JFK**: Power failure cascade: AeroFlo's choice makes diversions, all airports (network) worse on 20 of 20 seeds.
- **JFK**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 19 got worse).
- **LGA**: Severe weather: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- **LGA**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **LGA**: Runway closure: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 6 got worse).
- **LGA**: Runway closure: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **LGA**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **LGA**: Regional / total comms collapse: AeroFlo's choice makes arrivals diverted away (airport) worse on 17 of 20 seeds.
- **LGA**: Regional / total comms collapse: AeroFlo's choice makes diversions, all airports (network) worse on 12 of 20 seeds.
- **LGA**: Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 14 seeds, worse on 5, about equal on 1).
- **LGA**: Power failure cascade: AeroFlo chose no response. Its closest candidate (Activate backup communications) came out as "Mixed results" on the benchmark seeds (7 of 20 seeds improved, 8 got worse).
- **LGA**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (3 of 20 seeds improved, 16 got worse).
- **EWR**: Severe weather: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- **EWR**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **EWR**: Runway closure: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (10 of 20 seeds improved, 7 got worse).
- **EWR**: Runway closure: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **EWR**: Runway closure: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- **EWR**: Tower communications loss: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- **EWR**: Tower communications loss: AeroFlo and the playbook are not distinguishable (AeroFlo better on 4 seeds, worse on 10, about equal on 6).
- **EWR**: Tower communications loss: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- **EWR**: Regional / total comms collapse: AeroFlo's choice improved the score overall but made it worse on 1 of 20 seeds.
- **EWR**: Regional / total comms collapse: AeroFlo and the playbook are not distinguishable (AeroFlo better on 14 seeds, worse on 3, about equal on 3).
- **EWR**: Data-feed outage: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- **EWR**: Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **EWR**: Power failure cascade: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- **EWR**: Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 19 of 20 seeds.
- **EWR**: Power failure cascade: AeroFlo's choice makes arrivals diverted away (airport) worse on 20 of 20 seeds.
- **EWR**: Power failure cascade: AeroFlo's choice makes diversions, all airports (network) worse on 20 of 20 seeds.
- **EWR**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (1 of 20 seeds improved, 19 got worse).
- **LAX**: Severe weather: AeroFlo chose Runway configuration change, but the benchmark verdict is "Mixed results" (11 of 20 seeds improved, 7 got worse).
- **LAX**: Severe weather: the median no-response score is only 527 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **LAX**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **LAX**: Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 3 got worse).
- **LAX**: Runway closure: the median no-response score is only 170 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **LAX**: Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (12 of 20 seeds improved, 8 got worse).
- **LAX**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **LAX**: Tower communications loss: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- **LAX**: Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (12 of 20 seeds improved, 8 got worse).
- **LAX**: Data-feed outage: AeroFlo and the playbook are not distinguishable (AeroFlo better on 3 seeds, worse on 5, about equal on 12).
- **LAX**: Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- **LAX**: Power failure cascade: AeroFlo chose no response. Its closest candidate (Manual coordination procedures + Ground stop (focus-airport-bound)) came out as "Mixed results" on the benchmark seeds (9 of 20 seeds improved, 8 got worse).
- **LAX**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Ground stop (focus-airport-bound)) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 20 got worse).
- **LAX**: Surface incident / taxiway blockage: the median no-response score is only 186 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **ORD**: Severe weather: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (5 of 20 seeds improved, 12 got worse).
- **ORD**: Severe weather: the median no-response score is only 211 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **ORD**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **ORD**: Runway closure: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 10 got worse).
- **ORD**: Runway closure: the median no-response score is only 139 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **ORD**: Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 7 got worse).
- **ORD**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **ORD**: Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 6 got worse).
- **ORD**: Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **ORD**: Power failure cascade: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Worsened in the tested simulations" (9 of 20 seeds improved, 11 got worse).
- **ORD**: Power failure cascade: AeroFlo's choice makes flights operated (airport) worse on 12 of 20 seeds.
- **ORD**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 8 got worse).
- **ORD**: Surface incident / taxiway blockage: the median no-response score is only 200 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **DFW**: Severe weather: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "No meaningful improvement over no response" on the benchmark seeds (2 of 20 seeds improved, 8 got worse).
- **DFW**: Severe weather: the median no-response score is only 171 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **DFW**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DFW**: Runway closure: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 7 got worse).
- **DFW**: Runway closure: the median no-response score is only 146 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **DFW**: Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (13 of 20 seeds improved, 7 got worse).
- **DFW**: Tower communications loss: the median no-response score is only 522 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **DFW**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DFW**: Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (14 of 20 seeds improved, 6 got worse).
- **DFW**: Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DFW**: Power failure cascade: AeroFlo chose Manual coordination procedures + Activate backup communications, but the benchmark verdict is "Mixed results" (17 of 20 seeds improved, 3 got worse).
- **DFW**: Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DFW**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "No meaningful improvement over no response" on the benchmark seeds (0 of 20 seeds improved, 9 got worse).
- **DFW**: Surface incident / taxiway blockage: the median no-response score is only 207 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **IAH**: Severe weather: AeroFlo chose Runway configuration change, but the benchmark verdict is "Worsened in the tested simulations" (8 of 20 seeds improved, 10 got worse).
- **IAH**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **IAH**: Severe weather: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- **IAH**: Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 12 got worse).
- **IAH**: Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (12 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **IAH**: Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (16 of 20 seeds improved, 4 got worse).
- **IAH**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **IAH**: Regional / total comms collapse: AeroFlo's choice makes avg departure delay, all airports (network) worse on 11 of 20 seeds.
- **IAH**: Regional / total comms collapse: AeroFlo's choice makes departures 15+ min late, all airports (network) worse on 11 of 20 seeds.
- **IAH**: Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (15 of 20 seeds improved, 4 got worse).
- **IAH**: Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **IAH**: Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- **IAH**: Power failure cascade: AeroFlo chose Manual coordination procedures + Activate backup communications, but the benchmark verdict is "Mixed results" (14 of 20 seeds improved, 3 got worse).
- **IAH**: Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **IAH**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 20 got worse).
- **DTW**: Severe weather: AeroFlo chose no response. Its closest candidate (Divert long holds) came out as "No meaningful improvement over no response" on the benchmark seeds (2 of 20 seeds improved, 4 got worse).
- **DTW**: Severe weather: the playbook (Ground delay program) makes the score worse than doing nothing in this model (20 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DTW**: Runway closure: AeroFlo chose no response. Its closest candidate (Runway configuration change) came out as "Worsened in the tested simulations" on the benchmark seeds (1 of 20 seeds improved, 13 got worse).
- **DTW**: Runway closure: the median no-response score is only 211 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.
- **DTW**: Runway closure: the playbook (Runway configuration change) makes the score worse than doing nothing in this model (13 of 20 seeds). Check whether the modeled response is realistic before reading this as a finding.
- **DTW**: Tower communications loss: AeroFlo chose Activate backup communications, but the benchmark verdict is "Mixed results" (16 of 20 seeds improved, 4 got worse).
- **DTW**: Tower communications loss: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DTW**: Data-feed outage: AeroFlo chose Manual coordination procedures, but the benchmark verdict is "Mixed results" (15 of 20 seeds improved, 5 got worse).
- **DTW**: Data-feed outage: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DTW**: Data-feed outage: AeroFlo's choice makes flights operated (airport) worse on 11 of 20 seeds.
- **DTW**: Power failure cascade: AeroFlo's choice improved the score overall but made it worse on 2 of 20 seeds.
- **DTW**: Power failure cascade: AeroFlo chose exactly the playbook's response, so the two cannot differ here.
- **DTW**: Surface incident / taxiway blockage: AeroFlo chose no response. Its closest candidate (Increase spacing) came out as "Worsened in the tested simulations" on the benchmark seeds (0 of 20 seeds improved, 19 got worse).
- **DTW**: Surface incident / taxiway blockage: the median no-response score is only 376 weighted flight-minutes, so there is little disruption to reduce and percentages are not shown.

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

Deterministic: the same command and code give the same numbers. One process per airport (45 s wall time here). Outputs: `docs/benchmark/README.md`, `docs/benchmark/airports.json`, `docs/benchmark/airports.csv` and `docs/benchmark/<airport>/`. The website shows the same files at `/research`.
