/* Original NovaVista score. One clock for the desktop, games and NovaMedia. */
(function () {
  'use strict';
  var NS = window.NovaOS;
  var albums = ['Último autobús', 'Jardín de agua', 'Turno de noche', 'Constelaciones'];
  var artists = ['Módem Azul', 'Vera del Mar', 'Línea Nueve', 'Coro de Sal'];
  var secrets = ['secret-stars', 'secret-gloss', 'secret-plus', 'secret-oracle'];
  var catalogue = [];
  function track(id, name, era, bpm, changes, phrase, rhythm) {
    var song = { id: id, name: name, era: era, bpm: bpm, changes: changes, phrase: phrase,
      rhythm: rhythm, album: albums[era], artist: artists[era], steps: 128 };
    catalogue.push(song);
    return song;
  }
  // Upper voices of extended chords over independent bass roots.
  var chords = {
    C: [36, 60, 64, 67, 71], F: [41, 60, 64, 65, 69], G: [43, 59, 62, 67, 69],
    A: [33, 60, 64, 67, 69], D: [38, 60, 62, 65, 69], E: [40, 59, 62, 64, 67],
    B: [34, 58, 62, 65, 69], M: [36, 60, 63, 67, 70], L: [32, 60, 63, 67, 68],
    H: [39, 58, 62, 63, 67], S: [41, 60, 63, 65, 68]
  };
  // Eighth notes. A dot leaves the previous note ringing, a dash rests.
  var phrases = [
    'c.eg.C.. b.ag.e.- a..ge.dc d.g...--',
    'c..eg.C. .b.g.d.- f.a.c.eg a.g..e.-',
    'c.h.g..C .g..h.d- j..g.h.c d..f.d.-',
    'c...e.g. C...D.b. a..g..ed c.....--',
    'e.g.a..g d..b.g.- a.ce.g.e d...c.--',
    'a.ec.g.e a.cde..g f..ca.ge d.g.b.--',
    'cegC.eg. b.gb.dg. a.ca.eg. f.edc..-',
    'g..e.c.- d.f..a.g e.c..g.a d...b.--',
    'c.g.c.eg a.eg.c.e d.a.d.fa g.db.g.d',
    'c..d.e.g a...g..e f.ed.c.a g...d.--',
    'cg.Cg.ec b.gdb.g. a.ea.Cge f.a.g..-',
    'g..a.b.C .e..g..a d..e.f.g c.....--',
    'c.g.h..d j..g.f.d h.gc.h.g f..d.c.-',
    'e...g..a C...b..g a.e..g.d c.....--'
  ].map(function (line) { return line.replace(/ /g, ''); });
  var pitches = { c:60, d:62, h:63, e:64, f:65, g:67, j:70, a:69, b:71, C:72, D:74 };
  var home = [
    track('harbour', 'Cinco minutos más', 0, 94, 'CGAFCEDF', 0, 0),
    track('garden', 'Gotas en el cristal', 1, 82, 'CGEAFDGC', 1, 1),
    track('night', 'Fuera de cobertura', 2, 88, 'MLHBSLHM', 2, 2),
    track('stars', 'Una luz por perfil', 3, 68, 'CAFEADGC', 3, 3)
  ];
  var research = track('paper', 'Tinta invisible', 0, 96, 'AEFDACEG', 4, 1);
  var danger = track('relay', 'Pulso de retorno', 0, 128, 'MLMSHLBM', 12, 4);
  var games = {
    pinball: track('pinball', 'Multibola', 0, 142, 'CGAFDEFG', 6, 4),
    pool: track('pool', 'Tiza azul', 0, 84, 'CEADFGEC', 7, 2),
    circuit: track('circuit', 'Recta del faro', 0, 132, 'AFCGDAFG', 10, 4),
    minesweeper: track('minesweeper', 'Casilla nueve', 0, 104, 'CAGFDGEC', 8, 0)
  };
  var extras = [
    track('club', 'Tarifa plana', 0, 136, 'AFCGAFDG', 5, 4),
    track('bubble', 'Burbujas de agosto', 1, 102, 'FCEADGCF', 9, 1),
    track('ghost', 'Modo avión', 2, 110, 'MHBLSBHM', 12, 2),
    track('echo', 'Cartas a otra yo', 3, 74, 'CAEDFCGC', 13, 3)
  ];
  var ending = track('reunion', 'La última silla', 3, 80, 'CGAFCEFGCGEAFDGCMLHBMLHMCAFEADGC', 0, 3);
  ending.steps = 256;
  ending.artist = artists.join(' · ');
  ending.album = '2004 — 2026';

  function library() {
    var state = NS.State.get();
    var owned = NS.WebSecrets.unlockedWallpapers().map(function (item) { return item.id; });
    return catalogue.filter(function (song) {
      if (song === ending) return !!state.ctf.ending;
      if (song.era > state.meta.era) return false;
      if (games[song.id]) return NS.State.hasApp(song.id);
      if (song === research) return !!state.ctf.completed['main-source'];
      if (song === danger) return !!state.ctf.completed['main-ftp'];
      return !extras.includes(song) || owned.includes(secrets[song.era]);
    });
  }

  // The offline renderer and the real-time transport use exactly the same voices.
  function instrument(ctx, destination) {
    var noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .2), ctx.sampleRate);
    var samples = noise.getChannelData(0);
    var random = NS.Util.mulberry32(2004);
    for (var i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
    function envelope(source, when, length, level, attack, pan) {
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(level, when + Math.min(length * .4, attack));
      gain.gain.exponentialRampToValueAtTime(.00005, when + length);
      source.connect(gain);
      if (pan && ctx.createStereoPanner) {
        var stereo = ctx.createStereoPanner();
        stereo.pan.value = pan;
        gain.connect(stereo);
        stereo.connect(destination);
      } else gain.connect(destination);
    }
    function note(midi, when, length, level, wave, pan, attack, slide) {
      var voice = ctx.createOscillator();
      voice.type = wave || 'sine';
      voice.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      if (slide) voice.frequency.exponentialRampToValueAtTime(slide, when + .09);
      envelope(voice, when, length, level, attack || .014, pan);
      voice.start(when);
      voice.stop(when + length);
    }
    function hiss(time, snare) {
      var source = ctx.createBufferSource();
      source.buffer = noise;
      var filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = snare ? 1350 : 6700;
      source.connect(filter);
      envelope(filter, time, snare ? .19 : .065, snare ? .092 : .045, .002, .22);
      source.start(time);
    }
    return function perform(song, step, time, intensity) {
      var pulse = 30 / song.bpm;
      var pos = step % 8;
      if (!song.changes) {
        song.notes.forEach(function (n) {
          if (step === n.step) note(n.midi - 24, time, pulse * n.len, .105, 'triangle');
        });
        song.bass.forEach(function (n) {
          if (step === n.step) note(n.midi - 36, time, pulse * n.len, .14, 'triangle');
        });
        song.drums.forEach(function (d) {
          if (step !== d.step) return;
          if (d.kind === 'kick') note(48, time, .28, .23, 'sine', 0, .002, 43);
          else hiss(time, d.kind === 'snare');
        });
        return;
      }
      var bar = Math.floor(step / 8);
      var section = Math.floor(bar / 4) % 4;
      var era = song === ending ? Math.floor(bar / 8) : song.era;
      var beat = song === ending ? era : song.rhythm;
      var chord = chords[song.changes[bar % song.changes.length]];
      var soft = beat === 3 || (song === research && intensity === 0);
      var driving = beat === 4;
      var swing = beat === 2 && pos % 2 ? pulse * .13 : 0;
      time += swing;
      if (pos === 0) {
        for (var v = 1; v <= 4; v++) {
          note(chord[v], time + v * .015, pulse * 13, .046, v === 2 ? 'triangle' : 'sine', (v - 2.5) * .32, .32);
        }
      }
      if (!pos || (pos === 4 && !soft) || (driving && pos % 2)) {
        note(chord[0] + (pos === 4 ? 7 : 0), time, pulse * (driving ? 1.65 : 5), .18, 'triangle');
      }
      if (!soft && (section !== 0 || driving || beat === 2)) {
        if (pos === 0 || pos === 4 || (driving && pos % 2 === 0)) note(48, time, .29, .26, 'sine', 0, .002, 43);
        if (pos === 2 || pos === 6) hiss(time, true);
        else if (pos % 2 && (driving || pos !== 3)) hiss(time, false);
      }
      if (section === 2 || intensity > 0 || driving) {
        var arp = chord[[1,3,2,4,3,2,4,2][pos]];
        if (pos % 2 || intensity > 1) note(arp + 12, time, pulse * 1.8, .045, 'sine', pos < 4 ? -.5 : .5);
      }
      var phrase = song === ending ? era : song.phrase;
      var index = step % 32;
      var line = phrases[phrase];
      var pitch = pitches[line[index]];
      if (section === 1 && song !== ending) pitch = pos === 2 || pos === 5 ? chord[pos === 2 ? 3 : 2] : null;
      if (section === 3 && bar % 4 === 3) pitch = pos === 0 ? 60 : null;
      if (!pitch) return;
      var duration = 1;
      while (line[index + duration] === '.') duration++;
      var wave = ['triangle','sine','triangle','sine'][era];
      var length = (duration + .9) * pulse;
      note(pitch + 12, time, length, .125, wave, -.1);
      note(pitch + 24.03, time, length * .55, era === 1 ? .043 : .018, 'sine', .28);
      if (era === 1 || era === 3) note(pitch + 12, time + pulse * 1.5, length, .036, 'sine', .62);
      if (song === ending && bar >= 28) note(pitch, time, length * 1.7, .103, 'triangle', -.35);
    };
  }

  var ctx, analyser, bus, perform, timer;
  var live = false, channel = null, manual = null, paused = false;
  var bookmarks = new Map();
  var lastGain, hiddenAt;
  var start = 0, cursor = 0, pausedAt = 0, holdUntil = 0, finaleUntil = 0;
  function volume() {
    var value = NS.State.get().settings.scoreVolume;
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : .32;
  }
  function duration(song) { return (song.steps || 64) * 30 / song.bpm; }
  function scene() {
    var state = NS.State.get();
    var win = document.querySelector('#windows-layer .window.focused');
    var app = win && win.id.slice(4);
    if (ctx.currentTime < finaleUntil) return ending;
    if (games[app]) return games[app];
    if (app === 'net' && state.run) return danger;
    if (state.ctf.active && ['net','browser','terminal','files','lab'].includes(app)) return research;
    return home[state.meta.era];
  }
  function fade() {
    if (!bus) return;
    var old = bus;
    old.gain.cancelScheduledValues(ctx.currentTime);
    old.gain.setTargetAtTime(0, ctx.currentTime, .055);
    setTimeout(function () { old.disconnect(); }, 420);
    bus = null;
  }
  function switchTo(song, offset) {
    if (channel && channel !== ending && !manual && !paused) {
      bookmarks.set(channel, elapsed() % duration(channel));
    }
    fade();
    channel = song;
    if (!manual && !offset) offset = bookmarks.get(song) || 0;
    start = Math.max(ctx.currentTime + .045, holdUntil) - (offset || 0);
    cursor = Math.floor((offset || 0) * song.bpm / 30);
    bus = ctx.createGain();
    bus.gain.value = 0;
    lastGain = 0;
    bus.connect(analyser);
    perform = instrument(ctx, bus);
  }
  function elapsed() {
    if (paused) return pausedAt;
    return ctx && channel ? Math.max(0, ctx.currentTime - start) : 0;
  }
  function sync() {
    if (live && !ctx && NS.Audio.isEnabled()) wake();
    if (!live || !ctx) return;
    var song = manual || scene();
    if (channel !== song) switchTo(song);
    var quiet = !NS.Audio.isEnabled() || document.hidden || paused || ctx.currentTime < holdUntil;
    var gain = quiet ? 0 : manual ? NS.State.get().media.volume : volume();
    if (lastGain !== gain) {
      bus.gain.setTargetAtTime(gain, ctx.currentTime, .04);
      lastGain = gain;
    }
  }
  function pump() {
    if (!live || !ctx || ctx.state !== 'running' || document.hidden) return;
    sync();
    if (paused || !NS.Audio.isEnabled()) return;
    if (manual && elapsed() >= duration(manual)) {
      NS.Player.advance();
      return;
    }
    if ((!manual && !volume()) || ctx.currentTime < holdUntil) return;
    var pulse = 30 / channel.bpm;
    var task = NS.State.get().ctf.active;
    var clues = task ? Object.values(task.dossierEvidence || {}).reduce(function (n, files) { return n + files.length; }, 0) : 0;
    var depth = channel === research && task ? Math.min(2, task.stage + Number(!!task.inspectOpen) + clues) : 0;
    // Drop missed notes after background throttling instead of replaying them in a burst.
    cursor = Math.max(cursor, Math.floor((ctx.currentTime - start) / pulse));
    var steps = channel.steps || 64;
    while (start + cursor * pulse < ctx.currentTime + .16 && (!manual || cursor < steps)) {
      perform(channel, cursor % steps, Math.max(ctx.currentTime, start + cursor * pulse), depth);
      cursor++;
    }
  }
  function wake() {
    if (!live || !NS.Audio.isEnabled()) return;
    if (!ctx) {
      var audio = NS.Audio.context();
      if (!audio) return;
      // Un WebAudio incompleto deja el juego sin música, nunca sin escritorio.
      try {
        analyser = audio.createAnalyser();
        analyser.fftSize = 128;
        analyser.connect(audio.destination);
      } catch (e) { live = false; analyser = null; return; }
      ctx = audio;
      timer = setInterval(pump, 65);
      holdUntil = ctx.currentTime + .7;
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(function () {});
  }
  function visibility() {
    if (!ctx) return;
    if (document.hidden) hiddenAt = ctx.currentTime;
    else if (hiddenAt !== undefined) {
      var delta = ctx.currentTime - hiddenAt;
      start += delta;
      if (finaleUntil > hiddenAt) finaleUntil += delta;
      hiddenAt = undefined;
      wake();
    }
    sync();
  }
  function begin() {
    live = true;
    wake();
    document.addEventListener('pointerdown', wake);
    document.addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', visibility);
  }
  function shutdown() {
    live = false;
    clearInterval(timer);
    fade();
    document.removeEventListener('pointerdown', wake);
    document.removeEventListener('keydown', wake);
    document.removeEventListener('visibilitychange', visibility);
  }
  function play(song, offset) {
    wake();
    if (!ctx || !NS.Audio.isEnabled()) return false;
    if (!manual && channel && channel !== ending) bookmarks.set(channel, elapsed() % duration(channel));
    manual = song;
    paused = false;
    holdUntil = 0;
    switchTo(song, offset);
    sync();
    return true;
  }
  function stop() {
    if (manual) {
      fade();
      channel = null;
    }
    manual = null;
    paused = false;
    sync();
  }
  function pause() {
    if (!manual) return;
    if (paused) play(manual, pausedAt);
    else {
      pausedAt = elapsed();
      paused = true;
      sync();
    }
  }
  function finale() {
    if (!ctx) return;
    finaleUntil = ctx.currentTime + duration(ending);
    stop();
    if (NS.WM.isOpen('player')) NS.WM.rerender('player');
  }
  function transition() {
    if (!ctx) return;
    holdUntil = ctx.currentTime + 1.8;
    if (!manual) {
      fade();
      channel = null;
    }
    sync();
  }
  NS.Score = {
    catalogue: catalogue, library: library, duration: duration, instrument: instrument,
    bonus: function (id) { return extras[secrets.indexOf(id)]; },
    begin: begin, shutdown: shutdown, sync: sync, volume: volume, transition: transition, finale: finale,
    play: play, stop: stop, pause: pause, elapsed: elapsed,
    current: function () { return manual; }, paused: function () { return paused; },
    audible: function () { return channel; }, analyser: function () { return analyser; }
  };
})();

