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
/** Chooses a button at the top of a sheet. On a phone, some of them are behind "More". */
export async function deed(page: Page, name: string) {
  const button = page.getByRole('button', { name, exact: true }), more = page.getByRole('button', { name: 'More', exact: true });
  await expect(button.or(more).first()).toBeVisible();
  if (!(await button.isVisible())) await more.click();
  await button.click();
}
/** Checks the page with axe, looks for sideways scrolling, and measures every button. */
export async function check(page: Page, where: string) {
  // The bars at the bottom stay on the screen and can cover a button while the page is not scrolled. That is not a fault, so they stand still in this check.
  await page.evaluate(() => { if (!document.getElementById('still-bars')) document.head.insertAdjacentHTML('beforeend', '<style id="still-bars">.axe .stick { position: static !important; }</style>'); document.documentElement.classList.add('axe'); });
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  await page.evaluate(() => document.documentElement.classList.remove('axe'));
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
