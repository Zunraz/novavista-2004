/* ============================================================
   NovaVista 2004 — Correo NovaMail (misiones y notificaciones)
   ============================================================ */
import { NS } from '../core/ns.js';
import { Util } from '../core/utils.js';
import { State } from '../core/state.js';
import { Catalog } from '../core/catalog.js';
import { Desktop } from './desktop.js';
import { WM, Apps } from '../core/wm.js';


var notifs = [];

function claimableCount() {
  var s = State.get();
  var n = 0;
  Catalog.QUESTS.forEach(function (q) {
    var st = s.quests[q.id] || {};
    if (!st.claimed && questProgress(s, q) >= q.target) n++;
  });
  return n;
}

function refreshBadge() {
  if (Desktop && Desktop.setMailBadge) {
    Desktop.setMailBadge(claimableCount() + (NS.CaseMail ? NS.CaseMail.unread() : 0));
  }
}

function notify(title, body, icon) {
  notifs.unshift({ title: title, body: body, icon: icon || 'ic-mail', at: Date.now() });
  if (notifs.length > 40) notifs.length = 40;
  refreshBadge();
  if (WM.isOpen('email')) WM.rerender('email');
}

function questProgress(s, q) {
  var v = q.check(s);
  return Math.min(v, q.target);
}

function questApp(id) {
  if (/bank|coins|bots/.test(id)) return 'bank';
  if (/500|5k/.test(id)) return 'social';
  if (/data/.test(id)) return 'files';
  if (/malware/.test(id)) return 'av';
  if (/pinball/.test(id)) return 'pinball';
  if (/pool/.test(id)) return 'pool';
  return 'net';
}

function render(body) {
  var S = State.get();
  body.innerHTML = '';
  body.className = 'app-pad mail-root';

  var title = Util.el('div', { class: 'mail-title', text: 'Bandeja de entrada' });
  body.appendChild(title);
  if (NS.CaseMail) NS.CaseMail.render(body);

  var box = Util.el('div', { class: 'panel' });
  box.appendChild(Util.el('div', { class: 'panel-title', text: 'Misiones' }));
  var claimedCount = 0;
  Catalog.QUESTS.forEach(function (q) {
    var st = S.quests[q.id] || {};
    var prog = questProgress(S, q);
    var done = prog >= q.target;
    var claimed = !!st.claimed;
    if (claimed) { claimedCount++; return; }
    var r = Util.el('div', { class: 'mail-row' + (done && !claimed ? ' mail-done' : '') });
    r.appendChild(Util.svgIcon(done ? 'ic-star' : 'ic-mail'));
    var info = Util.el('div', { style: { flex: '1' } });
    info.appendChild(Util.el('div', { class: 'mail-subj', text: q.title + (claimed ? ' ✓' : '') }));
    info.appendChild(Util.el('div', { class: 'cfg-sub', text: q.desc }));
    var bar = Util.el('div', { class: 'xp-progress', style: { height: '10px', marginTop: '4px' } });
    var fill = Util.el('div', {});
    fill.style.width = Math.min(100, prog / q.target * 100) + '%';
    bar.appendChild(fill);
    info.appendChild(bar);
    info.appendChild(Util.el('div', { class: 'cfg-sub', text: Util.fmtInt(prog) + ' / ' + Util.fmtInt(q.target) + ' — Recompensa: ' + q.reward + ' NovaCoins' }));
    r.appendChild(info);
    var pinned = S.objectives && S.objectives.pinned && S.objectives.pinned.kind === 'quest' && S.objectives.pinned.id === q.id;
    if (!done) {
    var pin = Util.el('button', { class: 'xp-btn small pin-btn' + (pinned ? ' on' : ''), text: pinned ? '📌 Anclada' : '📌 Anclar', title: 'Mostrar esta misión en el escritorio' });
    pin.addEventListener('click', function () {
      if (pinned) State.unpinObjective(); else State.pinObjective('quest', q.id);
      if (Desktop.refreshGuide) Desktop.refreshGuide();
      State.saveNow(); WM.rerender('email');
    });
    r.appendChild(pin);
    }
    if (done && !claimed) {
      var btn = Util.el('button', { class: 'xp-btn small primary', text: 'Reclamar' });
      btn.addEventListener('click', function () {
        S.quests[q.id] = { claimed: true, at: Date.now() };
        State.addCoins(q.reward);
        NS.Audio.cash();
        NS.UI.toast('Misión completada', '«' + Util.esc(q.title) + '» — +' + q.reward + ' NovaCoins.', 'good', 'ic-coin');
        refreshBadge();
        WM.rerender('email');
      });
      r.appendChild(btn);
    } else if (claimed) {
      r.appendChild(Util.el('span', { class: 'cfg-sub', text: 'reclamada' }));
    }
    box.appendChild(r);
  });
  if (claimedCount) box.appendChild(Util.el('div', { class: 'cfg-sub mail-claimed', text: 'Misiones reclamadas: ' + claimedCount + ' de ' + Catalog.QUESTS.length }));
  body.appendChild(box);

  var box2 = Util.el('div', { class: 'panel' });
  box2.appendChild(Util.el('div', { class: 'panel-title', text: 'Notificaciones del sistema' }));
  if (!notifs.length) {
    box2.appendChild(Util.el('div', { class: 'cfg-info', text: 'Aún no hay notificaciones. Los resultados de tus asaltos aparecerán aquí.' }));
  } else {
    notifs.forEach(function (n) {
      var r = Util.el('div', { class: 'mail-row' });
      r.appendChild(Util.svgIcon(n.icon));
      var info = Util.el('div', { style: { flex: '1' } });
      info.appendChild(Util.el('div', { class: 'mail-subj', text: n.title + ' — ' + Util.fmtClock(n.at) }));
      info.appendChild(Util.el('div', { class: 'cfg-sub', html: n.body }));
      r.appendChild(info);
      box2.appendChild(r);
    });
  }
  body.appendChild(box2);
}

Apps.register({
  id: 'email', title: 'NovaMail', icon: 'ic-mail',
  desktop: true, w: 540, h: 460, minW: 440, minH: 360,
  render: render
});
NS.Mail = { notify: notify, refreshBadge: refreshBadge, claimableCount: claimableCount };
NS.Mail.questProgress = questProgress;
NS.Mail.questApp = questApp;

export const Mail = NS.Mail;
