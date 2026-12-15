import { localDay, renderBroken } from './render.mjs';

export function capture(contract, mode) {
  if (mode !== 'broken' && mode !== 'fixed') throw new Error(`Unknown demo mode: ${mode}`);
  return {
    version: 1,
    observations: contract.cases.flatMap((example) =>
      Object.keys(example.expected).map((zone) => ({
        id: example.id,
        zone,
        date: mode === 'broken' ? renderBroken(example, zone) : renderFixed(example, zone),
      }))),
  };
}

function renderFixed(example, zone) {
  if (example.kind === 'calendar-date') return example.value;
  return localDay(new Date(example.value), zone);
}
