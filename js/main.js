/* ============================================================
   NovaVista 2004 — Arranque principal y bucle del juego
   ============================================================ */
// Orden de carga de todos los módulos (registran sus aplicaciones al evaluarse).
import './core/utils.js';
import './core/digest.js';
import './core/i18n.js';
import './core/security.js';
import './core/audio.js';
import './core/score.js';
import './core/catalog.js';
import './core/save.js';
import './core/assets.js';
import './core/art.js';
import './core/media.js';
import './core/era-icons.js';
import './core/online.js';
import './core/state.js';
import './core/wm.js';
import './core/events.js';
import './core/physics.js';
import './apps/boot.js';
import './apps/login.js';
import './apps/dialogs.js';
import './apps/desktop.js';
import './apps/taskbar.js';
import './apps/software.js';
import './apps/settings.js';
import './apps/files.js';
import './apps/terminal.js';
import './apps/email.js';
import './apps/bank.js';
import './apps/social.js';
import './apps/browser.js';
import './apps/av.js';
import './apps/ctf.js';
import './apps/investigation.js';
import './apps/corkboard.js';
import './apps/case-world.js';
import './apps/dossiers.js';
import './apps/aero-card.js';
import './apps/aero-saver.js';
import './apps/hardware-shop.js';
import './apps/circuit.js';
import './apps/era-web.js';
import './apps/web-secrets.js';
import './apps/net.js';
import './apps/manual.js';
import './apps/onboarding.js';
import './apps/msn.js';
import './apps/pinball.js';
import './apps/pool.js';
import './apps/minesweeper.js';
import './apps/achievements.js';
import './apps/taskmgr.js';
import './apps/ranking.js';
import './apps/notepad.js';
import './apps/calc.js';
import './apps/player.js';
import { NS } from './core/ns.js';
import { Util } from './core/utils.js';
import { I18n } from './core/i18n.js';
import { TaskMgr } from './apps/taskmgr.js';
import { State } from './core/state.js';
import { Taskbar } from './apps/taskbar.js';
import { Event } from './core/events.js';
import { Desktop } from './apps/desktop.js';
import { Boot } from './apps/boot.js';
import { Score } from './core/score.js';
import { Tutorial } from './apps/onboarding.js';
import { AeroSaver } from './apps/aero-saver.js';
import { Catalog } from './core/catalog.js';
import { CaseMail } from './apps/case-world.js';
import { WM } from './core/wm.js';
import { Sec } from './core/security.js';
import { Online } from './core/online.js';
import { Save } from './core/save.js';


var started = false;
var desktopStarted = false;
var prev = 0;
var trayTick = 0;

function init() {
  if (started) return;
  started = true;

  // Iconos estáticos del HTML: <img data-icon="..."> -> PNG incrustado
  Util.applyDataIcons(document);
  if (I18n) I18n.init();

  // Atajos globales + easter eggs
  var konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var konamiIdx = 0;
  var konamiUsed = false;
  document.addEventListener('keydown', function (e) {
    var key = e.key;
    if ((e.ctrlKey && e.altKey && key === 'Delete') || (e.ctrlKey && e.shiftKey && key === 'Escape')) {
      e.preventDefault();
      if (TaskMgr && TaskMgr.open) TaskMgr.open();
      return;
    }
    if (key === konami[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === konami.length) {
        konamiIdx = 0;
        if (!konamiUsed) {
          konamiUsed = true;
          State.addCash(50);
          NS.UI.toast('Código Konami', '¡Truco activado! +' + Util.fmtMoney(50) + ' (una vez por sesión).', 'good', 'ic-egg');
          NS.Audio.startup();
        } else {
          NS.UI.toast('Código Konami', 'Ya usaste el truco esta sesión.', 'dim', 'ic-egg');
        }
      }
    } else if (key.indexOf('Arrow') === 0 || key === 'b' || key === 'a') {
      konamiIdx = key === konami[0] ? 1 : 0;
    }
  });

  Taskbar.init();
  Event.init();

  // El escritorio se construye detrás de la pantalla de inicio de sesión
  Desktop.buildIcons();

  // Secuencia de arranque
  Boot.run();
}

