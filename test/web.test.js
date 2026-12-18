/* ============================================================
   NovaVista 2004 — Código fuente y versión web por HTTP
   Sirve el repositorio (módulos ES) y dist/web con el servidor
   real, con su política CSP, y comprueba que el juego arranca,
   que los fondos y modelos 3D se descargan como archivos y que
   los botones de las páginas internas funcionan sin onclick.
   Ejecuta: node test/web.test.js
   ============================================================ */
'use strict';
const { spawn } = require('child_process');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { chromium } = require('playwright-core');
const { ensureBuild, ROOT } = require('./helpers/target');

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function check(label, port, staticDir) {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'novavista-web-'));
  const env = Object.assign({}, process.env, { NOVAVISTA_DATA_DIR: data });
  if (staticDir) env.NOVAVISTA_STATIC_DIR = staticDir;
  const srv = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js'), String(port)], { stdio: 'ignore', env });
  const browser = await chromium.launch();
  try {
    await sleep(1000);
    const page = await browser.newPage({ viewport: { width: 1180, height: 760 } });
    const problems = [];
    const art = [];
    page.on('pageerror', e => problems.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
    page.on('response', r => { if (/\/art\//.test(r.url())) art.push(r.status()); });
    await page.goto('http://localhost:' + port + '/');
    await page.click('#boot-screen');
    await page.locator('#login-new').waitFor();
    await page.click('#login-new');
    await page.fill('#login-box input', 'Probadora');
    await page.click('#login-box .primary');
    await page.evaluate(() => NovaOS.UI.closeModals());
    assert.equal(await page.locator('#desktop-cash').innerText(), '$50', label + ': escritorio con el dinero inicial');

    // Fondos por URL (no data:) que se descargan del servidor
    const wall = await page.evaluate(async () => {
      const src = NovaOS.Assets.walls.foto1.src;
      const image = new Image();
      image.src = src;
      await image.decode();
      return { src, width: image.naturalWidth };
    });
    assert.match(wall.src, /^art\/wallpapers\/foto1\.webp$/, label + ': el fondo es un archivo');
    assert.ok(wall.width > 100, label + ': el fondo se decodifica');

    // Modelo 3D descargable
    const glb = await page.evaluate(async () => {
      const bytes = new Uint8Array(await (await fetch(NovaOS.AeroAssets.glb)).arrayBuffer());
      return String.fromCharCode.apply(null, bytes.slice(0, 4));
    });
    assert.equal(glb, 'glTF', label + ': el modelo 3D se descarga');
    assert.ok(art.length && art.every(s => s === 200), label + ': todos los archivos de arte responden 200');

    // NovaClick usa data-action en lugar de onclick (bloqueado por la CSP)
    await page.evaluate(() => {
      Object.keys(NovaOS.Catalog.SOFTWARE).forEach(id => { NovaOS.State.get().licenses[id] = true; });
      NovaOS.WM.open('browser');
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => NovaOS.Browser.navigate('nova://novaclick'));
    await page.locator('.click-big').click();
    await page.waitForTimeout(100);
    assert.ok(await page.evaluate(() => NovaOS.State.get().browser.impressions >= 1), label + ': NovaClick cuenta el clic');

    assert.deepEqual(problems, [], label + ': sin errores ni bloqueos de CSP');
    console.log('  ✓ ' + label);
  } finally {
    await browser.close();
    srv.kill();
    await sleep(300);
    try { fs.rmSync(data, { recursive: true, force: true }); } catch (e) {} // Windows puede tardar en soltar la base de datos
  }
}

(async () => {
  ensureBuild();
  await check('Código fuente (módulos ES)', 3921, null);
  await check('Versión web (dist/web)', 3922, path.join(ROOT, 'dist', 'web'));
})().catch(e => { console.error(e); process.exit(1); });
