import { parse } from 'node-html-parser';

/**
 * Presentation of a rendered article body. No word of the text is added, removed or moved.
 * - Series ("Engineers." "Researchers." "Founders.", or lines that all open with the same word)
 *   are grouped, so they read as one cadence instead of a column of gaps.
 * - The pull quote, a verbatim sentence, is repeated beside its paragraph and hidden from assistive technology.
 * - External links get rel attributes.
 */
export function presentBody(html: string, pull?: string): string {
  const root = parse(html);
  for (const a of root.querySelectorAll('a[href^="http"]')) a.setAttribute('rel', 'noopener');
  const blocks = root.childNodes.filter((n) => n.toString().trim()).map((n) => {
    const el = n as unknown as { tagName?: string; text: string }, t = el.text.trim(), w = t.split(/\s+/);
    return { html: n.toString(), text: t, line: el.tagName === 'P' && t.length <= 90 && !n.toString().includes('<br'), first: w[0], tiny: w.length <= 4 };
  });
  const out: string[] = []; let pulled = !pull;
  for (let i = 0; i < blocks.length; ) {
    let j = i + 1;
    while (j < blocks.length && blocks[i].line && blocks[j].line && ((blocks[j].tiny && blocks[j - 1].tiny) || blocks[j].first === blocks[j - 1].first)) j++;
    // A longer opening line introduces the series; it does not belong to it.
    const rest = blocks.slice(i + 1, j).map((b) => b.text.length).sort((a, b) => a - b);
    if (j - i >= 4 && blocks[i].text.length > 1.4 * rest[rest.length >> 1]) j = i + 1;
    if (j - i >= 3) out.push(`<div class="cadence">${blocks.slice(i, j).map((b) => b.html).join('')}</div>`); else out.push(...blocks.slice(i, j).map((b) => b.html));
    if (!pulled && i > 2 && blocks.slice(i, j).some((b) => b.text.includes(pull!))) { out.splice(out.length - (j - i >= 3 ? 1 : j - i), 0, `<aside class="pull" aria-hidden="true" data-pagefind-ignore>${pull}</aside>`); pulled = true; }
    i = j;
  }
  return out.join('\n');
}
