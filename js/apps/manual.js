/* ============================================================
   NovaVista 2004 — Manual de usuario (tutorial de inicio)
   ============================================================ */
import { NS } from '../core/ns.js';
import { Util } from '../core/utils.js';
import { State } from '../core/state.js';
import { I18n } from '../core/i18n.js';
import { CTF } from './ctf.js';
import { WM, Apps } from '../core/wm.js';


function h2(t) { return '<div class="manual-h2">' + Util.esc(t) + '</div>'; }
function p(html) { return '<div class="manual-p">' + html + '</div>'; }
function tip(html) { return '<div class="manual-tip"><b>CONSEJO:</b> ' + html + '</div>'; }
function warn(html) { return '<div class="manual-warn"><b>AVISO:</b> ' + html + '</div>'; }

function render(body) {
  body.innerHTML = '';
  body.className = 'manual-wrap';
  var s = State.get();
  if (I18n && I18n.get() === 'en') {
    body.innerHTML = '<div class="manual-title">NovaVista 2004 Manual</div>' +
      '<div class="manual-sub">Your PC is your investigation desk. This guide covers investigations, progression, eras, and every optional activity. · User: ' + Util.esc(s.profile.name) + '</div>' +
      '<div class="manual-h2">1 · Your first five actions</div><ol class="manual-steps">' +
      '<li>Install <b>NovaMail</b> for free and read the message from N0VA_SYS.</li>' +
      '<li>Follow the link to NovaOps and accept the case.</li>' +
      '<li>Open the address in NovaNet. Use View or right-click to inspect the source.</li>' +
      '<li>Submit the code following FLAG: in NovaOps.</li><li>Visit the registry, compare the records and attach the documents supporting your answer.</li></ol>' +
      '<div class="manual-h2">2 · Accounts and saving</div><div class="manual-p">Each local or online account keeps separate progress and competes in the rankings. The game saves every 15 seconds and when you shut down. You can export a signed save from Control Panel.</div>' +
      '<div class="manual-h2">3 · Income and progression</div><div class="manual-p"><b>Investigations:</b> cash, XP, fame, NovaCoins, and reputation. <b>Bank:</b> compound interest. <b>MyNova:</b> followers and trends. <b>Tactical Network:</b> optional cash and data raids. <b>NovaClick, Botnet, and Market:</b> alternative income.</div>' +
      '<div class="manual-tip"><b>TIP:</b> The next main case is always shown on the desktop. Side jobs never block the story, so use them whenever you need money or practice.</div>' +
      '<div class="manual-h2">4 · Main gameplay: investigations</div><div class="manual-p">NovaOps separates the <b>main campaign</b>, self-contained <b>side jobs</b>, and the expandable <b>Infinite Archive</b> endgame. Select a card to read its client, context, exact objective, difficulty, and reward before accepting it.</div>' +
      '<div class="manual-p">Challenges teach one concept at a time: inspect local HTML, audit weak FTP credentials, shift Caesar ciphers, identify dictionary hashes, unwrap encoding layers, and reconstruct packets. Everything runs inside this fictional offline game; no real service is targeted.</div>' +
      '<div class="manual-p">Hints never erase progress, but reduce the reputation earned. The Laboratory upgrades the source mapper, wordlist, decoder, and hash rig. Field consumables can fill a likely answer or isolate useful traffic.</div>' +
      '<div class="manual-h2">4B · Optional tactical network</div><div class="manual-p">The Network Map remains a short roguelite side activity. Servers telegraph their ICE action; counter it with Ghost, Spoof, or Overload, manage energy and trace, and cash out whenever you want. Its rewards help with upgrades, but it does not gate the main story.</div>' +
      '<div class="manual-h2">5 · NovaCoins, implants and legacy</div><div class="manual-p">NovaCoins come from missions, bots and deep network nodes. Spend them on permanent implants. Formatting C: resets normal progress and grants permanent legacy points; each adds 3% income.</div>' +
      '<div class="manual-warn"><b>WARNING:</b> Format only when the Control Panel shows a meaningful legacy gain.</div>' +
      '<div class="manual-h2">6 · Rankings and security</div><div class="manual-p">Power measures wealth and infrastructure. Hacker ELO rewards successful raids and penalizes traces. NovaShield protects cash and data from random threats; upgrade its engine and firewall.</div>' +
      '<div class="manual-h2">7 · Games and tools</div><div class="manual-p"><b>NovaPinball:</b> A/D or arrow keys control flippers; hold Space to launch. <b>NovaPool:</b> drag from the cue ball to aim and set power. <b>Minesweeper:</b> left click opens, right click flags. Notepad, Calculator, Messenger and NovaMedia Player are fully usable desktop apps.</div>' +
      '<div class="manual-tip"><b>TIP:</b> Try the Konami code or type <span class="manual-kbd">cat</span> in the terminal. Ctrl+Shift+Esc opens Task Manager.</div>';
    addGuideButton(body);
    return;
  }

  var html = '';
  html += '<div class="manual-title">Manual de NovaVista 2004</div>';
  html += '<div class="manual-sub">Tu PC es tu mesa de investigación. Esta guía explica los expedientes, la progresión, las épocas y todas las actividades opcionales. · Usuario: ' + Util.esc(s.profile.name) + '</div>';

  html += h2('1 · Tu primer caso');
  html += '<ol class="manual-steps">' +
    '<li>Instala <b>NovaMail</b> gratis y lee el correo de N0VA_SYS.</li>' +
    '<li>Desde el mensaje, abre <b>NovaOps</b> y acepta «La página que no existe».</li>' +
    '<li>Sigue la dirección del encargo. En NovaNet, usa el menú <b>Ver</b> o haz clic derecho en la página para inspeccionar el código.</li>' +
    '<li>Entrega en NovaOps el código que sigue a <b>FLAG:</b>. Conserva los guiones.</li>' +
    '<li>Abre el registro de RED-NOVA. Compara los documentos, adjunta los que justifican tu conclusión y vuelve a NovaOps para firmar el informe.</li>' +
    '</ol>';

  html += h2('2 · Arranque y cuentas');
  html += p('Al encender el equipo verás la pantalla de inicio de sesión. Crea una <b>cuenta</b> con nombre y avatar: cada cuenta guarda su progreso por separado y compite en los <b>rankings locales</b>.');
  html += p('Desde el menú Inicio puedes <b>cerrar sesión</b> para volver a la pantalla de cuentas. La partida se guarda sola cada 15 segundos y al apagar.');

  html += h2('3 · Cómo financiar tu equipo');
  html += p('<b>Banco:</b> intereses compuestos sobre el saldo. Guarda dinero y sube <i>Mejora de intereses</i> (+0,04 %/s por nivel) y <i>Certificado de depósito</i>.');
  html += p('<b>MyNova:</b> seguidores = publicidad. La <i>Chapa verificada</i> añade crecimiento orgánico (seguidores por segundo).');
  html += p('<b>Investigaciones:</b> la actividad principal. La campaña paga dinero, XP, fama, NovaCoins y reputación; los encargos secundarios sirven para practicar y financiar mejoras sin bloquear la historia.');
  html += p('<b>Red táctica:</b> asaltos breves de pocos nodos. Si terminas uno limpio mientras tienes un caso abierto, interceptas un documento que vale como pista sin perder reputación.');
  html += p('<b>NovaClick:</b> en el navegador. Haz clic para ganar impresiones y cámbialas por dinero (autoclic y CPM mejorables).');
  html += p('<b>Botnet:</b> compra bots en el banco (pestaña Minería) para minar NovaCoins pasivamente.');
  html += p('<b>Mercado:</b> compra NovaCoins barato y véndelas caras. El precio fluctúa entre 6 $ y 60 $.');
  html += p('<b>Para qué sirve el dinero:</b> además del hardware y las herramientas del Laboratorio, puedes pagar a un informante para ver una pista. La fama de MyNova también compra pistas en el foro.');
  html += tip('El siguiente contrato principal siempre aparece en el widget del escritorio. Los secundarios llegan por correo al avanzar y nunca bloquean la historia.');

  html += h2('4 · Investigar en NovaOps');
  html += p('<b>NovaOps</b> separa la campaña principal, los encargos secundarios con lore propio y el <b>Archivo ∞</b> de endgame. Antes de aceptar una tarjeta puedes leer cliente, contexto, objetivo exacto, dificultad y recompensa.');
  html += p('Los retos introducen una idea cada vez: <b>inspeccionar HTML</b> local, auditar credenciales FTP débiles, descifrar César, reconocer hashes de diccionario, desmontar capas de codificación y reconstruir paquetes. Todo ocurre dentro de la ficción local del juego; no se ataca ningún servicio real.');
  html += p('<b>Tablero:</b> fija las pistas descargadas, únelas con hilo y genera un informe. Arriba verás en qué caso y etapa lo dejaste.');
  html += p('<b>Fuentes:</b> citar a Rita en un informe sustituye a un documento, pero ella lo recuerda. Tras dos informes con su nombre deja de ayudarte. Proteger a tus fuentes y resolver sin pistas abre un final distinto.');
  html += p('Abre <b>Cómo avanzar</b> para orientarte gratis. Tras dos fallos se abre automáticamente. Si necesitas otra pista, verás su coste antes de pedirla. Puedes releerla gratis durante esa etapa.');
  html += tip('Cierra NovaOps para continuar luego con tu borrador. Abandonar el encargo reinicia sus etapas.');
  html += p('En <b>Laboratorio</b> puedes mejorar el mapeador de fuentes, la wordlist, el descifrador y el rig de hashes. Los consumibles —wordlists filtradas, tablas arcoíris y capturadores— resuelven trabajo repetitivo o aíslan tráfico útil.');
  html += tip('La campaña atraviesa Classic, Aero, Metro y Nova. Si el siguiente caso pertenece a otra época, el widget te manda directamente a Panel de control → Sistema y muestra qué debes instalar.');

  html += h2('4B · La Red táctica opcional');
  html += p('El Mapa de Red conserva un roguelite corto con <b>pocos nodos</b>. El ICE anuncia su maniobra: Fantasma, Suplantar y Sobrecarga la contrarrestan. Gestiona energía y rastro, usa herramientas y desconéctate para cobrar cuando quieras.');
  html += warn('La Red táctica aporta dinero, datos y NovaCoins, pero nunca bloquea la campaña principal. Es una actividad alternativa para variar el ritmo.');

  html += h2('5 · NovaCoins, implantes y legado');
  html += p('Las <b>NovaCoins</b> son la moneda meta: sobreviven a cada asalto. Se obtienen minando, en nodos oscuros, en el MasterServer y en misiones.');
  html += p('Gástalas en <b>implantes</b> (Mapa de Red → Equipo): energía máxima, sigilo, CPU, botín, ingresos y caída de herramientas. Los implantes son permanentes: esa es la progresión roguelite.');
  html += p('Cuando acumules muchas NovaCoins (en total), ve a <b>Panel de control → Sistema → Formatear C:</b>. Reiniciarás el progreso a cambio de <b>puntos de legado</b> (+3 % de ingresos permanentes cada uno). Es el prestige del juego.');
  html += tip('No formatees a la ligera: el legado se calcula con las NovaCoins acumuladas <b>en total</b> (histórico). Cuanto más esperes, más legado ganas.');

  html += h2('6 · Rankings y rivales');
  html += p('La app <b>Rankings NovaVista</b> compara tu cuenta con las demás cuentas (locales o del servidor en línea) y con rivales NPC. Dos tablas: <b>Poder</b> (riqueza, seguidores, bots, implantes y legado) y <b>Elo Hacker</b> (MasterServers drenados, nodos, asaltos y rastreos). ¿Podrás superar a NullPointer?');
  html += p('Con una <b>cuenta en línea</b> (pantalla de inicio de sesión → sección en línea), el ranking se calcula en el servidor con los guardados de todos los jugadores reales.');

  html += h2('7 · No te dejes infectar');
  html += p('<b>NovaShield</b> bloquea amenazas aleatorias (troyanos, gusanos, phishing). Sube el <b>motor antivirus</b> y el <b>cortafuegos</b> para aumentar la probabilidad de bloqueo.');
  html += warn('Si el sistema entra en <b>cuarentena</b> (por manipulación del guardado o del juego), deja de guardar progreso. Restaura una copia de seguridad válida en NovaShield para salir.');

  html += h2('8 · Preguntas rápidas');
  html += p('<b>¿Disco lleno?</b> Vende datos en Mis Archivos o amplía el disco (<i>Disco duro mayor</i>).');
  html += p('<b>¿Sin energía?</b> Espera a que se regenere, usa gusanos o sube <i>Memoria RAM</i> y <i>Disipador térmico</i>.');
  html += p('<b>¿Sin dinero para el banco?</b> Los préstamos dan liquidez rápida (con interés), o drena un nodo de nivel bajo.');
  html += p('<b>¿Herramientas?</b> En Descargas del navegador con dinero, o como botín al drenar nodos.');
  html += p('<b>¿Guardado?</b> Se guarda solo cada 15 s y al cerrar, en la clave de tu cuenta. Exporta un código firmado en Panel de control → Sistema.');

  html += h2('9 · Juegos y tiempo libre');
  html += p('<b>La música de NovaVista</b> · Ajusta la música ambiental en Panel de control → Sonido. Las cuatro notas de inicio cambian con las épocas. Investiga, instala juegos y completa favores en las webs para coleccionar sus temas en NovaMedia.');
  html += p('Elige Costa para escuchar temas tranquilos, Pista para bailar o Archivo para recuperar los clásicos. La pausa conserva tu posición. Pulsa ■ para recuperar la música del escritorio.');
  html += p('<b>Buscaminas</b> · Abre una casilla y activa Marcar banderas para señalar minas. Desactívalo para volver a abrir casillas. La cara reinicia el nivel actual.');
  html += p('<b>Circuito Nova</b> · Prueba el mismo recorrido tras mejorar el PC. La gráfica cambia la resolución y los fotogramas por segundo, la CPU controla los rivales y la memoria y el disco determinan cuántos objetos ves y cuándo aparecen.');
  html += p('<b>NovaPinball</b> (Centro de software): usa los botones o ← → para mover los flippers. Mantén Lanzar o Espacio para cargar. Enciende las dos dianas para activar el rescate de bola. Ganas $1 por cada 50 puntos al terminar.');
  html += p('<b>NovaPool 8-Ball</b> (Centro de software): arrastra con el ratón o con el dedo para apuntar. Cuanto más lejos de la blanca, más fuerza. Suelta para tirar. Ganas $25 por cada victoria contra la CPU.');
  html += p('<b>NovaMessenger</b> (escritorio): chatea con tus contactos. Algunos dan consejos... y de vez en cuando, algún dólar.');
  html += p('<b>Bloc de notas</b> y <b>Calculadora</b>: guarda documentos en tu cuenta y haz cuentas a la antigua.');
  html += p('<b>NovaMedia Player</b>: reproductor de los 2000s con 5 skins (Clásico, Candy, Hulk, Cromo, Neón), ecualizador y canciones generadas en tiempo real por tu tarjeta de sonido. Cambia de skin en el propio reproductor.');
  html += p('<b>Secretos:</b> prueba el <span class="manual-kbd">Código Konami</span> (arriba, arriba, abajo, abajo, izquierda, derecha, izquierda, derecha, B, A) o el comando <span class="manual-kbd">gato</span> en la terminal. Ctrl+Mayús+Esc abre el Administrador de tareas.');

  body.innerHTML = html;
  addGuideButton(body);
}

