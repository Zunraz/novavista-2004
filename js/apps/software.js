/* Local software catalogue and installation prompts. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var pending = new Set();
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function cost(price) { return price ? U.fmtMoney(price) : tr('Gratis', 'Free'); }

  function install(id) {
    if (!NS.State.installApp(id)) {
      if (NS.State.hasApp(id)) return true;
      NS.UI.toast(tr('Centro de software', 'Software Center'), tr('Efectivo insuficiente.', 'Not enough cash.'), 'important', 'ic-bank');
      return false;
    }
    NS.State.saveNow();
    NS.Desktop.buildIcons();
    NS.Taskbar.buildStartMenu();
    NS.Taskbar.updateMoney();
    NS.Tutorial.refresh();
    var center = U.$('#win-software .software-center');
    if (center) {
      var scroll = center.scrollTop;
      NS.WM.rerender('software');
      center.scrollTop = scroll;
    }
    NS.Audio.ok();
    return true;
  }

  function prompt(def, ready) {
    var price = NS.Catalog.SOFTWARE[def.id];
    if (pending.has(def.id) || price === undefined) return;
    pending.add(def.id);
    var affordable = NS.State.get().currencies.cash >= price;
    NS.UI.dialog({
      title: tr('Instalar ', 'Install ') + def.title,
      icon: def.icon,
      message: U.esc(tr('Licencia: ', 'Licence: ') + cost(price) +
        (affordable ? '' : ' · ' + tr('Efectivo insuficiente', 'Not enough cash'))),
      buttons: [
        { label: tr('Instalar y abrir', 'Install and open'), primary: true, value: true, disabled: !affordable },
        { label: tr('Cancelar', 'Cancel'), value: false }
      ]
    }).then(function (accepted) {
      pending.delete(def.id);
      if (accepted && install(def.id)) NS.WM.open(def.id, ready);
    });
  }

  function render(body) {
    body.className = 'app-pad software-center';
    var cash = U.el('p', { class: 'software-wallet', 'data-shop-wallet': '' });
    var sections = [
      U.el('section', { class: 'software-section' }, [U.el('h2', { text: tr('Herramientas gratuitas', 'Free tools') })]),
      U.el('section', { class: 'software-section' }, [U.el('h2', { text: tr('Extras de pago', 'Paid extras') })])
    ];
    NS.Apps.list().forEach(function (def) {
      var price = NS.Catalog.SOFTWARE[def.id];
      if (price === undefined || def.id === 'settings' || def.id === 'taskmgr') return;
      var installed = NS.State.hasApp(def.id);
      var title = U.el('div', { class: 'software-product-name' }, [
        U.svgIcon(def.icon, 'icon icon-32'), U.el('b', { text: def.title })
      ]);
      var button = U.el('button', {
        class: 'xp-btn',
        'data-software': def.id,
        'data-software-price': installed ? null : price,
        text: installed ? tr('Abrir', 'Open') : tr('Instalar · ', 'Install · ') + cost(price),
        onclick: function () {
          NS.WM.open(def.id);
        }
      });
      sections[price ? 1 : 0].appendChild(U.el('article', { class: 'software-product' }, [title, button]));
    });
    body.replaceChildren(cash, ...sections);
    refresh();
  }

  function refresh() {
    var body = U.$('#win-software .software-center');
    if (!body) return;
    var cash = NS.State.get().currencies.cash;
    var wallet = U.$('[data-shop-wallet]', body);
    var label = tr('Efectivo disponible · ', 'Available cash · ') + U.fmtMoney(cash, true);
    if (wallet.textContent !== label) wallet.textContent = label;
    U.$$('[data-software-price]', body).forEach(function (button) {
      button.disabled = cash < Number(button.dataset.softwarePrice);
    });
  }

  NS.Software = { prompt: prompt };
  NS.Apps.register({ id: 'software', title: 'Centro de software', icon: 'ic-download', desktop: false, w: 570, h: 500, render: render, tick: refresh });
})();
