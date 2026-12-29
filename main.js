{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Dark / light switch. Follows the visitor's device until they choose, then remembers.
const root = document.documentElement, sw = document.getElementById('mode');
const setMode = m => { root.dataset.mode = m; sw.setAttribute('aria-checked', m === 'dark'); };
setMode(root.dataset.mode || 'light');
sw.addEventListener('click', () => { const m = root.dataset.mode === 'dark' ? 'light' : 'dark'; setMode(m); try { localStorage.setItem('mode', m); } catch {} });

// Quote slider buttons.
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const q = document.querySelector('.quotes'); q.scrollBy({left: b.dataset.go * (q.firstElementChild.offsetWidth + 40), behavior: calm ? 'auto' : 'smooth'}); }));

// Loops play only while on screen. Click, or press Enter, to pause one.
const watch = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !calm && !v.dataset.held) v.play().catch(() => {}); else v.pause();
}), {threshold: .15});
document.querySelectorAll('video').forEach(v => {
  watch.observe(v);
  if (v.closest('a')) return;
  v.tabIndex = 0; v.style.cursor = 'pointer';
  const flip = () => { if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = 1; v.pause(); } };
  v.addEventListener('click', flip);
  v.addEventListener('keydown', e => { if (e.key === 'Enter') flip(); });
});

// Full films: once one is on Vimeo, put its number here and a player replaces the loop.
const FILMS = { /* tale: 123456789 */ };
for (const [name, id] of Object.entries(FILMS)) {
  const v = document.querySelector(`video[data-film="${name}"]`);
  if (!v) continue;
  const f = document.createElement('iframe');
  f.src = `https://player.vimeo.com/video/${id}`; f.allow = 'fullscreen; picture-in-picture'; f.title = v.getAttribute('aria-label');
  f.style.cssText = `width:100%;border:0;aspect-ratio:${v.getAttribute('width')}/${v.getAttribute('height')}`;
  v.replaceWith(f);
}

// Marker-pen doodles draw themselves when they come into view.
if (!calm) {
  const pen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); pen.unobserve(e.target); } }), {threshold: .3});
  document.querySelectorAll('.ink').forEach(s => { s.classList.add('wait'); pen.observe(s); });
}

