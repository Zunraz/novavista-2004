/* NovaVista 2004 — runtime bilingual UI (Spanish / English). */
import { NS } from './ns.js';

var lang = 'es';
try { lang = localStorage.getItem('novavista.language') === 'en' ? 'en' : 'es'; } catch (e) {}

var D = {
  'Expediente sellado':'Sealed case',
  'EXPEDIENTE SELLADO':'SEALED CASE',
  'Se abrirá cuando avance la investigación.':'It opens as the investigation moves on.',
  'Todavía no sabes nada de este caso. Llegará por correo cuando la investigación avance.':'You know nothing about this case yet. It will arrive by mail as the investigation moves on.',
  'Pagar a un informante':'Pay an informant',
  'Preguntar en el foro de MyNova':'Ask on the MyNova forum',
  'seguidores':'followers',
  'Usar documento interceptado':'Use intercepted document',
  'Tu historial':'Your record',
  'fuentes protegidas':'sources protected',
  'casos sin pistas':'cases without clues',
  'Tablero':'Board',
  'Tu mejor eco':'Your best echo',
  'pistas':'clues',
  'racha':'streak',
  'Todavía no has resuelto ningún eco. El de hoy es igual para todos los operadores.':'You have not solved an echo yet. Today’s is the same for every operator.',
  'CLASIFICACIÓN DE HOY':'TODAY’S RANKING',
  'Informe guardado en Mis Archivos.':'Report saved to My Files.',
  'DÓNDE LO DEJASTE':'WHERE YOU LEFT OFF',
  'No hay ningún caso en curso.':'No case in progress.',
  'Acepta un contrato y las pistas que descargues aparecerán aquí.':'Accept a contract and the clues you download will appear here.',
  'etapa':'stage',
  'Últimas pistas':'Latest clues',
  'Volver al caso':'Back to the case',
  'Pistas descargadas':'Downloaded clues',
  'Todas las pistas están en el tablero.':'Every clue is on the board.',
  'Todavía no has descargado pistas.':'You have not downloaded any clues yet.',
  'Unir aquí':'Tie here',
  'Hilo':'Thread',
  'Unir con otra pista':'Tie to another clue',
  'Quitar del tablero':'Remove from board',
  'Fija pistas de la lista y únelas con hilo para ver cómo encajan.':'Pin clues from the list and tie them with thread to see how they fit.',
  'pistas fijadas':'clues pinned','pista fijada':'clue pinned','hilo':'thread',
  'hilos':'threads',
  'Generar informe':'File report',
  'Leer el parte del archivo':'Read the archive log',
  'La foto que no era de ayer':'The photo that was not from yesterday',
  'El acta que cambió sola':'The minutes that changed themselves',
  'El asistente que mentía':'The assistant that lied',
  'La puerta que abría sola':'The door that opened itself',
  'Una voz que nunca habló':'A voice that never spoke',
  'Sin red':'No safety net',
  'Cierra 3 casos sin pedir pistas.':'Close 3 cases without asking for clues.',
  'Fuentes protegidas':'Protected sources',
  'Cierra 3 casos principales sin citar a Rita.':'Close 3 main cases without citing Rita.',
  'Trabajos de barrio':'Neighbourhood jobs',
  'Completa 5 encargos secundarios.':'Complete 5 side jobs.',
  'Testigo de las épocas':'Witness of the eras',
  'Cierra al menos un caso en cada una de las cuatro épocas.':'Close at least one case in each of the four eras.',
  'Nombre en el foro':'A name on the forum',
  'Alcanza 30 de reputación en NovaOps.':'Reach 30 reputation in NovaOps.',
  'Hilo rojo':'Red thread',
  'Une 3 pares de pistas en el tablero de NovaOps.':'Tie 3 pairs of clues on the NovaOps board.',
  'Turno de archivo':'Archive shift',
  'Resuelve 3 ecos diarios del Archivo ∞.':'Solve 3 daily echoes from Archive ∞.',
  'Completa la campaña RED-NOVA.':'Complete the RED-NOVA campaign.',
  'Abrir el archivo':'Open the archive',
  'Desenvuelve el eco':'Unwrap the echo',
  'Sintoniza la radio del archivo':'Tune the archive radio',
  'Cinco minutos más':'Five More Minutes',
  'Gotas en el cristal':'Drops on Glass',
  'Fuera de cobertura':'Out of Range',
  'Una luz por perfil':'One Light per Profile',
  'Tinta invisible':'Invisible Ink',
  'Pulso de retorno':'Return Pulse',
  'Multibola':'Multiball',
  'Tiza azul':'Blue Chalk',
  'Recta del faro':'Lighthouse Straight',
  'Casilla nueve':'Square Nine',
  'Tarifa plana':'Flat Rate',
  'Burbujas de agosto':'August Bubbles',
  'Modo avión':'Airplane Mode',
  'Cartas a otra yo':'Letters to Another Me',
  'La última silla':'The Last Chair',
  'El paquete inicial incluye':'The starter kit includes',
  'NovaMail, NovaOps y NovaNet':'NovaMail, NovaOps and NovaNet',
  'Instala las tres gratis y abre el mensaje de N0VA_SYS.':'Install free investigation tools and open the message from N0VA_SYS.',
  'También puedes elegir cada programa en el Centro de software.':'You can also choose individual apps in Software Center.',
  'Instalar gratis y leer el correo':'Install for free and read mail',
  'Marcar banderas':'Flag mode',
  'Abre una casilla para empezar. Activa Marcar banderas o usa el clic derecho. Con las banderas colocadas, haz doble clic en el número para abrir las casillas vecinas.':'Open a cell to begin. Use Flag mode or right-click to mark mines. Once the flags match, double-click a number to open its neighbors.',
  '¿Abandonar el encargo?':'Leave this case?',
  'Perderás las etapas y los adjuntos de este intento. Puedes cerrar NovaOps y continuar más tarde.':'This will discard your stages and attachments. Close NovaOps instead to resume later.',
  'Seguir investigando':'Keep investigating',
  'Cómo avanzar · ayuda gratuita':'How to proceed · free help',
  'Ver pista (−1 de reputación al cobrar)':'Reveal hint (−1 reputation from reward)',
  'Ver pista gratis':'Reveal free hint',
  'La respuesta no coincide. Puedes corregirla sin coste.':'That answer does not match. Try again for free.',
  'Omitir arranque':'Skip startup',
  'Cuentas':'Accounts',
  'Elige una cuenta para entrar.':'Choose an account to sign in.',
  'Distrito del puerto':'Harbour District',
  'De la época':'Era default',
  'Puerto · 2004':'Harbour · 2004',
  'Puerto · 2012':'Harbour · 2012',
  'Puerto · 2020':'Harbour · 2020',
  'Puerto · 2026':'Harbour · 2026',
  'Centro de software':'Software Center',
  'Efectivo':'Cash',
  'Fondo de la época':'Era wallpaper',
  'Fondos ilustrados':'Illustrated wallpapers',
  'Fondos desbloqueados':'Unlocked wallpapers',
  'Colinas al atardecer':'Hills at sunset',
  'Desierto dorado':'Golden desert',
  'Bosque frondoso':'Lush forest',
  'Cordillera nevada':'Snow-covered mountains',
  'Playa paradisíaca':'Tropical beach',
  'Noche estrellada':'Starry night',
  'Río sereno':'Quiet river',
  'Ciudad al amanecer':'City at sunrise',
  'Colinas clásicas':'Classic hills',
  'Desierto clásico':'Classic desert',
  'Noche clásica':'Classic night',
  'Colinas verdes':'Green hills',
  'Azul Nova':'Nova blue',
  'Malla del sistema':'System grid',
  'Atardecer digital':'Digital sunset',
  'Nebulosa 2004':'Nebula 2004',
  'Bosque nocturno':'Forest at night',
  'Instala gratis las herramientas de investigación desde el':'Install free investigation tools from the',
  'Instala':'Install',
  'para leer el primer encargo.':'to read your first case.',
  'Los programas instalados aparecerán en tu escritorio.':'Installed programs appear on your desktop.',
  'Abrir el registro de RED-NOVA':'Open the RED-NOVA directory',
  'Adjunta solo las fuentes que justifiquen tu respuesta. Archivos adjuntos:':'Attach only the records that support your findings. Attached files:',
  'Referencia o nombre del responsable':'Reference or authorized person',
  'La referencia coincide, pero falta al menos un documento que la justifique. Adjunta las fuentes desde el archivo.':'The reference matches, but at least one supporting record is missing. Attach the sources from the archive.',
  'Leer hoja de custodia':'Read the custody sheet',
  'Reinvestigar expediente':'Reinvestigate case',
  'Revisión del expediente completada.':'Case review complete.',
  'Lee tu primer encargo en':'Read your first case in',
  'Investiga en':'Investigate in',
  'Entrega la evidencia en':'Submit your evidence in',
  'Leer el correo':'Read the mail',
  'Investigaciones':'Investigations',
  'NovaOps — Investigaciones':'NovaOps — Investigations',
  'Expedientes abiertos':'Open cases',
  'Leer correo del cliente':'Read client mail',
  'Consultar parte de cabina':'Read the studio log',
  'Abrir catálogo de moldes':'Open the template catalog',
  'Identifica la emisión de NullPointer':'Identify NullPointer’s broadcast',
  'Lee el parte de cabina, elige una toma y ajusta el dial hasta reconocer el indicativo. Entrega la frase que lo sigue.':'Read the studio log, choose a recording and adjust the dial until you recognize the call sign. Submit the phrase after it.',
  'Identifica el molde compartido':'Identify the shared template',
  'Cruza la ficha descargada con el catálogo de moldes. Entrega el identificador de la única fila que coincide en serie, revisión y lote.':'Compare the downloaded report with the template catalog. Submit the ID of the only row that matches series, revision and batch.',
  'Guarda la ficha y descarga wordlist.txt para adjuntar ambas fuentes al informe.':'Save the report and download wordlist.txt to include both sources in your findings.',
  'Accede al respaldo':'Access the backup',
  'Lee el banner de NovaFTP. La clave une PROJECT en minúsculas y YEAR con dos cifras, sin espacios. Después de entrar, usa LS para listar los archivos y GET para descargar el informe.':'Read the NovaFTP banner. Join lowercase PROJECT and two-digit YEAR with no spaces. After logging in, use LS to list the files and GET to download the report.',
  'Abre role.txt en Mis Archivos. Copia el texto que aparece después de FLAG= y entrégalo en NovaOps.':'Open role.txt in My Files. Copy the text after FLAG= and submit it in NovaOps.',
  'Lee role.txt':'Read role.txt',
  'Abrir NovaOps':'Open NovaOps',
  'Explorar el escritorio':'Explore the desktop',
  'Ver actualización':'View update',
  'Ver siguiente caso':'View next case',
  'Abrir':'Open',
  'NovaNet conserva páginas que nadie recuerda haber publicado. Tu primer cliente espera una respuesta.':'NovaNet holds pages nobody remembers publishing. Your first client is waiting for an answer.',
  '① Acepta tu primer caso en':'① Accept your first case in',
  '② Investiga la web en':'② Investigate the website in',
  '③ Regresa con la evidencia y sigue el rastro':'③ Return with evidence and follow the trail',
  'Los adjuntos se guardan en Mis Archivos. NovaLab y la terminal te ayudarán a investigarlos. El Manual queda en el escritorio.':'Attachments are saved in My Files. NovaLab and the terminal help you investigate them. The Manual is on your desktop.',
  'DIRECCIÓN A INVESTIGAR':'TARGET ADDRESS',
  'Abrir terminal':'Open terminal',
  'En NovaNet Explorer, haz clic derecho sobre la página y elige Inspeccionar elemento. Busca un comentario HTML. También puedes usar Ver → Código fuente.':'In NovaNet Explorer, right-click the page and choose Inspect element. Look for an HTML comment. You can also use View → Page source.',
  'La web se abrirá en NovaNet Explorer. Investiga lo que publica y vuelve con la evidencia.':'The website opens in NovaNet Explorer. Investigate it and return with evidence.',
  'Evidencia encontrada':'Recovered evidence',
  'SERVIDOR DE RESPALDO':'BACKUP SERVER',
  'ADJUNTO DEL CLIENTE':'CLIENT ATTACHMENT',
  'Guardar evidencia en Mis Archivos':'Save evidence to My Files',
  'El acceso se realiza con el cliente FTP de la terminal. Consulta HELP y el banner del servidor.':'Access the backup with the terminal FTP client. Read HELP and the server banner.',
  'Conserva el adjunto, ábrelo desde Mis Archivos y utiliza NovaLab para analizarlo. Entrega aquí lo que descubras.':'Save the attachment, open it from My Files, and analyze it in NovaLab. Submit your findings here.',
  'Respuesta de la investigación':'Investigation findings',
  'Investiga la portada':'Investigate the homepage',
  'La web parece vacía de pistas. Averigua qué dejó escrito su autor sin publicarlo a simple vista.':'The website appears to contain no clues. Find what its author wrote out of plain sight.',
  'Tu equipo. Tu mundo. Tu historia.':'Your computer. Your world. Your story.',
  'Todo empieza en tu escritorio.':'It all starts on your desktop.',
  'Bienvenido a casa.':'Welcome home.',
  'Haz historia en cada rincón de NovaVista.':'Make history across every corner of NovaVista.',
  'Inicio':'Start','Cerrar sesión':'Log off','Reiniciar equipo':'Restart computer','Apagar equipo...':'Turn off computer...',
  'Panel de control':'Control Panel','Mapa de Red':'Network Map','Mapa de red':'Network Map','Mis Archivos':'My Files',
  'Bloc de notas':'Notepad','Calculadora':'Calculator','Administrador de tareas':'Task Manager','Rankings NovaVista':'NovaVista Rankings',
  'Manual de NovaVista':'NovaVista Manual','Símbolo del sistema':'Command Prompt','Primer Banco Nova':'Nova First Bank',
  'Apariencia':'Appearance','Sonido':'Sound','Cuenta':'Account','Sistema':'System','Fondo de pantalla':'Desktop background',
  'Tema de colores':'Color theme','Avatar de usuario':'User avatar','Efectos de sonido':'Sound effects','Sonido del sistema':'System sound',
  'Probar sonido':'Test sound','Notificaciones':'Notifications','Identidad de usuario':'User identity','Nombre de usuario':'User name',
  'Cambiar nombre':'Change name','Cuenta en línea':'Online account','Estadísticas de la partida':'Game statistics','Guardado':'Save game',
  'Exportar':'Export','Importar':'Import','Exportar código de guardado':'Export save code','Importar código de guardado':'Import save code',
  'Formatear sistema':'Format system','Formatear C: (prestige)':'Format C: (prestige)','Acerca de NovaVista 2004':'About NovaVista 2004',
  'Español':'Spanish','Inglés':'English','Idioma':'Language','Idioma del sistema':'System language',
  'Nueva partida':'New game','Partida':'Game','Historial':'History','Tu turno.':'Your turn.','Turno de la CPU...':'CPU turn...',
  'Controles':'Controls','Premio y pista':'Prize and table','Jugar otra vez':'Play again','PARTIDA FINALIZADA':'GAME OVER',
  'Mapa':'Map','Equipo':'Equipment','Registro':'Log','Conectar a la red':'Connect to network','Escanear':'Scan','Crack':'Crack',
  'Exploit':'Exploit','Bruteforce':'Brute force','Descifrar':'Decrypt','¡Upload!':'Upload!','SIGILO':'STEALTH',
  'Desconectar y cobrar':'Disconnect and collect','Consola avanzada':'Advanced console','Sin asalto activo':'No active raid',
  'Mapa de red inactivo':'Network map inactive','Centro de operaciones inactivo':'Operations center offline','alcanzable':'reachable','bloqueado':'locked','resuelto':'cleared','detalles sin escanear':'unscanned details','botín':'loot','mercado':'market','evento':'event',
  'ENTRADA':'ENTRY','NÚCLEO':'CORE','OPERACIÓN EN CURSO':'OPERATION ACTIVE','Elige una ruta. El ICE te dirá qué prepara.':'Choose a route. ICE will announce its next move.','Enfoque':'Focus','HERRAMIENTAS':'TOOLS',
  'DISPONIBLE':'AVAILABLE','RUTA CERRADA':'ROUTE LOCKED','SUPERADO':'CLEARED','OBJETIVO ACTUAL':'CURRENT TARGET','EL ICE ANUNCIA':'ICE INTENT','TU DECISIÓN':'YOUR DECISION',
  'Fantasma':'Ghost','Suplantar':'Spoof','Sobrecarga':'Overload','Zero-day':'Zero-day','Barrido de identidad':'Identity sweep','Parche reactivo':'Reactive patch','Contraataque ICE':'ICE counterattack',
  'ALIJO DE DATOS':'DATA CACHE','MERCADO NEGRO':'BLACK MARKET','SEÑAL CLANDESTINA':'COVERT SIGNAL','Aislar alijo':'Isolate cache','Forzar alijo':'Force cache','Abrir mercado':'Open market','Usar relé':'Use relay','Aislar señal':'Isolate signal','Cobrar y salir':'Cash out',
  'ENFOQUE':'FOCUS','TU ISP':'YOUR ISP','enlace seguro':'secure link','Servidor':'Server','ÉLITE':'ELITE','Mercado negro':'Black market','Mejoras de operación':'Operation upgrades',
  'puedes entrar ahora':'available now','objetivo seleccionado':'selected target','ruta abierta':'open route','Todo el nodo es pulsable · también funciona con Tab + Enter':'The whole card is clickable · Tab + Enter also works',
  'Red vigilada':'Monitored network','Hora punta':'Rush hour','Red silenciosa':'Silent network','Red con agujeros':'Leaky network','Nodos cripticos':'Crypto nodes','Noche de aquelarre':'Coven night',
  'Termina sin usar BRUTEFORCE':'Finish without using BRUTE FORCE','Cobra con el rastro por debajo de 40':'Cash out below 40 trace','Consigue 4 o más nodos en un asalto':'Clear at least 4 nodes in one raid','Usa 2 herramientas distintas':'Use 2 different tools','Termina sin usar CRACK':'Finish without using CRACK','Nunca superes 60 de rastro':'Never exceed 60 trace',
  'Cada operación genera tres rutas distintas. Verás el riesgo y la recompensa antes de entrar; dentro, responde a las maniobras del ICE y decide cuándo retirarte.':'Each operation generates three different routes. You see risk and reward before entering; inside, answer ICE moves and decide when to cash out.',
  'NovaCoin está en boca de todos':'NovaCoin is all anyone talks about',
  'La tarjeta marcada contrarresta el ICE y da Enfoque. Puedes ignorarla para atacar más rápido o ahorrar energía.':'The highlighted card counters ICE and grants Focus. You may ignore it to attack faster or save energy.',
  'Aísla una parte con seguridad o fuerza el contenedor para ganar más con un 25 % de riesgo.':'Safely isolate part of the cache or force it for a larger reward with 25% risk.',
  'Convierte parte del botín no cobrado en energía, limpieza de rastro o herramientas para esta operación.':'Convert uncollected loot into energy, trace cleanup, or tools for this operation.',
  'Úsala para preparar un zero-day o aíslala para reducir el rastro. El resultado está indicado antes de elegir.':'Use it to prepare a zero-day or isolate it to reduce trace. The outcome is shown before you choose.',
  '↩ Cobrar y salir':'↩ Cash out','Gusano':'Worm','Túnel':'Tunnel','Descifrador':'Decryptor','Evento':'Event','Enfoque o sigilo':'Focus or stealth','alijo':'cache',
  'Cámara olvidada':'Forgotten camera','Cajón de datos':'Data drawer','Copia de seguridad':'Backup copy','Archivo perdido':'Lost archive','Vendedor del subsuelo':'Underground vendor','Mercado negro NovaNet':'NovaNet black market','Chiringuito de chips':'Chip shack','Señal desconocida':'Unknown signal','Foro del submundo':'Underground forum','Sala de chat cifrada':'Encrypted chat room','Núcleo de control':'Control core','La Madre':'The Mother',
  '¿Qué es una operación?':'What is an operation?','Decisiones clave':'Key decisions','Rutas, intenciones del ICE, protocolos, Enfoque, energía, rastro y botín.':'Routes, ICE intents, protocols, Focus, energy, trace, and loot.',
  'Eliges una de tres rutas visibles. Cada servidor anuncia la maniobra de su ICE: contrarréstala con Fantasma, Suplantar o Sobrecarga para romper integridad y generar Enfoque. A 100 de rastro puedes perder el botín no cobrado.':'Choose one of three visible routes. Each server announces its ICE move: counter it with Ghost, Spoof, or Overload to break Integrity and build Focus. At 100 trace you may lose all uncollected loot.',
  'Fantasma es lento y limpia rastro; Suplantar equilibra potencia y coste; Sobrecarga golpea fuerte y hace ruido. Con 2 de Enfoque, un zero-day causa 4 de brecha e ignora al ICE. Puedes cobrar y salir en cualquier momento.':'Ghost is slow and cleans trace; Spoof balances power and cost; Overload hits hard and makes noise. With 2 Focus, a zero-day deals 4 breach and ignores ICE. You can cash out at any time.',
  'Escribe una publicación':'Write a post','Publicar ahora':'Post now','Tus cifras':'Your stats','Mejoras de MyNova':'MyNova upgrades',
  'Últimas publicaciones de tus contactos':'Latest posts from your contacts','TENDENCIA AHORA':'TRENDING NOW','Espera':'Wait',
  'Más poder':'Most power','Mayor hacker (ELO)':'Top hacker (ELO)','Ranking de PODER':'POWER RANKING','Ranking de ELO HACKER':'HACKER ELO RANKING',
  'Tu puesto:':'Your rank:','de':'of','Nivel':'Level','TÚ':'YOU','Estás en la cima. Defiende tu puesto.':'You are at the top. Defend your rank.',
  'Banco':'Bank','Saldo':'Balance','Depositar':'Deposit','Retirar':'Withdraw','Préstamo':'Loan','Mejoras':'Upgrades',
  'Comprar':'Buy','Vender':'Sell','Cobrar':'Collect','Dinero':'Money','Datos':'Data','Seguidores':'Followers','Publicaciones':'Posts',
  'Cerrar':'Close','Aceptar':'OK','Cancelar':'Cancel','Sí':'Yes','No':'No','Ayuda':'Help','Buscar':'Search','Actualizar':'Refresh',
  'Atrás':'Back','Adelante':'Forward','Inicio de sesión':'Log on','Crear cuenta nueva...':'Create new account...',
  'Crear cuenta y entrar':'Create account and log on','Contraseña':'Password','Entrar':'Log on','Usuario':'User',
  'Bienvenido a NovaVista 2004':'Welcome to NovaVista 2004','CUENTA ACTIVADA':'ACCOUNT ACTIVATED','Entrar en NovaNet':'Enter NovaNet',
  'Publicar con':'Post with','Crecimiento orgánico:':'Organic growth:','Ingresos por publicidad:':'Ad revenue:','Mejor viralidad:':'Best viral reach:',
  'Victorias:':'Wins:','Ganadas cobradas:':'Winnings collected:','Récord:':'High score:','puntos':'points','BOLAS:':'BALLS:','PUNTOS:':'SCORE:',
  'MANTÉN ESPACIO PARA LANZAR':'HOLD SPACE TO LAUNCH','¡SUELTA ESPACIO!':'RELEASE SPACE!','POTENCIA':'POWER',
  'Tú:':'You:','CPU:':'CPU:','sólidas':'solids','listadas':'stripes','Mete la 8 al final':'Pocket the 8-ball last',
  'Correo':'Mail','Asunto':'Subject','Recompensa':'Reward','Reclamar':'Claim','Completada':'Completed','Pendiente':'Pending',
  'ACTIVADO':'ON','DESACTIVADO':'OFF','ACTIVADAS':'ON','DESACTIVADAS':'OFF',
  'Ir':'Go','Listo':'Done','Papelera':'Recycle Bin','Bandeja de entrada':'Inbox','Misiones':'Missions','Notificaciones del sistema':'System notifications',
  'Almacenamiento de datos':'Data storage','Acuerdos y hardware':'Deals and hardware','Herramientas de intrusión':'Intrusion tools','Documentos':'Documents',
  'Depositar todo':'Deposit all','Retirar todo':'Withdraw all','Comprar:':'Buy:','Vender:':'Sell:','Pedir':'Borrow','Pagar toda la deuda':'Repay all debt',
  'Estado de protección':'Protection status','Mejoras de seguridad':'Security upgrades','Escaneo manual':'Manual scan','Analizar sistema':'Scan system','Registro de eventos':'Event log',
  'Rendimiento':'Performance','Aplicaciones abiertas':'Running applications','Finalizar':'End task','Nueva cuenta':'New account','Crear cuenta':'Create account',
  'Comprobando servidor…':'Checking server…','Cargando…':'Loading…','Guardar':'Save','Nuevo documento':'New document',
  'Sin estado':'No status','Top 8':'Top 8','Perfil':'Profile','Amigos reales':'Real friends','Buscar jugadores':'Find players','Solicitudes entrantes':'Incoming requests',
  'Mis amigos':'My friends','En línea':'Online','Desconectado':'Offline','Amigo ✓':'Friend ✓','Enviada…':'Sent…','Añadir':'Add','Enviar':'Send',
  'Personaliza tu MyNova Space':'Customize your MyNova Space','Color del perfil:':'Profile color:','Guardar mi perfil':'Save my profile','Volver a mis amigos':'Back to friends',
  'Implantes (NovaCoins — persistencia meta)':'Implants (NovaCoins — permanent progression)','Hardware del rig (dólares)':'Rig hardware (dollars)',
  'Estadísticas del equipo':'Equipment stats','Legado (prestige)':'Legacy (prestige)','Historial del operador':'Operator history','Formatear C: (abrir panel)':'Format C: (open panel)',
  'reclamada':'claimed','Cobrar premio:':'Collect prize:','Lanzar (ESPACIO)':'Launch (SPACE)',
  '+ Nuevo documento':'+ New document','Sin título':'Untitled','Cambiar idioma':'Change language','Cambiar a inglés':'Switch to English',
  'NovaOps — CTF y Red':'NovaOps — CTF & Network','Trabajos CTF':'CTF Jobs','Red táctica':'Tactical Network',
  'Banco de trabajos':'Job Board','Contratos':'Contracts','Expediente RED-NOVA':'RED-NOVA Case File','Laboratorio':'Laboratory',
  'CAMPAÑA PRINCIPAL':'MAIN CAMPAIGN','ENCARGOS SECUNDARIOS':'SIDE JOBS','ENDGAME AMPLIABLE':'EXPANDABLE ENDGAME',
  'HISTORIA PRINCIPAL':'MAIN STORY','TRABAJO SECUNDARIO':'SIDE JOB','Contexto':'Background','Aceptar contrato':'Accept contract',
  'La página que no existe':'The page that does not exist','El respaldo del Arquitecto':'The Architect backup','La emisión de las 03:17':'The 03:17 broadcast',
  'La huella duplicada':'The duplicate fingerprint','Memoria bajo el cristal':'Memory beneath the glass','Voces en el puerto 4444':'Voices on port 4444','El último usuario':'The last user',
  'El libro de visitas':'The guestbook','Vacaciones en el FTP':'Vacation on the FTP','La frecuencia fantasma':'The ghost frequency','La contraseña del quiosco':'The kiosk password','Paquete fantasma':'Ghost packet','Contrato de endgame: eco diario':'Endgame contract: daily echo',
  'Completa antes «La página que no existe».':'Complete “The page that does not exist” first.','Completa antes «El respaldo del Arquitecto».':'Complete “The Architect backup” first.',
  'Completa antes «La emisión de las 03:17».':'Complete “The 03:17 broadcast” first.','Completa antes «La huella duplicada».':'Complete “The duplicate fingerprint” first.','Completa antes «Memoria bajo el cristal».':'Complete “Memory beneath the glass” first.','Completa antes «Voces en el puerto 4444».':'Complete “Voices on port 4444” first.','Completa antes «El último usuario».':'Complete “The last user” first.',
  'Requiere la época NovaVista Aero.':'Requires the NovaVista Aero era.','Requiere la época NovaVista Metro.':'Requires the NovaVista Metro era.','Requiere la época NovaVista Nova.':'Requires the NovaVista Nova era.',
  'Una copia de la web corporativa de NovaCorp contiene un comentario que ningún navegador muestra.':'A copy of NovaCorp’s corporate site contains a comment no browser displays.',
  'Primer rastro del Proyecto Incremental. El autor firma como A.R., pero evita escribir su nombre.':'First trace of Project Incremental. The author signs as A.R. but avoids writing their name.',
  'Cliente:':'Client:','Dificultad':'Difficulty','RECOMPENSA':'REWARD','COMPLETADO':'COMPLETED','EN CURSO':'IN PROGRESS',
  'Campaña CTF':'CTF Campaign','Reputación':'Reputation','Fama':'Fame','Disponible':'Available','Elige un contrato':'Choose a contract'
};
var R = [
  [/NovaCoin está en boca de todos/g,'NovaCoin is all anyone talks about'],[/CAMPAÑA/g,'CAMPAIGN'],[/REPUTACIÓN/g,'REPUTATION'],[/ENCARGO SECUNDARIO/g,'SIDE JOB'],[/ETAPA/g,'STAGE'],
  [/Tu turno/g,'Your turn'],[/Turno de la CPU/g,'CPU turn'],[/Rompe el triángulo/g,'Break the rack'],
  [/Arrastra con el ratón para apuntar/g,'Drag the mouse to aim'],[/la distancia controla la fuerza/g,'distance controls power'],
  [/Mete tus bolas y la 8 al final/g,'Pocket your group, then the 8-ball'],[/La CPU tira listadas/g,'The CPU plays stripes'],
  [/Te faltan/g,'You need'],[/para adelantar a/g,'to overtake'],[/termina en/g,'ends in'],[/alcance/g,'reach'],
  [/seguidores/g,'followers'],[/Publicaciones/g,'Posts'],[/Ingresos por publicidad/g,'Ad revenue'],[/Crecimiento orgánico/g,'Organic growth'],[/Nivel (?=\d)/g,'Level '],
  [/Nueva partida/g,'New game'],[/Sonido activado/g,'Sound enabled'],[/Sonido desactivado/g,'Sound disabled'],[/nivel/g,'level'],[/MÁX/g,'MAX'],[/Mejoras/g,'Upgrades'],
  [/Sincronizar ahora/g,'Sync now'],[/Cerrar sesión en línea/g,'Log off online'],[/Tiempo jugado/g,'Time played'],
  [/Asaltos completados/g,'Raids completed'],[/Nodos drenados/g,'Nodes drained'],[/Puntos de legado/g,'Legacy points'],
  [/Energía/g,'Energy'],[/Rastro/g,'Trace'],[/Botín/g,'Loot'],[/Objetivo/g,'Objective'],[/Publicar ahora/g,'Post now'],
  [/hace (\d+) min/g,'$1 min ago'],[/ahora mismo/g,'right now'],[/Última conexión/g,'Last online'],
  [/Hola, /g,'Hello, '],[/Tu primera oportunidad ya está activa/g,'Your first opportunity is already live'],
  [/Hazte visible en/g,'Get noticed on'],[/Entra al/g,'Enter the'],[/Supera al siguiente rival del/g,'Overtake your next rival in the'],
  [/Cada 50 puntos = 1 \$/g,'Every 50 points = $1'],[/Ganar = \+25 \$/g,'Win = +$25'],
  [/Sin dinero/g,'Not enough money'],[/Fondos insuficientes/g,'Insufficient funds'],[/No tienes suficiente dinero/g,'You do not have enough money'],
  [/Victorias/g,'Wins'],[/Ganadas cobradas/g,'Winnings collected'],[/Tiras/g,'You shoot'],[/otra vez tú/g,'you shoot again'],[/usados de/g,'used of'],
  [/Temas generados en tiempo real por tu tarjeta de sonido/g,'Tracks generated in real time by your sound card'],
  [/estilo FM\/chiptune/g,'FM/chiptune style'],[/Clásico/g,'Classic'],[/Neón/g,'Neon'],[/Hielo binario/g,'Binary Ice'],[/Descarga final/g,'Final Download'],[/Subsuelo/g,'Underground'],[/Chips al amanecer/g,'Chips at Dawn'],
  [/Efectivo disponible/g,'Cash available'],[/Depositar todo/g,'Deposit all'],[/Retirar todo/g,'Withdraw all'],[/El interés se calcula sobre el saldo en la cuenta/g,'Interest is calculated from your account balance'],[/Deja dinero aquí para que trabaje por ti/g,'Leave money here and let it work for you'],
  [/Compra barato, vende caro/g,'Buy low, sell high'],[/El precio fluctúa con el tiempo/g,'The price changes over time'],[/Pagar toda la deuda/g,'Repay all debt'],[/Pedir /g,'Borrow '],
  [/Aún no hay/g,'There are no'],[/Todavía no tienes/g,'You do not have'],[/No hay ventanas abiertas/g,'No open windows'],[/Memoria/g,'Memory'],
  [/Da XP y puede revelar amenazas latentes/g,'Grants XP and may reveal hidden threats'],[/Restaurar copia de seguridad válida/g,'Restore valid backup'],[/empezar de cero/g,'start over'],
  [/Sin herramientas/g,'No tools'],[/Consíguelas en Descargas \(navegador\) o como botín en los asaltos de red/g,'Get them from Downloads (browser) or as loot from network raids'],
  [/Aún no hay notificaciones/g,'No notifications yet'],[/Los resultados de tus asaltos aparecerán aquí/g,'Your raid results will appear here'],[/Recompensa/g,'Reward'],
  [/Para comenzar, haga clic en su nombre de usuario/g,'To begin, click your user name'],[/Elige un nombre y un avatar/g,'Choose a name and avatar'],[/Tu progreso se guarda aparte para cada cuenta/g,'Progress is saved separately for each account'],
  [/está escribiendo/g,'is typing'],[/amigos/g,'friends'],[/quiere ser tu amigo/g,'wants to be your friend'],[/Selecciona un contacto de la lista para chatear/g,'Select a contact from the list to chat'],
  [/Conecta con tus amigos/g,'Connect with your friends'],[/Cargando perfil de/g,'Loading profile for'],[/No se pudo cargar el perfil/g,'Could not load profile'],[/Nada por aquí/g,'Nothing here'],[/Buscando/g,'Searching'],[/Nadie con ese nombre/g,'No user with that name'],
  [/Cartera/g,'Wallet'],[/acumuladas en total/g,'earned all-time'],[/Puntos de legado/g,'Legacy points'],[/Ingresos globales/g,'Global income'],[/Formateos/g,'Formats'],
  [/Clic: abrir/g,'Click: open'],[/Clic derecho: bandera/g,'Right click: flag'],[/Doble clic sobre un número: revelar alrededor/g,'Double-click a number: reveal nearby cells'],[/si las banderas coinciden/g,'when flags match'],
  [/Selecciona o crea un documento para empezar a escribir/g,'Select or create a document to start writing'],[/Sin documentos/g,'No documents'],[/Crea uno nuevo/g,'Create a new one'],
  [/ESPACIO \(mantener\): cargar el lanzador lateral y soltar/g,'SPACE (hold): charge the side launcher, then release'],[/Cada 50 puntos = 1 \$ al terminar/g,'Every 50 points = $1 when the game ends'],[/túnel/g,'tunnel'],[/diana/g,'target'],
  [/Haz clic en un nodo alcanzable para atacarlo/g,'Click a reachable node to attack it'],[/Drena nodos conectados para abrir el camino/g,'Drain connected nodes to open the path']
  ,[/Haz historia en cada rincÃ³n de NovaVista\./g,'Make history across every corner of NovaVista.'],[/desbloqueados/g,'unlocked'],[/Progreso total/g,'Overall progress'],[/reclamados/g,'claimed'],[/Logro oculto/g,'Hidden achievement'],[/En la vitrina/g,'In the trophy case'],[/Bloqueado/g,'Locked']
  ,[/Vendes datos a/g,'You sell data for'],[/Vender todos los datos/g,'Sell all data'],[/Vendidos/g,'Sold'],[/ de datos/g,' of data'],[/Acuerdo de datos/g,'Data deal'],[/Disco duro mayor/g,'Larger hard drive'],
  [/Bienvenido a NovaVista 2004\. Tu PC es tu imperio\. Gana dinero, fama y datos\./g,'Welcome to NovaVista 2004. Your PC is your empire. Earn money, fame and data.'],
  [/El Mapa de Red es tu puerta al subsuelo\. Conecta, escanea, drena\. Y no te dejes rastrear\./g,'The Network Map is your gateway underground. Connect, scan and drain. Do not get traced.'],
  [/No vendas todos los datos: los asaltos profundos pagan mejor con payload\./g,'Do not sell all your data: deep raids pay better with a payload.'],[/consejo\.txt/g,'tip.txt'],[/mapa_de_red\.txt/g,'network_map.txt'],[/leeme\.txt/g,'readme.txt'],
  [/Cuenta saneada/g,'Healthy account'],[/Ten ([\d.]+) \$ en el banco/g,'Hold $1 $ in the bank'],[/Vende 1 GB de datos en total/g,'Sell 1 GB of data in total'],[/Gana una partida de NovaPool contra la CPU/g,'Win a NovaPool game against the CPU'],
  [/Mejora de intereses/g,'Interest upgrade'],[/Certificado de depósito/g,'Deposit certificate'],[/Cuenta offshore/g,'Offshore account'],[/Cada level añade/g,'Each level adds'],[/Cada level multiplica/g,'Each level multiplies'],
  [/Cámara digital de 3 MP/g,'3 MP digital camera'],[/Agencia de anuncios/g,'Ad agency'],[/Chapa verificada/g,'Verified badge'],[/Bot zombie/g,'Zombie bot'],[/Granja de minería/g,'Mining farm'],
  [/Memoria RAM extra/g,'Extra RAM'],[/Disipador térmico/g,'CPU cooler'],[/Motor de antivirus/g,'Antivirus engine'],[/Cortafuegos/g,'Firewall'],[/Añade un bot a tu botnet/g,'Adds one bot to your botnet'],
  [/de interés/g,'interest'],[/de seguidores por publicación/g,'followers per post'],[/de ingresos por seguidor/g,'income per follower'],[/de crecimiento/g,'growth'],[/de producción por bot/g,'production per bot'],[/al precio de venta/g,'sale price'],[/de almacenamiento de datos/g,'data storage'],[/de energía máxima/g,'maximum energy'],[/La energía se regenera/g,'Energy regenerates'],[/Mejora la detección de amenazas/g,'Improves threat detection'],[/Bloquea más tráfico malicioso/g,'Blocks more malicious traffic'],
  [/Consejo: si una ventana se "cuelga", finalízala desde aquí\. El sistema no se romperá\./g,'Tip: if a window freezes, end it here. The system will remain safe.']
  ,[/Escriba HELP para ver los comandos disponibles\./g,'Type HELP to list available commands.'],[/¡He conectado con gente de todo el mundo!/g,'I have connected with people all over the world!'],[/Mejor viralidad/g,'Best viral reach'],
  [/🔥 TENDENCIA AHORA/g,'🔥 TRENDING NOW'],[/Las tendencias duran poco\. Publica en el momento adecuado para ampliar tu reach\./g,'Trends are short-lived. Post at the right time to expand your reach.'],
  [/¡He llegado al level 99 en el minijuego del navegador!/g,'I reached level 99 in the browser minigame!'],[/Nuevo wallpaper de atardecer digital, ¿qué opináis\?/g,'New digital sunset wallpaper—what do you think?'],[/Compré NovaCoins a 9 \$, ¡van a volar!/g,'I bought NovaCoins at $9—they are going to soar!'],
  [/\[¡¡ANUNCIO!!\]/g,'[ADVERTISEMENT!]'],[/¡NovaAntivirus 2005 YA DISPONIBLE! Protégete por solo 29,99 \$/g,'NovaAntivirus 2005 AVAILABLE NOW! Protect yourself for only $29.99'],[/Descarga 10\.000 canciones MP3 en 1 minuto — ¡sin virus! \(prometido\)/g,'Download 10,000 MP3 songs in one minute—virus free! (promised)'],
  [/Conecta para generar un asalto procedural\. Elige tu ruta entre 3 ramas, esquiva el rastreo y alcanza el MasterServer\./g,'Connect to generate a procedural raid. Choose among three branches, evade tracing and reach the MasterServer.'],
  [/¡Skins de la era dorada de los reproductores!/g,'Skins from the golden age of media players!'],
  [/Si no usas Fantasma, añade 10 de rastro\./g,'If you do not use Ghost, gain 10 trace.'],[/Si no usas Suplantar, restaura 1 de integridad\./g,'If you do not use Spoof, restore 1 Integrity.'],[/Si no usas Sobrecarga, añade 7 de rastro y quema botín\./g,'If you do not use Overload, gain 7 trace and burn loot.'],
  [/Red vigilada/g,'Monitored network'],[/Hora punta/g,'Rush hour'],[/Red silenciosa/g,'Silent network'],[/Red con agujeros/g,'Leaky network'],[/Nodos cripticos/g,'Crypto nodes'],[/Noche de aquelarre/g,'Coven night'],
  [/Termina sin usar BRUTEFORCE/g,'Finish without using BRUTE FORCE'],[/Cobra con el rastro por debajo de 40/g,'Cash out below 40 trace'],[/Consigue 4 o más nodos en un asalto/g,'Clear at least 4 nodes in one raid'],[/Usa 2 herramientas distintas/g,'Use 2 different tools'],[/Termina sin usar CRACK/g,'Finish without using CRACK'],[/Nunca superes 60 de rastro/g,'Never exceed 60 trace'],
  [/Mercado negro/g,'Black market'],[/Mejoras de operación/g,'Operation upgrades'],[/Servidor/g,'Server'],[/Evento/g,'Event'],[/Garantizado/g,'Guaranteed'],[/Sin recompensa adicional/g,'No additional reward'],[/Sin coste de entrada/g,'No entry cost'],
  [/SALTO (\d+)/g,'HOP $1'],[/Integridad/g,'Integrity'],[/energía/g,'energy'],[/brecha/g,'breach'],[/rastro/g,'trace'],[/Enfoque/g,'Focus'],[/sigilo/g,'stealth'],[/alijo/g,'cache'],[/Gusano/g,'Worm'],[/Túnel/g,'Tunnel'],[/Descifrador/g,'Decryptor'],[/Cobrar y salir/g,'Cash out'],[/ignora el ICE/g,'ignore ICE'],
  [/Lento, pero limpia tu huella\./g,'Slow, but cleans your footprint.'],[/Equilibrado y eficiente\./g,'Balanced and efficient.'],[/Rápido, caro y ruidoso\./g,'Fast, expensive, and loud.'],[/Consume 2 de Focus e ignora el ICE\./g,'Spend 2 Focus and ignore ICE.']
];
var originals = new WeakMap();
var attrOriginals = new WeakMap();
var busy = false;

