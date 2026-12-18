/* ============================================================
   NovaVista — Motor de encargos de investigación
   Catálogo declarativo, campaña por épocas, encargos secundarios
   y banco de trabajo interactivo. Añadir contenido nuevo sólo
   requiere registrar otro objeto en JOBS.
   ============================================================ */
import { NS } from '../core/ns.js';
import { Util } from '../core/utils.js';
import { State } from '../core/state.js';
import { Catalog } from '../core/catalog.js';
import { I18n } from '../core/i18n.js';
import { Score } from '../core/score.js';
import { WM } from '../core/wm.js';
import { Browser } from './browser.js';
import { Desktop } from './desktop.js';


var JOBS = [
  {
    id: 'main-source', type: 'main', era: 0, order: 1, client: 'N0VA_SYS', title: 'La página que no existe', difficulty: 1,
    brief: 'Una copia de la web corporativa de NovaCorp contiene un comentario que ningún navegador muestra.',
    lore: 'Primer rastro del Proyecto Incremental. El autor firma como A.R., pero evita escribir su nombre.',
    reveal: 'El comentario no habla de un administrador, sino de un “operador compatible”. A.R. esperaba que otra persona encontrase esta copia después de una reinstalación.',
    reward: { cash: 250, xp: 24, fame: 40, rep: 2 }, evidence: 'A.R. reservó un hueco para un operador futuro.',
    stages: [{ kind: 'inspect', title: 'Investiga la portada', prompt: 'La web parece vacía de pistas. Averigua qué dejó escrito su autor sin publicarlo a simple vista.', answer: 'NOVA-ROOT-01', hint: 'En NovaNet Explorer, haz clic derecho sobre la página y elige Inspeccionar elemento. Busca un comentario HTML. También puedes usar Ver → Código fuente.',
      pageTitle: 'NovaCorp — conectando el mañana',
      source: '<html>\n  <head><title>NovaCorp</title></head>\n  <body data-build="2004.04">\n    <small>NOVACORP SYSTEMS / PERSONAL NETWORKING</small>\n    <h1>Conectando el mañana</h1>\n    <p>Una red para cada hogar. Un hogar para cada operador.</p>\n    <p>Nuestra nueva intranet estará disponible muy pronto.</p>\n    <button disabled>Área de empleados · en mantenimiento</button>\n    <p><a class="web-link" data-route="nova://club56">Visita el anillo de webs amigas</a></p>\n    <!-- A.R.: operador compatible pendiente -->\n    <!-- FLAG: NOVA-ROOT-01 -->\n  </body>\n</html>' }]
  },
  {
    id: 'main-ftp', type: 'main', era: 0, order: 2, prereq: 'main-source', client: 'N0VA_SYS', title: 'El respaldo del Arquitecto', difficulty: 2,
    brief: 'El comentario apunta a un FTP de respaldo con una política de contraseñas desastrosa.',
    lore: 'El servidor conserva una carpeta llamada /incremental y un fichero sobre la identidad del Arquitecto.',
    reveal: 'El documento define ARQUITECTO como un permiso del sistema, no como una persona. Cualquier operador que complete la secuencia puede heredar ese nombre.',
    reward: { cash: 500, xp: 38, fame: 70, coins: 1, rep: 3 }, evidence: '“Arquitecto” es un rol transferible, no una identidad.',
    stages: [
      { kind: 'ftp', title: 'Accede al respaldo', prompt: 'Conecta con NovaFTP y lee su banner. La clave de la cuenta sigue una norma interna de NovaCorp: búscala en la intranet que cita el servidor. Después de entrar, usa LS para listar los archivos y GET para descargar el informe.', banner: 'USER: backup | PROJECT: Incremental | ALTA: 2004 | Claves de servicio: nova://intranet/normas-de-acceso', answer: 'backup:incremental04', user: 'backup', pass: 'incremental04', hint: 'La norma 3 se aplica a las cuentas de respaldo. Toma PROJECT y ALTA del banner de tu servidor, no los del ejemplo.', candidates: ['nova', 'backup', 'incremental', 'incremental04', 'admin2004', 'summer04'] },
      { kind: 'terminal', filename: 'role.txt', title: 'Lee role.txt', prompt: 'Abre role.txt en Mis Archivos. Copia el texto que aparece después de FLAG= y entrégalo en NovaOps.', answer: 'ARCHITECT-IS-A-ROLE', hint: 'En NovaLab, el contenido de role.txt aparece en el panel superior. Copia solo el valor de FLAG.', text: 'ftp> get /incremental/role.txt\n200 OK\nROLE=ARCHITECT\nASSIGNEE=<compatible_operator>\nFLAG=ARCHITECT-IS-A-ROLE' }
    ]
  },
  {
    id: 'main-null', type: 'main', era: 0, order: 3, prereq: 'main-ftp', client: 'NullPointer', title: 'La emisión de las 03:17', difficulty: 2,
    brief: 'NullPointer ha dejado una grabación con tres emisiones. Averigua cuál salió de su cabina y qué dijo antes de que cortaran la señal.',
    lore: 'La emisora lee su indicativo al principio de cada mensaje. El parte de cabina te dice cuál debes buscar.',
    reveal: 'El mensaje dice “NULL WAS HERE FIRST”. NullPointer no compite contigo por casualidad: ya recorrió esta misma secuencia antes.',
    reward: { cash: 850, xp: 52, fame: 110, coins: 2, rep: 4 }, evidence: 'NullPointer estuvo en la secuencia antes que el jugador.',
    stages: [{
      kind: 'radio', title: 'Identifica la emisión de NullPointer', filename: 'captura-0317.nvf',
      prompt: 'Lee el parte de cabina, elige una toma y ajusta el dial hasta reconocer el indicativo. Entrega la frase que lo sigue.',
      evidenceRoute: 'nova://radio/turno-noche', answer: 'NULL WAS HERE FIRST',
      hint: 'Busca LARK al principio de la emisión enviada a las 03:17. El indicativo no forma parte de la respuesta.',
      recordings: [['03:12', 'PDUVK / WHVW RQOB'], ['03:17', 'SHYR / UBSS DHZ OLYL MPYZA'], ['03:21', 'SLQH / VWDQG EB']]
    }]
  },
  {
    id: 'main-fingerprint', type: 'main', era: 1, order: 4, prereq: 'main-null', client: 'Rita_Real', title: 'La huella duplicada', difficulty: 3,
    brief: 'Rita encuentra una ficha de Aero cuyos números conectan tu instalación con la de NULL. El registro oficial dice que no podéis ser la misma persona.',
    lore: 'Quedan dos fuentes: una impresión de la ficha y el catálogo que el departamento usaba para nombrar los moldes. Alguien borró el identificador de ambas instalaciones.',
    reveal: 'NULL fue una cuenta de operador anterior. Su huella no coincide por robo: ambas fueron generadas por el mismo molde de instalación.',
    reward: { cash: 1800, xp: 85, fame: 180, coins: 3, rep: 5 }, evidence: 'NULL y el jugador proceden del mismo molde de instalación.',
    stages: [{
      kind: 'record', title: 'Identifica el molde compartido', filename: 'ficha-de-instalacion.txt',
      prompt: 'Cruza la ficha descargada con el catálogo de moldes. Entrega el identificador de la única fila que coincide en serie, revisión y lote.',
      evidenceRoute: 'nova://archivo/moldes', answer: 'MOLDE-27',
      hint: 'RI y MAREA son etiquetas de las instalaciones. Las tres columnas del molde están debajo de la línea «Comparación».',
      text: 'AUDITORÍA AERO / RITA\n\nInstalación anterior: NULL (RI)\nInstalación actual: OPERADOR (MAREA)\n\nComparación de las dos huellas\nSerie: BRUMA\nRevisión: 2\nLote: NORTE\n\nNota: RI y MAREA son etiquetas de usuario, no nombres de molde.'
    }]
  },
  {
    id: 'main-stack', type: 'main', era: 1, order: 5, prereq: 'main-fingerprint', client: 'N0VA_SYS', title: 'Memoria bajo el cristal', difficulty: 4,
    brief: 'Tres sobres sobrevivieron al estreno de Aero. N0VA_SYS cree que uno conduce al acta que NovaCorp retiró de circulación.',
    lore: 'Los sobres están mezclados con material de imprenta y soporte. La hoja de custodia permite saber qué copia se preparó para el estreno.',
    reveal: '“THE ARCHITECT REPEATS”. Cada época no sustituye a la anterior: la ejecuta debajo, conservando restos de todos sus operadores.',
    reward: { cash: 2600, xp: 110, fame: 250, coins: 4, rep: 6 }, evidence: 'Las épocas son capas de una misma simulación repetida.',
    stages: [{ kind: 'layers', title: 'Desmonta las capas', prompt: 'Aplica las transformaciones correctas hasta obtener la frase.', encoded: 'R1VSLU5FUFVWR1JQRy1FUkNSTkdG', answer: 'THE-ARCHITECT-REPEATS', recipe: ['base64', 'rot13'], hint: 'La hoja de custodia indica en qué orden se envolvió el sobre del estreno.' }]
  },
  {
    id: 'main-packets', type: 'main', era: 2, order: 6, prereq: 'main-stack', client: 'El_Jefe', title: 'Voces en el puerto 4444', difficulty: 5,
    brief: 'Metro captura tráfico de cuentas supuestamente borradas. Reconstruye sólo los paquetes del puerto 4444.',
    lore: 'Las voces no vienen de fuera de NovaVista, sino de perfiles archivados bajo el sistema.',
    reveal: 'La captura reconstruye “WE-ARE-NOVA”. N0VA_SYS no es una sola IA: es un coro formado con los perfiles descartados en cada formateo.',
    reward: { cash: 6500, xp: 170, fame: 420, coins: 7, rep: 8 }, evidence: 'N0VA_SYS es el conjunto de perfiles descartados.',
    stages: [{ kind: 'packets', title: 'Reconstruye el flujo', prompt: 'Analiza la captura en NovaLab. Filtra los paquetes TCP del puerto 4444 y reconstruye su carga.', answer: 'WE-ARE-NOVA', hint: 'Ignora DNS, anuncios y el puerto 80. Hay cuatro fragmentos.', packets: [
      { time: '03:17:01.012', src: '10.0.0.4', dst: 'dns:53', data: 'A? ads.nova' },
      { time: '03:17:01.104', src: '10.0.0.7', dst: 'core:4444', data: 'V0Ut' },
      { time: '03:17:01.221', src: 'news', dst: 'web:80', data: 'GET /banner.gif' },
      { time: '03:17:01.308', src: '10.0.0.7', dst: 'core:4444', data: 'QVJF' },
      { time: '03:17:01.490', src: '10.0.0.7', dst: 'core:4444', data: 'LU5P' },
      { time: '03:17:01.731', src: '10.0.0.7', dst: 'core:4444', data: 'VkE=' }
    ] }]
  },
  {
    id: 'main-final', type: 'main', era: 3, order: 7, prereq: 'main-packets', client: 'NullPointer', title: 'El último usuario', difficulty: 7,
    brief: 'Nova expone el espejo raíz. Completa una cadena web → FTP → hash → cifrado y decide qué hacer con las copias.',
    lore: 'Todas las pruebas anteriores eran piezas de una llave distribuida entre épocas.',
    reveal: 'El Arquitecto es el cargo que acabas de heredar. NullPointer fue tu iteración anterior. Los puntos de legado son recuerdos que atraviesan los formateos y N0VA_SYS es el coro de todas las cuentas que el sistema descartó buscando una versión “definitiva” de ti. Cada expediente recuperaba una parte de esas identidades. Ahora puedes decidir qué hacer con ellas. Las marcas de A.R., la huella duplicada, las épocas apiladas y el tráfico de perfiles borrados eran partes del mismo mecanismo, no coincidencias.',
    reward: { cash: 20000, xp: 350, fame: 1000, coins: 20, rep: 15 }, evidence: 'El jugador hereda el rol de Arquitecto y rompe el ciclo de selección.',
    stages: [
      { kind: 'inspect', title: '1 · Encuentra el espejo', prompt: 'Inspecciona la consola web y entrega el endpoint oculto.', answer: '/mirror', hint: 'Busca data-fallback en el botón desactivado.', pageTitle: 'Nova Recovery', source: '<main id="recovery">\n <button disabled data-fallback="/mirror">Reconnect</button>\n <!-- previous operator: NULL -->\n</main>' },
      { kind: 'ftp', title: '2 · Accede como NULL', prompt: 'Entra con la cuenta que dejó la iteración anterior. El banner conserva su recordatorio de clave.', banner: 'USER: null | Último acceso: antes del formateo | Recordatorio: «lo que me llevo cada vez que formatean C:»', answer: 'null:legacy', user: 'null', pass: 'legacy', hint: 'Piensa en cómo llama el sistema a los puntos que sobreviven a «Formatear C:».', candidates: ['null', 'architect', 'legacy', 'memory', 'nova', 'root'] },
      { kind: 'hash', title: '3 · Recupera la palabra', prompt: 'Rompe el hash que protege el paquete. El adjunto no trae diccionario: las palabras candidatas están en el inventario del espejo.', wordlistRoute: 'nova://espejo/inventario', hash: 'cd69b4957f06cd818d7bf3d61980e291', answer: 'memory', hint: 'La nota de NULL nombra la carpeta que guarda lo que las copias conservan.', candidates: ['mirror', 'memory', 'legacy', 'operator', 'incremental', 'nova'] },
      { kind: 'layers', title: '4 · Abre el paquete', prompt: 'Decodifica la carga final. NULL la guardó «como la leería alguien que vuelve».', encoded: 'VU9ZLVJFQk1FTUVSLUVX', answer: 'WE-REMEMBER-YOU', recipe: ['base64', 'reverse'], hint: 'Quita la envoltura Base64 y lee el resultado desde el final.' },
      { kind: 'choice', title: '5 · Elige un final', prompt: 'Ya conoces la verdad. Lo que decidas aquí, y cómo has investigado hasta ahora, decide qué será RED-NOVA.', answer: ['free', 'merge', 'remember'], options: [
        { value: 'free', title: 'Liberar las copias', text: 'Ningún perfil será declarado original. RED-NOVA se convierte en una red de identidades independientes.' },
        { value: 'merge', title: 'Fusionar la memoria', text: 'Integras los recuerdos de las copias y apagas el proceso que fabrica nuevos candidatos.' },
        { value: 'remember', hidden: true, title: 'Abrir el archivo', text: 'Publicas el expediente completo sin nombrar a ninguna fuente. Cada copia lee su historia y decide por sí misma.' }
      ] }
    ]
  },

  { id: 'side-guestbook', type: 'side', era: 0, order: 20, prereq: 'main-source', client: 'BandaPixel', title: 'El libro de visitas', difficulty: 1, brief: 'Una banda local perdió el acceso a su web. El panel dejó la clave en un comentario.', lore: 'La gira nunca ocurrió, pero el webmaster todavía responde desde un cibercafé.', reveal: 'Recuperaste el panel y la banda te añadió a los agradecimientos del nuevo MP3.', reward: { cash: 320, xp: 18, fame: 90, rep: 1 }, stages: [{ kind: 'inspect', title: 'Audita la web de fans', prompt: 'Encuentra la bandera del administrador.', answer: 'GUESTBOOK-ADMIN', hint: 'Inspecciona el formulario.', pageTitle: 'BandaPixel Guestbook', source: '<h1>BandaPixel / Fans desde 2004</h1>\n<p>La gira mundial empieza cuando nos dejen salir del garaje.</p>\n<form action="guestbook.php">\n <input placeholder="Tu mensaje">\n <button type="button">Firmar el libro</button>\n <!-- TODO quitar antes de publicar -->\n <!-- FLAG: GUESTBOOK-ADMIN -->\n</form>' }] },
  { id: 'side-photos', type: 'side', era: 0, order: 21, prereq: 'main-ftp', client: 'Ana_56k', title: 'Vacaciones en el FTP', difficulty: 2, brief: 'Ana expuso sus fotos familiares y quiere cerrar el acceso antes de que el foro encuentre la ruta.', lore: 'El servidor fue configurado por su primo y usa la carpeta como contraseña.', reveal: 'Las fotos vuelven a estar privadas. Ana te recomienda en MyNova.', reward: { cash: 600, xp: 28, fame: 140, rep: 2 }, stages: [{ kind: 'ftp', title: 'Comprueba la contraseña débil', prompt: 'Inicia sesión con la cuenta photo. El banner indica cómo la configuró el primo de Ana.', banner: 'USER: photo | CARPETA: /vacaciones | Admin: «la clave es el nombre de lo que guardas»', answer: 'photo:vacaciones', user: 'photo', pass: 'vacaciones', hint: 'La contraseña es el tema de la carpeta.', candidates: ['familia', 'verano', 'vacaciones', 'fotos', 'playa', 'photo'] }] },
  { id: 'side-radio', type: 'side', era: 0, order: 22, prereq: 'main-null', client: 'RadioLibre', title: 'La frecuencia fantasma', difficulty: 2, brief: 'Una emisora necesita demostrar que alguien está insertando una identificación cifrada.', lore: 'El intruso sólo quiere que su programa nocturno siga emitiéndose.', reveal: 'La frase identificó al técnico despedido. La emisora negoció un último programa en vez de denunciarlo.', reward: { cash: 900, xp: 42, fame: 170, rep: 2 }, stages: [{ kind: 'caesar', title: 'Descifra la identificación', prompt: 'Recupera la frase original.', encoded: 'WFINT LMTXY TSQNSJ', answer: 'RADIO GHOST ONLINE', shift: 5, hint: 'Cinco posiciones hacia atrás.' }] },
  { id: 'side-hash', type: 'side', era: 1, order: 23, prereq: 'main-fingerprint', client: 'MuseoAero', title: 'La contraseña del quiosco', difficulty: 3, brief: 'Un quiosco multimedia antiguo sólo conserva el MD5 de su clave.', lore: 'La exposición trata sobre las peores contraseñas de Internet. La respuesta es irónicamente apropiada.', reveal: 'El museo recuperó el quiosco y decidió dejar la contraseña en la propia exposición.', reward: { cash: 2200, xp: 75, fame: 260, rep: 4 }, stages: [{ kind: 'hash', title: 'Ataque de diccionario', prompt: 'Identifica la contraseña del quiosco. El registro del montador remite a la propia exposición: prueba sus palabras en NovaLab.', wordlistRoute: 'nova://museo/exposicion', hash: '5f4dcc3b5aa765d61d8327deb882cf99', answer: 'password', hint: 'El montador eligió la palabra de la sala 2 que da nombre a la exposición.', candidates: ['museum', 'aero', 'password', '123456', 'qwerty', 'exhibit'] }] },
  { id: 'side-archive', type: 'side', era: 2, order: 24, prereq: 'main-packets', client: 'Archivista_X', title: 'Paquete fantasma', difficulty: 4, brief: 'Un archivista encontró una carga Base64 en una cinta sin catalogar.', lore: 'No pertenece a RED-NOVA; es la firma de un club estudiantil de informática desaparecido.', reveal: 'La firma PACKET-GHOST devuelve el crédito al equipo que creó la cinta.', reward: { cash: 4800, xp: 120, fame: 380, rep: 6 }, stages: [{ kind: 'layers', title: 'Decodifica la cinta', prompt: 'Recupera la firma.', encoded: 'UEFDS0VULUdIT1NU', answer: 'PACKET-GHOST', recipe: ['base64'], hint: 'Base64 sin capas adicionales.' }] },
  { id: 'side-exif', type: 'side', era: 2, order: 25, prereq: 'side-archive', client: 'Lucia_Foto', title: 'La foto que no era de ayer', difficulty: 4,
    brief: 'Una foto del muelle circula como si fuera de anoche. Lucía cree que es suya y de hace años. Demuéstralo con los datos de la propia imagen.',
    lore: 'Las fotos de Metro viajan con metadatos que el muro no enseña. La cámara del móvil anota la hora exacta de cada toma.',
    reveal: 'La foto es de 2009. La cuenta que la difundió recortó el pie y la fecha. Lucía recupera el crédito y el muro añade una nota de contexto.',
    reward: { cash: 5200, xp: 130, fame: 400, rep: 5 },
    stages: [{ kind: 'inspect', title: 'Lee los metadatos', prompt: 'Abre la publicación y revisa lo que la imagen guarda de sí misma. Entrega la fecha original de la toma (AAAA-MM-DD).',
      answer: ['2009-06-18', '2009:06:18', '18/06/2009'], hint: 'Inspecciona la figura de la foto. El campo DateTimeOriginal guarda la fecha de la toma, no la de subida.',
      pageTitle: 'MetroMuro · Última hora',
      source: '<h1>ÚLTIMA HORA · Así estaba anoche el muelle siete</h1>\n<p>Compartido 18.204 veces · Subido ayer por @ultimahora_metro</p>\n<figure class="muro-foto" data-file="IMG_0618.JPG" data-exif="DateTimeOriginal=2009:06:18 21:04:11; Model=NovaPhone 2; Orientation=horizontal">\n  <figcaption>Foto: redacción</figcaption>\n</figure>\n<!-- recorte automático: pie original eliminado -->' }] },
  { id: 'side-versions', type: 'side', era: 2, order: 26, prereq: 'side-exif', client: 'Comunidad_Pza8', title: 'El acta que cambió sola', difficulty: 4,
    brief: 'El acta compartida de la comunidad amaneció diciendo que se aprobó vender la azotea. Los vecinos votaron lo contrario.',
    lore: 'El editor en la nube guarda cada versión con su autor y su hora. Nadie mira el historial hasta que hace falta.',
    reveal: 'La versión firmada decía «rechazada». El cambio de madrugada se hizo con la cuenta del administrador de fincas, que pierde el acceso al documento.',
    reward: { cash: 6100, xp: 150, fame: 420, rep: 5 },
    stages: [{ kind: 'inspect', title: 'Revisa el historial', prompt: 'Abre el acta compartida y localiza quién la cambió de madrugada. Entrega el nombre de esa cuenta.',
      answer: 'admin_finca', hint: 'El historial de versiones está en el código de la página, junto a la marca de las 02:14.',
      pageTitle: 'NovaDocs · Acta de la comunidad, plaza 8',
      source: '<h1>Acta de la junta · plaza 8</h1>\n<p>Punto 3: venta de la azotea a NovaAntenas. Resultado: <b>aprobada</b>.</p>\n<p>Firmado por los asistentes.</p>\n<!-- historial\n  v5 · 21:12 · secretaria_pza8 · borrador\n  v6 · 21:28 · secretaria_pza8 · «rechazada» · 14 firmas\n  v7 · 02:14 · admin_finca · «aprobada» sustituye a «rechazada»\n-->' }] },
  { id: 'side-assistant', type: 'side', era: 3, order: 27, prereq: 'main-packets', client: 'Marta_Nova', title: 'El asistente que mentía', difficulty: 5,
    brief: 'El asistente de Marta confirmó una transferencia que ella nunca pidió. Jura que esa noche no habló con él.',
    lore: 'Los asistentes de Nova obedecen a cualquier voz que suene en la habitación. Guardan cada orden con su origen y su nivel de confianza.',
    reveal: 'La orden salió del televisor: un anuncio de NovaBank decía la frase exacta. El banco devuelve el dinero y retira el anuncio.',
    reward: { cash: 7400, xp: 180, fame: 520, rep: 6 },
    stages: [{ kind: 'inspect', title: 'Escucha al asistente', prompt: 'Inspecciona el registro de la conversación. Averigua qué aparato pronunció la orden y entrégalo.',
      answer: ['TELEVISOR', 'TV', 'TELE'], hint: 'Cada intención registrada guarda su origen en un atributo. Busca data-source.',
      pageTitle: 'Oráculo · Registro de la noche',
      source: '<h1>Oráculo en casa</h1>\n<p>«¡Hecho! He transferido 900 NC a la cuenta indicada.»</p>\n<ol class="oraculo-log">\n  <li data-intent="weather" data-source="voz-marta" data-confidence="0.97">21:40 · ¿Lloverá mañana?</li>\n  <li data-intent="transfer" data-source="televisor" data-confidence="0.41">22:14 · Oráculo, transfiere novecientos a la cuenta del anuncio</li>\n</ol>\n<!-- umbral de confirmación desactivado por la actualización 26.3 -->' }] },
  { id: 'side-home', type: 'side', era: 3, order: 28, prereq: 'side-assistant', client: 'Vecino_3B', title: 'La puerta que abría sola', difficulty: 5,
    brief: 'La cerradura inteligente del 3B se abre cada noche a las 03:17. El fabricante dice que es imposible.',
    lore: 'La cerradura conserva en hexadecimal la última orden que ejecutó. Las integraciones de terceros pueden crear rutinas sin avisar.',
    reveal: 'Una integración de «ahorro nocturno» instaló la rutina. El vecino la desinstala y la puerta vuelve a cerrarse sola, como debe.',
    reward: { cash: 8200, xp: 200, fame: 560, rep: 6 },
    stages: [{ kind: 'layers', filename: 'cerradura-3B.log', title: 'Lee la última orden', prompt: 'Recupera en NovaLab la orden que guarda la cerradura.',
      encoded: '41 42 52 49 52 20 53 49 20 30 33 3A 31 37', recipe: ['hex'], answer: 'ABRIR SI 03:17', hint: 'Son pares hexadecimales. Una sola transformación basta.' }] },
  { id: 'side-deepfake', type: 'side', era: 3, order: 29, prereq: 'side-home', client: 'Prensa_Libre', title: 'Una voz que nunca habló', difficulty: 6,
    brief: 'Circula un vídeo de la concejala Vega anunciando el cierre del puerto. Su equipo dice que nunca lo grabó.',
    lore: 'Las voces sintéticas dejan rastros técnicos en la página que las publica. Para clonar una voz hace falta una grabación auténtica.',
    reveal: 'La voz era sintética y se clonó de una entrevista de radio. Prensa Libre publica el análisis y el vídeo pierde su difusión.',
    reward: { cash: 9100, xp: 220, fame: 600, rep: 7 },
    stages: [{ kind: 'inspect', title: 'Examina el vídeo', prompt: 'Inspecciona la página del vídeo. Entrega el nombre del programa que generó la voz.',
      answer: ['NOVAVOICE 3', 'NOVAVOICE3', 'NOVAVOICE-3'], hint: 'El reproductor guarda los datos de la pista de audio en sus atributos.',
      pageTitle: 'NovaTube · Vega anuncia el cierre del puerto',
      source: '<h1>EXCLUSIVA · Vega: «El puerto cierra el lunes»</h1>\n<div class="nt-player" data-audio-generator="NovaVoice 3" data-sample-rate="22050" data-lipsync="auto">▶ 00:41</div>\n<p>2,3 M reproducciones</p>\n<!-- subido desde una cuenta creada hace 2 días -->' }] },
  { id: 'end-daily', type: 'endgame', era: 3, order: 99, prereq: 'main-final', repeat: 'daily', client: 'RED-NOVA // ∞', title: 'Contrato de endgame: eco diario', difficulty: 8, brief: 'Un contrato reproducible del archivo infinito. Su ranura cambia cada día y está preparada para recibir nuevos expedientes.', lore: 'Los ecos son simulaciones de entrenamiento, no capítulos de la campaña principal.', reveal: 'Eco neutralizado. Mañana el archivo generará otra instancia.', reward: { cash: 9000, xp: 220, fame: 500, coins: 3, rep: 5 }, stages: [{ kind: 'hash', title: 'Rompe el eco de hoy', prompt: 'Usa el rig o el diccionario para recuperar la contraseña.', hash: 'cc9a5118d5622f9e2403436e2a2a4dfa', answer: 'nova2026', hint: 'Nombre del sistema seguido del año de la era Nova.', candidates: ['nova2004', 'nova2012', 'nova2020', 'nova2026', 'rednova', 'architect'] }] }
];

