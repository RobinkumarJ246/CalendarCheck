const calendarPattern = /^\d{4}-\d{2}-\d{2}$/;
const instantPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

function requireInput(ok, message) {
  if (!ok) throw new Error(message);
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validDay(value) {
  if (typeof value !== 'string' || !calendarPattern.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validInstant(value) {
  if (typeof value !== 'string' || !instantPattern.test(value) || !validDay(value.slice(0, 10))) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value.replace('Z', '.000Z');
}

function validateZone(zone) {
  try {
    requireInput(!/^[+-]/.test(zone), 'Expected a named zone');
    new Intl.DateTimeFormat('en', { timeZone: zone });
  } catch {
    throw new Error(`Invalid named time zone: ${zone}`);
  }
}

function parseContract(contract) {
  requireInput(object(contract) && contract.version === 1 && Array.isArray(contract.cases) && contract.cases.length > 0,
    'Expected a version 1 contract with at least one case');
  const cases = new Map();
  for (const example of contract.cases) {
    requireInput(object(example) && typeof example.id === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(example.id),
      'Invalid case ID');
    const { id, kind, value, expected } = example;
    requireInput(!cases.has(id), `Duplicate case: ${id}`);
    requireInput(kind === 'calendar-date' || kind === 'instant', `Unknown kind for ${id}`);
    requireInput(kind === 'calendar-date' ? validDay(value) : validInstant(value), `Invalid value for ${id}`);
    requireInput(object(expected) && Object.keys(expected).length > 0, `No expected dates for ${id}`);
    const zones = new Map();
    for (const [zone, day] of Object.entries(expected)) {
      validateZone(zone);
      requireInput(validDay(day), `Invalid expected date for ${id} in ${zone}`);
      requireInput(kind !== 'calendar-date' || day === value, `Calendar date ${id} must stay ${value} in ${zone}`);
      zones.set(zone, day);
    }
    cases.set(id, { id, kind, value, zones });
  }
  return cases;
}

export function compare(contract, capture) {
  const cases = parseContract(contract);
  requireInput(object(capture) && capture.version === 1 && Array.isArray(capture.observations),
    'Expected a version 1 capture with an observations array');
  const captured = new Map([...cases.keys()].map((id) => [id, new Map()]));
  for (const row of capture.observations) {
    requireInput(object(row) && typeof row.id === 'string' && typeof row.zone === 'string', 'Invalid observation');
    requireInput(cases.get(row.id)?.zones.has(row.zone), `Unexpected observation for ${row.id} in ${row.zone}`);
    const zoneRows = captured.get(row.id);
    requireInput(!zoneRows.has(row.zone), `Duplicate observation for ${row.id} in ${row.zone}`);
    requireInput(validDay(row.date), `Invalid observed date for ${row.id} in ${row.zone}`);
    zoneRows.set(row.zone, row.date);
  }

  const rows = [];
  for (const { id, kind, value, zones } of cases.values()) {
    for (const [zone, expected] of zones) {
      const observed = captured.get(id).get(zone) ?? null;
      const status = observed === null ? 'missing' : observed === expected ? 'pass' : 'mismatch';
      rows.push({ id, kind, value, zone, expected, observed, status });
    }
  }
  const summary = { total: rows.length, pass: 0, mismatch: 0, missing: 0 };
  for (const row of rows) summary[row.status]++;
  return { version: 1, ok: summary.pass === summary.total, summary, rows };
}