// The walk. data-line = marker drawing (home); without it = painted scenes (About).
document.querySelectorAll('.walk').forEach(svg => {
  const NS = 'http://www.w3.org/2000/svg', $ = s => svg.querySelector(s), line = 'line' in svg.dataset, wide = svg.viewBox.baseVal.width;
  const el = (p, t, a) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p.append(n); return n; };
  const K = '#141413', W = '#fff', world = $('.world-strip');
  const sketch = (g, k) => {
    const d = [
      // Ibadan: sun, hills, rooftops
      'M700 250a46 46 0 1 0 92 0a46 46 0 1 0-92 0M746 184v-24M812 204l18-18M680 204l-18-18M832 250h24M660 250h-24M20 330Q170 210 330 300T640 320' +
      [40, 190, 350, 520, 830].map((x, i) => `M${x} ${340 - i % 2 * 14}l28-34h70l28 34zM${x + 14} ${340 - i % 2 * 14}V400M${x + 112} ${340 - i % 2 * 14}V400M${x + 52} 400v-30h22v30`).join(''),
      // Lagos: the bridge, a danfo, a screen on a desk
      'M20 330H420M220 330V190L40 330M220 190L100 330M220 190L160 330M220 190L280 330M220 190L340 330M220 190L400 330M80 330V400M360 330V400' +
      'M470 380V290q0-16 16-16h170l44 52v54zM470 330H700M470 344H700M494 290h44v28h-44zM556 290h44v28h-44zM618 290h36l22 28h-58zM500 384a20 20 0 1 0 40 0a20 20 0 1 0-40 0M630 384a20 20 0 1 0 40 0a20 20 0 1 0-40 0' +
      'M760 250h160v96H760zM780 276h50M842 276h56M780 300h80M780 324h34M840 346v24M740 370H950M760 370V400M930 370V400',
      // Manchester: terraces, rain, a worker bee
      [30, 160, 290, 420].map(x => `M${x} 400V300l65-46 65 46V400M${x + 24} 318h26v30h-26zM${x + 76} 400v-46h30v46M${x + 96} 262v-28h18v42`).join('') +
      'M660 250a34 34 0 0 1 20-62a50 50 0 0 1 94-6a36 36 0 0 1 20 68zM676 280l-10 26M716 280l-10 26M756 280l-10 26M696 318l-10 26M736 318l-10 26' +
      'M850 330a38 24 0 1 0 76 0a38 24 0 1 0-76 0M876 310v40M898 308v44M880 306q-16-44 8-40t4 40M896 306q14-40 28-26t-20 30'];
    el(g, 'path', {d: d[k], fill: 'none', stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'});
    el(g, 'path', {d: 'M0 402Q250 396 500 402T1000 402', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 6});
  };
  const paint = (g, k) => {
    el(g, 'rect', {width: 1001, height: 480, fill: ['#d9d6cd', 'var(--room)', '#6b6b66'][k]});
    if (k === 0) {                                   // Ibadan: hills and rooftops
      el(g, 'circle', {cx: 760, cy: 120, r: 62, fill: W});
      el(g, 'path', {d: 'M0 250Q180 130 380 220T780 210T1000 250V400H0Z', fill: '#b5b1a7'});
      for (let r = 0; r < 3; r++) for (let x = 0; x < 9; x++) {
        const X = x * 116 + (r % 2) * 50 - 20, Y = 252 + r * 42 + (x * 37 % 22), w = 96;
        if (X < 0 || X + w > 1000) continue;
        el(g, 'rect', {x: X + 8, y: Y + 26, width: w - 16, height: 60, fill: r % 2 ? '#eceae4' : W});
        el(g, 'path', {d: `M${X} ${Y + 28}L${X + 22} ${Y}H${X + w - 22}L${X + w} ${Y + 28}Z`, fill: x % 3 ? K : '#5b5954'});
        el(g, 'rect', {x: X + 38, y: Y + 40, width: 14, height: 18, fill: K});
      }
    } else if (k === 1) {                            // The agency: desks, screens, a timeline
      for (let x = 0; x < 3; x++) {
        const X = 60 + x * 320;
        el(g, 'rect', {x: X, y: 70, width: 230, height: 140, fill: K});
        for (let l = 0; l < 4; l++) for (let c = 0, p = X + 16; c < 4; c++) { const w = 20 + (l * 31 + c * 47 + x * 13) % 40; el(g, 'rect', {x: p, y: 92 + l * 26, width: w, height: 16, fill: (l + c + x) % 3 ? W : '#8f8d87'}); p += w + 6; }
        el(g, 'rect', {x: X + 112, y: 210, width: 6, height: 80, fill: 'var(--roomline)'});
        el(g, 'rect', {x: X - 20, y: 290, width: 270, height: 10, fill: 'var(--roomline)'});
        el(g, 'path', {d: `M${X} 300V400M${X + 230} 300V400`, stroke: 'var(--roomline)', 'stroke-width': 6});
      }
    } else {                                         // Manchester: terraces and rain
      for (let x = 0; x < 6; x++) {
        const X = x * 166;
        el(g, 'path', {d: `M${X} 200L${X + 83} 130L${X + 166} 200V400H${X}Z`, fill: '#262624', stroke: K, 'stroke-width': 4});
        el(g, 'rect', {x: X + 116, y: 120, width: 22, height: 50, fill: '#262624'});
        el(g, 'rect', {x: X + 24, y: 224, width: 40, height: 52, fill: x % 2 ? '#e8e5dc' : '#454542'});
        el(g, 'rect', {x: X + 100, y: 224, width: 40, height: 52, fill: x % 3 ? '#454542' : '#e8e5dc'});
        el(g, 'rect', {x: X + 98, y: 312, width: 44, height: 88, fill: W});
      }
      for (let r = 0; r < 60; r++) { const x = r * 173 % 990, y = r * 97 % 380; el(g, 'path', {d: `M${x + 6} ${y}l-6 20`, stroke: W, 'stroke-width': 2, opacity: .5}); }
    }
    el(g, 'rect', {y: 398, width: 1001, height: 82, fill: [K, '#8f8d87', W][k]});
  };
  for (let i = 0; i < 3 + Math.ceil(wide / 1000); i++) { const g = el(world, 'g', {transform: `translate(${i * 1000} 0)`}); (line ? sketch : paint)(g, i % 3); }
  const parts = {}; svg.querySelectorAll('[data-j]').forEach(n => (parts[n.dataset.j] ??= []).push(n));
  const looks = [...svg.querySelectorAll('[data-look]')], label = $('.age'), names = ['18, Ibadan', '21, the agency', 'Now, Manchester'];
  const turn = (j, d) => parts[j].forEach(n => n.setAttribute('transform', `${n.dataset.at || ''}rotate(${d})`));
  const draw = t => {
    const x = t * 105 % 3000, stage = Math.floor(((x + wide / 2) % 3000) / 1000), p = t * 5.6;
    world.setAttribute('transform', `translate(${-x} 0)`);
    [['L', 0], ['R', Math.PI]].forEach(([s, o]) => {
      turn('thigh' + s, -27 * Math.sin(p + o)); turn('shin' + s, 6 + 46 * Math.max(0, Math.cos(p + o)));
      turn('arm' + s, 24 * Math.sin(p + o)); turn('fore' + s, -22 - 12 * Math.max(0, -Math.sin(p + o)));
    });
    const s = [.86, .95, 1.04][stage];
    $('.man').setAttribute('transform', `translate(${wide / 2} ${400 - 176 * s + 5 * Math.abs(Math.sin(p)) }) scale(${s})`);
    looks.forEach(n => n.style.display = n.dataset.look.includes(stage) ? '' : 'none');
    svg.style.setProperty('--shirt', (line ? ['#8f8d87', 'var(--ink)', 'var(--ink)'] : [W, K, K])[stage]); svg.style.setProperty('--leg', ['#4b4a47', '#3a3a38', '#6d6d69'][stage]);
    if (label.textContent !== names[stage]) label.textContent = names[stage];
  };
  svg.style.setProperty('--jacket', line ? 'var(--ink)' : K); svg.style.setProperty('--zip', line ? 'var(--paper)' : '#f5f4f0');
  let t0, seen = false;
  const tick = now => { t0 ??= now; draw((now - t0) / 1000); if (seen) requestAnimationFrame(tick); };
  draw(.25);
  const walkWatch = new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting && !calm; if (seen && !was) requestAnimationFrame(tick); });
  walkWatch.observe(svg);
});

