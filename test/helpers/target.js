/* ============================================================
   Página que prueban los tests de navegador: el build sin
   conexión (dist/novavista-offline.html), generado al empezar.
   run-all.js lo genera una sola vez y define
   NOVAVISTA_SKIP_BUILD para no repetirlo en cada archivo.
   ============================================================ */
'use strict';
const { spawnSync } = require('child_process');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '..', '..');
const OFFLINE = path.join(ROOT, 'dist', 'novavista-offline.html');
let built = false;

function ensureBuild() {
  if (built || process.env.NOVAVISTA_SKIP_BUILD) return;
  const run = spawnSync(process.execPath, [path.join(ROOT, 'build', 'build.js')], { stdio: ['ignore', 'ignore', 'inherit'] });
  if (run.status !== 0) throw new Error('El build ha fallado');
  built = true;
}
function offlinePath() { ensureBuild(); return OFFLINE; }
function offlineUrl() { return pathToFileURL(offlinePath()).href; }

module.exports = { ensureBuild, offlinePath, offlineUrl, ROOT };