function addGuideButton(body) {
  NS.Tutorial.preferences(body);
  body.appendChild(passport());
  var english = I18n.get() === 'en';
  var completed = CTF.isCompleted('main-source');
  var label = completed ? (english ? 'Open NovaOps' : 'Abrir NovaOps') : (english ? 'Open first case guide' : 'Abrir guía del primer caso');
  var tourBtn = Util.el('button', { class: 'xp-btn primary manual-tour-btn', text: label });
  tourBtn.addEventListener('click', function () { NS.Tutorial.start(); });
  body.insertBefore(tourBtn, body.firstChild);
}

function stampKey(games) {
  return [games.circuitBest, games.pinCircuits, games.poolWins, Object.values(games.minesweeper.best).some(Boolean)].map(Boolean).join();
}

function passport() {
  var games = State.get().games;
  var en = I18n.get() === 'en';
  var stamps = [
    ['circuit', games.circuitBest, en ? 'Finish a race' : 'Cruza la meta en Circuito Nova'],
    ['pinball', games.pinCircuits, en ? 'Light all five bumpers' : 'Enciende los cinco rebotes en NovaPinball'],
    ['pool', games.poolWins, en ? 'Win a pool game' : 'Gana al billar'],
    ['minesweeper', Object.values(games.minesweeper.best).some(Boolean), en ? 'Clear a minefield' : 'Despeja un tablero del Buscaminas']
  ];
  var album = Util.el('section', { class: 'arcade-pass' });
  album.appendChild(Util.el('b', { text: en ? 'Arcade passport' : 'Pasaporte del recreativo' }));
  stamps.forEach(function (stamp) {
    var button = Util.el('button', { class: 'xp-btn small', text: (stamp[1] ? '✓ ' : '○ ') + stamp[2] });
    button.addEventListener('click', function () { WM.open(stamp[0]); });
    album.appendChild(button);
  });
  var complete = stamps.every(function (stamp) { return !!stamp[1]; });
  album.appendChild(Util.el('p', { text: complete
    ? (en ? 'CarlosGT · Behind the scoreboard I found our photograph. Someone wrote “See you in 2026” on the back. We took it in 2004.' : 'CarlosGT · Detrás del marcador encontré nuestra foto. Alguien escribió «Nos vemos en 2026» al dorso. La hicimos en 2004.')
    : (en ? 'Collect four stamps to read the note behind the scoreboard.' : 'Consigue los cuatro sellos para leer la nota oculta detrás del marcador.') }));
  album.dataset.stamps = stampKey(games);
  return album;
}

Apps.register({
  id: 'manual', title: 'Manual de NovaVista', icon: 'ic-book',
  desktop: true, w: 660, h: 540, minW: 480, minH: 380,
  render: render,
  tick: function () {
    var album = Util.$('.arcade-pass');
    if (album && album.dataset.stamps !== stampKey(State.get().games)) album.replaceWith(passport());
  }
});
