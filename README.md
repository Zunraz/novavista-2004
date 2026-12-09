# NovaVista 2004 — Sistema Operativo Incremental Roguelite

[Jugar en el navegador](https://zunraz.github.io/novavista-2004/) · [Actualizaciones y suscripción](https://github.com/Zunraz/novavista-2004/releases) · [Historial de versiones](CHANGELOG.md)

Un **sistema operativo completo de los años 2000** totalmente funcional que esconde una aventura incremental de **contratos CTF**. Ventanas arrastrables, barra de tareas, navegador, banco, red social, correo, antivirus, terminal… y una campaña de hacking ficticio que atraviesa cuatro épocas, con encargos secundarios, herramientas mejorables, una Red táctica roguelite opcional y endgame ampliable.

100 % **autocontenido en modo local**: sin CDN ni dependencias de runtime. Funciona abriendo `index.html` (o `dist/index.html`, la versión de producción) en un navegador moderno, incluso sin conexión. Las cuentas en línea son opcionales y requieren el servidor incluido y Node 22.5 o superior.

---

## ▶ Cómo jugar

1. Abre **`index.html`** (desarrollo) o **`dist/index.html`** (producción, un solo archivo).
2. Espera el arranque estilo BIOS, ponle nombre a tu hacker y ¡a construir tu imperio digital!
3. Abre el **Centro de software** desde Inicio. Instala **NovaMail** gratis para leer tu primer encargo. Los enlaces de la campaña te ofrecen instalar las herramientas gratuitas que necesites. Los juegos y algunas aplicaciones opcionales se compran con efectivo del juego.

El idioma puede cambiarse en cualquier momento con el botón **ES/EN de la bandeja**, a la derecha de la barra de tareas, o desde **Panel de control → Sonido → Idioma**. Español e inglés se aplican al instante y la preferencia queda guardada en la cuenta.

En **Panel de control → Apariencia** puedes ver cada fondo antes de elegirlo. **Fondo de la época** cambia con el sistema. Si eliges un fondo manualmente, se conserva durante las actualizaciones. Los paisajes se incluyen en el HTML para jugar sin conexión. [Archivos y prompts de la colección](art/wallpapers/README.md)

La [dirección de arte](art/DIRECCION.md) documenta las cuatro identidades de escritorio, el sistema de iconos y cómo extenderlos a pantallas nuevas. La colección **Distrito del puerto** está en Apariencia.

### Flujo recomendado
- **Primera sesión**: abre el correo de N0VA_SYS desde la bienvenida o la guía. NovaMail recibe los encargos al desbloquearse y conserva los mensajes de los clientes al cerrarlos. La guía resalta los controles del primer caso y puedes ocultarla cuando quieras.
- **Sigue la campaña CTF**: abre **NovaOps**, acepta el siguiente caso y resuelve pruebas de inspección HTML, FTP, cifrado, hashes, capas y paquetes. El widget del escritorio siempre señala el objetivo concreto.
- **Elige tus encargos**: los siete contratos principales conectan Classic, Aero, Metro y Nova; los secundarios tienen lore propio y pagan dinero, XP, fama y reputación sin bloquear la historia.
- **Mejora tu equipo**: el Laboratorio acelera fuentes, wordlists, decodificación y hashes; las herramientas consumibles ayudan con tareas concretas sin sustituir el razonamiento.
- **Alterna actividades**: publica en **MyNova**, usa el banco, vende datos, juega a NovaClick o entra en la **Red táctica**, un roguelite breve de pocos nodos que ya no condiciona la campaña.
- **Progresión meta**: las **NovaCoins** se gastan en implantes permanentes y permiten acumular legado entre formateos.
- **Prestige**: en *Panel de control → Sistema* puedes **Formatear C:** para convertir tus NovaCoins históricas en **puntos de legado** (+3 % de ingresos permanentes cada uno). La curva es de largo plazo: 1 punto a 20 NC, 2 a 80 y 5 a 500.
- **Misiones**: revisa **NovaMail** para reclamar recompensas.
- **Historia, épocas y final**: cada CTF principal añade evidencia al expediente y nuevos mensajes en **NovaMessenger**. Classic, Aero, Metro y Nova cambian la identidad visual y las aplicaciones. Tras la decisión final se abre el **Archivo ∞**, preparado para contratos diarios y futuros CTF.
- **Actualizaciones**. MontaPC incorpora los componentes al llegar a su época. Cerrar el capítulo financia la próxima licencia, que también puedes pagar si reúnes los requisitos del panel. Para salir de Aero y Metro, monta primero en **Panel de control → Sistema** el componente que pide tu época actual. Las piezas instaladas modifican la energía, el disco o la velocidad de NovaNet.
- **Bruma FX**. Examina la tarjeta gráfica en 3D en MontaPC. Cuando la montes en el taller, abre **Panel de control → Apariencia** para previsualizar **Marea de fósforo** o activarlo tras dos minutos de inactividad. El modo automático usa WebGPU cuando está disponible y recurre a Canvas 2D en los demás equipos.
- **Circuito Nova**. Instala gratis la demo de carreras desde MontaPC o el Centro de software. Mantén ↑ o **Acelerar** y cambia de carril para adelantar. El equipo base muestra 4 FPS y un rival. Monta piezas para aumentar los FPS y la resolución, añadir decoración y rivales o cargar antes las zonas de la ciudad. Los controles usan el mismo ritmo de actualización con cualquier equipo.

Los [modelos editables de MontaPC](art/montapc) se incluyen en el repositorio. Para regenerar sus recursos integrados, ejecuta `blender -b -t 4 --python tools/blender/aero_gpu.py` para la Bruma FX y `blender -b -t 4 --python tools/blender/montapc.py` para las demás piezas. Después ejecuta `npm run build`.

### Plan para una edición comercial

| Etapa | Decisión de producto | Cómo validarla |
|---|---|---|
| Primera partida | Que un jugador nuevo llegue desde el escritorio hasta su primera resolución. La guía acompaña acciones reales y se puede ocultar. | Observar sesiones sin intervenir. Registrar con consentimiento dónde se detienen los jugadores, cuánto tardan y cuándo recurren a pistas. |
| Campaña | Mantener siete casos principales con una resolución distinta por capítulo y una actualización visible al cerrar cada época. La economía y los secundarios ofrecen rutas de juego propias. | Probar el recorrido completo en cuentas nuevas y guardados anteriores. Revisar abandonos entre casos y distinguir dificultad, falta de indicaciones y fricción de interfaz. |
| Demo y acceso | Publicar una demo con la primera época, audio configurable, teclado, pantallas estrechas y movimiento reducido. Usar material promocional que enseñe una investigación y el cambio de época. | Comprobar la demo en los navegadores y dispositivos objetivo, verificar la continuidad del guardado y observar si los jugadores quieren seguir tras Classic. |
| Lanzamiento y actualizaciones | Dar motivos para volver con casos nuevos que reutilicen las aplicaciones, webs ocultas y el Archivo ∞. Mantener el modo local disponible. | Medir retorno voluntario y casos completados en pruebas con consentimiento. Priorizar contenido nuevo según lo que los jugadores eligen abrir y terminar. |

### Apps del sistema
| App | Función |
|---|---|
| NovaNet Explorer | Buscador, noticias, foros, descargas de herramientas y el minijuego NovaClick |
| Primer Banco Nova | Intereses, mercado de NovaCoins (compra/venta con precio fluctuante) y préstamos |
| MyNova | Red social: publicaciones, seguidores e ingresos publicitarios |
| Mis Archivos | Almacén de datos (con límite de disco), venta de datos e inventario de herramientas |
| NovaOps | **Núcleo del juego**: campaña y contratos CTF secundarios, expediente RED-NOVA, herramientas, reputación y endgame |
| NovaLab | Mesa de análisis de adjuntos: César, MD5 real, Base64/ROT13, reconstrucción de tráfico y lectura de archivos recuperados |
| Red táctica | Roguelite secundario de pocos nodos: ICE con intenciones anunciadas, protocolos, botín e implantes |
| NovaShield | Antivirus/cortafuegos: bloquea amenazas y gestiona la cuarentena |
| NovaMail | Misiones (con badge de reclamables en el escritorio) y notificaciones |
| Símbolo del sistema | Consola con comandos de época (prueba `explorer`, `manual`, `hack`, `gato`…) |
| Manual de NovaVista | **Tutorial guiado**: primer CTF, herramientas, economía, épocas, historia, misiones y actividades opcionales |
| NovaMessenger | Mensajero estilo MSN y archivo narrativo: contactos, conversaciones y capítulos ligados a evidencias CTF |
| NovaPinball | Pinball 2D con física real: 50 puntos = 1 $ canjeable al acabar la partida |
| NovaPool 8-Ball | Billar contra la CPU: gana 25 $ por partida |
| Sala de Trofeos | 10 logros permanentes con insignias, rarezas, progreso y recompensas reclamables |
| Administrador de tareas | Abre con Ctrl+Mayús+Esc: cierra ventanas colgadas y muestra CPU/RAM simuladas |
| Panel de control | Temas, 6 fondos, 16 avatares, sonido, notificaciones, cuenta y gestión del guardado |

---

## Investigación entre aplicaciones

NovaOps entrega el encargo y recibe la evidencia. La primera web se abre mediante el enlace del contrato en **NovaNet Explorer**: el clic derecho sobre la página ofrece **Inspeccionar elemento** y **Ver código fuente**. También están disponibles el menú **Ver**, F12 y Ctrl+U. La bandera vive en un comentario de la web; no aparece en su contenido visible.

Los demás contratos entregan adjuntos persistentes en **Mis Archivos**. Ábrelos para analizarlos con **NovaLab**, elige los parámetros de las herramientas y vuelve a NovaOps con la respuesta. Los respaldos se investigan en la terminal mediante `ftp <host>`, `user <nombre>`, `pass <clave>`, `ls` y `get <archivo>`. `wordlist` permite usar un consumible o la mejora correspondiente. Son servidores ficticios locales: estos comandos no realizan conexiones externas.

La emisión de NullPointer se contrasta con un parte de cabina y se sintoniza en directo. En **La huella duplicada**, el archivo descargable `wordlist.txt` es un catálogo de moldes de Aero. Compara sus filas con la ficha que adjunta Rita.

Todos los encargos nuevos enlazan el análisis con una investigación de archivo. El registro de RED-NOVA identifica un nodo ficticio y el servicio que custodia sus documentos. Entra por el acceso de lectura, revisa las carpetas y adjunta los documentos que justifican tu conclusión antes de entregar la referencia. Puedes reinvestigar un expediente cerrado sin alterar su recompensa ni la decisión final de la campaña. Los encargos que ya estaban activos conservan su versión anterior.

Las cuatro épocas cambian los iconos de escritorio, ventanas, menús y barra de tareas, incluso si las aplicaciones ya están abiertas. El directorio de NovaSearch y los resultados de búsqueda permiten descubrir sitios satíricos originales que se desbloquean con cada época:

| Época | Dirección | Contenido |
|---|---|---|
| Classic · 2004 | `nova://club56` | Web personal, construcción eterna y libro de visitas que admite firmas |
| Aero · 2012 | `nova://brillame` | Perfiles perfectos, filtros y aprobación social |
| Metro · 2020 | `nova://suscribete` | Suscripciones a lo que ya era tuyo y galletas imaginarias rechazables |
| Nova · 2026 | `nova://oraculo` | Asistente ficticio con respuestas satíricas guionizadas |

Las interacciones se guardan en la cuenta local. Estas webs no cobran, no llaman a servicios externos ni usan marcas o recursos gráficos de terceros.
Cada web también ofrece un favor opcional. Al resolverlo, su fondo aparece en **Panel de control → Apariencia**.

El Archivo ∞ rota entre tres expedientes diarios en UTC. Un encargo aceptado conserva su prueba y recompensa al cambiar el día; los adjuntos de días distintos se guardan por separado.

## 🛡️ Seguridad (lo que hace el juego para evitar trampas)

Este es un juego de navegador: el código se ejecuta en tu máquina, por lo que **ningún juego 100 % cliente-side puede ser inexpugnable**. Dicho esto, NovaVista aplica varias capas de defensa:

1. **Guardado firmado**: cada partida se serializa y se firma con un hash de dos pasadas + una **sal aleatoria de instalación** persistente. Editar `localStorage` o importar un guardado modificado rompe la firma y el juego lo rechaza.
2. **Copia de seguridad firmada**: ante un guardado corrupto o manipulado, se intenta restaurar automáticamente la última copia válida.
3. **Cuarentena**: si se detecta manipulación (guardado alterado, valores corruptos, saltos de reloj, `Math.random` parcheado, contaminación de prototipos o edición en memoria del estado), el sistema entra en **cuarentena**: deja de guardar progreso y muestra una alerta en NovaShield. Solo se sale restaurando una copia válida o formateando.
4. **Estado en closure**: las monedas y el progreso viven en un cierre inaccesible; la UI solo recibe copias. Toda mutación pasa por funciones validadas (números finitos, no negativos, límites).
5. **Verificador en memoria**: un chequeo periódico valida invariantes del estado (dinero no negativo, energía ≤ máximo, disco ≤ máximo, niveles enteros…) y un **ledger anti-crecimiento** detecta aumentos de dinero absurdos entre comprobaciones (p. ej. `addCash(1e9)` por consola). Cualquier valor inválido → cuarentena. La API del estado está sellada (no se pueden reemplazar sus funciones).
6. **Tiempo acotado**: los deltas entre ticks están limitados y el cálculo offline (50 % de eficiencia) tiene un tope de 8 horas, para que adelantar el reloj no sirva de mucho.
7. **Entrada saneada**: la consola y los campos de texto se renderizan con `textContent` (sin inyección HTML); el navegador simulado solo muestra páginas internas y escapa cualquier entrada del usuario.

> Nota honesta: un usuario con conocimientos avanzados puede parchear funciones o leer el código fuente. La cuarentena y las firmas están pensadas para disuadir el *cheating* casual (editar el guardado, inyectar dinero por consola) y como parte del tema del juego (¡el propio antivirus te atrapa!). Si modificas el juego, el sistema te lo hará saber de la forma más auténtica posible.

---

## 🧪 Tests

```bash
node test/core.test.js       # lógica pura (economía, catálogo CTF, estado, física e integridad)
node test/dom.test.js        # integración con jsdom, incluido el primer CTF y la Red táctica
TARGET="$(pwd)/dist/index.html" node test/dom.test.js   # mismos tests contra el build
node test/layout.test.js     # auditoría visual con Chromium (idiomas, ventanas, CTF y Red táctica)
node test/layout.test.js dist# idem contra dist/index.html (capturas en test/shots/)
node test/investigation.test.js      # campaña completa entre apps, FTP, MD5, iconos, webs y persistencia
node test/investigation.test.js dist # mismo recorrido contra el build autocontenido
```

## 🏗️ Build de producción

```bash
node build/build.js   # genera dist/index.html (CSS+JS inline, comentarios fuera)
```

## 📁 Estructura

```
index.html            # shell del SO + sprite SVG de iconos
css/main.css          # chrome del sistema (tema Luna/XP, ventanas, barra de tareas)
css/apps.css          # estilos de las aplicaciones
js/core/              # utils, seguridad, guardado, catálogo, estado, ventanas, eventos
js/apps/              # boot, diálogos, escritorio, barra, panel, archivos, terminal,
                      # correo, banco, social, navegador, antivirus, CTF y Red táctica
js/main.js            # arranque y bucle del juego
build/build.js        # generador de dist/
test/                 # suites de tests
```

## ©

NovaVista 2004 es una obra de ficción. Cualquier parecido con sistemas operativos reales es puramente nostálgico. No se realiza ninguna conexión de red real: todo el «internet» del juego es simulado dentro de tu navegador.
