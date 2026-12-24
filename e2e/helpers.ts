import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export async function quick(page: Page, cls: string, sub?: string, level = 1, name = 'Tess Tester', race?: string) {
  await page.goto('/');
  await page.getByRole('button', { name: /^New character/ }).click();
  await page.getByRole('group', { name: 'Class', exact: true }).getByRole('button', { name: new RegExp(`^${cls}`) }).click();
  for (let i = 1; i < level; i++) await page.getByRole('button', { name: 'Level: 1 more', exact: true }).click();
  if (sub) await page.getByRole('button', { name: new RegExp(`^${sub}`) }).first().click();
  if (race) await page.getByLabel('Race', { exact: true }).selectOption({ label: race });
  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByRole('button', { name: 'Make a complete character' }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await page.getByRole('button', { name: 'OK', exact: true }).click();
}
export const tab = (page: Page, name: string) => page.getByRole('navigation', { name: 'Parts of the sheet' }).getByRole('button', { name }).click();
/** Checks the page with axe, looks for sideways scrolling, and measures every button. */
export async function check(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(r.violations.map((v) => `${where}: ${v.id} ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    const wide = document.documentElement.scrollWidth - innerWidth;
    if (wide > 0) out.push(`the page is ${wide}px too wide`);
    document.querySelectorAll('button, select, input:not([type=file]), textarea').forEach((b) => {
      const q = b.getBoundingClientRect();
      if (q.width && (q.width < 47.5 || q.height < 47.5)) out.push(`small: ${(b.textContent || b.id).slice(0, 30)} ${Math.round(q.width)}x${Math.round(q.height)}`);
    });
    return out;
  });
  expect(bad, where).toEqual([]);
}
