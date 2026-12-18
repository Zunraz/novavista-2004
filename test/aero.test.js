/* Run with node test/aero.test.js. Use --edge --require-webgpu to check WebGPU in Edge. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const pageUrl = require('./helpers/target').offlineUrl();
const shots = path.join(__dirname, 'shots');
fs.mkdirSync(shots, { recursive: true });

async function login(page, name) {
  await page.goto(pageUrl);
  await page.click('#boot-screen');
  await page.click('#login-new');
  await page.fill('#login-box input', name);
  await page.click('#login-box .primary');
  await page.evaluate(() => {
    NovaOS.UI.closeModals();
    NovaOS.State.addCash(500);
    NovaOS.State.get().meta.era = 1;
    NovaOS.State.installApp('browser');
    NovaOS.WM.open('settings');
  });
  const coach = page.locator('.coach-close');
  if (await coach.isVisible()) await coach.click();
}

async function verifyPurchase(page) {
  const settings = page.locator('.aero-saver-settings');
  assert.match(await settings.innerText(), /Monta una Bruma FX/);
  await page.click('[data-settings-tab="sistema"]');
  await page.click('.hardware-shop-link');
  const product = page.locator('.aero-product');
  await product.waitFor();
  await page.waitForFunction(() => document.querySelector('.aero-product img')?.naturalWidth === 560);
  await product.locator('.aero-examine').click();
  const viewer = page.locator('.aero-card-dialog');
  await viewer.waitFor();
  await viewer.locator('canvas').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  assert.ok(await viewer.locator('canvas').isVisible(), 'Interactive Blender mesh is available');
  await viewer.locator('canvas').focus();
  const front = await viewer.screenshot({ path: path.join(shots, 'bruma-fx-3d.png') });
  await viewer.locator('canvas').press('ArrowRight');
  await viewer.locator('canvas').press('ArrowRight');
  assert.ok(!front.equals(await viewer.screenshot()), 'Keyboard rotation changes the rendered mesh');
  const cdp = await page.context().newCDPSession(page);
  const box = await viewer.locator('canvas').boundingBox();
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const beforeDrag = await viewer.screenshot();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 55, y: point.y + 35 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok(!beforeDrag.equals(await viewer.screenshot()), 'Touch drag rotates the card');
  await cdp.detach();
  await page.keyboard.press('Escape');
  await product.locator('.hardware-order').click();
  await page.click('.hardware-open-system');
  assert.equal(await page.evaluate(() => NovaOS.State.get().hardware['aero-gpu']), 'delivered');
  await page.click('.hardware-install[data-part="aero-gpu"]');
  await page.click('.aero-saver-link');
  assert.equal(await page.evaluate(() => NovaOS.State.get().hardware['aero-gpu']), 'installed');
  assert.equal(await page.evaluate(() => NovaOS.State.hardwareForEra(1).id), 'aero-ram');
}

(async function () {
  const browser = await chromium.launch(process.argv.includes('--edge') ? { channel: 'msedge' } : {});
  const errors = [];
  try {
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', offline: true });
    await mobile.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }));
    mobile.on('pageerror', error => errors.push(error.message));
    await login(mobile, 'Bruma móvil');
    await verifyPurchase(mobile);
    await mobile.locator('.aero-saver-preview').tap();
    const saver = mobile.locator('.aero-saver');
    assert.equal(await saver.locator('.aero-renderer').innerText(), 'Canvas 2D');
    await saver.screenshot({ path: path.join(shots, 'marea-movil.png') });
    await saver.locator('.aero-saver-close').tap();
    const idle = mobile.locator('.aero-saver-settings input');
    await mobile.clock.install();
    await idle.check();
    await mobile.clock.fastForward(120001);
    await saver.waitFor();
    await mobile.keyboard.press('Escape');
    const saved = await mobile.evaluate(() => {
      NovaOS.State.loadGame();
      return [NovaOS.State.get().hardware['aero-gpu'], NovaOS.State.get().settings.aeroIdle];
    });
    assert.deepEqual(saved, ['installed', true]);
    console.log('  ✓ Compra, montaje, 3D, Canvas sin conexión, inactividad y guardado en un móvil emulado.');

    const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    desktop.on('pageerror', error => errors.push(error.message));
    await desktop.addInitScript(() => {
      if (!window.GPUAdapter) return;
      const requestDevice = GPUAdapter.prototype.requestDevice;
      GPUAdapter.prototype.requestDevice = async function (...args) {
        window.testAeroDevice = await requestDevice.apply(this, args);
        return window.testAeroDevice;
      };
    });
    await login(desktop, 'Bruma PC');
    await desktop.evaluate(() => {
      NovaOS.State.get().meta.era = 1;
      NovaOS.State.orderHardware('aero-gpu');
      NovaOS.State.installHardware('aero-gpu');
      document.querySelector('[data-settings-tab="apariencia"]').click();
    });
    const hasAdapter = await desktop.evaluate(async () => Boolean(await navigator.gpu?.requestAdapter({ powerPreference: 'low-power' })));
    if (process.argv.includes('--require-webgpu')) assert.ok(hasAdapter, 'Chromium provides a WebGPU adapter');
    await desktop.click('.aero-saver-preview');
    if (hasAdapter) {
      await desktop.getByText('WebGPU', { exact: true }).waitFor();
      await desktop.locator('.aero-saver').screenshot({ path: path.join(shots, 'marea-webgpu.png') });
      await desktop.evaluate(() => window.testAeroDevice.destroy());
      await desktop.locator('.aero-renderer').getByText('Canvas 2D', { exact: true }).waitFor();
      console.log('  ✓ WebGPU y cambio a Canvas 2D tras perder el dispositivo.');
    } else {
      assert.equal(await desktop.locator('.aero-renderer').innerText(), 'Canvas 2D');
      console.log('  ✓ Canvas 2D en escritorio sin adaptador.');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
