// "How long recent checks took": real stage timings from the app
// (GET /api/public/check-times, medians of the last 30 finished checks).
// The figure stays hidden unless the app has enough timed checks, so the
// page never shows a number the app didn't measure.
(() => {
const figure = document.querySelector('.check-times');
if (!figure) return;
const SOURCE = figure.dataset.source || 'https://app.codestroller.com/api/public/check-times';

// Our own words for each stage, in order. "sketch" happens after the report
// is readable, so it's shown apart from the bar.
const STAGES = [
  { key: 'setup', label: 'Your customers get ready' },
  { key: 'walk', label: 'They walk your site while the specialist checks run' },
  { key: 'report', label: 'Your report is written' }
];

function minutes(seconds) {
  if (seconds < 60) return 'under a minute';
  const m = Math.round(seconds / 60);
  return m === 1 ? '1 minute' : `${m} minutes`;
}

function render(data) {
  const byKey = Object.fromEntries((data.stages || []).map(s => [s.key, s.median_seconds]));
  const parts = STAGES.map(s => ({ ...s, seconds: byKey[s.key] }));
  if (!data.median_report_seconds || parts.some(p => typeof p.seconds !== 'number')) return;
  const total = parts.reduce((sum, p) => sum + p.seconds, 0) || 1;

  figure.querySelector('[data-ct="report"]').textContent = minutes(data.median_report_seconds);
  const bar = figure.querySelector('.check-times-bar');
  const list = figure.querySelector('.check-times-stages');
  bar.replaceChildren(...parts.map((p, i) => {
    const seg = document.createElement('span');
    seg.className = `ct-seg ct-seg-${i + 1}`;
    seg.style.flexGrow = String(Math.max(p.seconds / total, 0.04));
    return seg;
  }));
  list.replaceChildren(...parts.map((p, i) => {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = `ct-dot ct-seg-${i + 1}`;
    dot.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.textContent = p.label;
    const time = document.createElement('strong');
    time.textContent = minutes(p.seconds);
    li.append(dot, label, time);
    return li;
  }));

  const notes = [];
  notes.push(`Typical (median) times from the last ${data.sample} checks run on Codestroller, measured by the app while they ran.`);
  if (data.p90_report_seconds) notes.push(`9 in 10 reports were ready within ${minutes(data.p90_report_seconds)}.`);
  if (typeof byKey.sketch === 'number') notes.push(`The wireframe of your better pages follows about ${minutes(byKey.sketch)} later.`);
  notes.push('Reviewing your customers before you press start isn’t counted.');
  figure.querySelector('.check-times-note').textContent = notes.join(' ');
  figure.hidden = false;
}

fetch(SOURCE, { headers: { accept: 'application/json' } })
  .then(r => (r.ok ? r.json() : null))
  .then(data => { if (data) render(data); })
  .catch(() => {});
})();
