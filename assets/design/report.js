// Codestroller sample report (Dec 2026 design): evidence links open visits, prompt copy/download, print, share.
(() => {

const promptText = document.getElementById('prompt-text');
const promptStatus = document.getElementById('prompt-status');
const promptDetail = document.getElementById('prompt-detail');

function revealEvidence() {
  const id = location.hash.slice(1);
  const section = document.getElementById(id);
  if (section instanceof HTMLDetailsElement) section.open = true;
}

document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a[href^="#"]');
  if (!anchor) return;
  const target = document.getElementById(anchor.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
});
window.addEventListener('hashchange', revealEvidence);
revealEvidence();

document.getElementById('copy-prompt').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent.trim());
    promptStatus.textContent = 'Brief copied.';
  } catch {
    promptDetail.open = true;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(promptText);
    selection.removeAllRanges();
    selection.addRange(range);
    promptStatus.textContent = 'Brief selected. Use your keyboard to copy it.';
  }
});

document.getElementById('download-prompt').addEventListener('click', () => {
  const file = new Blob([promptText.textContent.trim() + '\n'], {type:'text/markdown;charset=utf-8'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'larkspur-and-fern-dev-handoff.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

let closedBeforePrint = [];
window.addEventListener('beforeprint', () => {
  closedBeforePrint = Array.from(document.querySelectorAll('#sample-report details:not([open])'));
  closedBeforePrint.forEach((section) => { section.open = true; });
});
window.addEventListener('afterprint', () => {
  closedBeforePrint.forEach((section) => { section.open = false; });
  closedBeforePrint = [];
});
document.querySelector('[data-print]').addEventListener('click', () => window.print());

})();

(() => {
// Share: the phone's share sheet where there is one, otherwise copy the link.
const btn = document.getElementById('shareReport');
const status = document.getElementById('prompt-share-status');
if (!btn) return;
const url = 'https://codestroller.com/sample-report';
async function copy() {
  try { await navigator.clipboard.writeText(url); status.textContent = 'Link copied.'; }
  catch { status.textContent = url; }
}
btn.addEventListener('click', () => {
  const data = {title:'Codestroller sample report', text:'A sample Codestroller website report for a florist.', url};
  if (navigator.share) navigator.share(data).catch((e) => { if (e && e.name !== 'AbortError') copy(); });
  else copy();
});

// Worth borrowing cards: each opens a dialog with the details. Escape, the close
// button or a click outside closes it, and focus goes back to the card.
document.querySelectorAll('.borrow-open[data-dialog]').forEach((button) => {
  const dialog = document.getElementById(button.dataset.dialog);
  if (!dialog || typeof dialog.showModal !== 'function') return;
  button.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => button.focus());
});

})();
