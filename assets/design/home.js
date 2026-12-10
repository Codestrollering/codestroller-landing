// Codestroller home page (Dec 2026 design): hero journey, sample visitor cards, explainer dialog, contact form.
(() => {

const map = document.querySelector('.hero-map');
const stages = Array.from(map.querySelectorAll('.hero-stage'));
const journeyLabel = map.getAttribute('aria-label');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stopOrder = stages.slice(1);
let currentStage;
let blockedStage;
let timer;
let observer;

for (let index = stopOrder.length - 1; index > 0; index--) {
  const choice = Math.floor(Math.random() * (index + 1));
  [stopOrder[index], stopOrder[choice]] = [stopOrder[choice], stopOrder[index]];
}

function setBlockage(stage) {
  blockedStage?.removeAttribute('data-blocked');
  blockedStage = stage;
  stage?.setAttribute('data-blocked', '');
  const stageLabel = stage?.querySelector('.hero-stage-label').textContent;
  map.setAttribute('aria-label', stageLabel ? `${journeyLabel}. Blocked at ${stageLabel}` : journeyLabel);
}

function finish() {
  observer?.disconnect();
  observer = null;
  window.clearTimeout(timer);
  currentStage?.removeAttribute('data-current');
  if (!blockedStage) setBlockage(stopOrder.at(-1));
}

function advance(pass, step) {
  currentStage?.removeAttribute('data-current');
  currentStage = stages[step];
  currentStage.setAttribute('data-current', '');
  if (currentStage !== stopOrder[pass]) {
    timer = window.setTimeout(() => advance(pass, step + 1), 900);
    return;
  }
  setBlockage(currentStage);
  timer = window.setTimeout(() => {
    if (pass + 1 === stopOrder.length) {
      finish();
      return;
    }
    setBlockage(null);
    advance(pass + 1, 0);
  }, 1800);
}

motion.addEventListener('change', () => {
  if (motion.matches) finish();
});
if (!motion.matches && 'IntersectionObserver' in window) {
  observer = new IntersectionObserver(entries => {
    if (!observer || !entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .4)) return;
    observer.disconnect();
    observer = null;
    advance(0, 0);
  }, {threshold:.4});
  observer.observe(map);
} else {
  finish();
}

})();

(() => {

const visits = {
  maya: {
    title:'The opening hours are on another page',
    evidence:'Maya found the story and street address on About. The hours are only on Contact, ',
    emphasis:'so she couldn’t confirm when to visit from the page she was on',
  },
  derek: {
    title:'The bouquet changes at checkout',
    evidence:'Derek chose Peony Garden for same-day delivery. Checkout showed Seasonal Market Bouquet and the cart count still read zero, ',
    emphasis:'so he couldn’t confirm what would be delivered',
  },
  elena: {
    title:'There’s no starting price for weddings',
    evidence:'Elena found no prices, ranges or example budgets on the wedding page, ',
    emphasis:'so she couldn’t tell whether the florist fit her budget before making an enquiry',
  },
  agent: {
    title:'The cart shows the wrong bouquet',
    evidence:'The AI shopper added Peony Garden. The cart showed Seasonal Market Bouquet instead, ',
    emphasis:'so the shopper couldn’t continue with the requested order',
  },
};
const introFrames = [
  {title:'Derek chooses a bouquet', evidence:'He picks Peony Garden and sets the delivery date for today.', duration:1900},
  {title:'Derek checks the delivery cutoff', evidence:'He finds the 1pm same-day cutoff inside the delivery FAQ.', duration:2300},
];
const controls = Array.from(document.querySelectorAll('[data-visitor]'));
const evidencePanel = document.getElementById('journey-explanation');
const gradeBadge = document.getElementById('journey-grade');
const evidenceGrade = document.getElementById('evidence-grade');
const evidenceTitle = document.getElementById('evidence-title');
const evidenceCopy = document.getElementById('evidence-copy');
const activeCopy = evidenceTitle.parentElement;
const progress = evidencePanel.querySelector('.walkthrough-progress');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Grades from the sample report (/sample-report#graded). Keep these in step with it.
const reportGrades = new Map([['maya','B'],['elena','D'],['derek','D'],['agent','F']]);

function keepLastWordsTogether(text) {
  return text.replace(/ (?=\S+$)/, '\u00a0');
}

function writeCopy(title, detail, frame) {
  title.textContent = keepLastWordsTogether(frame.title);
  if (frame.emphasis) {
    const punchline = document.createElement('strong');
    punchline.textContent = keepLastWordsTogether(frame.emphasis);
    detail.replaceChildren(frame.evidence, punchline, '.');
  } else {
    detail.textContent = keepLastWordsTogether(frame.evidence);
  }
}

// Hidden copies let the grid reserve space for the tallest result at each width.
const copyStack = evidenceTitle.closest('.journey-copy-stack');
for (const frame of [...Object.values(visits), ...introFrames]) {
  const sizingCopy = document.createElement('div');
  sizingCopy.className = 'journey-copy';
  sizingCopy.setAttribute('aria-hidden', 'true');
  const title = document.createElement('h3');
  const detail = document.createElement('p');
  writeCopy(title, detail, frame);
  sizingCopy.append(title, detail);
  copyStack.append(sizingCopy);
}

let arrivalAnimations = [];
let introObserver;
let introTimer;
let progressAnimation;

function renderVisit(visitorId, {frame = visits[visitorId], animate = true, announce = true} = {}) {
  const grade = reportGrades.get(visitorId);
  const showingResult = frame === visits[visitorId];
  arrivalAnimations.forEach(animation => animation.cancel());
  arrivalAnimations = [];
  evidencePanel.setAttribute('aria-live', announce ? 'polite' : 'off');
  evidenceGrade.textContent = grade;
  gradeBadge.hidden = !showingResult;
  gradeBadge.dataset.grade = grade;
  writeCopy(evidenceTitle, evidenceCopy, frame);
  if (!animate || motion.matches || !activeCopy.animate) return;
  arrivalAnimations.push(activeCopy.animate(
    [{opacity:.2, transform:'translateY(7px)'}, {opacity:1, transform:'translateY(0)'}],
    {duration:280, easing:'cubic-bezier(.2,.65,.25,1)'}
  ));
  if (showingResult) arrivalAnimations.push(gradeBadge.animate(
    [{opacity:.15, transform:'scale(.94)'}, {opacity:1, transform:'scale(1)'}],
    {duration:320, easing:'cubic-bezier(.2,.65,.25,1)'}
  ));
}

function stopDemo() {
  introObserver?.disconnect();
  introObserver = null;
  window.clearTimeout(introTimer);
  progressAnimation?.cancel();
}

function selectVisitor(visitorId) {
  controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.visitor === visitorId)));
}

