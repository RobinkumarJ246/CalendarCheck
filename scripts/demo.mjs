import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { compare } from '../src/check.mjs';
import { renderReport } from '../src/report.mjs';
import { capture } from '../demo/capture.mjs';

const out = new URL('../build/demo/', import.meta.url);
const contract = JSON.parse(await readFile(new URL('../demo/contract.json', import.meta.url), 'utf8'));
const runs = [];
await mkdir(out, { recursive: true });
for (const mode of ['broken', 'fixed']) {
  const observed = capture(contract, mode);
  const result = compare(contract, observed);
  await writeFile(new URL(`${mode}-observed.json`, out), JSON.stringify(observed, null, 2) + '\n');
  await writeFile(new URL(`${mode}-result.json`, out), JSON.stringify(result, null, 2) + '\n');
  console.log(`${mode}: ${result.summary.pass}/${result.summary.total} passed, ${result.summary.mismatch} mismatched`);
  runs.push({ title: mode === 'broken' ? 'Before · local formatting for every value' : 'After · calendar dates preserved', result });
}
await writeFile(new URL('index.html', out), renderReport(runs));
if (runs[0].result.ok || !runs[1].result.ok) {
  throw new Error('Demo must detect the known regression and accept the corrected observations');
}
console.log('Open build/demo/index.html for the comparison.');
