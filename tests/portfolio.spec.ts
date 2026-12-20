import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const slugs = ['legal-rag', 'evently', 'plantx', 'kvolt', 'payments', 'llm-fine-tuning'];

test('classic portfolio, contact, archive and keyboard architecture explorer', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/classic');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('intelligent');
  await expect(page.getByRole('link', { name: 'Explore my work' })).toHaveAttribute('href', '#work');
  await page.getByRole('link', { name: 'Explore my work' }).click();
  await expect(page).toHaveURL(/#work$/);
  const architecture = page.getByRole('tablist', { name: 'Legal RAG architecture' });
  await architecture.getByRole('tab', { name: 'Ask' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(architecture.getByRole('tab', { name: 'Retrieve' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Retrieve' })).toContainText('ChromaDB');
  await expect(page.getByRole('heading', { name: 'Copy Application Management System' })).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(1);
  await expect(page.locator('#contact').getByRole('link', { name: 'Résumé' })).toHaveAttribute('download', '');
  expect(errors).toEqual([]);
});

test('mobile menu, reduced-motion poster and layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/classic');
  await expect(page.locator('.hero-art')).toHaveAttribute('data-render', 'poster');
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByRole('link', { name: 'Work' })).toBeVisible();
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBe(0);
});

test('Evently gallery and screenshot dialog', async ({ page }) => {
  await page.goto('/work/evently');
  await expect(page.getByText('159', { exact: true })).toBeVisible();
  await expect(page.getByText('95.5%', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Next screenshot' }).click();
  await expect(page.locator('.gallery-caption')).toHaveText('Booking dialog');
  await page.getByRole('button', { name: 'Open screenshot full size' }).click();
  await expect(page.getByRole('dialog', { name: 'Booking dialog' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Open screenshot full size' })).toBeFocused();
});

test('case studies, valid public media, sitemap, robots and PDF', async ({ request }) => {
  for (const slug of slugs) {
    const response = await request.get(`/work/${slug}`);
    expect(response.ok()).toBeTruthy();
    const body = await response.text();
    expect(body).toContain('System architecture');
    expect(body).toContain('My contribution');
    if (slug === 'plantx') {
      for (const label of ['Chilli Disease','Cotton Disease','Groundnut Disease','Healthy','Heat Stress','Maize Disease','Sorghum Disease']) expect(body).toContain(label);
    }
    if (['kvolt','payments','llm-fine-tuning'].includes(slug)) expect(body).toContain('AI-generated concept illustration');
  }
  const resume = await request.get('/naveen-mustipalli-resume.pdf');
  expect(resume.ok()).toBeTruthy();
  expect(resume.headers()['content-type']).toContain('application/pdf');
  await expect((await request.get('/robots.txt')).text()).resolves.toContain('Sitemap:');
  await expect((await request.get('/sitemap.xml')).text()).resolves.toContain('/work/legal-rag');
  const model = await request.get('/media/signal-core.glb');
  expect((await model.body()).subarray(0, 4).toString()).toBe('glTF');
});

test.describe('progressive enhancement', () => {
  test.use({ javaScriptEnabled: false });

  test('core content, route navigation, résumé and email are available without JavaScript', async ({ page }) => {
    await page.goto('/classic');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('intelligent');
    await expect(page.getByRole('link', { name: 'Résumé', exact: true }).first()).toHaveAttribute('href', '/naveen-mustipalli-resume.pdf');
    await page.getByRole('link', { name: 'Read case study' }).first().click();
    await expect(page).toHaveURL(/work\/legal-rag$/);
    await expect(page.getByRole('heading', { name: 'My contribution' })).toBeVisible();
    await expect(page.locator('#contact a[href^="mailto:"]')).toHaveCount(1);
  });
});

for (const path of ['/', '/classic', ...slugs.map((slug) => `/work/${slug}`)]) {
  test(`WCAG A/AA automated checks for ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}
