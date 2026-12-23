/* Shared motion engine: page curtain, cursor, reveals, pixel-resolve images, dithered video. No libraries. */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const DPR = () => Math.min(devicePixelRatio || 1, 2);

/* ---------------- pixel curtain: every page opens and closes in squares ---------------- */
const Curtain = (() => {
  const el = document.createElement('div'); el.id = 'curtain';
  const lbl = document.createElement('div'); lbl.className = 'lbl mono'; el.appendChild(lbl);
  let cells = [];
  function build() {
    el.querySelectorAll('i').forEach(i => i.remove());
    const cols = innerWidth < 700 ? 6 : 12, size = innerWidth / cols, rows = Math.ceil(innerHeight / size);
    el.style.gridTemplateColumns = `repeat(${cols},1fr)`; el.style.gridTemplateRows = `repeat(${rows},${size}px)`;
    cells = [];
    for (let i = 0; i < cols * rows; i++) { const c = document.createElement('i'); const x = i % cols, y = (i / cols) | 0; c._d = (x / cols) * 0.35 + Math.random() * 0.25 + (y / rows) * 0.1; el.insertBefore(c, lbl); cells.push(c); }
  }
  /* the squares open on the next frame, or after a quarter second in a browser that draws no frames; then the curtain leaves the page */
  let off = 0; const lift = () => { el.classList.add('open'); clearTimeout(off); off = setTimeout(() => { el.style.display = 'none'; }, RM ? 60 : 1300); };
  function open() { cells.forEach(c => c.style.transitionDelay = (RM ? 0 : c._d * 0.9) + 's'); requestAnimationFrame(lift); setTimeout(lift, 250); }
  function close(text, cb) { clearTimeout(off); el.style.display = ''; void el.offsetWidth; lbl.textContent = text || ''; cells.forEach(c => c.style.transitionDelay = (RM ? 0 : (0.6 - c._d) * 0.7) + 's'); el.classList.remove('open'); setTimeout(cb, RM ? 50 : 820); }
  document.addEventListener('DOMContentLoaded', () => { build(); if (performance.now() > 2400) lift(); document.body.appendChild(el); document.documentElement.classList.add('curtain-on'); setTimeout(lift, 2500); });
  addEventListener('pageshow', e => { if (e.persisted) lift(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href'); if (!href || href.startsWith('#') || href.startsWith('mailto:') || /^https?:/.test(href)) return;
    e.preventDefault(); close(a.dataset.label || '', () => location.href = href);
  });
  return { open, close };
})();

/* ---------------- cursor ---------------- */
const Cursor = (() => {
  if (TOUCH) return { set() {} };
  const el = document.createElement('div'); el.id = 'cur'; el.innerHTML = '<div class="d"></div><div class="l"></div>';
  let x = -100, y = -100, tx = -100, ty = -100;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(el));
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  document.addEventListener('pointerover', e => {
    const a = e.target.closest('a,button,[data-cur]'); el.classList.toggle('hov', !!a);
    const l = a && a.dataset.cur; el.classList.toggle('lab', !!l); if (l) el.querySelector('.l').textContent = l;
  });
  (function f() { x += (tx - x) * 0.25; y += (ty - y) * 0.25; el.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(f); })();
  return { el };
})();

/* ---------------- reveals ---------------- */
function splitWords(el) {
  if (el._split) return; el._split = 1;
  const walk = n => { [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w)); else { const s = document.createElement('span'); s.className = 'split-w'; s.innerHTML = '<span></span>'; s.firstChild.textContent = w; f.appendChild(s); } }); c.replaceWith(f); }
    else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
  }); };
  walk(el);
  $$('.split-w>span', el).forEach((s, i) => s.style.transitionDelay = Math.min(i * 0.035, 0.8) + 's');
}
const revealIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } }), { threshold: 0.05, rootMargin: '0px 0px -2% 0px' });
function reveals(root = document) { $$('[data-split]', root).forEach(splitWords); $$('.rv,[data-split]', root).forEach(el => revealIO.observe(el)); }