JOBS.push({
  id: 'end-photo', type: 'endgame', era: 3, order: 90, prereq: 'main-final', client: 'CarlosGT',
  title: 'El negativo del puerto', difficulty: 4,
  brief: 'Detrás del marcador hay una foto del ciber fechada en 2026. Averigua cuándo se tomó y qué carrete la contiene.',
  lore: 'El fotógrafo marcaba cada letra tres posiciones por delante. El sello del reverso corresponde al día de la impresión.',
  reveal: 'La foto se tomó en 2004. En 2026 alguien pidió otra copia y añadió la cita del reverso.',
  reward: { cash: 1400, xp: 90, rep: 4 },
  stages: [{ kind: 'caesar', filename: 'margen.txt', title: 'Lee el margen del negativo',
    prompt: 'Recupera la inscripción completa del fotógrafo con NovaLab. Su método figura en el correo.',
    encoded: 'PXHOOH VLHWH', shift: 3, answer: 'MUELLE SIETE', hint: 'Retrocede tres letras. La inscripción nombra un embarcadero.' }]
}, {
  id: 'end-seat', type: 'endgame', era: 3, order: 91, prereq: 'end-photo', client: 'Rita_04',
  title: 'Una silla vacía', difficulty: 5,
  brief: 'Alguien ha pagado una reserva para el reencuentro. Reconstruye la dedicatoria e identifica el resguardo válido.',
  lore: 'Carlos guardaba las dedicatorias al revés para leerlas en el espejo del marcador. Luego las envolvía en Base64.',
  reveal: 'La última plaza era para ti. Carlos aparta el teclado y Rita coloca la cámara. Esta vez todos miráis al objetivo.',
  reward: { cash: 2100, xp: 120, rep: 5 },
  stages: [{ kind: 'layers', filename: 'reverso.txt', title: 'La dedicatoria',
    prompt: 'Recupera las tres palabras de la dedicatoria. Consulta el correo de Rita para reconstruir el orden.',
    encoded: 'SVQgQVJBUCBBTExJUw==', recipe: ['base64', 'reverse'], answer: 'SILLA PARA TI',
    hint: 'Quita primero el envoltorio y después lee el mensaje en el espejo.' }]
});

