import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = process.argv[2] || 'http://127.0.0.1:3122';
const output = 'reports/studio-cinematic';
const cases = [['wide',1920,1080], ['desktop',1440,900], ['tablet',768,1024], ['mobile',390,844]];
const variants = process.argv.includes('--draft') ? [cases[1], cases[3]] :
  [...cases, ...cases.map(([name,w,h]) => [`${name}-reduced`,w,h,'reduce']), ['fallback',1440,900,'no-preference',true]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({channel:'msedge',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results = [];
const selector = '#studio-opening';
const ready = (page, part) => page.locator(`[data-${part}="live"]`).waitFor({timeout:16000});
const capture = (page, name) => page.screenshot({path:`${output}/${name}.png`});

try {
  for (const [name,width,height,motion = 'no-preference',fallback] of variants) {
    const context = await browser.newContext({viewport:{width,height},reducedMotion:motion,hasTouch:width<870});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(`${base}/studio-preview${fallback ? '?still=1' : ''}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.querySelector('.field-studio')?.dataset.intro === 'ready');
    const directed = width >= 870 && motion !== 'reduce';
    if (directed && !fallback) await ready(page, 'portrait');
    await page.waitForTimeout(1150);
    await page.waitForFunction(() => document.querySelector('.studio-controls')?.style.clipPath === '');
    await capture(page, `${name}-hero`);
    const stats = await page.evaluate(() => ({
      directed:document.querySelector('.is-directed') !== null,
      overflow:document.documentElement.scrollWidth - innerWidth,
      hero:document.querySelector('[data-portrait]')?.dataset.portrait,
      canvas:document.querySelectorAll('canvas').length
    }));
    let pointer;
    if (directed) {
      await page.mouse.move(width*.76,height*.37);
      await page.waitForFunction(() => Number(document.querySelector('.studio-story')?.style.getPropertyValue('--subject-x')) > .45);
      pointer = Number(await page.locator(selector).evaluate(el => el.style.getPropertyValue('--subject-x')));
      await page.mouse.move(width*.5,height*.5);
    }
    const progress = [];
    if (directed) {
      for (const [pose,ratio] of [['split',.26],['handoff',.55],['workspace',.87]]) {
        await page.locator(selector).evaluate((el,p) => scrollTo(0,Math.round((el.offsetHeight-innerHeight)*p)),ratio);
        if (pose !== 'split' && !fallback) await ready(page,'workspace');
        await page.waitForTimeout(580);
        progress.push(Number(await page.locator(selector).evaluate(el => el.style.getPropertyValue('--cut-progress'))));
        await capture(page,`${name}-${pose}`);
      }
    } else {
      await page.locator('.studio-static-bench').evaluate(el => el.scrollIntoView());
      await capture(page,`${name}-workspace`);
    }
    const workspace = await page.locator('[data-workspace]').getAttribute('data-workspace');
    await page.locator('#studio-work').evaluate(el => el.scrollIntoView());
    await page.waitForTimeout(250);
    await capture(page,`${name}-project`);
    const control = page.getByRole('button',{name:'Document analysis'});
    await control.focus();
    await page.keyboard.press('Enter');
    const active = await control.getAttribute('aria-pressed') === 'true';
    const screenshot = await page.locator('.studio-screen-frame img').evaluate(async image => {
      await image.decode();
      return image.naturalWidth > 0 && image.src.endsWith('law-documents.webp');
    });
    const study = await page.getByRole('link',{name:'Read the case study'}).getAttribute('href');
    const caseStatus = (await page.request.get(`${base}${study}`)).status();
    if (name === 'desktop' || name === 'mobile') {
      const evently = page.locator('#studio-evently');
      await evently.getByRole('button',{name:'Next screenshot'}).click();
      assert.equal(await evently.locator('.gallery-caption').textContent(),'Booking dialog');
      await evently.getByRole('button',{name:'Open screenshot full size'}).click();
      await evently.getByRole('dialog',{name:'Booking dialog'}).waitFor();
      await page.keyboard.press('Escape');
      await evently.getByRole('tab',{name:'Discover'}).focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await evently.getByRole('tab',{name:'Validate'}).getAttribute('aria-selected'),'true');
      assert.equal(await page.locator('#studio-plantx .studio-field-index li').count(),7);
      assert.equal(await page.locator('#studio-archive').getByRole('link',{name:'Live demo'}).count(),1);
      await page.getByRole('button',{name:'Backend Development'}).click();
      await page.locator('.skill-details').getByText('FastAPI',{exact:true}).waitFor();
      await page.getByRole('link',{name:'Email me'}).waitFor();
    }
    const axe = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    const violations = axe.violations.map(({id,nodes}) => ({id,targets:nodes.map(({target})=>target)}));
    const passed = !stats.overflow && stats.directed === directed && (!directed || (pointer > .45 && progress.every((p,i)=>Math.abs(p-[.26,.55,.87][i])<.02))) &&
      (directed && !fallback ? stats.hero === 'live' && workspace === 'live' : stats.canvas === 0 && workspace === 'still') &&
      active && screenshot && caseStatus === 200 && !errors.length && !violations.length;
    results.push({name,width,height,...stats,pointer,progress,workspace,active,screenshot,caseStatus,errors,violations,passed});
    console.log(JSON.stringify(results.at(-1)));
    await context.close();
  }
  await writeFile(`${output}/browser-results.json`,JSON.stringify(results,null,2)+'\n');
  if (results.some(result => !result.passed)) process.exitCode = 1;
  if (process.argv.includes('--video')) {
    const recordings = await mkdtemp(join(tmpdir(),'studio-capture-'));
    const context = await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:recordings,size:{width:1152,height:720}}});
    const page = await context.newPage();
    await page.goto(`${base}/studio-preview`);
    await page.waitForFunction(() => document.querySelector('.field-studio')?.dataset.intro === 'ready');
    await page.mouse.move(975,350,{steps:25});
    await page.waitForTimeout(600);
    await page.evaluate(async () => {
      const project = document.querySelector('#studio-work');
      if (!project) return;
      const start = performance.now();
      const end = project.getBoundingClientRect().top + scrollY;
      await new Promise(resolve => {
        function step(now) {
          const p = Math.min(1,(now-start)/9200);
          scrollTo({top:end*p,behavior:'instant'});
          if (p < 1) requestAnimationFrame(step);
          else resolve(undefined);
        }
        requestAnimationFrame(step);
      });
    });
    await page.waitForTimeout(600);
    await page.getByRole('button',{name:'Document analysis'}).click();
    await page.waitForTimeout(1000);
    const video = page.video();
    await context.close();
    await video.saveAs(`${output}/walkthrough.webm`);
  }
} finally {
  await browser.close();
}
