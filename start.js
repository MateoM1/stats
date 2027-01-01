// The foot of the tower. STATS began as a quick tool, so the page does too: one tap and it is logged, and what was logged flies up and waits at the top.
// Whoever follows it leaves the title behind and sees a chart grow over the next screen from right to left. Its logs break into pixels and float away, somebody looks out
// from behind a step, and then the whole screen turns, pixel by pixel, into the hall that was behind it all along. The ladder comes down to the highest step of the chart.
{
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, es = () => +(document.documentElement.dataset.l === 'es');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = k => 1 - (1 - k) ** 3, smooth = k => (k = clamp(k), k * k * (3 - 2 * k)), still = calm ? '.still' : '', both = (a, b) => `<span class="en">${a}</span><span class="es">${b}</span>`;
  const start = $('.start'), one = $('.one'), two = $('.two'), climb = $('.climb'), sparks = $('.sparks'), hint = $('.hint'), num = $('.num'), cols2 = $('.cols', two), guests = $$('.guest', two), talks = $$('.talk', two);
  const css = (e, o) => { for (const k in o) e.style.setProperty(k, o[k]) };

  // ---------- the stats of the tool: one log is one step of the chart. c, a and b = the colours of its screens, from above
  const KINDS = {
    read: { t: ['Reading', 'Lectura'], u: [['page', 'pages'], ['página', 'páginas']], add: 30, n: 16, c: [34, 156, 196], a: [61, 99, 214], b: [70, 42, 150] },
    run: { t: ['Running', 'Correr'], u: [['km', 'km'], ['km', 'km']], add: 5, n: 15, c: [226, 148, 62], a: [214, 98, 58], b: [140, 30, 66] },
    coffee: { t: ['Coffee', 'Café'], u: [['cup', 'cups'], ['taza', 'tazas']], add: 1, n: 14, c: [204, 152, 92], a: [150, 98, 62], b: [66, 34, 32] },
    money: { t: ['Savings', 'Ahorro'], u: [['€', '€'], ['€', '€']], add: 5, n: 17, c: [88, 176, 92], a: [32, 144, 104], b: [12, 72, 80] },
    sleep: { t: ['Sleep', 'Sueño'], u: [['h', 'h'], ['h', 'h']], add: 8, n: 15, c: [92, 148, 204], a: [52, 92, 158], b: [22, 26, 74] },
  }, NAMES = Object.keys(KINDS), BACK = [0, 1, 3, 4, 6, 6, 8, 9, 11, 11, 12, 13, 14, 15, 15, 16];
  // what gets logged over the second chart: anything
  const SORTS = { read: [['1 book', '1 libro'], 1, 'book'], reps: [['5 reps', '5 reps'], 5, 'weight'], sleep: [['3 hours', '3 horas'], 3, 'clock'], coffee: [['1 tea', '1 té'], 1, 'coffee'], money: [['5 €', '5 €'], 5, 'pig'], run: [['5 km', '5 km'], 5, 'shoe'] }, ROUND = ['read', 'reps', 'sleep', 'money', 'run', 'coffee'];
  // while the chart grows, the screen goes through the colours of the tool and back to where it began, always by way of blue, as there is no good yellow under white words: each colour brings logs of its own
  const TURNS = [{ h: [[226, 64, 45], [226, 62, 52]], of: ['read', 'sleep'] }, { h: [[374, 66, 50], [352, 56, 41]], of: ['run', 'reps'] }, { h: [[152, 48, 37], [172, 58, 27]], of: ['money', 'coffee'] }], STOPS = [.1, .7, 1, 1.6, 1.8, 2.35], LIKE = { read: 0, sleep: 0, run: 1, coffee: 1, money: 2 };
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; return [(d && (x === r ? (g - b) / d + 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4)) * 60 % 360, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100] };
  const rgbOf = ([h, s, l]) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }; return [f(0), f(8), f(4)] };
  const turnAt = v => v < STOPS[0] ? 0 : v < STOPS[2] ? 1 : v < STOPS[4] ? 2 : 3, listAt = v => TURNS[(LIKE[kind] + turnAt(v)) % 3].of;
  const LOGS = []; let kind = 'read', rows = 12, count = 0, shown = [], colour = ['c', 'a', 'b'].flatMap(k => KINDS.read[k]), tone = [colour.slice(0, 3), colour.slice(3, 6)];
  const say = (v, k = KINDS[kind]) => `${v.toLocaleString(es() ? 'es' : 'en')} ${k.u[es()][+(v !== 1)]}`;
  let px = 2, W = 0, H = 0, u = -1, q = 0, seen = true;                               // u = screens climbed since the second one stands still; q = how much of it has turned into the hall
  const MORE = 4.75, FROM = 2.85, LONG = 1.65, GROW = 2.7;                                          // the same MORE as in start.css; from where on it dissolves, over how long a way, and until where the chart grows

  // ---------- a screen of the tool over a screen of the hall, and the veil between them: the tool as a picture with holes in it. gone[i] says how far one has to climb for pixel i to fall out
  const rnd = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296 };
  const cloud = (x, y) => { const a = Math.floor(x), b = Math.floor(y), c = smooth(x - a), d = smooth(y - b); return (rnd(a, b) * (1 - c) + rnd(a + 1, b) * c) * (1 - d) + (rnd(a, b + 1) * (1 - c) + rnd(a + 1, b + 1) * c) * d };
  const DEPTH = .58, SOFT = .42, EARLY = .3, rgb = c => `rgb(${c.map(Math.round).join()})`;  // of the way: how much later the foot of the screen goes than its top, how long one row takes, and how long before that it turns coarse
  function layer(root, parts, colours) {
    const veil = $('.veil', root), pen = veil.getContext('2d'), off = document.createElement('canvas'), ink = off.getContext('2d', { willReadFrequently: true }); let w = 0, h = 0, sheet, out, tint, gone, near, by2, by4, by6, drawn = -9;
    const s = { stale: true, w: 0, fresh() { for (const e of parts) e.at = undefined; s.stale = true; drawn = -9 } };
    s.size = () => { const a = Math.ceil(W / px), b = Math.ceil(H / px); if (a !== w || b !== h) {
      s.w = w = a; h = b; veil.width = off.width = w; veil.height = off.height = h; css(veil, { width: `${w * px}px`, height: `${h * px}px` }); sheet = pen.createImageData(w, h); out = new Uint32Array(sheet.data.buffer); const n = w * h; gone = new Float32Array(n); near = new Float32Array(n); by2 = new Int32Array(n); by4 = new Int32Array(n); by6 = new Int32Array(n);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const c = cloud(x / 46, y / 34) * .6 + cloud(x / 15 + 50, y / 13) * .4, f = rnd(x >> 1, y >> 1) * .62 + rnd(x, y) * .2 + rnd(x >> 2, (y >> 2) + 900) * .18; near[i] = y / h * DEPTH + c * SOFT * .42; gone[i] = near[i] + f * SOFT * .58; by2[i] = (y - y % 2) * w + x - x % 2; by4[i] = (y - y % 4) * w + x - x % 4; by6[i] = (y - y % 6) * w + x - x % 6 }
    } s.fresh() };
    // the parts of the tool that have begun to turn are drawn into the picture, where they get coarser and coarser
    function picture() {
      s.stale = false; const z = 1 / px, o = root.getBoundingClientRect(), g = ink.createLinearGradient(0, 0, 0, h), [top, foot] = colours(); ink.setTransform(1, 0, 0, 1, 0, 0); g.addColorStop(0, rgb(top)); g.addColorStop(1, rgb(foot)); ink.fillStyle = g; ink.fillRect(0, 0, w, h);
      const box = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (r.width && c.backgroundColor !== 'rgba(0, 0, 0, 0)') { ink.fillStyle = c.backgroundColor; ink.beginPath(); ink.roundRect(r.left - o.left, r.top - o.top, r.width, r.height, Math.min(parseFloat(c.borderRadius) || 0, r.height / 2)); ink.fill() } };
      ink.setTransform(z, 0, 0, z, 0, 0); for (const e of parts) if (e.classList.contains('gone')) {
        for (const p of $$('path', e)) { const c = getComputedStyle(p), r = p.ownerSVGElement.getBoundingClientRect(); if (!r.width) continue; ink.save(); ink.translate(r.left - o.left, r.top - o.top); const d = new Path2D(p.getAttribute('d')); if (c.fill !== 'none') { ink.fillStyle = c.fill; ink.fill(d) } if (c.stroke !== 'none') { ink.strokeStyle = c.stroke; ink.lineWidth = Math.max(parseFloat(c.strokeWidth), px * 1.2); ink.stroke(d) } ink.restore() }
        box(e); for (const b of $$('button', e)) box(b);
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange(); for (let n; n = walk.nextNode();) { const c = getComputedStyle(n.parentElement); if (c.display === 'none' || !n.parentElement.getClientRects().length) continue; ink.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; ink.fillStyle = c.color; ink.textBaseline = 'alphabetic'; const m = ink.measureText('H'), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent; [...n.data].forEach((ch, i) => { if (!ch.trim()) return; range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getBoundingClientRect(); ink.fillText(ch, r.left - o.left, r.top - o.top + (r.height - all) / 2 + up) }) }
      }
      tint = new Uint32Array(ink.getImageData(0, 0, w, h).data.buffer);
    }
    s.lift = Q => {                                                            // Q runs from -EARLY (the first row turns coarse) to 1 (nothing is left); below that the tool is whole
      veil.classList.toggle('off', Q >= 1); if (Q >= 1) { root.classList.remove('whole'); for (const e of parts) e.classList.add('gone'); drawn = Q; return } const whole = Q <= -EARLY; if (whole) veil.classList.add('off'); root.classList.toggle('whole', whole);
      let flip = false; for (const e of parts) { if (e.at === undefined) { const r = e.getBoundingClientRect(), o = root.getBoundingClientRect(); e.at = (e.dataset.at ? +e.dataset.at : (r.top - o.top) / H) * DEPTH - EARLY } const is = !whole && Q > e.at; if (e.classList.contains('gone') !== is) { e.classList.toggle('gone', is); flip = true } }
      if (whole) { drawn = -9; return } if (flip) s.stale = true; if (!s.stale && Q === drawn) return; if (s.stale) picture(); drawn = Q;
      const A = tint; for (let y = 0, i = 0; y < h; y++) {
        const lo = y / h * DEPTH, e = i + w; if (Q < lo - EARLY) { out.set(A.subarray(i, e), i); i = e; continue } if (Q > lo + SOFT) { out.fill(0, i, e); i = e; continue }
        for (; i < e; i++) { if (Q > gone[i]) { out[i] = 0; continue } const d = Q - near[i]; out[i] = A[d > .06 ? by6[i] : d > -.07 ? by4[i] : d > -.2 ? by2[i] : i] } }
      pen.putImageData(sheet, 0, 0);
    };
    return s;
  }
  const steps2 = $('.steps', two); steps2.dataset.at = .4; const B = layer(two, [steps2, ...$$('.tool .talk>*', two)], () => tone);

  // ---------- the first screen
  {
    const box = $('.kinds', one), turn = (d, sign, label) => { const b = document.createElement('button'); b.className = 'turn'; b.textContent = sign; b.ariaLabel = label; b.onclick = () => choose(NAMES[(NAMES.indexOf(kind) + d + NAMES.length) % NAMES.length]); return b };
    box.append(turn(-1, '‹', 'Previous / Anterior'), ...NAMES.map(n => { const b = document.createElement('button'); b.value = n; b.onclick = () => choose(n); return b }), turn(1, '›', 'Next / Siguiente'));
    const b = $('.log', one); let down = 0; b.onpointerdown = () => { down = performance.now() }; b.onclick = () => { const d = down ? performance.now() - down : 0; down = 0; log(b, d) };
  }
  for (const k of Object.values(KINDS)) k.first = k.n;
  const levels = k => Array.from({ length: count }, (_, i) => clamp(k.n - (i ? BACK[Math.min(i, 15)] + (k.n - k.first) : 0) - Math.max(0, k.n - rows), 0, rows)), at = v => (H - (20 + v * 12) * px).toFixed(1);
  function paint(ls) {                                                                // its chart, from right to left
    const c = 48 * px; let d = `M${W + 4} ${at(ls[0])}`; for (let i = 0; i < ls.length; i++) { d += `H${(W - (i + 1) * c).toFixed(1)}`; if (i + 1 < ls.length) d += `V${at(ls[i + 1])}` }
    $('.edge', one).setAttribute('d', d); $('.fill', one).setAttribute('d', `${d}V${H + 4}H${W + 4}Z`); css(one, { '--now': ls[0] });
  }
  const build = (box, n) => { if (box.children.length !== n) box.replaceChildren(...Array.from({ length: n }, (_, i) => { const e = document.createElement('i'); css(e, { '--i': i }); return e })) }, tile = k => `url(tower/hl-st-${k}.webp)`;
  let run1 = 0; function grow(ms = 260) {
    const from = shown.length === count ? shown : Array(count).fill(0), to = levels(KINDS[kind]), id = ++run1, t0 = performance.now(); shown = to;
    const go = t => { if (id !== run1) return; const k = calm ? 1 : ease(clamp((t - t0) / ms)); paint(to.map((v, i) => from[i] + (v - from[i]) * k)); if (k < 1) requestAnimationFrame(go) }; go(ms ? t0 : t0 + 1);
  }
  function words() {
    const k = KINDS[kind], [n, unit] = say(k.n * k.add).split(' '); num.innerHTML = `${n}<small>${unit}</small>`; $('.log', one).textContent = `+ ${say(k.add)}`; for (const b of $$('.kinds [value]', one)) { b.textContent = KINDS[b.value].t[es()]; b.setAttribute('aria-pressed', b.value === kind) }
    hint.lastElementChild.innerHTML = LOGS.length ? both('See where it goes', 'Mira adónde va') : both('Scroll up', 'Desliza hacia arriba');
    for (const t of talks) { const box = $('.adds', t); if (!box.children.length) box.append(...ROUND.map(n => { const b = document.createElement('button'); b.value = n; b.onclick = () => add(n, b); return b })); for (const b of box.children) b.textContent = `+ ${SORTS[b.value][0][es()]}` } total = -1; B.stale = true;
  }
  const paper = () => { css(start, { '--a': rgb(colour.slice(3, 6)), '--b': rgb(colour.slice(6)) }); tint() };
  function tint() {                                                                  // the two colours of the second screen at this height
    const home = [colour.slice(0, 3), colour.slice(3, 6)], v = calm ? 0 : clamp(u, 0, 9), i = v >= STOPS[5] || v <= STOPS[0] ? 0 : STOPS.findIndex(s => v < s);
    const next = home.map((c, n) => { if (!i) return c; const own = hsl(c), stop = k => k % 3 ? TURNS[(LIKE[kind] + k) % 3].h[n] : [own[0] < 90 ? own[0] + 360 : own[0], own[1], own[2]], a = stop(i >> 1), b = stop((i + 1) >> 1), k = i % 2 ? smooth((v - STOPS[i - 1]) / (STOPS[i] - STOPS[i - 1])) : 0; const dip = Math.sin(k * Math.PI); return rgbOf(a.map((x, m) => (x + (b[m] - x) * k) * (1 - dip * [0, .38, .06][m]))) });
    if (next.flat().some((x, n) => Math.abs(x - tone[n / 3 | 0][n % 3]) > .4) || !two.style.getPropertyValue('--c')) { tone = next; css(two, { '--c': rgb(next[0]), '--a': rgb(next[1]) }); B.stale = true }
  }
  function choose(n) {
    kind = n; const from = [...colour], to = ['c', 'a', 'b'].flatMap(k => KINDS[n][k]), t0 = performance.now(); $('.done', one).textContent = ''; words(); grow();
    const go = t => { if (kind !== n) return; const k = calm ? 1 : clamp((t - t0) / 320); colour = from.map((c, i) => c + (to[i] - c) * k); paper(); B.stale = true; if (k < 1) requestAnimationFrame(go) }; go(t0);
  }
  const mid = e => { const r = e.getBoundingClientRect(), o = climb.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top] };
  const keep = (k, n, en, sp, th) => { LOGS.push({ th, name: [n === 1 ? `Your ${en}` : `Your ${n} ${en}`, n === 1 ? `Tu ${sp}` : `Tus ${n} ${sp}`], bare: [`${n} ${en}`, `${n} ${sp}`] }); pile() };
  function log(b, took = 0) {
    const k = KINDS[kind], i = +(k.add !== 1); k.n++; keep(kind, k.add, k.u[0][i], k.u[1][i], { read: 'book', run: 'shoe', coffee: 'coffee', money: 'pig', sleep: 'clock' }[kind]); words(); grow();
    const s = (took / 1000).toLocaleString(es() ? 'es' : 'en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); $('.done', one).innerHTML = took && took < 2000 ? both(`Logged in ${s} s`, `Anotado en ${s} s`) : both('Logged', 'Anotado');
    const [x, y] = mid(b); fly(x, y - 20, kind, 16); const [x2] = mid(num); pop(`+ ${say(k.add)}`, x2, at(levels(k)[0]) - num.offsetHeight - (W < 720 ? 18 : 30) + (u + 1) * H, 0, '', H < 500 ? [0, 1] : [0, -1, 1]);
  }

  // ---------- the second screen: a chart that grows from right to left while one climbs, up to where the ladder will stand
  let steps = [], sorts = [], cols = 0, peak = 6, flat = 0, extra = 0, front = -1, total = -1, passed = 0, reached = 0, said = 0, last = '';
  function lay() {
    const c = 48 * px, r = $('.climber').getBoundingClientRect(), o = climb.getBoundingClientRect(), x0 = r.left - o.left, x1 = r.right - o.left, t = $('.tool .talk', two).getBoundingClientRect(), p = two.getBoundingClientRect(), low = t.bottom - p.top, left = t.left - p.left, right = t.right - p.left; cols = Math.ceil(W / c); flat = clamp(Math.floor((W - x1 + 4 * px) / c), 1, cols - 1);
    const make = R => Array.from({ length: cols }, (_, i) => i <= flat ? 1 + Math.round((i / flat) ** .9 * (R - 1)) : W - i * c > x0 + 6 * px ? R : R + Math.min(3, i - Math.floor((W - x0 - 6 * px) / c))), clear = R => make(R).every((v, i) => { const a = W - (i + 1) * c, b = W - i * c; return b < left || a > right || H - (20 + v * 12) * px > low + 16 }) && (left > x1 || H - (20 + R * 12 + 78) * px > low);
    peak = Math.max(3, Math.min(16, Math.floor((.45 * H / px - 20) / 12))); if (W < 720) peak = 14; while (peak > 3 && !clear(peak)) peak--; steps = make(peak); sorts = steps.map((_, i) => { const l = listAt((i + .5) / cols * (GROW + .55) - .55); return l[i % l.length] }); build(cols2, cols); start.dataset.top = peak; document.dispatchEvent(new Event('measure'));
    guests.forEach((g, i) => { g.at = (H < 500 ? [4, 99, 99] : W < 720 ? [2, 1, 9] : W < 1100 ? [4, 2, 99] : [5, 9, 2])[i]; g.hidden = g.at >= flat; g.need = [1.75, 2, 2.2][i] }); front = -1; total = -1;
  }
  const tip = () => { if (!passed) return 0; const i = passed - 1, low = i ? steps[i - 1] : 0; return low + Math.max(0, Math.ceil((steps[i] - low) * clamp((front - i) * 1.15))) };   // the step that is being built, one log after the other
  const level = i => i === passed - 1 ? tip() : Math.max(i > 0 || front < 1 ? 0 : 1, steps[i] - (extra && i < passed - 1 ? extra : 0));
  function advance() {
    const f = calm ? cols : clamp((u + .55) / (GROW + .55)) * cols; if (f === front && total >= 0) return; const was = passed, had = reached; front = f; passed = Math.ceil(f - 1e-6); reached = tip();
    if (was !== passed || had !== reached || total < 0) for (let i = 0; i < cols; i++) { const v = level(i); css(cols2.children[i], { '--h': v, '--of': tile(sorts[i]) }); const g = guests.find(e => e.at === i); if (g) css(g, { '--i': i, '--h': v }) }
    const c = 48 * px, x = Math.max(-4, W - f * c); let d = `M${W + 4} ${at(level(0))}`; for (let i = 0; i < passed; i++) { if (i) d += `V${at(level(i))}`; d += `H${Math.max(x, W - (i + 1) * c).toFixed(1)}` } if (!passed) d = '';
    $('.edge', two).setAttribute('d', d); $('.fill', two).setAttribute('d', d && `${d}V${H + 4}H${W + 4}Z`); css(cols2, { 'clip-path': `inset(0 0 0 ${Math.max(0, Math.round(x / px) * px)}px)` }); if (q > 0 || f < cols) B.stale = true;
    if (reached > had && u < FROM + .4) for (let n = Math.max(had, reached - 4); n < reached; n++) { const i = Math.max(0, steps.findIndex(s => s > n)), low = i ? steps[i - 1] : 0, l = listAt(u), mine = i === passed - 1; if (W - (i + .5) * c < 40 || performance.now() - said < (W < 720 ? 300 : 110)) continue; said = performance.now(); const k = n === low && sorts[i] !== last ? sorts[i] : l.find(x => x !== last), e = SORTS[k]; last = k; pop(`+ ${e[0][es()]}`, clamp(W - (i + (steps[i] - low > 1 ? (n - low + .5) / (steps[i] - low) : .5)) * c, 62, W - 62), at(mine ? n + 1 : level(i)) - 20 + Math.min(0, u) * H, 0, k) }
    const sum = reached + extra; if (sum !== total) { total = sum; for (const t of talks) $('.sum', t).innerHTML = `${sum}<small>${both(sum === 1 ? 'log' : 'logs', sum === 1 ? 'registro' : 'registros')}</small>` }
  }
  function add(k, b) {
    const e = SORTS[k], [en, sp] = e[0].map(s => s.split(' ').slice(1).join(' ')); extra++; sorts[clamp(passed - 1, 0, cols - 1)] = k; keep(k, e[1], en, sp, e[2]); total = -1; advance(); B.stale = true;
    const [x, y] = mid(b); fly(x, y, k, 12); pop(`+ ${e[0][es()]}`, x, y - (W < 720 ? 18 : 24), 0, '', [0, .55, -.55], W < 720 ? 18 : 28);
  }

  // ---------- what was logged: words that break into their pixels, and light that flies up, waits at the top of the screen and turns out to be a thing
  const brush = sparks.getContext('2d'), bits = [], rain = [], things = [], pops = [], ICON = Object.fromEntries(Object.keys(SORTS).map(n => { const i = new Image(); i.src = `tower/hl-m-${n}.webp`; return [n, i] })), BRIGHT = ['#ffe28a', '#ff9c7a', '#8ce4ff', '#b0f08c', '#ffc4e4', '#ffffff'];
  const glow = document.createElement('canvas'), slate = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); { glow.width = glow.height = 32; const c = glow.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.22, '#fffffff0'); g.addColorStop(.4, '#ffffff50'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 0, 32, 32) }
  const spot = () => ({ x: H < 500 && W >= 720 ? W * .66 : W / 2, y: (W < 720 ? 30 : 42) * px + (W < 720 ? 20 : 34) });
  function bit(x, y, t, c) { const a = Math.random() * 6.283; if (bits.length > 130) bits.shift(); bits.push({ x, y, t, ms: 760 + Math.random() * 520, sx: Math.cos(a) * (60 + Math.random() * 130), sy: Math.sin(a) * 50, a: Math.random() * 6.283, r: .35 + Math.random() * .9, v: (.35 + Math.random() * .5) * (Math.random() < .5 ? 1 : -1), z: (10 + Math.random() * 16) * (W < 720 ? .62 : 1), c: c || BRIGHT[bits.length % 6] }) }
  function thing(k, t) { things.push({ k, t, a: things.length * 2.4 }); if (things.length > 7) things.shift() }
  function fly(x, y, k, n) { const now = performance.now(); thing(k, now + 700); for (let i = 0; i < (calm ? 5 : n); i++) bit(x, y, now + i * 22) }
  let turn = 0; function pop(text, x, y, wait = 0, k, sides, lift = H < 500 ? 24 : W < 720 ? 30 : 46) {  // sides: where the next ones go while the last one is still to be read
    if (calm) return; const size = W < 720 ? 19 : 26, pix = q > .5, font = pix ? `${W < 720 ? 16 : 32}px "STATS Pixel"` : `400 ${size}px -apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",sans-serif`; slate.font = font; const wide = Math.ceil(slate.measureText(text).width) + 4, a = Math.ceil(wide / px), b = Math.ceil(size * 1.5 / px); if (sides) { turn = pops.some(p => p.sides && performance.now() - p.t < STAY + 200) ? (turn + 1) % sides.length : 0; x = clamp(x + sides[turn] * (wide + 10), wide / 2 + 8, W - wide / 2 - 8) } slate.canvas.width = a; slate.canvas.height = b; slate.setTransform(1 / px, 0, 0, 1 / px, 0, 0); slate.font = font; slate.textBaseline = 'middle'; slate.fillStyle = '#fff'; slate.fillText(text, 2, size * .75);
    const d = slate.getImageData(0, 0, a, b).data, dots = [], now = performance.now() + wait, s = spot(); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (d[(j * a + i) * 4 + 3] > 90) dots.push({ x: i * px - wide / 2, y: j * px - size * .75, d: Math.random() * 420 + i / a * 260, v: 900 + Math.random() * 900, w: (Math.random() - .5) * 90, c: Math.random() < .45 ? '#ffffff' : BRIGHT[Math.floor(Math.random() * 6)] });
    if (pops.length > 12) pops.shift(); const up = u > -.5; pops.push({ text, font, x, y, sides, lift, t: now, dots, from: () => (up ? Math.min(0, u) : u) * H }); pops.at(-1).was = pops.at(-1).from(); if (k) { thing(k, now + 2500); for (let i = 0; i < 3; i++) bit(s.x + (Math.random() - .5) * 60, s.y + 30, now + 2200 + i * 90) }
  }
  const STAY = 950; function float(now) {
    brush.clearRect(0, 0, W, H); const s = spot(), t = now / 1000, wide = Math.min(74, W * .15), sq = smooth((q - .02) / .25), back = smooth((q - .58) / .2), snap = v => Math.round(v / px) * px;
    // pixels that fall out of the other world, more and more of them
    if (!calm && q < .9) { const p = u < -.4 ? (LOGS.length ? .04 : 0) : .06 + clamp((u + .4) / (FROM + .6)) * .4 + Math.sin(clamp(q / .7) * Math.PI) * .9; if (Math.random() < p && rain.length < 170) rain.push({ x: Math.random() * W, y: -8, v: 1.6 + Math.random() * 4.2, z: Math.random() < .3 ? 2 : 1, end: H * (.25 + Math.random() * .75), c: BRIGHT[Math.floor(Math.random() * 6)] }) }
    for (let i = rain.length; i--;) { const r = rain[i]; r.y += r.v; if (r.y > r.end) { rain.splice(i, 1); continue } brush.globalAlpha = clamp((r.end - r.y) / 90) * (1 - smooth((q - .75) / .15)); brush.fillStyle = r.c; brush.fillRect(snap(r.x), snap(r.y), r.z * px, r.z * px) }
    for (let i = pops.length; i--;) {
      const p = pops[i], e = now - p.t; if (e < 0) continue; if (e > STAY + 2700) { pops.splice(i, 1); continue } const go = p.from() - p.was, rise = y => y - smooth(e / STAY) * p.lift;
      if (e < STAY) { const z = ease(clamp(e / 200)); brush.save(); brush.translate(p.x, rise(p.y) + go); brush.scale(z, z); brush.globalAlpha = z; brush.font = p.font; brush.textBaseline = 'middle'; brush.textAlign = 'center'; brush.fillStyle = '#fff'; brush.fillText(p.text, 0, 0); brush.restore(); continue }
      for (const d of p.dots) { const k = clamp((e - STAY - d.d) / d.v), m = k * k * (3 - 2 * k); if (k >= 1) continue; const x = p.x + d.x + (s.x - p.x - d.x) * m * m + Math.sin(k * 3.14) * d.w, y = rise(p.y) + d.y + (s.y - p.y - d.y) * m + go * (1 - m); brush.globalAlpha = k > .8 ? (1 - k) * 5 : 1; brush.fillStyle = k > .12 ? d.c : '#fff'; brush.fillRect(snap(x), snap(y), px, px) } }
    brush.globalAlpha = 1;
    for (const b of bits) { const k = (now - b.t) / b.ms; if (k < 0) continue; const ox = s.x + Math.cos(b.a + t * b.v) * wide * b.r, oy = s.y + Math.sin(b.a * 1.7 + t * b.v * 1.3) * 20 * b.r; let x = ox, y = oy; if (k < 1) { const e = k * k * (3 - 2 * k), j = Math.sin(k * Math.PI); x = b.x + (ox - b.x) * e + b.sx * j; y = b.y + (oy - b.y) * e + b.sy * j } if (back) { x += (s.x - x) * back; y -= back * 90 } const a = (1 - back) * (k < 1 ? 1 : .78 + Math.sin(t * 3 + b.a) * .22); if (a <= 0) continue;
      if (sq < 1) { brush.globalAlpha = a * (1 - sq); brush.drawImage(glow, x - b.z / 2, y - b.z / 2, b.z, b.z) } if (sq > 0) { brush.globalAlpha = a * sq; brush.fillStyle = b.c; const z = b.z > 16 ? 2 * px : px; brush.fillRect(snap(x), snap(y), z, z) } }
    brush.globalAlpha = 1;
    things.forEach((g, i) => { const on = smooth((q - .22 - i * .012) / .07), up = smooth((q - .6 - i * .03) / .14); if (!on || up >= 1 || now < g.t) return; const n = things.length, x = s.x + (n > 1 ? (i - (n - 1) / 2) * Math.min(26 * px, 190 / n) : 0), y = s.y + Math.sin(t * 2.2 + g.a) * 5, z = 18 * px; brush.save(); brush.beginPath(); brush.rect(0, s.y - 24 - 14 * px * (1 - up), W, H); if (up) brush.clip(); brush.globalAlpha = Math.round(on * 4) / 4; brush.drawImage(ICON[g.k], snap(x + (s.x - x) * up - z / 2), snap(y - z / 2 - up * up * 130), z, z); brush.restore() });
  }

  // ---------- the climb through it
  let moved = false; const halls = $$('.hall', start), tools = $$('.tool', start); function look() {
    u = -climb.scrollTop / H - 1; q = clamp((u - FROM) / LONG); const on = document.body.classList; on.toggle('deep', u > MORE - .25); on.toggle('magic', q > .22);
    const deep = q > .5; if (halls[0].inert !== !deep) halls[0].inert = !deep; if (tools[1].inert !== deep) tools[1].inert = deep; const o = clamp(1 - (u + 1) * 5); hint.style.opacity = o; hint.style.visibility = o ? '' : 'hidden';
    if (u > -.97 && u < .5 && !LOGS.length && !moved) { moved = true; log($('.log', one)) }                       // who climbs without a tap logs the first one by climbing
    tint(); advance(); for (const g of guests) g.classList.toggle('up', !g.hidden && u > g.need && passed > g.at + 1);
  }
  hint.onclick = () => climb.scrollTo({ top: -H * 1.35, behavior: calm ? 'auto' : 'smooth' });
  function size() {
    W = one.clientWidth; H = climb.clientHeight; px = parseFloat(getComputedStyle($('.climber')).width) / 60; count = Math.ceil(W / 48 / px); rows = clamp(Math.floor(W < 720 ? ((H - $('.log', one).getBoundingClientRect().bottom + one.getBoundingClientRect().top - 34) / px - 92) / 12 : (.46 * H / px - 24) / 12), 4, W < 720 ? 13 : 16);
    const dpr = Math.min(2, devicePixelRatio || 1); sparks.width = W * dpr; sparks.height = H * dpr; brush.setTransform(dpr, 0, 0, dpr, 0, 0); brush.imageSmoothingEnabled = false; B.size(); grow(0); words(); lay(); look();
  }
  let idle = true; const tick = now => { if (!seen) { idle = true; return } if (u > -1) B.lift(u < FROM - EARLY * LONG ? -1 : (u - FROM) / LONG / .94); float(now); requestAnimationFrame(tick) };
  new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; if (seen && idle) { idle = false; requestAnimationFrame(tick) } }, { root: climb }).observe(start);

  // ---------- where they arrive: first what you logged, then a good while of it
  const SIZE = { bone: [51, 42], b4: [62, 12], clock: [43, 53], b5: [54, 11], b2: [58, 11], water: [33, 53], shoe: [51, 30], b3: [70, 15], globe: [45, 53], book: [34, 47], ball: [41, 41], coffee: [41, 49], b1: [66, 13], pig: [52, 52], cookie: [41, 41], weight: [47, 30], guitar: [31, 59] };
  const REST = 'b1 b4 weight b2 pig b4 b3 shoe b2 b1 globe b3 cookie b1 b2 clock b5 b4 coffee b2 b1 ball b3 guitar'.split(' '), NAME = { weight: ['Workout', 'Entreno'], pig: ['5 €', '5 €'], shoe: ['5 km', '5 km'], globe: ['Country', 'País'], cookie: ['Cookie', 'Galleta'], clock: ['8 h', '8 h'], water: ['Water', 'Agua'], coffee: ['Coffee', 'Café'], ball: ['Goal', 'Gol'], guitar: ['Song', 'Canción'] };
  const f1 = $('#f1'), heap = $('.pile'); let tops = [], top = -1;
  function pile() {
    let y = 0, side = 0; tops = []; top = -1; const mine = (LOGS.length ? LOGS : [{ th: 'book', name: ['Your 30 pages', 'Tus 30 páginas'], bare: ['30 pages', '30 páginas'] }]).slice(-6).map(l => [l.th, W < 720 ? l.bare : l.name]), all = [...mine, ...REST.map(n => [n, NAME[n]])];
    heap.innerHTML = all.map(([n, nm], i) => { const at = y; y += SIZE[n][1] - 1; tops.push(y); if (nm) side ^= 1; return `<div class="it ${side ? '' : 'lf'} ${i < mine.length ? 'own' : ''}" style="--y:${at};--x:${nm ? 0 : Math.round(Math.sin(i * 2.3) * 7)}"><img src="tower/th-${n}.webp" alt="" style="--w:${SIZE[n][0]};--h:${SIZE[n][1]}">${nm ? `<span class="pxt plate">${nm[es()]}</span>` : ''}</div>` }).join('') + `<div class="rider" style="--y:0"><img src="tower/big-everyday${still}.webp" alt=""><b class="pxt plate">0</b></div>`; heap.style.height = `calc(var(--p)*${y + 110})`; stand();
  }
  $('.more').onclick = () => { if (top + 1 < tops.length) climb.scrollBy({ top: -(tops[top + 1] - (top < 0 ? 0 : tops[top])) * px - 1 }) };
  function stand() {
    const r = heap.getBoundingClientRect(), c = climb.getBoundingClientRect(), y = (r.bottom - (c.top + c.height * .56)) / px; f1.classList.toggle('going', $('.cap', f1).getBoundingClientRect().top > c.bottom - 40); let n = -1; while (n + 1 < tops.length && tops[n + 1] <= y) n++; if (n === top) return;
    const up = n > top, rider = $('.rider', heap), from = top < 0 ? 0 : tops[top], to = n < 0 ? 0 : tops[n]; $$('.it', heap).forEach((e, i) => { const was = e.classList.contains('up'); e.classList.toggle('up', i <= n); if (!was && i <= n && !calm) e.animate({ transform: [`translateX(${i % 2 ? '' : '-'}150px)`, 'none'] }, { duration: 210, easing: 'cubic-bezier(.2,.7,.3,1)' }) });
    top = n; rider.style.setProperty('--y', to); $('b', rider).textContent = n + 1; if (up && !calm) rider.firstElementChild.animate([{ transform: `translateY(${(to - from) * px}px)` }, { transform: 'translateY(-26px)', offset: .5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
  }
  climb.addEventListener('scroll', () => { look(); stand() }, { passive: true });
  new ResizeObserver(size).observe(one); paper(); size(); pile(); document.addEventListener('lang', () => { words(); B.fresh(); lay(); look(); pile() }); document.fonts?.ready.then(() => { B.stale = true });
}
