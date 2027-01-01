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

// An iPhone with STATS 2.0 opens an invitation in the app and never gets here. So whoever sees this page on an
// iPhone doesn't have it, or still has 1.0: on to the App Store, which offers it or the update. Once per code:
// the page stays behind it with the code, for when they come back.
const onPhone = /iPhone|iPod|iPad/.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
document.documentElement.dataset.on = onPhone ? 'phone' : 'computer';
function toStore(code) {
  if (!onPhone) return;
  try {
    if (sessionStorage.getItem('store') === code) return;
    sessionStorage.setItem('store', code);
  } catch { return /* it could not know that it has been there */ }
  setTimeout(() => { location.href = STORE }, 500);
}
