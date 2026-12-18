# Desarrollo de NovaVista 2004

Vuelve al [README](../README.md).

## Requisitos

- Node 22.12 o superior (el servidor usa `node:sqlite`; los tests cargan los módulos ES con `require`).
- `npm ci` instala las herramientas de desarrollo: esbuild (build), jsdom y playwright-core (tests). El juego no tiene dependencias en tiempo de ejecución.
- Para los tests de navegador, Chromium: `npm run browsers`.

## Ejecutar el juego desde el código

El código fuente usa módulos ES, que los navegadores no cargan desde `file://`. Sírvelo por HTTP:

```bash
npm start            # servidor del juego en http://localhost:3000 (código fuente + cuentas en línea)
npm run start:web    # genera el build y sirve dist/web, como en producción
```

Para abrir el juego con doble clic, genera el build y abre `dist/novavista-offline.html`.

## Arquitectura

```
index.html            # shell del SO; carga js/main.js como módulo
css/                  # chrome del sistema y estilos de las aplicaciones
js/main.js            # punto de entrada: importa todos los módulos en orden y arranca el bucle
js/core/              # utilidades, seguridad, guardado, catálogo, estado, ventanas, eventos, audio
js/core/ns.js         # registro compartido NovaOS
js/core/assets.js     # iconos PNG incrustados (generado por tools/gen-assets.js)
js/core/media.js      # rutas de los fondos y de las fotos y modelos 3D de MontaPC
js/apps/              # cada aplicación del escritorio
art/                  # arte fuente: fondos, distrito, iconos SVG, modelos .blend y renders de MontaPC
build/build.js        # build de producción
server/index.js       # servidor opcional: estáticos, cuentas, guardado en la nube, amigos y rankings
test/                 # tests (ver más abajo)
tools/                # generadores de iconos y de renders de Blender
```

Cada archivo de `js/` es un módulo ES. Importa directamente lo que se carga antes que él y exporta su API, que también registra en `NovaOS` (`js/core/ns.js`). Las llamadas a módulos que se cargan después (las dependencias circulares entre aplicaciones) y los servicios de interfaz que los tests sustituyen (`UI`, `Audio`, `Mail`) pasan por ese registro. `window.NovaOS` sigue disponible en la consola para depurar.

## Build

```bash
npm run build
```

| Salida | Uso |
|---|---|
| `dist/web/` | GitHub Pages: `index.html`, `app.js`, `app.css` y el arte como archivos que se descargan cuando hacen falta. |
| `dist/novavista-offline.html` | Un solo archivo con todo incrustado, para jugar sin conexión. Se adjunta a cada Release. |

`dist/` no se versiona: lo genera el build.

## Arte

- Los fondos están en `art/wallpapers` y `art/district`; las fotos y modelos de MontaPC, en `art/montapc/renders`. Para añadir un fondo, guarda el archivo y regístralo en `js/core/media.js`.
- Iconos: edita `art/icons/objects.svg` y ejecuta `node tools/gen-assets.js` (también vuelve a dibujar los tres fondos procedurales).
- MontaPC: los modelos editables están en `art/montapc`. Regenera las renders con `blender -b -t 4 --python tools/blender/aero_gpu.py` (Bruma FX) y `blender -b -t 4 --python tools/blender/montapc.py` (el resto; admite `-- <pieza>` para regenerar solo algunas).
- La [dirección de arte](../art/DIRECCION.md) explica las cuatro identidades de escritorio.

## Tests

```bash
npm test             # build + los 12 archivos de tests
npm run test:fast    # solo lógica, DOM y servidor, sin navegador
node test/<nombre>.test.js   # un archivo suelto (genera el build si hace falta)
```

| Archivo | Qué prueba |
|---|---|
| `core` | Lógica pura: economía, catálogo CTF, estado, física, integridad y guardado portable |
| `dom` | Integración con jsdom sobre el build sin conexión, incluido el primer CTF y la Red táctica |
| `server` | Cuentas, amigos, perfiles, ranking y seguridad del servidor |
| `layout`, `appearance`, `icons` | Auditoría visual con Chromium; capturas en `test/shots/` |
| `workstation`, `aero`, `circuit` | MontaPC, visores 3D, Bruma FX y Circuito Nova |
| `investigation` | Campaña completa entre aplicaciones |
| `music` | Música, emisoras y colección |
| `web` | Código fuente y `dist/web` servidos por HTTP con la CSP del servidor |

## Servidor en línea

```bash
npm start                         # puerto 3000
node server/index.js 8080         # otro puerto
```

