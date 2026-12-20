import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://127.0.0.1:3100';
const folder = 'reports/screenshots';
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const summaries = [];

async function moveTo(page, selector) {
  await page.locator(selector).evaluate((element) => {
    const top = Math.max(0, element.getBoundingClientRect().top + window.scrollY - 92);
    window.scrollTo({ top, behavior: 'instant' });
  });
  await page.waitForTimeout(380);
}

try {
  for (const [width, height] of [[1920,1080],[1440,900],[768,1024],[390,844]]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'no-preference', hasTouch: width < 800 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(new URL('/classic', base).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    let activationMs = null;
    if (width >= 900) {
      await page.screenshot({ path: `${folder}/${width}x${height}-first-paint.png` });
      const start = performance.now();
      await page.getByRole('button', { name: 'View live 3D' }).click();
      await page.locator('.hero-art[data-render="ready"]').waitFor({ timeout: 16000 });
      activationMs = Math.round(performance.now() - start);
    }
    await page.waitForTimeout(650);
    await page.screenshot({ path: `${folder}/${width}x${height}-hero.png` });
    const summary = await page.evaluate(() => ({ mode: document.querySelector('.hero-art')?.getAttribute('data-render'), overflow: document.documentElement.scrollWidth - innerWidth, height: document.documentElement.scrollHeight }));
    if (width === 1440 || width === 390) {
      await page.evaluate(() => window.scrollTo({ top: Math.round(innerHeight * .46), behavior: 'instant' }));
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${folder}/${width}-sculpture-handoff.png` });
      for (const [name, selector] of Object.entries({ flagship: '.flagship', architecture: '#architecture-home', evently: '.event-project', plantx: '.plant-project', kvolt: '.kvolt-project', concepts: '.technical-pair', archive: '.archive', about: '#about', skills: '#skills', experience: '#experience', process: '.process-section', contact: '#contact' })) {
        await moveTo(page, selector);
        await page.screenshot({ path: `${folder}/${width}-${name}.png` });
      }
      for (const slug of ['legal-rag','evently','plantx','kvolt','payments','llm-fine-tuning']) {
        await page.goto(`${base}/work/${slug}`, { waitUntil: 'networkidle' });
        await page.screenshot({ path: `${folder}/${width}-case-${slug}.png` });
      }
    }
    summaries.push({ viewport: `${width}x${height}`, ...summary, activationMs, errors });
    await context.close();
  }
} finally {
  await browser.close();
}
await writeFile('reports/browser-captures.json', JSON.stringify(summaries, null, 2) + '\n');
console.log(summaries);
if (summaries.some(({ errors, overflow }) => errors.length || overflow)) process.exitCode = 1;
