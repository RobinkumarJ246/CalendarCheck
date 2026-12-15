import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

function node(args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  return result.status ?? 2;
}

if (node(['scripts/demo.mjs']) !== 0) {
  console.error('Release blocked: the demo verification did not complete.');
  process.exitCode = 2;
} else {
  const capturePath = process.argv[2] ?? 'build/demo/fixed-observed.json';
  const status = node([
    'bin/calendarcheck.mjs', 'check', '--contract', 'demo/contract.json', '--observed', capturePath,
    '--json', 'build/release-result.json', '--html', 'build/release-report.html',
  ]);
  console.log(status === 0 ? 'Release check passed.' : 'Release blocked: calendar check failed.');
  process.exitCode = status;
}
