/* Component ordering, installation and the transition between desktop eras. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var address = 'nova://montapc';
  var selectedKind = '';
  var kinds = {
    cpu: ['Procesadores', 'Processors'], ram: ['Memoria', 'Memory'], drive: ['Almacenamiento', 'Storage'],
    gpu: ['Gráficas', 'Graphics'], network: ['Red', 'Networking']
  };
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }

  function shopLink(host) {
    var button = U.el('button', { class: 'xp-btn hardware-shop-link', text: tr('Abrir MontaPC en NovaNet', 'Open MontaPC in NovaNet') });
    button.addEventListener('click', function () { NS.Browser.open(address); });
    host.appendChild(button);
  }

  function effect(part) {
    var effects = [];
    if (part.energy) effects.push('+' + part.energy + tr(' de energía máxima', ' max energy'));
    if (part.recovery) effects.push('+' + part.recovery.toFixed(3) + tr(' de energía/s', ' energy/s'));
    if (part.disk) effects.push('+' + U.fmtInt(part.disk) + tr(' MB en Mis Archivos', ' MB in My Files'));
    if (part.speed) effects.push(tr('NovaNet carga 160 ms más rápido por página', 'NovaNet loads 160 ms faster per page'));
    var circuit = {
      cpu: tr('más rivales', 'more rivals'), ram: tr('más objetos urbanos', 'more street objects'),
      drive: tr('cargas más rápidas', 'faster streaming'), gpu: tr('más resolución y FPS', 'higher resolution and FPS')
    };
    if (circuit[part.kind]) effects.push('Circuito Nova · ' + circuit[part.kind]);
    if (part.id === NS.AeroCard.partId) effects.push(tr('Desbloquea Marea de fósforo', 'Unlocks Phosphor Tide'));
    return effects.join(' · ');
  }

  function page(url) {
    if (url !== address) return null;
    var state = NS.State.get(), era = NS.Catalog.ERAS[state.meta.era];
    var available = NS.State.availableHardware().sort(function (a, b) { return b.era - a.era; });
    return '<article class="web-page world-page hardware-store era-store-' + era.id + '">'
      + '<header><h2>MontaPC</h2><p>' + tr('Componentes para tu NovaVista · Entrega al taller del sistema', 'Parts for NovaVista · Delivery to your system workbench') + '</p></header>'
      + '<p class="hardware-wallet"></p>'
      + '<p class="hardware-budget"></p>'
      + '<div class="hardware-tools"><label>' + tr('Componentes', 'Components') + ' <select class="xp-input hardware-kind">'
      + '<option value="">' + tr('Todos', 'All') + '</option>'
      + Object.keys(kinds).filter(function (kind) { return available.some(function (part) { return part.kind === kind; }); }).map(function (kind) {
        return '<option value="' + kind + '"' + (kind === selectedKind ? ' selected' : '') + '>' + tr(kinds[kind][0], kinds[kind][1]) + '</option>';
      }).join('')
      + '</select></label><button class="xp-btn hardware-race-link">' + tr('Probar Circuito Nova', 'Try Circuito Nova') + '</button></div>'
      + '<div class="hardware-products">' + available.map(function (part) {
        var status = state.hardware[part.id];
        var label = status === 'installed' ? tr('Montado', 'Installed')
          : status === 'delivered' ? tr('En el taller', 'At the workbench')
          : tr('Pedir por ', 'Order for ') + U.fmtMoney(NS.State.hardwarePrice(part), true);
        var gpu = part.id === NS.AeroCard.partId;
        var target = NS.Catalog.ERAS[part.era];
        return '<article class="hardware-product' + (gpu ? ' aero-product' : '') + '" data-product="' + part.id + '" data-kind="' + part.kind + '"><div>'
          + NS.AeroCard.photo(part).outerHTML + '<small>' + U.esc(target.id.charAt(0).toUpperCase() + target.id.slice(1)) + ' · ' + target.year
          + ' · ' + tr(kinds[part.kind][0], kinds[part.kind][1]) + '</small>'
          + '<h3>' + U.esc(part.name) + '</h3></div><p>' + U.esc(effect(part)) + '</p>'
          + (part.milestone && part.era === state.meta.era && NS.Catalog.ERAS[part.era + 1]
            ? '<strong class="shop-required">' + tr('Necesario para ', 'Required for ') + U.esc(NS.Catalog.ERAS[part.era + 1].name) + '</strong>' : '')
          + '<button class="xp-btn hardware-order" data-part="' + part.id + '"'
          + (status || state.currencies.cash < part.price ? ' disabled' : '') + '>' + U.esc(label) + '</button>'
          + '<small class="hardware-shortfall" hidden></small></article>';
      }).join('') + '</div>'
      + (available.length ? '<p>' + tr('Una vez entregado, monta el componente en Panel de control → Sistema.', 'Once delivered, install the part in Control Panel → System.') + '</p>' : '')
      + '<button class="xp-btn hardware-open-system">' + tr('Ir al taller', 'Go to the workbench') + '</button></article>';
  }

  function openSystem(installedPart) {
    var win = NS.WM.open('settings');
    U.$('[data-settings-tab="sistema"]', win.dom).click();
    if (installedPart === NS.AeroCard.partId) {
      var installed = U.$('[data-mounted="' + NS.AeroCard.partId + '"]', win.dom);
      if (installed) {
        installed.classList.add('aero-just-installed');
        U.$('.aero-saver-link', installed).focus();
      }
    }
  }

  function updateWallet() {
    var shop = U.$('#win-browser .hardware-store');
    if (!shop) return;
    var state = NS.State.get(), balance = state.currencies.cash;
    var wallet = U.$('.hardware-wallet', shop);
    var amount = tr('Efectivo disponible · ', 'Available cash · ') + U.fmtMoney(balance, true);
    if (wallet.textContent !== amount) wallet.textContent = amount;
    var goal = NS.State.hardwareForEra(state.meta.era);
    var budget = U.$('.hardware-budget', shop);
    var saving = goal && !state.hardware[goal.id] && NS.Catalog.ERAS[state.meta.era + 1];
    var plan = saving ? tr('Para avanzar · ', 'Next era · ') + goal.name + ' · ' + U.fmtMoney(NS.State.hardwarePrice(goal), true)
      + tr(' · Libre tras reservar su coste: ', ' · Available after setting aside its price: ') + U.fmtMoney(Math.max(0, balance - NS.State.hardwarePrice(goal)), true) : '';
    if (budget.textContent !== plan) budget.textContent = plan;
    budget.hidden = !saving;
    NS.State.availableHardware().forEach(function (part) {
      var product = U.$('[data-product="' + part.id + '"]', shop);
      if (!product) return;
      var unavailable = state.hardware[part.id];
      var price = NS.State.hardwarePrice(part);
      var difference = Math.ceil(price - balance);
      var order = U.$('.hardware-order', product);
      order.disabled = !!unavailable || difference > 0;
      if (!unavailable) {
        var offer = tr('Pedir por ', 'Order for ') + U.fmtMoney(price, true);
        if (price < part.price) offer += tr(' · Ahorro ', ' · Save ') + U.fmtMoney(part.price - price, true);
        if (order.textContent !== offer) order.textContent = offer;
      }
      var message = U.$('.hardware-shortfall', product);
      message.hidden = !!unavailable || difference <= 0;
      var label = tr('Te faltan ', 'Still needed: ') + U.fmtMoney(difference, true);
      if (!message.hidden && message.textContent !== label) message.textContent = label;
    });
  }

  function wire(host, url) {
    if (url !== address) return;
    NS.Art.backdrop(U.$('.hardware-store header', host));
    U.$$('.hardware-order', host).forEach(function (button) {
      button.addEventListener('click', function () {
        button.disabled = true;
        var part = NS.Catalog.HARDWARE.find(function (item) { return item.id === button.dataset.part; });
        if (NS.State.orderHardware(part.id)) {
          NS.State.saveNow();
          NS.Taskbar.updateMoney();
          NS.Audio.cash();
          NS.UI.toast('MontaPC', tr('Pedido entregado · ', 'Order delivered · ') + U.fmtMoney(NS.State.hardwarePrice(part), true) +
            '<br>' + tr('Efectivo restante: ', 'Cash remaining: ') + U.fmtMoney(NS.State.get().currencies.cash, true), 'good', 'ic-montapc');
        } else {
          NS.UI.toast('MontaPC', tr('El pedido no se ha realizado. Revisa el saldo y la disponibilidad.', 'The order was not placed. Check your cash and the part availability.'), 'important', 'ic-montapc');
        }
        NS.Browser.navigate(address, false);
      });
    });
    NS.State.availableHardware().forEach(function (part) {
      U.$('[data-product="' + part.id + '"]', host).appendChild(NS.AeroCard.previewButton(part));
    });
    var filter = U.$('.hardware-kind', host);
    function selectKind() {
      selectedKind = filter.value;
      U.$$('.hardware-product', host).forEach(function (card) {
        card.classList.toggle('hidden', Boolean(selectedKind && selectedKind !== card.dataset.kind));
      });
    }
    filter.addEventListener('change', selectKind);
    selectKind();
    U.$('.hardware-race-link', host).addEventListener('click', function () { NS.WM.open('circuit'); });
    U.$('.hardware-open-system', host).addEventListener('click', openSystem);
    updateWallet();
  }

  function refreshStore() {
    if (U.$('#win-browser .hardware-store')) NS.Browser.navigate(address, false);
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
      var line = U.el('div', { class: 'hardware-inventory aero-hardware', 'data-mounted': part.id });
      var gpu = part.id === NS.AeroCard.partId;
      var name = U.el('span', { text: part.name + ' · ' + (status === 'installed' ? tr('Montado', 'Installed') : tr('Entregado', 'Delivered')) });
      line.append(NS.AeroCard.photo(part), name);
      var actions = U.el('div', { class: 'aero-workbench-actions' }, [NS.AeroCard.previewButton(part)]);
      if (gpu && status === 'installed') actions.appendChild(U.el('button', {
          class: 'xp-btn aero-saver-link', text: tr('Abrir Apariencia', 'Open Appearance'),
          onclick: function () {
            var window = host.closest('.window');
            U.$('[data-settings-tab="apariencia"]', window).click();
            U.$('.aero-saver-preview', window).focus();
          }
      }));
      line.appendChild(actions);
      if (status === 'delivered') {
        var install = U.el('button', { class: 'xp-btn hardware-install', 'data-part': part.id, text: tr('Montar', 'Install') });
        install.addEventListener('click', function () {
          if (!NS.State.installHardware(part.id)) return;
          NS.State.saveNow();
          NS.Audio.ok();
          NS.UI.toast(part.name, effect(part), 'good', 'ic-taskmgr');
          refreshStore();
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
    NS.Art.backdrop(backdrop, era);
    var content = U.el('div', { class: 'era-boot-content' });
    NS.Art.brand(content, era.id);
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
      if (NS.WM.isOpen('player')) NS.WM.rerender('player');
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    }
    skip.addEventListener('click', finish);
    backdrop.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') finish();
      if (event.key === 'Tab') { event.preventDefault(); skip.focus(); }
    });
    NS.Audio.eraBoot(era.id);
  }
  NS.HardwareShop = { address: address, page: page, wire: wire, updateWallet: updateWallet, refreshStore: refreshStore,
    renderWorkbench: renderWorkbench, openSystem: openSystem, transition: transition };
})();
