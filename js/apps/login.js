/* ============================================================
   NovaVista 2004 — Inicio de sesión (cuentas de usuario locales)
   ============================================================ */
import { NS } from '../core/ns.js';
import { Util } from '../core/utils.js';
import { Catalog } from '../core/catalog.js';
import { Save } from '../core/save.js';
import { Online } from '../core/online.js';
import { State } from '../core/state.js';


var AVS = function () { return Catalog ? Catalog.AVATARS : ['ic-hacker']; };

var bound = false;
function show() {
  Save.migrateLegacy();
  Util.$('#login-screen').classList.remove('hidden');
  if (!bound) {
    bound = true;
    Util.$('#login-new').addEventListener('click', createForm);
  }
  renderUsers();
}

function hide() {
  Util.$('#login-screen').classList.add('hidden');
}

function renderUsers() {
  var box = Util.$('#login-users');
  box.innerHTML = '';
  var profs = Save.listProfiles();
  Util.$('#login-box > .login-sub').hidden = !profs.length;
  if (!profs.length) {
    box.appendChild(Util.el('div', { class: 'empty', text: 'Aún no hay cuentas locales. Crea una o entra con tu cuenta en línea.' }));
  }
  profs.forEach(function (p) {
    var row = Util.el('button', { type: 'button', class: 'login-user' });
    row.appendChild(Util.svgIcon(AVS()[(p.avatar || 0) % AVS().length], 'icon icon-48'));
    var info = Util.el('div', { style: { flex: '1' } });
    info.appendChild(Util.el('div', { class: 'lu-name', text: p.name }));
    info.appendChild(Util.el('div', { class: 'lu-sub', text: 'Nivel ' + (p.level || 1) + ' · Última sesión: ' + Util.fmtDate(p.lastSeen || Date.now()) }));
    row.appendChild(info);
    row.appendChild(Util.el('span', { class: 'lu-lvl', text: 'Nv ' + (p.level || 1) }));
    row.addEventListener('click', function () {
      Save.setProfile(p.id);
      enter();
    });
    box.appendChild(row);
  });
  // panel de cuenta en línea (servidor con BD)
  var sep = Util.el('div', { class: 'login-sep' });
  sep.appendChild(Util.el('div', { class: 'login-sub', text: '· · · · · · Cuenta en línea · · · · · ·' }));
  box.appendChild(sep);

  var oRow = Util.el('div', { class: 'login-online' });
  var uInp = Util.el('input', { class: 'xp-input', type: 'text', maxlength: '20', placeholder: 'Usuario', style: { flex: '1' } });
  var pInp = Util.el('input', { class: 'xp-input', type: 'password', placeholder: 'Contraseña', style: { flex: '1' } });
  var status = Util.el('div', { class: 'login-status', text: 'Comprobando servidor…' });
  var goBtn = Util.el('button', { class: 'xp-btn', text: 'Entrar' });
  var regBtn = Util.el('button', { class: 'xp-btn', text: 'Crear cuenta' });
  oRow.appendChild(uInp);
  oRow.appendChild(pInp);
  oRow.appendChild(goBtn);
  oRow.appendChild(regBtn);
  box.appendChild(oRow);
  box.appendChild(status);

  function onlineDo(fn) {
    status.textContent = 'Contactando con el servidor…';
    goBtn.disabled = regBtn.disabled = true;
    fn(uInp.value.trim(), pInp.value).then(function (ok) {
      if (!ok) { status.textContent = 'No se pudo conectar con el servidor (modo local).'; goBtn.disabled = regBtn.disabled = false; return; }
      status.textContent = 'Sesión iniciada en el servidor. Cargando…';
      afterOnlineLogin();
    }).catch(function (e) {
      status.textContent = 'Error: ' + (e.message || 'servidor no disponible');
      goBtn.disabled = regBtn.disabled = false;
    });
  }
  goBtn.addEventListener('click', function () { onlineDo(Online.login); });
  regBtn.addEventListener('click', function () { onlineDo(Online.register); });
  pInp.addEventListener('keydown', function (e) { if (e.key === 'Enter') goBtn.click(); });
  uInp.focus();

  // estado del servidor
  Online.init().then(function (online) {
    if (online) {
      status.textContent = 'Servidor conectado — bienvenido, ' + Online.user().username + '. Elige una cuenta o entra de nuevo.';
    } else {
      status.textContent = 'Servidor no disponible: modo local (tu progreso se guarda en este equipo).';
    }
  });
}

