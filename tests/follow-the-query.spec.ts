import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const route = '/follow-the-query';
const stops = ['top', 'about', 'academic', 'skills', 'work', 'experience', 'certificates', 'contact'];
const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

async function goToStation(page: Page, stop: string) {
  await page.locator(`#query-${stop}`).evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }));
}

for (const { name, width, height } of sizes) {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`${name} corridor with ${reducedMotion}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, viewport: { width, height }, reducedMotion });
      try {
        const page = await context.newPage();
        const errors: string[] = [];
        page.on('pageerror', error => errors.push(error.message));
        expect((await page.goto(route))?.ok()).toBeTruthy();
        const live = width > 640 && reducedMotion === 'no-preference';
        if (reducedMotion === 'no-preference') {
          await expect(page.locator('.query-opening')).toHaveAttribute('data-entrance', 'complete');
        }
        if (live) {
          await expect(page.locator('[data-world="live"] canvas')).toHaveCount(1, { timeout: 15_000 });
        } else {
          await expect(page.locator('canvas')).toHaveCount(0);
        }
        for (const [index, stop] of stops.entries()) {
          await goToStation(page, stop);
          if (live && index > 0) {
            await expect(page.locator('.query-stage')).toHaveAttribute('data-journey', (index - 1).toFixed(2));
            if (stop === 'work') await expect(page.locator('.query-stage')).toHaveAttribute('data-screens', 'ready');
          }
          const heading = page.locator(`#query-${stop}`).locator(index === 0 ? 'h1' : 'h2').first();
          await expect(heading).toBeInViewport();
          const box = await heading.boundingBox();
          const nav = await page.locator('.query-nav').boundingBox();
          expect(box?.y).toBeGreaterThanOrEqual(nav?.height ?? 0);
          if (process.env.QUERY_CAPTURE) {
            const label = reducedMotion === 'reduce' ? `${name}-reduced` : name;
            await page.screenshot({
              path: `docs/redesign/after/${label}-${stop === 'top' ? 'hero' : stop}.jpg`,
              type: 'jpeg',
              quality: 85,
            });
          }
        }
        await goToStation(page, 'top');
        if (live) await expect(page.locator('.query-stage')).toHaveAttribute('data-journey', '-1.00');
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
}

test('native controls support navigation, skills, project details, experience, credentials and copying', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(route);
  const menu = page.locator('.query-nav details');
  await menu.getByText('Sections', { exact: true }).click();
  await menu.getByRole('link', { name: 'Technical Skills' }).click();
  await expect(page.locator('.query-nav-current')).toHaveText('Technical Skills');
  await expect(menu).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Blockchain' }).click();
  await expect(page.getByRole('link', { name: 'Plasmid internship' })).toBeVisible();

  await goToStation(page, 'work');
  const firstProject = page.locator('.query-gallery').getByRole('link', { name: 'Multi-Agent RAG', exact: true });
  await firstProject.focus();
  await firstProject.press('ArrowRight');
  const evently = page.locator('.query-gallery').getByRole('link', { name: 'Evently', exact: true });
  await expect(evently).toBeFocused();
  await evently.press('Enter');
  const caseStudy = page.getByRole('dialog', { name: /Evently/ });
  await expect(caseStudy).toBeVisible();
  await expect(caseStudy.getByText('Statements and branches.', { exact: false })).toBeVisible();
  await caseStudy.getByRole('button', { name: 'Close case study' }).click();
  await expect(caseStudy).not.toBeVisible();

  await goToStation(page, 'experience');
  await page.getByText('Unpaid Blockchain Internship Program').click();
  await expect(page.getByText(/Implemented and tested Solidity/)).toBeVisible();

  await goToStation(page, 'certificates');
  await page.getByRole('button', { name: 'Programming', exact: true }).click();
  await expect(page.getByText('Chatbot Development', { exact: true })).not.toBeVisible();
  await page.getByText('Programming in Java', { exact: true }).click();
  await expect(page.locator('.query-plaque[open]').getByText('Credential file pending')).toBeVisible();

  await goToStation(page, 'contact');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('status')).toHaveText('Email copied');
  const address = await page.locator('.query-email-line a').innerText();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map(issue => ({ id: issue.id, nodes: issue.nodes.map(node => node.target) }))).toEqual([]);
});

test('project monitors open from the rendered 3D scene', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    await page.goto(route + '#query-work');
    await expect(page.locator('[data-world="live"] canvas')).toHaveCount(1, { timeout: 15_000 });
    await goToStation(page, 'work');
    await expect(page.locator('.query-stage')).toHaveAttribute('data-journey', '3.00');
    await expect.poll(async () => {
      await page.mouse.move(718, 280);
      return page.locator('.query-stage').evaluate(node => node.classList.contains('query-pickable'));
    }).toBe(true);
    await page.mouse.click(718, 280);
    await expect(page.getByRole('dialog', { name: /Evently/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('server-rendered fallback exposes case studies and résumé without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(route);
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Who Am I' })).toBeVisible();
    await expect(page.locator('.query-gallery').getByRole('link', { name: 'Multi-Agent RAG', exact: true })).toHaveAttribute('href', '/work/legal-rag');
    await expect(page.locator('.query-nav').getByRole('link', { name: 'Résumé' })).toHaveAttribute('download', '');
  } finally {
    await context.close();
  }
});
