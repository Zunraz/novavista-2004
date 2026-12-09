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
    await page.addInitScript(() => {
      window.testNotes = [];
      window.AudioContext = class {
        constructor() { this.currentTime = 0; this.destination = {}; }
        createGain() {
          return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
        }
        createOscillator() {
          return {
            frequency: { setValueAtTime(note) { window.testNotes.push(note); }, exponentialRampToValueAtTime() {} },
            connect() {}, start() {}, stop() {}
          };
        }
      };
    });
    await page.goto(target);
    assert.equal(await page.locator('#boot-skip').innerText(), 'Omitir arranque');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#boot-screen');
    await page.locator('#login-new').waitFor();
    assert.match(await page.locator('#login-screen').evaluate(element => getComputedStyle(element).backgroundImage), /radial-gradient/);
    await page.screenshot({path: path.join(shots, 'puerto-inicio-movil.png')});
    await page.click('#login-new');
    await page.fill('#login-box input', 'Cartógrafa');
    await page.click('#login-box .primary');
    await page.evaluate(() => NovaOS.UI.closeModals());
    const classicNotes = await page.evaluate(() => {
      window.testNotes.length = 0;
      NovaOS.Audio.startup();
      return window.testNotes.slice();
    });
    assert.deepEqual(classicNotes, [523.25, 659.25, 783.99, 1046.5]);
    await page.setViewportSize({ width: 1180, height: 760 });
    const paints = [];
    const trayPaints = [];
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
      const art = await page.evaluate(async () => {
        const icons = new Set(NovaOS.Apps.list().map(app => app.icon).concat(['ic-wifi', 'ic-volume', 'ic-logout', 'ic-power']));
        await Promise.all([...icons].map(async name => {
          const icon = new Image();
          icon.src = NovaOS.Util.iconData(name, 16);
          await icon.decode();
        }));
        return {
          tray: getComputedStyle(document.querySelector('#taskbar')).background,
          wallpaper: getComputedStyle(document.querySelector('#desktop')).backgroundImage.slice(0, 40),
          leaderboard: NovaOS.Util.iconData('ic-ranking', 16),
          trophy: NovaOS.Util.iconData('ic-trophy', 16)
        };
      });
      trayPaints.push(art.tray);
      assert.equal(await page.locator('#desktop.wp-' + wallpaper).count(), 1);
      assert.match(art.wallpaper, era === 0 ? /data:image\/webp/ : /gradient/);
      assert.notEqual(art.leaderboard, art.trophy);
      assert.equal(await page.locator('#desktop-cash').innerText(), '$50');
      const cash = await page.locator('.cash-widget').boundingBox();
      const coach = await page.locator('.coach-desktop').boundingBox();
      const mission = await page.locator('.mission-guide').boundingBox();
      const taskbar = await page.locator('#taskbar').boundingBox();
      assert.ok(cash.y + cash.height < coach.y && mission.y + mission.height <= taskbar.y);
      await page.screenshot({path: path.join(shots, 'escritorio-epoca-' + era + '.png')});
    }
    assert.equal(new Set(paints).size, 4, 'Cash widget uses four distinct era styles');
    assert.equal(new Set(trayPaints).size, 4, 'Taskbar uses four distinct era styles');
    await page.evaluate(() => { NovaOS.State.installApp('browser'); NovaOS.Browser.open('nova://inicio'); });
    await page.locator('.web-search-wrap[data-art-era="nova"]').waitFor();
    const windowIcon = page.locator('#win-browser .wt-title img[data-icon="ic-browser"]');
    const before = await windowIcon.getAttribute('src');
    await page.evaluate(() => { NovaOS.State.get().meta.era = 1; NovaOS.Desktop.refresh(); });
    await page.locator('.web-search-wrap[data-art-era="aero"]').waitFor();
    const after = await windowIcon.getAttribute('src');
    assert.match(after, /^data:image\/png/);
    assert.notEqual(before, after, 'An already-open window gets the PNG for the active era');
    await page.screenshot({path: path.join(shots, 'puerto-novanet.png')});
    await page.evaluate(() => { NovaOS.State.get().meta.era = 0; NovaOS.Desktop.refresh(); });
    assert.equal(await page.locator('.web-search-wrap[data-art-era]').count(), 0, 'Classic keeps the old portal layout');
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