/* Entrar con la cuenta del servidor: importa el guardado remoto si existe */
function afterOnlineLogin() {
  var uname = Online.user().username;
  var pid = 'srv-' + uname;
  var profs = Save.listProfiles();
  if (!profs.some(function (p) { return p.id === pid; })) {
    Save.createProfile(uname, Online.user().avatar);
  }
  Save.setProfile(pid);
  Online.fetchRemoteSave().then(function (remote) {
    if (remote) {
      var res = Save.importSave(remote);
      if (res.ok) {
        Save.save(res.state);
        NS.UI.toast('Cuenta en línea', 'Guardado sincronizado desde el servidor.', 'good', 'ic-save');
      }
    }
    hide();
    NS.Main.enterDesktop();
  }).catch(function () {
    hide();
    NS.Main.enterDesktop();
  });
}

function createForm() {
  var box = Util.$('#login-box');
  box.innerHTML = '';
  box.appendChild(Util.el('div', { class: 'login-title', text: 'Nueva cuenta' }));
  box.appendChild(Util.el('div', { class: 'login-sub', text: 'Elige un nombre y un avatar. Tu progreso se guarda aparte para cada cuenta.' }));

  var inp = Util.el('input', { class: 'xp-input', type: 'text', maxlength: '20', placeholder: 'Nombre de usuario', style: { width: '70%', marginBottom: '12px' } });
  box.appendChild(inp);

  var avRow = Util.el('div', { class: 'avatar-row', style: { justifyContent: 'center', marginBottom: '14px' } });
  var sel = 0;
  AVS().forEach(function (ic, idx) {
    var b = Util.el('button', { class: 'avatar-pick' + (idx === 0 ? ' on' : '') });
    b.appendChild(Util.svgIcon(ic, 'icon icon-32'));
    b.addEventListener('click', function () {
      Util.$$('.avatar-pick', avRow).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      sel = idx;
    });
    avRow.appendChild(b);
  });
  box.appendChild(avRow);

  var btns = Util.el('div', { class: 'dialog-btns' });
  var ok = Util.el('button', { class: 'xp-btn primary', text: 'Crear cuenta y entrar' });
  ok.addEventListener('click', function () {
    var name = inp.value.trim().slice(0, 20) || 'Usuario';
    var p = Save.createProfile(name, sel);
    Save.setProfile(p.id);
    enter();
  });
  var cancel = Util.el('button', { class: 'xp-btn', text: 'Cancelar' });
  cancel.addEventListener('click', function () {
    box.innerHTML = '';
    box.appendChild(Util.el('div', { class: 'login-title', text: 'Cuentas' }));
    box.appendChild(Util.el('div', { class: 'login-sub', text: 'Elige una cuenta para entrar.' }));
    var users = Util.el('div', { id: 'login-users' });
    box.appendChild(users);
    var nb = Util.el('button', { class: 'xp-btn primary', id: 'login-new', text: 'Crear cuenta nueva...' });
    nb.addEventListener('click', createForm);
    box.appendChild(nb);
    renderUsers();
  });
  btns.appendChild(ok);
  btns.appendChild(cancel);
  box.appendChild(btns);
  inp.focus();
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok.click(); });
}

function enter() {
  hide();
  NS.Main.enterDesktop();
}

function logout() {
  State.saveNow();
  if (Online && Online.isOnline()) {
    Online.syncNow().then(function () {
      Online.logout();
      window.location.reload();
    }).catch(function () { window.location.reload(); });
  } else {
    window.location.reload();
  }
}

function init() {
  Util.$('#login-new').addEventListener('click', createForm);
}

NS.Login = { init: init, show: show, hide: hide, logout: logout };

export const Login = NS.Login;
