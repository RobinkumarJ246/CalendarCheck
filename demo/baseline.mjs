import { renderBroken } from './render.mjs';

const example = { kind: 'calendar-date', value: '2027-01-01' };
let failures = 0;
for (const zone of ['America/Los_Angeles', 'UTC', 'Asia/Kolkata']) {
  const observed = renderBroken(example, zone);
  const pass = observed === example.value;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${zone}: expected ${example.value}, saw ${observed}`);
  if (!pass) failures++;
}
process.exitCode = failures ? 1 : 0;
