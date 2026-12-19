# External validation plan

**Status: first check done on 19 December 2026, and the model did not pass.** See the [result](validation/README.md). It covered ordinary and bad-weather days at JFK and LAX, with the rules written first in [`validation-protocol.json`](../research/validation-protocol.json). This page is the wider plan. It contains no results, and most of it is still to do.

## The question

Do AeroFlo's delays behave like real ones in shape and size, on ordinary days and on disrupted days?

This plan can't answer whether a recommended response would work at a real airport. See [what this can't show](#what-this-cant-show).

## Public sources

| Source | Use it for | Watch out for |
| --- | --- | --- |
| [Airline on-time performance](https://www.transtats.bts.gov/DatabaseInfo.asp?QO_VQ=EFD), Bureau of Transportation Statistics | Departure delay by airport and hour, cancellations, reported causes | Reporting airlines' domestic flights only, so cargo, private and most international flights are missing. Reporting rules change over time, so check the field list for each year |
| [OPSNET delays](https://www.aspm.faa.gov/aspmhelp/index/OPSNET__Delays.html), FAA | Air traffic control delays by cause: weather, volume, runway, equipment | Counts only delays of 15 minutes or more. Causes are assigned by people |
| [Airport capacity profiles](https://www.faa.gov/airports/planning_capacity/profiles), FAA | Hourly rates in good and poor weather | Depend on the runway layout and the year. JFK's is from 2014 |
| [Airport weather observations](https://mesonet.agron.iastate.edu/request/download.phtml), Iowa Environmental Mesonet | Sorting days by weather before looking at delays | Little quality control. Weather at the airport misses storms along the route |

Check access and reuse terms before downloading. We have not confirmed whether every FAA report is open without an account.

## What can and can't be compared

| AeroFlo | Real counterpart | Comparable? |
| --- | --- | --- |
| Hourly rate | Capacity profile rate | Yes, for the same runway layout and weather |
| Average and 95th-percentile departure delay | On-time performance departure delay | Roughly. Real delay includes airline causes that AeroFlo leaves out |
| How delay rises and falls during a disruption | Delay by hour on matched days | Yes, for shape |
| Airborne holding, ground delay | OPSNET categories | Only in direction, because of the 15-minute rule |
| Disruption score | None | No. It is this project's own measure |
| Risk index | None | No |
| Effect of a response | None in aggregate data | No. Records show one outcome, not what would have happened otherwise |

## Steps

1. **Write down the tests and pass marks first,** and commit them before downloading anything. Example: "the hour with the most delay is within one hour of the real one at 6 of 8 airports".
2. **Choose days by weather, not by delay.** Choosing days because they had big delays would make the test circular.
3. **Split the months.** Use some for tuning and hold the rest back.
4. **Check the inputs.** Replace assumed hourly rates with sourced ones, record the source, raise the model version and rerun both studies.
5. **Check ordinary days,** then disrupted days: peak, total and recovery time.
6. **Report everything,** including airports where the model fails.
7. **Ask for review** by someone who works in airport or air traffic operations, and someone who knows statistics.

## What this can't show

- That a response would help at a real airport. That needs comparable days with and without it, or expert judgement.
- That the model is safe to use operationally.
- That airports can be ranked.
