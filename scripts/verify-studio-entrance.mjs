import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const base = process.argv[2] || 'http://127.0.0.1:3122';
const output = process.argv[3] || 'reports/studio-cinematic';
await mkdir(output,{recursive:true});
const browser = await chromium.launch({channel:'msedge'});
const results = [];

function pose() {
  const read = selector => getComputedStyle(document.querySelector(selector));
  const translate = style => style.transform === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(style.transform);
  const story = document.querySelector('.studio-story');
  return {
    mode:document.querySelector('.field-studio').dataset.intro,
    first:translate(read('.studio-name span:first-child')).m41,
    last:translate(read('.studio-name span:last-child')).m41,
    rise:translate(read('.studio-portrait-entry')).m42,
    controls:[...document.querySelectorAll('.studio-top nav a,.studio-hero-meta,.studio-controls a')].map(el => Number(getComputedStyle(el).opacity)),
    shadow:Number(read('.studio-story').getPropertyValue('--portrait-shadow')),
    pointer:Number(story.style.getPropertyValue('--subject-x')),
    cut:Number(story.style.getPropertyValue('--cut-progress')),
    scale:translate(read('.studio-portrait-motion')).m11,
    title:translate(read('.studio-name')).m41,
    light:translate(getComputedStyle(document.querySelector('.studio-ambient'),'::after')).m41,
    filter:read('.studio-portrait-entry').filter,
    left:Number.parseFloat(getComputedStyle(document.querySelector('.studio-name span:first-child')).translate),
    right:Number.parseFloat(getComputedStyle(document.querySelector('.studio-name span:last-child')).translate),
    overflow:document.documentElement.scrollWidth - innerWidth
  };
}

