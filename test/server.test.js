/* ============================================================
   NovaVista 2004 — Test del servidor en línea (amigos + cuentas)
   Ejecuta: node test/server.test.js
   ============================================================ */
'use strict';
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const PORT = 3910;
let passed = 0, failed = 0;
function ok(cond, label) {
  if (cond) { passed++; console.log('  ✓ ' + label); }
  else { failed++; console.log('  ✗ ' + label); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const testData = fs.mkdtempSync(path.join(os.tmpdir(), 'novavista-test-'));
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js'), String(PORT)], {
    stdio: 'ignore', env: Object.assign({}, process.env, { NOVAVISTA_DATA_DIR: testData })
  });
  await sleep(1200);
  const B = 'http://localhost:' + PORT;
  const auth = token => token ? { Authorization: 'Bearer ' + token } : {};
  const get = (p, token) => fetch(B + p, { headers: auth(token) });
  const post = (p, body, token) => fetch(B + p, {
    method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, auth(token)), body: JSON.stringify(body || {})
  });
  try {
    let r = await post('/api/register', { username: 'AnaJugadora', password: 'clave1111', avatar: 2 });
    let j = await r.json();
    ok(r.status === 200 && j.token, 'registro AnaJugadora');
    const tokA = j.token;

    r = await post('/api/register', { username: 'BrunoHacker', password: 'clave2222', avatar: 7 });
    j = await r.json();
    ok(r.status === 200 && j.token, 'registro BrunoHacker');
    const tokB = j.token;

    // buscar usuarios
    r = await get('/api/users/search?q=brun', tokA);
    j = await r.json();
    ok(j.list.length === 1 && j.list[0].username === 'brunohacker', 'búsqueda encuentra a Bruno');

    // solicitud A -> B
    r = await post('/api/friends/request', { to: 'brunohacker' }, tokA);
    ok(r.status === 200, 'A envía solicitud a B');
    r = await post('/api/friends/request', { to: 'brunohacker' }, tokA);
    ok(r.status === 409, 'solicitud duplicada rechazada');
    r = await post('/api/friends/request', { to: 'anajugadora' }, tokA);
    ok(r.status === 400, 'no te puedes autoenviar solicitud');

    // B ve la solicitud entrante
    r = await get('/api/friends', tokB);
    j = await r.json();
    ok(j.incoming.length === 1 && j.incoming[0].username === 'anajugadora', 'B tiene 1 solicitud entrante');
    ok(j.friends.length === 0, 'B aún sin amigos');

    // B acepta
    r = await post('/api/friends/accept', { from: 'anajugadora' }, tokB);
    ok(r.status === 200, 'B acepta la solicitud');

    // ambos son amigos ya
    r = await get('/api/friends', tokA);
    j = await r.json();
    ok(j.friends.length === 1 && j.friends[0].username === 'brunohacker', 'A ve a Bruno como amigo');
    r = await get('/api/friends', tokB);
    j = await r.json();
    ok(j.friends.length === 1 && j.friends[0].username === 'anajugadora', 'B ve a Ana como amiga');

    // perfil público con relación
    r = await get('/api/profile/brunohacker', tokA);
    j = await r.json();
    ok(j.profile.rel === 'friend' && j.profile.elo >= 400, 'perfil de Bruno: rel=friend, elo válido');
    r = await get('/api/profile/noexiste', tokA);
    ok(r.status === 404, 'perfil inexistente 404');

    // eliminar amigo
    r = await post('/api/friends/remove', { username: 'brunohacker' }, tokA);
    ok(r.status === 200, 'A elimina a Bruno');
    r = await get('/api/friends', tokA);
    j = await r.json();
    ok(j.friends.length === 0, 'lista de amigos vacía tras eliminar');

    // perfil con campos personalizados (guardar perfil -> parsear mood)
    const fake = Buffer.from(JSON.stringify({
      d: JSON.stringify({ social: { profile: { mood: 'fiesta total', about: 'me gusta el 8pool' } }, currencies: { level: 4, cash: 100, novaCoins: 2, legacy: 0 }, meta: {}, bank: { balance: 0 }, upg: {}, bots: { count: 0 } }),
      h: 'x'
    })).toString('base64');
    await post('/api/save', { data: fake }, tokB);
    r = await get('/api/profile/brunohacker', tokA);
    j = await r.json();
    ok(j.profile.mood === 'fiesta total' && j.profile.level === 4, 'perfil con mood y nivel del guardado');

    // login con contraseña equivocada y rate limit suave
    r = await post('/api/login', { username: 'brunohacker', password: 'incorrecta' });
    ok(r.status === 401, 'login con contraseña mala 401');

    // ---- seguridad ----
    r = await post('/api/register', { username: 'Corta', password: 'abc1' });
    ok(r.status === 400, 'contraseña de menos de 8 caracteres rechazada');
    r = await get('/api/friends?token=' + tokA);
    ok(r.status === 401, 'el token en la URL ya no autentica');
    r = await get('/api/friends', 'f'.repeat(64));
    ok(r.status === 401, 'token inventado rechazado');
    r = await get('/api/users/search?q=%25', tokA);
    j = await r.json();
    ok(j.list.length === 0, 'el comodín % de SQL no lista a todos los usuarios');

    for (const leak of ['/server/data/nova.db', '/server/index.js', '/.git/config', '/package.json',
      '/test/server.test.js', '/art/montapc/aero-ram.blend', '/js/../server/data/nova.db', '/%2e%2e/%2e%2e/etc/hosts']) {
      r = await get(leak);
      ok(r.status === 404, 'no se sirve ' + leak);
    }
    r = await get('/');
    ok(r.status === 200 && /NovaVista/.test(await r.text()), 'la portada se sirve');
    ok(/default-src 'self'/.test(r.headers.get('content-security-policy') || '') && r.headers.get('x-content-type-options') === 'nosniff', 'cabeceras de seguridad presentes');
    r = await get('/css/main.css');
    ok(r.status === 200 && /text\/css/.test(r.headers.get('content-type')), 'los estilos se sirven');

    // ---- ranking: guardados inverosímiles no entran ----
    const saveOf = (cash) => Buffer.from(JSON.stringify({
      d: JSON.stringify({ currencies: { level: 2, cash, novaCoins: 0, xp: 0, legacy: 0 }, meta: {}, bank: { balance: 0 }, upg: {}, bots: { count: 0 }, social: { followers: 0 } }),
      h: 'x'
    })).toString('base64');
    r = await post('/api/register', { username: 'Trampas', password: 'clave3333' });
    const tokC = (await r.json()).token;
    r = await post('/api/save', { data: saveOf(1000) }, tokC);
    j = await r.json();
    ok(j.ranked === true, 'guardado normal entra en el ranking');
    r = await post('/api/save', { data: saveOf(9e12) }, tokC);
    j = await r.json();
    ok(r.status === 200 && j.ranked === false, 'salto imposible se guarda pero queda fuera del ranking');
    r = await post('/api/daily', { day: new Date().toISOString().slice(0, 10), ms: 95000, hints: 1, attempts: 3 }, tokA);
    ok(r.status === 200, 'un eco diario verosímil se registra');
    r = await post('/api/daily', { day: '2001-01-01', ms: 95000, hints: 0, attempts: 1 }, tokA);
    ok(r.status === 400, 'un eco de otro día se rechaza');
    r = await post('/api/daily', { day: new Date().toISOString().slice(0, 10), ms: 200, hints: 0, attempts: 1 }, tokA);
    ok(r.status === 400, 'un eco resuelto en un tiempo imposible se rechaza');
    r = await get('/api/daily', tokA);
    var daily = await r.json(); ok(r.status === 200 && daily.list.length === 1 && daily.list[0].hints === 1, 'la clasificación del eco ordena por pistas y tiempo');
    r = await get('/api/rankings?type=power', tokA);
    j = await r.json();
    ok(!j.list.some(x => x.name === 'trampas'), 'el ranking no muestra el guardado inverosímil');
    r = await post('/api/save', { data: Buffer.from(JSON.stringify({ d: JSON.stringify({ currencies: { cash: -5 }, meta: {} }), h: 'x' })).toString('base64') }, tokC);
    ok(r.status === 400, 'guardado con dinero negativo rechazado');

    // ---- perfil: el color solo admite #rrggbb ----
    const styled = Buffer.from(JSON.stringify({
      d: JSON.stringify({ social: { profile: { style: 'red; background-image: url(https://example.invalid/x)', mood: 'x'.repeat(500) } }, currencies: { level: 2, cash: 10, novaCoins: 0, xp: 0 }, meta: {}, bank: { balance: 0 }, upg: {}, bots: { count: 0 } }),
      h: 'x'
    })).toString('base64');
    await post('/api/save', { data: styled }, tokB);
    r = await get('/api/profile/brunohacker', tokA);
    j = await r.json();
    ok(j.profile.style === '' && j.profile.mood.length === 80, 'perfil: color no válido descartado y campos recortados');

    // ---- fuerza bruta ----
    let blocked = false;
    for (let i = 0; i < 12; i++) {
      r = await post('/api/login', { username: 'anajugadora', password: 'mala' + i });
      if (r.status === 429) blocked = true;
    }
    ok(blocked, 'demasiados intentos fallidos bloquean el login un minuto');

    console.log('\nServidor: ' + passed + ' pasaron, ' + failed + ' fallaron');
  } catch (e) {
    failed++;
    console.error('Error en test:', e.message);
  } finally {
    srv.kill();
    try { fs.rmSync(testData, { recursive: true, force: true }); } catch (e) {}
  }
  process.exit(failed ? 1 : 0);
})();
