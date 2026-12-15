import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compare, validDay } from '../src/check.mjs';
import { renderReport } from '../src/report.mjs';
import { capture } from '../demo/capture.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const contract = JSON.parse(readFileSync(new URL('../demo/contract.json', import.meta.url), 'utf8'));

test('baseline detects exactly the three date-only rows shifted in Los Angeles', () => {
  const result = compare(contract, capture(contract, 'broken'));
  assert.deepEqual(result.summary, { total: 18, pass: 15, mismatch: 3, missing: 0 });
  assert.equal(result.ok, false);
  assert.deepEqual(result.rows.filter((row) => row.status === 'mismatch').map((row) => [
    row.id, row.zone, row.expected, row.observed,
  ]), [
    ['new-year-appointment', 'America/Los_Angeles', '2027-01-01', '2026-12-31'],
    ['leap-day-expiry', 'America/Los_Angeles', '2028-02-29', '2028-02-28'],
    ['ordinary-deadline', 'America/Los_Angeles', '2027-06-15', '2027-06-14'],
  ]);
});

test('fixed observations satisfy independently written expectations', () => {
  const result = compare(contract, capture(contract, 'fixed'));
  assert.deepEqual(result.summary, { total: 18, pass: 18, mismatch: 0, missing: 0 });
  assert.equal(result.ok, true);
});

test('an instant can legitimately have different local days, including around a DST change', () => {
  const result = compare(contract, capture(contract, 'fixed'));
  const found = (id, zone) => result.rows.find((row) => row.id === id && row.zone === zone).observed;
  assert.equal(found('timestamp-at-new-year', 'America/Los_Angeles'), '2026-12-31');
  assert.equal(found('timestamp-at-new-year', 'Asia/Kolkata'), '2027-01-01');
  assert.equal(found('before-spring-offset-change', 'America/Los_Angeles'), '2027-03-12');
  assert.equal(found('after-spring-offset-change', 'America/Los_Angeles'), '2027-03-15');
});

test('absent rows are failures rather than silently reducing coverage', () => {
  const observed = capture(contract, 'fixed');
  const lost = observed.observations.pop();
  const result = compare(contract, observed);
  assert.equal(result.ok, false);
  assert.equal(result.summary.missing, 1);
  const row = result.rows.find((entry) => entry.status === 'missing');
  assert.equal(row.id, lost.id);
  assert.equal(row.zone, lost.zone);
  assert.equal(row.observed, null);
});

test('rejects duplicate and unexpected observations, and duplicate case IDs', () => {
  const observed = capture(contract, 'fixed');
  const [first] = observed.observations;
  const withRow = (row) => ({ ...observed, observations: [...observed.observations, row] });
  assert.throws(() => compare(contract, withRow(first)), /Duplicate observation/);
  assert.throws(() => compare(contract, withRow({ ...first, zone: 'Europe/London' })), /Unexpected observation/);
  assert.throws(() => compare({ ...contract, cases: [...contract.cases, contract.cases[0]] }, observed), /Duplicate case/);
});

test('validates leap dates, zero padding, named time zones, and calendar-date semantics', () => {
  const observed = capture(contract, 'fixed');
  assert.equal(validDay('2028-02-29'), true);
  for (const invalid of ['2027-02-29', '2028-2-01', '0000-01-01', '2026-04-31', '2028-02-29T00:00:00Z', null]) {
    assert.equal(validDay(invalid), false);
  }
  const withCase = (change) => ({ ...contract, cases: [{ ...contract.cases[0], ...change }] });
  assert.throws(() => compare(withCase({ expected: { '+01:00': '2027-01-01' } }), observed), /Invalid named time zone/);
  assert.throws(() => compare(withCase({ expected: { UTC: '2026-12-31' } }), observed), /must stay/);
  assert.throws(() => compare(withCase({ kind: 'instant', value: '2027-01-01T24:00:00Z' }), observed), /Invalid value/);
  observed.observations[0].date = '2027-02-29';
  assert.throws(() => compare(contract, observed), /Invalid observed date/);
});

test('report renders failures, date evidence and escaped display text', () => {
  const result = compare(contract, capture(contract, 'broken'));
  const report = renderReport([{ title: 'Before & <sample>', result }]);
  assert.match(report, /Before &amp; &lt;sample&gt;/);
  assert.match(report, /15\/18 passed/);
  assert.match(report, /2026-12-31/);
  assert.match(report, /class="mismatch">Mismatch/);
});

test('CLI emits both formats and distinguishes mismatch from invalid input', (context) => {
  const temp = mkdtempSync(join(tmpdir(), 'calendarcheck-'));
  context.after(() => rmSync(temp, { recursive: true, force: true }));
  const observed = join(temp, 'observed.json');
  const html = join(temp, 'out', 'report.html');
  const json = join(temp, 'out', 'result.json');
  const cli = (...extra) => spawnSync(process.execPath, [
    'bin/calendarcheck.mjs', 'check', '--contract', 'demo/contract.json', '--observed', observed, ...extra,
  ], { cwd: root, encoding: 'utf8' });
  writeFileSync(observed, JSON.stringify(capture(contract, 'broken')));
  const failed = cli('--html', html, '--json', json);
  assert.equal(failed.status, 1, failed.stderr);
  assert.equal(JSON.parse(readFileSync(json, 'utf8')).summary.mismatch, 3);
  assert.match(readFileSync(html, 'utf8'), /15\/18 passed/);
  assert.equal(cli('--json', observed).status, 2);
  assert.deepEqual(JSON.parse(readFileSync(observed, 'utf8')), capture(contract, 'broken'));

  writeFileSync(observed, JSON.stringify(capture(contract, 'fixed')));
  assert.equal(cli().status, 0);
  writeFileSync(observed, '{');
  assert.equal(cli().status, 2);
});
