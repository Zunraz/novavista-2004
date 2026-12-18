/* ============================================================
   NovaVista 2004 — Ejecuta todos los tests en orden
   Uso: node test/run-all.js [--fast]
     --fast  solo lógica, DOM y servidor (sin navegador)
   Genera el build una vez; los tests de navegador prueban
   dist/novavista-offline.html y web.test.js el código fuente y
   dist/web servidos por HTTP.
   ============================================================ */
'use strict';
const { spawnSync } = require('child_process');
const path = require('path');

const FAST = ['core', 'dom', 'server'];
const BROWSER = ['layout', 'appearance', 'icons', 'workstation', 'investigation', 'aero', 'circuit', 'music', 'web'];

const args = process.argv.slice(2);
const suites = args.includes('--fast') ? FAST : FAST.concat(BROWSER);
const results = [];
console.log('━━━ build ━━━');
const build = spawnSync(process.execPath, [path.join(__dirname, '..', 'build', 'build.js')], { stdio: 'inherit' });
if (build.status !== 0) process.exit(1);
const env = Object.assign({}, process.env, { NOVAVISTA_SKIP_BUILD: '1' });

for (const name of suites) {
  const file = path.join(__dirname, name + '.test.js');
  console.log('\n━━━ ' + name + ' ━━━');
  const started = Date.now();
  const run = spawnSync(process.execPath, [file], { stdio: 'inherit', env });
  results.push({ name, ok: run.status === 0, seconds: ((Date.now() - started) / 1000).toFixed(1) });
}

console.log('\n━━━ Resumen ━━━');
for (const r of results) console.log((r.ok ? '  ✓ ' : '  ✗ ') + r.name + ' (' + r.seconds + ' s)');
const failed = results.filter(r => !r.ok).length;
console.log('\n' + (results.length - failed) + ' de ' + results.length + ' archivos de tests pasaron');
process.exit(failed ? 1 : 0);