var dailyVariants = [
  { kind: 'layers', title: 'Mensaje de la cinta', prompt: 'Recupera el texto que dejó el archivista en la cinta.', encoded: 'Tk9WQS1BUkNISVZF', answer: 'NOVA-ARCHIVE', recipe: ['base64'], hint: 'La cinta conserva una sola capa Base64.' },
  { kind: 'caesar', title: 'Orden de mantenimiento', prompt: 'Descifra la orden de mantenimiento captada en la radio del archivo.', encoded: 'UHVWRUH WKH HFKR', answer: 'RESTORE THE ECHO', shift: 3, hint: 'El registro técnico anota un desplazamiento de tres posiciones.' }
];

/* Archivo ∞: the date seeds the same two-stage case for every player that day. */
function seeded(seed) {
  var a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var x = Math.imul(a ^ a >>> 15, a | 1);
    x ^= x + Math.imul(x ^ x >>> 7, x | 61);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
var ECHO_WORDS = {
  who: ['EL ECO', 'LA CINTA', 'EL ESPEJO', 'EL CORO', 'EL MUELLE', 'LA RADIO', 'EL CIBER', 'EL ARCHIVO'],
  verb: ['GUARDA', 'RECUERDA', 'DEVUELVE', 'ESCONDE', 'REPITE', 'NOMBRA'],
  what: ['LA VOZ', 'EL TURNO', 'LA COPIA', 'TU NOMBRE', 'LA LLAMADA', 'EL PUERTO']
};
var OP_NAMES = { base64: 'Base64', hex: 'hexadecimal', reverse: 'invertir el texto', rot13: 'ROT13' };
function encodeOp(op, text) {
  if (op === 'base64') return btoa(text);
  if (op === 'hex') return text.split('').map(function (c) { return c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'); }).join(' ');
  if (op === 'reverse') return text.split('').reverse().join('');
  return rot13(text);
}
function dayNumber(key) { return Math.floor(Date.parse(key) / 86400000); }
function dailyCase(day) {
  var rnd = seeded(Math.imul(day, 2654435761));
  function pick(list) { return list[Math.floor(rnd() * list.length)]; }
  function phrase() { return pick(ECHO_WORDS.who) + ' ' + pick(ECHO_WORDS.verb) + ' ' + pick(ECHO_WORDS.what); }
  var first = phrase(), second = phrase();
  while (second === first) second = phrase();
  var outer = pick(['base64', 'hex']), inner = pick(['reverse', 'rot13']), shift = 1 + Math.floor(rnd() * 25);
  var stamp = new Date(day * 86400000).toISOString().slice(0, 10);
  return {
    day: day, outer: outer, inner: inner, shift: shift,
    stages: [
      { kind: 'layers', filename: 'eco-' + stamp + '.txt', title: 'Desenvuelve el eco', supportLabel: 'Leer el parte del archivo',
        prompt: 'El parte del turno explica cómo se envolvió la cinta de hoy. Deshaz las capas en NovaLab y entrega la frase.',
        evidenceRoute: 'nova://archivo/eco-de-hoy', encoded: encodeOp(outer, encodeOp(inner, first)), recipe: [outer, inner], answer: first,
        hint: 'Deshaz las capas en orden inverso: primero ' + OP_NAMES[outer] + ', después ' + OP_NAMES[inner] + '.' },
      { kind: 'caesar', filename: 'radio-' + stamp + '.txt', title: 'Sintoniza la radio del archivo', supportLabel: 'Leer el parte del archivo',
        prompt: 'La radio del archivo repite una segunda frase con las letras desplazadas. El parte anota el desplazamiento.',
        evidenceRoute: 'nova://archivo/eco-de-hoy', encoded: caesar(second, -shift), shift: shift, answer: second,
        hint: 'Desplaza ' + shift + ' posiciones en NovaLab.' }
    ]
  };
}
function dailyRecord() {
  var ctf = state().ctf;
  if (!ctf.daily || typeof ctf.daily !== 'object') ctf.daily = { best: null, streak: 0, lastDay: null };
  return ctf.daily;
}
function fmtTime(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function recordDaily(active) {
  var rec = dailyRecord(), day = active.daily, ms = Date.now() - active.startedAt, hints = active.hints + (active.paidHints || 0);
  rec.streak = rec.lastDay === day - 1 ? rec.streak + 1 : rec.lastDay === day ? rec.streak : 1;
  rec.lastDay = day;
  if (!rec.best || hints < rec.best.hints || (hints === rec.best.hints && ms < rec.best.ms)) rec.best = { ms: ms, hints: hints, day: day };
  if (NS.Online && NS.Online.submitDaily) NS.Online.submitDaily({ day: active.key.split('@')[1], ms: Math.round(ms), hints: hints, attempts: active.attempts });
  return { ms: ms, hints: hints, streak: rec.streak };
}
function renderDailyRecord(box) {
  var rec = dailyRecord();
  var p = Util.el('p', { class: 'ctf-daily-record', text: rec.best
    ? t('Tu mejor eco') + ': ' + fmtTime(rec.best.ms) + ' · ' + rec.best.hints + ' ' + t('pistas') + ' · ' + t('racha') + ': ' + rec.streak
    : t('Todavía no has resuelto ningún eco. El de hoy es igual para todos los operadores.') });
  box.appendChild(p);
  if (!NS.Online || !NS.Online.dailyRanking) return;
  var list = Util.el('ol', { class: 'ctf-daily-ranking' });
  box.appendChild(list);
  NS.Online.dailyRanking(dailyKey()).then(function (rows) {
    if (!rows || !rows.length) return;
    list.before(Util.el('small', { text: t('CLASIFICACIÓN DE HOY') }));
    rows.slice(0, 5).forEach(function (r) { list.appendChild(Util.el('li', { text: r.name + ' · ' + fmtTime(r.ms) + ' · ' + r.hints + ' ' + t('pistas') })); });
  });
}

var view = 'board';
var selectedJobId = null;
var flash = null;

function state() {
  var S = State.get();
  if (!S.ctf) S.ctf = { completed: {}, active: null, reputation: 0, ending: null, evidence: [] };
  return S;
}
function jobById(id) { for (var i = 0; i < JOBS.length; i++) if (JOBS[i].id === id) return JOBS[i]; return null; }
function dailyKey() { return new Date().toISOString().slice(0, 10); }
function completionKey(job) { return job.repeat === 'daily' ? job.id + '@' + dailyKey() : job.id; }
function activeDefinition(record) {
  var job = record && jobById(record.jobId);
  if (!job) return null;
  var daily = job.repeat === 'daily' && (record.daily != null ? dailyCase(record.daily).stages
    : dailyVariants[record.variant - 1] ? [dailyVariants[record.variant - 1]] : null);
  var stages = daily || job.stages;
  if (record.revision !== 2 || !NS.Dossiers) return daily ? Object.assign({}, job, { stages: stages }) : job;
  if (job.id === 'main-stack') stages = [glassEnvelope];
  if (job.id === 'main-packets') {
    var original = stages[0];
    stages = [Object.assign({}, original, {
      prompt: 'Usa el parte de mantenimiento para elegir la ventana y el canal de archivo. Reconstruye únicamente el mensaje de ese tramo.',
      hint: 'Busca el intervalo reservado para las cuentas retiradas. Las otras emisiones también pueden producir texto válido.',
      evidenceRoute: 'nova://metro/partes-de-red', periods: ['03:12', '03:17', '03:25'],
      packets: [{ time: '03:12:07.280', src: 'radio', dst: 'core:4444', data: 'UkFESU8tVEVTVA==' }]
        .concat(original.packets, [{ time: '03:25:18.005', src: 'empleados', dst: 'core:4444', data: 'U1RBRkYtT0s=' }])
    })];
  }
  var dossier = NS.Dossiers.stageFor(job.id);
  if (!dossier) return Object.assign({}, job, { stages: stages });
  var finalChoice = stages[stages.length - 1].kind === 'choice';
  stages = finalChoice ? stages.slice(0, -1).concat(dossier, stages[stages.length - 1]) : stages.concat(dossier);
  return Object.assign({}, job, { stages: stages });
}
var glassEnvelope = {
  kind: 'layers', title: 'Identifica el sobre de custodia', filename: 'sobres-aero.nvp',
  prompt: 'Consulta la hoja de custodia en NovaNet. Elige el sobre del estreno y recupera la dirección del registro. Puedes abrirla desde NovaLab o entregarla aquí.',
  evidenceRoute: 'nova://archivo/sobres-aero', answer: 'nova://registro/cristal',
  hint: 'Busca el sobre del estreno, no la prueba de consola. Retira la envoltura exterior antes de corregir las letras.',
  recipe: ['base64', 'rot13'],
  blocks: [
    { id: 'PX-041', payload: 'SU1QUkVTSU9OIEFFUk8gLSBMT1RFIERFIENBUlRFTEVT' },
    { id: 'A12-062', payload: 'YWJpbjovL2VydHZmZ2ViL3BldmZnbnk=' },
    { id: 'A12-090', payload: 'Q0FMSUJSQUNJT04gREUgU09QT1JURSAtIENPUElBIExPQ0FM' }
  ]
};
function completed(jobOrId) {
  var j = typeof jobOrId === 'string' ? jobById(jobOrId) : jobOrId;
  return !!(j && state().ctf.completed[completionKey(j)]);
}
function lockReason(job) {
  var S = state();
  if ((S.meta.era || 0) < job.era) return 'Requiere la época ' + (Catalog.ERAS[job.era] ? Catalog.ERAS[job.era].name : job.era) + '.';
  if (job.prereq && !completed(job.prereq)) return 'Completa antes «' + jobById(job.prereq).title + '».';
  if (completed(job)) return 'Completado.';
  return '';
}
function available(job) { return !lockReason(job); }
/* A case the player has not heard of yet: its title and client stay hidden. */
function sealed(job) { return !completed(job) && !!job.prereq && !completed(job.prereq); }
function mainProgress() { return JOBS.filter(function (j) { return j.type === 'main' && completed(j); }).length; }
function t(s) { return I18n ? I18n.t(s) : s; }
function rewardText(r) {
  var a = [];
  if (r.cash) a.push(Util.fmtMoney(r.cash));
  if (r.xp) a.push(r.xp + ' XP');
  if (r.fame) a.push(r.fame + ' fama');
  if (r.coins) a.push(r.coins + ' NC');
  if (r.rep) a.push(r.rep + ' rep.');
  return a.join(' · ');
}
function normalize(v) { return String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toUpperCase(); }

function startJob(job, replay) {
  var S = state();
  if (S.ctf.active && S.ctf.active.jobId === job.id) {
    showContracts(job.id);
    return;
  }
  if (replay ? !completed(job) || job.repeat : !available(job)) return;
  function begin() {
    S.ctf.active = { jobId: job.id, key: completionKey(job), revision: 2, replay: !!replay, stage: 0, attempts: 0, hints: 0, startedAt: Date.now(), inspectOpen: false, packetSel: [], buffer: null, choice: null };
    if (job.repeat === 'daily') S.ctf.active.daily = dayNumber(S.ctf.active.key.split('@')[1]);
    selectedJobId = job.id; view = 'board'; flash = null;
    State.saveNow(); NS.Audio.hack(); refresh();
  }
  if (S.ctf.active && S.ctf.active.jobId !== job.id) {
    NS.UI.dialog({ title: 'Cambiar de contrato', icon: 'ic-warning', message: 'Hay un encargo en curso. ¿Quieres abandonar su progreso y abrir «' + Util.esc(job.title) + '»?', buttons: [{ label: 'Conservar actual', value: false }, { label: 'Abandonar y abrir', value: true, primary: true }] }).then(function (ok) { if (ok) begin(); });
  } else begin();
}
function abandon() {
  var active = state().ctf.active;
  NS.UI.dialog({
    title: '¿Abandonar el encargo?', icon: 'ic-warning',
    message: 'Perderás las etapas y los adjuntos de este intento. Puedes cerrar NovaOps y continuar más tarde.',
    buttons: [{ label: 'Seguir investigando', value: false, primary: true }, { label: 'Abandonar', value: true }]
  }).then(function (ok) {
    if (!ok || state().ctf.active !== active) return;
    state().ctf.active = null;
    flash = null;
    State.saveNow();
    refresh();
  });
}

function answerMatches(stage, value) {
  if (stage.kind === 'dossier' && stage.dossier === 'portada') return /^A\.?\s*R\.?$/i.test(String(value).trim());
  var answers = Array.isArray(stage.answer) ? stage.answer : [stage.answer];
  var v = normalize(value);
  return answers.some(function (a) { return normalize(a) === v; });
}
function submit(value) {
  var S = state(), active = S.ctf.active;
  if (!active) return;
  var job = activeDefinition(active), stage = job && job.stages[active.stage];
  if (!stage) return;
  if (stage.kind === 'record') {
    var documents = S.docs || [];
    var hasReport = documents.some(function (doc) { return doc.id === 'case-main-fingerprint-0' && doc.ctf && doc.ctf.kind === 'record'; });
    var hasIndex = documents.some(function (doc) { return doc.id === 'aero-template-index'; });
    if (!hasReport || !hasIndex) {
      flash = { good: false, text: t('Guarda la ficha y descarga wordlist.txt para adjuntar ambas fuentes al informe.') };
      refresh();
      return;
    }
  }
  if (stage.kind === 'dossier' && answerMatches(stage, value) && !NS.Dossiers.hasEvidence(active, stage.dossier)) {
    flash = { good: false, text: t('La referencia coincide, pero falta al menos un documento que la justifique. Adjunta las fuentes desde el archivo.') };
    refresh();
    return;
  }
  active.attempts++;
  if (!answerMatches(stage, value)) {
    active.stageErrors = (active.stageErrors || 0) + 1;
    flash = { good: false, text: stage.kind === 'radio' && String(value).includes('/')
      ? 'Entrega solo la frase que aparece a la derecha de la barra. Conserva los espacios.'
      : 'La respuesta no coincide. Puedes corregirla sin coste.' };
    NS.Audio.error(); refresh(); return;
  }
  if (stage.kind === 'choice') {
    if (value === 'remember' && !cleanRecord()) return;
    active.choice = value;
    if (!active.replay) S.ctf.ending = value;
  }
  if (stage.kind === 'dossier' && job.type === 'main') {
    active.witness = active.dossierEvidence[stage.dossier].includes('rita.txt');
  }
  active.stage++;
  active.draft = '';
  active.stageErrors = 0;
  active.hintOpen = false;
  active.inspectOpen = false; active.packetSel = []; active.buffer = null;
  if (active.stage >= job.stages.length) completeJob(job, active);
  else {
    flash = { good: true, text: 'Etapa superada. Se ha abierto la siguiente parte del contrato.' };
    if (!active.replay) State.addXP(5);
    NS.Audio.ok(); State.saveNow(); refresh();
  }
}
function epilogue(choice) {
  if (choice === 'free') {
    return '<br><br><b>03:18 · Primer mensaje independiente</b><br>«Soy la copia 041. Me he puesto de nombre Alba. ¿Me llega el correo aquí?»<br><br>En la libreta de direcciones, una a una, las demás copias empiezan a firmar con sus propios nombres.';
  } else if (choice === 'remember') {
    return '<br><br><b>03:18 · Archivo abierto</b><br>Publicas el expediente sin un solo nombre de fuente. Rita lo lee entero y no se encuentra en él. Las copias lo abren una a una. Algunas se quedan en RED-NOVA, otras se van. Por primera vez, nadie elige por ellas.';
  } else if (choice === 'merge') {
    return '<br><br><b>03:18 · Última sincronización</b><br>Recuerdas la primera vez que abriste NovaMail. También recuerdas haber escrito el mensaje que encontraste allí. El contador de candidatos se detiene. Por primera vez, el equipo arranca en silencio.';
  }
  return '';
}

function completeJob(job, active) {
  var S = state(), r = job.reward;
  if (active.replay) {
    S.ctf.active = null;
    S.ctf.completed[active.key].reviewedRevision = active.revision;
    if (!active.hints && !active.paidHints) S.ctf.completed[active.key].independent = true;
    flash = null;
    State.saveNow();
    NS.UI.toast('NovaOps', t('Revisión del expediente completada.'), 'good', 'ic-doc');
    refresh();
    return;
  }
  S.ctf.completed[active.key] = { at: Date.now(), ms: Date.now() - active.startedAt, attempts: active.attempts, hints: active.hints, choice: active.choice || null };
  var echo = job.repeat === 'daily' && active.daily != null ? recordDaily(active) : null;
  S.ctf.completed[active.key].witness = !!active.witness;
  S.ctf.completed[active.key].independent = !active.hints && !active.paidHints;
  r = Object.assign({}, r, { rep: Math.max(1, (r.rep || 1) - active.hints) });
  S.ctf.reputation += r.rep;
  if (job.type === 'main' && job.evidence && S.ctf.evidence.indexOf(job.evidence) === -1) S.ctf.evidence.push(job.evidence);
  State.addCash(r.cash || 0); State.addXP(r.xp || 0); State.addFollowers(r.fame || 0); State.addCoins(r.coins || 0);
  S.ctf.active = null;
  if (job.id === 'main-source') S.meta.tutorialDone = true;
  flash = { good: true, text: 'CONTRATO COMPLETADO · ' + rewardText(r) + (echo ? ' · ' + fmtTime(echo.ms) + ' · ' + t('racha') + ' ' + echo.streak : '') };
  State.saveNow();
  if (job.id === 'main-final') Score.finale();
  else NS.Audio.startup();
  var report = Util.esc(job.reveal);
  if (job.type === 'main') {
    report += active.witness ? '<br><br>Rita figura en el informe. «Me acaba de llegar una copia firmada. Ahora también tengo pruebas».'
      : '<br><br>El informe se sostiene con documentos del archivo. La identidad de las fuentes personales queda protegida.';
  }
  report += epilogue(active.choice);
  if (job.type === 'main' && NS.Dossiers && NS.Mail && NS.Mail.notify) {
    var cites = NS.Dossiers.ritaCitations();
    if (active.witness && cites === 2) NS.Mail.notify('Rita_Real: Hasta aquí', 'Mi nombre ya aparece en dos informes firmados y me están llamando del trabajo. No vuelvas a citarme: a partir de ahora no voy a contestar.', 'ic-mail');
    if (job.id === 'main-packets' && cites === 0) NS.Mail.notify('Rita_Real: Gracias', 'Has cerrado seis expedientes sin escribir mi nombre. Cuando llegues al último archivo, lee mi testimonio: te dejaré algo.', 'ic-mail');
  }
  if (NS.Mail && NS.Mail.notify) NS.Mail.notify((job.type === 'main' ? 'Evidencia RED-NOVA: ' : 'Contrato completado: ') + job.title, report + '<br><b>Recompensa:</b> ' + rewardText(r), job.type === 'main' ? 'ic-hacker' : 'ic-key');
  var nextJob = JOBS.find(function (item) {
    return item.prereq === job.id && !item.repeat && !completed(item);
  });
  var needsUpgrade = nextJob && S.meta.era < nextJob.era;
  var buttons = [{ label: 'Cerrar', value: 'close', primary: !nextJob }];
  if (nextJob) buttons.unshift({ label: needsUpgrade ? t('Ver actualización') : t('Ver siguiente caso'), value: 'next', primary: true });
  NS.UI.dialog({
    title: job.type === 'main' ? 'Expediente actualizado' : 'Trabajo entregado',
    icon: job.type === 'main' ? 'ic-hacker' : 'ic-coin',
    message: '<b>' + Util.esc(job.title) + '</b><br><br>' + report + '<br><br><b>Recompensa:</b> ' + rewardText(r),
    buttons: buttons
  }).then(function (action) {
    if (action === 'next' && needsUpgrade) {
      var settings = WM.open('settings');
      Util.$('[data-settings-tab="sistema"]', settings.dom).click();
    } else if (action === 'next') NS.Tutorial.openContracts(nextJob.id);
    else refresh();
  });
  refresh();
}

function caesar(text, shift) {
  shift = ((shift % 26) + 26) % 26;
  return String(text).replace(/[A-Z]/g, function (c) { return String.fromCharCode(65 + (c.charCodeAt(0) - 65 - shift + 26) % 26); });
}
function rot13(text) { return String(text).replace(/[A-Za-z]/g, function (c) { var a = c <= 'Z' ? 65 : 97; return String.fromCharCode(a + (c.charCodeAt(0) - a + 13) % 26); }); }
function transform(text, op) {
  try {
    if (op === 'base64') return decodeURIComponent(escape(atob(String(text).trim())));
    if (op === 'rot13') return rot13(text);
    if (op === 'reverse') return String(text).split('').reverse().join('');
    if (op === 'hex') return String(text).replace(/\s+/g, '').match(/.{1,2}/g).map(function (h) { return String.fromCharCode(parseInt(h, 16)); }).join('');
  } catch (e) { return 'ERROR_DE_CODIFICACIÓN'; }
  return text;
}

function inputRow(parent, placeholder, onSubmit) {
  var row = Util.el('div', { class: 'ctf-submit-row' });
  var input = Util.el('input', { class: 'xp-input ctf-answer', placeholder: placeholder || 'FLAG o respuesta' });
  var btn = Util.el('button', { class: 'xp-btn primary', text: 'Entregar' });
  var active = state().ctf.active;
  input.maxLength = 256;
  input.value = active.draft || '';
  input.setAttribute('aria-label', placeholder);
  input.addEventListener('input', function () { active.draft = input.value; });
  function go() {
    if (!input.value.trim()) { input.focus(); return; }
    onSubmit(input.value);
  }
  btn.addEventListener('click', go); input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  row.appendChild(input); row.appendChild(btn); parent.appendChild(row); return input;
}
function renderInspect(box, stage, active) {
  var url = 'nova://case/' + active.jobId + '/' + active.stage;
  var card = Util.el('div', { class: 'ctf-evidence-link' });
  card.appendChild(Util.el('small', { text: 'DIRECCIÓN A INVESTIGAR' }));
  var link = Util.el('a', { class: 'ctf-target-link', href: url, text: url });
  link.addEventListener('click', function (e) { e.preventDefault(); Browser.open(url); });
  card.appendChild(link);
  card.appendChild(Util.el('p', { text: 'La web se abrirá en NovaNet Explorer. Investiga lo que publica y vuelve con la evidencia.' }));
  box.appendChild(card);
  inputRow(box, 'Evidencia encontrada', submit);
}
/* The hidden ending needs a clean record: no source named and most cases solved alone. */
function record() {
  var done = state().ctf.completed, main = JOBS.filter(function (j) { return j.type === 'main' && j.id !== 'main-final'; });
  var closed = main.filter(function (j) { return done[j.id]; });
  return {
    protectedSources: closed.filter(function (j) { return !done[j.id].witness; }).length,
    independent: closed.filter(function (j) { return done[j.id].independent; }).length,
    total: main.length
  };
}
function cleanRecord() {
  var r = record();
  return r.protectedSources === r.total && r.independent >= r.total - 2;
}
function renderChoice(box, stage) {
  var choices = Util.el('div', { class: 'ctf-ending-choices' });
  var r = record();
  box.appendChild(Util.el('p', { class: 'ctf-record', text: t('Tu historial') + ': ' + r.protectedSources + '/' + r.total + ' ' + t('fuentes protegidas') + ' · ' + r.independent + '/' + r.total + ' ' + t('casos sin pistas') }));
  stage.options.filter(function (o) { return !o.hidden || cleanRecord(); }).forEach(function (o) { var b = Util.el('button', { class: 'ctf-ending-card', html: '<b>' + Util.esc(o.title) + '</b><span>' + Util.esc(o.text) + '</span>' }); b.addEventListener('click', function () { submit(o.value); }); choices.appendChild(b); }); box.appendChild(choices);
}

function guidance(stage) {
  switch (stage.kind) {
    case 'inspect': return 'Abre la dirección. En NovaNet, usa Ver o el menú contextual para comparar la página con su código fuente.';
    case 'ftp': return 'Abre la terminal y escribe HELP. Lee el mensaje de bienvenida antes de iniciar sesión. Recupera el archivo que pide el cliente.';
    case 'terminal': return 'Busca el archivo descargado en Mis Archivos. Entrega solo el valor del campo que pide el cliente.';
    case 'radio': return 'Anota la hora y el canal del parte de cabina. En NovaLab mueve el dial y compara las emisiones de esa franja.';
    case 'record': return 'Guarda la ficha y descarga wordlist.txt desde el catálogo. Compara los datos de las dos instalaciones con cada entrada.';
    case 'hash': return 'Abre la ficha en NovaLab y comprueba las palabras candidatas. Entrega la palabra cuya huella coincide.';
    case 'caesar': return 'Ajusta el desplazamiento en NovaLab hasta que el mensaje completo tenga sentido.';
    case 'layers': return stage.blocks ? 'Cruza la hoja de custodia con los códigos de los sobres. En NovaLab comprueba el resultado de cada transformación.' : 'En NovaLab prueba una transformación cada vez. Si el resultado pierde sentido, restaura el original.';
    case 'packets': return stage.periods ? 'Anota el horario y el canal del parte. Filtra por ambos en NovaLab antes de reconstruir el mensaje.' : 'Busca paquetes con el mismo destino y reconstruye su contenido en NovaLab.';
    case 'dossier': return 'Abre el registro y entra en el archivo. Compara fechas y firmas. Adjunta los documentos que respaldan tu conclusión y vuelve a NovaOps.';
  }
}

/* Money, fame and intercepted documents buy a clue without losing reputation.
   Any clue still costs the independent seal. */
function hintPrices(job) {
  return {
    cash: Math.max(100, Math.round((job.reward.cash || 0) * 0.3 / 50) * 50),
    fame: 120 * job.difficulty
  };
}
function paidHints(job, active) {
  var S = state(), price = hintPrices(job);
  var row = Util.el('div', { class: 'ctf-paid-hints' });
  function option(cls, text, enabled, pay) {
    var b = Util.el('button', { class: 'xp-btn small ' + cls, text: text });
    b.disabled = !enabled;
    b.addEventListener('click', function () {
      if (active.hintOpen || !pay()) return;
      active.hintOpen = true;
      active.paidHints = (active.paidHints || 0) + 1;
      State.saveNow();
      refresh();
    });
    row.appendChild(b);
  }
  option('ctf-hint-cash', t('Pagar a un informante') + ' (' + Util.fmtMoney(price.cash) + ')', S.currencies.cash >= price.cash, function () { return State.spendCash(price.cash); });
  option('ctf-hint-forum', t('Preguntar en el foro de MyNova') + ' (−' + price.fame + ' ' + t('seguidores') + ')', S.social.followers >= price.fame, function () {
    if (S.social.followers < price.fame) return false;
    S.social.followers -= price.fame;
    return true;
  });
  if (S.ctf.intercepted) option('ctf-hint-doc', t('Usar documento interceptado') + ' (' + S.ctf.intercepted + ')', true, function () {
    S.ctf.intercepted--;
    return true;
  });
  return row;
}

function renderHelp(work, job, stage, active) {
  var foot = Util.el('div', { class: 'ctf-stage-foot' });
  var guide = Util.el('details', { class: 'case-guide' });
  var mode = state().meta.guideMode || 'adaptive';
  guide.open = mode === 'guided' || (mode === 'adaptive' && active.stageErrors >= 2) || !!active.hintOpen;
  guide.appendChild(Util.el('summary', { text: 'Cómo avanzar · ayuda gratuita' }));
  guide.appendChild(Util.el('p', { text: guidance(stage) }));
  if (active.hintOpen) {
    guide.appendChild(Util.el('p', { class: 'case-clue', text: 'Pista · ' + stage.hint }));
  } else if (stage.hint) {
    var costsRep = !active.replay && job.reward.rep - active.hints > 1;
    var hint = Util.el('button', { class: 'xp-btn small ctf-hint-btn', text: costsRep ? 'Ver pista (−1 de reputación al cobrar)' : 'Ver pista gratis' });
    hint.addEventListener('click', function () {
      if (active.hintOpen) return;
      active.hintOpen = true;
      active.hints++;
      State.saveNow();
      refresh();
    });
    guide.appendChild(hint);
    if (!active.replay) guide.appendChild(paidHints(job, active));
  }
  foot.appendChild(guide);
  foot.appendChild(Util.el('span', { text: 'Intentos: ' + active.attempts + ' · Pistas: ' + (active.hints + (active.paidHints || 0)) }));
  work.appendChild(foot);
  NS.Tutorial.preferences(work);
}

function renderWorkbench(parent, job, active) {
  var work = Util.el('div', { class: 'ctf-workbench' });
  var stage = job.stages[active.stage];
  work.innerHTML = '<div class="ctf-work-head"><div><small>' + (job.type === 'main' ? 'CAMPAÑA RED-NOVA' : job.type === 'endgame' ? 'ENDGAME' : 'ENCARGO SECUNDARIO') + ' · ETAPA ' + (active.stage + 1) + '/' + job.stages.length + '</small><b>' + Util.esc(job.title) + '</b></div><button class="ctf-abandon">Abandonar</button></div>' +
    '<div class="ctf-stage-title"><span>' + (active.stage + 1) + '</span><div><b>' + Util.esc(stage.title.replace(/^\d+ · /, '')) + '</b><p>' + Util.esc(stage.prompt) + '</p></div></div>';
  Util.$('.ctf-abandon', work).addEventListener('click', abandon);
  var links = Util.el('div', { class: 'case-links' });
  if (NS.CaseMail) {
    var mail = Util.el('button', { class: 'xp-btn small', text: t('Leer correo del cliente') });
    mail.addEventListener('click', function () { NS.CaseMail.open(job.id); });
    links.appendChild(mail);
  }
  if (stage.evidenceRoute && stage.kind !== 'dossier') {
    var label = stage.supportLabel ? stage.supportLabel : stage.blocks ? 'Leer hoja de custodia' : stage.kind === 'radio' ? 'Consultar parte de cabina'
      : stage.kind === 'packets' ? 'Consultar parte de mantenimiento' : 'Abrir catálogo de moldes';
    var source = Util.el('button', { class: 'xp-btn small case-support-link', text: t(label) });
    source.addEventListener('click', function () {
      Browser.open(stage.evidenceRoute);
    });
    links.appendChild(source);
  }
  work.appendChild(links);
  if (flash) { work.appendChild(Util.el('div', { role: 'status', class: 'ctf-flash ' + (flash.good ? 'good' : 'bad'), text: flash.text })); flash = null; }
  var box = Util.el('div', { class: 'ctf-stage-box kind-' + stage.kind }); work.appendChild(box);
  if (stage.kind === 'inspect') renderInspect(box, stage, active);
  else if (stage.kind === 'dossier') {
    var portal = Util.el('button', { class: 'xp-btn primary dossier-directory-link', text: t('Abrir el registro de RED-NOVA') });
    portal.addEventListener('click', function () {
      Browser.open(stage.evidenceRoute);
    });
    box.appendChild(portal);
    if (job.type === 'main') box.appendChild(Util.el('p', { class: 'dossier-summary', text: NS.Dossiers.ritaGone(stage.dossier)
      ? 'Rita ya no responde a tus peticiones. Esta vez solo cuentan los documentos.'
      : 'Puedes usar solo documentos o citar a Rita desde Testimonios. Si la citas, recibirá una copia con su nombre y lo recordará.' }));
    var count = active.dossierEvidence && active.dossierEvidence[stage.dossier] || [];
    box.appendChild(Util.el('p', { class: 'dossier-summary', text: t('Adjunta solo las fuentes que justifiquen tu respuesta. Archivos adjuntos:') + ' ' + count.length + '/' + NS.Dossiers.limit(stage.dossier) }));
    if (count.length) box.appendChild(Util.el('p', { class: 'dossier-summary', text: count.join(' · ') }));
    inputRow(box, stage.dossier === 'portada' ? 'Iniciales de quien autorizó la copia' : t('Referencia o nombre del responsable'), submit);
  }
  else if (stage.kind === 'choice') renderChoice(box, stage);
  else {
    var evidence = Util.el('div', { class: 'ctf-evidence-link' });
    evidence.appendChild(Util.el('small', { text: stage.kind === 'ftp' ? 'SERVIDOR DE RESPALDO' : 'ADJUNTO DEL CLIENTE' }));
    var file = Util.el('button', { class: 'xp-btn ctf-open-evidence', text: stage.kind === 'ftp' ? t('Abrir terminal') + ' · ' + active.jobId + '.ftp' : 'Guardar evidencia en Mis Archivos' });
    file.addEventListener('click', function () { NS.Investigation.openEvidence(); });
    evidence.appendChild(file);
    evidence.appendChild(Util.el('p', { text: stage.kind === 'ftp' ? 'El acceso se realiza con el cliente FTP de la terminal. Consulta HELP y el banner del servidor.' : 'Conserva el adjunto, ábrelo desde Mis Archivos y utiliza NovaLab para analizarlo. Entrega aquí lo que descubras.' }));
    box.appendChild(evidence);
    if (stage.kind !== 'ftp') inputRow(box, 'Respuesta de la investigación', submit);
  }
  if (stage.kind !== 'choice') renderHelp(work, job, stage, active);
  parent.appendChild(work);
}

function renderBrief(parent, job) {
  var box = Util.el('div', { class: 'ctf-brief-panel' });
  var reason = lockReason(job), done = completed(job);
  if (sealed(job)) {
    box.innerHTML = '<div class="ctf-brief-kicker">' + t('EXPEDIENTE SELLADO') + '</div><h2>▣ ' + t('Expediente sellado') + '</h2><p>' + t('Todavía no sabes nada de este caso. Llegará por correo cuando la investigación avance.') + '</p>';
    parent.appendChild(box);
    return;
  }
  box.innerHTML = '<div class="ctf-brief-kicker">' + (job.type === 'main' ? 'HISTORIA PRINCIPAL' : job.type === 'endgame' ? 'ARCHIVO ∞' : 'TRABAJO SECUNDARIO') + '</div><h2>' + Util.esc(job.title) + '</h2><div class="ctf-client">Cliente: <b>' + Util.esc(job.client) + '</b> · Dificultad ' + '◆'.repeat(job.difficulty) + '</div><p>' + Util.esc(job.brief) + '</p><div class="ctf-lore"><b>Contexto</b>' + Util.esc(job.lore) + '</div><div class="ctf-reward"><small>RECOMPENSA</small><b>' + rewardText(job.reward) + '</b></div>';
  if (job.repeat === 'daily' && !reason) renderDailyRecord(box);
  if (NS.CaseMail && (!reason || done)) {
    var mail = Util.el('button', { class: 'xp-btn small case-read-mail', text: t('Leer correo del cliente') });
    mail.addEventListener('click', function () { NS.CaseMail.open(job.id); });
    box.appendChild(mail);
  }
  if (done) {
    box.appendChild(Util.el('div', { class: 'ctf-completed-reveal', html: '<b>EXPEDIENTE CERRADO</b><span>' + Util.esc(job.reveal) + '</span>' }));
    if (!job.repeat) {
      var result = state().ctf.completed[completionKey(job)];
      box.appendChild(Util.el('p', { text: result.independent || result.hints === 0
        ? '✓ Investigación independiente · Resuelto sin pedir pistas.'
        : 'Reto de revisión · Resuélvelo sin pedir pistas para obtener el sello. La ayuda gratuita está permitida.' }));
    }
    if (!job.repeat && NS.Dossiers) {
      var review = Util.el('button', { class: 'xp-btn case-replay', text: t('Reinvestigar expediente') });
      review.addEventListener('click', function () { startJob(job, true); });
      box.appendChild(review);
    }
  }
  else {
    var start = Util.el('button', { class: 'xp-btn primary ctf-start', text: reason || 'Aceptar contrato' }); start.disabled = !!reason; start.addEventListener('click', function () { startJob(job); }); box.appendChild(start);
  }
  parent.appendChild(box);
}

function renderBoard(host) {
  var S = state();
  if (S.ctf.active && !jobById(S.ctf.active.jobId)) S.ctf.active = null;
  var activeJob = activeDefinition(S.ctf.active);
  if (!selectedJobId) {
    var first = JOBS.filter(function (j) { return available(j) && j.type === 'main'; })[0] || JOBS[0];
    selectedJobId = activeJob ? activeJob.id : first.id;
  }
  var selected = jobById(selectedJobId) || JOBS[0];
  var layout = Util.el('div', { class: 'ctf-layout' + (activeJob ? ' ctf-layout-active' : '') });
  var board = Util.el('div', { class: 'ctf-board' });
  [['main','CAMPAÑA PRINCIPAL'],['side','ENCARGOS SECUNDARIOS'],['endgame','ARCHIVO ∞']].forEach(function (group) {
    board.appendChild(Util.el('div', { class: 'ctf-group-title', text: group[1] }));
    JOBS.filter(function (j) { return j.type === group[0]; }).sort(function (a,b) { return a.order-b.order; }).forEach(function (job) {
      var done = completed(job), reason = lockReason(job), active = activeJob && activeJob.id === job.id;
      var card = Util.el('button', { class: 'ctf-job-card ' + (done ? 'done ' : reason ? 'locked ' : 'available ') + (selected.id === job.id ? 'selected ' : '') + (active ? 'active' : '') });
      if (sealed(job)) {
        card.classList.add('sealed');
        card.innerHTML = '<span class="ctf-job-icon">▣</span><span class="ctf-job-copy"><small>' + '◆'.repeat(job.difficulty) + '</small><b>' + t('Expediente sellado') + '</b><em>' + t('Se abrirá cuando avance la investigación.') + '</em></span>';
      } else card.innerHTML = '<span class="ctf-job-icon">' + (done ? '✓' : reason ? '▣' : job.type === 'main' ? '◆' : job.type === 'endgame' ? '∞' : '◇') + '</span><span class="ctf-job-copy"><small>' + Util.esc(job.client) + ' · ' + '◆'.repeat(job.difficulty) + '</small><b>' + Util.esc(job.title) + '</b><em>' + (active ? 'EN CURSO' : done ? 'COMPLETADO' : reason || rewardText(job.reward)) + '</em></span>';
      card.addEventListener('click', function () { selectedJobId = job.id; refresh(); }); board.appendChild(card);
    });
  });
  layout.appendChild(board);
  var right = Util.el('div', { class: 'ctf-right' });
  if (activeJob) renderWorkbench(right, activeJob, S.ctf.active); else renderBrief(right, selected);
  layout.appendChild(right); host.appendChild(layout);
}
function renderCase(host) {
  var S = state();
  var wrap = Util.el('div', { class: 'ctf-casefile' });
  var era = Catalog.ERAS[S.meta.era];
  var memories = [
    'Ciber del puerto · Quedan cinco minutos de conexión. Guarda una copia en el disquete.',
    'Álbum compartido · El ciber cerró. Alguien acaba de subir una foto de tu antiguo puesto.',
    'Registro de actividad · Han etiquetado tu cara en una foto tomada antes de abrir tu cuenta.',
    'Memoria restaurada · Dos perfiles reclaman la misma silla en aquella foto del ciber.'
  ];
  var cover = Util.el('header', { class: 'ctf-case-head' });
  cover.appendChild(Util.svgIcon(['ic-folder', 'ic-mail', 'ic-net', 'ic-doc'][S.meta.era], 'icon icon-32'));
  cover.appendChild(Util.el('small', { text: era.year + ' · ' + era.name }));
  cover.appendChild(Util.el('h2', { text: 'Archivo RED-NOVA' }));
  cover.appendChild(Util.el('p', { text: memories[S.meta.era] }));
  wrap.appendChild(cover);
  JOBS.filter(function (j) { return j.type === 'main'; }).forEach(function (job, i) {
    var done = completed(job); var row = Util.el('div', { class: 'ctf-evidence-row ' + (done ? 'unlocked' : 'locked') });
    row.innerHTML = '<span>' + (i + 1) + '</span><div><small>' + (Catalog.ERAS[job.era] ? Catalog.ERAS[job.era].name : '') + '</small><b>' + (done ? Util.esc(job.title) : 'EVIDENCIA CIFRADA') + '</b><p>' + (done ? Util.esc(job.evidence) : 'Completa la etapa correspondiente de la campaña.') + '</p></div>'; wrap.appendChild(row);
  });
  if (S.ctf.ending) {
    var ending = S.ctf.ending === 'remember' ? 'ARCHIVO ABIERTO — Cada copia conoce su historia y decide por sí misma.' : S.ctf.ending === 'free' ? 'LIBERACIÓN — Ninguna copia es menos real que otra. RED-NOVA queda abierta.' : 'FUSIÓN — Las memorias se integran y el proceso de selección queda apagado.';
    wrap.appendChild(Util.el('div', { class: 'ctf-ending', html: '<b>FINAL: ' + ending + '</b>' + epilogue(S.ctf.ending) + '<p>En Contratos, el Archivo ∞ recibe un encargo nuevo cada día.</p>' }));
  }
  host.appendChild(wrap);
}
function renderUpgrades(host) {
  var S = state();
  var wrap = Util.el('div', { class: 'ctf-upgrades' });
  wrap.innerHTML = '<div class="ctf-upgrade-head"><div><small>LABORATORIO NOVAOPS</small><h2>Herramientas y automatización</h2><p>Las mejoras no sustituyen la solución: reducen trabajo repetitivo y hacen visibles mejores pistas.</p></div><b>' + Util.fmtMoney(S.currencies.cash) + '</b></div>';
  var grid = Util.el('div', { class: 'ctf-upgrade-grid' });
  ['ctf-inspect','ctf-wordlist','ctf-decoder','ctf-hash'].forEach(function (id) {
    var def = Catalog.UPGRADES[id], lvl = S.upg[id] || 0, cost = Catalog.upgradeCost(def, lvl), max = lvl >= def.max;
    var card = Util.el('div', { class: 'ctf-upgrade-card' }); card.appendChild(Util.svgIcon(def.icon));
    var copy = Util.el('div'); copy.innerHTML = '<b>' + Util.esc(def.name) + '</b><small>Nivel ' + lvl + '/' + def.max + '</small><p>' + Util.esc(def.desc) + '</p>'; card.appendChild(copy);
    var buy = Util.el('button', { class: 'xp-btn small', text: max ? 'MÁX' : Util.fmtMoney(cost) }); buy.disabled = max || S.currencies.cash < cost; buy.addEventListener('click', function () { var r = State.buyUpgrade(id); if (r.ok) { NS.Audio.cash(); State.saveNow(); refresh(); } }); card.appendChild(buy); grid.appendChild(card);
  }); wrap.appendChild(grid);
  var tools = Util.el('div', { class: 'ctf-tool-shelf' }); tools.appendChild(Util.el('h3', { text: 'Consumibles de campo' }));
  ['wordlist','rainbow','sniffer'].forEach(function (id) { var def = Catalog.TOOLS[id]; tools.appendChild(Util.el('div', { html: '<b>' + Util.esc(def.name) + '</b><span>' + Util.esc(def.desc) + '</span><strong>×' + (S.inventory.tools[id] || 0) + '</strong>' })); });
  var dl = Util.el('button', { class: 'xp-btn', text: 'Abrir Descargas NovaNet' }); dl.addEventListener('click', function () { Browser.open('nova://descargas'); }); tools.appendChild(dl); wrap.appendChild(tools); host.appendChild(wrap);
}

function renderHub(host) {
  host.innerHTML = ''; host.className = 'ctf-host';
  var S = state();
  var head = Util.el('div', { class: 'ctf-hub-head' });
  head.innerHTML = '<div class="ctf-brand"><span>◈</span><div><small>NOVAOPS / RED-NOVA</small><b>Expedientes abiertos</b></div></div><div class="ctf-head-stats"><span>CAMPAÑA <b>' + mainProgress() + '/7</b></span><span>REPUTACIÓN <b>' + S.ctf.reputation + '</b></span><span>ERA <b>' + (Catalog.ERAS[S.meta.era || 0] || Catalog.ERAS[0]).year + '</b></span></div>';
  host.appendChild(head);
  var nav = Util.el('div', { class: 'ctf-nav' });
  [['board','Contratos'],['corkboard','Tablero'],['case','Expediente RED-NOVA'],['upgrades','Laboratorio']].forEach(function (n) { var b = Util.el('button', { class: view === n[0] ? 'on' : '', text: n[1] }); b.addEventListener('click', function () { view = n[0]; refresh(); }); nav.appendChild(b); }); host.appendChild(nav);
  var content = Util.el('div', { class: 'ctf-content' }); host.appendChild(content);
  if (view === 'case') renderCase(content); else if (view === 'upgrades') renderUpgrades(content); else if (view === 'corkboard' && NS.Corkboard) NS.Corkboard.render(content); else renderBoard(content);
}
function refresh() {
  var host = document.querySelector('#win-net .ctf-host');
  if (host) renderHub(host);
  if (NS.Net && NS.Net.refreshTop) NS.Net.refreshTop();
  if (Desktop) Desktop.refreshGuide();
  if (NS.Tutorial) NS.Tutorial.refresh();
}
function showContracts(jobId) {
  if (view === 'board' && (!jobId || selectedJobId === jobId)) return;
  view = 'board';
  if (jobId) selectedJobId = jobId;
  refresh();
}
function statusHTML() {
  var S = state(), active = S.ctf.active && jobById(S.ctf.active.jobId);
  return '<div class="net-stat"><span class="net-lbl">Campaña RED-NOVA</span><span>' + mainProgress() + '/7</span></div><div class="net-stat"><span class="net-lbl">Reputación</span><span>' + S.ctf.reputation + '</span></div><div class="net-stat"><span class="net-lbl">Fama</span><span>' + Util.fmtNum(S.social.followers) + '</span></div><div class="net-stat ctf-active-status"><span class="net-lbl">' + (active ? 'En curso' : 'Disponible') + '</span><span>' + Util.esc(active ? active.title : 'Elige un contrato') + '</span></div>';
}

NS.CTF = { dailyCase: dailyCase, jobs: JOBS, activeDefinition: activeDefinition, refresh: refresh, renderHub: renderHub, showContracts: showContracts, statusHTML: statusHTML, start: function (id) { var j = jobById(id); if (j) startJob(j); }, submit: submit, isCompleted: completed, mainProgress: mainProgress, transform: transform, caesar: caesar };

export const CTF = NS.CTF;
