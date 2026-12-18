/* Letters and supporting pages drawn from the fictional RED-NOVA archive. */
import { NS } from '../core/ns.js';
import { Util as U } from '../core/utils.js';
import { I18n } from '../core/i18n.js';
import { State } from '../core/state.js';
import { CTF } from './ctf.js';
import { WM } from '../core/wm.js';

function tr(es, en) { return I18n.get() === 'en' ? en : es; }
var selected = null;
var letters = {
  'main-source': ['Cada vez que NovaCorp reinstala su intranet desaparece otra copia de la portada. Anoche conservé una. A la persona que compiló esa versión solo la conozco como A.R. Si dejó un mensaje para el próximo operador, traémelo antes de que borren también este espejo.', 'Each time NovaCorp reinstalls its intranet, another copy of the homepage disappears. I saved one last night. I only know the person who built it as A.R. Bring me anything they left for the next operator before this mirror disappears too.'],
  'main-ftp': ['La nota de A.R. menciona un operador compatible. En los inventarios viejos encontré un respaldo de Incremental. Quiero el informe que diga a quién pertenece el cargo de Arquitecto. Si ese nombre se podía heredar, cambia por completo a quién estamos buscando.', 'A.R.’s note mentions a compatible operator. I found an old Incremental backup. Look for the report that says who holds the Architect role. If that title could be inherited, it changes who we are looking for.'],
  'main-null': ['A mí también me ofrecieron el cargo. Antes de que cortaran mi línea grabé un mensaje entre dos pruebas de sonido. En el parte de cabina consta cómo empieza mi toma. Dime qué se oye después del indicativo. Necesito saber si todavía queda algo de mí allí.', 'They offered me the role too. Before they cut my line, I recorded a message between two sound checks. The studio log says how my take begins. Tell me what you hear after the call sign. I need to know whether any part of me is still there.'],
  'main-fingerprint': ['Buenas. Soy Rita, de control de calidad. La ficha de NULL y la tuya tienen nombres distintos, pero dejan la misma marca en el registro. Descarga el catálogo de moldes antes de que lo retiren y cruza las tres columnas con mi ficha. Quiero el código de fábrica, porque necesito saber cuántas veces imprimieron la misma persona.', 'Hi. Rita from quality control. NULL’s file and yours have different names, but they leave the same mark in the registry. Download the template catalog before they pull it and match its three columns against my report. I need the factory code to find out how many times they printed the same person.'],
  'main-stack': ['Rita tenía razón. Hay cosas en Aero que aún recuerdan Classic. Rescaté tres sobres de recuperación antes de que cubrieran la imagen. Solo uno lleva al registro del estreno. La hoja de custodia dice cuál y cómo lo empaquetaron. Busca el acta de lo que ocurrió aquella noche.', 'Rita was right. Parts of Aero still remember Classic. I recovered three envelopes before they covered the image. Only one leads to the launch register. The custody sheet identifies it and says how it was packed. Find the report of what happened that night.'],
  'main-packets': ['Durante años firmé bajas de usuarios que nunca llegué a conocer. Esta madrugada vi que las cuentas borradas seguían enviando tráfico. Te adjunto la captura y asumo la responsabilidad. Quiero saber qué intentaban decirnos.', 'For years I signed off on deleting users I had never met. Before dawn I saw that the deleted accounts were still sending traffic. I have attached the capture and I take responsibility. Find out what they were trying to tell us.'],
  'main-final': ['Si llegas al espejo, busca lo que dejé allí cuando aún podía entrar como NULL. Las voces que has recuperado merecen decidir qué será de ellas. Lee el paquete entero antes de elegir. Esta vez alguien tiene que recordar lo que pasó.', 'If you reach the mirror, look for what I left there when I could still log in as NULL. The voices you recovered deserve a say in what happens to them. Read the whole package before you decide. This time somebody has to remember what happened.'],
  'side-guestbook': ['El sábado tocamos por primera vez y el cartel tiene impresa la dirección del libro de visitas. Nuestro webmaster dejó de contestar. Entra en la página, encuentra el identificador de su panel y déjanos el enlace listo antes del concierto.', 'Our first gig is Saturday and the guestbook address is on the flyer. Our webmaster stopped replying. Find the panel identifier on the fan page so we can have it ready before the show.'],
  'side-photos': ['Mi primo subió las fotos de las vacaciones para enseñárselas a mi abuela. Ahora el enlace circula por el foro. Comprueba qué puede ver la cuenta photo y tráeme la confirmación para que podamos cerrarla.', 'My cousin uploaded the holiday photos for my grandmother. Now the link is going around the forum. Check what the photo account can see and bring me the confirmation so we can close it.'],
  'side-radio': ['Hace un mes despedimos a un técnico y ayer volvió a sonar su sintonía a mitad de mi programa. Antes de acusar a nadie quiero saber qué identificación se coló en antena.', 'We let a technician go last month. Yesterday I heard his theme halfway through my show. Before I accuse anyone, I need to know what station identification aired.'],
  'side-hash': ['Mañana abrimos la exposición de contraseñas imposibles de defender. La ironía es que nadie recuerda la del quiosco de la entrada. Te paso el registro que dejó la persona que montó la exposición.', 'Our exhibition of terrible passwords opens tomorrow. Naturally, nobody remembers the entrance kiosk password. Here is the log left by the person who built it.'],
  'side-archive': ['Encontré una cinta sin caja, detrás de la última balda. No es material de NovaCorp. Si el grupo que la grabó dejó firma, quiero catalogarla con su nombre.', 'I found an uncased tape behind the last shelf. It is not from NovaCorp. If its creators signed it, I want to put their name on the catalog entry.'],
  'side-exif': ['Esa foto del muelle es mía. La hice la última semana del ciber y ahora la publican como si fuera de anoche. No quiero que me crean, quiero que se pueda comprobar.', 'That pier photo is mine. I took it during the café’s last week and now it is shared as if it were from last night. I do not want to be believed; I want it to be verifiable.'],
  'side-versions': ['Votamos que no se vendía la azotea. Esta mañana el acta compartida dice lo contrario y nadie admite haberla tocado. El documento guarda su historial, pero ninguno de nosotros sabe leerlo.', 'We voted not to sell the roof. This morning the shared minutes say the opposite and nobody admits touching them. The document keeps a history, but none of us can read it.'],
  'side-assistant': ['Mi asistente dice que le pedí una transferencia anoche. Yo estaba viendo la tele en el sofá y no le dije nada. Si se lo ha inventado, quiero saber por qué.', 'My assistant says I asked for a transfer last night. I was watching TV on the sofa and said nothing to it. If it made it up, I want to know why.'],
  'side-home': ['Cada noche, a las 03:17, oigo el cerrojo de mi puerta. El fabricante dice que es imposible. Te paso el registro de la cerradura tal como lo exporta la aplicación.', 'Every night at 03:17 I hear my door bolt. The maker says it is impossible. Here is the lock log exactly as the app exports it.'],
  'side-deepfake': ['Ese vídeo de la concejala Vega está en todas partes. Su equipo jura que no lo grabó y nosotros no publicamos nada sin pruebas. Necesitamos saber de dónde salió esa voz.', 'That video of councillor Vega is everywhere. Her team swears she never recorded it and we publish nothing without proof. We need to know where that voice came from.'],
  'end-daily': ['He dejado un eco en el archivo para los turnos tranquilos. Cada día probamos un soporte distinto. Abre el adjunto y registra lo que quede en él.', 'I left an echo in the archive for quiet shifts. We check a different medium each day. Open the attachment and record what remains.']
};
function seen() {
  var meta = State.get().meta;
  if (!meta.caseLettersRead) meta.caseLettersRead = {};
  return meta.caseLettersRead;
}
function inbox() {
  var state = State.get();
  return CTF.jobs.filter(function (job) {
    return state.meta.era >= job.era && (!job.prereq || CTF.isCompleted(job.prereq));
  });
}
function unread() {
  var read = seen();
  return inbox().filter(function (job) { return !read[job.id] && !CTF.isCompleted(job.id); }).length;
}
function open(id) {
  selected = id;
  WM.open('email', function () {
    WM.rerender('email');
    NS.Tutorial.refresh();
  });
}
function render(host) {
  var box = U.el('section', { class: 'panel case-inbox' });
  box.appendChild(U.el('h2', { class: 'panel-title', text: tr('Correos de investigación', 'Investigation mail') }));
  var available = inbox();
  available.forEach(function (job) {
    var isOpen = job.id === selected;
    var read = seen();
    var row = U.el('button', { class: 'case-letter', 'data-letter': job.id, 'aria-expanded': String(isOpen) });
    row.appendChild(U.svgIcon(read[job.id] ? 'ic-doc' : 'ic-mail'));
    row.appendChild(U.el('span', { text: job.client + ' · ' + job.title }));
    row.addEventListener('click', function () { open(isOpen ? null : job.id); });
    box.appendChild(row);
    if (!isOpen) return;
    if (!read[job.id]) {
      read[job.id] = true;
      State.saveNow();
      NS.Mail.refreshBadge();
    }
    var detail = U.el('article', { class: 'case-letter-body' });
    var letter = letters[job.id];
    detail.appendChild(U.el('p', { text: letter ? tr(letter[0], letter[1]) : job.brief + ' ' + job.lore }));
    var view = U.el('button', { class: 'xp-btn primary case-open-brief', text: tr('Abrir encargo en NovaOps', 'Open case in NovaOps') });
    view.addEventListener('click', function () { NS.Tutorial.openContracts(job.id); });
    detail.appendChild(view);
    if (CTF.isCompleted(job.id)) detail.appendChild(U.el('p', { class: 'case-letter-reply', text: job.reveal }));
    box.appendChild(detail);
  });
  host.appendChild(box);
}

