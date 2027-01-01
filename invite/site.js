// Where the app is to be had: the one place that knows the address in the App Store.
const STORE = 'https://apps.apple.com/app/id6811161106';
for (const a of document.querySelectorAll('[data-store]')) a.href = STORE;

// English or Spanish: what was chosen, else what the browser speaks.
function setLang(l, keep) {
  const root = document.documentElement;
  root.dataset.l = root.lang = l;
  for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', b.value === l);
  if (keep) try { localStorage.setItem('lang', l) } catch { /* a browser that keeps nothing */ }
  document.dispatchEvent(new Event('lang'));
}
for (const b of document.querySelectorAll('.langs button')) b.onclick = () => setLang(b.value, true);
let kept = null;
try { kept = localStorage.getItem('lang') } catch { /* the same */ }
setLang(kept || (navigator.language.startsWith('es') ? 'es' : 'en'));
