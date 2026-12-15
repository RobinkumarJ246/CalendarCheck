# CalendarCheck contributor guide

- Keep the project local and dependency free. Target Node.js 24 or later.
- Use synthetic fixtures. Keep employer code, customer records, credentials and personal data out of the repository and evidence pack.
- A calendar date stays the same across time zones. An instant represents one moment and may display on different local dates. Keep these contracts explicit.
- The checker compares declared expectations with independent observations. Never generate test expectations by calling the renderer under test.
- Run `npm test` and `npm run release:check` before preparing a release. Preserve a broken demo that fails the same checker.
- Record actual Codex work and verification in the evidence pack. Mark unavailable metadata instead of estimating it.
- Keep reports and temporary files out of Git. Get the owner's approval before adding a remote, publishing, or submitting.