function playDemo() {
  stopDemo();
  selectVisitor('derek');
  if (motion.matches) {
    renderVisit('derek', {animate:false});
    return;
  }
  progressAnimation = progress.animate?.(
    [{opacity:.8, transform:'scaleX(0)'}, {opacity:.8, transform:'scaleX(1)'}],
    {duration:introFrames.reduce((total, frame) => total + frame.duration, 0), fill:'both'}
  );
  function advance(index) {
    const frame = introFrames[index];
    if (!frame) {
      progressAnimation?.cancel();
      renderVisit('derek');
      return;
    }
    renderVisit('derek', {frame, announce:false});
    introTimer = window.setTimeout(() => advance(index + 1), frame.duration);
  }
  advance(0);
}

for (const button of controls) {
  button.addEventListener('click', () => {
    stopDemo();
    selectVisitor(button.dataset.visitor);
    renderVisit(button.dataset.visitor);
  });
}

motion.addEventListener('change', () => {
  if (!motion.matches) return;
  stopDemo();
  const active = controls.find(button => button.getAttribute('aria-pressed') === 'true');
  renderVisit(active.dataset.visitor, {animate:false});
});
if (!motion.matches && 'IntersectionObserver' in window) {
  introObserver = new IntersectionObserver(entries => {
    if (introObserver && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .3)) playDemo();
  }, {threshold:.3});
  introObserver.observe(evidencePanel);
}

})();

(() => {
// "Three simulated customers…" opens the explainer. The native dialog handles Escape;
// focus goes back to the sentence when it closes.
const trigger = document.getElementById('show-simulated-customer');
const dialog = document.getElementById('simulated-customer-dialog');
if (!trigger || !dialog || typeof dialog.showModal !== 'function') return;
trigger.addEventListener('click', () => dialog.showModal());
dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
})();

(function () {

  var f = document.getElementById('contactForm');
  if (!f) return;
  var status = document.getElementById('contactStatus');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value; };
    var data = { name: v('c-name'), email: v('c-email'), message: v('c-message'), website: v('c-website'), page: location.href };
    if (!data.email || !data.message.trim()) { status.textContent = 'Please add your email and your question.'; return; }
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = true; status.textContent = 'Sending…';
    fetch('https://app.codestroller.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok) { f.reset(); status.textContent = 'Thanks, your message is on its way. We’ll reply to ' + data.email + '.'; }
        else { status.textContent = (x.j && x.j.error) || 'That didn’t send. Please try again.'; }
      })
      .catch(function () { status.textContent = 'That didn’t send. Please check your connection and try again.'; })
      .finally(function () { btn.disabled = false; });
  });
})();

  document.querySelectorAll('.year').forEach(function (e) { e.textContent = new Date().getFullYear(); });

// Phones: once the check form scrolls out of view, a bottom button takes visitors back to it.
(() => {
  const form = document.getElementById('hero-check');
  const bar = document.getElementById('sticky-check');
  if (!form || !bar || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting; }).observe(form);
  bar.addEventListener('click', ev => {
    ev.preventDefault();
    form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('hero-url').focus({ preventScroll: true }), 400);
  });
})();
