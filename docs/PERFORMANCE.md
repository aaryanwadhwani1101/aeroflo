# Long-session performance

Measured on 19 December 2026 on an Apple M4 laptop, in headless Chromium, with `npm run soak`.

## What was wrong

| Cause | Confirmed by | Fix |
| --- | --- | --- |
| Simulations ran on the same thread that draws the map and answers clicks | Main thread 98–100% busy during analyses | They run in a background worker ([`jobs.js`](../vendor/zip2d/jobs.js)). Browsers without workers use the same code in short slices |
| The whole map was redrawn on every frame, even behind another panel | About 25 ms of drawing per frame, and 95% of a CPU core with the lab open | The ground is kept as a picture and reused. Behind a panel the map redraws once a second |
| An eight-airport comparison kept running after you switched airport | Job still active after the switch | Switching cancels it and says so |
| Old alert records, task lists and assistant context could survive an airport switch | Reproduced, then covered by tests | Cleared at the switch. Messages for another airport are ignored |

The app was slow from the start of heavy use, not only after a long time: the first and last cycles of the "before" run were about equally slow. Duplicate animation loops and leaking listeners were suspected and **not** found.

## Results

**A slower computer** (page slowed 4 times, about 15 minutes of switching, comparing, saving and fast playback):

| | Before | After |
| --- | --- | --- |
| Work cycles finished | 10 in 15.6 min | 40 in 15.2 min |
| Frames per second: playback / comparing / switching views / 300× speed | 8.7 / 7.3 / 10.5 / 7.8 | 55.7 / 41.6 / 34.5 / 21.3 |
| Time to answer a click while comparing (median, 95th percentile) | 248 ms, 264 ms | 32 ms, 48 ms |
| Time to answer a click at high speed (median, 95th percentile) | 232 ms, 536 ms | 136 ms, 240 ms |
| Page memory, first and last cycle | 8.2 and 12.0 MB | 7.9 and 12.2 MB |
| Event listeners, first and last cycle | 265 and 265 | 268 and 268 |
| Errors | 0 | 0 |

After the fix, memory rose for about 30 cycles and then stayed near 12 MB (worker: 2.8 MB at most). Remembered simulation days stop at 3,000.

**With the airport overview, quick scenarios and importing added** (same slowed-down session, 15 minutes, final build):

| | Result |
| --- | --- |
| Work cycles finished | 51 in 15 min |
| Frames per second: playback / comparing / switching views / 300× speed | 58.2 / 50.8 / 46.5 / 34.8 |
| Time to answer a click while comparing (median, 95th percentile) | 32 ms, 40 ms |
| Time to answer a click at high speed (median, 95th percentile) | 112 ms, 120 ms |
| Page memory, first and last cycle | 8.9 and 13.2 MB (highest 13.4 MB) |
| Event listeners, first and last cycle | 275 and 273 |
| Errors | 0 |

These numbers are better than the earlier "after" run mainly because less was running on the laptop. They show that the new panels did not slow the app down, not that they made it faster. Memory grew by about 0.4 MB over the last 25 cycles, so a session of several hours has not been ruled out as a problem. The session keeps the overview open but does not import files.

**At normal speed** (about one minute):

| | Before | After |
| --- | --- | --- |
| Frames per second: playback / comparing / switching views / high speed | 31 / 23 / 35 / 32 | 60 / 59 / 59 / 58 |
| Main thread busy during playback | 100% | 4% |
| First response analysis | 0.9 s | 0.7 s |
| Eight-airport comparison | 4.5 s | 1.8–2.6 s |

## Nothing was made faster by calculating less

Seeds, sample sizes and the order of calculations are unchanged. Tests check that the worker gives the same numbers as the code behind the published studies, and the same numbers as the fallback.

## Limits of these measurements

- The 4× slowdown applies to the page but not to the worker, so calculation times are compared only at normal speed.
- Other work, including test runs, ran on the laptop during the "before" and first "after" runs. Treat differences of a few percent as noise.
- The first 15-minute "after" run used a build from just before the last small fixes (label positions, renaming and wording). The one-minute run used the final code.
- One laptop and one browser engine were tested, not real phones, Safari or Firefox.
- At 300× speed on a slow computer the page still falls to about 21 frames per second.

## Run it again

```bash
npm run build
npm run soak                          # 15 minutes, normal speed
npm run soak -- --slow 4              # a slower computer
npm run soak -- --minutes 1           # quick check
```
