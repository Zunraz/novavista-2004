/* Circuito Nova: a local arcade sprint and a benchmark for installed hardware. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  var viewWidth = 480, viewHeight = 300, roadWidth = 146;
  var run, dispose;
  var driverColors = ['#ef8c63', '#c4a4ff', '#f0d477', '#66c4e6', '#e77fa4'];
  var turns = [[285, 2080], [285, 1830], [570, 1550], [570, 1270], [342, 1020], [342, 788], [655, 520], [655, 283], [815, 65]];
  var route = [{ x: turns[0][0], y: turns[0][1], at: 0 }];

  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function mix(a, b, t) { return a + (b - a) * t; }

  // Sample the rounded route once for both the painted road and the car positions.
  function spline(a, b, c, d, t) {
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
      + (3 * b - a - 3 * c + d) * t * t * t);
  }
  turns.slice(1).forEach(function (end, index) {
    var before = turns[Math.max(0, index - 1)], start = turns[index];
    var after = turns[Math.min(turns.length - 1, index + 2)];
    for (var i = 1; i <= 12; i++) {
      var t = i / 12;
      var x = spline(before[0], start[0], end[0], after[0], t);
      var y = spline(before[1], start[1], end[1], after[1], t);
      var previous = route[route.length - 1];
      route.push({ x: x, y: y, at: previous.at + Math.hypot(x - previous.x, y - previous.y) });
    }
  });
  var finishAt = route[route.length - 1].at - 40;
  var startAt = 50;

  function position(distance, lane) {
    var index = route.findIndex(function (point) { return point.at > distance; });
    if (index < 1) index = distance < 0 ? 1 : route.length - 1;
    var a = route[index - 1], b = route[index];
    var angle = Math.atan2(b.y - a.y, b.x - a.x);
    var t = U.clamp((distance - a.at) / (b.at - a.at), 0, 1);
    return { x: mix(a.x, b.x, t) - Math.sin(angle) * lane, y: mix(a.y, b.y, t) + Math.cos(angle) * lane, angle: angle };
  }

  function profile() {
    var gpu = NS.State.hardwareTier('gpu'), ram = NS.State.hardwareTier('ram');
    var drive = NS.State.hardwareTier('drive'), cpu = NS.State.hardwareTier('cpu');
    var width = [192, 320, 480, 720, 960][gpu];
    return {
      fps: [4, 12, 24, 45, 60][gpu], width: width, height: width * 5 / 8,
      density: [1, 3, 5, 7, 10][ram],
      loadMs: [950, 680, 420, 120, 0][drive],
      ahead: [110, 150, 210, 390, 510][drive],
      rivals: cpu + 1
    };
  }

  var random = U.mulberry32(9045);
  var blocks = Array.from({ length: Math.ceil(finishAt / 135) }, function (_, index) {
    var at = index * 135;
    var objects = Array.from({ length: 10 }, function (_, i) {
      var side = i % 2 ? -1 : 1;
      var place = position(at + 12 + Math.floor(i / 2) * 24, side * (107 + (i % 3) * 30 + random() * 9));
      return {
        x: place.x, y: place.y, angle: place.angle + Math.PI / 2,
        type: ['building', 'tree', 'building', 'lamp', 'tree', 'building', 'lamp', 'tree', 'building', 'lamp'][i],
        size: 14 + random() * 16, color: ['#49666a', '#4e616d', '#655c70', '#506479'][Math.floor(random() * 4)]
      };
    });
    return { at: at, objects: objects };
  });

  function createRun() {
    var spec = profile();
    return {
      spec: spec, clock: 0, countdown: 2.5, playing: true, speed: 0, distance: startAt, lane: 0, impact: 0,
      requests: new Map(), visibleObjects: 0, rank: 1,
      opponents: Array.from({ length: spec.rivals }, function (_, i) {
        return { at: startAt - 9 - i * 19, lane: [-43, 43, 0][i % 3], speed: [232, 245, 220, 252, 227][i], color: driverColors[i] };
      })
    };
  }

  function stream(race) {
    blocks.forEach(function (block, index) {
      if (block.at <= race.distance + race.spec.ahead && block.at >= race.distance - 195 && !race.requests.has(index)) {
        race.requests.set(index, race.clock * 1000 + race.spec.loadMs);
      }
    });
  }

  function step(race, seconds, inputs) {
    if (!race.playing) return false;
    if (race.countdown > 0) {
      race.countdown = Math.max(0, race.countdown - seconds);
      return false;
    }
    race.clock += seconds;
    var steer = Number(inputs.has('right')) - Number(inputs.has('left'));
    var throttle = inputs.has('gas'), brake = inputs.has('brake');
    var targetSpeed = brake ? 0 : throttle ? 340 : 0;
    var acceleration = brake ? 570 : throttle ? 190 : 95;
    race.speed += U.clamp(targetSpeed - race.speed, -acceleration * seconds, acceleration * seconds);
    var laneSpeed = 100 + race.speed * 0.24;
    race.lane = U.clamp(race.lane + steer * laneSpeed * seconds, -50, 50);
    race.impact = Math.max(0, race.impact - seconds);
    race.opponents.forEach(function (car, index) {
      var speed = car.speed + Math.sin(car.at / 175 + index) * 25;
      car.at = Math.min(finishAt, car.at + speed * seconds);
      var gap = car.at - race.distance;
      if (gap > 0 && gap < 28 && Math.abs(car.lane - race.lane) < 20 && race.speed > speed) {
        if (!race.impact) NS.Audio.bump();
        race.impact = 0.3;
        race.speed = speed * 0.76;
      }
    });
    race.distance = Math.min(finishAt, race.distance + race.speed * seconds);
    race.rank = 1 + race.opponents.filter(function (car) { return car.at >= race.distance; }).length;
    if (race.distance < finishAt) return false;
    race.playing = false;
    return true;
  }

  function track(ctx, art) {
    ctx.beginPath();
    route.forEach(function (point, index) {
      if (index) ctx.lineTo(point.x, point.y);
      else ctx.moveTo(point.x, point.y);
    });
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = art.rail;
    ctx.lineWidth = roadWidth + 18;
    ctx.stroke();
    ctx.strokeStyle = art.road;
    ctx.lineWidth = roadWidth;
    ctx.stroke();
    ctx.strokeStyle = art.line;
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 15]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function streetObject(ctx, object, polished) {
    var size = object.size;
    ctx.save();
    ctx.translate(object.x, object.y);
    ctx.rotate(object.angle);
    ctx.fillStyle = '#10212c55';
    ctx.fillRect(-size * 0.45, 0, size * 1.35, size * 0.76);
    if (object.type === 'building') {
      ctx.fillStyle = '#263d4c';
      ctx.fillRect(-size, -size, size * 2.04, size * 1.55);
      ctx.fillStyle = object.color;
      ctx.fillRect(-size, -size, size * 1.83, size * 1.34);
      ctx.fillStyle = polished ? '#a4c0bf' : '#718884';
      ctx.fillRect(-size + 4, -size + 4, size * 1.57, 2);
      if (polished) {
        ctx.fillStyle = '#53656d';
        ctx.fillRect(-size * .40, -size * .77, size * .72, size * .62);
        ctx.fillStyle = '#f1cc86';
        ctx.fillRect(-size * .28, -size * .66, size * .48, 2);
      }
    } else if (object.type === 'tree') {
      ctx.fillStyle = '#386d5d';
      ctx.beginPath();
      ctx.arc(0, 0, size * .57, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78aa79';
      ctx.beginPath();
      ctx.arc(-size * .13, -size * .16, size * .34, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#8fa9ac';
      ctx.fillRect(-2, -size * .48, 4, size * .69);
      ctx.fillStyle = '#f5d490';
      ctx.fillRect(-4, -size * .5, 8, 4);
    }
    ctx.restore();
  }

  function drawCar(ctx, distance, lane, color, player) {
    var car = position(distance, lane);
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle + Math.PI / 2);
    ctx.fillStyle = '#13232f';
    ctx.fillRect(-10, -15, 20, 33);
    ctx.fillStyle = color;
    ctx.fillRect(-8, -16, 16, 30);
    ctx.fillStyle = '#203648';
    ctx.fillRect(-6, -8, 12, 8);
    ctx.fillRect(-6, 6, 12, 4);
    ctx.fillStyle = '#fff0b6';
    ctx.fillRect(-7, -15, 4, 2);
    ctx.fillRect(3, -15, 4, 2);
    ctx.fillStyle = '#ff7476';
    ctx.fillRect(-7, 12, 4, 2);
    ctx.fillRect(3, 12, 4, 2);
    if (player) {
      ctx.fillStyle = '#e5fff1';
      ctx.fillRect(-2, -14, 4, 25);
    }
    ctx.restore();
  }

  function lineAt(ctx, distance) {
    var gate = position(distance, 0);
    ctx.save();
    ctx.translate(gate.x, gate.y);
    ctx.rotate(gate.angle + Math.PI / 2);
    for (var i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 ? '#202835' : '#f3edcb';
      ctx.fillRect(-72 + i * 8, -4, 8, 4);
      ctx.fillStyle = i % 2 ? '#f3edcb' : '#202835';
      ctx.fillRect(-72 + i * 8, 0, 8, 4);
    }
    ctx.restore();
  }

  function paint(canvas, ctx, race) {
    var spec = race.spec, car = position(race.distance, race.lane);
    var art = NS.Art.arcade();
    if (canvas.width !== spec.width || canvas.height !== spec.height) {
      canvas.width = spec.width;
      canvas.height = spec.height;
    }
    ctx.setTransform(canvas.width / viewWidth, 0, 0, canvas.height / viewHeight, 0, 0);
    ctx.fillStyle = art.ground;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    ctx.save();
    ctx.translate(viewWidth / 2 - car.x, viewHeight * .70 - car.y);
    if (spec.width >= 480) {
      ctx.strokeStyle = art.shadow;
      ctx.globalAlpha = .35;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var y = Math.floor((car.y - viewHeight) / 22) * 22; y < car.y + viewHeight; y += 22) {
        ctx.moveTo(car.x - viewWidth / 2, y);
        ctx.lineTo(car.x + viewWidth / 2, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    track(ctx, art);
    lineAt(ctx, startAt);
    lineAt(ctx, finishAt);
    var clockMs = race.clock * 1000;
    race.visibleObjects = 0;
    blocks.forEach(function (block, index) {
      if (block.at > race.distance + spec.ahead || block.at < race.distance - 195) return;
      if (!race.requests.has(index) || race.requests.get(index) > clockMs) return;
      block.objects.slice(0, spec.density).forEach(function (object) {
        if (Math.abs(object.x - car.x) > viewWidth / 2 + 35
          || object.y < car.y - viewHeight * .70 - 35 || object.y > car.y + viewHeight * .30 + 35) return;
        streetObject(ctx, object, spec.width >= 480);
        race.visibleObjects++;
      });
    });
    race.opponents.forEach(function (opponent) { drawCar(ctx, opponent.at, opponent.lane, opponent.color, false); });
    drawCar(ctx, race.distance, race.lane, art.accent, true);
    ctx.restore();
    // Outline the active route on a compact minimap.
    ctx.save();
    ctx.translate(viewWidth - 57, 9);
    ctx.fillStyle = '#12242dde';
    ctx.fillRect(0, 0, 48, 82);
    ctx.beginPath();
    route.forEach(function (point, index) {
      var x = (point.x - 100) / 18 + 1, y = point.y / 29 + 4;
      if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#a0b7ad';
    ctx.stroke();
    ctx.fillStyle = '#70efaf';
    ctx.fillRect((car.x - 100) / 18 - 1, car.y / 29 + 2, 4, 4);
    ctx.restore();
  }

  function render(body, win) {
    if (dispose) dispose();
    body.className = 'win-body circuit-app';
    var canvas = U.el('canvas', { 'aria-label': tr('Carrera urbana con vista cenital', 'Top-down city race') });
    var ctx = canvas.getContext('2d');
    var notice = U.el('p', { class: 'circuit-notice', 'aria-live': 'polite' });
    var road = U.el('div', { class: 'circuit-road' }, [canvas, notice]);
    var display = U.el('div', { class: 'circuit-specs', 'aria-label': tr('Rendimiento simulado', 'Simulated performance') });
    var info = U.el('div', { class: 'circuit-timing' });
    var begin = U.el('button', { class: 'xp-btn primary circuit-start', text: tr('Iniciar carrera', 'Start race') });
    var shop = U.el('button', { class: 'xp-btn', text: 'MontaPC', onclick: function () { NS.Browser.open(NS.HardwareShop.address); } });
    var inputs = new Map(), frame = 0, last = 0, nextPaint = 0, lastHud = 0, redraw = true, lastNotice = '', wasFocused = false;
    var idle = createRun();
    var keys = {
      arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right',
      arrowup: 'gas', w: 'gas', arrowdown: 'brake', s: 'brake'
    };
    var controls = [
      ['left', '◀', tr('Carril izquierdo', 'Left lane')], ['brake', tr('Freno', 'Brake')],
      ['gas', tr('Acelerar', 'Accelerate')], ['right', '▶', tr('Carril derecho', 'Right lane')]
    ].map(function (item) {
      var button = U.el('button', { class: 'xp-btn circuit-control', text: item[1], 'aria-label': item[2] || item[1], 'data-drive': item[0] });
      button.addEventListener('pointerdown', function (event) {
        if (event.button !== 0 || !run || !run.playing) return;
        button.setPointerCapture(event.pointerId);
        inputs.set('pointer-' + event.pointerId, item[0]);
      });
      button.addEventListener('lostpointercapture', function (event) { inputs.delete('pointer-' + event.pointerId); });
      return button;
    });
    function focused() { return !win.minimized && win.dom.classList.contains('focused') && !document.hidden && !U.$('dialog[open], .modal-overlay'); }
    function input(event) {
      var key = event.key.toLowerCase(), action = keys[key];
      if (event.type === 'keyup') { inputs.delete(key); return; }
      if (!action || !focused() || !run || !run.playing || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      inputs.set(key, action);
    }
    function updateText(element, value) { if (element.textContent !== value) element.textContent = value; }
    var metrics = [
      [tr('Gráfica', 'Graphics'), 'gpu'], [tr('Memoria', 'Memory'), 'ram'],
      [tr('Disco', 'Drive'), 'drive'], [tr('Procesador', 'Processor'), 'cpu']
    ].map(function (metric) {
      var value = U.el('strong', { 'data-circuit-spec': metric[1] });
      display.appendChild(U.el('div', {}, [U.el('span', { text: metric[0] }), value]));
      return value;
    });
    function updateHud() {
      var active = run || idle, spec = active.spec;
      updateText(metrics[0], spec.width + ' × ' + spec.height + ' · ' + spec.fps + ' FPS');
      updateText(metrics[1], spec.density === 1 ? tr('1 objeto por zona', '1 object per block') : spec.density + tr(' objetos por zona', ' objects per block'));
      updateText(metrics[2], spec.loadMs ? spec.loadMs + ' ms' : tr('Instantáneo', 'Instant'));
      updateText(metrics[3], spec.rivals === 1 ? tr('1 rival IA', '1 AI rival') : spec.rivals + tr(' rivales IA', ' AI rivals'));
      var best = NS.State.get().games.circuitBest;
      var place = active.rank + '/' + (spec.rivals + 1);
      var progress = Math.floor((active.distance - startAt) / (finishAt - startAt) * 100);
      var timing = run
        ? tr('Posición ', 'Place ') + place + ' · ' + active.clock.toFixed(2) + ' s · ' + progress + ' %'
        : best ? tr('Récord ', 'Best ') + best.toFixed(2) + ' s' : tr('Salida A → Meta B', 'Start A → Finish B');
      updateText(info, timing + ' · ' + active.visibleObjects + tr(' objetos visibles', ' visible objects'));
      controls.forEach(function (button) { button.disabled = !run || !run.playing; });
      var message = !run ? tr('Distrito del puerto', 'Harbour district')
        : !run.playing ? tr('Meta · puesto ', 'Finish · place ') + place
        : run.countdown > 0 ? String(Math.ceil(run.countdown)) : run.impact > 0 ? tr('Contacto', 'Contact') : '';
      if (message !== lastNotice) {
        lastNotice = message;
        updateText(notice, message);
        notice.hidden = !message;
      }
    }
    begin.addEventListener('click', function () {
      run = createRun();
      inputs.clear();
      redraw = true;
      updateHud();
      begin.textContent = tr('Reiniciar', 'Restart');
    });
    function loop(now) {
      var elapsed = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      var activeWindow = focused();
      if (!activeWindow) {
        inputs.clear();
      } else {
        if (!wasFocused && !run) { idle = createRun(); redraw = true; }
        var active = run || idle;
        var ended = run && step(run, elapsed, new Set(inputs.values()));
        if (redraw || run && (run.playing || ended)) stream(active);
        if (ended) {
          var games = NS.State.get().games;
          if (!games.circuitBest || active.clock < games.circuitBest) {
            games.circuitBest = active.clock;
            NS.State.saveNow();
          }
          NS.Audio.ok();
          redraw = true;
        }
        var interval = 1000 / active.spec.fps;
        if (redraw || run && run.playing && now + .5 >= nextPaint) {
          if (ctx) paint(canvas, ctx, active);
          nextPaint = (redraw ? now : now - Math.max(0, (now - nextPaint) % interval)) + interval;
          redraw = false;
        }
        if (ended || now - lastHud >= 100) { updateHud(); lastHud = now; }
      }
      wasFocused = activeWindow;
      frame = requestAnimationFrame(loop);
    }
    body.replaceChildren(
      U.el('header', { class: 'circuit-head' }, [
        U.el('h2', { text: tr('Distrito del puerto', 'Harbour district') }),
        U.el('div', { class: 'circuit-actions' }, [begin, shop])
      ]),
      display, road, info,
      U.el('div', { class: 'circuit-controls' }, controls),
      U.el('p', { class: 'circuit-help', text: tr(
        'Mantén ↑ o Acelerar. Cambia de carril con ← → para adelantar. La imagen simula el rendimiento de las piezas montadas.',
        'Hold ↑ or Accelerate. Change lanes with ← → to pass. The picture simulates the performance of your installed parts.'
      ) })
    );
    if (run) begin.textContent = tr('Reiniciar', 'Restart');
    stream(run || idle);
    if (ctx) paint(canvas, ctx, run || idle);
    updateHud();
    document.addEventListener('keydown', input);
    document.addEventListener('keyup', input);
    var clear = function () { inputs.clear(); };
    window.addEventListener('blur', clear);
    frame = requestAnimationFrame(loop);
    dispose = function () {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', input);
      document.removeEventListener('keyup', input);
      window.removeEventListener('blur', clear);
      dispose = null;
    };
  }

  NS.Apps.register({
    id: 'circuit', title: 'Circuito Nova', icon: 'ic-circuit', desktop: true,
    w: 722, h: 655, minW: 360, minH: 365, render: render,
    onClose: function () { if (dispose) dispose(); run = null; }
  });
})();
