/* Letters and supporting pages drawn from the fictional RED-NOVA archive. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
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
    'end-daily': ['He dejado un eco en el archivo para los turnos tranquilos. Cada día probamos un soporte distinto. Abre el adjunto y registra lo que quede en él.', 'I left an echo in the archive for quiet shifts. We check a different medium each day. Open the attachment and record what remains.']
  };
  function seen() {
    var meta = NS.State.get().meta;
    if (!meta.caseLettersRead) meta.caseLettersRead = {};
    return meta.caseLettersRead;
  }
  function inbox() {
    var state = NS.State.get();
    return NS.CTF.jobs.filter(function (job) {
      return state.meta.era >= job.era && (!job.prereq || NS.CTF.isCompleted(job.prereq));
    });
  }
  function unread() {
    var read = seen();
    return inbox().filter(function (job) { return !read[job.id] && !NS.CTF.isCompleted(job.id); }).length;
  }
  function open(id) {
    selected = id;
    NS.WM.open('email', function () {
      NS.WM.rerender('email');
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
        NS.State.saveNow();
        NS.Mail.refreshBadge();
      }
      var detail = U.el('article', { class: 'case-letter-body' });
      var letter = letters[job.id];
      detail.appendChild(U.el('p', { text: letter ? tr(letter[0], letter[1]) : job.brief + ' ' + job.lore }));
      var view = U.el('button', { class: 'xp-btn primary case-open-brief', text: tr('Abrir encargo en NovaOps', 'Open case in NovaOps') });
      view.addEventListener('click', function () { NS.Tutorial.openContracts(job.id); });
      detail.appendChild(view);
      if (NS.CTF.isCompleted(job.id)) detail.appendChild(U.el('p', { class: 'case-letter-reply', text: job.reveal }));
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
    if (url === 'nova://metro/partes-de-red' && NS.State.get().meta.era >= 2) {
      return '<article class="web-page world-page"><h2>' + tr('Metro · Parte de mantenimiento', 'Metro · Maintenance log') + '</h2><dl>'
        + '<dt>03:12 · 4444</dt><dd>Radio Libre · ' + tr('Ensayo programado.', 'Scheduled test.') + '</dd>'
        + '<dt>03:17 · 4444</dt><dd>RED-NOVA · ' + tr('Envío desde el almacén de perfiles retirados.', 'Transfer from the archived profile store.') + '</dd>'
        + '<dt>03:25 · 4444</dt><dd>Metro · ' + tr('Confirmaciones del personal activo.', 'Acknowledgments from active staff.') + '</dd></dl>'
        + '<p>' + tr('En ventanas cortas se reutiliza el canal. Filtra por hora y puerto para evitar mezclar mensajes.', 'The channel is reused in short windows. Filter by time and port to keep messages separate.') + '</p></article>';
    }
    if (url === 'nova://archivo/sobres-aero' && NS.State.get().meta.era >= 1) {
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
    if (url === 'nova://archivo/moldes' && NS.State.get().meta.era >= 1) {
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
      NS.WM.open('files');
    });
  }
  NS.CaseMail = { render: render, unread: unread, open: open };
  NS.CasePages = { page: renderPage, wire: wire };
})();
