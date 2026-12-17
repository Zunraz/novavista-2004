/* The intranet is made of authored records. Routes never access outside services. */
(function () {
  'use strict';
  var NS = window.NovaOS, U = NS.Util;

  function file(folder, name, text) { return { folder: folder, name: name, text: text }; }
  var dossiers = {
    negativo: {
      label: 'Laboratorio del puerto', node: 'FOTO-07', desk: 'revelado',
      objective: 'Identifica el carrete de la inscripción recuperada. La foto del ciber es horizontal y se tomó el día de cierre. Entrega la referencia del carrete.',
      hint: 'La fecha de revelado puede ser posterior a la toma. Cruza el aviso de cierre con la hoja de contactos.',
      answer: 'ROLLO-38', required: ['persiana.txt', 'contactos.txt'],
      files: [
        file('Barrio', 'persiana.txt', 'El ciber del muelle siete bajó la persiana el 18 de junio de 2004. Al día siguiente retiraron los equipos.'),
        file('Barrio', 'inauguracion.txt', 'El muelle seis abrió su propia sala de juegos el 18 de junio de 2004.'),
        file('Negativos', 'contactos.txt', 'FECHA DE TOMA · JUNIO 2004\nROLLO-36 · 18 · muelle seis · horizontal\nROLLO-37 · 17 · muelle siete · horizontal\nROLLO-38 · 18 · muelle siete · horizontal\nROLLO-39 · 18 · muelle siete · vertical'),
        file('Negativos', 'reimpresion.txt', 'Diciembre de 2026 · Reimpresión de los rollos 36 a 39. Copias sin marco.')
      ]
    },
    reunion: {
      label: 'Reservas del mirador', node: 'MESA-26', desk: 'reencuentro',
      objective: 'Entrega el código de la única reserva pagada y vigente que incluya una plaza adicional para ti. Adjunta el plano y la conciliación bancaria.',
      hint: 'Suma una silla al grupo original. Un reintegro anula el pago aunque la reserva siga en el plano.',
      answer: 'MESA-14', required: ['plano.txt', 'cierre.txt'],
      files: [
        file('Salón', 'plano.txt', 'Grupo del ciber · cinco asistentes originales.\nMESA-11 · cinco plazas\nMESA-12 · seis plazas\nMESA-14 · seis plazas\nMESA-15 · siete plazas'),
        file('Salón', 'menu.txt', 'Tarta de galletas, refrescos y café. La terraza cierra a medianoche.'),
        file('Caja', 'anticipos.txt', 'Pagos provisionales · 11, 12 y 15. Pendiente de conciliación.'),
        file('Caja', 'cierre.txt', 'Cierre definitivo · 11 y 15 cobradas. Reembolso íntegro de 12. Transferencia de Carlos confirmada para 14.')
      ]
    },
    'portada': {
      label: 'Oficina de publicaciones de NovaCorp', node: 'NOVA-04.11', desk: 'publicaciones',
      objective: 'El identificador del espejo no demuestra quién ordenó preservarlo. Busca quién autorizó la única copia que debía sobrevivir a una reinstalación.',
      hint: 'Cruza la programación de publicaciones con las actas de la copia fuera de turno. Distingue a quien pidió un trabajo de quien lo autorizó.',
      answer: 'A.R.', required: ['turnos.txt', 'acta-041.txt'],
      files: [
        file('Calendario', 'turnos.txt', '09:00 · revisión de rotulación · Vega\n14:00 · publicación de tarifas · Sol\n23:45 · réplica antes de reinstalar · expediente 041\nLas réplicas fuera de turno requieren aprobación de un responsable.'),
        file('Actas', 'acta-018.txt', 'Solicitud 018 · cambio de precios del catálogo\nSolicitante: A.R.\nAutorizada por: Sol.\nNo incluye copia.'),
        file('Actas', 'acta-041.txt', 'Solicitud 041 · conservar el espejo NOVA-ROOT-01 durante la reinstalación.\nSolicitante: equipo de publicaciones.\nAutorizada por: A.R.\nObservación: señuelo público, copia interna.'),
        file('Diseño', 'tarifas.txt', 'Paquete residencial: 19,90. No publicar hasta tener la fotografía del módem.'),
        file('Diseño', 'fuentes.txt', 'La imprenta ha vuelto a sustituir los caracteres acentuados. Usar la fuente de soporte.')
      ]
    },
    'custodia': {
      label: 'Archivo de Cuentas y Permisos', node: 'NOVA-04.29', desk: 'custodia',
      objective: 'El respaldo demuestra que Arquitecto era un cargo. Identifica el receptáculo que aceptaba el traspaso entre operadores, incluso después de borrar su perfil.',
      hint: 'El destino tiene que figurar como cargo transferible y persistir después de una baja. El formulario de baja y el inventario son independientes.',
      answer: 'RELEVO-12', required: ['permisos.txt', 'baja-12.txt'],
      files: [
        file('Permisos', 'permisos.txt', 'PUESTO / ALCANCE / DESTINO\nSoporte / equipo / MESA-9\nArquitecto / operador compatible / RELEVO-12\nVisitante / sesión / INVITADO-3'),
        file('Bajas', 'baja-12.txt', 'Se dio de baja la cuenta del Arquitecto anterior.\nSe revocó la sesión INVITADO-3.\nEl buzón del operativo MESA-9 pasó a soporte.\nRELEVO-12 conservó la asignación a la espera de un nuevo titular.'),
        file('Bajas', 'baja-09.txt', 'Baja de equipo de recepción. Incluir teclado y ratón en el inventario de salida.'),
        file('Compras', 'monitores.txt', 'Tres monitores de asistencia. El presupuesto no contempla cables VGA.')
      ]
    },
    'emisiones': {
      label: 'Fonoteca de Radio Libre', node: 'RADIO-03.17', desk: 'fonoteca',
      objective: 'Ya sabes qué dijo NullPointer. Averigua dónde acabó la copia que el operador de continuidad guardó antes del corte.',
      hint: 'Busca una copia que llegue a buen término antes de las 03:19. El parte distingue la grabación original de las copias.',
      answer: 'BOBINA-6', required: ['continuidad.txt', 'copias.txt'],
      files: [
        file('Cabina', 'continuidad.txt', '03:17 / LARK / emisión de invitados.\n03:18 / orden de duplicado de la toma LARK.\n03:19 / línea de invitados desconectada.'),
        file('Fonoteca', 'copias.txt', '03:14 · MARSH → BOBINA-1 · verificada\n03:18 · LARK → BOBINA-4 · error de cinta\n03:18 · LARK → BOBINA-6 · copia verificada\n03:25 · PINE → BOBINA-8 · copia verificada'),
        file('Fonoteca', 'inventario.txt', 'BOBINA-4: pendiente de limpiar. BOBINA-6: estante reservado. BOBINA-8: música de continuidad.'),
        file('Administración', 'publicidad.txt', 'La cuña de MontaPC se desplaza diez minutos por un anuncio de tráfico.')
      ]
    },
    'lotes': {
      label: 'Control de calidad de Aero', node: 'AERO-12.27', desk: 'calidad',
      objective: 'Con el código de molde en mano, reconstruye de qué tirada salieron NULL y tu instalación. Entrega la orden de fabricación que incluye a ambas y pasó control.',
      hint: 'RI y MAREA son etiquetas de las instalaciones. Comprueba el lote en las órdenes y la decisión del control en el acta.',
      answer: 'ORDEN-516', required: ['orden-516.txt', 'acta-calidad.txt'],
      files: [
        file('Producción', 'orden-509.txt', 'ORDEN-509 · MOLDE-27 · RI y VELA. Tirada piloto con revisión incompleta.'),
        file('Producción', 'orden-516.txt', 'ORDEN-516 · MOLDE-27 · RI y MAREA. Entregada a control de calidad con el mismo registro de huellas.'),
        file('Producción', 'orden-522.txt', 'ORDEN-522 · MOLDE-41 · MAREA y PUERTO. Prueba de impresora de etiquetas.'),
        file('Auditoría', 'acta-calidad.txt', '509: rechazada por variación del soporte.\n516: aceptada. Ambas etiquetas sucesivas compartían huella de origen.\n522: cancelada antes de producir.'),
        file('Almacén', 'etiquetas.txt', 'Quedan dos paquetes de etiquetas térmicas. Solicitar más para el jueves.')
      ]
    },
    'cristal': {
      label: 'Custodia de imágenes de Aero', node: 'AERO-12.62', desk: 'intranet',
      objective: 'Localiza la orden de despliegue que arrancó Aero sobre Classic. Debe estar ejecutada, no ser una propuesta ni una restauración posterior. Entrega su referencia de acta.',
      hint: 'El calendario fija la fecha de estreno. El registro del operador dice qué estado cuenta como ejecución. Llévate los dos junto con el acta que concuerda.',
      answer: 'ACTA-312', required: ['estreno.txt', 'registro-operador.txt', 'acta-312.txt'],
      files: [
        file('Calendario', 'estreno.txt', '12/06/2012 · 03:17. Estreno de Aero.\nEl despliegue oficial usa imagen A-12 y conserva Classic debajo.\nCualquier ensayo del día anterior debe quedar cancelado.'),
        file('Operaciones', 'registro-operador.txt', '03:03 · se cierra una solicitud que no llegó a arrancar.\n03:17 · A-12 arranca sobre el volumen Classic.\n04:32 · se restaura la consola de pruebas desde una copia.\nPara el archivo legal, solo un arranque efectivo tiene estado EJECUTADA.'),
        file('Actas', 'acta-301.txt', 'ACTA-301 · 11/06/2012 · 03:17 · A-12 sobre Classic.\nEstado: PROPUESTA. No se encendió el equipo.'),
        file('Actas', 'acta-312.txt', 'ACTA-312 · 12/06/2012 · 03:17 · A-12 sobre Classic.\nEstado: EJECUTADA.\nAnexo: la era anterior sigue ejecutándose bajo la imagen de estreno.'),
        file('Actas', 'acta-321.txt', 'ACTA-321 · 12/06/2012 · 04:32 · copia de consola.\nEstado: RESTAURADA. No corresponde al estreno.'),
        file('Soporte', 'pantallas.txt', 'Aclaración: el cristal del salvapantallas no exige una nueva tarjeta, pero las sombras sí afectan a la fluidez.'),
        file('Soporte', 'inventario.txt', '6 estaciones Classic reducidas a servicio de laboratorio. No desconectar la alimentación del armario B.')
      ]
    },
    'voces': {
      label: 'Control de bajas de Metro', node: 'METRO-20.44', desk: 'operaciones',
      objective: 'La captura identifica a NOVA. Determina si la voz venía de cuentas activas, un ensayo de radio o un lote de perfiles borrados. Entrega el acta del lote que emitió.',
      hint: 'El canal 4444 se reasigna según la hora. Compara los horarios con el acta de traslado.',
      answer: 'BAJAS-19', required: ['turnos-red.txt', 'bajas-19.txt'],
      files: [
        file('Red', 'turnos-red.txt', '02:00–03:00 · 4444 reservado para ensayo de radio.\n03:00–04:00 · 4444 reservado para archivo de perfiles.\n04:00–05:00 · 4444 reservado para cuentas activas.'),
        file('Bajas', 'bajas-14.txt', 'BAJAS-14 · informe de prueba del canal, 02:27. Perfiles de ensayo sin datos personales.'),
        file('Bajas', 'bajas-19.txt', 'BAJAS-19 · lote aprobado · 03:17. Origen: perfiles retirados. Traslado a almacenamiento de memoria compartida.'),
        file('Bajas', 'bajas-28.txt', 'BAJAS-28 · revisión, 04:04. Tres empleados mantienen sus cuentas en activo.'),
        file('Soporte', 'filtros.txt', 'La publicidad abandona la red interna a las dos de la madrugada. No confundirla con tráfico de operaciones.')
      ]
    },
    'copias': {
      label: 'Custodia de la memoria en Nova', node: 'NOVA-26.00', desk: 'memoria',
      objective: 'Antes de tomar la decisión final, encuentra el registro que documenta si las copias podían elegir. La orden de fábrica y lo que firmaron los operadores dicen cosas distintas.',
      hint: 'Lee lo que permite la orden y luego busca el acta firmada después del último formateo. Un borrador sin firmar no cuenta.',
      answer: 'PACTO-07', required: ['politica.txt', 'pacto-07.txt'],
      files: [
        file('Política', 'politica.txt', 'La orden de fábrica solo contempla perfiles titulares. No se permite a las copias decidir el destino del archivo. Cualquier consentimiento posterior debe constar firmado.'),
        file('Actas', 'pacto-04.txt', 'PACTO-04 · propuesta anterior al formateo. Pendiente de firmas.'),
        file('Actas', 'pacto-07.txt', 'PACTO-07 · posterior al último formateo. Firmado por NULL y el coro. Solicita que el operador compruebe el paquete y decida si las memorias podrán permanecer juntas o vivir por separado.'),
        file('Soporte', 'llaves.txt', 'Los conectores de la consola fueron sustituidos. El cable anterior queda disponible como repuesto.')
      ]
    },
    'banda': {
      label: 'Oficina de BandaPixel', node: 'CLUB-04.88', desk: 'booking',
      objective: 'Recuperar el panel solo era el principio. Confirma cuál es la reserva del concierto que ya se puede publicar en el libro de visitas.',
      hint: 'Busca el local con señal pagada y autorización para menores. La agenda por sí sola no distingue solicitudes de reservas.',
      answer: 'RESERVA-8', required: ['agenda.txt', 'sala-ocho.txt'],
      files: [
        file('Agenda', 'agenda.txt', 'Viernes: Sala Roja, solicitud. Sábado: Sala Ocho, reserva. Domingo: sótano, ensayo privado.'),
        file('Locales', 'sala-ocho.txt', 'RESERVA-8 · sábado · señal pagada · menores acompañados admitidos. Publicación autorizada.'),
        file('Locales', 'sala-roja.txt', 'RESERVA-3 · viernes · pendiente de pago · mayores de edad.'),
        file('Merch', 'camisetas.txt', 'Doce camisetas verdes y cuatro azules. No pedir más tallas L.')
      ]
    },
    'fotos': {
      label: 'Laboratorio de fotos FotoFlash', node: 'FOTO-04.31', desk: 'pedidos',
      objective: 'Averigua cuál de los álbumes que preparó Ana quedó publicado en el escaparate. Entrega la referencia que hay que retirar.',
      hint: 'Usa el ticket familiar y compara el permiso de cada álbum. Una prueba de impresión no es un escaparate público.',
      answer: 'ALBUM-31', required: ['ticket-ana.txt', 'album-31.txt'],
      files: [
        file('Pedidos', 'ticket-ana.txt', 'Ana_56k · carrete «Vacaciones» · 24 fotos · copias para la abuela · código de atención 31.'),
        file('Álbumes', 'album-31.txt', 'ALBUM-31 · Ana_56k · Vacaciones · ESCAPARATE PÚBLICO. Retirada solicitada por la titular.'),
        file('Álbumes', 'album-12.txt', 'ALBUM-12 · Ana_56k · cumpleaños · carpeta privada.'),
        file('Impresión', 'pruebas.txt', 'Prueba de color 24B · uso interno. No incluye publicación en el escaparate.')
      ]
    },
    'radio-extra': {
      label: 'Producción nocturna de Radio Libre', node: 'RADIO-04.59', desk: 'produccion',
      objective: 'La identificación menciona GHOST. Confirma qué hoja de emisión autorizó usar esa señal antes de responsabilizar a nadie.',
      hint: 'Distingue las hojas firmadas de los ensayos. Busca el programa en el que se autorizó GHOST al aire.',
      answer: 'HOJA-59', required: ['protocolo.txt', 'hoja-59.txt'],
      files: [
        file('Producción', 'protocolo.txt', 'Una señal de invitados solo está autorizada si aparece en una hoja firmada por producción y marcada EN DIRECTO.'),
        file('Hojas', 'hoja-42.txt', 'HOJA-42 · GHOST · ensayo cerrado · sin firmas.'),
        file('Hojas', 'hoja-59.txt', 'HOJA-59 · GHOST · EN DIRECTO · firma de producción. Se autorizó a modo de despedida.'),
        file('Administración', 'recibos.txt', 'Dos cintas, un adaptador y servicio de mensajería urgente.')
      ]
    },
    'museo': {
      label: 'Inventario del Museo Aero', node: 'MUSEO-12.05', desk: 'inventario',
      objective: 'Una vez localizado el registro del quiosco, identifica qué pieza de la colección usa esa ficha. El museo va a reparar la pieza, no las réplicas.',
      hint: 'Busca un quiosco de la entrada, en uso y registrado como original. Cruza el plano con el inventario.',
      answer: 'PIEZA-05', required: ['plano.txt', 'pieza-05.txt'],
      files: [
        file('Visitas', 'plano.txt', 'Entrada: quiosco activo de la exposición sobre contraseñas.\nGalería: dos réplicas sin cableado.\nAlmacén: piezas pendientes.'),
        file('Fichas', 'pieza-05.txt', 'PIEZA-05 · quiosco original · entrada · en uso. Ficha de recuperación del quiosco entregada al archivista.'),
        file('Fichas', 'pieza-09.txt', 'PIEZA-09 · réplica de galería · sin cableado.'),
        file('Contabilidad', 'entradas.txt', 'La entrada escolar cambia de precio en septiembre.')
      ]
    },
    'estudiantes': {
      label: 'Fonoteca del Instituto Metro', node: 'INST-20.18', desk: 'fondos',
      objective: 'La firma de la cinta coincide con más de una ficha. Identifica el fondo que contiene la grabación original y registra su número de inventario.',
      hint: 'El acta de entrega cuenta como procedencia. Una cinta copiada durante una exposición no es la original.',
      answer: 'FONDO-18', required: ['acta-entrega.txt', 'fondo-18.txt'],
      files: [
        file('Entregas', 'acta-entrega.txt', 'El club PACKET-GHOST entregó la cinta maestra sin caja. La copia de sala se hizo después y se marcó «exposición».'),
        file('Fondos', 'fondo-18.txt', 'FONDO-18 · PACKET-GHOST · maestra · sin caja. Procedencia: entrega directa del club.'),
        file('Fondos', 'fondo-21.txt', 'FONDO-21 · PACKET-GHOST · copia de exposición · caja con pegatina azul.'),
        file('Préstamos', 'libreta.txt', 'Dos adaptadores de audio prestados al laboratorio de ciencias.')
      ]
    },
    'eco': {
      label: 'Mesa de verificación del Archivo ∞', node: 'ARCHIVO-26.09', desk: 'verificacion',
      objective: 'El contenido del eco ya está recuperado. Elige el certificado que autoriza conservar una copia verificable sin publicarla.',
      hint: 'El destino es conservación. Descarta los certificados de publicación y de destrucción del original.',
      answer: 'SELLO-09', required: ['turno.txt', 'sello-09.txt'],
      files: [
        file('Turnos', 'turno.txt', 'Destino del turno: conservación interna. La copia debe quedar verificable. La publicación y el borrado se tramitan por separado.'),
        file('Sellos', 'sello-03.txt', 'SELLO-03 · difusión pública · sin verificación de archivo.'),
        file('Sellos', 'sello-09.txt', 'SELLO-09 · conservación interna · copia verificable · mantener original.'),
        file('Sellos', 'sello-15.txt', 'SELLO-15 · borrado de originales no catalogados.'),
        file('Guardia', 'inventario.txt', 'Faltan dos etiquetas de turno detrás del monitor.')
      ]
    }
  };

  var caseDossiers = {
    'end-photo': 'negativo', 'end-seat': 'reunion',
    'main-source': 'portada', 'main-ftp': 'custodia', 'main-null': 'emisiones',
    'main-fingerprint': 'lotes', 'main-stack': 'cristal', 'main-packets': 'voces',
    'main-final': 'copias', 'side-guestbook': 'banda', 'side-photos': 'fotos',
    'side-radio': 'radio-extra', 'side-hash': 'museo', 'side-archive': 'estudiantes',
    'end-daily': 'eco'
  };
  var selected = { key: '', folder: null, file: null };
  function directory(id) { return 'nova://registro/' + id; }
  function intranet(id) { return 'nova://intranet/' + id; }
  function subject(id) { return dossiers[id]; }
  function stageFor(jobId) {
    var id = caseDossiers[jobId], item = subject(id);
    if (!item) return null;
    return {
      kind: 'dossier', dossier: id, title: 'Consulta el archivo de ' + item.label,
      prompt: item.objective, hint: item.hint, answer: item.answer,
      evidenceRoute: directory(id)
    };
  }
  var witnesses = {
    portada: 'Rita · Cerraba el ciber a medianoche. Quince minutos antes saltó el aviso de réplica 041. Mira quién firmó el permiso, yo solo vi la solicitud.',
    custodia: 'Rita · Soporte se quedó con la mesa. El puesto de Arquitecto pasó al buzón doce de la serie RELEVO. Comprueba qué sobrevivió a la baja.',
    emisiones: 'Rita · Grabé la emisión de las 03:17. Dos minutos después se cortó la corriente. Solo sirve una copia terminada antes del corte.',
    lotes: 'Rita · Conservé los dos precintos. RI y MAREA venían juntos en la tirada 516. La fábrica aún tenía que dar el visto bueno.',
    cristal: 'Rita · La carátula de mi entrada de estreno coincide con el calendario. Adjunto una transcripción de la fecha certificada.',
    voces: 'Rita · Trabajé en el turno de bajas. A las 03:17 nos prestaban el canal 4444. El resto de la noche lo usaban otros departamentos.',
    copias: 'Rita · La orden original solo reconocía al titular. Para cambiarla nos exigieron firmas tras la última reinstalación. Busca el acuerdo definitivo.'
  };
  Object.keys(witnesses).forEach(function (id) {
    var item = dossiers[id];
    var account = witnesses[id];
    if (id === 'cristal') account += '\n' + item.files.find(function (entry) { return entry.name === 'estreno.txt'; }).text;
    item.files.push(file('Testimonios', 'rita.txt', account + '\n\nPuedes citarme en lugar del documento «' + item.required[0] + '». Mi nombre quedará en el informe.'));
  });
  function markKey(active, id) { return active.key + ':' + id; }
  function attachments(active, id) {
    return active.dossierEvidence && active.dossierEvidence[id] || [];
  }
  function hasEvidence(active, id) {
    var found = attachments(active, id);
    var required = subject(id).required;
    return found.length === required.length && required.every(function (name, index) {
      return found.includes(name) || (index === 0 && witnesses[id] && found.includes('rita.txt'));
    });
  }
  function limit(id) { return subject(id).required.length; }
  function tr(es, en) { return NS.I18n.get() === 'en' ? en : es; }
  function localLink(route, text) {
    return '<a class="web-link dossier-service" href="' + U.esc(route) + '" data-route="' + U.esc(route) + '">' + U.esc(text) + '</a>';
  }
  function matchRoute(url) {
    var match = /^nova:\/\/(registro|intranet)\/([a-z-]+)$/.exec(url);
    return match && subject(match[2]) ? { view: match[1], id: match[2] } : null;
  }
  function access(route) {
    var t = NS.Investigation.target();
    return t && t.stage.kind === 'dossier' && t.stage.dossier === route.id ? t : null;
  }
  function shell(item, content) {
    return '<article class="web-page world-page dossier-world"><header><p>RED-NOVA · ' + U.esc(item.node)
      + '</p><h2>' + U.esc(item.label) + '</h2></header>' + content + '</article>';
  }
  function page(url) {
    var route = matchRoute(url);
    if (!route) return null;
    var item = subject(route.id), target = access(route);
    if (!target) return shell(item, '<p>' + tr('El acceso de lectura se activa al llegar a esta etapa del expediente.', 'Read access becomes available at this stage of the case.') + '</p>');
    if (route.view === 'registro') {
      return shell(item, '<p>' + tr('Ficha del directorio interno. Comprueba qué servicio conserva los documentos que buscas.', 'Internal directory entry. Check which service holds the records you need.') + '</p>'
        + '<dl class="dossier-directory"><dt>ESTADO</dt><dd>' + tr('Réplica de consulta', 'Read-only mirror') + '</dd>'
        + '<dt>001 · Recepción</dt><dd>' + tr('Avisos y horarios. Los documentos operativos están en el archivo.', 'Announcements and hours. Operational files are held in the archive.') + '</dd>'
        + '<dt>002 · Facturación</dt><dd>' + tr('Estado de pedidos. Acceso reservado a la oficina.', 'Order status. Office access only.') + '</dd>'
        + '<dt>003 · ' + U.esc(item.desk) + '</dt><dd>' + localLink(intranet(route.id), tr('Abrir el archivo autorizado', 'Open the authorized archive')) + '</dd></dl>');
    }
    return shell(item, '<div class="dossier-explorer"></div>');
  }
  function preview(host, route, target) {
    var item = subject(route.id), key = markKey(target.active, route.id);
    if (selected.key !== key) selected = { key: key, folder: null, file: null };
    var folders = Array.from(new Set(item.files.map(function (entry) { return entry.folder; })));
    var content = U.el('div', { class: 'dossier-browser' });
    var tree = U.el('nav', { class: 'dossier-folders', 'aria-label': tr('Carpetas', 'Folders') });
    folders.forEach(function (folder) {
      var button = U.el('button', { type: 'button', class: 'dossier-folder', text: folder, 'aria-pressed': String(selected.folder === folder) });
      button.prepend(U.svgIcon('ic-files'));
      button.addEventListener('click', function () { selected.folder = folder; selected.file = null; preview(host, route, target); U.$('.dossier-folder[aria-pressed="true"]', host).focus(); });
      tree.appendChild(button);
    });
    content.appendChild(tree);
    var viewer = U.el('section', { class: 'dossier-viewer' });
    var status = U.el('p', { class: 'dossier-status', text: tr('Adjuntos al expediente: ', 'Attached to case: ') + attachments(target.active, route.id).length + '/' + limit(route.id) });
    viewer.appendChild(status);
    if (!selected.folder) viewer.appendChild(U.el('p', { text: tr('Selecciona una carpeta para consultar sus documentos. Puedes adjuntar varios.', 'Choose a folder to read its files. You can attach more than one.') }));
    item.files.filter(function (entry) { return entry.folder === selected.folder; }).forEach(function (entry) {
      var button = U.el('button', { type: 'button', class: 'dossier-file', text: entry.name, 'aria-pressed': String(entry.name === selected.file) });
      button.addEventListener('click', function () { selected.file = entry.name; preview(host, route, target); U.$('.dossier-file[aria-pressed="true"]', host).focus(); });
      viewer.appendChild(button);
    });
    var open = item.files.find(function (entry) { return entry.name === selected.file; });
    if (open) {
      viewer.appendChild(U.el('pre', { text: open.text, 'data-original-text': '' }));
      var attached = attachments(target.active, route.id).indexOf(open.name) !== -1;
      var add = U.el('button', { type: 'button', class: 'xp-btn dossier-attach', text: attached ? tr('Retirar del expediente', 'Remove from case') : tr('Adjuntar al expediente', 'Attach to case') });
      add.classList.toggle('dossier-detach', attached);
      var full = attachments(target.active, route.id).length >= limit(route.id);
      add.disabled = !attached && full;
      if (add.disabled) viewer.appendChild(U.el('p', { text: tr('Retira un adjunto para sustituirlo por este documento.', 'Remove an attachment to use this document instead.') }));
      add.addEventListener('click', function () {
        var current = access(route);
        if (!current) return;
        if (!current.active.dossierEvidence) current.active.dossierEvidence = {};
        var found = attachments(current.active, route.id);
        if (found.indexOf(open.name) !== -1) {
          current.active.dossierEvidence[route.id] = found.filter(function (name) { return name !== open.name; });
          NS.State.saveNow();
        } else {
          if (found.length >= limit(route.id)) return;
          current.active.dossierEvidence[route.id] = found.concat(open.name);
          NS.Investigation.store({
            id: 'dossier:' + key + ':' + open.name, title: open.name, text: open.text, at: Date.now(),
            ctf: { jobId: current.job.id, stage: current.active.stage, kind: 'reference', revision: current.active.revision }
          });
        }
        NS.CTF.refresh();
        preview(host, route, current);
        U.$('.dossier-file[aria-pressed="true"]', host).focus();
      });
      viewer.appendChild(add);
    }
    var back = U.el('button', { type: 'button', class: 'xp-btn dossier-return', text: tr('Volver a NovaOps', 'Return to NovaOps') });
    back.addEventListener('click', function () { NS.Tutorial.openContracts(target.job.id); });
    viewer.appendChild(back);
    content.appendChild(viewer);
    host.replaceChildren(content);
    NS.Tutorial.refresh();
  }
  function wire(root, url) {
    var route = matchRoute(url), host = U.$('.dossier-explorer', root);
    if (!route || !host) return;
    var target = access(route);
    if (target) preview(host, route, target);
  }
  NS.Dossiers = { page: page, wire: wire, stageFor: stageFor, hasEvidence: hasEvidence, limit: limit };
})();
