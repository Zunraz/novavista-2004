/* ============================================================
   NovaVista 2004 — Ejecuta todos los tests en orden
   Uso: node test/run-all.js [--fast] [dist]
     --fast  solo lógica, DOM y servidor (sin navegador)
     dist    prueba el build de producción en lugar del código fuente
   ============================================================ */
'use strict';
const { spawnSync } = require('child_process');
const path = require('path');

const FAST = ['core', 'dom', 'server'];
const BROWSER = ['layout', 'appearance', 'icons', 'workstation', 'investigation', 'aero', 'circuit', 'music'];

const args = process.argv.slice(2);
const suites = args.includes('--fast') ? FAST : FAST.concat(BROWSER);
const extra = args.filter(a => a === 'dist');

const results = [];
for (const name of suites) {
  const file = path.join(__dirname, name + '.test.js');
  console.log('\n━━━ ' + name + ' ━━━');
  const started = Date.now();
  const run = spawnSync(process.execPath, [file].concat(extra), { stdio: 'inherit' });
  results.push({ name, ok: run.status === 0, seconds: ((Date.now() - started) / 1000).toFixed(1) });
}

console.log('\n━━━ Resumen ━━━');
for (const r of results) console.log((r.ok ? '  ✓ ' : '  ✗ ') + r.name + ' (' + r.seconds + ' s)');
const failed = results.filter(r => !r.ok).length;
console.log('\n' + (results.length - failed) + ' de ' + results.length + ' archivos de tests pasaron');
process.exit(failed ? 1 : 0);