function t(value) {
  if (lang !== 'en' || value === null || value === undefined) return String(value == null ? '' : value);
  var s = String(value);
  var trimmed = s.trim();
  if (D[trimmed]) return s.replace(trimmed, D[trimmed]);
  R.forEach(function (r) { s = s.replace(r[0], r[1]); });
  return s;
}
function translateText(node) {
  if (!node || !node.nodeValue || !node.nodeValue.trim()) return;
  var p = node.parentElement;
  if (p && p.closest('script,style,textarea,[data-original-text]')) return;
  var entry = originals.get(node);
  if (!entry || entry.translated !== node.nodeValue) {
    entry = { original: node.nodeValue, translated: t(node.nodeValue) };
    if (entry.original === entry.translated) return;
    originals.set(node, entry);
  }
  var out = entry.translated;
  if (node.nodeValue !== out) node.nodeValue = out;
}
function translateRoot(root) {
  if (lang !== 'en' || !root) return;
  busy = true;
  if (root.nodeType === 3) translateText(root);
  if (root.nodeType === 1 || root.nodeType === 9) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var n; while ((n = walker.nextNode())) translateText(n);
    var els = root.querySelectorAll ? root.querySelectorAll('[title],[placeholder]') : [];
    for (var i = 0; i < els.length; i++) {
      ['title','placeholder'].forEach(function (a) {
        if (!els[i].hasAttribute(a)) return;
        var key = els[i];
        var saved = attrOriginals.get(key) || {};
        if (!(a in saved)) saved[a] = els[i].getAttribute(a);
        attrOriginals.set(key, saved);
        els[i].setAttribute(a, t(saved[a]));
      });
    }
  }
  busy = false;
}
function restore() {
  busy = true;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var node;
  while ((node = walker.nextNode())) {
    var entry = originals.get(node);
    if (entry && node.nodeValue === entry.translated) node.nodeValue = entry.original;
  }
  document.querySelectorAll('[title],[placeholder]').forEach(function (el) {
    var saved = attrOriginals.get(el);
    if (saved) Object.keys(saved).forEach(function (attr) { el.setAttribute(attr, saved[attr]); });
  });
  originals = new WeakMap();
  attrOriginals = new WeakMap();
  busy = false;
}
function rerender() {
  try {
    if (NS.WM && NS.WM.openList) NS.WM.openList().forEach(function (o) { NS.WM.rerender(o.id); });
    if (NS.Taskbar) { NS.Taskbar.buildStartMenu(); NS.Taskbar.refresh(); NS.Taskbar.refreshTray(); NS.Taskbar.updateLanguage(); }
    if (NS.Desktop) NS.Desktop.refresh();
    if (NS.Tutorial) NS.Tutorial.refresh();
  } catch (e) {}
}
function set(next, persist) {
  next = next === 'en' ? 'en' : 'es';
  if (next === lang && document.documentElement.lang === next) { translateRoot(document); return; }
  lang = next; document.documentElement.lang = next;
  if (persist !== false) try { localStorage.setItem('novavista.language', next); } catch (e) {}
  if (next === 'es') restore();
  rerender();
  if (next === 'en') translateRoot(document);
}
function init() {
  document.documentElement.lang = lang;
  new MutationObserver(function (muts) {
    if (busy || lang !== 'en') return;
    muts.forEach(function (m) {
      if (m.type === 'characterData') translateText(m.target);
      else Array.prototype.forEach.call(m.addedNodes, translateRoot);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  if (lang === 'en') translateRoot(document);
}
NS.I18n = { init: init, set: set, get: function () { return lang; }, t: t, translate: translateRoot };

export const I18n = NS.I18n;