/* ---------------- images ---------------- */
const imgCache = {};
function loadImg(src) { return imgCache[src] || (imgCache[src] = new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; })); }
function coverRect(sw, sh, W, H, fit) { const s = fit === 'contain' ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh); const w = W / s, h = H / s; return [(sw - w) / 2, (sh - h) / 2, w, h, s]; }
const _tmp = document.createElement('canvas'), _tx = _tmp.getContext('2d');
function drawPx(cv, src, block, opt = {}) {
  const r = cv.getBoundingClientRect(), d = DPR();
  const W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'); const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height; if (!sw || !sh) return;
  const zoom = opt.zoom || 1; let [sx, sy, w, h] = coverRect(sw, sh, W, H); const zw = w / zoom, zh = h / zoom; sx += (w - zw) / 2 + (opt.ox || 0) * (w - zw); sy += (h - zh) / 2 + (opt.oy || 0) * (h - zh); w = zw; h = zh;
  const b = Math.max(1, Math.round(block * d));
  if (b <= 1) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(src, sx, sy, w, h, 0, 0, W, H); return; }
  const tw = Math.max(1, Math.ceil(W / b)), th = Math.max(1, Math.ceil(H / b));
  _tmp.width = tw; _tmp.height = th; _tx.imageSmoothingEnabled = true; _tx.drawImage(src, sx, sy, w, h, 0, 0, tw, th);
  c.imageSmoothingEnabled = false; c.drawImage(_tmp, 0, 0, tw, th, 0, 0, tw * b, th * b);
  if (b >= 8) { c.fillStyle = opt.grid || 'rgba(10,10,11,.25)'; for (let x = 0; x < W; x += b) c.fillRect(x, 0, Math.max(1, d), H); for (let y = 0; y < H; y += b) c.fillRect(0, y, W, Math.max(1, d)); }
}
/* canvas[data-px]: an image that resolves from coarse pixels to sharp when it enters (or with scroll) */
const PX = (() => {
  const items = [];
  const io = new IntersectionObserver(es => es.forEach(e => { const it = e.target._px; if (!it) return; it.vis = e.isIntersecting; if (e.isIntersecting) { if (!it.img) loadImg(it.src).then(i => { it.img = i; it.dirty = true; }); if (!it.t0) it.t0 = performance.now() + 120; } }), { rootMargin: '25% 0px' });
  function add(root = document) { $$('canvas[data-px]', root).forEach(cv => { if (cv._px) return; const it = { cv, src: cv.dataset.px, mode: cv.dataset.mode || 'enter', par: +cv.dataset.par || 0, img: null, t0: 0, b: -1, dirty: true, vis: false }; cv._px = it; items.push(it); io.observe(cv); }); }
  const steps = [72, 48, 32, 22, 15, 10, 7, 5, 3, 2, 1];
  function tick(now) {
    const vh = innerHeight;
    for (const it of items) {
      if (!it.img || !it.vis) continue;
      const r = it.cv.getBoundingClientRect(); let p;
      if (RM) p = 1; else if (it.mode === 'scroll') p = ease((vh - r.top) / (vh * 0.8)); else p = it.t0 ? ease((now - it.t0) / 1300) : 0;
      const b = steps[Math.min(steps.length - 1, Math.max(0, Math.floor(p * steps.length)))];
      const zoom = it.par ? 1 + it.par * 0.12 : 1, oy = it.par ? clamp(1 - (r.top + r.height) / (vh + r.height)) : 0;
      if (b !== it.b || it.dirty || (it.par && b === 1)) { it.b = b; it.dirty = false; drawPx(it.cv, it.img, b, { zoom, oy }); }
    }
  }
  addEventListener('resize', () => items.forEach(i => i.dirty = true));
  return { add, tick };
})();

