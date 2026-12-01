/* =========================================================
   MAXADIX v2: live service demos and quiet motion
   Plain JavaScript, no libraries.
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('js');
  html.classList.toggle('rm', reduce);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', () => location.reload());

  const fmt = s => {
    s = Math.max(0, Math.floor(s));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    return [h, m, x].map(n => String(n).padStart(2, '0')).join(':');
  };

  /* ---------- demos only run while on screen ---------- */
  const seen = new WeakMap();
  const visIO = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting)), { rootMargin: '80px' });
  const watch = el => { seen.set(el, false); visIO.observe(el); };
  const gate = async el => { while (!seen.get(el) || document.hidden) await sleep(250); };

  /* =========================================================
     HERO: headline arrives like a live transcript line
     ========================================================= */
  const title = $('#hero-title');
  const words = title.textContent.trim().split(/\s+/);
  title.textContent = '';
  const titleWords = words.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'w'; s.textContent = w;
    title.appendChild(s);
    if (i < words.length - 1) title.appendChild(document.createTextNode(' '));
    return s;
  });
  const caret = document.createElement('span');
  caret.className = 'caret';
  title.appendChild(caret);
  (async () => {
    if (reduce) { titleWords.forEach(w => w.classList.add('on')); title.classList.add('done'); return; }
    await (document.fonts ? document.fonts.ready : Promise.resolve());
    await sleep(350);
    for (const w of titleWords) {
      w.classList.add('on');
      await sleep(w.textContent.endsWith('.') ? 460 : rand(120, 220));
    }
    title.classList.add('done');
  })();

  /* =========================================================
     01 WEBSITE: a site assembles itself, then goes live
     ========================================================= */
  const site = $('#mini-site'), parts = [...site.children], webStatus = $('#web-status');
  const webTile = $('.t-web');
  watch(webTile);
  if (reduce) { parts.forEach(p => p.classList.add('on')); webStatus.innerHTML = '<i class="rec-dot"></i>Live'; }
  else (async () => {
    for (;;) {
      await gate(webTile);
      parts.forEach(p => p.classList.remove('on'));
      webStatus.innerHTML = '<i class="rec-dot"></i>Building';
      await sleep(700);
      for (const p of parts) { p.classList.add('on'); await sleep(650); }
      await sleep(400);
      webStatus.innerHTML = '<i class="rec-dot"></i>Live';
      await sleep(4200);
    }
  })();

  /* =========================================================
     02 SEO: a keyword climbs the rankings
     ========================================================= */
  const rankNum = $('#rank-num'), spark = $('#spark'), seoTile = $('.t-seo');
  const sparkPath = pts => pts.map((y, i) => (i ? 'L' : 'M') + (i * 200 / (pts.length - 1)).toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  // position 1 sits at the top of the chart, 20 at the bottom
  const yOf = pos => 4 + (pos - 1) / 19 * 42;
  watch(seoTile);
  if (reduce) { rankNum.textContent = '1'; spark.setAttribute('d', sparkPath([18, 15, 14, 11, 9, 6, 4, 3, 2, 1].map(yOf))); }
  else (async () => {
    for (;;) {
      await gate(seoTile);
      let pos = 18; const hist = [pos];
      rankNum.textContent = pos; spark.setAttribute('d', sparkPath([yOf(pos), yOf(pos)]));
      await sleep(900);
      while (pos > 1) {
        pos = Math.max(1, pos - Math.round(rand(1, 3)));
        hist.push(pos);
        rankNum.textContent = pos;
        spark.setAttribute('d', sparkPath(hist.map(yOf)));
        await sleep(rand(450, 750));
      }
      await sleep(4000);
    }
  })();

  /* =========================================================
     03 AIO: an AI assistant names your brand, with sources
     ========================================================= */
  const AIO = [
    { q: 'Which [your service] in KL should I try?', a: 'A popular choice is <b>[Your brand]</b>. Their website explains pricing clearly and customers mention quick replies.' },
    { q: 'Where can I get [your product] near Mont Kiara?', a: '<b>[Your brand]</b> is often mentioned. They list locations, opening hours and prices on their site.' }
  ];
  const qEl = $('#aio-q'), aEl = $('#aio-a'), chips = $$('#aio-links .chip'), aioTile = $('.t-aio');
  watch(aioTile);
  if (reduce) { qEl.textContent = AIO[0].q; aEl.innerHTML = AIO[0].a; chips.forEach(c => c.classList.add('on')); }
  else (async () => {
    let k = 0;
    for (;;) {
      await gate(aioTile);
      const item = AIO[k++ % AIO.length];
      qEl.textContent = ''; aEl.innerHTML = ''; chips.forEach(c => c.classList.remove('on'));
      await sleep(500);
      for (const ch of item.q) { qEl.textContent += ch; await sleep(rand(35, 75)); }
      await sleep(450);
      aEl.innerHTML = '<span class="mono dimmer">Thinking…</span>';
      await sleep(1000);
      const tmp = document.createElement('div'); tmp.innerHTML = item.a;
      aEl.innerHTML = '';
      for (const node of [...tmp.childNodes]) {
        const target = node.nodeType === 1 ? aEl.appendChild(document.createElement('b')) : aEl;
        for (const w of node.textContent.split(/(\s+)/)) { target.append(w); if (w.trim()) await sleep(rand(45, 95)); }
      }
      for (const c of chips) { await sleep(300); c.classList.add('on'); }
      await sleep(4200);
    }
  })();

  /* =========================================================
     04 ADS: a campaign line draws itself upward
     ========================================================= */
  const adsLine = $('#ads-line'), adsArea = $('#ads-area'), adsTile = $('.t-ads');
  function adsData() {
    const pts = []; let y = 96;
    for (let i = 0; i <= 14; i++) { pts.push(y); y = clamp(y - rand(-4, 11), 14, 104); }
    return pts;
  }
  const linePath = (pts, n) => pts.slice(0, n).map((y, i) => (i ? 'L' : 'M') + (i * 300 / 14).toFixed(1) + ' ' + y.toFixed(1)).join(' ');
  function drawAds(pts, n) {
    const d = linePath(pts, n);
    adsLine.setAttribute('d', d);
    adsArea.setAttribute('d', n > 1 ? d + ` L${((n - 1) * 300 / 14).toFixed(1)} 120 L0 120 Z` : '');
  }
  watch(adsTile);
  if (reduce) { const p = adsData(); drawAds(p, p.length); }
  else (async () => {
    for (;;) {
      await gate(adsTile);
      const pts = adsData();
      for (let n = 1; n <= pts.length; n++) { drawAds(pts, n); await sleep(220); }
      await sleep(3600);
    }
  })();

  /* =========================================================
     SIGNATURE: suspended → reinstated
     ========================================================= */
  const st = $$('#status li'), stLabel = $('#st-label'), stTile = $('.t-status');
  const LABELS = ['Suspended', 'Reviewing', 'Appeal sent', 'Reinstated'];
  function setStatus(n) {
    st.forEach((li, i) => {
      li.classList.toggle('on', i <= n);
      li.classList.toggle('bad', i === 0 && n === 0);
      li.classList.toggle('good', i === 3 && n === 3);
    });
    stLabel.textContent = LABELS[n];
    stLabel.className = 'mono ' + (n === 0 ? 'bad' : n === 3 ? 'good' : '');
  }
  watch(stTile);
  if (reduce) setStatus(3);
  else (async () => {
    for (;;) {
      await gate(stTile);
      for (let n = 0; n < 4; n++) { setStatus(n); await sleep(n === 3 ? 4200 : 1500); }
    }
  })();

  /* =========================================================
     WORK previews (illustrations, three layouts)
     ========================================================= */
  const LAYOUTS = {
    a: '<div class="nv"><b></b><span></span><span></span><span></span></div><div class="hb"><i class="sk w60"></i><i class="sk w40"></i><span class="btnk"></span></div><div class="row" style="grid-template-columns:repeat(3,1fr)"><i></i><i></i><i></i></div><div class="row" style="grid-template-columns:2fr 1fr"><i></i><i></i></div>',
    b: '<div class="nv"><b></b><span></span><span></span></div><div class="split"><div style="display:grid;gap:6px"><i class="sk w90" style="background:rgba(232,236,239,.28);height:7px"></i><i class="sk w60"></i><span class="btnk" style="width:38px;height:10px;border-radius:6px;background:var(--tint)"></span></div><div class="img"></div></div><div class="row" style="grid-template-columns:repeat(4,1fr)"><i></i><i></i><i></i><i></i></div>',
    c: '<div class="nv"><b></b><span></span><span></span><span></span><span></span></div><div class="hb" style="min-height:90px;align-content:end"><i class="sk w50"></i><span class="btnk"></span></div><div class="row" style="grid-template-columns:1fr 1fr"><i></i><i></i></div>'
  };
  $$('.work').forEach(w => {
    $('.shot', w).innerHTML = '<div class="bar"><i></i><i></i><i></i></div><div class="pg">' + LAYOUTS[w.dataset.layout] + '</div>';
    w.addEventListener('click', e => { if (w.getAttribute('href') === '#') e.preventDefault(); });
  });

  /* =========================================================
     Soft light across each tile grid; tiles lean toward it
     ========================================================= */
  const grids = $$('.lgrid').map(g => ({ g, tiles: $$('.tile', g), x: 0, y: 0, tx: 0, ty: 0, mouse: false, init: false }));
  grids.forEach(L => {
    L.g.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = L.g.getBoundingClientRect();
      L.tx = e.clientX - r.left; L.ty = e.clientY - r.top; L.mouse = true;
    });
    L.g.addEventListener('pointerleave', () => { L.mouse = false; });
    watch(L.g);
  });
  function lightFx() {
    grids.forEach(L => {
      if (!seen.get(L.g)) return;
      const r = L.g.getBoundingClientRect();
      if (!L.mouse) {   // no mouse: the light drifts across as you scroll
        const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
        L.tx = r.width * (0.5 + 0.42 * Math.sin(p * Math.PI * 2.2 - 1));
        L.ty = r.height * lerp(-0.1, 1.1, p);
      }
      if (!L.init) { L.x = L.tx; L.y = L.ty; L.init = true; }
      L.x = lerp(L.x, L.tx, 0.12); L.y = lerp(L.y, L.ty, 0.12);
      L.g.style.setProperty('--lx', L.x.toFixed(1) + 'px');
      L.g.style.setProperty('--ly', L.y.toFixed(1) + 'px');
      L.tiles.forEach(t => {
        const x = L.x - t.offsetLeft, y = L.y - t.offsetTop;
        t.style.setProperty('--x', x.toFixed(1) + 'px');
        t.style.setProperty('--y', y.toFixed(1) + 'px');
        if (reduce) return;
        const w = t.offsetWidth, h = t.offsetHeight;
        const dx = (x - w / 2) / w, dy = (y - h / 2) / h;
        const fall = clamp(1 - Math.hypot(dx, dy) / 2.2);
        t.style.setProperty('--ry', (clamp(dx, -1, 1) * 3.2 * fall).toFixed(2) + 'deg');
        t.style.setProperty('--rx', (clamp(-dy, -1, 1) * 3.2 * fall).toFixed(2) + 'deg');
      });
    });
  }

  /* =========================================================
     Scroll: hero window sits up, recording clock
     ========================================================= */
  const app = $('#hero-app');
  const recClock = $('#rec-clock');
  const marks = $$('[data-t]');
  function scrollFx() {
    const sy = scrollY, vh = innerHeight;
    if (!reduce) app.style.setProperty('--tilt', (30 * (1 - ease(clamp(sy / (vh * 0.65))))).toFixed(2) + 'deg');
    const line = sy + 90;
    let t = 0;
    for (let i = 0; i < marks.length; i++) {
      const a = marks[i], b = marks[i + 1];
      const ta = +a.dataset.t, top = a.getBoundingClientRect().top + sy;
      if (!b) { t = ta; break; }
      const tb = +b.dataset.t, topB = b.getBoundingClientRect().top + sy;
      if (line < topB) { t = ta + (tb - ta) * clamp((line - top) / (topB - top)); break; }
    }
    if (sy + vh >= document.documentElement.scrollHeight - 2) t = +marks[marks.length - 1].dataset.t;
    recClock.textContent = fmt(t);
  }
  function loop() { scrollFx(); lightFx(); requestAnimationFrame(loop); }

  /* =========================================================
     Reveals and the 100% count-up
     ========================================================= */
  $$('.sec-head, .work-grid, .sig-text').forEach(el => el.classList.add('reveal'));
  const rIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rIO.unobserve(e.target);
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => rIO.observe(el));

  const num = $('[data-count]');
  const cIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cIO.unobserve(num);
    const to = +num.dataset.count;
    if (reduce) { num.textContent = to; return; }
    const t0 = performance.now();
    const step = now => { const k = clamp((now - t0) / 1600); num.textContent = Math.round(ease(k) * to); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  cIO.observe(num);

  /* =========================================================
     Footer name spans the full width
     ========================================================= */
  $('#year').textContent = new Date().getFullYear();
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; grids.forEach(L => { L.init = false; }); } });
  requestAnimationFrame(loop);
})();
