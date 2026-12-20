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
      const context = await browser.newContext({
        baseURL, viewport: { width, height }, reducedMotion,
        ...(name === 'mobile' ? { isMobile: true, hasTouch: true } : {}),
      });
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
          if (index > 0) await expect(heading.locator('..')).toHaveCSS('opacity', '1');
          if (process.env.QUERY_PORT_CAPTURE) {
            const label = reducedMotion === 'reduce' ? `${name}-reduced` : name;
            await page.screenshot({
              path: `docs/port/after/${label}-${stop === 'top' ? 'hero' : stop}.jpg`,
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

test('navigation, cases, résumé facts, certificates and contact work with reduced motion', async ({ page, context }) => {
  await page.setViewportSize({ width: 900, height: 844 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(route);
  const menu = page.locator('.query-nav details');
  await menu.getByText('Sections', { exact: true }).click();
  await menu.getByRole('link', { name: 'Technical Skills' }).click();
  await expect(page.locator('.query-nav-current')).toHaveText('Technical Skills');
  await expect(menu).not.toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Blockchain' }).click();
  await expect(page.getByRole('button', { name: 'Blockchain' })).toHaveAttribute('aria-pressed', 'true');

  await goToStation(page, 'work');
  const gallery = page.locator('.port-project-grid');
  const evently = gallery.getByRole('link', { name: 'Evently', exact: true });
  await evently.focus();
  await evently.press('Enter');
  const caseStudy = page.getByRole('dialog', { name: /Evently/ });
  await expect(caseStudy).toBeVisible();
  await expect(caseStudy.getByText('Statements and branches.', { exact: false })).toBeVisible();
  await caseStudy.getByRole('button', { name: 'Close case study' }).click();
  await expect(caseStudy).not.toBeVisible();

  await gallery.getByRole('link', { name: 'Nemo AI', exact: true }).click();
  const nemo = page.getByRole('dialog', { name: 'Nemo AI Financial Assistant' });
  await expect(nemo).toBeVisible();
  await expect(nemo.getByRole('link', { name: 'Full case study' })).toHaveAttribute('href', '/work/nemo-ai');
  await page.keyboard.press('Escape');
  await expect(nemo).not.toBeVisible();

  await goToStation(page, 'experience');
  await expect(page.getByText('Unpaid Blockchain Internship Program')).toBeVisible();
  await expect(page.getByText(/Implemented and tested Solidity/)).toBeVisible();
  await expect(page.getByText('Jan 2026 – Present')).toHaveCount(0);

  await goToStation(page, 'certificates');
  await page.getByRole('button', { name: 'Programming', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Chatbot Development' })).not.toBeVisible();
  await expect(page.getByRole('heading', { name: 'Programming in Java' })).toBeVisible();

  await goToStation(page, 'contact');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.locator('.query-copy-message')).toHaveText('Email copied');
  const address = await page.locator('#query-contact a[href^="mailto:"] strong').innerText();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  await expect(page.getByRole('link', { name: /^Phone / })).toHaveAttribute('href', /^tel:\+/);
  await page.getByLabel('Your name').fill('Preview Visitor');
  await page.getByLabel('Your email').fill('reader@example.com');
  await page.getByLabel('Message', { exact: true }).fill('Project & collaboration?');
  await page.getByRole('button', { name: 'Prepare email' }).click();
  const draft = await page.getByRole('link', { name: 'Open email app' }).getAttribute('href');
  expect(draft).toContain('subject=Portfolio%20inquiry%20from%20Preview%20Visitor');
  expect(draft).toContain('Project%20%26%20collaboration%3F');
  await expect(page.getByText(/draft is ready to send from your email app/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pause skill tickers' })).not.toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map(issue => ({ id: issue.id, nodes: issue.nodes.map(node => node.target) }))).toEqual([]);
});

test('glass cards reveal, tilt and reset while the skill ticker can be paused', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    await page.goto(route);
    await expect(page.locator('[data-world="live"] canvas')).toHaveCount(1, { timeout: 15_000 });
    const skill = page.locator('.port-skill-card').first();
    await expect(skill).toHaveAttribute('data-port-reveal', 'pending');
    const ticker = page.locator('.port-tickers');
    await ticker.scrollIntoViewIfNeeded();
    await expect(ticker).toHaveAttribute('data-port-onstage', 'true');
    await page.getByRole('button', { name: 'Pause skill tickers' }).click();
    await expect(ticker).toHaveAttribute('data-port-paused', 'true');
    await page.getByRole('button', { name: 'Play skill tickers' }).click();
    await expect(ticker).toHaveAttribute('data-port-paused', 'false');

    await goToStation(page, 'skills');
    await expect(ticker).toHaveAttribute('data-port-onstage', 'false');
    await expect(skill).toHaveAttribute('data-port-reveal', 'visible');
    await expect(skill).toHaveCSS('opacity', '1');
    await skill.hover({ position: { x: 23, y: 27 } });
    await expect.poll(() => skill.evaluate(node => (node as HTMLElement).style.getPropertyValue('--port-rx'))).not.toBe('');
    await expect(page.locator('.port-glow')).toHaveAttribute('data-port-glow', 'visible');
    await page.mouse.move(5, 5);
    await expect.poll(() => skill.evaluate(node => (node as HTMLElement).style.getPropertyValue('--port-rx'))).toBe('');

    await goToStation(page, 'work');
    await expect(page.locator('.query-stage')).toHaveAttribute('data-screens', 'ready');
    await expect(page.locator('.query-nav')).toHaveAttribute('data-port-scrolled', 'true');
    const scrollTop = page.getByRole('link', { name: 'Scroll to top' });
    await expect(scrollTop).toBeInViewport();
    expect((await scrollTop.boundingBox())?.y).toBeGreaterThan(800);
    await scrollTop.click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  } finally {
    await context.close();
  }
});

test('Nemo case study and gallery use local synthetic screenshots', async ({ page, request }) => {
  expect((await page.goto('/work/nemo-ai'))?.ok()).toBeTruthy();
  await expect(page.getByRole('heading', { name: 'Nemo AI Financial Assistant', exact: true })).toBeVisible();
  await expect(page.getByText(/installed and launched the preview on an Android emulator/)).toBeVisible();
  const caption = page.locator('.gallery-caption');
  await expect(caption).toHaveText('SafeSpend · synthetic walkthrough');
  if (process.env.QUERY_PORT_CAPTURE) await page.locator('.gallery').screenshot({ path: 'docs/port/after/nemo-gallery.jpg', type: 'jpeg', quality: 87 });
  await page.getByRole('button', { name: 'Next screenshot' }).click();
  await expect(caption).toHaveText('Ask Nemo · synthetic walkthrough');
  for (const name of ['safespend', 'assistant', 'plan']) {
    const image = await request.get(`/media/nemo/${name}.webp`);
    expect(image.ok()).toBeTruthy();
    expect(image.headers()['content-type']).toContain('image/webp');
  }
});

test('server-rendered fallback exposes case studies and résumé without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(route);
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Who Am I' })).toBeVisible();
    await expect(page.locator('.port-project-grid').getByRole('link', { name: 'Multi-Agent RAG', exact: true })).toHaveAttribute('href', '/work/legal-rag');
    await expect(page.locator('.query-nav').getByRole('link', { name: 'Résumé' })).toHaveAttribute('download', '');
  } finally {
    await context.close();
  }
});
