/* ============================================================
   NovaVista 2004 — Registro compartido
   Cada módulo exporta su API y la registra también aquí. Los
   módulos importan directamente lo que se carga antes que ellos;
   las llamadas a módulos posteriores (dependencias circulares) y
   los servicios de interfaz sustituibles en los tests (UI, Audio,
   Mail) pasan por este registro. window.NovaOS queda disponible
   para depurar desde la consola y para los tests.
   ============================================================ */
export const NS = globalThis.NovaOS = globalThis.NovaOS || {};