/* ---------------- ordered dither: a video as 1-bit pixels, with a lens that shows the real picture ---------------- */
const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
class Dither {
  constructor(cv, opt = {}) { this.cv = cv; this.c = cv.getContext('2d'); this.small = document.createElement('canvas'); this.sx = this.small.getContext('2d', { willReadFrequently: true }); this.block = opt.block || 4; this.lens = opt.lens ?? 150; this.on = opt.on || 236; this.mx = -999; this.my = -999; this.lx = -999; this.ly = -999; this.glitch = 0; this.inv = {}; this.lr = 0; }
  resize() { const r = this.cv.getBoundingClientRect(), d = DPR(); this.W = Math.round(r.width * d); this.H = Math.round(r.height * d); this.cv.width = this.W; this.cv.height = this.H; this.d = d; }
  draw(v, key) {
    if (!this.W || !this.H) this.resize(); if (!this.W || !this.H || !v || v.readyState < 2) return false;
    const d = this.d, W = this.W, H = this.H, blk = Math.round((this.block + this.glitch * 20) * d);
    const w = Math.ceil(W / blk), h = Math.ceil(H / blk);
    if (this.small.width !== w || this.small.height !== h) { this.small.width = w; this.small.height = h; this.out = this.sx.createImageData(w, h); }
    const [sx, sy, sw, sh] = coverRect(v.videoWidth, v.videoHeight, W, H);
    this.sx.drawImage(v, sx, sy, sw, sh, 0, 0, w, h);
    const src = this.sx.getImageData(0, 0, w, h).data, o = this.out.data; let sum = 0;
    for (let i = 0; i < src.length; i += 4) sum += src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114;
    const mean = sum / (src.length / 4) / 255;
    if (this.inv[key] === undefined) this.inv[key] = mean > 0.5; const inv = this.inv[key];
    // halftone squares: each cell is one pixel of the frame, its size is its brightness
    const c = this.c; c.fillStyle = '#0A0A0B'; c.fillRect(0, 0, W, H); c.fillStyle = `rgb(${this.on},${this.on},${this.on})`;
    const g = Math.max(1, Math.round(blk * 0.12));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; let l = (src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114) / 255; if (inv) l = 1 - l;
      l = clamp((l - 0.08) * 1.25); if (l < 0.05) continue;
      const s = Math.max(g, Math.round((blk - g) * Math.sqrt(l))); const o2 = (blk - s) >> 1;
      c.fillRect(x * blk + o2, y * blk + o2, s, s);
    }
    // lens: the real frame, under the cursor
    this.lx += (this.mx - this.lx) * 0.18; this.ly += (this.my - this.ly) * 0.18;
    const tr = this.mx > -900 ? this.lens * d : 0; this.lr += (tr - this.lr) * 0.12;
    if (this.lr > 2) {
      const R = this.lr, cx = this.lx * d, cy = this.ly * d, bs = 6 * d;
      c.save(); c.beginPath();
      // a pixel-stepped circle, not a smooth one
      for (let yy = -R; yy < R; yy += bs) { const half = Math.sqrt(Math.max(0, R * R - (yy + bs / 2) * (yy + bs / 2))); const x0 = Math.floor((cx - half) / bs) * bs, x1 = Math.ceil((cx + half) / bs) * bs; c.rect(x0, Math.floor((cy + yy) / bs) * bs, x1 - x0, bs); }
      c.clip(); c.imageSmoothingEnabled = true; c.drawImage(v, sx, sy, sw, sh, 0, 0, W, H); c.restore();
    }
    return true;
  }
}

/* ---------------- dot field (footer, case hero) ---------------- */
class Field {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.mx = -999; this.my = -999; const host = cv.parentElement; host.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); this.mx = e.clientX - r.left; this.my = e.clientY - r.top; }); host.addEventListener('pointerleave', () => { this.mx = this.my = -999; }); }
  tick(t) {
    const r = this.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const d = DPR();
    if (this.cv.width !== Math.round(r.width * d)) { this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); }
    const c = this.c, g = 22; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
    for (let y = g / 2; y < r.height; y += g) for (let x = g / 2; x < r.width; x += g) {
      const dx = x - this.mx, dy = y - this.my, dist = Math.hypot(dx, dy), k = dist < 200 ? 1 - dist / 200 : 0;
      const wv = 0.5 + 0.5 * Math.sin(t * 0.8 + x * 0.012 + y * 0.018);
      const s = 1.6 + k * 5 + wv * 0.6; c.fillStyle = `rgba(242,242,242,${0.07 + k * 0.6 + wv * 0.04})`;
      c.fillRect(x - s / 2 - dx * k * 0.12, y - s / 2 - dy * k * 0.12, s, s);
    }
  }
}

/* ---------------- shared boot ---------------- */
function navMark(id) { $$('nav.top .links a').forEach(a => a.classList.toggle('on', a.dataset.k === id)); }
const loops = [];
function onFrame(f) { loops.push(f); }
(function loop(now) { const t = now / 1000; PX.tick(now); for (const f of loops) f(now, t); requestAnimationFrame(loop); })(performance.now());
document.addEventListener('DOMContentLoaded', () => { reveals(); PX.add(); setTimeout(() => Curtain.open(), 60); });

