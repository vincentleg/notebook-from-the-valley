// Maps with destinations: pointing at a place, reaching it with the keyboard or tapping it lights its line and shows what happened there.
for (const fig of document.querySelectorAll<HTMLElement>('.places, .isles, .eco, .triad')) {
  const ways = [...fig.querySelectorAll<SVGAElement>('a[data-way]')], notes = [...fig.querySelectorAll<HTMLElement>('.pl-panel > li')], panel = fig.querySelector<HTMLElement>('.pl-panel'), hint = fig.querySelector<HTMLElement>('.pl-hint');
  if (!panel) continue;
  fig.classList.add('is-live'); panel.setAttribute('aria-live', 'polite'); if (hint) hint.hidden = false;
  const pick = (id: string) => { for (const w of ways) { const on = w.dataset.way === id; w.classList.toggle('on', on); if (on) w.setAttribute('aria-current', 'true'); else w.removeAttribute('aria-current'); } for (const n of notes) n.classList.toggle('on', n.id === `to-${id}`); };
  for (const w of ways) {
    const id = w.dataset.way!;
    w.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(id); }); w.addEventListener('focus', () => pick(id));
    w.addEventListener('click', (e) => { e.preventDefault(); pick(id); const b = panel.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight) panel.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  }
}
