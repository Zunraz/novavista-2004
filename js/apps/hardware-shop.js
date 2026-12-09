/* Component ordering, installation and the transition between desktop eras. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var address = 'nova://montapc';
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }

  function shopLink(host) {
    var button = U.el('button', { class: 'xp-btn hardware-shop-link', text: tr('Abrir MontaPC en NovaNet', 'Open MontaPC in NovaNet') });
    button.addEventListener('click', function () {
      NS.WM.open('browser');
      NS.Browser.navigate(address);
    });
    host.appendChild(button);
  }

  function effect(part) {
    if (part.id === NS.AeroCard.partId) return tr('Desbloquea Marea de fósforo en Apariencia', 'Unlocks Phosphor Tide in Appearance');
    if (part.energy) return '+' + part.energy + tr(' de energía máxima y +', ' max energy and +') + part.recovery.toFixed(3) + tr(' de energía/s', ' energy/s');
    if (part.disk) return '+' + U.fmtInt(part.disk) + tr(' MB de almacenamiento', ' MB of storage');
    return tr('NovaNet carga 160 ms más rápido por página', 'NovaNet loads 160 ms faster per page');
  }

  function page(url) {
    if (url !== address) return null;
    var state = NS.State.get(), era = NS.Catalog.ERAS[state.meta.era];
    return '<article class="web-page world-page hardware-store era-store-' + era.id + '">'
      + '<header><h2>MontaPC</h2><p>' + tr('Componentes para tu NovaVista · Entrega al taller del sistema', 'Parts for NovaVista · Delivery to your system workbench') + '</p></header>'
      + '<p class="hardware-wallet">' + tr('Efectivo disponible', 'Available cash') + ' · ' + U.fmtMoney(state.currencies.cash) + '</p>'
      + '<div class="hardware-products">' + NS.Catalog.HARDWARE.map(function (part) {
        var status = state.hardware[part.id], locked = part.era > state.meta.era + 1;
        var label = status === 'installed' ? tr('Montado', 'Installed')
          : status === 'delivered' ? tr('En el taller', 'At the workbench')
          : locked ? tr('Aún no disponible', 'Not available yet')
          : tr('Pedir por ', 'Order for ') + U.fmtMoney(part.price);
        var gpu = part.id === NS.AeroCard.partId;
        var artwork = gpu ? NS.AeroCard.photo().outerHTML : U.svgHtml(part.disk ? 'ic-files' : part.speed ? 'ic-net' : 'ic-taskmgr', 'icon icon-32');
        return '<article class="hardware-product' + (gpu ? ' aero-product' : '') + '"><div>' + artwork
          + '<h3>' + U.esc(part.name) + '</h3></div><p>' + U.esc(effect(part)) + '</p>'
          + '<button class="xp-btn hardware-order" data-part="' + part.id + '"'
          + (status || locked || state.currencies.cash < part.price ? ' disabled' : '') + '>' + U.esc(label) + '</button></article>';
      }).join('') + '</div><p>' + tr('Una vez entregado, monta el componente en Panel de control → Sistema.', 'Once delivered, install the part in Control Panel → System.') + '</p>'
      + '<button class="xp-btn hardware-open-system">' + tr('Ir al taller', 'Go to the workbench') + '</button></article>';
  }

  function openSystem(installedPart) {
    var win = NS.WM.open('settings');
    U.$('[data-settings-tab="sistema"]', win.dom).click();
    if (installedPart === NS.AeroCard.partId) {
      var installed = U.$('.aero-hardware', win.dom);
      if (installed) {
        installed.classList.add('aero-just-installed');
        U.$('.aero-saver-link', installed).focus();
      }
    }
  }

  function wire(host, url) {
    if (url !== address) return;
    U.$$('.hardware-order', host).forEach(function (button) {
      button.addEventListener('click', function () {
        button.disabled = true;
        if (NS.State.orderHardware(button.dataset.part)) {
          NS.State.saveNow();
          NS.Audio.cash();
          NS.UI.toast('MontaPC', tr('Pedido entregado. Abre el taller del sistema para montar la pieza.', 'Order delivered. Open the system workbench to install the part.'), 'good', 'ic-tools');
        }
        NS.Browser.navigate(address, false);
      });
    });
    var card = U.$('.aero-product', host);
    if (card) card.appendChild(NS.AeroCard.previewButton());
    U.$('.hardware-open-system', host).addEventListener('click', openSystem);
  }

  function renderWorkbench(host, refresh) {
    var state = NS.State.get();
    var panel = U.el('section', { class: 'cfg-section hardware-workbench' });
    panel.appendChild(U.el('h3', { class: 'cfg-title', text: tr('Taller del sistema', 'System workbench') }));
    panel.appendChild(U.el('p', { text: tr('Energía máxima ', 'Max energy ') + NS.State.maxEnergy()
      + ' · ' + U.fmtInt(state.data.maxMB) + ' MB · NovaNet ' + NS.State.browserDelay() + ' ms' }));
    NS.Catalog.HARDWARE.forEach(function (part) {
      var status = state.hardware[part.id];
      if (!status) return;
      var line = U.el('div', { class: 'hardware-inventory' });
      var gpu = part.id === NS.AeroCard.partId;
      var name = U.el('span', { text: part.name + ' · ' + (status === 'installed' ? tr('Montado', 'Installed') : tr('Entregado', 'Delivered')) });
      line.appendChild(name);
      if (gpu) {
        line.classList.add('aero-hardware');
        line.prepend(NS.AeroCard.photo());
        var actions = U.el('div', { class: 'aero-workbench-actions' }, [NS.AeroCard.previewButton()]);
        if (status === 'installed') actions.appendChild(U.el('button', {
          class: 'xp-btn aero-saver-link', text: tr('Abrir Apariencia', 'Open Appearance'),
          onclick: function () {
            var window = host.closest('.window');
            U.$('[data-settings-tab="apariencia"]', window).click();
            U.$('.aero-saver-preview', window).focus();
          }
        }));
        line.appendChild(actions);
      }
      if (status === 'delivered') {
        var install = U.el('button', { class: 'xp-btn hardware-install', 'data-part': part.id, text: tr('Montar', 'Install') });
        install.addEventListener('click', function () {
          if (!NS.State.installHardware(part.id)) return;
          NS.State.saveNow();
          NS.Audio.ok();
          NS.UI.toast(part.name, effect(part), 'good', 'ic-taskmgr');
          refresh(part.id);
        });
        line.appendChild(install);
      }
      panel.appendChild(line);
    });
    shopLink(panel);
    host.appendChild(panel);
  }

  function transition(era, done) {
    var previousFocus = document.activeElement;
    var backdrop = U.el('section', { class: 'era-boot era-boot-' + era.id, role: 'dialog', 'aria-modal': 'true', 'aria-label': era.name });
    var content = U.el('div', { class: 'era-boot-content' });
    content.appendChild(U.el('div', { class: 'era-boot-year', text: String(era.year) }));
    content.appendChild(U.el('h2', { text: era.name }));
    var status = U.el('p', { role: 'status', text: tr('Comprobando componentes…', 'Checking components…') });
    var progress = U.el('progress', { max: '3', value: '1', 'aria-label': tr('Progreso de instalación', 'Installation progress') });
    var skip = U.el('button', { class: 'xp-btn era-boot-skip', text: tr('Omitir secuencia', 'Skip sequence') });
    content.append(status, progress, skip);
    backdrop.appendChild(content);
    var pausedSurfaces = U.$$('#desktop, #taskbar, #start-menu').filter(function (element) { return !element.inert; });
    pausedSurfaces.forEach(function (element) { element.inert = true; });
    document.body.appendChild(backdrop);
    skip.focus();
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var second = setTimeout(function () {
      status.textContent = tr('Preparando el disco de arranque…', 'Preparing the startup drive…');
      progress.value = 2;
    }, reduced ? 120 : 720);
    var third = setTimeout(function () {
      status.textContent = tr('Cargando el nuevo escritorio…', 'Loading the new desktop…');
      progress.value = 3;
    }, reduced ? 250 : 1460);
    var last = setTimeout(finish, reduced ? 420 : 2250);
    function finish() {
      if (!backdrop.isConnected) return;
      clearTimeout(second);
      clearTimeout(third);
      clearTimeout(last);
      backdrop.remove();
      pausedSurfaces.forEach(function (element) { element.inert = false; });
      done();
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    }
    skip.addEventListener('click', finish);
    backdrop.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') finish();
      if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
    });
    NS.Audio.eraBoot(era.id);
  }
  NS.HardwareShop = { address: address, page: page, wire: wire, renderWorkbench: renderWorkbench, openSystem: openSystem, transition: transition };
})();
