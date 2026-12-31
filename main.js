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

// "Play the film": the player opens in place of the loop. In the private preview the link goes to Behance instead.
if (!document.querySelector('.preview')) document.querySelectorAll('[data-embed]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = a.dataset.embed; f.allow = 'autoplay; fullscreen'; f.allowFullscreen = true; f.title = 'The film';
  a.parentNode.replaceChildren(f); f.focus();
}));

// Marker-pen doodles draw themselves when they come into view.
if (!calm) {
  const pen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); pen.unobserve(e.target); } }), {threshold: .3});
  document.querySelectorAll('.ink').forEach(s => { s.classList.add('wait'); pen.observe(s); });
}

// The header slides out as the footer slides in, by the same amount.
const bar = document.querySelector('header.top'), foot = document.getElementById('hello');
let due = 0;
const slide = () => { due = 0; const h = bar.offsetHeight + 2, y = bar.matches(':focus-within') && bar.querySelector(':focus-visible') ? 0 : bar.classList.contains('open') ? 0 : Math.max(0, Math.min(h, scrollY, innerHeight - foot.getBoundingClientRect().top)); bar.style.transform = y ? `translateY(${-y}px)` : ''; };
const ask = () => { due ||= requestAnimationFrame(slide); };
for (const e of ['scroll', 'resize', 'hashchange', 'focusin', 'focusout']) addEventListener(e, ask, {passive: true});
ask();

// Header: the world you're in turns gray, on its own page and on every page inside it.
const nav = [...document.querySelectorAll('#menu > a')];
const mark = () => {
  const at = (document.querySelector('[data-view].on') || document.querySelector('main')).dataset.world;
  nav.forEach(a => a.textContent === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
};
mark();

// Phone menu.
const burger = document.getElementById('burger');
const menu = open => { burger.setAttribute('aria-expanded', open); bar.classList.toggle('open', open); };
burger.addEventListener('click', () => menu(!bar.classList.contains('open')));
document.getElementById('menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });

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
