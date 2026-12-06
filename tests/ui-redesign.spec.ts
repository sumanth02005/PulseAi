import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'fs';

const OUT = 'artifacts/ui-redesign';
const routes: [string, string][] = [
  ['/', 'overview'], ['/#/models', 'models'], ['/#/github', 'github'],
  ['/#/news', 'news'], ['/#/brief', 'brief'], ['/#/observatory', 'observatory'], ['/#/about', 'about'],
];

async function errors(page: Page) {
  const errs: string[] = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push(String(e)));
  return errs;
}

for (const [path, name] of routes) {
  test(`ui ${name} dark + light, no errors`, async ({ page }) => {
    const errs = await errors(page);
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(900);
    mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: `${OUT}/${name}-desktop-dark.png`, fullPage: true });
    await page.getByRole('button', { name: /switch to light theme/i }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${name}-desktop-light.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow, `${name} horizontal overflow`).toBeFalsy();
    expect(errs, errs.join(' | ')).toHaveLength(0);
  });
}

test('mobile menu + responsive layout', async ({ page }) => {
  const errs = await errors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}/overview-mobile-dark.png`, fullPage: true });
  await page.getByRole('button', { name: /open menu/i }).click();
  await expect(page.getByRole('dialog', { name: /navigation menu/i })).toBeVisible();
  await page.screenshot({ path: `${OUT}/overview-mobile-menu.png` });
  await page.getByRole('link', { name: 'AI Models', exact: true }).last().click();
  await expect(page).toHaveURL(/#\/models/);
  await expect(page.getByRole('heading', { name: /AI Model Explorer/i })).toBeVisible();
  expect(errs, errs.join(' | ')).toHaveLength(0);
});

test('ist timestamps still render', async ({ page }) => {
  await page.goto('/#/observatory', { waitUntil: 'networkidle' });
  const body = await page.locator('body').innerText();
  if (!/No activity/.test(body)) expect(body).toMatch(/IST/);
});
