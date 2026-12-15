export function localDay(instant, timeZone) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone, calendar: 'iso8601', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(instant);
  const part = (type) => parts.find((entry) => entry.type === type).value;
  return [part('year').padStart(4, '0'), part('month'), part('day')].join('-');
}

export function renderBroken(example, timeZone) {
  return localDay(new Date(example.value), timeZone);
}