// Header: the page you're on turns gray. Project pages count as Work, articles as Journal.
const nav = [...document.querySelectorAll('header.top nav a')], journal = document.getElementById('journal');
let inJournal = false;
const mark = () => {
  const on = document.querySelector('[data-view].on'), id = on ? on.id : (location.pathname.split('/').pop().replace('.html', '') || 'index');
  const at = id === 'home' || id === 'index' ? (inJournal ? 'Journal' : '') : id === 'about' ? 'About' : id === 'editing-to-brands' ? 'Journal' : 'Work';
  nav.forEach(a => a.textContent === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
};
if (journal) new IntersectionObserver(([e]) => { inJournal = e.isIntersecting; mark(); }, {rootMargin: '-45% 0px -45% 0px'}).observe(journal);
mark();

// Preview only: every page lives in one file, so links swap views.
if (document.body.classList.contains('preview')) {
  const show = () => {
    const hit = document.getElementById(location.hash.slice(1)) || document.getElementById('home'), view = hit.closest('[data-view]') || document.getElementById('home');
    document.querySelectorAll('[data-view]').forEach(v => v.classList.toggle('on', v === view));
    mark();
    hit === view ? scrollTo({top: 0, behavior: 'instant'}) : hit.scrollIntoView({behavior: 'instant'});
  };
  addEventListener('hashchange', show); show();
}
}
