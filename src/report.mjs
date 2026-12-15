const escaped = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const html = (value) => String(value).replace(/[&<>"']/g, (character) => escaped[character]);

function tableRow(row) {
  const label = { pass: 'Pass', mismatch: 'Mismatch', missing: 'Missing' }[row.status];
  return `<tr><th scope="row">${html(row.id)}<small>${html(row.kind)} · ${html(row.value)}</small></th>
    <td>${html(row.zone)}</td><td>${html(row.expected)}</td><td>${html(row.observed ?? '—')}</td>
    <td><span class="${html(row.status)}">${label}</span></td></tr>`;
}

function section(title, result, id) {
  const { pass, total, mismatch, missing } = result.summary;
  return `<section aria-labelledby="run-${id}">
    <h2 id="run-${id}">${html(title)}</h2>
    <p class="summary"><strong>${pass}/${total} passed</strong> · ${mismatch} mismatched · ${missing} missing</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label="${html(title)} check results">
      <table><thead><tr><th scope="col">Case and input</th><th scope="col">Time zone</th><th scope="col">Expected</th><th scope="col">Observed</th><th scope="col">Status</th></tr></thead>
      <tbody>${result.rows.map(tableRow).join('')}</tbody></table>
    </div>
  </section>`;
}

export function renderReport(runs) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>CalendarCheck report</title>
<style>
:root { color-scheme: light; --ink: #17242d; --muted: #4d6069; --line: #d9e2e0; --paper: #f2f6f2; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 1rem/1.55 system-ui, sans-serif; }
main { width: min(68rem, calc(100% - 2rem)); margin: 0 auto; padding: clamp(1.5rem, 5vw, 4rem) 0; }
header { padding-bottom: 1.5rem; border-bottom: 2px solid #174b42; }
h1 { font-weight: 600; font-size: clamp(2.6rem, 7vw, 4.8rem); line-height: 1.05; letter-spacing: -.05em; margin: 0; }
header p, small { color: var(--muted); }
section { margin-top: 2rem; }
h2 { margin-bottom: 0; }
.summary { margin-top: .4rem; }
.table-wrap { overflow: auto; border: 1px solid var(--line); border-radius: .65rem; background: white; }
.table-wrap:focus-visible { outline: 3px solid #174b42; outline-offset: 4px; }
table { border-collapse: collapse; width: 100%; text-align: left; font-variant-numeric: tabular-nums; }
tbody tr:nth-child(even) { background: #f7faf8; }
td, th { padding: .76rem 1rem; border-bottom: 1px solid var(--line); }
td { white-space: nowrap; }
small { display: block; font-weight: normal; }
td span { border-radius: 2rem; padding: .15rem .6rem; font-weight: 650; }
.pass { background: #d8f1e3; color: #124735; }
.mismatch, .missing { background: #fee9df; color: #882a16; }
</style></head><body><main><header><h1>CalendarCheck</h1>
<p>Compare the date an application displayed with its calendar contract.</p></header>
${runs.map(({ title, result }, index) => section(title, result, index)).join('')}
</main></body></html>`;
}
