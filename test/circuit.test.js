/* Verify the stock catalogue, hardware tiers and performance in the built game. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const target = require('./helpers/target').offlineUrl();
const shots = path.join(__dirname, 'shots');
fs.mkdirSync(shots, { recursive: true });

(async function () {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, offline: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(target);
    await page.tap('#boot-screen');
    await page.tap('#login-new');
    await page.fill('#login-box input', 'Piloto');
    await page.tap('#login-box .primary');
    await page.getByRole('button', { name: 'Centro de software', exact: true }).tap();
    await page.clock.install();
    assert.match(await page.locator('[data-software="circuit"]').innerText(), /Gratis/);
    await page.locator('[data-software="circuit"]').tap();
    await page.locator('.modal-overlay .primary').tap();
    const canvas = page.locator('#win-circuit canvas');
    const specs = await page.locator('[data-circuit-spec]').allTextContents();
    assert.deepEqual(specs, ['192 × 120 · 4 FPS', '1 objeto por zona', '950 ms', '1 rival IA']);
    assert.match(await page.locator('.circuit-timing').innerText(), /· 0 objetos visibles/);
    assert.equal(await page.evaluate(() => NovaOS.State.get().currencies.cash), 50);
    await canvas.evaluate(element => {
      const context = element.getContext('2d'), original = context.setTransform.bind(context);
      window.circuitFrames = 0;
      context.setTransform = function (...args) { window.circuitFrames++; return original(...args); };
    });
    const control = await page.locator('[data-drive="gas"]').boundingBox();
    assert.ok(control.x >= 0 && control.y + control.height <= 844, 'Touch accelerator is on screen');
    await page.locator('.circuit-start').tap();
    const frames = await page.evaluate(() => window.circuitFrames);
    await page.clock.runFor(950);
    const baseFrames = (await page.evaluate(() => window.circuitFrames)) - frames;
    assert.ok(baseFrames >= 3 && baseFrames <= 5, 'Expected around four frames, measured ' + baseFrames);
    const cdp = await page.context().newCDPSession(page);
    const point = { x: control.x + control.width / 2, y: control.y + control.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await page.clock.runFor(13000);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    assert.match(await page.locator('.circuit-notice').innerText(), /Meta · puesto/);
    const time = await page.evaluate(() => NovaOS.Save.load().state.games.circuitBest);
    assert.ok(time > 0 && time < 12, 'A complete race can be driven with the touch accelerator and saves its time');
    await page.locator('#win-circuit').screenshot({path: path.join(shots, 'circuito-classic-movil.png'), animations: 'disabled'});
    console.log('  ✓ Carrera táctil gratuita, resolución base, 4 FPS medidos y récord guardado.');

    await page.evaluate(() => {
      NovaOS.State.addCash(12000);
      NovaOS.State.installApp('browser');
      NovaOS.Browser.open(NovaOS.HardwareShop.address);
    });
    await page.locator('.hardware-store').waitFor();
    assert.equal(await page.locator('.hardware-product').count(), 4);
    const ids = await page.locator('.hardware-product').evaluateAll(cards => cards.map(card => card.dataset.product));
    assert.deepEqual(ids, ['classic-cpu', 'classic-ram', 'classic-drive', 'classic-gpu']);
    await page.locator('.hardware-kind').selectOption('gpu');
    assert.equal(await page.locator('.hardware-product:visible').count(), 1);
    await page.locator('.hardware-order[data-part="classic-gpu"]').click();
    await page.locator('.hardware-open-system').click();
    assert.equal(await page.evaluate(() => NovaOS.State.hardwareTier('gpu')), 0, 'Delivered parts have no effect before installation');
    await page.locator('.hardware-install[data-part="classic-gpu"]').tap();
    assert.equal(await page.evaluate(() => NovaOS.State.hardwareTier('gpu')), 1);
    await page.evaluate(() => NovaOS.WM.open('circuit'));
    await page.locator('.circuit-start').tap();
    assert.match(await page.locator('[data-circuit-spec="gpu"]').innerText(), /320 × 200 · 12 FPS/);
    assert.equal(await page.locator('[data-circuit-spec="cpu"]').innerText(), '1 rival IA');
    await page.evaluate(() => {
      for (const id of ['classic-cpu', 'classic-ram', 'classic-drive']) {
        NovaOS.State.orderHardware(id);
        NovaOS.State.installHardware(id);
      }
      NovaOS.State.get().meta.era = 3;
      NovaOS.WM.close('circuit');
      NovaOS.Browser.open(NovaOS.HardwareShop.address);
    });
    await page.locator('[data-product="nova-gpu"]').waitFor({state:'attached'});
    await page.locator('.hardware-kind').selectOption('');
    assert.equal(await page.locator('.hardware-product').count(), 17);
    const decoded = await page.locator('.hardware-product img').evaluateAll(async images => Promise.all(images.map(async image => {
      image.loading = 'eager';
      await image.decode();
      return image.naturalWidth;
    })));
    assert.equal(decoded.filter(width => width === 560).length, 17);
    const models = await page.locator('.hardware-product').evaluateAll(cards => cards.map(card => card.dataset.product));
    for (const id of models) {
      await page.locator('[data-product="' + id + '"] .aero-examine').tap();
      await page.locator('.aero-card-dialog canvas').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      assert.equal(await page.locator('.aero-card-dialog canvas').isVisible(), true, id + ' opens its interactive 3D model');
      if (id === 'nova-gpu') await page.locator('.aero-card-dialog').screenshot({path: path.join(shots, 'montapc-nimbo.png')});
      await page.locator('.aero-card-dialog').getByRole('button', {name:'Cerrar', exact:true}).tap();
    }
    await page.evaluate(() => {
      for (const id of ['nova-cpu', 'nova-drive', 'nova-gpu', 'nova-ram']) {
        NovaOS.State.orderHardware(id);
        NovaOS.State.installHardware(id);
      }
      NovaOS.WM.open('circuit');
    });
    assert.deepEqual(await page.locator('[data-circuit-spec]').allTextContents(),
      ['960 × 600 · 60 FPS', '10 objetos por zona', 'Instantáneo', '5 rivales IA']);
    assert.match(await page.locator('.circuit-timing').innerText(), /· [1-9]\d* objetos visibles/);
    await page.clock.runFor(250);
    await page.locator('#win-circuit').screenshot({path: path.join(shots, 'circuito-nova-movil.png'), animations: 'disabled'});
    assert.deepEqual(errors, []);
    console.log('  ✓ Diecisiete renders, filtro por pieza y mejoras independientes de gráfica, CPU, almacenamiento y memoria.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
