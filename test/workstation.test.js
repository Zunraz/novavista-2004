/* Fresh account, purchase validation, hardware previews and touch pinball. */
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
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(target);
    await page.tap('#boot-screen');
    await page.tap('#login-new');
    await page.fill('#login-box input', 'Taller');
    await page.tap('#login-box .primary');
    await page.getByRole('button', { name: 'Centro de software', exact: true }).tap();
    assert.equal(await page.locator('.desktop-icon').count(), 0);
    const price = await page.locator('[data-software="pinball"]').innerText();
    assert.match(price, /\$45/);
    assert.equal(await page.locator('[data-software="social"]').isDisabled(), true);
    assert.equal(await page.evaluate(() => NovaOS.State.get().currencies.cash), 50);
    await page.locator('[data-software="pinball"]').tap();
    await page.locator('.modal-overlay').getByRole('button', { name: 'Cancelar' }).tap();
    assert.equal(await page.evaluate(() => NovaOS.State.hasApp('pinball')), false);
    await page.locator('[data-software="pinball"]').tap();
    await page.locator('.modal-overlay .primary').tap();
    await page.locator('#win-pinball canvas').waitFor();
    await page.screenshot({ path: path.join(shots, 'pinball-controles-movil.png') });
    assert.equal(await page.evaluate(() => NovaOS.State.get().currencies.cash), 5);
    assert.equal(await page.evaluate(() => NovaOS.State.installApp('pinball')), false);
    assert.equal(await page.locator('#desktop-cash').innerText(), '$5');
    const controls = await page.locator('.pin-controls').boundingBox();
    assert.ok(controls.x >= 0 && controls.x + controls.width <= 390 && controls.y + controls.height <= 844);
    await page.locator('.pin-launch').tap();
    await page.waitForFunction(() => !NovaOS.Pinball._test.getState().waiting);
    await page.evaluate(() => NovaOS.WM.open('settings'));
    const pauseAt = await page.evaluate(() => NovaOS.Pinball._test.getState().ball.y);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => NovaOS.Pinball._test.getState().ball.y), pauseAt);
    const tunnel = await page.evaluate(() => {
      const pinball = NovaOS.Pinball._test;
      pinball.newGame();
      pinball.charge();
      pinball.step(0.25);
      pinball.release();
      Object.assign(pinball.getState().ball, { x: 61, y: 93, vx: 0, vy: 0 });
      pinball.step(1 / 240);
      const exit = pinball.getState().ball.x;
      let minimum = exit;
      for (let frame = 0; frame < 142; frame++) {
        pinball.step(1 / 240);
        minimum = Math.min(minimum, pinball.getState().ball?.x ?? minimum);
      }
      return { exit, minimum };
    });
    assert.ok(tunnel.exit > 300 && tunnel.minimum < 235,
      'The tunnel ejects on the right and returns the ball to the playfield instead of trapping it by the right slingshot');
    console.log('  ✓ Escritorio inicial vacío, licencia de pago con confirmación y pinball táctil.');

    await page.evaluate(() => NovaOS.State.addCash(47));
    await page.locator('[data-settings-tab="sistema"]').tap();
    await page.locator('.hardware-shop-link').tap();
    await page.locator('.modal-overlay .primary').tap();
    await page.locator('.hardware-store').waitFor();
    assert.equal(await page.locator('.hardware-product').count(), 4);
    assert.equal(await page.locator('[data-product="aero-ram"]').count(), 0);
    assert.equal(await page.evaluate(() => NovaOS.State.orderHardware('aero-ram')), false);
    await page.evaluate(() => { NovaOS.State.get().meta.era = 1; NovaOS.HardwareShop.refreshStore(); });
    const ram = page.locator('[data-product="aero-ram"]');
    await ram.waitFor();
    assert.equal(await ram.locator('.hardware-order').isDisabled(), true);
    assert.match(await ram.locator('.hardware-shortfall').innerText(), /\$128/);
    // Even a stale or re-enabled order button must recheck the balance at checkout.
    await ram.locator('.hardware-order').evaluate(button => { button.disabled = false; button.click(); });
    assert.equal(await page.evaluate(() => NovaOS.State.get().currencies.cash), 52);
    assert.equal(await page.evaluate(() => NovaOS.State.get().hardware['aero-ram']), undefined);
    await ram.waitFor();
    assert.equal(await page.locator('.hardware-product').count(), 8);
    assert.equal(await page.locator('[data-product="metro-drive"], [data-product="nova-link"]').count(), 0);
    for (const id of ['aero-ram', 'aero-coprocessor', 'aero-gpu']) {
      await page.locator('[data-product="' + id + '"] .aero-examine').tap();
      await page.locator('.aero-card-dialog canvas').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      assert.equal(await page.locator('.aero-card-dialog canvas').isVisible(), true);
      await page.locator('.aero-card-dialog').getByRole('button', { name: 'Cerrar' }).tap();
    }
    await page.evaluate(() => NovaOS.State.addCash(128));
    await ram.locator('.hardware-order').tap();
    assert.equal(await page.evaluate(() => NovaOS.State.get().currencies.cash), 0);
    assert.equal(await page.evaluate(() => NovaOS.State.get().hardware['aero-ram']), 'delivered');
    const icon = page.locator('.toast.good img[data-icon="ic-montapc"]');
    await icon.waitFor();
    await page.waitForFunction(() => document.querySelector('.toast.good img[data-icon="ic-montapc"]')?.naturalWidth > 0);
    await page.evaluate(() => { NovaOS.State.addCash(60); NovaOS.WM.open('pool'); });
    await page.locator('.modal-overlay .primary').tap();
    const table = page.locator('#win-pool canvas');
    const area = await table.boundingBox();
    assert.ok(area.x >= 0 && area.x + area.width <= 390);
    await table.tap({ position: { x: area.width * 0.8, y: area.height * 0.5 } });
    await page.waitForFunction(() => Math.abs(NovaOS.Pool._test.getBalls()[0].vx) > 40);
    await page.evaluate(() => NovaOS.State.loadGame());
    assert.equal(await page.evaluate(() => NovaOS.State.hasApp('pinball') && NovaOS.State.hasApp('browser')), true);
    assert.equal(await page.evaluate(() => NovaOS.State.hasApp('social')), false);
    await page.evaluate(() => { delete NovaOS.State.get().licenses; NovaOS.State.saveNow(); NovaOS.State.loadGame(); });
    assert.equal(await page.evaluate(() => NovaOS.State.hasApp('social') && NovaOS.State.hasApp('pool')), true);
    console.log('  ✓ Catálogo por época, visores 3D, pedido rechazado con $52, cobro exacto, icono visible, billar táctil y migración de licencias.');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
