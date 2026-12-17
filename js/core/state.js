/* ============================================================
   NovaVista 2004 — Motor de estado del juego
   Toda la lógica de economía, progresión y guardado vive aquí.
   Sin dependencias del DOM (testeable en Node).
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;
  var Sec = NS.Sec;
  var Cat = NS.Catalog;

  var S = null;               // estado vivo (en closure, inaccesible desde fuera)
  var lastTick = 0;
  var hooks = [];
  var offlineApplied = false;
  var prevTot = null;         // total cash+banco observado (anti-crecimiento anómalo)

  /* ---------------- estado fresco ---------------- */
  function fresh() {
    return {
      meta: {
        version: 2,
        installId: Util.hashStr(String(Date.now()) + Math.random()),
        createdAt: Date.now(), lastSeen: Date.now(), bootCount: 0, totalPlayMs: 0,
        runsDone: 0, runsTraced: 0, nodesDrained: 0, bossesDrained: 0,
        allTimeCoins: 0, legacy: 0, formatsDone: 0, threatsStopped: 0, era: 0
      },
      profile: NS.Save.currentProfileIdentity() || { name: 'Usuario', avatar: 0 },
      hardware: {},
      licenses: {},
      settings: { theme: 'luna', wallpaper: 'auto', sound: true, notifs: true, language: 'es' },
      desktopIcons: {},
      media: { skin: 'classic', volume: 0.8, currentTrack: 'harbour', repeat: false, shuffle: false },
      currencies: { cash: 50, novaCoins: 0, xp: 0, level: 1, energy: 12, maxEnergy: 12, legacy: 0 },
      bank: { balance: 50, loanDebt: 0, totalInterest: 0, price: 12 },
      social: { followers: 0, lastPostAt: 0, totalPosts: 0, viralBest: 0, posts: 0, profile: { mood: '', about: '', music: '', movies: '', heroes: '', looking: '', style: '#123a6e' } },
      bots: { count: 0 },
      broker: { priceLvl: 0, dataSold: 0 },
      data: { mb: 0, maxMB: 2000 },
      upg: {},
      inventory: { tools: {} },
      av: { level: 0, firewall: 0, malwareStopped: 0, lastScanAt: 0 },
      run: null,
      ctf: { completed: {}, active: null, reputation: 0, ending: null, evidence: [] },
      quests: {},
      achievements: {},
      lore: { read: {} },
      objectives: { pinned: null },
      events: { nextMalwareAt: 0, nextAdAt: 0 },
      browser: { impressions: 0, auto: 0, clicks: 0 },
      games: { pinball: 0, pinballCash: 0, pool: 0, poolWins: 0, minesweeper: { best: { b: 0, i: 0, e: 0 } } },
      docs: [],
      stats: { clicks: 0, posts: 0, hacks: 0, traces: 0, offlineSessions: 0 }
    };
  }

  function emit(type, payload) {
    hooks.forEach(function (h) { try { h(type, payload); } catch (e) {} });
  }
  function on(hook) { hooks.push(hook); }

  /* ---------------- derivados ---------------- */
  function upg(id) { return S.upg[id] || 0; }
  function incomeMult() {
    var m = 1;
    m *= 1 + 0.015 * S.currencies.level;
    m *= 1 + 0.03 * S.currencies.legacy;
    m *= 1 + 0.04 * upg('i-income');
    return m;
  }
  function bankRate() {
    // Curva LINEAL + rendimientos decrecientes: imposible explotar el banco.
    var raw = (0.00008 + 0.00006 * upg('b-rate') + 0.00006 * upg('b-off')) * (1 + 0.2 * upg('b-cd'));
    return raw / (1 + S.bank.balance / 3000000) * incomeMult();
  }
  function socialAdRate() { return 0.0015 * (1 + 0.5 * upg('s-ad')) * incomeMult(); }
  function followerGrowthRate() { return 0.0006 * upg('s-vrf') * incomeMult(); }
  function botCoinRate() { return S.bots.count * 0.0006 * (1 + 0.4 * upg('b-rig')) * incomeMult(); }
  function hardwareBonus(field, state) {
    return Cat.HARDWARE.reduce(function (total, part) {
      return total + (state.hardware && state.hardware[part.id] === 'installed' ? part[field] : 0);
    }, 0);
  }
  function energyRegen() { return 0.125 * Math.pow(1.5, upg('e-regen')) + hardwareBonus('recovery', S); }
  function maxEnergy() { return 12 + upg('e-max') + upg('i-energy') + hardwareBonus('energy', S); }
  function dataPrice() { return 6 * (1 + 0.5 * upg('d-price')) * incomeMult(); }
  function dataMaxMB() { return 2000 + 500 * upg('d-cap') + hardwareBonus('disk', S); }
  function botCount() { return upg('b-count'); }
  function xpForLevel(l) { return Math.floor(40 * Math.pow(l, 1.5)); }
  // Prestigio deliberado: 1 punto a 20 NC históricas, 2 a 80, 5 a 500.
  // La curva anterior daba 50 puntos con sólo 25 NC y trivializaba la economía.
  function legacyForCoins(c) { return Math.floor(Math.sqrt(Math.max(0, c) / 20)); }

  /* ---------------- mutadores validados ---------------- */
  function addCash(n) {
    n = Sec.guardNum(n, 'addCash');
    if (n === 0) return;
    S.currencies.cash += n;
    if (S.currencies.cash < 0) { Sec.quarantine('Saldo negativo inválido'); S.currencies.cash = 0; }
  }
  function spendCash(n) {
    n = Sec.guardNum(n, 'spendCash');
    if (n < 0 || S.currencies.cash < n) return false;
    S.currencies.cash -= n;
    return true;
  }
  function addCoins(n) {
    n = Sec.guardNum(n, 'addCoins');
    if (n <= 0) return;
    S.currencies.novaCoins += n;
    S.meta.allTimeCoins += n;
  }
  function spendCoins(n) {
    n = Sec.guardNum(n, 'spendCoins');
    if (n < 0 || S.currencies.novaCoins < n) return false;
    S.currencies.novaCoins -= n;
    return true;
  }
  function addXP(n) {
    n = Sec.guardNum(n, 'addXP');
    if (n <= 0) return;
    S.currencies.xp += n;
    while (S.currencies.xp >= xpForLevel(S.currencies.level + 1)) {
      S.currencies.level++;
      emit('levelup', { level: S.currencies.level });
    }
  }
  function addEnergy(n) {
    n = Sec.guardNum(n, 'addEnergy');
    if (n <= 0) return;
    S.currencies.energy = Math.min(maxEnergy(), S.currencies.energy + n);
  }
  function spendEnergy(n) {
    n = Sec.guardNum(n, 'spendEnergy');
    if (n < 0 || S.currencies.energy < n) return false;
    S.currencies.energy -= n;
    return true;
  }
  function addFollowers(n) {
    n = Sec.guardNum(n, 'addFollowers');
    if (n <= 0) return;
    S.social.followers += n;
  }
  function addDataMB(n) {
    n = Sec.guardNum(n, 'addDataMB');
    if (n <= 0) return;
    var free = S.data.maxMB - S.data.mb;
    var added = Math.min(n, free);
    S.data.mb += added;
    if (added < n) emit('dataOverflow', { lost: n - added });
    return added;
  }
  function sellDataMB(n) {
    n = Sec.guardNum(n, 'sellDataMB');
    if (n <= 0) return 0;
    var real = Math.min(n, S.data.mb);
    if (real <= 0) return 0;
    S.data.mb -= real;
    addCash(real * dataPrice());
    S.broker.dataSold += real;
    return real;
  }

  function claimAchievement(id) {
    var def = Cat.ACHIEVEMENTS && Cat.ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0];
    if (!def) return { ok: false, why: 'inexistente' };
    if (S.achievements[id] && S.achievements[id].claimed) return { ok: false, why: 'reclamado' };
    if (def.check(S) < def.target) return { ok: false, why: 'incompleto' };
    S.achievements[id] = { claimed: true, at: Date.now() };
    if (def.type === 'coins') addCoins(def.reward); else addCash(def.reward);
    emit('achievement', { id: id, reward: def.reward, type: def.type });
    return { ok: true, reward: def.reward, type: def.type };
  }

  function hardwareForEra(era) {
    return Cat.HARDWARE.find(function (part) { return part.era === era && part.milestone; });
  }

  function availableHardware() {
    return Cat.HARDWARE.filter(function (part) { return part.era <= S.meta.era; });
  }

  function hardwareTier(kind) {
    return Cat.HARDWARE.reduce(function (tier, part) {
      return part.kind === kind && S.hardware[part.id] === 'installed' ? Math.max(tier, part.era + 1) : tier;
    }, 0);
  }

  function hasApp(id) {
    return id === 'software' || id === 'settings' || id === 'taskmgr' || S.licenses[id] === true;
  }

  function installApp(id) {
    if (!Object.hasOwn(Cat.SOFTWARE, id) || hasApp(id) || !spendCash(Cat.SOFTWARE[id])) return false;
    S.licenses[id] = true;
    return true;
  }

  function hardwarePrice(part) {
    var previous = Cat.HARDWARE.filter(function (candidate) {
      return candidate.kind === part.kind && candidate.era < part.era && S.hardware[candidate.id] === 'installed';
    });
    var credit = previous.reduce(function (best, item) { return Math.max(best, Math.floor(item.price / 4)); }, 0);
    return part.price - Math.min(credit, Math.floor(part.price / 5));
  }

  function orderHardware(id) {
    var part = availableHardware().find(function (item) { return item.id === id; });
    if (!part || S.hardware[id]) return false;
    if (!spendCash(hardwarePrice(part))) return false;
    S.hardware[id] = 'delivered';
    return true;
  }

  function installHardware(id) {
    if (S.hardware[id] !== 'delivered') return false;
    S.hardware[id] = 'installed';
    S.currencies.maxEnergy = maxEnergy();
    S.data.maxMB = dataMaxMB();
    return true;
  }

  function eraUpgradeStatus() {
    var current = S.meta.era || 0;
    var next = Cat.ERAS && Cat.ERAS[current + 1];
    if (!next) return { ok: false, why: 'max' };
    var required = hardwareForEra(current);
    if (required && S.hardware[required.id] !== 'installed') return { ok: false, why: 'hardware', part: required };
    if (S.ctf.completed[next.campaign]) return { ok: true, def: next, sponsored: true };
    if (S.currencies.level < next.level) return { ok: false, why: 'nivel', need: next.level };
    if (S.currencies.legacy < next.legacy) return { ok: false, why: 'legado', need: next.legacy };
    if (S.currencies.cash < next.cash) return { ok: false, why: 'dinero', need: next.cash };
    if (S.currencies.novaCoins < next.coins) return { ok: false, why: 'coins', need: next.coins };
    return { ok: true, def: next, sponsored: false };
  }

  function upgradeEra() {
    var status = eraUpgradeStatus();
    if (!status.ok) return status;
    var next = status.def;
    if (!status.sponsored && (!spendCash(next.cash) || !spendCoins(next.coins))) return { ok: false, why: 'recursos' };
    S.meta.era = (S.meta.era || 0) + 1;
    emit('era', { era: S.meta.era, id: next.id });
    return { ok: true, era: S.meta.era, def: next, sponsored: status.sponsored };
  }

  function markLoreRead(id) {
    var def = Cat.LORE && Cat.LORE.filter(function (l) { return l.id === id; })[0];
    if (!def || !def.check(S)) return false;
    S.lore.read[id] = Date.now();
    return true;
  }

  function pinObjective(kind, id) {
    if (kind !== 'quest' && kind !== 'lore') return false;
    var list = kind === 'quest' ? Cat.QUESTS : Cat.LORE;
    var found = list && list.some(function (o) { return o.id === id; });
    if (!found) return false;
    S.objectives.pinned = { kind: kind, id: id, at: Date.now() };
    emit('objectivePinned', S.objectives.pinned);
    return true;
  }
  function unpinObjective() { S.objectives.pinned = null; emit('objectivePinned', null); return true; }

  /* ---------------- compras ---------------- */
  function buyUpgrade(id) {
    var def = Cat.UPGRADES[id];
    if (!def) return { ok: false, why: 'inexistente' };
    var lvl = upg(id);
    if (lvl >= def.max) return { ok: false, why: 'max' };
    var cost = Cat.upgradeCost(def, lvl);
    if (!spendCash(cost)) return { ok: false, why: 'dinero' };
    S.upg[id] = lvl + 1;
    emit('upgrade', { id: id, lvl: S.upg[id] });
    return { ok: true };
  }
  function buyImplant(id) {
    var def = Cat.IMPLANTS[id];
    if (!def) return { ok: false, why: 'inexistente' };
    var lvl = upg(id);
    if (lvl >= def.max) return { ok: false, why: 'max' };
    var cost = Cat.implantCost(def, lvl);
    if (!spendCoins(cost)) return { ok: false, why: 'coins' };
    S.upg[id] = lvl + 1;
    emit('upgrade', { id: id, lvl: S.upg[id] });
    return { ok: true };
  }
  function buyTool(id, qty) {
    var def = Cat.TOOLS[id];
    if (!def) return { ok: false, why: 'inexistente' };
    qty = Sec.guardNum(qty || 1, 'buyTool') || 1;
    qty = Math.max(1, Math.min(99, Math.floor(qty)));
    var cost = def.price * qty;
    if (!spendCash(cost)) return { ok: false, why: 'dinero' };
    S.inventory.tools[id] = (S.inventory.tools[id] || 0) + qty;
    emit('tool', { id: id, qty: S.inventory.tools[id] });
    return { ok: true };
  }
  function useTool(id) {
    if ((S.inventory.tools[id] || 0) <= 0) return false;
    S.inventory.tools[id]--;
    return true;
  }

  /* ---------------- préstamo ---------------- */
  function loanTake(amount) {
    amount = Sec.guardNum(amount, 'loanTake');
    if (amount < 100) return { ok: false };
    S.bank.loanDebt += amount;
    addCash(amount);
    emit('loan', { debt: S.bank.loanDebt });
    return { ok: true };
  }
  function loanRepay() {
    var debt = S.bank.loanDebt;
    if (debt <= 0) return { ok: false };
    if (S.currencies.cash < debt) return { ok: false, why: 'dinero' };
    spendCash(debt);
    S.bank.loanDebt = 0;
    return { ok: true };
  }

  /* ---------------- depósito / retiro del banco ---------------- */
  function deposit(n) {
    n = Sec.guardNum(n, 'deposit');
    if (n <= 0) return { ok: false, why: 'cantidad' };
    if (n > S.currencies.cash) n = S.currencies.cash;
    if (n <= 0) return { ok: false, why: 'dinero' };
    spendCash(n);
    S.bank.balance += n;
    return { ok: true, amount: n };
  }
  function withdraw(n) {
    n = Sec.guardNum(n, 'withdraw');
    if (n <= 0) return { ok: false, why: 'cantidad' };
    if (n > S.bank.balance) n = S.bank.balance;
    if (n <= 0) return { ok: false, why: 'saldo' };
    S.bank.balance -= n;
    addCash(n);
    return { ok: true, amount: n };
  }

  /* ---------------- intercambio NovaCoin ---------------- */
  function stepCoinPrice(dtMs) {
    // paseo aleatorio suave, siempre dentro de [6, 60]
    var p = S.bank.price;
    var drift = (Math.random() - 0.5) * 0.6 * (dtMs / 60000);
    p += drift;
    if (Math.random() < 0.03 * (dtMs / 60000)) p += (Math.random() - 0.5) * 8; // noticia ocasional
    S.bank.price = Math.round(Util.clamp(p, 6, 60) * 100) / 100;
  }
  function buyCoins(amount) {
    var cost = amount * S.bank.price;
    if (!spendCash(cost)) return { ok: false, why: 'dinero' };
    addCoins(amount);
    return { ok: true };
  }
  function sellCoins(amount) {
    var rate = S.bank.price * 0.85;
    amount = Math.min(amount, S.currencies.novaCoins);
    if (amount <= 0) return { ok: false, why: 'coins' };
    addCash(amount * rate);
    S.currencies.novaCoins -= amount;
    return { ok: true };
  }

  /* ---------------- publicaciones sociales ---------------- */
  function postCooldownRemaining() {
    return Math.max(0, 20000 - (Sec.now() - (S.social.lastPostAt || 0)));
  }
  function makePost(eventMult) {
    var wait = postCooldownRemaining();
    if (wait > 0) return { ok: false, wait: wait, gained: 0 };
    eventMult = Util.clamp(Sec.guardNum(eventMult || 1, 'postMult'), 1, 2.5);
    var base = 4 * (1 + 0.4 * upg('s-post'));
    var viral = 0.5 + Math.random() * 1.2;               // multiplicador de viralidad
    var burst = Math.max(1, Math.floor(base * viral * (1 + upg('s-vrf') * 0.12) * eventMult));
    addFollowers(burst);
    S.social.totalPosts++;
    S.social.lastPostAt = Sec.now();
    S.social.viralBest = Math.max(S.social.viralBest, viral);
    S.stats.posts++;
    emit('post', { gained: burst, viral: viral, eventMult: eventMult });
    return { ok: true, gained: burst, viral: viral, eventMult: eventMult };
  }

  /* ---------------- tick ---------------- */
  function tick(dtMs) {
    dtMs = Sec.validateDelta(dtMs);
    if (dtMs <= 0) return;
    var dt = dtMs / 1000;

    // Sincronización de campos derivados (los upgrades se aplican en vivo)
    S.data.maxMB = dataMaxMB();
    S.bots.count = botCount();
    S.currencies.maxEnergy = maxEnergy();

    // En cuarentena los ingresos están suspendidos (el sistema está comprometido)
    if (!Sec.isQuarantined()) {
      // Banco
      var interest = S.bank.balance * bankRate() * dt;
      if (interest > 0) { S.bank.balance += interest; S.bank.totalInterest += interest; }

      // Red social
      var adRev = S.social.followers * socialAdRate() * dt;
      if (adRev > 0) addCash(adRev);
      var growth = S.social.followers * followerGrowthRate() * dt;
      if (growth > 0) S.social.followers += growth;

      // Botnet
      var coins = botCoinRate() * dt;
      if (coins > 0) addCoins(coins);
    }

    // Energía
    S.currencies.energy = Math.min(maxEnergy(), S.currencies.energy + energyRegen() * dt);

    // Deuda
    if (S.bank.loanDebt > 0) S.bank.loanDebt += S.bank.loanDebt * 0.00005 * dt;

    // Precio NovaCoin
    stepCoinPrice(dtMs);

    // Reloj de eventos
    var now = Sec.now();
    if (!S.events.nextMalwareAt) S.events.nextMalwareAt = now + 90000;
    if (now >= S.events.nextMalwareAt) {
      S.events.nextMalwareAt = now + (150000 + Math.random() * 200000);
      emit('malware');
    }
    if (!S.events.nextAdAt) S.events.nextAdAt = now + 60000;
    if (now >= S.events.nextAdAt) {
      S.events.nextAdAt = now + (60000 + Math.random() * 90000);
      emit('ad');
    }

    S.meta.totalPlayMs += dtMs;
    S.meta.lastSeen = now;
    lastTick = now;
  }

  /* ---------------- offline ---------------- */
  function offline(deltaMs) {
    if (offlineApplied) return 0;
    offlineApplied = true;
    if (Sec.isQuarantined()) return 0;
    deltaMs = Sec.guardNum(deltaMs, 'offline');
    var cap = 8 * 3600 * 1000;
    var real = Math.min(Math.max(0, deltaMs), cap);
    if (real < 60000) return 0;
    var dt = real / 1000 * 0.5; // 50 % de eficiencia
    var gained = { cash: 0, coins: 0, followers: 0, interest: 0 };
    gained.interest = S.bank.balance * bankRate() * dt;
    S.bank.balance += gained.interest;
    gained.cash = S.social.followers * socialAdRate() * dt;
    addCash(gained.cash);
    var g = S.social.followers * followerGrowthRate() * dt;
    S.social.followers += g; gained.followers = g;
    gained.coins = botCoinRate() * dt;
    addCoins(gained.coins);
    S.currencies.energy = Math.min(maxEnergy(), S.currencies.energy + maxEnergy() * 0.3);
    S.stats.offlineSessions++;
    emit('offline', gained);
    return real;
  }

  /* ---------------- reinicio de formato (prestige) ---------------- */
  function format() {
    var grant = legacyForCoins(S.meta.allTimeCoins) - S.currencies.legacy;
    if (grant <= 0) return { ok: false, why: 'sin-legado' };
    var keep = {
      meta: S.meta, profile: S.profile, settings: S.settings,
      stats: S.stats, achievements: S.achievements, lore: S.lore, objectives: S.objectives, ctf: S.ctf, hardware: S.hardware,
      licenses: S.licenses
    };
    S = fresh();
    // conservar identidad y progreso duro
    S.meta = keep.meta;
    S.meta.formatsDone++;
    S.profile = keep.profile;
    S.settings = keep.settings;
    S.hardware = keep.hardware;
    S.licenses = keep.licenses;
    S.currencies.maxEnergy = maxEnergy();
    S.data.maxMB = dataMaxMB();
    S.stats = keep.stats;
    S.achievements = keep.achievements;
    S.lore = keep.lore;
    S.objectives = keep.objectives;
    S.ctf = keep.ctf || { completed: {}, active: null, reputation: 0, ending: null, evidence: [] };
    S.ctf.active = null;
    S.currencies.legacy = keep.meta.legacy + grant;
    S.meta.legacy = S.currencies.legacy;
    S.bank.price = 12;
    lastTick = Sec.now();
    prevTot = null;
    emit('format', { grant: grant, legacy: S.currencies.legacy });
    return { ok: true, grant: grant };
  }

  /* ---------------- carga / guardado ---------------- */
  function repair(o) {
    if (!o.licenses || typeof o.licenses !== 'object' || Array.isArray(o.licenses)) {
      o.licenses = Object.fromEntries(Object.keys(Cat.SOFTWARE).filter(function (id) { return id !== 'circuit'; }).map(function (id) { return [id, true]; }));
    }
    if (!o.hardware || typeof o.hardware !== 'object') {
      o.hardware = {};
      Cat.HARDWARE.forEach(function (part) {
        if (part.milestone && part.era <= o.meta.era) o.hardware[part.id] = 'installed';
      });
    }
    // Recalcula máximos derivados y sanea valores sueltos
    o.currencies.maxEnergy = 12 + (o.upg['e-max'] || 0) + (o.upg['i-energy'] || 0) + hardwareBonus('energy', o);
    o.currencies.energy = Util.clamp(o.currencies.energy, 0, o.currencies.maxEnergy);
    o.data.maxMB = 2000 + 500 * (o.upg['d-cap'] || 0) + hardwareBonus('disk', o);
    o.data.mb = Util.clamp(o.data.mb, 0, o.data.maxMB);
    o.av.level = o.upg['av-level'] || 0;
    o.av.firewall = o.upg['av-fw'] || 0;
    o.bots.count = o.upg['b-count'] || 0;
    // Backfill defensivo de contadores de asaltos (saves antiguos/dañados)
    if (!isFinite(o.meta.nodesDrained) || o.meta.nodesDrained < 0) o.meta.nodesDrained = (o.stats && o.stats.hacks) || 0;
    if (!isFinite(o.meta.bossesDrained) || o.meta.bossesDrained < 0) o.meta.bossesDrained = 0;
    if (!o.events.nextMalwareAt) o.events.nextMalwareAt = 0;
    if (!o.settings.language) o.settings.language = 'es';
    if (!o.browser) o.browser = { impressions: 0, auto: 0, clicks: 0 };
    if (!o.games) o.games = { pinball: 0, pinballCash: 0, pool: 0, poolWins: 0, minesweeper: { best: { b: 0, i: 0, e: 0 } } };
    if (!o.games.minesweeper) o.games.minesweeper = { best: { b: 0, i: 0, e: 0 } };
    if (!Array.isArray(o.docs)) o.docs = [];
    o.docs.forEach(function (doc) {
      if (!doc || !doc.ctf) return;
      var isOldRadio = doc.id === 'case-main-null-0' && doc.ctf.kind !== 'radio';
      var isOldFingerprint = doc.id === 'case-main-fingerprint-0' && doc.ctf.kind !== 'record';
      if (isOldRadio || isOldFingerprint) {
        doc.id += '-legacy';
        doc.ctf.kind = 'reference';
      }
    });
    if (!o.achievements || typeof o.achievements !== 'object') o.achievements = {};
    if (!isFinite(o.meta.era) || o.meta.era < 0) o.meta.era = 0;
    o.meta.era = Math.min((Cat.ERAS || []).length - 1, Math.floor(o.meta.era));
    if (!o.lore || typeof o.lore !== 'object') o.lore = { read: {} };
    if (!o.lore.read || typeof o.lore.read !== 'object') o.lore.read = {};
    if (!o.objectives || typeof o.objectives !== 'object') o.objectives = { pinned: null };
    if (!o.ctf || typeof o.ctf !== 'object') o.ctf = { completed: {}, active: null, reputation: 0, ending: null, evidence: [] };
    if (!o.ctf.completed || typeof o.ctf.completed !== 'object') o.ctf.completed = {};
    if (!Array.isArray(o.ctf.evidence)) o.ctf.evidence = [];
    o.ctf.reputation = Math.max(0, Number(o.ctf.reputation) || 0);
    if (!o.social.profile) o.social.profile = { mood: '', about: '', music: '', movies: '', heroes: '', looking: '', style: '#123a6e' };
    if (!o.desktopIcons || typeof o.desktopIcons !== 'object') o.desktopIcons = {};
    if (!o.media || typeof o.media !== 'object') o.media = { skin: 'classic', volume: 0.8, currentTrack: 't1', repeat: false, shuffle: false };
    // partidas antiguas con un asalto a medias: rellenar los campos nuevos del roguelite
    if (o.run && typeof o.run === 'object') {
      o.run.modifiers = o.run.modifiers || [];
      o.run.modIds = o.run.modIds || o.run.modifiers.map(function (m) { return m.id; });
      o.run.objective = o.run.objective || null;
      o.run.stats = o.run.stats || { drains: 0, crack: 0, bruteforce: 0, tools: {}, maxTrace: 0 };
      o.run.stats.tools = o.run.stats.tools || {};
      o.run.stats.drains = Number(o.run.stats.drains) || 0;
      o.run.stats.crack = Number(o.run.stats.crack) || 0;
      o.run.stats.bruteforce = Number(o.run.stats.bruteforce) || 0;
      o.run.stats.maxTrace = Number(o.run.stats.maxTrace) || 0;
      o.run.combo = o.run.combo || 0;
      o.run.comboBest = o.run.comboBest || 0;
      o.run.focus = Math.max(0, Math.min(5, Number(o.run.focus) || 0));
      o.run.turn = Math.max(0, Number(o.run.turn) || 0);
      o.run.payloadArmed = !!o.run.payloadArmed;
      (o.run.nodes || []).forEach(function (node) {
        node.iceTurn = Math.max(0, Number(node.iceTurn) || 0);
      });
    }
    return o;
  }

  function loadGame() {
    prevTot = null;
    // la cuarentena es por perfil: releer el flag persistente al entrar en una cuenta
    if (NS.Sec && NS.Sec.reload) NS.Sec.reload();
    var res = NS.Save.load();
    if (res.ok) {
      S = repair(res.state);
      offlineApplied = false;
      lastTick = Sec.now();
      return { ok: true, restored: false };
    }
    if (res.tampered) {
      var backup = NS.Save.loadBackup();
      if (backup) {
        S = repair(backup);
        offlineApplied = false;
        lastTick = Sec.now();
        NS.Save.save(S); // reescribe el guardado bueno por encima del corrupto
        return { ok: true, restored: true };
      }
      // Sin copia válida: partida nueva, en cuarentena
      S = fresh();
      Sec.quarantine('Guardado modificado detectado al cargar');
      lastTick = Sec.now();
      return { ok: true, fresh: true, quarantined: true };
    }
    S = fresh();
    lastTick = Sec.now();
    return { ok: true, fresh: true };
  }

  function newGame() {
    NS.Save.wipe();
    S = fresh();
    lastTick = Sec.now();
    offlineApplied = false;
    prevTot = null;
    emit('reset');
  }

  function saveNow() {
    if (!S || Sec.isQuarantined()) return false;
    S.meta.lastSeen = Sec.now();
    return NS.Save.save(S);
  }

  /* ---------------- acceso ---------------- */
  function get() { return S; }
  function snapshot() { return Util.deepCopy(S); }

  /* Verificador de integridad en memoria: detecta manipulación
     directa del estado (p.ej. vía consola) y dispara cuarentena. */
  function verify() {
    if (!S || Sec.isQuarantined()) return true;
    var c = S.currencies;
    var bad = function (v) { return typeof v !== 'number' || !isFinite(v) || v < 0; };
    var ok = true;
    if (bad(c.cash) || bad(c.novaCoins) || bad(c.xp) || bad(c.energy) || bad(c.level)) ok = false;
    if (c.level < 1) ok = false;
    if (c.energy > maxEnergy() + 0.5) ok = false;
    if (bad(S.bank.balance) || bad(S.bank.loanDebt)) ok = false;
    if (S.bank.price < 4 || S.bank.price > 62 || !isFinite(S.bank.price)) ok = false;
    if (bad(S.data.mb) || S.data.mb > S.data.maxMB + 0.5) ok = false;
    if (bad(S.social.followers) || bad(S.bots.count)) ok = false;
    Object.keys(S.inventory.tools).forEach(function (k) {
      if (bad(S.inventory.tools[k])) ok = false;
    });
    Object.keys(S.upg).forEach(function (k) {
      var v = S.upg[k];
      if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 100000 || Math.floor(v) !== v) ok = false;
    });
    if (S.run) {
      var r = S.run;
      if (bad(r.trace) || r.trace > 100 || bad(r.loot.data) || bad(r.loot.cash)) ok = false;
    }
    // Ledger anti-crecimiento PROPORCIONAL: el umbral escala con lo que el propio
    // juego puede generar de forma legítima (intereses + publicidad + venta de
    // todo el disco + NovaClick + préstamos + venta de NovaCoins).
    var dtS = 2.5;
    var cont = (S.bank.balance * bankRate() + S.social.followers * socialAdRate()) * dtS * 5;
    var lumpy = S.data.maxMB * dataPrice() * 1.5;
    var click = (S.browser.impressions || 0) * 0.04 * Math.pow(2, S.browser.cpmLvl || 0);
    var loans = S.bank.loanDebt * 0.25;
    var coinSell = S.currencies.novaCoins * S.bank.price;
    var expected = cont + lumpy + click + loans + coinSell + 30000;
    var tot = S.currencies.cash + S.bank.balance;
    if (prevTot !== null && tot - prevTot > expected) ok = false;
    prevTot = tot;
    if (!ok) Sec.quarantine('Estado manipulado en memoria (valores inválidos)');
    return ok;
  }

  /* ---------------- estado inicial ---------------- */
  S = fresh();

  NS.State = Sec.sealApi({
    fresh: fresh, get: get, snapshot: snapshot, on: on, verify: verify,
    tick: tick, offline: offline, loadGame: loadGame, newGame: newGame, saveNow: saveNow,
    addCash: addCash, spendCash: spendCash, addCoins: addCoins, spendCoins: spendCoins,
    addXP: addXP, addEnergy: addEnergy, spendEnergy: spendEnergy,
    addFollowers: addFollowers, addDataMB: addDataMB, sellDataMB: sellDataMB,
    buyUpgrade: buyUpgrade, buyImplant: buyImplant, buyTool: buyTool, useTool: useTool, claimAchievement: claimAchievement,
    upgradeEra: upgradeEra, eraUpgradeStatus: eraUpgradeStatus, markLoreRead: markLoreRead,
    hardwarePrice: hardwarePrice, orderHardware: orderHardware, installHardware: installHardware, hardwareForEra: hardwareForEra, availableHardware: availableHardware, hardwareTier: hardwareTier,
    hasApp: hasApp, installApp: installApp,
    browserDelay: function () { return 225 - hardwareBonus('speed', S); },
    pinObjective: pinObjective, unpinObjective: unpinObjective,
    loanTake: loanTake, loanRepay: loanRepay,
    deposit: deposit, withdraw: withdraw,
    buyCoins: buyCoins, sellCoins: sellCoins, makePost: makePost, postCooldownRemaining: postCooldownRemaining, format: format,
    bankRate: bankRate, socialAdRate: socialAdRate, followerGrowthRate: followerGrowthRate,
    botCoinRate: botCoinRate, energyRegen: energyRegen, maxEnergy: maxEnergy,
    dataPrice: dataPrice, dataMaxMB: dataMaxMB, botCount: botCount,
    xpForLevel: xpForLevel, incomeMult: incomeMult
  });
})();
