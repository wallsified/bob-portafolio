# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Restricciones arquitectónicas no negociables

- **Sin módulos ES**: la arquitectura de globales (`DATOS`, `ICONOS`) es intencional para soportar `file://`. Cualquier plan que introduzca `import`/`export` o `type="module"` rompe el requisito central.
- **Sin servidor, sin build step**: cualquier feature que requiera compilación, transpilación o servidor local queda fuera del alcance del proyecto.
- **`app.js` está envuelto en IIFE**: el único punto de entrada público es el global `DATOS` (de `datos.js`) e `ICONOS` (de `iconos.js`). No planifiques exponer funciones internas.
- **El DOM es 100% generado por JS**: `index.html` solo tiene el esqueleto vacío con IDs. No planifiques poner contenido real en el HTML; todo fluye desde `datos.js` → `app.js` → DOM.
- **`<details>`/`<summary>` nativo para acordeones**: no hay lógica JS de toggle. Si se quiere cambiar el comportamiento abierto/cerrado, se hace con el atributo `open` en `construirSeccionSobreMi` (abierta) vs. ausencia del atributo (cerradas).
- **Dos sistemas de colores en `estilos.css`**: `:root` (claro) y `[data-tema="oscuro"]`. El tema se detecta y aplica en el `<head>` de `index.html` para evitar FOUC; si se refactoriza el tema, ese script inline debe mantenerse.
- **Validación de URLs en runtime**: `esUrlSegura()` en `app.js` descarta cualquier protocolo que no sea `https:`, `http:` o `mailto:`. Planifica esto al agregar cualquier campo nuevo con URL.
