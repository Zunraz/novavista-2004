/* ============================================================
   NovaVista 2004 — Barra de tareas, menú inicio y bandeja
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;
  var taskButtons = new Map();

  function init() {
    var btnStart = Util.$('#btn-start');
    var menu = Util.$('#start-menu');
    var langBtn = Util.$('#tray-lang');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        var next = NS.I18n && NS.I18n.get() === 'en' ? 'es' : 'en';
        var s = NS.State.get();
        s.settings.language = next;
        NS.I18n.set(next);
        NS.State.saveNow();
        updateLanguage();
      });
    }
    btnStart.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('hidden');
      NS.Audio.click();
    });
    Util.$('#desktop').addEventListener('mousedown', function () {
      menu.classList.add('hidden');
      NS.Desktop.clearSelection();
    });

    // easter egg: hacer clic en tu nombre 5 veces
    var nameClicks = 0;
    Util.$('#sm-username').addEventListener('click', function (e) {
      e.stopPropagation();
      nameClicks++;
      if (nameClicks === 5) {
        nameClicks = 0;
        NS.UI.toast('NovaVista', '¿Por qué haces clic en tu propio nombre? Bueno... aquí tienes ' + Util.fmtMoney(1) + '.', 'good', 'ic-egg');
        NS.State.addCash(1);
        NS.Audio.popup();
      }
    });

    // botones del menú inicio
    Util.$$('#start-menu [data-action]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.getAttribute('data-action');
        menu.classList.add('hidden');
        if (a === 'shutdown') NS.Boot.doShutdown();
        else if (a === 'restart') NS.Boot.doRestart();
        else if (a === 'logout') { if (NS.Login) NS.Login.logout(); }
      });
    });

    // acceso rápido
    var ql = Util.$('#quicklaunch');
    [['software', 'ic-download', 'Centro de software'], ['net', 'ic-net', 'NovaOps'], ['browser', 'ic-browser', 'NovaNet Explorer'], ['files', 'ic-files', 'Mis Archivos']].forEach(function (a) {
      var b = Util.el('button', { title: a[2], 'data-quick-app': a[0] });
      b.appendChild(Util.svgIcon(a[1]));
      b.addEventListener('click', function () { NS.WM.open(a[0]); });
      ql.appendChild(b);
    });

    // bandeja
    Util.$('#tray-av').addEventListener('click', function () { NS.WM.open('av'); });
    Util.$('#tray-wifi').addEventListener('click', function () {
      NS.UI.toast('RED-NOVA', 'Conectado a RED-NOVA — 54 Mbps. Señal: buena.', '', 'ic-wifi');
    });
    Util.$('#tray-vol').addEventListener('click', function () {
      var s = NS.State.get();
      NS.Audio.setEnabled(!s.settings.sound);
      s.settings.sound = !s.settings.sound;
      NS.UI.toast('Volumen', s.settings.sound ? 'Sonido activado.' : 'Sonido desactivado.', '', 'ic-volume');
    });
  }

  function refresh() {
    var wrap = Util.$('#taskbar-apps');
    taskButtons.forEach(function (button, id) {
      if (!NS.WM.isOpen(id)) {
        button.remove();
        taskButtons.delete(id);
      }
    });
    NS.WM.openList().forEach(function (o) {
      var btn = taskButtons.get(o.id);
      if (!btn) {
        btn = Util.el('button', { class: 'tb-btn', title: o.def.title, 'data-task': o.id });
        btn.appendChild(Util.svgIcon(o.def.icon));
        btn.appendChild(Util.el('span', { class: 'tb-title', text: o.def.title }));
        btn.addEventListener('click', function () {
          if (btn.classList.contains('active')) NS.WM.minimize(o.id);
          else NS.WM.focus(o.id);
        });
        wrap.appendChild(btn);
        taskButtons.set(o.id, btn);
      }
      var active = !o.win.minimized && o.win.dom.classList.contains('focused');
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function buildStartMenu() {
    var col = Util.$('#sm-programs');
    col.innerHTML = '';
    Util.$$('[data-quick-app]').forEach(function (button) {
      button.hidden = !NS.State.hasApp(button.dataset.quickApp);
    });
    var center = NS.Apps.get('software');
    [center].concat(NS.Apps.list().filter(function (def) {
      return def !== center && NS.State.hasApp(def.id);
    })).forEach(function (def) {
      var b = Util.el('button', { class: 'sm-item' });
      b.appendChild(Util.svgIcon(def.icon));
      b.appendChild(document.createTextNode(NS.I18n.t(def.title)));
      b.addEventListener('click', function () {
        Util.$('#start-menu').classList.add('hidden');
        NS.WM.open(def.id);
        NS.Audio.click();
      });
      col.appendChild(b);
    });
    var user = Util.$('#sm-username');
    if (user) user.textContent = NS.State.get().profile.name;
    var uic = Util.$('.sm-user-icon');
    var AVS = NS.Catalog.AVATARS;
    if (uic) {
      uic.innerHTML = '';
      uic.appendChild(Util.svgIcon(AVS[(NS.State.get().profile.avatar || 0) % AVS.length], 'icon icon-48'));
    }
    var lvlEl = Util.$('#sm-level');
    if (lvlEl) {
      var s = NS.State.get();
      var xpNeed = NS.State.xpForLevel(s.currencies.level + 1);
      var pct = Math.min(100, s.currencies.xp / xpNeed * 100);
      lvlEl.innerHTML = 'Nivel ' + s.currencies.level +
        '<br><span style="display:inline-block;width:70px;height:6px;border:1px solid #fff;border-radius:3px;overflow:hidden;vertical-align:middle"><span style="display:block;height:100%;width:' + Math.floor(pct) + '%;background:#7ed957"></span></span>';
    }
  }

  function tickClock() {
    var el = Util.$('#tray-clock');
    if (!el) return;
    var d = new Date();
    var clock = Util.pad2(d.getHours()) + ':' + Util.pad2(d.getMinutes()) + '<br>' + Util.pad2(d.getDate()) + '/' + Util.pad2(d.getMonth() + 1) + '/' + d.getFullYear();
    if (el.innerHTML !== clock) el.innerHTML = clock;
  }

  function updateMoney() {
    var el = Util.$('#tray-money');
    if (!el) return;
    var s = NS.State.get();
    var amount = Util.fmtMoney(s.currencies.cash);
    var tray = amount + '<br>' + s.currencies.novaCoins.toFixed(2).replace('.', ',') + ' NC';
    if (el.innerHTML !== tray) el.innerHTML = tray;
    var widget = Util.$('#desktop-cash');
    var widgetAmount = Util.fmtMoney(s.currencies.cash, s.currencies.cash < 1000000);
    if (widget.textContent !== widgetAmount) widget.textContent = widgetAmount;
  }

  function refreshTray() {
    var s = NS.State.get();
    var av = Util.$('#tray-av');
    var suspect = NS.Sec.isQuarantined();
    av.classList.toggle('suspect', suspect);
    var icon = suspect ? 'ic-shield-bad' : 'ic-shield';
    if (!av.querySelector('[data-icon="' + icon + '"]')) av.replaceChildren(Util.svgIcon(icon));
    av.title = NS.I18n.t(suspect ? '¡Integridad comprometida! Abre NovaShield para restaurar.' : 'NovaShield — Protección nivel ' + (s.av.level + s.av.firewall));
  }
  function updateLanguage() {
    var b = Util.$('#tray-lang');
    if (!b) return;
    var current = NS.I18n ? NS.I18n.get() : 'es';
    b.textContent = current.toUpperCase();
    b.title = current === 'en' ? 'Switch to Spanish' : 'Cambiar a inglés';
  }

  NS.Taskbar = { init: init, refresh: refresh, buildStartMenu: buildStartMenu, tickClock: tickClock, refreshTray: refreshTray, updateMoney: updateMoney, updateLanguage: updateLanguage };
})();
