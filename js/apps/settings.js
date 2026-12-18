/* ============================================================
   NovaVista 2004 — Panel de control
   ============================================================ */
(function () {
  'use strict';
  var NS = window.NovaOS = window.NovaOS || {};
  var Util = NS.Util;

  function tabBar() {
    var bar = Util.el('div', { class: 'tabbar' });
    return bar;
  }

  function section(title) {
    var s = Util.el('div', { class: 'cfg-section' });
    if (title) s.appendChild(Util.el('div', { class: 'cfg-title', text: title }));
    return s;
  }

  function row(label, control) {
    var r = Util.el('div', { class: 'cfg-row' });
    r.appendChild(Util.el('span', { text: label }));
    r.appendChild(control);
    return r;
  }

  function wallpaperGallery(state) {
    var sc = section('Fondo de pantalla');
    function choose(event) {
      state.settings.wallpaper = event.currentTarget.dataset.wallpaper;
      NS.State.saveNow();
      NS.Desktop.refresh();
      Util.$$('[data-wallpaper]', sc).forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.wallpaper === state.settings.wallpaper));
      });
    }
    function grid(wallpapers) {
      var gallery = Util.el('div', { class: 'wallpaper-gallery' });
      wallpapers.forEach(function (wall) {
        var image = Util.el('span', { class: 'wallpaper-sample', 'aria-hidden': 'true' });
        NS.Desktop.paintWallpaper(image, wall.id);
        gallery.appendChild(Util.el('button', {
          class: 'wallpaper-choice', 'data-wallpaper': wall.id, onclick: choose,
          'aria-pressed': String((state.settings.wallpaper || 'auto') === wall.id)
        }, [image, Util.el('span', { class: 'wallpaper-name', text: wall.name })]));
      });
      return gallery;
    }
    var standard = NS.Catalog.WALLPAPERS.filter(function (wall) { return wall.id === 'auto' || /^foto\d+$/.test(wall.id); });
    var harbour = NS.Catalog.WALLPAPERS.filter(function (wall) { return wall.id.indexOf('harbour-') === 0; });
    var retro = NS.Catalog.WALLPAPERS.filter(function (wall) { return !standard.includes(wall) && !harbour.includes(wall); });
    sc.appendChild(grid(standard));
    function collection(name, walls) {
      var more = Util.el('details', { class: 'wallpaper-more' }, [Util.el('summary', { text: name }), grid(walls)]);
      more.open = walls.some(function (wall) { return wall.id === state.settings.wallpaper; });
      sc.appendChild(more);
    }
    collection('Distrito del puerto', harbour);
    collection('Fondos ilustrados', retro);
    var unlocked = NS.WebSecrets.unlockedWallpapers();
    if (unlocked.length) {
      sc.append(Util.el('h4', { class: 'cfg-title', text: 'Fondos desbloqueados' }), grid(unlocked));
    }
    return sc;
  }

  function render(body) {
    var S = NS.State.get();
    body.innerHTML = '';
    body.className = 'app-pad';

    var tabs = Util.el('div', { class: 'tabs' });
    var content = Util.el('div', { class: 'tab-content' });

    function makeTab(id, label, fn) {
      var b = Util.el('button', { class: 'tab-btn', text: label, 'data-settings-tab': id });
      b.addEventListener('click', function () {
        Util.$$('.tab-btn', tabs).forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        content.innerHTML = '';
        fn();
      });
      tabs.appendChild(b);
      return b;
    }

    /* -------- Apariencia -------- */
    makeTab('apariencia', 'Apariencia', function () {
      content.appendChild(wallpaperGallery(S));

      NS.AeroSaver.renderSettings(content);

      var st = section('Tema de colores');
      NS.Catalog.THEMES.forEach(function (t) {
        var b = Util.el('button', {
          class: 'xp-btn small wp-pick',
          text: t.name
        });
        if (S.settings.theme === t.id) b.classList.add('on');
        b.addEventListener('click', function () {
          S.settings.theme = t.id;
          NS.Desktop.refresh();
          render(body);
        });
        st.appendChild(b);
      });
      content.appendChild(st);

      var av = section('Avatar de usuario');
      var avRow = Util.el('div', { class: 'avatar-row' });
      NS.Catalog.AVATARS.forEach(function (ic, idx) {
        var b = Util.el('button', { class: 'avatar-pick' });
        b.appendChild(Util.svgIcon(ic, 'icon icon-32'));
        if (S.profile.avatar === idx) b.classList.add('on');
        b.title = 'Avatar ' + (idx + 1);
        b.addEventListener('click', function () {
          S.profile.avatar = idx;
          NS.Taskbar.buildStartMenu();
          render(body);
        });
        avRow.appendChild(b);
      });
      av.appendChild(avRow);
      content.appendChild(av);
    });

    /* -------- Sonido -------- */
    makeTab('sonido', 'Sonido', function () {
      var lc = section('Idioma');
      var language = Util.el('select', { class: 'xp-input', id: 'language-select' });
      language.appendChild(Util.el('option', { value: 'es', text: 'Español' }));
      language.appendChild(Util.el('option', { value: 'en', text: 'English' }));
      language.value = S.settings.language || 'es';
      language.addEventListener('change', function () {
        S.settings.language = language.value === 'en' ? 'en' : 'es';
        if (NS.I18n) NS.I18n.set(S.settings.language);
        NS.State.saveNow();
      });
      lc.appendChild(row('Idioma del sistema', language));
      content.appendChild(lc);

      var sc = section('Efectos de sonido');
      var toggle = Util.el('button', {
        class: 'xp-btn', text: S.settings.sound ? 'Sonido: ACTIVADO' : 'Sonido: DESACTIVADO'
      });
      toggle.addEventListener('click', function () {
        S.settings.sound = !S.settings.sound;
        NS.Audio.setEnabled(S.settings.sound);
        render(body);
      });
      sc.appendChild(row('Sonido del sistema', toggle));
      var music = Util.el('input', { type: 'range', min: '0', max: '100', step: '1',
        value: String(Math.round(NS.Score.volume() * 100)), 'aria-label': 'NovaVista OST' });
      var level = Util.el('output', { text: music.value + '%' });
      music.addEventListener('input', function () {
        S.settings.scoreVolume = Number(music.value) / 100;
        level.textContent = music.value + '%';
        NS.Score.sync();
      });
      music.addEventListener('change', function () { NS.State.saveNow(); });
      sc.appendChild(row(NS.I18n.get() === 'en' ? 'Adaptive music' : 'Música ambiental', Util.el('div', {}, [music, level])));
      var test = Util.el('button', { class: 'xp-btn', text: 'Probar sonido' });
      test.addEventListener('click', function () { NS.Audio.startup(); });
      sc.appendChild(row('', test));
      content.appendChild(sc);

      var nc = section('Notificaciones');
      var ntog = Util.el('button', {
        class: 'xp-btn', text: S.settings.notifs === false ? 'Notificaciones: DESACTIVADAS' : 'Notificaciones: ACTIVADAS'
      });
      ntog.addEventListener('click', function () {
        S.settings.notifs = S.settings.notifs === false;
        render(body);
      });
      nc.appendChild(row('Avisos informativos (las alertas importantes siempre se muestran)', ntog));
      content.appendChild(nc);
    });

    /* -------- Cuenta -------- */
    makeTab('cuenta', 'Cuenta', function () {
      var sc = section('Identidad de usuario');
      var inp = Util.el('input', { class: 'xp-input', value: S.profile.name, maxlength: '20' });
      var save = Util.el('button', { class: 'xp-btn', text: 'Cambiar nombre' });
      save.addEventListener('click', function () {
        var v = inp.value.trim().slice(0, 20);
        if (!v) { NS.UI.alert('Cuenta', 'Escribe un nombre válido.', 'ic-info'); return; }
        S.profile.name = v;
        NS.Taskbar.buildStartMenu();
        if (NS.State.saveNow()) {
          NS.UI.toast('Cuenta', 'Nombre actualizado a «' + Util.esc(v) + '».', 'good', 'ic-users');
        } else {
          NS.UI.toast('Cuenta', 'El nombre cambió en esta sesión. El guardado no está disponible.', 'important', 'ic-users');
        }
      });
      sc.appendChild(row('Nombre de usuario', inp));
      sc.appendChild(row('', save));
      content.appendChild(sc);

      // cuenta en línea (servidor)
      var os = section('Cuenta en línea');
      if (NS.Online && NS.Online.isOnline() && NS.Online.user()) {
        var u = NS.Online.user();
        os.appendChild(Util.el('div', { class: 'cfg-info', html:
          'Conectado como <b>' + Util.esc(u.username) + '</b> (nivel ' + (u.level || 1) + ')<br>' +
          'Tu guardado se sincroniza con el servidor cada ~45 s y al cerrar sesión.'
        }));
        var syncBtn = Util.el('button', { class: 'xp-btn', text: 'Sincronizar ahora' });
        syncBtn.addEventListener('click', function () {
          NS.Online.syncNow().then(function (ok) {
            NS.UI.toast('Cuenta en línea', ok ? 'Guardado subido al servidor.' : 'El servidor no está disponible ahora.', ok ? 'good' : 'dim', 'ic-save');
          });
        });
        os.appendChild(syncBtn);
        var outBtn = Util.el('button', { class: 'xp-btn', text: 'Cerrar sesión en línea' });
        outBtn.addEventListener('click', function () {
          NS.Online.logout();
          NS.UI.toast('Cuenta en línea', 'Sesión cerrada. El juego seguirá en modo local.', 'dim', 'ic-logout');
          NS.WM.rerender('settings');
        });
        os.appendChild(outBtn);
      } else {
        os.appendChild(Util.el('div', { class: 'cfg-info', html:
          'No hay sesión en línea. El servidor con base de datos (cuentas reales, rankings y guardado en la nube) está disponible en ' +
          '<b>Panel de control</b> al iniciar el sistema con una cuenta de servidor.'
        }));
      }
      content.appendChild(os);

      var st = section('Estadísticas de la partida');
      st.appendChild(Util.el('div', { class: 'cfg-info', html:
        'Instalado el: <b>' + Util.fmtDate(S.meta.createdAt) + '</b><br>' +
        'Tiempo jugado: <b>' + Util.fmtDuration(S.meta.totalPlayMs) + '</b><br>' +
        'Asaltos completados: <b>' + S.meta.runsDone + '</b> · Rastreados: <b>' + S.meta.runsTraced + '</b><br>' +
        'Nodos drenados: <b>' + S.meta.nodesDrained + '</b> · NovaCoins acumuladas (histórico): <b>' + Util.fmtNum(S.meta.allTimeCoins) + '</b><br>' +
        'Puntos de legado: <b>' + S.currencies.legacy + '</b> (+' + (S.currencies.legacy * 3) + ' % de ingresos)'
      }));
      content.appendChild(st);
    });

    /* -------- Sistema -------- */
    makeTab('sistema', 'Sistema', function () {
      var eraIndex = S.meta.era || 0;
      var eras = NS.Catalog.ERAS;
      var currentEra = eras[eraIndex];
      var nextEra = eras[eraIndex + 1];
      var eraSec = section('Evolución del sistema');
      var timeline = Util.el('div', { class: 'era-timeline' });
      eras.forEach(function (e, i) {
        var step = Util.el('div', { class: 'era-step' + (i < eraIndex ? ' done' : '') + (i === eraIndex ? ' current' : '') });
        step.appendChild(Util.el('b', { text: String(e.year) }));
        step.appendChild(Util.el('span', { text: e.name.replace('NovaVista ', '') }));
        timeline.appendChild(step);
      });
      eraSec.appendChild(timeline);
      eraSec.appendChild(Util.el('div', { class: 'era-current', html: '<b>' + Util.esc(currentEra.name) + '</b><br>' + Util.esc(currentEra.desc) }));
      var pendingCase = NS.CTF.jobs.find(function (job) {
        return job.type === 'main' && job.era === eraIndex && !NS.CTF.isCompleted(job.id) && (!job.prereq || NS.CTF.isCompleted(job.prereq));
      });
      if (pendingCase) {
        var letter = Util.el('button', { class: 'xp-btn era-letter', text: (english ? 'Read mail · ' : 'Leer correo · ') + pendingCase.title });
        letter.addEventListener('click', function () { NS.CaseMail.open(pendingCase.id); });
        eraSec.appendChild(letter);
      }
      if (nextEra) {
        var upgrade = NS.State.eraUpgradeStatus();
        var english = NS.I18n.get() === 'en';
        var campaignCase = NS.CTF.jobs.find(function (job) { return job.id === nextEra.campaign; });
        var required = NS.State.hardwareForEra(eraIndex);
        if (required) {
          var hardware = S.hardware[required.id];
          eraSec.appendChild(Util.el('p', { class: 'cfg-info era-requirement', text: (english ? 'Required component: ' : 'Componente requerido: ') + required.name
            + (hardware === 'installed' ? (english ? ' · installed' : ' · montado')
              : hardware === 'delivered' ? (english ? ' · ready to install below' : ' · listo para montar abajo')
              : (english ? ' · order at MontaPC' : ' · disponible en MontaPC')) }));
        }
        var funded = !!S.ctf.completed[nextEra.campaign];
        var info = funded
          ? (english ? 'NovaOps has covered the licence for this upgrade.' : 'NovaOps ha cubierto la licencia de esta actualización.')
          : (english ? 'Complete «' + campaignCase.title + '» to earn the licence, or meet the purchase requirements below.' : 'Completa «' + campaignCase.title + '» para conseguir la licencia o cumple los requisitos de compra.');
        eraSec.appendChild(Util.el('p', { class: 'cfg-info', text: info }));
        if (!funded) {
          eraSec.appendChild(Util.el('p', { class: 'cfg-info', text: (english ? 'Level ' : 'Nivel ') + S.currencies.level + '/' + nextEra.level
            + (english ? ' · Legacy ' : ' · Legado ') + S.currencies.legacy + '/' + nextEra.legacy
            + ' · ' + Util.fmtMoney(S.currencies.cash) + ' / ' + Util.fmtMoney(nextEra.cash)
            + ' · ' + Math.floor(S.currencies.novaCoins) + '/' + nextEra.coins + ' NC' }));
        }
        var eraBtn = Util.el('button', { class: 'xp-btn primary era-upgrade-btn', text: 'Instalar ' + nextEra.name });
        eraBtn.disabled = !upgrade.ok;
        eraBtn.addEventListener('click', function () {
          var message = upgrade.sponsored
            ? (english ? 'Install this free update to continue the campaign?' : '¿Instalar esta actualización gratuita para continuar la campaña?')
            : 'La instalación cuesta <b>' + Util.fmtMoney(nextEra.cash) + '</b> y <b>' + nextEra.coins + ' NovaCoins</b>.';
          eraBtn.disabled = true;
          NS.UI.confirm('Actualización de época', message).then(function (ok) {
            eraBtn.disabled = !NS.State.eraUpgradeStatus().ok;
            if (!ok) return;
            var result = NS.State.upgradeEra();
            if (!result.ok) { NS.UI.alert('Actualización', 'Todavía no cumples todos los requisitos.', 'ic-warning'); return; }
            NS.State.saveNow();
            NS.HardwareShop.transition(result.def, function () {
              NS.Desktop.refresh();
              NS.Taskbar.buildStartMenu();
              NS.Desktop.refreshGuide();
              NS.Mail.refreshBadge();
              if (NS.WM.isOpen('email')) NS.WM.rerender('email');
              NS.HardwareShop.refreshStore();
              NS.UI.toast('Nueva época instalada', result.def.name + ' ya está en funcionamiento. Revisa NovaMail.', 'important', 'ic-logo');
              NS.HardwareShop.openSystem();
            });
          });
        });
        eraSec.appendChild(eraBtn);
      } else eraSec.appendChild(Util.el('div', { class: 'cfg-info', text: 'Has alcanzado la última época disponible. RED-NOVA todavía tiene secretos que revelar.' }));
      content.appendChild(eraSec);
      if (NS.HardwareShop) NS.HardwareShop.renderWorkbench(content, NS.HardwareShop.openSystem);

      var sc = section('Guardado');
      var exp = Util.el('button', { class: 'xp-btn', text: 'Exportar código de guardado' });
      exp.addEventListener('click', function () {
        var code = NS.Save.exportSave(S);
        if (!code) { NS.UI.alert('Sistema', 'No se pudo exportar.', 'ic-error'); return; }
        NS.UI.dialog({
          title: 'Exportar guardado', icon: 'ic-save',
          message: 'Copia este código (incluye firma de integridad). Puedes importarlo en otro navegador o equipo desde Panel de control → Sistema.',
          input: true, inputValue: code
        });
      });
      sc.appendChild(row('Exportar', exp));

      var imp = Util.el('button', { class: 'xp-btn', text: 'Importar código de guardado' });
      imp.addEventListener('click', function () {
        NS.UI.dialog({
          title: 'Importar guardado', icon: 'ic-save',
          message: 'Pega el código de guardado. Debe tener una firma válida.',
          input: true
        }).then(function (code) {
          if (!code) return;
          var res = NS.Save.importSave(code);
          if (!res.ok) { NS.UI.alert('Importar', 'Importación rechazada: ' + Util.esc(res.error), 'ic-error'); return; }
          NS.UI.confirm('Importar', '¿Sustituir la partida actual por la importada? Se guardará con la firma de esta instalación.')
            .then(function (ok) {
              if (!ok) return;
              var st = res.state;
              st.meta.installId = S.meta.installId; // la sal sigue siendo local
              NS.Save.wipe();
              NS.Save.save(st); // persistir la partida importada firmada localmente
              window.location.reload();
            });
        });
      });
      sc.appendChild(row('Importar', imp));
      content.appendChild(sc);

      var sf = section('Sistema');
      var fmt = Util.el('button', { class: 'xp-btn danger', text: 'Formatear C: (prestige)' });
      fmt.addEventListener('click', function () {
        var s = NS.State.get();
        var pending = Math.floor(10 * Math.sqrt(Math.max(0, s.meta.allTimeCoins))) - s.currencies.legacy;
        if (pending <= 0) {
          NS.UI.alert('Formatear', 'Aún no has acumulado suficiente legado. Sigue ganando NovaCoins (en total, histórico).', 'ic-warning');
          return;
        }
        NS.UI.confirm('Formatear C:',
          'Esto borra TODO tu progreso actual (dinero, seguidores, bots, mejoras, implantes, asaltos) a cambio de <b>' + pending +
          ' puntos de legado</b> (+3 % de ingresos permanentes cada uno).<br><br>Es el «prestige» de NovaVista. ¿Continuar?')
          .then(function (ok) {
            if (!ok) return;
            var r = NS.State.format();
            if (r.ok) {
              NS.Desktop.refresh();
              NS.Taskbar.buildStartMenu();
              NS.State.saveNow();
              if (NS.WM.isOpen('settings')) NS.WM.rerender('settings');
            } else NS.UI.alert('Formatear', 'No se pudo formatear.', 'ic-warning');
          });
      });
      sf.appendChild(row('Formatear sistema', fmt));
      content.appendChild(sf);

      var ab = section('Acerca de NovaVista');
      ab.appendChild(Util.el('div', { class: 'cfg-info', html:
        'NovaVista — un sistema operativo de ficción con juego incremental y rasgos roguelite.<br>' +
        '© 2004–2026 NovaCorp Systems (ficción). Obra original inspirada en la evolución general de los sistemas de escritorio; no afiliada, respaldada ni distribuida por Microsoft u otros fabricantes.<br>' +
        'Las marcas citadas en la documentación pertenecen a sus titulares. Los nombres, iconos, sonidos e interfaces del juego son originales. Ninguna conexión real se realiza.<br>' +
        'Núcleo v2 · Integridad de guardado: <b>firma verificada</b>.'
      }));
      content.appendChild(ab);
    });

    body.appendChild(tabs);
    body.appendChild(content);
    // activar primera pestaña
    var first = Util.$('.tab-btn', tabs);
    if (first) first.click();
  }

  NS.Apps.register({
    id: 'settings', title: 'Panel de control', icon: 'ic-settings',
    desktop: true, w: 520, h: 460, minW: 400, minH: 340,
    render: render
  });
})();
