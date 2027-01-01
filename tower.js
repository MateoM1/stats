// The tower: who climbs, and how high. What stands at its foot is in start.js.
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, L = () => document.documentElement.dataset.l, es = () => +(L() === 'es');
  const file = n => `tower/${n}${calm ? '.still' : ''}.webp`;          // pictures that move have a still one beside them
  const picture = (src, alt = '', lazy = true) => { const i = new Image(); i.className = 'px'; if (lazy) i.loading = 'lazy'; i.alt = alt; i.src = src; return i };
  const both = (en, es) => `<span class="en">${en}</span><span class="es">${es}</span>`;

  for (const i of $$('img[data-move]')) { if (!i.closest('.start')) i.loading = 'lazy'; i.src = file(i.dataset.move) }
  for (const i of $$('[data-crew]')) i.append(picture(file('crew-' + i.dataset.crew), '', false));
  const walls = (e, n, high = 'w') => { const s = innerWidth < 720 ? 's' : 'l'; e.style.setProperty('--wall', `url(tower/${high}-${n}-${s}.webp)`); e.style.setProperty('--ground', `url(tower/gr-${n}.webp)`) };
  for (const f of $$('[data-wall]')) walls(f, f.dataset.wall);

  // ---------- the open storeys: a chart of what was counted is the stair everybody stands on, as many steps as fit
  function stairs() {
    for (const d of $$('.deck')) {
      const c = getComputedStyle(d), p = parseFloat(getComputedStyle($('.climber')).width) / 60, n = Math.max(3, Math.floor((d.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1) / 48 / p)); if (d.children.length === n) continue;
      const on = new Map(d.dataset.with.split(' ').map((w, i) => { const [name, at] = w.split(':'); return [Math.round(at / 6 * (n - 1)), [name, i]] })); d.style.setProperty('--of', `url(tower/hl-st-${d.dataset.of}.webp)`);
      d.replaceChildren(...Array.from({ length: n }, (_, i) => { const u = document.createElement('u'), w = on.get(i); u.style.setProperty('--v', 1 + Math.round(i / (n - 1) * 2)); if (w) { const q = picture(file(w[0])); if (w[0].startsWith('big-')) q.classList.add('own'); q.classList.add('no' + (w[1] + 1)); u.append(q) } return u }));
    }
  }

  // ---------- the chart of the app: what was logged adds up, step by step
  const steps = (days, top, wide = days.length) => { let sum = 0, d = 'M0 100'; days.forEach((v, i) => { const y = q => (100 - q / top * 92).toFixed(1), x = q => ((i + q) / wide * 100).toFixed(2); d += `L${x(.3)} ${y(sum)}`; sum += v; d += `V${y(sum)}H${x(1)}` }); return [d, `${d}L${(days.length / wide * 100).toFixed(2)} 100Z`] };
  const plot = (body, extra = '') => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${body}${extra}</svg>`;
  const curve = (days, top, wide) => { const [l, f] = steps(days, top, wide); return `<path d="${f}" fill="#ffffff38"/><path d="${l}" fill="none" stroke="#fff0d4"/>` };
  const add = a => a.reduce((p, q) => p + q, 0), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wait = s => new Promise(r => setTimeout(r, s * 1000));
  const tween = (from, to, f, ms = 380) => { if (calm) return f(to); const t0 = performance.now(), go = t => { const k = clamp((t - t0) / ms); f(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go) }; requestAnimationFrame(go) };

  // ---------- who climbs
  const CAST = { viking: ['The Viking', 'El vikingo'], princess: ['The princess', 'La princesa'], ninja: ['The ninja', 'El ninja'], pirate: ['The pirate', 'El pirata'], samurai: ['The samurai', 'El samurái'], student: ['The student', 'La estudiante'], lumberjack: ['The lumberjack', 'El leñador'], president: ['The president', 'La presidenta'], hunter: ['The hunter', 'La cazadora'], wallstreet: ['The banker', 'El banquero'], lifter: ['The weightlifter', 'El forzudo'], boxer: ['The boxer', 'El boxeador'], soccer: ['The footballer', 'El futbolista'], basketball: ['The basketball player', 'El jugador de básquet'], tennis: ['The tennis player', 'La tenista'], volleyball: ['The volleyball player', 'La voleibolista'], runner: ['The runner', 'La corredora'], swimmer: ['The swimmer', 'El nadador'], superhero: ['The superhero', 'El superhéroe'], everyday: ['Someone like you', 'Alguien como tú'] };
  const MIXED = 12, climber = $('.climber'), cast = $('.cast'), hero = $('.hero'); let who = 'viking';
  const art = n => `url(tower/cast-${n}.webp)`;
  cast.innerHTML = Object.entries(CAST).map(([n, [en, es]], k) => `<button role="radio" value="${n}" aria-label="${en} / ${es}"><i style="--k:${k}"></i></button>`).join('');
  function choose(n) {
    who = n; climber.style.setProperty('--who', art(n)); hero.src = file('big-' + n);
    [...cast.children].forEach((b, i) => { const on = b.value === n; b.setAttribute('aria-checked', on); b.tabIndex = on || !CAST[n] && !i ? 0 : -1 });
    $('.name').innerHTML = $('#climber').innerHTML = both(...CAST[n] || ['One of a kind', 'Alguien único']); try { sessionStorage.setItem('who', n) } catch { /* a browser that keeps nothing */ }
  }
  cast.onclick = e => { const b = e.target.closest('button'); if (b) { choose(b.value); hop() } };
  cast.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const all = [...cast.children], b = all[(all.findIndex(q => q.value === who) + d + all.length) % all.length]; choose(b.value); b.focus() };
  let mix = Math.floor(Math.random() * MIXED); $('.dice').onclick = () => { mix = (mix + 5) % MIXED; choose('mix' + mix); hop() };
  const hop = () => { climber.classList.remove('hop'); void climber.offsetWidth; climber.classList.add('hop') };
  climber.onclick = hop;

  // ---------- the climb
  const climb = $('.climb'), world = $('.world'), start = $('.start'), ladder = $('.ladder'), roof = $('.roof'), tag = $('.tag'), since = Date.now();
  const path = []; let px = 2, way = 1, most = 1, foot = 1, done = false, asked = 0, last = -1, rest;
  function measure() {
    px = parseFloat(getComputedStyle(climber).width) / 60;                       // one pixel of the pictures on this screen
    const over = roof.offsetHeight + 32 * px, tall = over > climb.clientHeight; bottom = start.offsetHeight - climb.clientHeight + (12 * (start.dataset.top || 0) - 12) * px; foot = bottom - 34 * px; ladder.style.bottom = `${bottom}px`; ladder.style.height = `${world.offsetHeight + 34 * px - bottom - (tall ? climb.clientHeight - 10 * px : over)}px`;   // up to the roof; where the roof is higher than the screen, on to where the climb ends
    way = ladder.offsetHeight; most = Math.max(1, climb.scrollHeight - climb.clientHeight); show();
  }
  const metres = () => Math.round(way / px / 27);                                    // a person is 48 pixels tall
  function show() {
    asked = 0; const part = Math.min(1, Math.max(0, (-climb.scrollTop - foot) / (most - foot))), y = part * way;
    if (y !== last) { if (!done) path.push([Date.now() - since, part]); const moving = last >= 0, top = part > .998; last = y;
      climber.lastElementChild.style.setProperty('--f', top ? 5 : part < .001 ? 0 : 1 + Math.floor(y / px / 9) % 4);
      tag.textContent = `${Math.round(part * metres())} m`; clearTimeout(rest); if (moving && !top) rest = setTimeout(() => climber.lastElementChild.style.setProperty('--f', part < .001 ? 0 : 6), 900);
      climber.classList.toggle('there', top); if (top) { $('#metres').textContent = `${metres()} m`; if (!done) arrive() } }
  }
  function arrive() {
    done = true; const s = Math.round((Date.now() - since) / 1000); { const T = path.at(-1)[0] || 1, n = 26; let d = 'M0 100', h = 0; for (let i = 1; i <= n; i++) { d += `H${(i / n * 100).toFixed(1)}`; const q = path.filter(e => e[0] <= T * i / n).at(-1); h = q ? q[1] : h; d += `V${(100 - Math.round(h * 16) / 16 * 96).toFixed(1)}` } $('.mine-line').innerHTML = plot(`<path d="${d}V100Z" fill="#ffffff38"/><path d="${d}" fill="none" stroke="#fff0d4"/>`) } $('#time').textContent = s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
    if (!calm) for (const [i, x, y, d] of [[0, 18, 14, 0], [1, 62, 6, 500], [2, 38, 24, 1100], [0, 74, 26, 1700]]) setTimeout(() => { const p = picture(`tower/fire-${i}.webp?${d}`, '', false); p.className = 'px boom'; p.style.left = x + '%'; p.style.top = y + '%'; roof.append(p); setTimeout(() => p.remove(), 3400) }, d);
  }
  $('#metres').textContent = $('#time').textContent = '…';
  climb.addEventListener('scroll', () => { asked ||= requestAnimationFrame(show) }, { passive: true });
  new ResizeObserver(() => { stairs(); measure() }).observe(world); document.addEventListener('measure', measure); addEventListener('resize', measure); addEventListener('load', measure); measure();

  const go = id => { const e = document.getElementById(id), smooth = !calm; if (id === 'f0') climb.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); else if (id === 'top') climb.scrollTo({ top: -most, behavior: smooth ? 'smooth' : 'auto' }); else e.scrollIntoView({ block: e.offsetHeight > climb.clientHeight ? 'end' : 'center', behavior: smooth ? 'smooth' : 'auto' }) };
  for (const b of $$('[data-go]')) b.onclick = () => go(b.dataset.go);
  // whoever tries to go down from the bottom is shown the way
  const nope = () => { const up = $('.hint'); up.classList.remove('no'); void up.offsetWidth; up.classList.add('no') };
  climb.addEventListener('wheel', e => { if (e.deltaY > 0 && climb.scrollTop > -2) nope() }, { passive: true });
  addEventListener('keydown', e => { if (e.target.closest?.('button,a,summary,dialog,[role=radio]') || climb.scrollTop < -2) return; if ([' ', 'PageDown', 'ArrowDown', 'End'].includes(e.key)) { e.preventDefault(); climb.scrollBy({ top: -climb.clientHeight * .9, behavior: calm ? 'auto' : 'smooth' }) } });
  climb.focus({ preventScroll: true });

  // ---------- the lift
  const FLOORS = [['top', 'R', 'Roof', 'Azotea'], ['support', '7', 'Questions', 'Preguntas'], ['f6', '6', 'Friends', 'Amigos'], ['f5', '5', 'Less', 'Menos'], ['f4', '4', 'Come back', 'Vuelve'], ['f3', '3', 'Places', 'Lugares'], ['f2', '2', 'Climbers', 'Quién sube'], ['f1', '1', 'Your logs', 'Tus registros'], ['f0', '0', 'Log', 'Anota']];
  const floors = $('#floors'), dial = $('.lift>button b'); dial.textContent = '0';
  floors.innerHTML = FLOORS.map(([id, n, en, es]) => `<button value="${id}"><b>${n}</b>${both(en, es)}</button>`).join('');
  floors.onclick = e => { const b = e.target.closest('button'); if (b) { floors.hidePopover?.(); go(b.value) } };
  const seen = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { const f = FLOORS.find(q => q[0] === e.target.id); dial.textContent = f[1]; document.body.dataset.at = f[0]; document.body.dataset.tint = e.target.dataset.tint; for (const b of floors.children) b.toggleAttribute('aria-current', b.value === f[0]) } }, { root: climb, rootMargin: '-49% 0px -49% 0px' });
  for (const f of FLOORS) seen.observe(document.getElementById(f[0]));

  const DAY = 864e5, day = i => new Date(Date.now() - (6 - i) * DAY), short = d => [d.getDate(), d.getMonth() + 1].map(q => String(q).padStart(2, 0)).join('/');

  // ---------- come back tomorrow: a season of 28 days, and the city that comes of it
  const SEASON = [2, 0, 2, 1, 0, 0, 3, 1, 1, 0, 2, 0, 1, 3, 0, 2, 1, 2, 0, 0, 2, 1, 2, 0, 3, 1, 2, 4], SUM = add(SEASON), box = $('.season'), city = $('.city'), range = $('.season input'), sline = $('.season .line'); let blocks; sline.insertAdjacentHTML('afterbegin', plot('')); box.style.setProperty('--fr', 'url(tower/fw-season.webp)');
  const HEAD = [[108,92],[108,76],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62],[108,62]];
  function season() {
    const d = +range.value, had = SEASON.slice(0, d), sum = add(had), v = SEASON[d - 1], e = es(), i = had.filter(q => q).length;
    $('svg', sline).outerHTML = plot(`<path d="${steps(SEASON, SUM)[0]}" fill="none" stroke="#ffffff4d" stroke-dasharray="3 4"/>${curve(had, SUM, 28)}<path d="M${d / .28} 0V100" stroke="#ffd45c"/>`);
    blocks?.forEach((p, j) => p.classList.toggle('on', j === i)); const [x, y] = HEAD[i], b = $('.badge', city); b.style.left = `calc(var(--q)*${14 + x})`; b.style.top = `calc(var(--q)*${20 + y - 4})`; b.textContent = `${sum} ${e ? 'entrenos' : 'workouts'}`;
    $('.day', box).textContent = e ? `Día ${d}` : `Day ${d}`; $('.what', box).textContent = !d ? '' : v ? `+ ${v}` : ['No log. It waits.', 'Sin registro. Te espera.'][e];
    $('.when', city).textContent = `${short(day(6 - d))} – ${short(day(34 - d))}`; $('.pill', city).textContent = `${Math.round(d / 28 * 100)} %`; city.setAttribute('aria-label', e ? `Una ciudad después de ${sum} registros` : `A city after ${sum} logs`);
  }
  range.oninput = season;

  // ---------- less: every slip is a hit
  const less = $('.less'), slip = $('#slip'), limit = $('.limit'), HITS = 7; let hits = 0, ruins;
  const SAY = [['One more cookie', 'Una galleta más'], ['Just one more', 'Solo una más'], ['It was a small one', 'Era pequeña'], ['It is almost a fruit', 'Casi es fruta'], ['Nobody saw it', 'Nadie lo vio'], ['The last one, really', 'La última, en serio'], ['New month, new me', 'Mes nuevo, vida nueva']];
  const build = () => { if (ruins) return; ruins = Array.from({ length: HITS }, (_, i) => picture(file('less-' + i), '', false)); less.replaceChildren(...ruins); ruin() };
  const ruin = () => { const s = SAY[hits], e = es(); ruins?.forEach((p, i) => { p.style.opacity = +(i === hits) }); slip.firstElementChild.textContent = s[e]; $('.top b', limit).textContent = hits; $('.line', limit).innerHTML = plot(`<path d="M0 ${100 - 4 / 7 * 92}H100" stroke="#ffe28a" stroke-dasharray="4 4"/>${curve([0, ...Array(hits).fill(1)], 7, 8)}`); less.setAttribute('aria-label', e ? `Un castillo con ${hits} golpes` : `A castle that took ${hits} hits`) };
  slip.onclick = () => { build(); hits = (hits + 1) % HITS; ruin(); if (hits && !calm) { less.classList.remove('shake'); void less.offsetWidth; less.classList.add('shake') } };
  const near = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { near.unobserve(e.target); if (e.target === city) { blocks = Array.from({ length: 20 }, (_, i) => picture(`tower/city-${i}.webp`, '', false)); city.prepend(...blocks); season() } else build() } }, { root: climb, rootMargin: '900px 0px' }); near.observe(city); near.observe(less);

  // ---------- the windows
  const ROOMS = [['laps', 'rope', 'Laps', 'Largos', 'The reef', 'El arrecife', 'reef'], ['sleep', 'gold', 'Sleep', 'Sueño', 'The bedroom', 'El dormitorio', 'people'], ['dog', 'sun', 'Dog walks', 'Paseos', 'The dog meadow', 'La pradera de los perros', 'garden'], ['songs', 'bulbs', 'Songs', 'Canciones', 'The jazz cellar', 'El sótano de jazz', 'jazz'], ['trips', 'rope', 'Countries', 'Países', 'The archipelago', 'El archipiélago', 'forest'], ['words', 'snow', 'New words', 'Palabras', 'The star map', 'El mapa de estrellas', 'university']];
  const rooms = $('.rooms'), look = $('#look');
  for (const [id, fr, en, es, there, lugar, tint] of ROOMS) {
    const b = document.createElement('button'), w = document.createElement('div'); b.dataset.tint = tint; w.className = 'win b'; w.style.setProperty('--fr', `url(tower/f-b-${fr}.webp)`); w.append(picture(file('r-' + id)));
    b.append(w); b.insertAdjacentHTML('beforeend', both(en, es)); rooms.append(b);
    b.onclick = () => { $('.win', look).replaceChildren(picture(file('o-' + id), '', false)); $('.name', look).innerHTML = both(there, lugar); look.showModal() };
  }
  look.onclick = e => { if (e.target === look) look.close() };

  // ---------- clouds beside the tower, by the colour of the sky at that height
  const SKY = [[9, 4, 0, 1], [13, 84, 0, 0], [19, 2, 0, 2], [24, 88, 0, 1], [31, 6, 0, 0], [37, 82, 1, 1], [44, 1, 1, 0], [50, 90, 1, 2], [56, 5, 1, 1], [62, 84, 2, 0], [69, 3, 2, 1], [76, 86, 2, 2]];
  $('.clouds').append(...SKY.map(([y, x, c, z], i) => { const p = picture(`tower/cloud-${c}${z}.webp`); p.style.cssText = `bottom:${y}%;left:${x}%;--w:${[100, 140, 76][z]};--s:${40 + i * 7 % 30}s`; return p }));


  let first = 'viking'; try { first = sessionStorage.getItem('who') || first } catch { /* the same */ } choose(CAST[first] || /^mix\d+$/.test(first) ? first : 'viking');
  const words = () => { season(); ruin() }; words(); document.addEventListener('lang', words);
  matchMedia('(max-width:719px)').addEventListener('change', () => { for (const f of $$('[data-wall]')) walls(f, f.dataset.wall); });
  if (/^#\w+$/.test(location.hash) && document.getElementById(location.hash.slice(1))) document.getElementById(location.hash.slice(1)).scrollIntoView();
}
