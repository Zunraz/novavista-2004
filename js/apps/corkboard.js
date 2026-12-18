/* NovaOps corkboard: pin evidence, tie clues together with thread and file a report.
   It also reminds a returning player where the investigation stopped. */
import { NS } from '../core/ns.js';
import { Util as U } from '../core/utils.js';
import { I18n } from '../core/i18n.js';
import { State } from '../core/state.js';
import { CTF } from './ctf.js';
import { WM } from '../core/wm.js';

var threadFrom = null;
var CARD_W = 150, CARD_H = 74;

function t(s) { return I18n.t(s); }
function board() {
  var ctf = State.get().ctf;
  if (!ctf.board || typeof ctf.board !== 'object') ctf.board = { pins: {}, links: [] };
  if (!ctf.board.pins || typeof ctf.board.pins !== 'object') ctf.board.pins = {};
  if (!Array.isArray(ctf.board.links)) ctf.board.links = [];
  return ctf.board;
}
function clues() {
  return (State.get().docs || []).filter(function (d) { return d.ctf; });
}
function jobTitle(doc) {
  var job = CTF.jobs.find(function (j) { return j.id === doc.ctf.jobId; });
  return job ? job.title : doc.ctf.jobId;
}
function clean() {
  var b = board(), ids = {};
  clues().forEach(function (d) { ids[d.id] = true; });
  Object.keys(b.pins).forEach(function (id) { if (!ids[id]) delete b.pins[id]; });
  b.links = b.links.filter(function (l) { return Array.isArray(l) && b.pins[l[0]] && b.pins[l[1]] && l[0] !== l[1]; });
  return b;
}
function pin(id) {
  var b = board(), n = Object.keys(b.pins).length;
  b.pins[id] = { x: 16 + (n % 4) * (CARD_W + 18), y: 16 + Math.floor(n / 4) % 4 * (CARD_H + 26) };
  State.saveNow();
  CTF.refresh();
}
function unpin(id) {
  var b = board();
  delete b.pins[id];
  b.links = b.links.filter(function (l) { return l[0] !== id && l[1] !== id; });
  if (threadFrom === id) threadFrom = null;
  State.saveNow();
  CTF.refresh();
}
function thread(id) {
  var b = board();
  if (!threadFrom) { threadFrom = id; CTF.refresh(); return; }
  if (threadFrom !== id) {
    var exists = b.links.some(function (l) { return (l[0] === threadFrom && l[1] === id) || (l[1] === threadFrom && l[0] === id); });
    if (!exists) b.links.push([threadFrom, id]);
    State.saveNow();
  }
  threadFrom = null;
  CTF.refresh();
}
function report() {
  var b = clean(), docs = clues(), byId = {};
  docs.forEach(function (d) { byId[d.id] = d; });
  var pinned = Object.keys(b.pins).map(function (id) { return byId[id]; });
  var text = 'INFORME DEL TABLERO · ' + new Date().toLocaleDateString() + '\n\nPISTAS FIJADAS\n'
    + pinned.map(function (d) { return '- ' + d.title + ' (' + jobTitle(d) + ')'; }).join('\n')
    + '\n\nCONEXIONES\n'
    + (b.links.length ? b.links.map(function (l) { return '- ' + byId[l[0]].title + ' ↔ ' + byId[l[1]].title; }).join('\n') : '- Ninguna todavía');
  var S = State.get();
  if (!S.docs) S.docs = [];
  var doc = { id: 'board-report', title: 'informe-del-tablero.txt', text: text, at: Date.now() };
  var existing = S.docs.find(function (d) { return d.id === doc.id; });
  if (existing) Object.assign(existing, doc); else S.docs.push(doc);
  State.saveNow();
  NS.UI.toast('NovaOps', t('Informe guardado en Mis Archivos.'), 'good', 'ic-doc');
  WM.open('files', function () { WM.rerender('files'); });
}

function resume(host) {
  var S = State.get(), active = S.ctf.active;
  var box = U.el('section', { class: 'cork-resume' });
  box.appendChild(U.el('small', { text: t('DÓNDE LO DEJASTE') }));
  var job = active && CTF.activeDefinition(active);
  if (!job) {
    box.appendChild(U.el('b', { text: t('No hay ningún caso en curso.') }));
    box.appendChild(U.el('p', { text: t('Acepta un contrato y las pistas que descargues aparecerán aquí.') }));
  } else {
    var stage = job.stages[active.stage];
    box.appendChild(U.el('b', { text: job.title + ' · ' + t('etapa') + ' ' + (active.stage + 1) + '/' + job.stages.length }));
    box.appendChild(U.el('p', { text: stage.title.replace(/^\d+ · /, '') + ' — ' + stage.prompt }));
    var recent = clues().filter(function (d) { return d.ctf.jobId === job.id; }).slice(-3).map(function (d) { return d.title; });
    if (recent.length) box.appendChild(U.el('p', { class: 'cork-recent', text: t('Últimas pistas') + ': ' + recent.join(' · ') }));
    var back = U.el('button', { class: 'xp-btn small cork-back', text: t('Volver al caso') });
    back.addEventListener('click', function () { CTF.showContracts(job.id); });
    box.appendChild(back);
  }
  host.appendChild(box);
}

