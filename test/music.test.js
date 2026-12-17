'use strict';
const { chromium } = require('playwright-core');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const target = pathToFileURL(path.resolve(process.argv[2] === 'dist' ? 'dist/index.html' : 'index.html')).href;

async function session(browser, mobile) {
  const page = await browser.newPage({ viewport:mobile ? {width:390,height:844} : {width:1280,height:800}, hasTouch:mobile, isMobile:mobile });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const click = selector => mobile ? page.tap(selector) : page.click(selector);
  await page.goto(target);
  await click('#boot-screen');
  await click('#login-new');
  await page.fill('#login-box input','Melodia');
  await click('#login-box .primary');
  await click('.modal-overlay .primary');
  await page.waitForFunction(()=>NovaOS.Score.audible()?.id === 'harbour');
  await page.waitForFunction(()=>{
    const bins = new Uint8Array(64);
    NovaOS.Score.analyser().getByteFrequencyData(bins);
    return bins.some(x => x > 20);
  });
  await click('.case-open-brief');
  await click('.ctf-start');
  await page.waitForFunction(()=>NovaOS.Score.audible()?.id === 'paper');
  await page.evaluate(()=>{ NovaOS.State.get().run = { active:true }; NovaOS.Score.sync(); });
  assert.equal(await page.evaluate(()=>NovaOS.Score.audible().id),'relay');
  await page.evaluate(()=>{ NovaOS.State.get().run = null; });
  await page.evaluate(()=>{ NovaOS.WM.open('player'); });
  await click('.modal-overlay .primary');
  await click('[data-song="harbour"]');
  await page.waitForTimeout(380);
  await click('.mp-btn[aria-label="Pausa"]');
  const before = await page.evaluate(()=>NovaOS.Score.elapsed());
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(()=>NovaOS.Score.elapsed()), before);
  await click('.mp-btn[aria-label="Reproducir"]');
  await page.waitForTimeout(250);
  assert.ok(await page.evaluate(()=>NovaOS.Score.elapsed()) > before);
  await page.selectOption('.mp-toolbar select:first-child','club');
  assert.ok(await page.evaluate(()=>NovaOS.Score.current().bpm >= 100));
  await page.screenshot({path:'test/shots/music-'+(mobile?'mobile':'pc')+'.png'});
  assert.ok(await page.evaluate(()=>document.querySelector('.mp-main').scrollWidth <= document.querySelector('.mp-main').clientWidth + 1));
  await page.evaluate(()=>NovaOS.Audio.setEnabled(false));
  await page.waitForTimeout(700);
  assert.ok(await page.evaluate(()=>{
    const data = new Float32Array(128);
    NovaOS.Score.analyser().getFloatTimeDomainData(data);
    return data.every(v=>Math.abs(v)<.001);
  }));
  await page.evaluate(()=>{
    const N=NovaOS;
    N.Audio.setEnabled(true);
    N.WM.close('player');
    const s=N.State.get();
    s.meta.era=3;
    s.ctf.ending='free';
    s.meta.webRewards={'secret-stars':true,'secret-gloss':true,'secret-plus':true,'secret-oracle':true};
    s.ctf.completed['main-source']={};
    s.ctf.completed['main-ftp']={};
    for (const id of ['pool','minesweeper','circuit','pinball']) s.licenses[id]=true;
  });
  for (const id of ['pool','minesweeper','circuit','pinball']) {
    await page.evaluate(id=>{ NovaOS.WM.open(id); NovaOS.Score.sync(); },id);
    assert.equal(await page.evaluate(()=>NovaOS.Score.audible().id),id);
    await page.evaluate(id=>{ NovaOS.WM.close(id); },id);
  }
  await page.evaluate(()=>NovaOS.Score.finale());
  assert.equal(await page.evaluate(()=>NovaOS.Score.audible().id),'reunion');
  assert.equal(await page.evaluate(()=>NovaOS.Score.library().length),15);
  assert.deepEqual(errors,[]);
  console.log(mobile?'Touch':'Desktop','audio, scenes, stations, pause, mute, finale and collection OK');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch();
  try {
    await session(browser,false);
    await session(browser,true);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});

