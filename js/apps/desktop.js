/* ============================================================
   NovaVista 2004 — Escritorio: iconos, selección, fondo
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;

  var selected = null;
  var mailBadgeEl = null;

  function defaultPosition(idx) {
    var rows = Math.max(1, Math.floor((window.innerHeight - 60) / 86));
    return { x: 12 + Math.floor(idx / rows) * 96, y: 12 + (idx % rows) * 86 };
  }

  function paintWallpaper(element, id) {
    var s = NS.State.get();
    var era = NS.Catalog.ERAS[s.meta.era] || NS.Catalog.ERAS[0];
    if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) id = 'auto';
    var wp = id === 'auto' ? era.wallpaper : id;
    var wall = NS.Assets && NS.Assets.walls[wp];
    if (element.dataset.wallpaperStyle) element.classList.remove(element.dataset.wallpaperStyle);
    element.dataset.wallpaperStyle = 'wp-' + wp;
    element.classList.add('wallpaper-surface', element.dataset.wallpaperStyle);
    element.style.backgroundImage = wall ? 'url("' + wall.src + '")' : '';
  }

  function applyWallpaper() {
    paintWallpaper(Util.$('#desktop'), NS.State.get().settings.wallpaper || 'auto');
  }

  function applyTheme() {
    var s = NS.State.get();
    var era = (NS.Catalog.ERAS[s.meta.era || 0] || NS.Catalog.ERAS[0]).id;
    document.body.className = 'theme-' + (s.settings.theme || 'luna') + ' era-' + era;
    Util.applyDataIcons(document);
    NS.Art.refresh();
  }

  function buildIcons() {
    var layer = Util.$('#desktop-icons');
    layer.innerHTML = '';
    mailBadgeEl = null;
    var S = NS.State.get();
    if (!S.desktopIcons) S.desktopIcons = {};
    var apps = NS.Apps.desktop();
    apps.forEach(function (def, idx) {
      var ic = Util.el('div', { class: 'desktop-icon', title: def.title, role: 'button', tabindex: '0' });
      ic.appendChild(Util.svgIcon(def.icon, 'icon icon-32'));
      ic.appendChild(Util.el('div', { class: 'di-name', text: def.title }));
      ic.addEventListener('mousedown', function (e) {
        e.stopPropagation();
        select(ic);
        startDrag(e, ic, def.id);
      });
      function open() {
        NS.WM.open(def.id);
        NS.Audio.click();
      }
      ic.addEventListener('dblclick', open);
      ic.addEventListener('click', function (e) { if (e.pointerType === 'touch') open(); });
      ic.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
      if (def.id === 'email') {
        mailBadgeEl = Util.el('span', { class: 'di-badge hidden', text: '0' });
        ic.appendChild(mailBadgeEl);
      }
      // posición guardada (los iconos se recolocan libremente)
      var saved = S.desktopIcons[def.id];
      if (saved && typeof saved.x === 'number') {
        ic.style.left = saved.x + 'px';
        ic.style.top = saved.y + 'px';
      } else {
        var pos = defaultPosition(idx);
        ic.style.left = pos.x + 'px';
        ic.style.top = pos.y + 'px';
      }
      layer.appendChild(ic);
    });
    // icono de papelera
    var trash = Util.el('div', { class: 'desktop-icon', title: 'Papelera de reciclaje' });
    trash.appendChild(Util.svgIcon('ic-trash', 'icon icon-32'));
    trash.appendChild(Util.el('div', { class: 'di-name', text: 'Papelera' }));
    var tSaved = S.desktopIcons['_trash'];
    if (tSaved && typeof tSaved.x === 'number') {
      trash.style.left = tSaved.x + 'px';
      trash.style.top = tSaved.y + 'px';
    } else {
      // posición por defecto: tras el último icono de la cuadrícula
      var trashPos = defaultPosition(apps.length);
      trash.style.left = trashPos.x + 'px';
      trash.style.top = trashPos.y + 'px';
    }
    trash.addEventListener('mousedown', function (e) {
      e.stopPropagation();
      select(trash);
      startDrag(e, trash, '_trash');
    });
    trash.addEventListener('dblclick', function () {
      NS.UI.alert('Papelera de reciclaje', 'La papelera está vacía.', 'ic-trash');
    });
    if (apps.length) layer.appendChild(trash);

    var guide = Util.el('div', { class: 'mission-guide', id: 'mission-guide', role: 'button', tabindex: '0' });
    guide.addEventListener('click', function (e) {
      if (e.target.closest('.mission-unpin')) { NS.State.unpinObjective(); refreshGuide(); NS.State.saveNow(); e.stopPropagation(); return; }
      var target = guide.dataset.target || 'net';
      if (target === 'net' && guide.dataset.job) NS.Tutorial.openContracts(guide.dataset.job);
      else {
        NS.WM.open(target, function (win) {
          var tab = guide.dataset.tab && Util.$(guide.dataset.tab, win.dom);
          if (tab && (target === 'settings' || !tab.classList.contains('on'))) tab.click();
        });
      }
      NS.Audio.click();
    });
    guide.addEventListener('keydown', function (e) {
      if (e.target === guide && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); guide.click(); }
    });
    layer.appendChild(guide);
    refreshGuide();
  }

  function guideStep(S) {
    var pinned = S.objectives && S.objectives.pinned;
    if (pinned) {
      if (pinned.kind === 'quest') {
        var q = NS.Catalog.QUESTS.filter(function (x) { return x.id === pinned.id; })[0];
        if (q) {
          var qv = Math.min(q.target, Number(q.check(S)) || 0);
          var qapp = /bank|coins|bots/.test(q.id) ? 'bank' : /500|5k/.test(q.id) ? 'social' : /data/.test(q.id) ? 'files' : /malware/.test(q.id) ? 'av' : /pinball/.test(q.id) ? 'pinball' : /pool/.test(q.id) ? 'pool' : 'net';
          return { n: '📌 MISIÓN ANCLADA', title: q.title, body: q.desc, target: qapp, pinned: true, progress: qv, total: q.target };
        }
      } else if (pinned.kind === 'lore') {
        var l = NS.Catalog.LORE.filter(function (x) { return x.id === pinned.id; })[0];
        var lm = NS.Catalog.LORE_OBJECTIVES[pinned.id];
        if (l && lm) return { n: '📌 HISTORIA ANCLADA', title: 'Capítulo ' + l.chapter + ': ' + l.title, body: lm.instruction, target: lm.app, pinned: true, progress: Math.min(lm.target, Number(lm.progress(S)) || 0), total: lm.target };
      }
    }
    if (S.run) return { n: 'ASALTO ACTIVO', title: 'Continúa tu asalto', body: 'Elige un nodo alcanzable y contrarresta la maniobra anunciada por el ICE. Puedes cobrar antes de llegar a 100 de rastro.', en: ['ACTIVE RAID','Resume your raid','Choose a reachable node and counter the announced ICE move. Cash out before trace hits 100.'], target: 'net', tab: '[data-tab="mapa"]' };
    if (NS.CTF) {
      var mainJobs = NS.CTF.jobs.filter(function (j) { return j.type === 'main'; }).sort(function (a, b) { return a.order - b.order; });
      var nextJob = mainJobs.filter(function (j) { return !NS.CTF.isCompleted(j); })[0];
      var progress = NS.CTF.mainProgress();
      var active = S.ctf.active;
      var activeJob = NS.CTF.activeDefinition(active);
      var stage = activeJob && activeJob.stages[active.stage];
      if (stage) return {
        n: 'CASO EN CURSO · ' + (active.stage + 1) + '/' + activeJob.stages.length,
        title: activeJob.title, body: stage.title, target: 'net', job: activeJob.id,
        en: ['ACTIVE CASE · ' + (active.stage + 1) + '/' + activeJob.stages.length, activeJob.title, NS.I18n.t(stage.title)]
      };
      if (nextJob) {
        if ((S.meta.era || 0) < nextJob.era) {
          var requiredEra = NS.Catalog.ERAS[nextJob.era];
          var compatibility = NS.State.eraUpgradeStatus();
          var part = compatibility.part;
          var body = part ? 'Monta ' + part.name + ' para poder instalar la nueva época.' : 'NovaOps financia la instalación por haber cerrado el capítulo anterior.';
          var english = part ? 'Install ' + part.name + ' before updating your desktop.' : 'NovaOps funds this upgrade after you close the previous chapter.';
          return { n: 'ACTUALIZACIÓN DEL SISTEMA', title: 'Instala ' + requiredEra.name, body: body, en: ['SYSTEM UPDATE', 'Install ' + requiredEra.name, english], target: 'settings', tab: '[data-settings-tab="sistema"]', progress: progress, total: mainJobs.length };
        }
        return { n: 'SIGUIENTE ENCARGO · ' + (progress + 1) + '/' + mainJobs.length, title: nextJob.title, body: nextJob.brief, en: ['NEXT CASE · ' + (progress + 1) + '/' + mainJobs.length, nextJob.title, 'Open the case brief in NovaOps.'], target: 'net', job: nextJob.id, progress: progress, total: mainJobs.length };
      }
      var dailyDone = NS.CTF.isCompleted('end-daily');
      return { n: 'ARCHIVO ∞', title: dailyDone ? 'Eco de hoy resuelto' : 'Hay un eco disponible', body: dailyDone ? 'Los secundarios pendientes siguen en el banco de trabajos.' : 'El contrato de hoy está disponible en NovaOps.', en: ['INFINITE ARCHIVE',dailyDone ? 'Today’s echo is solved' : 'An echo is available',dailyDone ? 'Unfinished side jobs are still on the board.' : 'Today’s contract is available in NovaOps.'], target: 'net', job: 'end-daily', progress: mainJobs.length, total: mainJobs.length };
    }
    return { n: 'OBJETIVO 1', title: 'Abre NovaOps', body: 'Acepta un contrato y sigue su objetivo paso a paso.', en: ['OBJECTIVE 1','Open NovaOps','Accept a contract and follow its objective step by step.'], target: 'net' };
  }

  function refreshGuide() {
    var el = Util.$('#mission-guide');
    if (!el) return;
    var g = guideStep(NS.State.get());
    if (NS.I18n && NS.I18n.get() === 'en' && g.en) { g.n = g.en[0]; g.title = g.en[1]; g.body = g.en[2]; }
    el.dataset.target = g.target;
    el.dataset.tab = g.tab || '';
    el.dataset.job = g.job || '';
    var progress = g.total ? '<div class="mission-progress"><u style="width:' + Math.round(g.progress / g.total * 100) + '%"></u><strong>' + Util.fmtInt(g.progress) + ' / ' + Util.fmtInt(g.total) + '</strong></div>' : '';
    var html = (g.pinned ? '<em class="mission-unpin" title="Desanclar">×</em>' : '') + '<span>' + Util.esc(g.n) + '</span><b>' + Util.esc(g.title) + '</b><small>' + Util.esc(g.body) + '</small>' + progress + '<i>' + NS.I18n.t('Abrir') + ' →</i>';
    if (el.guideMarkup !== html) {
      el.guideMarkup = html;
      el.innerHTML = html;
    }
  }

  /* ---------- arrastrar iconos libremente ---------- */
  var dragState = null;
  function startDrag(e, iconEl, appId) {
    if (e.button !== 0) return;
    var startX = e.clientX, startY = e.clientY;
    var origLeft = iconEl.offsetLeft, origTop = iconEl.offsetTop;
    dragState = { iconEl: iconEl, appId: appId, startX: startX, startY: startY, origLeft: origLeft, origTop: origTop, moved: false };
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
  }
  function onDragMove(e) {
    if (!dragState) return;
    var dx = e.clientX - dragState.startX;
    var dy = e.clientY - dragState.startY;
    if (!dragState.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    dragState.moved = true;
    var desk = Util.$('#desktop');
    var dw = desk.clientWidth, dh = desk.clientHeight;
    var x = Util.clamp(dragState.origLeft + dx, 0, Math.max(0, dw - 90));
    var y = Util.clamp(dragState.origTop + dy, 0, Math.max(0, dh - 80));
    dragState.iconEl.style.left = x + 'px';
    dragState.iconEl.style.top = y + 'px';
  }
  function onDragEnd() {
    if (!dragState) return;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
    if (dragState.moved) {
      var S = NS.State.get();
      S.desktopIcons[dragState.appId] = { x: dragState.iconEl.offsetLeft, y: dragState.iconEl.offsetTop };
      NS.State.saveNow();
    }
    dragState = null;
  }
  function arrangeIcons() {
    var S = NS.State.get();
    S.desktopIcons = {};
    var icons = Util.$$('.desktop-icon');
    icons.forEach(function (ic, idx) {
      var pos = defaultPosition(idx);
      ic.style.left = pos.x + 'px';
      ic.style.top = pos.y + 'px';
    });
    NS.State.saveNow();
  }

  function select(iconEl) {
    if (selected) selected.classList.remove('sel');
    selected = iconEl;
    if (selected) selected.classList.add('sel');
  }

  function clearSelection() {
    if (selected) { selected.classList.remove('sel'); selected = null; }
  }

  function onDesktopContext(e) {
    e.preventDefault();
    e.stopPropagation();
    NS.UI.ctxMenu(e.clientX, e.clientY, [
      { label: 'Actualizar', icon: 'ic-gear', action: function () {
        Util.$('#desktop-icons').innerHTML = '';
        buildIcons();
        if (NS.Mail && NS.Mail.refreshBadge) NS.Mail.refreshBadge();
        NS.UI.toast('Escritorio', 'Escritorio actualizado.', '', 'ic-info');
      } },
      { label: 'Organizar iconos', icon: 'ic-files', action: function () {
        arrangeIcons();
        NS.UI.toast('Escritorio', 'Iconos ordenados en cuadrícula.', '', 'ic-files');
      } },
      { label: 'Propiedades', icon: 'ic-settings', action: function () { NS.WM.open('settings'); } },
      { sep: true },
      { label: 'Abrir terminal', icon: 'ic-terminal', action: function () { NS.WM.open('terminal'); } },
      { label: 'Abrir navegador', icon: 'ic-browser', action: function () { NS.WM.open('browser'); } }
    ]);
  }

  function refresh() {
    applyWallpaper();
    applyTheme();
  }

  /* Badge de correo sin leer en el icono del escritorio */
  function setMailBadge(n) {
    n = Math.max(0, Math.floor(n));
    if (!mailBadgeEl) return;
    if (n <= 0) {
      mailBadgeEl.classList.add('hidden');
      mailBadgeEl.textContent = '0';
    } else {
      mailBadgeEl.classList.remove('hidden');
      mailBadgeEl.textContent = n > 99 ? '99+' : String(n);
    }
  }

  NS.Desktop = {
    buildIcons: buildIcons, select: select, clearSelection: clearSelection, paintWallpaper: paintWallpaper,
    refresh: refresh, refreshGuide: refreshGuide, guideStep: guideStep, onContext: onDesktopContext, setMailBadge: setMailBadge,
    arrangeIcons: arrangeIcons
  };
})();
