/* ============================================================
   NovaVista 2004 — Gestor de ventanas
   Abrir/cerrar/minimizar/maximizar, arrastre, foco y z-order.
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;

  var defs = {};
  var wins = {};          // id -> {def, dom, body, statusbar, minimized, maximized, rect}
  var zCounter = 100;
  var cascade = 0;
  var drag = null;
  var resizing = null;

  /* Registro central de aplicaciones (metadatos para escritorio y menú inicio) */
  var appDefs = {};
  var Apps = {
    register: function (def) {
      appDefs[def.id] = def;
      NS.WM.register(def);
    },
    list: function () { return Object.keys(appDefs).map(function (k) { return appDefs[k]; }); },
    get: function (id) { return appDefs[id]; },
    desktop: function () { return Apps.list().filter(function (def) {
      return def.desktop && NS.State.get().licenses[def.id] === true;
    }); }
  };
  NS.Apps = Apps;

  function layer() { return Util.$('#windows-layer'); }

  function register(def) {
    def.single = def.single !== false;
    defs[def.id] = def;
  }

  function isOpen(id) { return !!wins[id]; }

  function open(id, ready) {
    var def = defs[id];
    if (!def) return null;
    if (!NS.State.hasApp(id)) {
      NS.Software.prompt(def, ready);
      return null;
    }
    if (def.single && wins[id]) {
      focus(id);
      if (ready) ready(wins[id]);
      return wins[id];
    }

    var win = { def: def, minimized: false, maximized: false, rect: null };
    var dom = Util.el('div', { class: 'window', id: 'win-' + def.id });
    var tb = Util.el('div', { class: 'win-titlebar' });
    var title = Util.el('div', { class: 'wt-title' });
    var ico = Util.svgIcon(def.icon);
    title.appendChild(ico);
    title.appendChild(Util.el('span', { text: def.title }));
    var btns = Util.el('div', { class: 'win-btns' });
    var bMin = Util.el('button', { class: 'wc-min', title: 'Minimizar' }, [Util.svgIcon('ic-minimize')]);
    var bMax = Util.el('button', { class: 'wc-max', title: 'Maximizar' }, [
      Util.svgIcon('ic-maximize', 'icon wc-expand-glyph'), Util.svgIcon('ic-restore', 'icon wc-restore-glyph')
    ]);
    var bCls = Util.el('button', { class: 'wc-close', title: 'Cerrar' }, [Util.svgIcon('ic-close')]);
    bMin.addEventListener('click', function (e) { e.stopPropagation(); minimize(id); });
    bMax.addEventListener('click', function (e) { e.stopPropagation(); toggleMaximize(id); });
    bCls.addEventListener('click', function (e) { e.stopPropagation(); close(id); });
    btns.appendChild(bMin); btns.appendChild(bMax); btns.appendChild(bCls);
    tb.appendChild(title); tb.appendChild(btns);
    var body = Util.el('div', { class: 'win-body' });
    dom.appendChild(tb); dom.appendChild(body);

    // Tirador inferior derecho: todas las ventanas respetan su tamaño mínimo.
    var resizeHandle = Util.el('div', { class: 'win-resize', title: 'Redimensionar' });
    resizeHandle.addEventListener('mousedown', function (e) {
      if (win.maximized) return;
      focus(id);
      resizing = {
        id: id, dom: dom, x: e.clientX, y: e.clientY,
        w: dom.offsetWidth, h: dom.offsetHeight,
        minW: def.minW || 280, minH: def.minH || 160
      };
      document.addEventListener('mousemove', onResizeMove);
      document.addEventListener('mouseup', onResizeEnd);
      e.preventDefault(); e.stopPropagation();
    });
    dom.appendChild(resizeHandle);

    // Barra de estado opcional
    if (def.status) {
      var sb = Util.el('div', { class: 'win-statusbar' });
      sb.innerHTML = '<span class="ws-status"></span><span style="flex:1"></span>';
      dom.appendChild(sb);
      win.statusbar = Util.$('.ws-status', sb);
    }

    layer().appendChild(dom);

    var availableWidth = layer().clientWidth || window.innerWidth;
    var availableHeight = layer().clientHeight || window.innerHeight - 48;
    var w = Math.min(def.w || 480, Math.max(1, availableWidth - 16));
    var h = Math.min(def.h || 360, Math.max(1, availableHeight - 16));
    var x = def.x !== undefined ? def.x : 40 + (cascade % 8) * 26;
    var y = def.y !== undefined ? def.y : 20 + (cascade % 8) * 22;
    cascade++;
    dom.style.width = w + 'px';
    dom.style.height = h + 'px';
    dom.style.left = Util.clamp(x, 0, Math.max(0, availableWidth - w)) + 'px';
    dom.style.top = Util.clamp(y, 0, Math.max(0, availableHeight - h)) + 'px';

    wins[id] = win; win.dom = dom; win.body = body;
    dom.dataset.app = def.id;

    // arrastre
    tb.addEventListener('mousedown', function (e) { onDragStart(e, id, dom); });
    tb.addEventListener('dblclick', function (e) {
      if (!e.target.closest('.win-btns')) toggleMaximize(id);
    });
    dom.addEventListener('mousedown', function () {
      if (!dom.classList.contains('focused')) focus(id);
    });

    if (def.onOpen) def.onOpen(win);
    if (def.render) def.render(body, win);
    focus(id);
    if (ready) ready(win);
    return win;
  }

  function onDragStart(e, id, dom) {
    if (e.button !== 0 || e.target.closest('.win-btns')) return;
    if (wins[id].maximized) return;
    focus(id);
    drag = {
      id: id, dom: dom,
      dx: e.clientX - dom.offsetLeft, dy: e.clientY - dom.offsetTop,
      moved: false
    };
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    e.preventDefault();
  }
  function onDragMove(e) {
    if (!drag) return;
    drag.moved = true;
    var x = Util.clamp(e.clientX - drag.dx, -200, window.innerWidth - 40);
    var y = Util.clamp(e.clientY - drag.dy, 0, window.innerHeight - 60);
    drag.dom.style.left = x + 'px';
    drag.dom.style.top = y + 'px';
  }
  function onDragEnd() {
    drag = null;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
  }
  function onResizeMove(e) {
    if (!resizing) return;
    var maxW = Math.max(resizing.minW, window.innerWidth - resizing.dom.offsetLeft);
    var maxH = Math.max(resizing.minH, window.innerHeight - resizing.dom.offsetTop - 30);
    resizing.dom.style.width = Util.clamp(resizing.w + e.clientX - resizing.x, resizing.minW, maxW) + 'px';
    resizing.dom.style.height = Util.clamp(resizing.h + e.clientY - resizing.y, resizing.minH, maxH) + 'px';
  }
  function onResizeEnd() {
    resizing = null;
    document.removeEventListener('mousemove', onResizeMove);
    document.removeEventListener('mouseup', onResizeEnd);
  }

  function focus(id) {
    var win = wins[id];
    if (!win) return;
    var restored = win.minimized;
    zCounter++;
    win.dom.style.zIndex = zCounter;
    Object.keys(wins).forEach(function (k) {
      wins[k].dom.classList.toggle('focused', k === id);
    });
    if (restored) {
      win.minimized = false;
      win.dom.style.display = '';
      if (win.dom.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        win.dom.animate([{ opacity: 0.55, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 140, easing: 'ease-out' });
      }
    }
    refreshTaskbar();
  }

  function focusBehind() {
    var top = openList().filter(function (item) { return !item.win.minimized; }).sort(function (a, b) {
      return Number(b.win.dom.style.zIndex) - Number(a.win.dom.style.zIndex);
    })[0];
    if (top) focus(top.id);
    else refreshTaskbar();
  }

  function minimize(id) {
    var win = wins[id];
    if (!win) return;
    var wasFocused = win.dom.classList.contains('focused');
    win.minimized = true;
    win.dom.classList.remove('focused');
    win.dom.style.display = 'none';
    if (wasFocused) focusBehind();
    else refreshTaskbar();
  }

  function toggleMaximize(id) {
    var win = wins[id];
    if (!win) return;
    if (!win.maximized) {
      win.rect = { w: win.dom.style.width, h: win.dom.style.height, l: win.dom.style.left, t: win.dom.style.top };
      win.dom.classList.add('maximized');
      win.dom.style.width = '100%';
      win.dom.style.height = 'calc(100% - 0px)';
      win.dom.style.left = '0';
      win.dom.style.top = '0';
      win.maximized = true;
    } else {
      win.dom.classList.remove('maximized');
      win.dom.style.width = win.rect.w; win.dom.style.height = win.rect.h;
      win.dom.style.left = win.rect.l; win.dom.style.top = win.rect.t;
      win.maximized = false;
    }
  }

  function close(id) {
    var win = wins[id];
    if (!win) return;
    if (win.def.onClose) { try { win.def.onClose(win); } catch (e) {} }
    if (win.dom.parentNode) win.dom.parentNode.removeChild(win.dom);
    delete wins[id];
    if (win.dom.classList.contains('focused')) focusBehind();
    else refreshTaskbar();
  }

  function rerender(id) {
    var win = wins[id];
    if (!win) return;
    win.body.innerHTML = '';
    if (win.def.render) win.def.render(win.body, win);
  }

  function refreshTaskbar() {
    if (NS.Taskbar) NS.Taskbar.refresh();
    if (NS.Tutorial) NS.Tutorial.refresh();
  }

  /* Actualización periódica de apps abiertas (tick de UI) */
  function tickAll() {
    Object.keys(wins).forEach(function (id) {
      var win = wins[id];
      if (!win || win.minimized) return;
      var def = win.def;
      if (def.tick) { try { def.tick(win); } catch (e) {} }
      if (def.status && win.statusbar) {
        var txt = def.status(NS.State.get());
        if (win.statusbarValue !== txt) {
          win.statusbarValue = txt;
          win.statusbar.textContent = txt === undefined ? '' : txt;
        }
      }
    });
  }

  function openDefs() { return defs; }
  function openList() {
    return Object.keys(wins).map(function (id) {
      return { id: id, win: wins[id], def: defs[id] };
    });
  }

  NS.WM = {
    register: register, open: open, close: close, focus: focus,
    minimize: minimize, toggleMaximize: toggleMaximize, rerender: rerender,
    isOpen: isOpen, openDefs: openDefs, openList: openList,
    tickAll: tickAll, layer: layer
  };
})();
