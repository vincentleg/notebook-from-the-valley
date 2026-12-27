/** Schematic journeys. A line says "I went there from San Francisco"; it says nothing about the route or the order. */
export type XY = readonly [number, number];
/** An arc from a to b that bows by a share k of the distance (positive: to the left of the way there). */
export const arc = (a: XY, b: XY, k: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], mx = a[0] + dx / 2 + dy * k, my = a[1] + dy / 2 - dx * k; return `M${a.join(' ')}Q${Math.round(mx)} ${Math.round(my)} ${b.join(' ')}`; };
export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

/** Which chronology entries belong to which place on the maps. */
export const HERE: Record<string, RegExp> = {
  'san-francisco-bay-area': /^San Francisco Bay Area$/, 'las-vegas': /^Las Vegas$/, 'brownsville-and-starbase': /^(Brownsville|Starbase)/, hawaii: /Hawaiʻi/,
  'san-francisco': /^San Francisco$/, oakland: /^Oakland$/, stanford: /^Stanford$/, 'mountain-view': /^Mountain View$/, 'san-jose': /^San Jose$/, gilroy: /^Gilroy$/,
  honolulu: /Hawaiʻi/, brownsville: /^Brownsville/, starbase: /^Starbase/,
};
