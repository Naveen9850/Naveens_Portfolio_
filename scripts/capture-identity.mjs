import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const origin = process.argv[2] || 'http://127.0.0.1:3110';
const output = process.argv[3] || 'reports/identity-preview';
const makeVideo = process.argv.includes('--video');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const results = [];

async function scrollTo(page, selector, progress) {
  await page.locator(selector).evaluate((element, ratio) => {
    const top = element.getBoundingClientRect().top + window.scrollY;
    const travel = Number.isFinite(ratio) ? Math.max(0, element.offsetHeight - window.innerHeight) * ratio : -86;
    window.scrollTo({ top: top + travel, behavior: 'instant' });
  }, progress);
  await page.waitForTimeout(450);
}

try {
  for (const [name, width, height, reduced, still] of [['desktop',1440,900,false,false],['mobile',390,844,false,false],['reduced',1440,900,true,false],['fallback',1440,900,false,true]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference', hasTouch: width < 700 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`${origin}/identity-preview${still ? '?still=1' : ''}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (name === 'desktop') await page.locator('.identity-visual[data-scene="live"]').waitFor({ timeout: 18000 });
    await page.waitForTimeout(850);
    await page.screenshot({ path: `${output}/${name}-hero.png` });
    const stats = await page.evaluate(() => ({ live: document.querySelector('.identity-visual')?.getAttribute('data-scene'), overflow: document.documentElement.scrollWidth - innerWidth, hasCanvas: Boolean(document.querySelector('.identity-canvas canvas')), hasSequence: document.querySelector('.identity-sequence')?.classList.contains('is-sequenced') }));
    const progress = [];
    if (name === 'desktop' || still) {
      for (const [title, position] of [['pathways', .37], ['network', .68], ['interface', .94]]) {
        await scrollTo(page, '#identity-top', position);
        progress.push(Number(await page.locator('.identity-sequence').evaluate((element) => getComputedStyle(element).getPropertyValue('--signal-progress').trim())));
        if (title === 'network') {
          const select = page.getByRole('button', { name: 'Inspect prosecution' });
          await select.evaluate((element) => element.focus({ preventScroll: true }));
          if (await select.getAttribute('aria-pressed') !== 'true') throw new Error(`${name}: in-scene keyboard selection failed`);
        }
        await page.screenshot({ path: `${output}/${name}-${title}.png` });
      }
    }
    await scrollTo(page, '#signal-architecture', Number.NaN);
    await page.getByRole('button', { name: 'Defense' }).focus();
    if (!(await page.getByRole('button', { name: 'Defense' }).getAttribute('aria-pressed') === 'true')) throw new Error(`${name}: keyboard node activation failed`);
    await page.screenshot({ path: `${output}/${name}-architecture.png` });
    await scrollTo(page, '#signal-project', Number.NaN);
    await page.getByRole('tab', { name: 'Legal research' }).focus();
    await page.keyboard.press('ArrowRight');
    if (!(await page.getByRole('tab', { name: 'Document analysis' }).getAttribute('aria-selected') === 'true')) throw new Error(`${name}: keyboard gallery activation failed`);
    await page.locator('.identity-screen-layer[data-active="true"] img').evaluate(async (image) => {
      if (!(image instanceof HTMLImageElement)) throw new Error('Expected a rendered application screenshot');
      await image.decode();
      if (!image.naturalWidth) throw new Error('Application screenshot did not decode');
    });
    await page.waitForTimeout(360);
    await page.screenshot({ path: `${output}/${name}-showcase.png` });
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    const violations = audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }));
    results.push({ name, width, height, ...stats, progress, errors, violations });
    await context.close();
  }
  await writeFile(`${output}/browser-results.json`, JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
  if (results.some(({ overflow, errors, violations, name, hasCanvas, hasSequence, progress }) => overflow || errors.length || violations.length || (name === 'desktop' && (!hasCanvas || !hasSequence || progress.some((value, i) => Math.abs(value - [.37,.68,.94][i]) > .025))) || (name !== 'desktop' && hasCanvas))) process.exitCode = 1;

  if (makeVideo) {
    const recording = await mkdtemp(join(tmpdir(), 'identity-browser-recording-'));
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: recording, size: { width: 1152, height: 720 } } });
    const page = await context.newPage();
    await page.goto(`${origin}/identity-preview`, { waitUntil: 'networkidle' });
    await page.locator('.identity-visual[data-scene="live"]').waitFor({ timeout: 18000 });
    await page.mouse.move(925, 340, { steps: 20 });
    await page.waitForTimeout(1000);
    await page.evaluate(async () => {
      const element = document.querySelector('.identity-sequence');
      if (!(element instanceof HTMLElement)) return;
      const begin = performance.now();
      const distance = element.offsetHeight - innerHeight + 420;
      await new Promise((resolve) => {
        function step(now) {
          const p = Math.min(1, (now - begin) / 8000);
          window.scrollTo({ top: p * distance, behavior: 'instant' });
          if (p < 1) requestAnimationFrame(step);
          else resolve(undefined);
        }
        requestAnimationFrame(step);
      });
    });
    await page.getByRole('button', { name: 'Judge review' }).focus();
    await page.waitForTimeout(1500);
    const video = page.video();
    await context.close();
    if (video) await video.saveAs(`${output}/identity-scroll.webm`);
  }
} finally {
  await browser.close();
}
