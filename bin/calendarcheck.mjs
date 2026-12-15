import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { compare } from '../src/check.mjs';
import { renderReport } from '../src/report.mjs';

const usage = 'Usage: node bin/calendarcheck.mjs check --contract contract.json --observed observed.json [--json result.json] [--html report.html]';
const options = {
  contract: { type: 'string' }, observed: { type: 'string' },
  json: { type: 'string' }, html: { type: 'string' }, help: { type: 'boolean', short: 'h' },
};

async function readJson(path) {
  return JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
}

async function save(path, text) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text, 'utf8');
}

function ensureDistinct(paths) {
  const documents = paths.filter(Boolean).map((name) => {
    const path = resolve(name);
    return process.platform === 'win32' ? path.toLowerCase() : path;
  });
  if (new Set(documents).size !== documents.length) throw new Error('Input and output paths must be distinct');
}

async function main() {
  const { values, positionals } = parseArgs({ options, allowPositionals: true });
  if (values.help || process.argv.length === 2) {
    console.log(usage);
    return;
  }
  if (positionals.length !== 1 || positionals[0] !== 'check' || !values.contract || !values.observed) {
    throw new Error(usage);
  }
  ensureDistinct(Object.values(values));
  const [contract, capture] = await Promise.all([readJson(values.contract), readJson(values.observed)]);
  const result = compare(contract, capture);
  if (values.json) await save(values.json, JSON.stringify(result, null, 2) + '\n');
  if (values.html) await save(values.html, renderReport([{ title: 'Calendar date checks', result }]));
  console.log(`${result.summary.pass}/${result.summary.total} passed · ${result.summary.mismatch} mismatched · ${result.summary.missing} missing`);
  for (const row of result.rows.filter(({ status }) => status !== 'pass')) {
    console.log(`${row.status}: ${row.id} in ${row.zone}, expected ${row.expected}, saw ${row.observed ?? 'no date'}`);
  }
  process.exitCode = result.ok ? 0 : 1;
}

main().catch((error) => {
  console.error(`CalendarCheck: ${error.message}`);
  process.exitCode = 2;
});
