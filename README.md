# CalendarCheck

Catch a calendar day that changes when the viewer changes time zones. CalendarCheck compares a declared date contract with independently captured output and can block a release when they disagree.

**Example.** An appointment for January 1, 2027 can appear as December 31, 2026 in Los Angeles if the renderer converts a date-only value into a UTC instant and then displays it locally. A real timestamp just after midnight UTC can legitimately display as December 31 there. The synthetic demo includes both cases.

## Try it locally

Requires Node.js 24 or later. There are no third-party packages to install.

```sh
npm run demo
npm test
npm run release:check
```

Open `build/demo/index.html` to compare the broken and corrected renderers. The broken renderer should pass 15 of 18 checks. The corrected version should pass all 18. The sample spans Los Angeles, UTC, and Kolkata, and includes New Year, leap day, and instants around a daylight saving transition.

To see a release blocked by the same checker:

```sh
npm run release:check -- build/demo/broken-observed.json
```

This exits with status `1`. The normal release check uses the corrected capture and exits with status `0`.

## Check your own app

```sh
node bin/calendarcheck.mjs check --contract demo/contract.json --observed build/demo/fixed-observed.json --json build/my-result.json --html build/my-report.html
```

Start with [the sample contract](demo/contract.json). Write the expected calendar days independently of your app, then record what your app actually displayed in a separate observations file. Convert its display format to ISO calendar dates in your adapter.

```json
{
  "version": 1,
  "observations": [
    {"id": "new-year-appointment", "zone": "America/Los_Angeles", "date": "2026-12-31"}
  ]
}
```

Every case and zone in the contract needs an observation. Case and zone names must match exactly. Use `calendar-date` when the calendar day must stay the same, or `instant` with a UTC timestamp and an explicit expected day for each zone. The checker accepts named zones and normalized date strings. It does not operate a browser or infer a date from UI labels.

| Exit | Meaning |
| --- | --- |
| 0 | All dates matched |
| 1 | At least one date differed or was missing |
| 2 | Invalid input, invalid command, or file error |

The demo captures an original renderer locally. There are no customer records, accounts, telemetry, hosted services, or external calls in the CLI and reports. See the [design notes](docs/design.md) and [Codex evidence pack](evidence/CODEX-EVIDENCE.md).