try {
  for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:name==='mobile'});
    await page.addInitScript(() => {
      window.studioShifts = [];
      new PerformanceObserver(list => window.studioShifts.push(...list.getEntries().filter(event => !event.hadRecentInput).map(event=>event.value))).observe({type:'layout-shift',buffered:true});
    });
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    const start = new Date();
    await page.clock.install({time:start});
    await page.clock.pauseAt(new Date(start.getTime()+500));
    await page.goto(`${base}/studio-preview?still=1`,{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    for (let i=0;i<80;i++) {
      if ((await page.evaluate(pose)).mode==='running') break;
      await page.clock.runFor(16);
      await new Promise(resolve=>setTimeout(resolve,30));
    }
    assert.equal((await page.evaluate(pose)).mode,'running',`${name}: entrance mounted`);
    let elapsed=0;
    const moments={};
    for (const [time,label] of [[180,'name-slide'],[820,'name-clear'],[1080,'portrait-rise'],[1440,'shadow'],[1700,'controls'],[2130,'settled']]) {
      await page.clock.runFor(time-elapsed);
      elapsed=time;
      const frame = await page.evaluate(pose);
      await page.screenshot({path:`${output}/${name}-${label}.png`});
      moments[label]=frame;
      if(label==='name-clear'){
        await page.mouse.move(width*.75,height*.28);
        assert.equal((await page.evaluate(pose)).pointer,0,`${name}: pointer gated during intro`);
      }
    }
    const slide=moments['name-slide'];
    assert(slide.first < -15 && slide.last > 15,`${name}: opposite name slides`);
    const clear=moments['name-clear'];
    assert(Math.abs(clear.first)<2 && Math.abs(clear.last)<2 && clear.rise>height && clear.controls.every(value=>value===0),`${name}: name alone at 820ms`);
    assert(moments['portrait-rise'].rise>2 && moments['portrait-rise'].rise<clear.rise,`${name}: portrait moving at 1080ms`);
    assert(moments.shadow.shadow>0 && moments.shadow.shadow<1 && moments.shadow.controls.every(value=>value===0),`${name}: shadow before controls`);
    assert(moments.controls.controls.at(0)>moments.controls.controls.at(-1),`${name}: links stagger`);
    assert.equal(moments.settled.mode,'ready');
    assert.equal(moments.settled.rise,0);
    assert(moments.settled.controls.every(value=>value===1));
    const cls=await page.evaluate(()=>window.studioShifts.reduce((sum,value)=>sum+value,0));
    const cut=[];
    if(name==='desktop'){
      await page.mouse.move(width*.8,height*.34);
      await page.clock.runFor(500);
      const pointer=await page.evaluate(pose);
      assert(pointer.pointer>.55 && pointer.title<0 && pointer.light<0 && pointer.filter!==moments.settled.filter,`${name}: opposing parallax and shadow`);
      await page.mouse.move(width/2,height/2);
      await page.clock.resume();
      for(const ratio of [.24,.55,.86,.55,.24,0]){
        await page.locator('#studio-opening').evaluate((el,p)=>scrollTo({top:(el.offsetHeight-innerHeight)*p,behavior:'instant'}),ratio);
        await page.waitForFunction(p=>Math.abs(Number(document.querySelector('.studio-story').style.getPropertyValue('--cut-progress'))-p)<.01,ratio);
        cut.push(await page.evaluate(pose));
      }
      assert(cut[0].left<0 && cut[0].right>0 && cut[1].scale>cut[0].scale,`${name}: split and approach ${JSON.stringify(cut.slice(0,2))}`);
      assert(Math.abs(cut[1].cut-cut[3].cut)<.003 && Math.abs(cut[0].cut-cut[4].cut)<.003 && cut.at(-1).cut<.003,`${name}: reversible scroll`);
      assert.equal((await page.evaluate(pose)).mode,'ready',`${name}: entrance remains completed`);
      await page.setViewportSize({width:800,height});
      await page.waitForFunction(()=>!document.querySelector('.studio-story').classList.contains('is-directed'));
      assert.equal((await page.evaluate(pose)).mode,'ready',`${name}: entrance does not replay when the layout changes`);
    } else {
      await page.clock.resume();
      await page.evaluate(()=>scrollTo({top:210,behavior:'instant'}));
      await page.waitForFunction(()=>Number(document.querySelector('.studio-story').style.getPropertyValue('--cut-progress'))>.2);
      cut.push(await page.evaluate(pose));
      assert(cut[0].left<0 && cut[0].right>0 && cut[0].scale>1);
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
      await page.waitForFunction(()=>Number(document.querySelector('.studio-story').style.getPropertyValue('--cut-progress'))<.005);
      assert.equal((await page.evaluate(pose)).mode,'ready');
    }
    assert(cls<.025,`${name}: CLS ${cls}`);
    assert(moments.settled.overflow===0 && !errors.length,JSON.stringify({name,errors,overflow:moments.settled.overflow}));
    results.push({name,moments,cut,cls});
    await page.close();
  }
  const reduced=await browser.newPage({reducedMotion:'reduce',viewport:{width:1440,height:900}});
  await reduced.goto(`${base}/studio-preview`);
  await reduced.waitForFunction(()=>document.querySelector('.field-studio').dataset.intro==='ready');
  const rest=await reduced.evaluate(pose);
  assert(rest.rise===0 && rest.controls.every(value=>value===1) && rest.cut===0);
  assert.equal(await reduced.locator('canvas').count(),0);

  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  await staticPage.goto(`${base}/studio-preview`);
  await staticPage.getByRole('heading',{name:'Naveen Mustipalli'}).waitFor();
  await staticPage.getByRole('link',{name:'Explore work'}).waitFor();
  await staticPage.getByRole('heading',{name:'Project archive'}).waitFor();
  await writeFile(`${output}/entrance-results.json`,JSON.stringify(results,null,2)+'\n');
  console.log('Entrance timestamps passed at 1440 and 390 pixels, including reversible scroll, reduced motion and JavaScript-disabled content.');
} finally {
  await browser.close();
}
