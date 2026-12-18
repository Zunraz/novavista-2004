# Dirección de arte de NovaVista

Cada época presenta una generación distinta de escritorio. La marca de NovaVista y la silueta de cada aplicación sirven de referencia al cambiar de sistema. El Distrito del puerto queda como colección de ilustraciones y ambienta las cabeceras de las épocas posteriores.

| Época | Materiales y luz | Interfaz |
|---|---|---|
| Classic · 2004 | Plástico brillante, marfil y colinas al atardecer | Barra azul, ventanas biseladas, iconos figurativos y melodías originales de NovaVista |
| Aero · 2012 | Vidrio mojado y reflejos verde agua | Bordes redondeados, brillos finos y transparencias localizadas |
| Metro · 2020 | Acero modular, hormigón y señalización naranja | Superficies planas, esquinas rectas y contraste alto |
| Nova · 2026 | Vidrio nocturno, tinta y niebla violeta | Tarjetas redondeadas, reflejos suaves y capas de profundidad |

## Añadir una pantalla o un recurso

- Usa `css/art-system.css` para los colores y materiales del sistema. Aplica `--art-paper` y `--art-ink` al contenido. Reserva `--art-chrome`, `--art-lit` y `--art-signal` para el marco y los controles activos. Mantén sus proporciones y la gestión del tamaño en el CSS de la pantalla.
- Usa `NovaOS.Art.backdrop(element)` para una cabecera que cambia con la época. Usa `NovaOS.Art.arcade()` para una superficie de juego en Canvas. Las etiquetas, puntuaciones y señales de juego deben leerse encima de cualquiera de las cuatro paletas.
- Dibuja el motivo del icono una sola vez en `art/icons/objects.svg`, con fondo transparente. El generador produce PNG de 16, 32 y 64 píxeles con los acabados de Classic, Aero, Metro y Nova. Comprueba la silueta a 16 píxeles en la bandeja y a 36 píxeles en el escritorio antes de añadir detalle.
- Conserva la silueta al cambiar el material. Usa volumen y colores cálidos en Classic, reflejos de vidrio en Aero, colores planos en Metro y facetas de cristal en Nova. Distingue las funciones que conviven en una pantalla, como los trofeos y el ranking.
- Conserva los WebP fuente y sus prompts en [Distrito del puerto](district/README.md) o [Fondos](wallpapers/README.md). Guarda el modelo editable de una nueva pieza en [MontaPC](montapc). Registra los fondos y renders nuevos en `js/core/media.js`, regenera los iconos con `node tools/gen-assets.js` y el build con `npm run build`.
- Revisa escritorio, ventana y controles táctiles a 390 píxeles de ancho. Las animaciones de interfaz y los arranques tienen una variante de movimiento reducido. La galería de referencia se comprueba con `node test/appearance.test.js dist` en modo sin conexión.
