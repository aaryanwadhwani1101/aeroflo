# Research workflow

AeroFlo's results are conditional on a synthetic model. Three tools in this repository help you test how much they depend on it. None of them compares the model with real operations.

| Question | Tool | Output |
|---|---|---|
| Does a result depend on the particular synthetic traffic day? | In-app evaluation seeds (16 by default, 101–116; the choice itself is made on seeds 11 and 51–58) and `npm run benchmark` (20 held-out seeds, 1001–1020) | [`docs/benchmark/`](../docs/benchmark/) |
| Does it depend on how the score weights holding, diversions and missing flights? | In-app weight check (27 tested combinations; a small grid, not general robustness) | Impact card and lab |
| Does it depend on the model's own assumptions? | `npm run sensitivity` | [`docs/research/`](../docs/research/) |

## Files here

- [`assumptions.json`](assumptions.json): every uncertain modelling assumption the sweep varies, with its default (which must match `ASSUME` in [`vendor/zip2d/engine.js`](../vendor/zip2d/engine.js)) and a low–high range. Each entry says why its range was chosen. **The ranges are illustrative and not expert-reviewed.** Replacing them with ranges reviewed by aviation experts, each with a source, is the first research task.
- [`hypotheses.json`](hypotheses.json): hypotheses written down before the sweep was run. The sweep records a hash of this file, so later edits are visible.

Both studies are shown on the website at `/research`, which reads the files in `docs/` directly. `scripts/build-research.mjs` copies them for download.

## Adding a detailed airport

The December 2026 review added none. A detailed airport needs a profile with flows, an hourly rate and runway-loss shares. Only the runway layouts could be sourced (FAA NASR), so another airport would add unsourced values without testing anything new. The more useful step is expert review of the eight existing profiles. An airport is ready to add when its runway data has been extracted to `airport-sources/`, its synthetic values are labelled in `vendor/zip2d/profiles.js`, `npm test` passes, and both studies have been re-run.

## Suggested protocol for a student project

1. **Review the assumptions.** With an aviation-operations advisor, set a defensible range for each parameter in `assumptions.json` and add a `source` field to each one. Add parameters if the advisor thinks something important is fixed. Each new parameter needs a matching default in `ASSUME` and must be used by the engine.
2. **Pre-register.** Add your hypotheses to `hypotheses.json` with a new id and today's date, and commit before running anything. Keep the existing ones; never edit a hypothesis after seeing results. Supported tests are `improves`, `beatsPlaybook` and `pickStable`.
3. **Run.** For example: `npm run sensitivity -- --samples 64 --seeds 6`, which runs every detailed airport (or add `--focus LAX` for one). Each run takes several minutes. Commit the outputs together with the commit they name.
4. **Report.** For each disruption, report how stable the recommendation is, the spread of its effect, and which assumptions drive it. Report every hypothesis, including those not supported. Say plainly that this is a sensitivity analysis of a synthetic model.
5. **Extend (optional).** Vary disruption timing and severity alongside the assumptions. Compare more policies, for example a smarter playbook. Or test whether the in-app evaluation-seed result predicts which picks survive the sweep.
