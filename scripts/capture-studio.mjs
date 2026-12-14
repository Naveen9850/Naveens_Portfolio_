import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base=process.argv[2]||'http://127.0.0.1:3123';
const output=process.env.PORTFOLIO_CAPTURE_DIR || 'reports/portfolio-resume-details';
const draft=process.argv.includes('--draft');
const interactionsOnly=process.argv.includes('--interactions');
const motionOnly=process.argv.includes('--motion');
const checkPalette=process.argv.includes('--palette');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'msedge',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];

async function sceneAt(page, selector, progress){
  const scene=page.locator(selector);
  await scene.evaluate((el,p)=>{
    const top=el.getBoundingClientRect().top+scrollY;
    scrollTo({top:Math.round(top+(el.offsetHeight-innerHeight)*p),behavior:'instant'});
  },progress);
  await page.waitForFunction(({selector,progress})=>Math.abs(Number(document.querySelector(selector)?.style.getPropertyValue('--p'))-progress)<.013,{selector,progress});
  return scene;
}
async function capture(page,name){
  await page.screenshot({path:`${output}/${name}.jpg`,type:'jpeg',quality:84,timeout:65000});
}

try {
  const desktop=await browser.newPage({viewport:{width:1440,height:900}});
  const pageErrors=[];
  desktop.on('pageerror',error=>pageErrors.push(error.message));
  desktop.on('console',message=>{if(message.type()==='error')pageErrors.push(message.text());});
  await desktop.goto(`${base}/studio-preview`);
  await desktop.waitForFunction(()=>document.querySelector('.field-studio').dataset.intro==='ready');
  if(checkPalette){
    const grounds=await desktop.locator('.studio-stage,.cut,.profile-panel').evaluateAll(elements=>elements.map(el=>getComputedStyle(el).backgroundColor));
    assert.equal(new Set(grounds).size,1,'The hero, chapters and profile use one background color');
    assert.equal(grounds[0],'rgb(8, 8, 17)');
  }
  await desktop.locator('[data-portrait="live"]').waitFor({timeout:18000});
  await capture(desktop,'desktop-hero');
  const chapters=await desktop.locator('[data-cut]').evaluateAll(items=>items.map(item=>item.id));
  for(const id of (interactionsOnly?[]:chapters)) {
    for(const p of (draft?[.5]:[0,.25,.5,.75,1])){
      const scene=await sceneAt(desktop,'#'+id,p);
      if(id==='studio-work') await desktop.locator('[data-instrument="live"]').waitFor({timeout:19000});
      await desktop.waitForTimeout(120);
      await capture(desktop,`desktop-${id}-${String(Math.round(p*100)).padStart(3,'0')}`);
      const value=await scene.evaluate(el=>({progress:Number(el.style.getPropertyValue('--p')),mask:getComputedStyle(el.querySelector('.cut-frame')).position}));
      assert.equal(value.mask,'sticky');
      results.push({id,requested:p,...value});
    }
    console.log('Captured '+id);
  }
  if (!interactionsOnly) await writeFile(`${output}/checkpoints.json`,JSON.stringify(results,null,2)+'\n');
  if (!motionOnly) {
    const rig=await sceneAt(desktop,'#studio-work',.56);
    await desktop.locator('[data-instrument="live"]').waitFor({timeout:19000});
    const inspect=rig.locator('.cut-instrument > button');
    const canvas=rig.locator('canvas');
    await desktop.waitForTimeout(250);
    const before=await canvas.screenshot({timeout:65000});
    await inspect.click();
    assert.equal(await inspect.getAttribute('aria-pressed'),'true');
    await desktop.waitForTimeout(600);
    const exploded=await canvas.screenshot({timeout:65000});
    assert(!before.equals(exploded),'The exploded view changes the rendered canvas');
    await capture(desktop,'desktop-exploded');
    await rig.getByRole('button',{name:/Document analysis/}).click();
    assert(await rig.locator('.cut-evidence img').evaluate(async image=>{
      await image.decode();
      return image.src.endsWith('law-documents.webp');
    }));
    await sceneAt(desktop,'#architecture-home',.73);
    await desktop.getByRole('button',{name:'Retrieve',exact:true}).click();
    await desktop.locator('.cut-trace-readout').getByText('ChromaDB',{exact:true}).waitFor();
    await sceneAt(desktop,'#architecture-home',.22);
    const first=await desktop.locator('[data-path-rider]').getAttribute('cx');
    await sceneAt(desktop,'#architecture-home',.73);
    assert(Number(await desktop.locator('[data-path-rider]').getAttribute('cx'))>Number(first),'Path reversed when scrolling up');
    await sceneAt(desktop,'#studio-technical',.94);
    await desktop.getByRole('link',{name:'Live demo',exact:true}).focus();
    const reel=await desktop.locator('.cut-reel-window').boundingBox();
    const link=await desktop.getByRole('link',{name:'Live demo',exact:true}).boundingBox();
    assert(reel && link && link.x>=reel.x && link.x+link.width<=reel.x+reel.width+1);
    const skills=desktop.locator('#skills');
    assert.equal(await skills.getByRole('heading',{level:3}).count(),6);
    await skills.getByText('FastAPI',{exact:true}).waitFor();
    await skills.getByText('Java',{exact:true}).waitFor();
    await desktop.locator('#experience').getByRole('heading',{name:'AI Internship',exact:true}).waitFor();
    await desktop.locator('#education').getByText('RGUKT-IIIT Srikakulam',{exact:true}).waitFor();
    assert.equal(await desktop.locator('#certificates').getByRole('listitem').count(),3);
    await desktop.locator('#studio-archive').getByRole('heading',{name:'SmartVision Image Classifier'}).waitFor({state:'attached'});
    await sceneAt(desktop,'#studio-evently',.51);
    await desktop.locator('#studio-evently').getByRole('button',{name:'Next application screenshot'}).click();
    await desktop.locator('#studio-evently').getByText('Event catalog',{exact:true}).waitFor();
    const caseLinks=await desktop.locator('.cut-overhaul a[href^="/work/"]').evaluateAll(links=>links.map(link=>link.href));
    assert.equal(new Set(caseLinks).size,6);
    for (const url of caseLinks) assert.equal((await desktop.request.get(url)).status(),200,url);
    if(checkPalette){
      const casePage=await browser.newPage();
      for(const url of caseLinks){
        await casePage.goto(url);
        assert.equal(await casePage.locator('.case-study').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(8, 8, 17)',url);
        assert.equal(await casePage.locator('.case-study').evaluate(el=>getComputedStyle(el).getPropertyValue('--project-accent').trim()),'#baa7ff',url);
      }
      await capture(casePage,'case-palette');
      await casePage.close();
    }
  }
  assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  assert.deepEqual(pageErrors,[]);
  await desktop.close();

  const views=[['wide',1920,1080,false],['tablet',768,1024,false],['mobile',390,844,false],['reduced',1440,900,true],['mobile-reduced',390,844,true]];
  for(const [name,width,height,reduced] of (motionOnly?[]:views)){
    const context=await browser.newContext({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',hasTouch:width<850});
    const page=await context.newPage();
    await page.goto(`${base}/studio-preview?still=1`);
    await page.waitForFunction(()=>document.querySelector('.field-studio').dataset.intro==='ready');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,name);
    await capture(page,`${name}-hero`);
    for(const id of (draft?['skills','experience','education','achievements']: [...chapters,'skills','experience','education','achievements'])){
      await page.locator('#'+id).evaluate(el=>{const y=el.getBoundingClientRect().top+scrollY;scrollTo({top:y,behavior:'instant'});});
      await page.waitForTimeout(140);
      await capture(page,`${name}-${id}`);
    }
    if(name==='mobile'||reduced) {
      assert.equal(await page.locator('.cut-overhaul[data-directed]').count(),0,name);
      await page.getByRole('link',{name:'Email me',exact:true}).waitFor();
      assert.equal(await page.locator('#studio-plantx .cut-plant-classes li').count(),7);
      const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      assert.deepEqual(audit.violations.map(({id,nodes})=>({id,targets:nodes.map(node=>node.target)})),[],name);
    }
    await context.close();
  }
  if (!motionOnly) await writeFile(`${output}/interaction-checks.json`,JSON.stringify({desktop:['Exploded view','Legal screenshots','Reversible path','Keyboard reel','Visible skills groups','Experience, education and certificates','Evently gallery'],other:['1920 × 1080','768 × 1024','390 × 844','Reduced motion','WCAG A/AA mobile and reduced']},null,2)+'\n');
  if (!interactionsOnly) console.log(`${results.length} direct chapter checkpoints verified.`);
  if (!motionOnly) console.log('Interactions and responsive views passed.');
} finally { await browser.close(); }
