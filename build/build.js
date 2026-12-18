/* ============================================================
   NovaVista 2004 — Build de producción
   Genera dos versiones a partir de index.html y js/main.js:
     dist/web/                     web: HTML, app.js, app.css y los
                                   fondos y modelos como archivos
                                   (se descargan solo cuando hacen falta)
     dist/novavista-offline.html   un solo archivo autocontenido que
                                   funciona con doble clic y sin red
   Ejecutar: node build/build.js
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const WEB = path.join(DIST, 'web');
const MEDIA = path.join(ROOT, 'js', 'core', 'media.js');
const MEDIA_PATH = /'(art\/[\w./-]+\.(webp|jpg|png|glb))'/g;
const MIME = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', glb: 'model/gltf-binary' };

const version = require(path.join(ROOT, 'package.json')).version;
const stamp = '<!-- NovaVista 2004 ' + version + ' · build ' + new Date().toISOString() + ' -->\n';

function readIndex() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"]+)">/g)].map(m => m[1]);
  if (!/<script type="module" src="js\/main\.js"><\/script>/.test(html)) throw new Error('index.html debe cargar js/main.js como módulo');
  return { html, css };
}

function mediaFiles() {
  const source = fs.readFileSync(MEDIA, 'utf8');
  return [...new Set([...source.matchAll(MEDIA_PATH)].map(m => m[1]))];
}

// En el build sin conexión las rutas de media.js se convierten en URL data:.
const inlineMedia = {
  name: 'inline-media',
  setup(build) {
    build.onLoad({ filter: /[\\/]js[\\/]core[\\/]media\.js$/ }, args => {
      const source = fs.readFileSync(args.path, 'utf8').replace(MEDIA_PATH, (all, file, ext) => {
        const bytes = fs.readFileSync(path.join(ROOT, file));
        return JSON.stringify('data:' + MIME[ext] + ';base64,' + bytes.toString('base64'));
      });
      return { contents: source, loader: 'js' };
    });
  }
};

async function bundleJS(plugins) {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'js', 'main.js')],
    bundle: true,
    format: 'iife',
    target: ['es2020'],
    minify: true,
    legalComments: 'none',
    charset: 'utf8',
    write: false,
    plugins
  });
  return result.outputFiles[0].text;
}

async function bundleCSS(files) {
  const joined = files.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const result = await esbuild.transform(joined, { loader: 'css', minify: true, target: ['chrome90', 'firefox90', 'safari14'] });
  return result.code;
}

function pageWith(html, css, js) {
  // Sustituye las hojas de estilo por una sola y el módulo por el bundle.
  let out = html.replace(/(\s*<link rel="stylesheet" href="css\/[^"]+">)+/, '\n' + css);
  out = out.replace('<script type="module" src="js/main.js"></script>', () => js);
  return stamp + out;
}

// El contenido de un <script> en línea no puede contener "</script".
const inlineScript = code => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>';

async function build() {
  const { html, css } = readIndex();
  const styles = await bundleCSS(css);

  // ---- web ----
  fs.rmSync(WEB, { recursive: true, force: true });
  fs.mkdirSync(WEB, { recursive: true });
  const webJS = await bundleJS([]);
  fs.writeFileSync(path.join(WEB, 'app.js'), webJS);
  fs.writeFileSync(path.join(WEB, 'app.css'), styles);
  fs.writeFileSync(path.join(WEB, 'index.html'),
    pageWith(html, '<link rel="stylesheet" href="app.css">', '<script src="app.js"></script>'));
  fs.writeFileSync(path.join(WEB, '.nojekyll'), '');
  let mediaBytes = 0;
  for (const file of mediaFiles()) {
    const to = path.join(WEB, file);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(ROOT, file), to);
    mediaBytes += fs.statSync(to).size;
  }

  // ---- sin conexión ----
  const offlineJS = await bundleJS([inlineMedia]);
  const offline = pageWith(html, '<style>' + styles + '</style>', inlineScript(offlineJS));
  fs.writeFileSync(path.join(DIST, 'novavista-offline.html'), offline);

  const kb = n => (n / 1024).toFixed(0) + ' KB';
  console.log('dist/web/                    app.js ' + kb(webJS.length) + ' · app.css ' + kb(styles.length) + ' · ' + mediaFiles().length + ' archivos de arte (' + kb(mediaBytes) + ')');
  console.log('dist/novavista-offline.html  ' + kb(Buffer.byteLength(offline)));
}

module.exports = { build };
if (require.main === module) build().catch(e => { console.error(e); process.exit(1); });