var catalog = [
  { code: 'MOLDE-08', series: 'BRUMA', revision: '2', batch: 'SUR' },
  { code: 'MOLDE-13', series: 'NIEBLA', revision: '2', batch: 'NORTE' },
  { code: 'MOLDE-19', series: 'BRUMA', revision: '1', batch: 'NORTE' },
  { code: 'MOLDE-27', series: 'BRUMA', revision: '2', batch: 'NORTE' },
  { code: 'MOLDE-36', series: 'NIEBLA', revision: '1', batch: 'SUR' },
  { code: 'MOLDE-41', series: 'BRUMA', revision: '3', batch: 'NORTE' }
];
function renderPage(url) {
  var era = State.get().meta.era;
  if (url === 'nova://intranet/normas-de-acceso') {
    return '<article class="web-page world-page"><h2>NovaCorp · ' + tr('Normas de acceso (rev. 2004)', 'Access rules (rev. 2004)') + '</h2><ol>'
      + '<li>' + tr('Las cuentas personales eligen su clave al darse de alta. Mínimo seis caracteres.', 'Personal accounts choose their password on sign-up. Six characters minimum.') + '</li>'
      + '<li>' + tr('Las cuentas de invitado caducan a las 24 horas.', 'Guest accounts expire after 24 hours.') + '</li>'
      + '<li>' + tr('Las cuentas de respaldo usan como clave el nombre del proyecto en minúsculas seguido de las dos últimas cifras de su año de alta, sin espacios. Ejemplo: el proyecto Demo dado de alta en 2003 usa demo03.', 'Backup accounts use the project name in lowercase followed by the last two digits of their sign-up year, with no spaces. Example: project Demo, signed up in 2003, uses demo03.') + '</li>'
      + '<li>' + tr('Nunca anotes la clave en el banner del servidor.', 'Never write the password in the server banner.') + '</li></ol>'
      + '<p><small>' + tr('Revisado por A.R. «La norma 4 se cumple. La 3, por desgracia, también».', 'Reviewed by A.R. “Rule 4 is followed. Rule 3, sadly, too.”') + '</small></p></article>';
  }
  if (url === 'nova://archivo/eco-de-hoy') {
    var active = State.get().ctf.active;
    var echo = active && active.jobId === 'end-daily' && active.daily != null ? CTF.dailyCase(active.daily) : null;
    if (!echo) return '<article class="web-page world-page"><h2>Archivo ∞</h2><p>' + tr('El parte del turno solo se abre con un eco en curso.', 'The shift log only opens while an echo is in progress.') + '</p></article>';
    var names = { base64: 'Base64', hex: tr('hexadecimal', 'hexadecimal'), reverse: tr('texto invertido', 'reversed text'), rot13: 'ROT13' };
    return '<article class="web-page world-page"><h2>Archivo ∞ · ' + tr('Parte del turno', 'Shift log') + '</h2><dl>'
      + '<dt>' + tr('Cinta', 'Tape') + '</dt><dd>' + tr('Al archivarla se aplicó primero ', 'On filing it was first turned into ') + names[echo.inner] + tr(' y después se guardó en ', ' and then stored as ') + names[echo.outer] + '.</dd>'
      + '<dt>Radio</dt><dd>' + tr('Emisión de control desplazada ', 'Control broadcast shifted ') + echo.shift + tr(' posiciones.', ' positions.') + '</dd>'
      + '<dt>' + tr('Guardia', 'Guard') + '</dt><dd>' + tr('Sin incidencias. Café frío a las 03:17.', 'No incidents. Cold coffee at 03:17.') + '</dd></dl></article>';
  }
  if (url === 'nova://museo/exposicion' && era >= 1) {
    return '<article class="web-page world-page"><h2>Museo Aero · «Password: la exposición»</h2>'
      + '<p>' + tr('Un recorrido por las contraseñas que nadie debería usar.', 'A tour of the passwords nobody should use.') + '</p><dl>'
      + '<dt>' + tr('Sala 1 · Números', 'Room 1 · Numbers') + '</dt><dd>123456 · 111111 · 2004</dd>'
      + '<dt>' + tr('Sala 2 · Palabras', 'Room 2 · Words') + '</dt><dd>password · letmein · monkey · dragon</dd>'
      + '<dt>' + tr('Sala 3 · Teclados', 'Room 3 · Keyboards') + '</dt><dd>qwerty · asdfgh · zxcvbn</dd></dl>'
      + '<p>' + tr('Nota del montador: el quiosco de la entrada usa la palabra de la sala 2 que da nombre a la exposición.', 'Installer’s note: the entrance kiosk uses the room 2 word that names the exhibition.') + '</p></article>';
  }
  if (url === 'nova://espejo/inventario' && era >= 3) {
    return '<article class="web-page world-page"><h2>Nova Recovery · ' + tr('Inventario del espejo', 'Mirror inventory') + '</h2><dl>'
      + '<dt>/mirror</dt><dd>' + tr('Punto de montaje.', 'Mount point.') + '</dd>'
      + '<dt>/legacy</dt><dd>' + tr('Puntos que sobreviven al formateo.', 'Points that survive formatting.') + '</dd>'
      + '<dt>/memory</dt><dd>' + tr('Lo que cada copia conserva de sí misma.', 'What each copy keeps of itself.') + '</dd>'
      + '<dt>/operator</dt><dd>' + tr('Perfil activo.', 'Active profile.') + '</dd>'
      + '<dt>/incremental</dt><dd>' + tr('Respaldo del proyecto.', 'Project backup.') + '</dd></dl>'
      + '<p>' + tr('Nota de NULL: «Cerré el paquete con el nombre de la carpeta donde guardamos lo que conservamos de nosotros».', 'NULL’s note: “I locked the package with the name of the folder where we keep what we keep of ourselves.”') + '</p></article>';
  }
  if (url === 'nova://metro/partes-de-red' && State.get().meta.era >= 2) {
    return '<article class="web-page world-page"><h2>' + tr('Metro · Parte de mantenimiento', 'Metro · Maintenance log') + '</h2><dl>'
      + '<dt>03:12 · 4444</dt><dd>Radio Libre · ' + tr('Ensayo programado.', 'Scheduled test.') + '</dd>'
      + '<dt>03:17 · 4444</dt><dd>RED-NOVA · ' + tr('Envío desde el almacén de perfiles retirados.', 'Transfer from the archived profile store.') + '</dd>'
      + '<dt>03:25 · 4444</dt><dd>Metro · ' + tr('Confirmaciones del personal activo.', 'Acknowledgments from active staff.') + '</dd></dl>'
      + '<p>' + tr('En ventanas cortas se reutiliza el canal. Filtra por hora y puerto para evitar mezclar mensajes.', 'The channel is reused in short windows. Filter by time and port to keep messages separate.') + '</p></article>';
  }
  if (url === 'nova://archivo/sobres-aero' && State.get().meta.era >= 1) {
    return '<article class="web-page world-page"><h2>' + tr('Hoja de custodia de Aero', 'Aero custody sheet') + '</h2><dl>'
      + '<dt>PX-041</dt><dd>' + tr('Imprenta. Envoltura Base64 para enviar por correo.', 'Printing. Base64 wrapper for mailing.') + '</dd>'
      + '<dt>A12-090</dt><dd>' + tr('Prueba de consola a las 04:32. Base64 sin sustitución de letras.', 'Console test at 04:32. Base64 with no letter substitution.') + '</dd>'
      + '<dt>A12-062</dt><dd>' + tr('Estreno de Aero a las 03:17. El operador sustituyó primero las letras con ROT13 y después guardó el sobre en Base64.', 'Aero launch at 03:17. The operator applied ROT13 to the letters first, then wrapped the envelope in Base64.') + '</dd></dl>'
      + '<p>' + tr('Nota de custodia: el sobre del estreno conserva la dirección de la ficha de registro, no una copia del acta.', 'Custody note: the launch envelope contains the directory address, not a copy of the report.') + '</p></article>';
  }
  if (url === 'nova://radio/turno-noche') {
    return '<article class="web-page world-page"><h2>Radio Libre · ' + tr('Parte de cabina', 'Studio log') + '</h2><dl>'
      + '<dt>03:12 · MARSH</dt><dd>' + tr('Prueba de sonido del técnico.', 'Technician’s sound check.') + '</dd>'
      + '<dt>03:17 · LARK</dt><dd>' + tr('Micrófono de invitados. Operador: NullPointer.', 'Guest microphone. Operator: NullPointer.') + '</dd>'
      + '<dt>03:21 · PINE</dt><dd>' + tr('Aviso de continuidad.', 'Continuity announcement.') + '</dd></dl>'
      + '<p>' + tr('El indicativo va al principio de la emisión, antes de la barra. El dial de NovaLab desplaza todas las letras de la toma a la vez.', 'The call sign comes before the slash. NovaLab’s dial shifts all letters in the recording together.') + '</p></article>';
  }
  if (url === 'nova://archivo/moldes' && State.get().meta.era >= 1) {
    return '<article class="web-page world-page"><h2>' + tr('Archivo de fabricación de Aero', 'Aero manufacturing archive') + '</h2>'
      + '<p>' + tr('Las etiquetas de las instalaciones no identifican un molde. El código de fábrica se asigna a una combinación exacta de serie, revisión y lote.', 'Installation labels do not identify a template. Each factory code identifies one exact series, revision and batch.') + '</p>'
      + '<button class="xp-btn primary world-download-index">' + tr('Descargar wordlist.txt', 'Download wordlist.txt') + '</button></article>';
  }
  return null;
}
function wire(host, url) {
  var task = NS.Investigation.target();
  if (task && task.stage.kind !== 'dossier' && task.stage.evidenceRoute === url) {
    var back = U.el('button', { class: 'xp-btn case-back', text: tr('Volver al encargo en NovaOps', 'Back to the case in NovaOps') });
    back.addEventListener('click', function () { NS.Tutorial.openContracts(); });
    (U.$('.world-page', host) || host).appendChild(back);
  }
  var button = U.$('.world-download-index', host);
  if (!button || url !== 'nova://archivo/moldes') return;
  button.addEventListener('click', function () {
    NS.Investigation.store({
      id: 'aero-template-index', title: 'wordlist.txt',
      text: 'ID            SERIE     REV.   LOTE\n' + catalog.map(function (row) {
        return row.code.padEnd(14) + row.series.padEnd(10) + row.revision.padEnd(7) + row.batch;
      }).join('\n'),
      ctf: { jobId: 'main-fingerprint', stage: 0, kind: 'reference' }, at: Date.now()
    });
    WM.open('files');
  });
}
NS.CaseMail = { render: render, unread: unread, open: open };
NS.CasePages = { page: renderPage, wire: wire };

export const CaseMail = NS.CaseMail;
export const CasePages = NS.CasePages;
