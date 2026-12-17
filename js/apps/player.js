/* ============================================================
   NovaVista 2004 — NovaMedia Player
   Reproductor de música estilo 2000s (Winamp-esque) con skins
   exageradas y chiptunes generados proceduralmente en tiempo real.
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;

  /* ---------------- biblioteca procedural ---------------- */
  var SCALES = {
    minor: [0, 2, 3, 5, 7, 8, 10],
    major: [0, 2, 4, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    phrygian: [0, 1, 3, 5, 7, 8, 10]
  };
  function genTrack(id, seed, cfg) {
    var rng = Util.mulberry32(seed);
    var scale = SCALES[cfg.scale];
    var notes = [];
    var steps = 64; // 8 compases de corcheas
    for (var i = 0; i < steps; i++) {
      // melodía: un 60 % de pasos suena, con pausas naturales
      if (rng() < 0.62) {
        var deg = scale[Math.floor(rng() * scale.length)];
        var oct = 4 + (rng() < 0.7 ? 0 : 1);
        notes.push({ step: i, midi: cfg.root + deg + oct * 12, len: (rng() < 0.3 ? 2 : 1) });
      }
    }
    var bass = [];
    for (var b = 0; b < 16; b++) {
      bass.push({ step: b * 4, midi: cfg.root + scale[b % scale.length] + 2 * 12, len: 2 });
    }
    var drums = [];
    for (var d = 0; d < 64; d++) {
      var kind = d % 8 === 0 ? 'kick' : (d % 4 === 2 ? 'snare' : (rng() < 0.12 ? 'hat' : null));
      if (kind) drums.push({ step: d, kind: kind });
    }
    return { id: id, name: cfg.name, artist: cfg.artist, bpm: cfg.bpm, era: cfg.era || 0, notes: notes, bass: bass, drums: drums };
  }
  function buildLibrary() {
    var lib = [
      genTrack('t1', 101, { name: 'Chips al amanecer', artist: '8-Bit Bros', bpm: 132, root: 48, scale: 'major', era: 0 }),
      genTrack('t2', 202, { name: 'Hielo binario', artist: '8-Bit Bros', bpm: 112, root: 45, scale: 'minor', era: 0 }),
      genTrack('t3', 303, { name: 'Descarga final', artist: 'Sebas el DJ', bpm: 142, root: 50, scale: 'dorian', era: 1 }),
      genTrack('t4', 404, { name: 'Subsuelo', artist: 'Sebas el DJ', bpm: 128, root: 43, scale: 'phrygian', era: 1 }),
      genTrack('t5', 505, { name: 'Neón 84', artist: 'Neón 84', bpm: 100, root: 52, scale: 'major', era: 2 }),
      genTrack('t6', 606, { name: 'Autopista nocturna', artist: 'Neón 84', bpm: 96, root: 47, scale: 'minor', era: 2 }),
      genTrack('t7', 707, { name: 'Memoria sintética', artist: 'N0VA_SYS', bpm: 118, root: 45, scale: 'phrygian', era: 3 }),
      genTrack('t8', 808, { name: 'Último arranque', artist: 'El Arquitecto', bpm: 150, root: 50, scale: 'dorian', era: 3 })
    ];
    var era = NS.State && NS.State.get() ? (NS.State.get().meta.era || 0) : 0;
    return lib.filter(function (t) { return t.era <= era; });
  }

  var score = NS.Score;
  var station = 'all';
  var stations = [
    ['all', 'Mi colección'], ['coast', 'FM 92.4 · Costa'], ['club', 'FM 105.6 · Pista'], ['archive', 'AM 740 · Archivo']
  ];
  var skins = ['classic', 'candy', 'hulk', 'chrome', 'neon'];
  var names = ['Clásico', 'Candy', 'Hulk', 'Cromo', 'Neón'];
  var covers = {};
  var frame;
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function cover(song) {
    var era = song.era;
    if (covers[era]) return covers[era];
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    var c = canvas.getContext('2d');
    if (!c) return '';
    var palette = [
      ['#29174e','#f36764','#ffc178','#1b173c'],
      ['#005696','#3bd1de','#deffb5','#00546d'],
      ['#111c3a','#87346f','#ff815d','#13172c'],
      ['#120d31','#7049bd','#f2dfff','#24124f']
    ][era];
    var sky = c.createLinearGradient(0,0,0,160);
    sky.addColorStop(0,palette[0]);
    sky.addColorStop(.72,palette[1]);
    sky.addColorStop(1,palette[2]);
    c.fillStyle = sky;
    c.fillRect(0,0,192,192);
    var random = Util.mulberry32(505 + era);
    function disc(x,y,r,fill) {
      c.beginPath();
      c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle = fill;
      c.fill();
    }
    for (var i=0; i<65; i++) disc(random()*192,random()*105,random()*1.2,'#ffffffaa');
    disc(123,86,39,palette[2]);
    if (era === 1) {
      for (var j=0; j<14; j++) {
        var x = random()*192, y = 40+random()*140, r = 6+random()*22;
        disc(x,y,r,'#ffffff35');
        c.strokeStyle = '#ffffff88';
        c.stroke();
        disc(x-r*.4,y-r*.5,r*.18,'white');
      }
    } else if (era === 3) {
      for (var orbit=0; orbit<4; orbit++) {
        c.beginPath();
        c.ellipse(123,86,60+orbit*15,14+orbit*5,-.5,0,Math.PI*2);
        c.strokeStyle = '#fffaffad';
        c.stroke();
      }
    } else {
      c.fillStyle = palette[3];
      for (var k=0; k<192; k+=8) {
        var height = 8+random()*(era === 2 ? 72 : 26);
        c.fillRect(k,139-height,8,height+1);
        c.fillStyle = palette[2];
        c.fillRect(k+2,144-height,2,2);
        c.fillStyle = palette[3];
      }
      if (!era) {
        c.fillRect(38,59,5,80);
        c.fillRect(26,64,28,2);
        c.beginPath();
        c.moveTo(0,77);
        c.quadraticCurveTo(25,77,40,65);
        c.quadraticCurveTo(120,116,192,67);
        c.strokeStyle = palette[3];
        c.lineWidth = 2;
        c.stroke();
      }
    }
    c.fillStyle = palette[3];
    c.fillRect(0,140,192,52);
    for (var line=0; line<42; line++) {
      c.fillStyle = line % 2 ? palette[1] : palette[2];
      c.fillRect(84+random()*68,141+random()*27,random()*38,1);
    }
    c.fillStyle = '#fff';
    c.font = 'bold 16px monospace';
    c.fillText(String(NS.Catalog.ERAS[era].year),10,181);
    covers[era] = canvas.toDataURL();
    return covers[era];
  }

  function playlist() {
    var lib = score.library().concat(buildLibrary());
    if (station === 'coast') return lib.filter(function (song) { return song.bpm < 100; });
    if (station === 'club') return lib.filter(function (song) { return song.bpm >= 100; });
    if (station === 'archive') return lib.filter(function (song) { return !song.changes; }).reverse();
    return lib;
  }
  function play(song) {
    if (!score.play(song)) {
      NS.UI.toast('NovaMedia', tr('Activa el sonido del sistema para reproducir música.', 'Enable system sound to play music.'), '', 'ic-music');
      return;
    }
    NS.State.get().media.currentTrack = song.id;
  }
  function advance(direction) {
    var m = NS.State.get().media;
    var list = playlist();
    var index = list.findIndex(function (song) { return song.id === m.currentTrack; });
    var jump = direction || 1;
    if (!direction && m.repeat && station === 'all') jump = 0;
    else if (!direction && m.shuffle && list.length > 1) jump = 1 + Math.floor(Math.random()*(list.length-1));
    play(list[(Math.max(index,0)+jump+list.length)%list.length]);
    if (NS.WM.isOpen('player')) NS.WM.rerender('player');
  }
  function clock(seconds) {
    return Math.floor(seconds/60) + ':' + Util.pad2(Math.floor(seconds%60));
  }
  function render(body) {
    cancelAnimationFrame(frame);
    var state = NS.State.get(), m = state.media, era = state.meta.era;
    if (m.eraSkinApplied !== era) {
      m.skin = ['classic','chrome','neon','candy'][era];
      m.eraSkinApplied = era;
    }
    var list = playlist();
    var song = score.current() || list.find(function (item) { return item.id === m.currentTrack; }) || list[0];
    var running = score.current() && !score.paused();
    body.className = 'app-pad mp-body skin-' + m.skin + ' mp-era-' + NS.Catalog.ERAS[era].id;
    var main = Util.el('div', { class:'mp-main' });
    var select = Util.el('select', { class:'mp-station', 'aria-label':tr('Emisora','Station') });
    stations.forEach(function (item) {
      select.appendChild(Util.el('option', { value:item[0], text:item[0] === 'all' ? tr('Mi colección','My collection') : item[1] }));
    });
    select.value = station;
    select.onchange = function () {
      station = select.value;
      if (station !== 'all') play(playlist()[0]);
      render(body);
    };
    var top = Util.el('div', { class:'mp-toolbar' }, [select, Util.el('span', { class:'mp-era-label', text:score.library().length + '/' + score.catalogue.length + ' OST' })]);
    var display = Util.el('div', { class:'mp-display' });
    var info = Util.el('div', { class:'mp-info' });
    info.append(Util.el('div', { class:'mp-track', id:'mp-track', text:NS.I18n.t(song.name) }),
      Util.el('div', { class:'mp-artist', text:song.artist }),
      Util.el('div', { class:'mp-time', text:(song.album || 'Archivo FM') + ' · ' + song.bpm + ' BPM' }));
    display.append(Util.el('img', { class:'mp-cover', alt:'', src:cover(song) }), info);
    var eq = Util.el('canvas', { class:'mp-eq', width:320, height:38 });
    var meter = Util.el('input', { type:'range', min:'0', max:String(score.duration(song)), step:'.1', value:'0', 'aria-label':tr('Posición','Position') });
    var time = Util.el('span', { class:'mp-time' });
    meter.oninput = function () {
      if (score.play(song, Number(meter.value))) m.currentTrack = song.id;
    };
    meter.onchange = function () { render(body); };
    var ctr = Util.el('div', { class:'mp-controls' });
    function control(symbol, title, action, on) {
      var btn = Util.el('button', { class:'mp-btn' + (on ? ' on' : ''), text:symbol, title:title, 'aria-label':title });
      btn.onclick = action;
      ctr.appendChild(btn);
    }
    control('⏮',tr('Anterior','Previous'),function () { advance(-1); });
    control(running ? 'Ⅱ' : '▶',running ? tr('Pausa','Pause') : tr('Reproducir','Play'),function () {
      if (score.current()) score.pause();
      else play(song);
      render(body);
    },running);
    control('⏭',tr('Siguiente','Next'),function () { advance(1); });
    control('■',tr('Volver a la música ambiental','Return to adaptive music'),function () { score.stop(); render(body); });
    if (station === 'all') control('↻',tr('Repetir','Repeat'),function () { m.repeat = !m.repeat; render(body); },m.repeat);
    control('AZ',tr('Aleatorio','Shuffle'),function () { m.shuffle = !m.shuffle; render(body); },m.shuffle);
    var volume = Util.el('input', { type:'range', min:'0', max:'1', step:'.01', value:String(m.volume), 'aria-label':tr('Volumen','Volume') });
    volume.oninput = function () { m.volume = Number(volume.value); score.sync(); };
    var skin = Util.el('select', { class:'mp-station', 'aria-label':tr('Aspecto','Skin') });
    skins.forEach(function (id,i) { skin.appendChild(Util.el('option', { value:id, text:names[i] })); });
    skin.value = m.skin;
    skin.onchange = function () { m.skin = skin.value; render(body); };
    main.append(top,display,eq,Util.el('div',{class:'mp-toolbar'},[meter,time]),ctr,
      Util.el('div',{class:'mp-toolbar'},[Util.el('span',{text:'Vol'}),volume,skin]));
    var tracks = Util.el('div', { class:'mp-list' });
    list.forEach(function (item) {
      var button = Util.el('button', { class:'mp-list-item' + (item.id === song.id ? ' on' : ''), 'data-song':item.id });
      button.append(Util.el('img',{src:cover(item),alt:''}),Util.el('span',{text:NS.I18n.t(item.name)}),Util.el('small',{text:clock(score.duration(item))}));
      button.onclick = function () { play(item); render(body); };
      tracks.appendChild(button);
    });
    if (station === 'all') {
      var hints = tr('Colecciona temas al instalar juegos, resolver casos y ayudar en las webs de cada época.', 'Collect songs by installing games, solving cases and helping out on each era’s websites.');
      tracks.appendChild(Util.el('p',{class:'mp-unlocks',text:hints}));
    }
    body.replaceChildren(main,tracks);
    body.dataset.library = score.library().map(function (item) { return item.id; }).join();
    var painter = eq.getContext('2d');
    var levels = new Uint8Array(64);
    var accent = getComputedStyle(body).getPropertyValue('--mp-accent');
    function update() {
      if (!body.isConnected) return;
      var elapsed = score.current() ? score.elapsed() : 0;
      if (document.activeElement !== meter) meter.value = String(elapsed);
      time.textContent = clock(elapsed) + ' / ' + clock(score.duration(song));
      if (painter && score.analyser() && eq.offsetWidth) {
        score.analyser().getByteFrequencyData(levels);
        painter.clearRect(0,0,320,38);
        painter.fillStyle = accent;
        for (var i=0; i<32; i++) {
          var h = 1 + levels[i] * .14;
          painter.fillRect(i*10,38-h,7,h);
        }
      }
      frame = requestAnimationFrame(update);
    }
    update();
  }
  NS.Player = { advance:advance };
  NS.Apps.register({
    id:'player', title:'NovaMedia Player', icon:'ic-music', desktop:true,
    w:440, h:590, minW:320, minH:400, render:render,
    tick:function (win) {
      var body = win.dom.querySelector('.mp-body');
      if (body && body.dataset.library !== score.library().map(function (item) { return item.id; }).join()) render(body);
    },
    onClose:function () {
      cancelAnimationFrame(frame);
      station = 'all';
      score.stop();
    }
  });
})();