| Variable | Efecto |
|---|---|
| `PORT` | Puerto (también se acepta como argumento) |
| `NOVAVISTA_DATA_DIR` | Carpeta de la base de datos SQLite (por defecto `server/data`) |
| `NOVAVISTA_STATIC_DIR` | Carpeta que se sirve (por defecto el repositorio; en producción `dist/web`) |

Medidas de seguridad:

- Solo se sirven `index.html`, `app.js`, `app.css` y archivos con extensión conocida dentro de `css/`, `js/`, `art/` y `assets/`. La base de datos, el código del servidor, `.git` y los tests nunca se sirven.
- El token de sesión viaja en la cabecera `Authorization: Bearer`, nunca en la URL. Las sesiones caducan a los 30 días.
- Tras 10 contraseñas incorrectas en un minuto para la misma IP y cuenta, el inicio de sesión se bloquea un minuto. Las cuentas nuevas necesitan entre 8 y 64 caracteres.
- Cabeceras CSP, `nosniff`, `frame-ancestors 'none'` y `Referrer-Policy`. El código no usa `onclick` en línea ni `eval`, y el test `web` lo comprueba.
- El guardado subido se valida. Si la puntuación crece más de lo verosímil desde el último guardado aceptado, se conserva, pero no entra en el ranking hasta que el tiempo transcurrido lo justifique.
- Los campos de perfil que se envían a otros jugadores son texto con tope de longitud, y el color solo admite `#rrggbb`.

## Integridad del guardado


Este es un juego de navegador: el código se ejecuta en tu máquina, por lo que **ningún juego 100 % cliente-side puede ser inexpugnable**. Dicho esto, NovaVista aplica varias capas de defensa:

1. **Guardado firmado**: cada partida se serializa y se firma con un hash de dos pasadas + una **sal aleatoria de instalación** persistente. Los códigos exportados y la copia en la nube usan una clave fija para poder importarse en otro equipo. Editar `localStorage` o importar un guardado modificado rompe la firma y el juego lo rechaza.
2. **Copia de seguridad firmada**: ante un guardado corrupto o manipulado, se intenta restaurar automáticamente la última copia válida.
3. **Cuarentena**: si se detecta manipulación (guardado alterado, valores corruptos, saltos de reloj, `Math.random` parcheado, contaminación de prototipos o edición en memoria del estado), el sistema entra en **cuarentena**: deja de guardar progreso y muestra una alerta en NovaShield. Solo se sale restaurando una copia válida o formateando.
4. **Estado en closure**: las monedas y el progreso viven en un cierre inaccesible; la UI solo recibe copias. Toda mutación pasa por funciones validadas (números finitos, no negativos, límites).
5. **Verificador en memoria**: un chequeo periódico valida invariantes del estado (dinero no negativo, energía ≤ máximo, disco ≤ máximo, niveles enteros…) y un **ledger anti-crecimiento** detecta aumentos de dinero absurdos entre comprobaciones (p. ej. `addCash(1e9)` por consola). Cualquier valor inválido → cuarentena. La API del estado está sellada (no se pueden reemplazar sus funciones).
6. **Tiempo acotado**: los deltas entre ticks están limitados y el cálculo offline (50 % de eficiencia) tiene un tope de 8 horas, para que adelantar el reloj no sirva de mucho.
7. **Entrada saneada**: la consola y los campos de texto se renderizan con `textContent` (sin inyección HTML); el navegador simulado solo muestra páginas internas y escapa cualquier entrada del usuario.
8. **Códigos importados**: un código de guardado exportado se puede importar en otro navegador o equipo. Al importarlo, las cadenas no pueden contener `<`, `>` ni `"` (se sustituyen por signos parecidos), y los campos numéricos que llegan con otro tipo vuelven a su valor inicial. Así un código compartido no puede inyectar HTML.

> Nota honesta: un usuario con conocimientos avanzados puede parchear funciones o leer el código fuente. La cuarentena y las firmas están pensadas para disuadir el *cheating* casual (editar el guardado, inyectar dinero por consola) y como parte del tema del juego (¡el propio antivirus te atrapa!). Si modificas el juego, el sistema te lo hará saber de la forma más auténtica posible.


## Publicación

- Cada push a `main` ejecuta `npm test` y publica `dist/web` en GitHub Pages (`.github/workflows/pages.yml`). Los pull requests ejecutan los tests sin publicar.
- Al publicar una Release, `.github/workflows/release.yml` genera el build y adjunta `NovaVista-2004-<tag>-offline.html`.
- En **Settings → Pages**, la fuente debe ser **GitHub Actions**.
