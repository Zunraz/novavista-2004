/* ============================================================
   NovaVista 2004 — NovaPinball
   Física robusta: flippers con colisión de segmento en movimiento,
   lanzador lateral (plunger), túneles, slingshots, dianas y
   bumpers. 50 puntos = 1 $ al acabar.
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;

  var W = 360, H = 560;
  var cv, ctx;
  var raf = null;
  var running = false;

  var ball = null;
  var score = 0;
  var ballsLeft = 3;
  var gameOver = false;
  var lastTime = 0;
  var flipperL = false, flipperR = false;
  var charging = false;
  var launcher = 0;
  var waiting = false;       // bola en el lanzador lateral
  var targetFlash = 0;       // parpadeo de dianas al golpearlas
  var chargeDisplay, statusDisplay, fieldBackground, fieldMaterial;
  var leftAngle, rightAngle, ballSave, saverUsed, combo, comboTime, targetsHit;
  var bumperFlash = [];
  var lamps = new Set();
  var circuits = 0;
  var prize = 0;
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }

  var BALL_R = 8;
  var GRAV = 1500;

  // Geometría del campo
  var WALL_TOP = 8, WALL_SIDE = 14;
  var BOTTOM_Y = H - 58;             // paredes inferiores (flanquean el desagüe)
  var DRAIN_Y = H - 40;              // por debajo = bola perdida
  var GAP_HALF = 52;                 // media anchura del desagüe central
  var CRADLE = { x: W - 26, y: H - 46 };  // lanzador lateral (plunger)

  var FL_PIV_L = { x: 85, y: H - 70 };
  var FL_PIV_R = { x: W - 85, y: H - 70 };
  var FL_LEN = 74;
  var FL_THICK = 13;
  var FL_REST = -0.32, FL_UP = -1.02;
  var FL_SPEED = 12;

  var BUMPERS = [
    { x: W * 0.25, y: 150, r: 17 },
    { x: W * 0.50, y: 105, r: 17 },
    { x: W * 0.75, y: 150, r: 17 },
    { x: W * 0.38, y: 215, r: 15 },
    { x: W * 0.62, y: 215, r: 15 }
  ];
  // slingshots: propulsores inclinados sobre los flippers
  var SLINGS = [
    { x: 58, y: H - 128, r: 14, dx: 1, dy: -0.9 },
    { x: W - 58, y: H - 128, r: 14, dx: -1, dy: -0.9 }
  ];
  // dianas que activan el rescate de bola
  var TARGETS = [
    { x: W * 0.5 - 34, y: 195, r: 10 },
    { x: W * 0.5 + 34, y: 195, r: 10 }
  ];
  // túnel: entrada arriba a la izquierda, salida a la derecha
  var TUNNEL = { in: { x: 60, y: 92, r: 15 }, out: { x: W - 46, y: 320, r: 14 } };

  function newGame() {
    lamps.clear();
    circuits = 0;
    score = 0; ballsLeft = 3; gameOver = false; launcher = 0; charging = false;
    prize = 0;
    combo = 0; comboTime = 0; targetsHit = 0; targetFlash = 0; bumperFlash = [];
    leftAngle = FL_REST; rightAngle = Math.PI - FL_REST;
    resetBall();
  }

  function resetBall() {
    ballSave = 0; saverUsed = false;
    launcher = 0; charging = false;
    waiting = true;
    ball = { x: CRADLE.x, y: CRADLE.y, vx: 0, vy: 0, r: BALL_R, m: 64 };
  }

  function addScore(n) {
    combo = Math.min(5, combo + 1);
    comboTime = 2.4;
    score += n * combo;
    NS.Audio.tick();
  }

  /* -------- entrada -------- */
  function playing() { return cv && cv.closest('.window.focused') && !document.hidden && !Util.$('.modal-overlay, dialog[open]'); }
  function clearInput() { flipperL = false; flipperR = false; charging = false; }

  function onKeyDown(e) {
    if (!running || !playing() || gameOver || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { e.preventDefault(); if (!flipperL) NS.Audio.flip(); flipperL = true; }
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { e.preventDefault(); if (!flipperR) NS.Audio.flip(); flipperR = true; }
    if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); chargeLaunch(); }
  }
  function onKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') flipperL = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') flipperR = false;
    if (e.key === ' ' && charging) {
      if (playing()) { e.preventDefault(); releaseLaunch(); }
      else clearInput();
    }
  }
  function chargeLaunch() { if (gameOver || !waiting) return; charging = true; }
  function releaseLaunch() {
    if (!charging) return;
    charging = false;
    if (!waiting || !ball || gameOver) return;
    if (launcher > 5) {
      ball.vy = -(500 + launcher * 6.4);
      ball.vx = -60;                     // hacia el centro del campo
      waiting = false;
      ballSave = saverUsed ? 0 : 6;
      launcher = 0;
      NS.Audio.launch();
    }
  }

  /* -------- colisión de flipper (segmento en movimiento) --------
     Resuelve el problema de la bola que atraviesa: empuja la bola
     fuera del segmento y aplica la velocidad del punto de impacto. */
  function flipperCollide(ball, pivot, angle, len, angularSpeed) {
    var ex = pivot.x + Math.cos(angle) * len;
    var ey = pivot.y + Math.sin(angle) * len;
    var dx = ex - pivot.x, dy = ey - pivot.y;
    var L2 = dx * dx + dy * dy || 1;
    var t = Util.clamp(((ball.x - pivot.x) * dx + (ball.y - pivot.y) * dy) / L2, 0, 1);
    var cx = pivot.x + t * dx, cy = pivot.y + t * dy;
    var rx = ball.x - cx, ry = ball.y - cy;
    var d = Math.sqrt(rx * rx + ry * ry);
    var minD = ball.r + FL_THICK / 2;
    if (d >= minD || d < 0.001) return false;
    // empujar fuera del segmento
    var nx = rx / d, ny = ry / d;
    ball.x = cx + nx * minD;
    ball.y = cy + ny * minD;
    // impulso: rebote + velocidad del punto del flipper (si se está moviendo)
    var rel = t * len;
    var vxTip = -Math.sin(angle) * angularSpeed * rel;
    var vyTip = Math.cos(angle) * angularSpeed * rel;
    var approach = (ball.vx - vxTip) * nx + (ball.vy - vyTip) * ny;
    if (approach < 0) {
      ball.vx -= 1.65 * approach * nx;
      ball.vy -= 1.65 * approach * ny;
      if (vyTip < -60) { score += 10; NS.Audio.flip(); }
    }
    return true;
  }

  /* -------- física -------- */
  function step(dt) {
    if (gameOver || !ball) return;
    var prevLeft = leftAngle, prevRight = rightAngle;
    var cap = FL_SPEED * dt;
    leftAngle += Util.clamp((flipperL ? FL_UP : FL_REST) - leftAngle, -cap, cap);
    rightAngle += Util.clamp(Math.PI - (flipperR ? FL_UP : FL_REST) - rightAngle, -cap, cap);

    // cuna del lanzador lateral
    if (waiting) {
      ball.x = CRADLE.x; ball.y = CRADLE.y; ball.vx = 0; ball.vy = 0;
      if (charging) launcher = Math.min(100, launcher + dt * 160);
      return;
    }

    ballSave = Math.max(0, ballSave - dt);
    comboTime = Math.max(0, comboTime - dt);
    if (!comboTime) combo = 0;
    ball.vy += GRAV * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    // techo y paredes laterales
    if (ball.x - ball.r < WALL_SIDE) { ball.x = WALL_SIDE + ball.r; ball.vx = Math.abs(ball.vx) * 0.8; }
    else if (ball.x + ball.r > W - WALL_SIDE) { ball.x = W - WALL_SIDE - ball.r; ball.vx = -Math.abs(ball.vx) * 0.8; }
    if (ball.y - ball.r < WALL_TOP) { ball.y = WALL_TOP + ball.r; ball.vy = Math.abs(ball.vy) * 0.8; }

    // paredes inferiores a los lados del desagüe
    var side = ball.x < W / 2 ? 1 : -1;
    var distance = Math.min(ball.x, W - ball.x);
    var rail = 403 + distance * 0.77;
    if (distance < W / 2 - GAP_HALF && ball.y + ball.r > rail && ball.y < BOTTOM_Y) {
      ball.y = rail - ball.r;
      var toward = ball.vy - ball.vx * 0.77 * side;
      if (toward > 0) {
        ball.vy -= toward * 0.87;
        ball.vx += toward * 0.67 * side;
      }
    }

    // bumpers
    for (var i = 0; i < BUMPERS.length; i++) {
      var b = BUMPERS[i];
      var bdx = ball.x - b.x, bdy = ball.y - b.y;
      var bd = Math.sqrt(bdx * bdx + bdy * bdy);
      if (bd > 0.001 && bd < b.r + ball.r) {
        var bnx = bdx / bd, bny = bdy / bd;
        ball.x = b.x + bnx * (b.r + ball.r + 1);
        ball.y = b.y + bny * (b.r + ball.r + 1);
        ball.vx += bnx * 340; ball.vy += bny * 340;
        bumperFlash[i] = 0.18;
        addScore(25);
        lamps.add(i);
        if (lamps.size === BUMPERS.length) {
          lamps.clear();
          circuits++;
          score += 500;
          NS.Audio.ding();
          NS.UI.toast('NovaPinball', tr('¡Cinco luces! +500 puntos', 'Five lights! +500 points'), 'good', 'ic-pinball');
        }
        NS.Audio.bump();
      }
    }

    // slingshots
    for (var s = 0; s < SLINGS.length; s++) {
      var sl = SLINGS[s];
      var sdx = ball.x - sl.x, sdy = ball.y - sl.y;
      var sd = Math.sqrt(sdx * sdx + sdy * sdy);
      if (sd > 0.001 && sd < sl.r + ball.r) {
        var nx = sdx / sd, ny = sdy / sd;
        ball.x = sl.x + nx * (sl.r + ball.r + 1);
        ball.y = sl.y + ny * (sl.r + ball.r + 1);
        if (ball.vx * nx + ball.vy * ny <= 0) {
          ball.vx = sl.dx * Math.max(330, Math.abs(ball.vx) * 0.65);
          ball.vy = sl.dy * 430;
          addScore(10);
          NS.Audio.kick();
        }
      }
    }

    // dianas
    for (var tg = 0; tg < TARGETS.length; tg++) {
      var t = TARGETS[tg];
      var tdx = ball.x - t.x, tdy = ball.y - t.y;
      var td = Math.sqrt(tdx * tdx + tdy * tdy);
      if (td > 0.001 && td < t.r + ball.r) {
        ball.x = t.x + (tdx / td) * (t.r + ball.r + 1);
        ball.y = t.y + (tdy / td) * (t.r + ball.r + 1);
        ball.vx *= 0.9; ball.vy *= 0.9;
        targetsHit |= 1 << tg;
        addScore(15);
        if (targetsHit === 3) {
          score += 150;
          targetsHit = 0;
          ballSave = 6;
        }
        targetFlash = 0.35;
        NS.Audio.ding();
      }
    }

    // túnel (scoop): entra arriba, sale abajo a la derecha
    var tin = TUNNEL.in;
    var tdx2 = ball.x - tin.x, tdy2 = ball.y - tin.y;
    if (Math.sqrt(tdx2 * tdx2 + tdy2 * tdy2) < tin.r + ball.r) {
      ball.x = TUNNEL.out.x;
      ball.y = TUNNEL.out.y;
      ball.vx = -290; ball.vy = 140;
      addScore(15);
      NS.Audio.whoosh();
    }

    // flippers (colisión de segmento en movimiento)
    flipperCollide(ball, FL_PIV_L, leftAngle, FL_LEN, (leftAngle - prevLeft) / dt);
    flipperCollide(ball, FL_PIV_R, rightAngle, FL_LEN, (rightAngle - prevRight) / dt);

    // límite de velocidad: evita túneles a altísima velocidad
    var sp = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
    if (sp > 1250) { ball.vx *= 1250 / sp; ball.vy *= 1250 / sp; }

    // desagüe
    if (ball.y > DRAIN_Y) {
      if (ballSave > 0) {
        resetBall();
        saverUsed = true;
        NS.Audio.whoosh();
        return;
      }
      ballsLeft--;
      NS.Audio.error();
      if (ballsLeft <= 0) {
        gameOver = true;
        ball = null;
        prize = settleScore();
        NS.Audio.shutdown();
        renderOverlay();
      } else {
        combo = 0; comboTime = 0;
        resetBall();
      }
    }
  }

  /* -------- dibujo -------- */
  function draw() {
    if (!ctx) return;
    var art = NS.Art.arcade();
    if (fieldMaterial !== art) {
      fieldMaterial = art;
      fieldBackground = ctx.createLinearGradient(0, 0, W, H);
      fieldBackground.addColorStop(0, art.pinball ? art.pinball.top : art.road);
      fieldBackground.addColorStop(.58, art.pinball ? art.pinball.middle : art.shadow);
      fieldBackground.addColorStop(1, art.pinball ? art.pinball.bottom : art.ground);
    }
    ctx.fillStyle = fieldBackground;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#78cfc247';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(45, 70);
    ctx.lineTo(45, 245);
    ctx.lineTo(113, 313);
    ctx.lineTo(W / 2, 313);
    ctx.lineTo(W / 2, 419);
    ctx.moveTo(W - 45, 70);
    ctx.lineTo(W - 45, 245);
    ctx.lineTo(W - 113, 313);
    ctx.lineTo(W / 2, 313);
    ctx.moveTo(75, 348);
    ctx.lineTo(75, 375);
    ctx.lineTo(126, 419);
    ctx.moveTo(W - 75, 348);
    ctx.lineTo(W - 75, 375);
    ctx.lineTo(W - 126, 419);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, 313, 24, 0, Math.PI * 2);
    ctx.arc(W / 2, 313, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = art.pinball ? art.pinball.rail : art.rail;
    ctx.lineWidth = 3;
    ctx.strokeRect(WALL_SIDE, WALL_TOP, W - WALL_SIDE * 2, BOTTOM_Y - WALL_TOP);
    ctx.beginPath();
    ctx.moveTo(WALL_SIDE, 414);
    ctx.lineTo(W / 2 - GAP_HALF, BOTTOM_Y);
    ctx.moveTo(W - WALL_SIDE, 414);
    ctx.lineTo(W / 2 + GAP_HALF, BOTTOM_Y);
    ctx.stroke();

    // zona de desagüe
    ctx.fillStyle = '#060a20';
    ctx.fillRect(W / 2 - GAP_HALF, BOTTOM_Y, GAP_HALF * 2, H - BOTTOM_Y);
    ctx.strokeStyle = '#8a3a2a';
    ctx.strokeRect(W / 2 - GAP_HALF, BOTTOM_Y, GAP_HALF * 2, H - BOTTOM_Y);

    // túnel: entrada + salida + línea
    ctx.strokeStyle = 'rgba(120,200,255,.4)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(TUNNEL.in.x, TUNNEL.in.y);
    ctx.lineTo(TUNNEL.out.x, TUNNEL.out.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#0e2a4a';
    ctx.beginPath(); ctx.arc(TUNNEL.in.x, TUNNEL.in.y, TUNNEL.in.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7fc4ff'; ctx.stroke();
    ctx.fillStyle = '#7fc4ff';
    ctx.font = 'bold 11px Tahoma'; ctx.textAlign = 'center';
    ctx.fillText(NS.I18n && NS.I18n.get() === 'en' ? 'TUNNEL' : 'TÚNEL', TUNNEL.in.x, TUNNEL.in.y + 4);
    ctx.fillStyle = '#0e2a4a';
    ctx.beginPath(); ctx.arc(TUNNEL.out.x, TUNNEL.out.y, TUNNEL.out.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7fc4ff'; ctx.stroke();

    // bumpers
    BUMPERS.forEach(function (b, i) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = bumperFlash[i] > 0 ? '#fff0b0' : (art.pinball ? art.pinball.bumper : art.accent);
      ctx.fill();
      ctx.strokeStyle = '#7a1c1c';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = lamps.has(i) ? '#91ffca' : '#ffe08a';
      ctx.fill();
      if (lamps.has(i)) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#91ffca';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });

    // slingshots
    SLINGS.forEach(function (sl) {
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.r, 0, Math.PI * 2);
      ctx.fillStyle = '#d6a83f';
      ctx.fill();
      ctx.strokeStyle = '#6a4a10';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.x + sl.dx * sl.r * 1.4, sl.y + sl.dy * sl.r * 1.4);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // dianas
    var flash = targetFlash > 0;
    TARGETS.forEach(function (t, i) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fillStyle = (targetsHit & (1 << i)) ? '#8ffacf' : flash ? '#ffe08a' : '#e8e2d0';
      ctx.fill();
      ctx.strokeStyle = '#8a8262';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8a8262';
      ctx.font = 'bold 10px Tahoma';
      ctx.textAlign = 'center';
      ctx.fillText(i + 1, t.x, t.y + 3);
    });

    // flippers
    var flipperColor = art.pinball ? art.pinball.flipper : art.accent;
    drawFlipper(FL_PIV_L, leftAngle, flipperColor);
    drawFlipper(FL_PIV_R, rightAngle, flipperColor);

    // lanzador lateral
    ctx.strokeStyle = '#2a4a8a';
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 32, H - 120, 14, 78);
    if (waiting) {
      ctx.fillStyle = '#d6a83f';
      ctx.fillRect(W - 31, H - 42 - launcher * 0.9, 12, 6);
    }

    // bola
    if (ball) {
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fillStyle = '#f8f8f8';
      ctx.fill();
      ctx.strokeStyle = '#888';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ball.x - 2, ball.y - 2, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }

    // HUD
    ctx.fillStyle = '#9ec5f5';
    ctx.font = 'bold 16px Tahoma';
    ctx.textAlign = 'left';
    ctx.fillText((NS.I18n && NS.I18n.get() === 'en' ? 'SCORE: ' : 'PUNTOS: ') + Math.floor(score), 16, 28);
    ctx.textAlign = 'right';
    ctx.fillText((NS.I18n && NS.I18n.get() === 'en' ? 'BALLS: ' : 'BOLAS: ') + ballsLeft, W - 16, 28);
    if (charging && waiting) {
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(W / 2 - 50, H - 26, launcher, 8);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(W / 2 - 50, H - 26, 100, 8);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '11px Tahoma';
      ctx.fillText(tr('SUELTA PARA LANZAR', 'RELEASE TO LAUNCH'), W / 2, H - 34);
    } else if (waiting) {
      ctx.fillStyle = '#9ec5f5';
      ctx.textAlign = 'center';
      ctx.font = '11px Tahoma';
      ctx.fillText(tr('MANTÉN LANZAR O ESPACIO', 'HOLD LAUNCH OR SPACE'), W / 2, H - 34);
    }
    if (gameOver) return;
    var status = combo > 1 ? '×' + combo + ' ' + tr('racha', 'combo')
      : ballSave > 0 ? tr('Rescate de bola', 'Ball save') + ' · ' + Math.ceil(ballSave) + ' s'
      : tr('Enciende las dos dianas', 'Light both targets');
    if (statusDisplay.textContent !== status) statusDisplay.textContent = status;
    chargeDisplay.value = launcher;
  }

  function drawFlipper(pivot, angle, color) {
    var e = { x: pivot.x + Math.cos(angle) * FL_LEN, y: pivot.y + Math.sin(angle) * FL_LEN };
    ctx.strokeStyle = color;
    ctx.lineWidth = FL_THICK;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(e.x, e.y);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function renderOverlay() {
    if (!cv) return;
    var box = Util.$('#pinball-overlay');
    if (box) {
      box.innerHTML = '';
      box.classList.remove('hidden');
      box.appendChild(Util.el('div', { class: 'pin-over-title', text: tr('PARTIDA FINALIZADA', 'GAME OVER') }));
      box.appendChild(Util.el('div', { class: 'pin-over-score', text: Math.floor(score) + tr(' puntos', ' points') }));
      if (prize) box.appendChild(Util.el('p', { text: tr('Premio ingresado · ', 'Prize deposited · ') + Util.fmtMoney(prize) }));
      var again = Util.el('button', { class: 'xp-btn primary', text: tr('Jugar otra vez', 'Play again') });
      again.addEventListener('click', function () {
        box.classList.add('hidden');
        newGame();
      });
      box.appendChild(again);
      again.focus();
    }
  }

  function settleScore() {
    var games = NS.State.get().games;
    var cash = Math.floor(score / 50);
    if (cash > 0) {
      NS.State.addCash(cash);
      games.pinballCash = (games.pinballCash || 0) + cash;
      NS.Taskbar.updateMoney();
    }
    games.pinball = Math.max(games.pinball || 0, Math.floor(score));
    games.pinCircuits = Math.max(games.pinCircuits || 0, circuits);
    NS.State.saveNow();
    return cash;
  }

  function loop(ts) {
    if (!running) return;
    var dt = Util.clamp((ts - lastTime) / 1000, 0.001, 0.033);
    lastTime = ts;
    if (playing()) {
      var steps = Math.max(1, Math.ceil(dt * 240));
      for (var i = 0; i < steps; i++) step(dt / steps);
      if (targetFlash > 0) targetFlash -= dt;
      bumperFlash = bumperFlash.map(function (flash) { return Math.max(0, flash - dt); });
      draw();
    } else {
      clearInput();
    }
    raf = requestAnimationFrame(loop);
  }

  function startGame() {
    if (running) return;
    running = true;
    lastTime = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function holdButton(button, press, release, cancel) {
    button.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 || !playing()) return;
      button.setPointerCapture(event.pointerId);
      press();
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('lostpointercapture', cancel);
    button.addEventListener('pointercancel', cancel);
  }

  function render(body) {
    body.innerHTML = '';
    body.className = 'app-pad pin-root';

    var wrap = Util.el('div', { class: 'pin-layout' });
    var stage = Util.el('div', { class: 'pin-stage' });
    cv = Util.el('canvas', { width: W, height: H, tabindex: '0', 'aria-label': tr('Mesa NovaPinball', 'NovaPinball table') });
    try { ctx = cv.getContext('2d'); } catch (e) { ctx = null; }
    fieldMaterial = null;
    var overlay = Util.el('div', { class: 'pin-overlay hidden', id: 'pinball-overlay' });
    stage.append(cv, overlay);
    var side = Util.el('div', { class: 'pin-console' });
    var bL = Util.el('button', { class: 'xp-btn pin-left', text: '◀', 'aria-label': tr('Flipper izquierdo', 'Left flipper') });
    var bR = Util.el('button', { class: 'xp-btn pin-right', text: '▶', 'aria-label': tr('Flipper derecho', 'Right flipper') });
    var launch = Util.el('button', { class: 'xp-btn primary pin-launch', text: tr('Lanzar', 'Launch') });
    function leftOff() { flipperL = false; }
    function rightOff() { flipperR = false; }
    holdButton(bL, function () { flipperL = true; NS.Audio.flip(); }, leftOff, leftOff);
    holdButton(bR, function () { flipperR = true; NS.Audio.flip(); }, rightOff, rightOff);
    holdButton(launch, chargeLaunch, function () {
      if (launcher <= 5 && charging) launcher = 35;
      releaseLaunch();
    }, function () { charging = false; });
    launch.addEventListener('click', function (event) {
      if (event.detail !== 0 || !waiting || !playing()) return;
      chargeLaunch();
      launcher = 55;
      releaseLaunch();
    });
    chargeDisplay = Util.el('progress', { max: '100', value: '0', 'aria-label': tr('Potencia de lanzamiento', 'Launch power') });
    statusDisplay = Util.el('p', { class: 'pin-status' });
    side.append(
      Util.el('div', { class: 'pin-controls' }, [bL, launch, bR]),
      chargeDisplay, statusDisplay,
      Util.el('div', { class: 'cfg-sub', id: 'pin-lamps' }),
      Util.el('div', { class: 'cfg-sub', id: 'pin-best' }),
      Util.el('p', { class: 'cfg-sub', text: tr('← y → mueven los flippers. Mantén Espacio o Lanzar para cargar. Dos dianas otorgan 150 puntos y rescate de bola. Cada 50 puntos ganas $1.', '← and → move the flippers. Hold Space or Launch to charge. Light both targets for 150 points and ball save. Earn $1 per 50 points.') })
    );
    wrap.append(stage, side);
    body.appendChild(wrap);

    if (!running) newGame();
    else if (gameOver) renderOverlay();
    tick();
    draw();
    startGame();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
  }

  function tick() {
    var lights = Util.$('#pin-lamps');
    if (lights) lights.textContent = tr('Enciende los cinco rebotes · ', 'Light all five bumpers · ') + lamps.size + '/5 · +500';
    var best = Util.$('#pin-best');
    if (best) best.textContent = tr('Récord: ', 'Best: ') + (NS.State.get().games.pinball || 0) + tr(' puntos', ' points');
  }

  NS.Apps.register({
    id: 'pinball', title: 'NovaPinball', icon: 'ic-pinball',
    desktop: true, w: 600, h: 600, minW: 520, minH: 500,
    render: render, tick: tick,
    onClose: function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      clearInput();
      if (score > 0 && !gameOver) {
        var cash = settleScore();
        if (cash > 0) {
          NS.UI.toast('NovaPinball', tr('Premio ingresado · ', 'Prize deposited · ') + Util.fmtMoney(cash), 'good', 'ic-pinball');
        }
      }
    }
  });
  NS.Pinball = { _test: { newGame: newGame, step: step, charge: chargeLaunch, release: releaseLaunch, getState: function () {
    return { score: score, ballsLeft: ballsLeft, waiting: waiting, gameOver: gameOver, ball: ball };
  } } };
})();
