# Understand and plan

A scheduling list can show the previous day even while its filter and record details still refer to the selected date. A similar error appeared during workshop QA. This repository uses an original, synthetic example with no workshop service or records.

**User.** A developer checking a UI that shows appointments, expiry dates, deadlines, or timestamped activity across time zones.

**Acceptance.** The same checker must reject the broken renderer, accept the corrected renderer, and preserve legitimate changes in local calendar day for real instants. A missing, malformed, or duplicated observation must fail closed. A judge must be able to run the demo without an account or third-party runtime packages.

**Design.** A JSON contract declares expected calendar days. A separate JSON file records what an adapter observed. The checker joins them by case ID and zone. It emits machine-readable JSON and a standalone HTML report and returns an exit code usable by CI. The demo adapter exercises original synthetic code using IANA time zones and Intl. Integrators can write an adapter that captures their own UI instead.

**Scope.** Validate calendar dates only. Accept canonical ISO dates and explicit, second-precision UTC instants for contract metadata. Keep the expected date for each instant and zone in the fixture. Review decisions and model use are recorded in the local evidence pack.
