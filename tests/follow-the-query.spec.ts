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

for (const viewport of [sizes[0], sizes[3]]) {
  test(`${viewport.name} hero entrance plays on a fresh load and hard refresh`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({
      baseURL, viewport, reducedMotion: 'no-preference',
      ...(viewport.name === 'mobile' ? { isMobile: true, hasTouch: true } : {}),
    });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        const frames: string[] = [];
        Object.defineProperty(window, 'heroFrames', { value: frames });
        const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
        const pose = (selector: string) => {
          const transform = style(selector).transform;
          return new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
        };
        const record = () => {
          const state = document.querySelector('.query-opening')?.getAttribute('data-entrance');
          if (state && document.querySelector('.query-actions')) {
            const first = pose('.query-name-given b').m41;
            const last = pose('.query-name-family b').m41;
            const rise = pose('.query-portrait img').m42;
            const support = ['.query-role', '.query-nav', '.query-actions'].map(selector => +style(selector).opacity);
            let frame: string | undefined;
            if (state === 'pending' && ['.query-name b', '.query-portrait img', '.query-nav'].every(selector => style(selector).visibility === 'hidden')) frame = 'empty';
            else if (state === 'playing' && support.every(opacity => opacity === 0)) {
              if (last - Math.abs(first) > 1 && rise >= innerHeight - 1 && !frames.includes('first-name')) frames.push('first-name');
              if (first > -innerWidth * .35 && last > 1 && last < innerWidth * .5 && rise >= innerHeight - 1) {
                const stillCamera = document.querySelector('.query-opening[data-camera="enabled"] > .query-stage[data-world="still"]');
                frame = stillCamera && !(+style('.query-stage').zIndex > +style('.query-chapters').zIndex) ? 'covered' : 'both-names';
              }
              else if (Math.abs(first) < 1 && Math.abs(last) < 1 && rise > 3 && rise < innerHeight * .65) frame = 'portrait';
            } else if (state === 'playing' && Math.abs(rise) < 1 && support.every(opacity => opacity > 0 && opacity < 1)) frame = 'support';
            else if (state === 'complete' && first === 0 && last === 0 && rise === 0 && support.every(opacity => opacity === 1)) frame = 'settled';
            if (frame && !frames.includes(frame)) frames.push(frame);
          }
          if (!frames.includes('settled')) requestAnimationFrame(record);
        };
        requestAnimationFrame(record);
      });

      const verify = async (load: string) => {
        if (process.env.QUERY_ENTRANCE_CAPTURE) {
          for (const frame of ['both-names', 'portrait', 'settled']) {
            await page.waitForFunction(phase => Reflect.get(window, 'heroFrames')?.includes(phase), frame);
            await page.screenshot({ path: testInfo.outputPath(`${load}-${frame}.png`) });
          }
        }
        await page.waitForFunction(() => Reflect.get(window, 'heroFrames')?.includes('settled'));
        await expect(page.locator('.query-opening')).toHaveAttribute('data-entrance', 'complete');
        const frames: string[] = await page.evaluate(() => Reflect.get(window, 'heroFrames'));
        expect(frames.filter(frame => frame !== 'empty')).toEqual(['first-name', 'both-names', 'portrait', 'support', 'settled']);
        await expect(page.locator('.query-name')).toBeInViewport();
        await expect(page.locator('.query-nav')).toBeInViewport();
      };

      // Keep the server-rendered page visible long enough to reproduce the old hydration cutoff.
      let releaseScripts!: () => void;
      const release = new Promise<void>(resolve => { releaseScripts = resolve; });
      const scripts = '**/_next/static/**/*.js';
      await page.route(scripts, async route => { await release; await route.continue(); });
      try {
        await page.goto('/', { waitUntil: 'commit' });
        await page.waitForFunction(() => Reflect.get(window, 'heroFrames')?.includes('empty'));
        if (process.env.QUERY_ENTRANCE_CAPTURE) await page.screenshot({ path: testInfo.outputPath('fresh-empty.png') });
        await page.waitForTimeout(2400);
      } finally {
        releaseScripts();
      }
      await verify('fresh');

      await page.unroute(scripts);
      await page.evaluate(() => history.replaceState(null, '', '#query-top'));
      const session = await context.newCDPSession(page);
      await Promise.all([page.waitForEvent('domcontentloaded'), session.send('Page.reload', { ignoreCache: true })]);
      await verify('reload');
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

