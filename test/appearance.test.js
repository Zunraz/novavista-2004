/* Compare the four eras and verify the embedded gallery in the offline build. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const target = pathToFileURL(path.join(__dirname, '..', process.argv[2] === 'dist' ? 'dist/index.html' : 'index.html')).href;
const shots = path.join(__dirname, 'shots');
fs.mkdirSync(shots, { recursive: true });

(async function () {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1180, height: 760 }, offline: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(target);
    await page.click('#boot-screen');
    await page.click('#login-new');
    await page.fill('#login-box input', 'Cartógrafa');
    await page.click('#login-box .primary');
    await page.evaluate(() => NovaOS.UI.closeModals());
    const paints = [];
    for (const [era, wallpaper] of ['foto1', 'aero-ribbon', 'metro-blocks', 'nova-horizon'].entries()) {
      const style = await page.evaluate(era => {
        NovaOS.State.get().meta.era = era;
        NovaOS.Desktop.refresh();
        const widget = getComputedStyle(document.querySelector('.cash-widget'));
        return [
          widget.background, widget.borderRadius,
          getComputedStyle(document.querySelector('.cash-widget strong')).color
        ].join('|');
      }, era);
      paints.push(style);
      assert.equal(await page.locator('#desktop.wp-' + wallpaper).count(), 1);
      assert.equal(await page.locator('#desktop-cash').innerText(), '$50');
      const cash = await page.locator('.cash-widget').boundingBox();
      const coach = await page.locator('.coach-desktop').boundingBox();
      const mission = await page.locator('.mission-guide').boundingBox();
      const taskbar = await page.locator('#taskbar').boundingBox();
      assert.ok(cash.y + cash.height < coach.y && mission.y + mission.height <= taskbar.y);
      await page.screenshot({path: path.join(shots, 'escritorio-epoca-' + era + '.png')});
    }
    assert.equal(new Set(paints).size, 4, 'Cash widget uses four distinct era styles');
    await page.evaluate(() => NovaOS.WM.open('settings'));
    const thumbnails = page.locator('.wallpaper-gallery [data-wallpaper^="foto"]');
    assert.equal(await thumbnails.count(), 8);
    for (const choice of await thumbnails.all()) {
      const resource = await choice.evaluate(async button => {
        const id = button.dataset.wallpaper;
        const artwork = NovaOS.Assets.walls[id];
        const image = new Image();
        image.src = artwork.src;
        await image.decode();
        return {
          embedded: image.src.startsWith('data:image/webp'),
          width: image.naturalWidth,
          name: artwork.name,
          thumbnail: button.querySelector('.wallpaper-sample').style.backgroundImage.includes(artwork.src)
        };
      });
      assert.ok(resource.embedded && resource.width >= 1200 && resource.thumbnail);
      assert.equal(await choice.innerText(), resource.name);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[data-wallpaper="foto6"]').click();
    assert.equal(await page.locator('[data-wallpaper="foto6"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#desktop.wp-foto6').count(), 1);
    assert.equal(await page.evaluate(() => NovaOS.Save.load().state.settings.wallpaper), 'foto6');
    await page.evaluate(() => { NovaOS.State.get().meta.era = 1; NovaOS.Desktop.refresh(); });
    assert.equal(await page.locator('#desktop.wp-foto6').count(), 1, 'Manual choice survives an era transition');
    const fits = await page.locator('.wallpaper-gallery').first().evaluate(element => element.scrollWidth === element.clientWidth);
    assert.ok(fits, 'Wallpaper gallery fits a narrow viewport');
    await page.screenshot({path: path.join(shots, 'galeria-fondos-movil.png')});
    assert.deepEqual(errors, []);
    console.log('  ✓ Cuatro estilos de escritorio y widget, ocho fondos embebidos y galería móvil con selección persistente.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
