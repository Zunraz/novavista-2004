/* ============================================================
   NovaVista 2004 — Generador de assets
   Convierte el sprite SVG en iconos PNG reales (base64) usando
   Chromium headless, e incorpora los fondos de art/wallpapers.
   Uso: node tools/gen-assets.js
   Salida: js/core/assets.js (NS.Assets con iconos y wallpapers)
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const ROOT = path.join(__dirname, '..');
const ICONS = path.join(ROOT, 'art', 'icons', 'objects.svg');
const OUT = path.join(ROOT, 'js', 'core', 'assets.js');

const WALL_NAMES = ['Colinas al atardecer', 'Desierto dorado', 'Bosque frondoso', 'Cordillera nevada', 'Playa paradisíaca', 'Noche estrellada', 'Río sereno', 'Ciudad al amanecer'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 700, height: 700 });
  const icons = await page.evaluate(async source => {
    const root = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement;
    if (root.localName !== 'svg') throw new Error('Invalid icon source');
    const eras = ['classic', 'aero', 'metro', 'nova'];
    const output = Object.fromEntries(eras.map(era => [era, {}]));
    const resolution = 96;

    function applyMaterial(pixels, era) {
      if (era === 'classic') return;
      const { data } = pixels;
      const alphaAt = (x, y) => x < 0 || y < 0 || x >= resolution || y >= resolution
        ? 0 : data[(y * resolution + x) * 4 + 3] / 255;
      let left = resolution, right = 0, top = resolution, bottom = 0;
      for (let y = 0; y < resolution; y++) {
        for (let x = 0; x < resolution; x++) {
          if (alphaAt(x, y) < .45) continue;
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
      const width = Math.max(1, right - left), height = Math.max(1, bottom - top);
      const glass = era === 'aero';
      for (let y = 0; y < resolution; y++) {
        for (let x = 0; x < resolution; x++) {
          const index = (y * resolution + x) * 4;
          const alpha = data[index + 3] / 255;
          if (!alpha) continue;
          const u = (x - left) / width, v = (y - top) / height;
          const upper = Math.max(0, alpha - alphaAt(x - 3, y - 3));
          const lower = Math.max(0, alpha - alphaAt(x + 3, y + 3));
          const brightness = (data[index] + data[index + 1] + data[index + 2]) / 765;
          if (era === 'metro') {
            const maximum = Math.max(data[index], data[index + 1], data[index + 2]);
            const minimum = Math.min(data[index], data[index + 1], data[index + 2]);
            const saturated = maximum - minimum > 24;
            for (let channel = 0; channel < 3; channel++) {
              const value = data[index + channel];
              const flat = saturated ? (value - brightness * 255) * 1.31 + brightness * 255 : value;
              data[index + channel] = Math.round((flat + brightness * 13) / 32) * 32;
            }
            continue;
          }
          const reflection = glass
            ? Math.exp(-Math.pow((v + u * .19 - .36) / .16, 2)) * .55
            : (u + v < .70 ? .29 : u - v > .08 ? .42 : .03) + (Math.abs(u + v - 1.23) < .025 ? .24 : 0);
          const light = (reflection + upper * (glass ? .70 : .61)) * (.31 + brightness * .61);
          const shade = 1 - lower * (glass ? .29 : .21);
          const tint = glass ? [62, 208, 244] : [117, 80, 233];
          const blend = glass ? .24 : .36;
          for (let channel = 0; channel < 3; channel++) {
            const value = (data[index + channel] * (1 - blend) + tint[channel] * blend) * shade;
            data[index + channel] = value + (255 - value) * light;
          }
        }
      }
    }

    async function render(symbol, era) {
      const art = root.cloneNode(false);
      art.setAttribute('viewBox', symbol.getAttribute('viewBox') || '0 0 32 32');
      art.setAttribute('width', resolution);
      art.setAttribute('height', resolution);
      const definitions = root.querySelector('defs').cloneNode(true);
      if (era === 'metro') {
        for (const gradient of definitions.querySelectorAll('linearGradient, radialGradient')) {
          const stops = [...gradient.querySelectorAll('stop')];
          const color = stops[Math.floor((stops.length - 1) / 2)].getAttribute('stop-color');
          stops.forEach(stop => stop.setAttribute('stop-color', color));
        }
      }
      art.appendChild(definitions);
      for (const child of symbol.children) art.appendChild(child.cloneNode(true));
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(art));
      await img.decode();
      const master = document.createElement('canvas');
      master.width = master.height = resolution;
      const context = master.getContext('2d', { willReadFrequently: true });
      context.drawImage(img, 0, 0);
      const pixels = context.getImageData(0, 0, resolution, resolution);
      applyMaterial(pixels, era);
      context.putImageData(pixels, 0, 0);
      return Object.fromEntries([16, 32, 64].map(size => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const raster = canvas.getContext('2d');
        raster.imageSmoothingQuality = 'high';
        raster.drawImage(master, 0, 0, size, size);
        return ['s' + size, canvas.toDataURL('image/png')];
      }));
    }

    for (const symbol of root.querySelectorAll('symbol')) {
      await Promise.all(eras.map(async era => {
        output[era][symbol.id] = await render(symbol, era);
      }));
    }
    return output;
  }, fs.readFileSync(ICONS, 'utf8'));
  console.log('Símbolos PNG por época:', Object.keys(icons.classic).length);

  // ---- fondos aprobados y versionados ----
  const walls = Object.fromEntries(WALL_NAMES.map((name, i) => {
    const id = 'foto' + (i + 1);
    const bytes = fs.readFileSync(path.join(ROOT, 'art', 'wallpapers', id + '.webp'));
    return [id, { name, src: 'data:image/webp;base64,' + bytes.toString('base64') }];
  }));
  for (const era of ['classic', 'aero', 'metro', 'nova']) {
    const id = 'harbour-' + era;
    const bytes = fs.readFileSync(path.join(ROOT, 'art', 'district', id + '.webp'));
    walls[id] = { src: 'data:image/webp;base64,' + bytes.toString('base64') };
  }

  // ---- fondos procedurales (estilo Bliss) como complemento ----
  const proc = await page.evaluate(async () => {
    const mk = (cfg) => new Promise((resolve) => {
      const c = document.createElement('canvas');
      c.width = 900; c.height = 675;
      const x = c.getContext('2d');
      // cielo
      const g = x.createLinearGradient(0, 0, 0, 675);
      g.addColorStop(0, cfg.skyTop);
      g.addColorStop(0.55, cfg.skyMid);
      g.addColorStop(1, cfg.skyBot);
      x.fillStyle = g;
      x.fillRect(0, 0, 900, 675);
      // sol/luna
      x.fillStyle = cfg.sun;
      x.beginPath(); x.arc(cfg.sunX, cfg.sunY, 55, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)';
      x.beginPath(); x.arc(cfg.sunX, cfg.sunY, 90, 0, Math.PI * 2); x.fill();
      // nubes
      const cloud = (cx, cy, s, a) => {
        x.fillStyle = 'rgba(255,255,255,' + a + ')';
        x.beginPath();
        x.ellipse(cx, cy, 70 * s, 22 * s, 0, 0, Math.PI * 2);
        x.ellipse(cx + 45 * s, cy - 12 * s, 48 * s, 18 * s, 0, 0, Math.PI * 2);
        x.ellipse(cx - 48 * s, cy + 6 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
        x.fill();
      };
      cfg.clouds.forEach(cl => cloud(cl[0], cl[1], cl[2], cl[3]));
      // colinas
      const hill = (baseY, amp, color, hx) => {
        x.fillStyle = color;
        x.beginPath();
        x.moveTo(0, 675);
        x.quadraticCurveTo(225, baseY - amp, 450, baseY);
        x.quadraticCurveTo(675, baseY + amp, 900, baseY - amp * 0.4);
        x.lineTo(900, 675);
        x.closePath();
        x.fill();
      };
      cfg.hills.forEach(h => hill(h[0], h[1], h[2], 0));
      // grano
      const idt = x.getImageData(0, 0, 900, 675);
      const d = idt.data;
      for (let i = 0; i < d.length; i += 4) {
        const n = (Math.random() - 0.5) * 10;
        d[i] += n; d[i + 1] += n; d[i + 2] += n;
      }
      x.putImageData(idt, 0, 0);
      resolve(c.toDataURL('image/jpeg', 0.72));
    });
    return {
      bliss: await mk({
        skyTop: '#3a8fe0', skyMid: '#bfe3ff', skyBot: '#fdf6d8',
        sunX: 620, sunY: 120, sun: '#fff7d8',
        clouds: [[150, 90, 1, .85], [430, 150, 1.3, .8], [720, 70, 1.1, .7], [300, 220, .8, .5]],
        hills: [[470, 90, '#7fb45a'], [560, 120, '#5c9440'], [640, 60, '#3e7a30']]
      }),
      desert: await mk({
        skyTop: '#f6a83c', skyMid: '#fce3b0', skyBot: '#fff7e2',
        sunX: 200, sunY: 100, sun: '#ffdf9a',
        clouds: [[600, 120, 1.4, .5], [300, 200, .9, .4]],
        hills: [[560, 40, '#d9a44a'], [620, 70, '#c08a38']]
      }),
      night: await mk({
        skyTop: '#070b24', skyMid: '#16244f', skyBot: '#31456e',
        sunX: 700, sunY: 120, sun: '#e8f0ff',
        clouds: [[250, 100, 1.2, .18], [550, 180, 1, .12]],
        hills: [[600, 50, '#0d1226'], [650, 70, '#0a0e20']]
      })
    };
  });

  console.log('Fondos integrados:', Object.keys(walls).length);

  // ---- escribir js/core/assets.js ----
  const out = `/* ============================================================
   NovaVista 2004 — Assets incrustados (generado por tools/gen-assets.js)
   Iconos PNG (base64) rasterizados desde el sprite SVG y fondos
   de la colección de NovaVista. NO EDITAR A MANO: regenera con
   node tools/gen-assets.js
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  NS.Assets = {
    icons: ${JSON.stringify(icons)},
    walls: ${JSON.stringify({ ...walls, procBliss: { name: 'Colinas clásicas', src: proc.bliss }, procDesert: { name: 'Desierto clásico', src: proc.desert }, procNight: { name: 'Noche clásica', src: proc.night } })}
  };
})();
`;
  fs.writeFileSync(OUT, out);
  console.log('Escrito', OUT, '(' + Math.round(out.length / 1024) + ' KB)');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
