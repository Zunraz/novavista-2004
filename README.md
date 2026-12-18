# NovaVista 2004 — Sistema Operativo Incremental Roguelite

[Jugar en el navegador](https://zunraz.github.io/novavista-2004/) · [Descargar la versión sin conexión](https://github.com/Zunraz/novavista-2004/releases/latest) · [Historial de versiones](CHANGELOG.md)

Un **sistema operativo completo de los años 2000** totalmente funcional que esconde una aventura incremental de **contratos CTF**. Ventanas arrastrables, barra de tareas, navegador, banco, red social, correo, antivirus, terminal… y una campaña de hacking ficticio que atraviesa cuatro épocas, con encargos secundarios, herramientas mejorables, una Red táctica roguelite opcional y endgame ampliable.

Sin CDN ni dependencias de runtime. La versión web carga el arte a medida que lo necesitas; la versión sin conexión es un solo archivo HTML que funciona con doble clic y sin red. Las cuentas en línea son opcionales y requieren el servidor incluido.

---

## ▶ Cómo jugar

1. Entra en **[zunraz.github.io/novavista-2004](https://zunraz.github.io/novavista-2004/)** o descarga `NovaVista-2004-…-offline.html` desde la [última versión](https://github.com/Zunraz/novavista-2004/releases/latest) y ábrelo con doble clic.
2. Espera el arranque estilo BIOS, ponle nombre a tu hacker y ¡a construir tu imperio digital!
3. Abre el **Centro de software** desde Inicio. Instala **NovaMail** gratis para leer tu primer encargo. Los enlaces de la campaña te ofrecen instalar las herramientas gratuitas que necesites. Los juegos y algunas aplicaciones opcionales se compran con efectivo del juego.

El idioma puede cambiarse en cualquier momento con el botón **ES/EN de la bandeja**, a la derecha de la barra de tareas, o desde **Panel de control → Sonido → Idioma**. Español e inglés se aplican al instante y la preferencia queda guardada en la cuenta.

En **Panel de control → Apariencia** puedes ver cada fondo antes de elegirlo. **Fondo de la época** cambia con el sistema. Si eliges un fondo manualmente, se conserva durante las actualizaciones. Los paisajes se incluyen en el HTML para jugar sin conexión. [Archivos y prompts de la colección](art/wallpapers/README.md)

La [dirección de arte](art/DIRECCION.md) documenta las cuatro identidades de escritorio, el sistema de iconos y cómo extenderlos a pantallas nuevas. La colección **Distrito del puerto** está en Apariencia.

Para pasar tu partida a otro navegador o equipo, usa **Panel de control → Sistema → Exportar código de guardado** e impórtalo en el otro lado.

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

---

## Para desarrolladores

Cómo ejecutar el juego desde el código, la arquitectura de módulos, el build, los tests, el servidor y la publicación: [docs/DESARROLLO.md](docs/DESARROLLO.md). El plan de producto está en [docs/PLAN.md](docs/PLAN.md).

## ©

NovaVista 2004 es una obra de ficción. Cualquier parecido con sistemas operativos reales es puramente nostálgico. El «internet» del juego es simulado dentro de tu navegador; solo las cuentas en línea opcionales se conectan al servidor del propio juego.

© 2026 Zunraz. Todos los derechos reservados: el código y el arte están publicados para que puedas jugar y leerlos, no para reutilizarlos. Consulta [LICENSE](LICENSE).
