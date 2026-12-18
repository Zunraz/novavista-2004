/* ============================================================
   NovaVista 2004 — Cliente en línea
   Cuentas reales, sincronización del guardado y rankings con el
   servidor (server/index.js). Degrada con elegancia a modo local
   si el servidor no está disponible.
   ============================================================ */
import { NS } from './ns.js';
import { Util } from './utils.js';
import { Save } from './save.js';


var TOKEN_KEY = 'novavista.ntoken.v1';
var state = {
  token: null,
  user: null,       // {username, avatar, level}
  online: false,    // sesión validada con el servidor
  lastPush: 0
};

function token() { return state.token; }
function isOnline() { return state.online; }
function user() { return state.user; }

/* El token va en la cabecera Authorization, nunca en la URL (no queda en logs ni historial). */
function headers(opts) {
  var h = {};
  if (opts.body) h['Content-Type'] = 'application/json';
  var tok = opts.token !== undefined ? opts.token : state.token;
  if (tok) h['Authorization'] = 'Bearer ' + tok;
  return h;
}

function api(path, opts) {
  opts = opts || {};
  return fetch(path, {
    method: opts.method || 'GET',
    headers: headers(opts),
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    signal: AbortSignal.timeout(opts.timeout || 8000)
  }).then(function (r) {
    return r.json().catch(function () { throw new Error('Respuesta no JSON'); });
  }).then(function (j) {
    if (!j || j.ok === false) throw new Error((j && j.error) || 'Error del servidor');
    return j;
  });
}

/* -------- sesión -------- */
function setSession(tok, userInfo) {
  state.token = tok;
  state.user = userInfo || null;
  state.online = !!tok;
  try { window.localStorage.setItem(TOKEN_KEY, tok || ''); } catch (e) {}
}

/* Restaura la sesión guardada (sin red) y la valida contra el servidor */
function init() {
  var saved = null;
  try { saved = window.localStorage.getItem(TOKEN_KEY); } catch (e) {}
  if (!saved) return Promise.resolve(false);
  state.token = saved;
  state.online = false;
  return api('/api/me', { token: saved }).then(function (j) {
    state.user = { username: j.username, avatar: j.avatar, level: j.level };
    state.online = true;
    return true;
  }).catch(function () {
    state.token = null;
    state.online = false;
    try { window.localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    return false;
  });
}

function register(username, password, avatar) {
  return api('/api/register', { method: 'POST', body: { username: username, password: password, avatar: avatar || 0 } })
    .then(function (j) {
      setSession(j.token, { username: j.username, avatar: j.avatar, level: 1 });
      return true;
    });
}
function login(username, password) {
  return api('/api/login', { method: 'POST', body: { username: username, password: password } })
    .then(function (j) {
      setSession(j.token, { username: j.username, avatar: j.avatar, level: 1 });
      return true;
    });
}
function logout() {
  if (state.token) {
    try { api('/api/logout', { method: 'POST' }).catch(function () {}); } catch (e) {}
  }
  setSession(null, null);
  try { window.localStorage.removeItem(TOKEN_KEY); } catch (e) {}
}

/* -------- guardado -------- */
function fetchRemoteSave() {
  if (!state.token) return Promise.resolve(null);
  return api('/api/save').then(function (j) {
    return j.data || null;
  }).catch(function () { return null; });
}
function pushSave(signedData) {
  if (!state.token || !signedData) return Promise.resolve(false);
  var nowMs = Date.now();
  if (nowMs - state.lastPush < 5000) return Promise.resolve(false); // mínimo 5 s entre envíos
  state.lastPush = nowMs;
  return api('/api/save', { method: 'POST', body: { data: signedData }, timeout: 12000 })
    .then(function () { return true; })
    .catch(function () { return false; });
}
/* Sincroniza el guardado actual con el servidor (si hay sesión) */
function syncNow() {
  if (!state.online) return Promise.resolve(false);
  var code = Save.exportSave(NS.State.get());
  if (!code) return Promise.resolve(false);
  return pushSave(code);
}

/* -------- rankings -------- */
function rankings(type) {
  if (!state.token) return Promise.resolve(null);
  return api('/api/rankings?type=' + (type === 'elo' ? 'elo' : 'power'))
    .then(function (j) { return j.list || null; })
    .catch(function () { return null; });
}

/* -------- eco diario -------- */
function submitDaily(result) {
  if (!state.token) return Promise.resolve(false);
  return api('/api/daily', { method: 'POST', body: result }).then(function () { return true; }).catch(function () { return false; });
}
function dailyRanking(day) {
  if (!state.token) return Promise.resolve(null);
  return api('/api/daily?day=' + encodeURIComponent(day)).then(function (j) { return j.list || null; }).catch(function () { return null; });
}

/* -------- amigos y perfiles -------- */
function searchUsers(q) {
  if (!state.token) return Promise.resolve([]);
  return api('/api/users/search?q=' + encodeURIComponent(q))
    .then(function (j) { return j.list || []; })
    .catch(function () { return []; });
}
function myFriends() {
  if (!state.token) return Promise.resolve({ friends: [], incoming: [], outgoing: [] });
  return api('/api/friends')
    .then(function (j) { return { friends: j.friends || [], incoming: j.incoming || [], outgoing: j.outgoing || [] }; })
    .catch(function () { return { friends: [], incoming: [], outgoing: [] }; });
}
function sendFriendRequest(to) {
  return api('/api/friends/request', { method: 'POST', body: { to: to } }).then(function () { return true; });
}
function acceptFriend(from) {
  return api('/api/friends/accept', { method: 'POST', body: { from: from } }).then(function () { return true; });
}
function removeFriend(username) {
  return api('/api/friends/remove', { method: 'POST', body: { username: username } }).then(function () { return true; });
}
function getProfile(username) {
  return api('/api/profile/' + encodeURIComponent(username))
    .then(function (j) { return j.profile || null; })
    .catch(function () { return null; });
}

NS.Online = {
  init: init, register: register, login: login, logout: logout,
  isOnline: isOnline, user: user, token: token,
  fetchRemoteSave: fetchRemoteSave, pushSave: pushSave, syncNow: syncNow,
  rankings: rankings, submitDaily: submitDaily, dailyRanking: dailyRanking,
  searchUsers: searchUsers, myFriends: myFriends,
  sendFriendRequest: sendFriendRequest, acceptFriend: acceptFriend,
  removeFriend: removeFriend, getProfile: getProfile
};

export const Online = NS.Online;
