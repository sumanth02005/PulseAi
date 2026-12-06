import { test, expect } from '@playwright/test';

const pages = [
  { path: '/', heading: /Stay ahead of AI/i },
  { path: '/#/models', heading: /AI Model Explorer/i },
  { path: '/#/github', heading: /GitHub Trends/i },
  { path: '/#/news', heading: /News/i },
  { path: '/#/brief', heading: /Daily Intelligence Brief/i },
  { path: '/#/observatory', heading: /Agent Observatory/i },
  { path: '/#/about', heading: /About Pulse AI/i },
];

for (const p of pages) {
  test(`navigates ${p.path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto(p.path);
    await expect(page.getByRole('heading', { name: p.heading }).first()).toBeVisible();
    expect(errors, `console errors on ${p.path}: ${errors.join(' | ')}`).toHaveLength(0);
  });
}

test('models page search filters cards', async ({ page }) => {
  await page.goto('/#/models');
  await page.getByLabel(/Search models/i).fill('qwen');
  await expect(page.getByRole('heading', { name: 'Qwen3' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Llama 4' })).toBeHidden();
});

test('news page category chips filter', async ({ page }) => {
  await page.goto('/#/news');
  await page.getByRole('button', { name: /^filter research$/i }).click();
  await expect(page.getByText(/preprint/i).first()).toBeVisible();
});
