/**
 * Motion for the whole site. The vocabulary comes from surveying: lines are traced, then the land rises to meet them.
 * CSS does the moving; this file only says when. Without it, or with reduced motion, everything is simply visible.
 */
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');

// 1. Things that come into view, once.
// A picture is uncovered only once it has arrived, so the movement is never spent on an empty frame.
const show = (el: Element) => { const img = el.matches('.r-img, .photo-in') ? el.querySelector('img') : null, go = () => el.classList.add('in'); if (!img || img.complete) go(); else { img.addEventListener('load', go, { once: true }); img.addEventListener('error', go, { once: true }); } };
const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { show(e.target); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -7% 0px', threshold: 0.01 });
// Quotations are split into words so that they can rise one after another. Screen readers still get one sentence.
if (!calm.matches) for (const p of document.querySelectorAll('.pull p')) {
  const words = p.textContent!.trim().split(/\s+/); p.replaceChildren(...words.flatMap((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', String(i)); s.textContent = w; return i ? [' ', s] : [s]; }));
}
document.querySelectorAll('[data-r]').forEach((el) => seen.observe(el));

// 2. The masthead. On the front page the nameplate scrolls away and the navigation stays, taking the colour of the section beneath it.
//    In an article it steps aside while you read down, comes back when you turn up, and then carries the title.
const head = document.querySelector<HTMLElement>('.site-head')!, home = head.classList.contains('is-home'), nav = head.querySelector<HTMLElement>('.nav')!;
const title = document.querySelector<HTMLElement>('.story h1'), brand = head.querySelector('.brand-name');
if (title && brand) { const t = document.createElement('span'); t.className = 'brand-title'; t.setAttribute('aria-hidden', 'true'); t.textContent = title.textContent; brand.after(t); }
const zones = [...document.querySelectorAll<HTMLElement>('[data-tint]')]; let last = scrollY, queued = false, turn = scrollY;
const measure = () => { if (home) root.style.setProperty('--np', `${-nav.offsetTop + 6}px`); };
const run = () => {
  queued = false; const y = scrollY, edge = home ? nav.offsetTop : 40;
  head.classList.toggle('is-stuck', y > edge);
  if (title) head.classList.toggle('is-reading', title.getBoundingClientRect().bottom < 0);
  if (Math.sign(y - last) !== Math.sign(last - turn)) turn = last; // direction changed here
  if (!home) { if (y < 120 || turn - y > 24) head.classList.remove('is-away'); else if (y - turn > 60) head.classList.add('is-away'); }
  const under = y > edge ? zones.findLast((z) => z.getBoundingClientRect().top <= 44) : undefined;
  head.dataset.on = under?.dataset.tint ?? ''; last = y;
};
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
addEventListener('resize', () => { measure(); run(); }); document.fonts?.ready.then(measure);
head.addEventListener('focusin', () => head.classList.remove('is-away')); measure(); run();

// 3. Reading progress, with a tick where each section of the article begins.
const bar = document.querySelector<HTMLElement>('.progress-line');
if (bar) {
  const ticks = [...document.querySelectorAll<HTMLElement>('.prose h2')].map((h) => { const i = document.createElement('i'); bar.append(i); return [h, i] as const; });
  const place = () => { const max = root.scrollHeight - innerHeight; for (const [h, i] of ticks) i.style.left = `${Math.min(100, ((h.getBoundingClientRect().top + scrollY - 100) / max) * 100)}%`; };
  new ResizeObserver(place).observe(document.body);
  const links = new Map([...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((a) => [a.hash.slice(1), a]));
  if (links.size) { const here = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { links.forEach((a) => a.removeAttribute('aria-current')); links.get(e.target.id)?.setAttribute('aria-current', 'location'); } }, { rootMargin: '-10% 0px -70% 0px' }); ticks.forEach(([h]) => here.observe(h)); }
}