function drag(card, id, area) {
  card.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    var p = board().pins[id], startX = e.clientX, startY = e.clientY, ox = p.x, oy = p.y;
    card.setPointerCapture(e.pointerId);
    function move(ev) {
      p.x = U.clamp(ox + ev.clientX - startX, 0, Math.max(0, area.clientWidth - CARD_W));
      p.y = U.clamp(oy + ev.clientY - startY, 0, Math.max(0, area.clientHeight - CARD_H));
      card.style.left = p.x + 'px'; card.style.top = p.y + 'px';
      lines(area);
    }
    function up() {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', up);
      State.saveNow();
    }
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
  });
}
function lines(area) {
  var b = board(), svg = U.$('.cork-threads', area);
  if (!svg) return;
  svg.innerHTML = b.links.map(function (l) {
    var a = b.pins[l[0]], c = b.pins[l[1]];
    if (!a || !c) return '';
    return '<line x1="' + (a.x + CARD_W / 2) + '" y1="' + (a.y + 8) + '" x2="' + (c.x + CARD_W / 2) + '" y2="' + (c.y + 8) + '"/>';
  }).join('');
}

function render(host) {
  var b = clean(), docs = clues();
  var wrap = U.el('div', { class: 'cork-wrap' });
  resume(wrap);
  var main = U.el('div', { class: 'cork-main' });
  var list = U.el('aside', { class: 'cork-list' });
  list.appendChild(U.el('h3', { text: t('Pistas descargadas') }));
  var loose = docs.filter(function (d) { return !b.pins[d.id]; });
  if (!loose.length) list.appendChild(U.el('p', { text: docs.length ? t('Todas las pistas están en el tablero.') : t('Todavía no has descargado pistas.') }));
  loose.slice().reverse().forEach(function (d) {
    var row = U.el('button', { class: 'cork-loose', title: jobTitle(d) });
    row.appendChild(U.el('b', { text: d.title }));
    row.appendChild(U.el('small', { text: jobTitle(d) }));
    row.addEventListener('click', function () { pin(d.id); });
    list.appendChild(row);
  });
  main.appendChild(list);
  var area = U.el('div', { class: 'cork-area' + (threadFrom ? ' threading' : '') });
  area.innerHTML = '<svg class="cork-threads" aria-hidden="true"></svg>';
  docs.forEach(function (d) {
    var p = b.pins[d.id];
    if (!p) return;
    var card = U.el('div', { class: 'cork-card' + (threadFrom === d.id ? ' from' : ''), 'data-doc': d.id });
    card.style.left = p.x + 'px'; card.style.top = p.y + 'px';
    card.appendChild(U.el('b', { text: d.title }));
    card.appendChild(U.el('small', { text: jobTitle(d) }));
    card.appendChild(U.el('p', { text: String(d.text || '').replace(/\s+/g, ' ').slice(0, 70) }));
    var tools = U.el('span', { class: 'cork-tools' });
    var tie = U.el('button', { class: 'cork-tie', text: threadFrom === d.id ? t('Cancelar') : threadFrom ? t('Unir aquí') : t('Hilo'), title: t('Unir con otra pista') });
    tie.addEventListener('click', function () { if (threadFrom === d.id) { threadFrom = null; CTF.refresh(); } else thread(d.id); });
    var drop = U.el('button', { class: 'cork-unpin', text: '×', title: t('Quitar del tablero') });
    drop.addEventListener('click', function () { unpin(d.id); });
    tools.appendChild(tie); tools.appendChild(drop); card.appendChild(tools);
    drag(card, d.id, area);
    area.appendChild(card);
  });
  if (!Object.keys(b.pins).length) area.appendChild(U.el('p', { class: 'cork-empty', text: t('Fija pistas de la lista y únelas con hilo para ver cómo encajan.') }));
  main.appendChild(area);
  wrap.appendChild(main);
  var foot = U.el('div', { class: 'cork-foot' });
  var pinned = Object.keys(b.pins).length;
  foot.appendChild(U.el('span', { text: pinned + ' ' + t(pinned === 1 ? 'pista fijada' : 'pistas fijadas') + ' · ' + b.links.length + ' ' + t(b.links.length === 1 ? 'hilo' : 'hilos') }));
  var out = U.el('button', { class: 'xp-btn cork-report', text: t('Generar informe') });
  out.disabled = !Object.keys(b.pins).length;
  out.addEventListener('click', report);
  foot.appendChild(out);
  wrap.appendChild(foot);
  host.appendChild(wrap);
  requestAnimationFrame(function () { lines(area); });
}

NS.Corkboard = { render: render, pin: pin, thread: thread, report: report };

export const Corkboard = NS.Corkboard;
