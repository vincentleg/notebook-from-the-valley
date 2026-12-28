import { expect, test } from '@playwright/test';
test('events filter by year, field, place and role, and the count follows', async ({ page }) => {
  await page.goto('/about/'); const sift = page.locator('.ev-sift'), n = page.locator('.ev-count'), all = await page.locator('.ev').count(); expect(all).toBeGreaterThanOrEqual(28); await expect(n).toHaveText(`${all} of ${all} events`);
  await sift.locator('[name=role]').selectOption('speaker'); await expect(page.locator('.ev:visible')).toHaveCount(2); await expect(n).toHaveText(`2 of ${all} events`);
  await sift.locator('[name=place]').selectOption('vegas'); await expect(page.locator('.ev-none')).toBeVisible(); await sift.getByRole('button').click(); await expect(n).toHaveText(`${all} of ${all} events`);
  for (const [k, v] of [['year', '2025'], ['field', 'hardware'], ['place', 'valley']]) { await sift.locator(`[name=${k}]`).selectOption(v); const want = await page.locator(`.ev[data-${k}~="${v}"]`).count(); expect(want).toBeGreaterThan(0); await expect(page.locator('.ev:visible')).toHaveCount(want); await sift.getByRole('button').click(); }
  await expect(page.locator('.ab-rooms')).not.toContainText(/TreeHacks|Dell/);
});
test('without JavaScript every event is listed', async ({ browser, baseURL }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(`${baseURL}/about/`); expect(await p.locator('.ev:visible').count()).toBeGreaterThanOrEqual(28); await expect(p.locator('.ev-sift')).toBeHidden(); await c.close(); });

const fill = async (page: import('@playwright/test').Page) => { await page.getByLabel('Name').fill('Ada Example'); await page.getByLabel('Email').fill('ada@example.org'); await page.getByLabel('Subject').fill('A visit'); await page.getByLabel('Message', { exact: true }).fill('I would like to show you a machine that works.'); };
test('contact: when no channel is open the page says so and sends nothing', async ({ page }) => {
  let posts = 0; await page.route('**/api/contact/', (r) => { if (r.request().method() === 'POST') posts++; return r.fulfill({ json: { open: false } }); });
  await page.goto('/contact/'); await expect(page.locator('.ct-state')).toContainText('Direct sending is not open yet'); await fill(page); await page.getByRole('button', { name: 'Copy the message' }).click(); await expect(page.locator('.ct-state')).toContainText(/Nothing has been sent yet|refused the copy/); expect(posts).toBe(0); await expect(page.locator('.ct-done')).toBeHidden();
});
test('contact: fields are checked, a failure keeps the text, and only a real success is confirmed', async ({ page }) => {
  let status = 502; const sent: any[] = []; await page.route('**/api/contact/', (r) => { if (r.request().method() === 'GET') return r.fulfill({ json: { open: true, token: 't' } }); sent.push(r.request().postDataJSON()); return r.fulfill({ status, json: status === 200 ? { sent: true } : { error: 'provider' } }); });
  await page.goto('/contact/'); const b = page.getByRole('button', { name: 'Send the message' }); await b.click(); await expect(page.locator('#ct-name')).toBeFocused(); await expect(page.locator('#ct-name-e')).toContainText('name'); expect(sent).toHaveLength(0);
  await page.locator('.ct-ways [data-reason]').nth(2).click(); await expect(page.getByLabel('Conference invitation')).toBeChecked(); await fill(page); await b.click(); await expect(page.locator('.ct-state')).toContainText('Not sent'); await expect(page.locator('.ct-done')).toBeHidden(); await expect(page.locator('#ct-message')).toHaveValue(/machine that works/);
  status = 200; await b.click(); await expect(page.locator('.ct-done')).toBeVisible(); await expect(page.locator('.ct-done')).toBeFocused(); expect(sent[1]).toMatchObject({ reason: 'Conference invitation', email: 'ada@example.org', website: '', token: 't' });
});
