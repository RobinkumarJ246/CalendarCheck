# CalendarCheck · Codex evidence pack

**Build date** 15 December 2026, India Standard Time

**Entry** CalendarCheck v1.0.0, solo Build with Codex Challenge project

**Owner instruction** “Okay let's build CalendarCheck from scratch in one shot. Make it competition-ready with tests, the demo, runnable release, AGENTS.md and the full Codex evidence pack. Keep it local until I approve the push.”

## Reproduce the proof

From the release folder with Node.js 24 or newer:

```sh
npm test
npm run demo
npm run release:check
npm run release:check -- build/demo/broken-observed.json
```

Open `build/demo/index.html`. The last command should exit with code 1. Running the normal release check again should exit with code 0.

## Eight lifecycle stages

| Stage | Codex work and decision | Evidence a reviewer can inspect |
| --- | --- | --- |
| Understand | Used the previously observed off-by-one scheduling symptom to define the user problem. Kept the workshop deployment and its records out of this new project. Distinguish a calendar date from an instant. | [Problem and acceptance criteria](../docs/design.md), Git commit `76414bc` |
| Plan | Defined the before-and-after proof first. Chose a JSON contract and a separate observed-data file so the same bug cannot silently define its own expected result. Scoped to a dependency-free local CLI and report. | [Design](../docs/design.md), [contributor instructions](../AGENTS.md), `76414bc` |
| Build | Used Codex file edits to implement the comparator, validation, CLI and local HTML. The synthetic adapter preserves calendar dates and converts instants by zone. The broken implementation remains runnable. | [Checker](../src/check.mjs), [demo adapter](../demo/capture.mjs), `28fe7e4` |
| Test | Used the shell to run 8 tests covering baseline, corrected output, time zone semantics, missing and duplicate rows, invalid dates and zones, report text, and actual CLI exit codes. The six demo cases cover 18 case-zone pairs. | [Tests](../test/calendarcheck.test.mjs), [local results](#observed-results), `8bcd46f` |
| Review | Checked whether a genuine timestamp would be falsely flagged, whether missing observations could pass, and whether the checker accidentally reused the renderer to build expected dates. Tested artifacts through the CLI. Reviewed the report in Chromium at desktop and narrow widths. | [Review record](#review-record), [fixture](../demo/contract.json) |
| Document | Used Codex to write runnable instructions, exit codes, an adapter example and limitations. Compared the documentation commands with the executed commands. | [README](../README.md), `8bcd46f` |
| Ship | Prepared a local Git archive with source, README, tests, this pack, CI configuration and contributor instructions. The release is usable with the stated Node version without installing npm dependencies. The owner reserved publication approval. | Local v1.0.0 archive and checksum next to the release. |
| Automate | Added a Windows and Linux CI workflow. Exercised the same release check locally with the broken and fixed captures. The workflow runs tests, verifies the fixed capture, and checks that the known regression is rejected. | [Release check](../scripts/release-check.mjs), [workflow](../.github/workflows/calendarcheck.yml), `8bcd46f` |

## Decision and session log

The table records actual project activity. Commit times come from Git. Exact per-message times, reasoning effort settings, and token counts were unavailable in the tools used. The reported build model is **gpt-6.2-sol**. This build used one model and did not rely on an in-app model selection or effort change. Shell, browser and repository operations provided independent checks for the key claims.

| Time or ordering | Prompt, decision or result | Codex capability |
| --- | --- | --- |
| Before implementation | Owner asked to research the contest and recommend one project. Codex read the judging rubric, browser workshop slides and submission form. The plan used a failing calendar-day example with a legitimate instant as a control. | Web research and browser inspection |
| Start of implementation | Owner gave the build instruction quoted above. Codex reported that it would record the original failure and keep the build and release local. | Workspace inventory and planning |
| 18:13:43 IST | The first local commit preserved the baseline. Los Angeles displayed December 31 for January 1. UTC and Kolkata displayed January 1. The baseline intentionally exited 1. | Local files, shell verification and Git |
| 18:15:39 IST | The checker and demo produced 15/18 for the original renderer and 18/18 for the corrected implementation. The capture and expectation are separate files. | File editing, synthetic fixtures and CLI execution |
| 18:17:16 IST | The test command passed 8/8. The release command exited 0 with the fixed capture, 1 with the broken capture, then 0 with the fixed capture again. | Automated tests, release gate and Git |
| Following the test commit | The HTML report rendered 36 rows with three mismatches and made zero resource requests. An initial layout assertion mistakenly compared the scroll width with a viewport width that included the scrollbar. The follow-up compared document client and scroll widths. Both matched at each viewport, with only the table overflowing at narrow width as intended. | Browser rendering and correction of the verification check |
| Packaging | Used local Git to prepare the runnable release and a fresh extraction to verify the shipped files and commands. The project has no configured remote. | Archive, integrity check and release smoke test |

This pack is a task-scoped record, not a raw chat export. It preserves the build request, decisions, observable results and commit times. It excludes unrelated conversations, customer or employer information, private account settings and unavailable telemetry.

## Observed results

| Evidence | Result on Windows with Node.js 24.19.0 |
| --- | --- |
| Original baseline | Los Angeles displayed `2026-12-31` for `2027-01-01`. UTC and Kolkata matched. Exit 1. |
| Before demo | 15/18 pass, 3 mismatches, 0 missing |
| After demo | 18/18 pass, 0 mismatches, 0 missing |
| CLI with invalid JSON | Exit 2, verified by the integration test |
| Unit and integration suite | 8 passed, 0 failed |
| Release check | Fixed capture exit 0. Broken capture exit 1. |
| Browser rendering | Two result sections, 36 rows, 3 mismatches, no external requests; verified at 1280 px and 360 px |

## Review record

- **False positives.** The same UTC instant can legitimately fall on different local dates. A dedicated test covers it, plus observations before and after a daylight saving offset change.
- **Silent omissions.** Missing observations are explicit failures. Extra or duplicate rows raise input errors. The release gate treats both outcomes as failures.
- **Invalid dates.** Impossible dates and malformed instants fail validation. The checker compares canonical strings and keeps display formatting outside the contract.
- **Reproducibility.** Six synthetic cases cover three zones. No clock, account, external app, uploads, or remote development setup is required.
- **Scope and limitations.** The comparison is an assertion about provided observations. It does not automatically extract dates from arbitrary websites. GitHub Actions is included for later publication. Local verification ran on Windows, and no hosted CI run is claimed.

## Contest sources

- [GeeksforGeeks judging and submission requirements](https://www.geeksforgeeks.org/build-with-codex-access-code)
- [Official submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)