/* Se ejecuta al iniciar sesión con una cuenta */
function enterDesktop() {
  if (desktopStarted) return;
  desktopStarted = true;

  var res = State.loadGame();
  var S = State.get();
  S.meta.bootCount++;
  if (I18n) {
    var storedLang = I18n.get();
    if (!S.settings.language || (S.meta.bootCount <= 1 && storedLang === 'en')) S.settings.language = storedLang;
    I18n.set(S.settings.language, false);
  }

  // Aplicar ajustes del perfil
  Desktop.refresh();
  Desktop.buildIcons();
  NS.Audio.setEnabled(S.settings.sound);
  // El sonido es opcional: un fallo de audio no debe impedir entrar al escritorio.
  try { NS.Audio.startup(); } catch (e) {}
  try { Score.begin(); } catch (e) {}
  Taskbar.buildStartMenu();
  Taskbar.refreshTray();
  Taskbar.updateLanguage();
  Tutorial.begin();
  AeroSaver.init();

  // Reloj de la bandeja + dinero en vivo
  Taskbar.tickClock();
  Taskbar.updateMoney();
  setInterval(function () {
    Taskbar.tickClock();
    Taskbar.updateMoney();
  }, 1000);

  // Avisos de carga
  if (res.restored) {
    NS.UI.toast('Integridad del guardado', 'El guardado principal estaba modificado o corrupto. Se restauró la última copia de seguridad válida.', 'important', 'ic-warning');
  }
  if (res.quarantined) {
    NS.UI.toast('¡CUARENTENA!', 'Se detectó un guardado manipulado y no había copia válida. El sistema se reinició en modo seguro: no se guardará progreso hasta restaurar en NovaShield.', 'important', 'ic-error');
  }

  // Bienvenida en el primer arranque de la cuenta
  if (S.meta.bootCount <= 1) {
    NS.UI.dialog({
      title: 'Bienvenido a NovaVista 2004',
      icon: 'ic-hacker',
      message: '<div class="welcome-card"><div class="welcome-kicker">CUENTA ACTIVADA</div>' +
        '<div class="welcome-name">Hola, ' + Util.esc(S.profile.name) + '.</div>' +
        '<p>NovaNet conserva páginas que nadie recuerda haber publicado. Tu primer cliente espera una respuesta.</p>' +
        '<div class="welcome-goals"><span>El paquete inicial incluye <b>NovaMail, NovaOps y NovaNet</b>.</span><span>Instala las tres gratis y abre el mensaje de N0VA_SYS.</span><span>También puedes elegir cada programa en el Centro de software.</span></div>' +
        '</div>',
      buttons: [{ label: 'Instalar gratis y leer el correo', value: 'case', primary: true }, { label: 'Centro de software', value: 'software' }, { label: 'Explorar el escritorio', value: 'desktop' }]
    }).then(function (action) {
      if (action === 'case') {
        ['email', 'net', 'browser'].forEach(function (id) {
          if (Catalog.SOFTWARE[id] === 0) State.installApp(id);
        });
        State.saveNow();
        Desktop.buildIcons();
        Taskbar.buildStartMenu();
        CaseMail.open('main-source');
      }
      if (action === 'software') WM.open('software');
    });
  }

  // Cálculo offline (una sola vez por sesión)
  var now = Date.now();
  var delta = now - (S.meta.lastSeen || now);
  if (delta > 60000 && !Sec.isQuarantined()) {
    State.offline(delta);
  }

  // Bucle del juego
  prev = Date.now();
  setInterval(loop, 200);

  // Guardado periódico
  var syncCount = 0;
  setInterval(function () {
    State.saveNow();
    // sincronización con el servidor cada ~45 s si hay sesión en línea
    syncCount++;
    if (Online && Online.isOnline() && syncCount % 3 === 0) {
      Online.syncNow();
    }
  }, 15000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      State.saveNow();
      if (Online && Online.isOnline()) Online.syncNow();
    }
  });
  window.addEventListener('beforeunload', function () {
    State.saveNow();
    if (Online && Online.isOnline()) Online.pushSave(Save.exportSave(State.get()));
  });
  window.addEventListener('pagehide', function () {
    State.saveNow();
    if (Online && Online.isOnline()) Online.pushSave(Save.exportSave(State.get()));
  });

  // Clics en el escritorio
  Util.$('#desktop').addEventListener('contextmenu', function (e) {
    if (e.target.closest('.window')) return;
    Desktop.onContext(e);
  });
}

function loop() {
  var now = Date.now();
  var dt = now - prev;
  prev = now;
  try {
    Sec.periodicChecks();
    State.tick(dt);
    WM.tickAll();
    trayTick++;
    if (trayTick % 10 === 0) {
      Taskbar.refreshTray();
      State.verify();
      if (NS.Mail && NS.Mail.refreshBadge) NS.Mail.refreshBadge();
      if (Desktop && Desktop.refreshGuide) Desktop.refreshGuide();
    }
  } catch (e) {
    // El juego nunca debe romperse por un error de UI
    if (window.console && console.error) console.error('[NovaVista]', e);
  }
}

NS.Main = { init: init, enterDesktop: enterDesktop, afterBoot: enterDesktop };
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

export const Main = NS.Main;
