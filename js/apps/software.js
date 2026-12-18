/* Local software catalogue and installation prompts. */
import { NS } from '../core/ns.js';
import { Util as U } from '../core/utils.js';
import { I18n } from '../core/i18n.js';
import { State } from '../core/state.js';
import { Desktop } from './desktop.js';
import { Taskbar } from './taskbar.js';
import { WM, Apps } from '../core/wm.js';
import { Catalog } from '../core/catalog.js';

var pending = new Set();
function tr(es, en) { return I18n.get() === 'en' ? en : es; }
function cost(price) { return price ? U.fmtMoney(price) : tr('Gratis', 'Free'); }

function install(id) {
  if (!State.installApp(id)) {
    if (State.hasApp(id)) return true;
    NS.UI.toast(tr('Centro de software', 'Software Center'), tr('Efectivo insuficiente.', 'Not enough cash.'), 'important', 'ic-bank');
    return false;
  }
  State.saveNow();
  Desktop.buildIcons();
  Taskbar.buildStartMenu();
  Taskbar.updateMoney();
  NS.Tutorial.refresh();
  var center = U.$('#win-software .software-center');
  if (center) {
    var scroll = center.scrollTop;
    WM.rerender('software');
    center.scrollTop = scroll;
  }
  NS.Audio.ok();
  return true;
}

function prompt(def, ready) {
  var price = Catalog.SOFTWARE[def.id];
  if (pending.has(def.id) || price === undefined) return;
  pending.add(def.id);
  var affordable = State.get().currencies.cash >= price;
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
    if (accepted && install(def.id)) WM.open(def.id, ready);
  });
}

function render(body) {
  body.className = 'app-pad software-center';
  var cash = U.el('p', { class: 'software-wallet', 'data-shop-wallet': '' });
  var sections = [
    U.el('section', { class: 'software-section' }, [U.el('h2', { text: tr('Herramientas gratuitas', 'Free tools') })]),
    U.el('section', { class: 'software-section' }, [U.el('h2', { text: tr('Extras de pago', 'Paid extras') })])
  ];
  Apps.list().forEach(function (def) {
    var price = Catalog.SOFTWARE[def.id];
    if (price === undefined || def.id === 'settings' || def.id === 'taskmgr') return;
    var installed = State.hasApp(def.id);
    var title = U.el('div', { class: 'software-product-name' }, [
      U.svgIcon(def.icon, 'icon icon-32'), U.el('b', { text: def.title })
    ]);
    var button = U.el('button', {
      class: 'xp-btn',
      'data-software': def.id,
      'data-software-price': installed ? null : price,
      text: installed ? tr('Abrir', 'Open') : tr('Instalar · ', 'Install · ') + cost(price),
      onclick: function () {
        WM.open(def.id);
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
  var cash = State.get().currencies.cash;
  var wallet = U.$('[data-shop-wallet]', body);
  var label = tr('Efectivo disponible · ', 'Available cash · ') + U.fmtMoney(cash, true);
  if (wallet.textContent !== label) wallet.textContent = label;
  U.$$('[data-software-price]', body).forEach(function (button) {
    button.disabled = cash < Number(button.dataset.softwarePrice);
  });
}

NS.Software = { prompt: prompt };
Apps.register({ id: 'software', title: 'Centro de software', icon: 'ic-download', desktop: false, w: 570, h: 500, render: render, tick: refresh });

const exportedSoftware = NS.Software;
export { exportedSoftware as Software };