for (const { name, width, height } of sizes) {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`${name} corridor with ${reducedMotion}`, async ({ browser, baseURL }, testInfo) => {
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
          await expect(page.locator('.query-opening')).toHaveAttribute('data-entrance', 'complete', { timeout: 15_000 });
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
          const title = stop === 'contact' ? page.locator('.port-contact-film') : heading;
          await expect(title).toBeInViewport();
          const box = await title.boundingBox();
          const nav = await page.locator('.query-nav').boundingBox();
          expect(box?.y).toBeGreaterThanOrEqual(nav?.height ?? 0);
          if (index > 0) await expect(heading.locator('..')).toHaveCSS('opacity', '1');
          if (process.env.QUERY_PORT_CAPTURE || process.env.QUERY_MOTION_CAPTURE) {
            const label = reducedMotion === 'reduce' ? `${name}-reduced` : name;
            const file = `${label}-${stop === 'top' ? 'hero' : stop}.jpg`;
            await page.screenshot({
              path: process.env.QUERY_MOTION_CAPTURE ? testInfo.outputPath(file) : `docs/port/after/${file}`,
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
  const about = page.locator('#query-about');
  await expect(about.getByRole('img')).toHaveCount(0);
  await expect(about.getByText('AI/ML Engineer', { exact: true })).toHaveCount(0);
  await expect(page.locator('.query-chapters')).not.toHaveAttribute('data-port-cinema', '');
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

test('pinned scenes hand off in place and reverse with native scroll', async ({ browser, baseURL }, testInfo) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    await page.goto(route);
    await expect(page.locator('[data-world="live"] canvas')).toHaveCount(1, { timeout: 15_000 });
    const skill = page.locator('.port-skill-card').first();
    const ticker = page.locator('.port-tickers');
    await ticker.scrollIntoViewIfNeeded();
    await expect(ticker).toHaveAttribute('data-port-onstage', 'true');
    await page.getByRole('button', { name: 'Pause skill tickers' }).click();
    await expect(ticker).toHaveAttribute('data-port-paused', 'true');
    await page.getByRole('button', { name: 'Play skill tickers' }).click();
    await expect(ticker).toHaveAttribute('data-port-paused', 'false');

    const scene = page.locator('#query-about');
    const pin = scene.locator('.port-pin');
    const name = scene.locator('.port-section-head');
    const panel = scene.locator('.port-scene-panel');
    const bounds = await scene.evaluate(section => {
      const pin = section.querySelector('.port-pin')!;
      const styles = getComputedStyle(section);
      const start = section.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
      const entry = parseFloat(styles.getPropertyValue('--port-entry-distance'));
      const exit = parseFloat(styles.getPropertyValue('--port-exit-distance'));
      return { start, entry, exit, end: start + parseFloat(styles.getPropertyValue('--port-travel')) };
    });
    const scrollToPosition = (top: number) => page.evaluate(value => scrollTo({ top: value, behavior: 'instant' }), top);
    const sample = () => pin.evaluate(node => Math.round(node.getBoundingClientRect().top));
    const opacity = (node: HTMLElement | SVGElement) => Number(getComputedStyle(node).opacity);

    await scrollToPosition(bounds.start + bounds.entry * .2);
    await expect(scene).toHaveAttribute('data-port-phase', 'enter');
    await expect.poll(() => name.evaluate(opacity)).toBeGreaterThan(.1);
    await expect(panel).toHaveCSS('opacity', '0');
    const pinnedAt = await sample();

    await goToStation(page, 'about');
    await expect(scene).toHaveAttribute('data-port-phase', 'read');
    await expect(name).toHaveCSS('opacity', '1');
    await expect(panel).toHaveCSS('opacity', '1');
    expect(await sample()).toBe(pinnedAt);

    await scrollToPosition(bounds.end - bounds.exit * .8);
    await expect(scene).toHaveAttribute('data-port-phase', 'exit');
    await expect.poll(() => name.evaluate(opacity)).toBeLessThan(.9);
    await expect(panel).toHaveCSS('opacity', '1');
    expect(await sample()).toBe(pinnedAt);

    await scrollToPosition(bounds.end - bounds.exit * .36);
    await expect(name).toHaveCSS('opacity', '0');
    await expect.poll(() => panel.evaluate(opacity)).toBeLessThan(.8);
    await expect.poll(() => panel.evaluate(opacity)).toBeGreaterThan(.08);
    expect(await sample()).toBe(pinnedAt);
    if (process.env.QUERY_MOTION_CAPTURE) {
      await page.screenshot({ path: testInfo.outputPath('about-exit.jpg'), type: 'jpeg' });
    }

    await scrollToPosition(bounds.end - 12);
    await expect(panel).toHaveCSS('opacity', '0');
    await expect(page.locator('#query-academic')).toHaveAttribute('data-port-phase', 'before');
    await scrollToPosition(bounds.end + 105);
    await expect(page.locator('#query-academic')).toHaveAttribute('data-port-phase', 'enter');
    await expect(scene).toHaveAttribute('data-port-phase', 'after');

    await goToStation(page, 'about');
    await expect(name).toHaveCSS('opacity', '1');
    await expect(panel).toHaveCSS('opacity', '1');

    await goToStation(page, 'skills');
    await expect(ticker).toHaveAttribute('data-port-onstage', 'false');
    await expect(page.locator('#query-skills')).toHaveAttribute('data-port-phase', 'read');
    await skill.hover({ position: { x: 23, y: 27 } });
    await expect.poll(() => skill.evaluate(node => (node as HTMLElement).style.getPropertyValue('--port-rx'))).not.toBe('');
    await expect(page.locator('.port-glow')).toHaveAttribute('data-port-glow', 'visible');
    await page.mouse.move(5, 5);
    await expect.poll(() => skill.evaluate(node => (node as HTMLElement).style.getPropertyValue('--port-rx'))).toBe('');

    await goToStation(page, 'work');
    await expect(page.locator('.query-stage')).toHaveAttribute('data-screens', 'ready');
    const work = page.locator('#query-work');
    const workTitle = work.locator('.port-section-head');
    const workY = Math.round((await workTitle.boundingBox())!.y);
    await page.evaluate(() => scrollBy({ top: 260, behavior: 'instant' }));
    await expect(work).toHaveAttribute('data-port-phase', 'read');
    await expect.poll(() => work.evaluate(section => parseFloat(section.style.getPropertyValue('--port-read-y')))).toBeLessThan(-180);
    expect(Math.round((await workTitle.boundingBox())!.y)).toBe(workY);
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

for (const { width, height } of [sizes[0], sizes[3]]) {
  test(`Contact miniature plays on entry and points to email at ${width}px`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, viewport: { width, height }, reducedMotion: 'no-preference' });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto('/#query-contact');
      const contact = page.locator('#query-contact');
      const film = contact.locator('.port-contact-film');
      await expect(film).toHaveAttribute('data-film-ready', 'true', { timeout: 15_000 });
      await expect(film.locator('canvas')).toBeVisible();
      await expect(contact).toHaveAttribute('data-port-phase', 'read');
      const start = await page.evaluate(() => scrollY);
      for (const beat of ['sleep', 'wake', 'jump', 'point']) {
        await expect(contact).toHaveAttribute('data-contact-beat', beat, { timeout: 20_000 });
        if (process.env.QUERY_CONTACT_CAPTURE) {
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          await page.screenshot({ path: testInfo.outputPath(`${beat}.jpg`), type: 'jpeg', quality: 90 });
        }
        if (beat === 'sleep') await expect(film.locator('.port-contact-sleep')).toHaveCSS('visibility', 'visible');
      }
      expect(Math.abs(await page.evaluate(() => scrollY) - start)).toBeLessThan(4);
      const email = film.getByRole('link', { name: 'Email me' });
      await expect(email).toBeInViewport();
      await expect(email).toHaveAttribute('href', /^mailto:/);
      await film.getByRole('button', { name: 'Replay' }).click();
      await expect(contact).toHaveAttribute('data-contact-beat', 'sleep');
      await expect(contact.locator('[data-contact-method="Email"]')).toHaveAttribute('href', /^mailto:/);
      await expect(contact.locator('[data-contact-method="Phone"]')).toHaveAttribute('href', /^tel:/);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('contact keeps its heading and form clear of the footer', async ({ browser, baseURL }, testInfo) => {
  for (const viewport of [{ width: 1536, height: 740 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ baseURL, viewport, reducedMotion: 'no-preference' });
    try {
      const page = await context.newPage();
      await page.goto(route + '#query-contact');
      const contact = page.locator('#query-contact');
      await expect(contact).toHaveAttribute('data-port-phase', 'read');
      const heading = contact.getByRole('heading', { name: 'Let’s connect' });
      await expect(heading).toHaveText('Let’s connect.');
      await expect(contact.locator('.port-contact-film')).toBeInViewport();
      await expect(heading.locator('..', {})).toHaveCSS('opacity', '1');
      const submit = contact.getByRole('button', { name: 'Prepare email' });

      if (viewport.width < 901) {
        await contact.evaluate(section => {
          const pin = section.querySelector<HTMLElement>('.port-pin')!;
          const window = section.querySelector<HTMLElement>('.port-scene-window')!;
          const content = section.querySelector<HTMLElement>('.port-scene-content')!;
          const entry = parseFloat(section.style.getPropertyValue('--port-entry-distance'));
          const top = section.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
          scrollTo({ top: top + entry + Math.max(0, content.offsetHeight - window.clientHeight) - 2, behavior: 'instant' });
        });
      }

      await expect(submit).toBeInViewport();
      const footer = page.locator('.port-footer');
      const footerTop = (await footer.boundingBox())!.y;
      expect(footerTop).toBeGreaterThanOrEqual(viewport.height - 1);
      expect(await submit.evaluate(button => {
        const box = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
      })).toBe(true);
      if (process.env.QUERY_MOTION_CAPTURE) {
        await page.screenshot({ path: testInfo.outputPath(`contact-clear-${viewport.width}.jpg`), type: 'jpeg' });
      }
    } finally {
      await context.close();
    }
  }
});

test('Contact preserves the title and contact links in the still view', async ({ page }) => {
  await page.goto('/?view=still#query-contact');
  const contact = page.locator('#query-contact');
  await expect(contact.getByRole('heading', { name: 'Let’s connect' })).toHaveCount(1);
  await expect(contact.locator('.port-contact-film-title')).toBeVisible();
  await expect(contact.locator('canvas')).toHaveCount(0);
  await expect(contact.locator('[data-contact-method="Email"]')).toHaveAttribute('href', /^mailto:/);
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