/* ---------------- portfolio pages: shown as the printed page or as text that reads on a phone (assets/read.js) ---------------- */
const pad2 = n => String(n).padStart(2, '0');
function readHTML(n, name) {
  const R = READ[n]; let last = R.h || name; const nb = s => s.replace(/([\w’]+-[\w’]+)/g, '<span class="nb">$1</span>'); const un = s => String(s ?? '').replace(/(\d) (%|m|s|h|W|GW|GWp|TWh|km³?|px|days|min)(?![\w])/g, '$1\u00A0$2');
  const one = b => {
    if (b[0] === 'h') { last = b[1]; return `<h4 class="eb">${b[1]}</h4>`; }
    if (b[0] === 'c') return `<figure class="rc${b[5] ? ' wide' : ''}"><div><img src="rd/${b[1]}"${b[5] > 1 ? ` style="width:${b[5]}px"` : ''} width="${b[2]}" height="${b[3]}" loading="lazy" decoding="async" alt="${name} · ${last}"></div>${b[4] ? `<figcaption>${b[4]}</figcaption>` : ''}${b[5] ? '<span class="hint">Swipe to see all of it →</span>' : ''}</figure>`;
    if (b[0] === 's') return `<div class="rs"><b>${b[1]}</b><p>${un(b[2])}</p><small>${un(b[3])}</small></div>`;
    if (b[0] === 'i') return `<div class="ri"><h5>${b[1]}</h5>${b[2] ? `<p>${un(b[2])}</p>` : ''}</div>`;
    if (b[0] === 'q') return `<blockquote class="rq"><p>${nb(b[1])}</p>${b[2] ? `<small>${b[2]}</small>` : ''}</blockquote>`;
    if (b[0] === 't') return `<div class="rt">${b[2].map(r => `<div>${r[0] ? `<h5>${r[0]}</h5>` : ''}<dl>${b[1].map((c, j) => `<dt>${c}</dt><dd>${un(r[j + 1])}</dd>`).join('')}</dl></div>`).join('')}</div>`;
    return `<p class="rn">${un(b[1])}</p>`;
  };
  return `${R.e ? `<p class="eb">${R.e}</p>` : ''}${R.h ? `<h3>${nb(R.h)}</h3>` : ''}${R.p ? `<p class="in">${un(R.p)}</p>` : ''}${R.b.map(one).join('')}`;
}
function pagesHTML(nums, titleOf) {
  return `<div class="vsw" role="group" aria-label="How to read the pages"><button type="button" data-v="read">Read as text</button><button type="button" data-v="pages">See the pages</button></div>
<section class="boards">${nums.map((n, k) => `<div class="bp" id="pg${k + 1}">
  <figure class="board rv" data-k="${k}" data-full="pg/p${pad2(n)}.jpg?v=14" tabindex="0" role="button" aria-label="${titleOf(n)} · open full size"><img src="pg/p${pad2(n)}_s.jpg?v=14" srcset="pg/p${pad2(n)}_s.jpg?v=14 1440w, pg/p${pad2(n)}.jpg?v=14 2880w" sizes="(max-width:1740px) 100vw, 1680px" alt="${titleOf(n)}" loading="lazy"></figure>
  <article class="rd"><p class="k mono"><span>${pad2(k + 1)} / ${pad2(nums.length)}</span><button type="button" data-open="${k}">See the page ⤢</button></p>${readHTML(n, titleOf(n))}</article>
</div>`).join('')}</section>`;
}
function initPages(nums) {
  const host = $('.boards'), sw = $$('.vsw button');
  const set = v => { host.dataset.view = v; sw.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
  set(innerWidth <= 900 ? 'read' : 'pages'); sw.forEach(b => b.addEventListener('click', () => set(b.dataset.v)));
  const lb = $('#lb'), lbi = $('img', lb), bs = $$('.board'); let cur = 0, from = null;
  const open = k => { cur = (k + bs.length) % bs.length; lbi.src = bs[cur].dataset.full; lbi.alt = $('img', bs[cur]).alt; $('.n', lb).innerHTML = `${pad2(cur + 1)} / ${pad2(bs.length)}<i> · ${TITLES[nums[cur]]}</i>`; lb.scrollTo(0, 0); if (!lb.classList.contains('on')) { from = document.activeElement; lb.classList.add('on'); $('.x', lb).focus({ preventScroll: true }); } document.body.style.overflow = 'hidden'; };
  const close = () => { lb.classList.remove('on'); document.body.style.overflow = ''; if (from) from.focus({ preventScroll: true }); from = null; };
  $('.ar.pv', lb).addEventListener('click', e => { e.stopPropagation(); open(cur - 1); }); $('.ar.nx', lb).addEventListener('click', e => { e.stopPropagation(); open(cur + 1); });
  bs.forEach((b, k) => { b.addEventListener('click', () => open(k)); b.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open(k))); });
  $$('.rd [data-open]').forEach(b => b.addEventListener('click', () => open(+b.dataset.open)));
  lb.addEventListener('click', close);
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(cur + 1); if (e.key === 'ArrowLeft') open(cur - 1); if (e.key === 'Tab') { const F = $$('button', lb), k = F.indexOf(document.activeElement); e.preventDefault(); F[(k + (e.shiftKey ? F.length - 1 : 1)) % F.length].focus(); } });
}

/* ---------------- large headings: the first letter itself, not its empty side, stands on the left edge ---------------- */
function flush() {
  const c = document.createElement('canvas').getContext('2d');
  $$('.c-head h1,#work .whead h2,#about h2,footer.end .ty').forEach(e => { const s = getComputedStyle(e), t = e.textContent.trim()[0]; if (!t) return; c.font = `${s.fontWeight} 200px ${s.fontFamily}`; e.style.marginLeft = (c.measureText(t).actualBoundingBoxLeft / 200).toFixed(4) + 'em'; });
}
addEventListener('load', () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(flush));
