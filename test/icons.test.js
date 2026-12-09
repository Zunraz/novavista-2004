/* Verify the exported per-era PNG catalogue and capture a side-by-side proof. */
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
    const page = await browser.newPage({ viewport: { width: 950, height: 525 }, offline: true });
    await page.goto(target);
    await page.waitForFunction(() => window.NovaOS?.EraIcons);
    const report = await page.evaluate(async () => {
      const { icons } = NovaOS.Assets;
      const eras = ['classic', 'aero', 'metro', 'nova'];
      const symbols = Object.keys(icons.classic);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 32;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const problems = [];
      let total = 0;
      for (const id of symbols) {
        const art = new Set();
        const masks = new Set();
        for (const era of eras) {
          for (const size of [16, 32, 64]) {
            const src = NovaOS.Util.iconData(id, size, era);
            total++;
            if (!src?.startsWith('data:image/png;base64,')) { problems.push({id, era, size, issue:'format'}); continue; }
            const image = new Image();
            image.src = src;
            await image.decode();
            if (image.naturalWidth !== size || image.naturalHeight !== size) problems.push({id, era, size, issue:'size'});
            if (size !== 32) continue;
            art.add(src);
            ctx.clearRect(0, 0, 32, 32);
            ctx.drawImage(image, 0, 0);
            const pixels = ctx.getImageData(0, 0, 32, 32).data;
            const corners = [3, 127, 3971, 4095];
            if (corners.some(index => pixels[index] > 4)) problems.push({id, era, issue:'opaque corners'});
            let visible = 0;
            let silhouette = '';
            for (let i = 3; i < pixels.length; i += 4) {
              const inside = pixels[i] > 127;
              if (inside) visible++;
              silhouette += inside ? '1' : '0';
            }
            masks.add(silhouette);
            if (visible < 18) problems.push({id, era, issue:'empty silhouette'});
          }
        }
        if (art.size !== 4) problems.push({id, issue:'duplicate finishes'});
        if (masks.size !== 1) problems.push({id, issue:'different silhouettes'});
      }
      return { total, symbols: symbols.length, problems };
    });
    assert.deepEqual(report.problems, []);
    assert.equal(report.total, report.symbols * 4 * 3);

    await page.evaluate(() => {
      const ids = ['ic-browser', 'ic-files', 'ic-mail', 'ic-net', 'ic-lab', 'ic-circuit', 'ic-ranking', 'ic-montapc'];
      const labels = ['NovaNet', 'Archivos', 'NovaMail', 'NovaOps', 'NovaLab', 'Circuito', 'Ranking', 'MontaPC'];
      const board = document.createElement('main');
      board.style.cssText = 'background:#202938;color:#f3f5ff;padding:24px;min-height:100vh;font:15px system-ui';
      for (const era of ['classic', 'aero', 'metro', 'nova']) {
        const row = document.createElement('section');
        row.style.cssText = 'display:grid;grid-template-columns:104px repeat(8,1fr);align-items:center;padding:11px 0;border-bottom:1px solid #48566a;text-align:center';
        const title = document.createElement('h2');
        title.textContent = era.charAt(0).toUpperCase() + era.slice(1);
        title.style.fontSize = '16px';
        row.append(title);
        ids.forEach((id, i) => {
          const sample = document.createElement('div');
          const icon = document.createElement('img');
          icon.src = NovaOS.Util.iconData(id, 64, era);
          icon.style.cssText = 'width:57px;height:57px;display:block;margin:0 auto 4px';
          sample.append(icon, document.createTextNode(labels[i]));
          row.append(sample);
        });
        board.append(row);
      }
      document.body.replaceChildren(board);
    });
    await page.screenshot({path: path.join(shots, 'iconos-por-epoca.png')});
    console.log('  ✓ ' + report.total + ' PNG decodificados sin conexión, con transparencia, silueta constante y cuatro acabados.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
