# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Gotchas críticos al modificar código

- **`innerHTML` solo está permitido en `crearIcono()`** (en `app.js`) porque el SVG proviene de constantes internas de `iconos.js`, NO de `DATOS`. Cualquier otro uso de `innerHTML` con datos del usuario es una violación de seguridad.
- **El orden de `<script>` en `index.html` es obligatorio:** `datos.js` → `iconos.js` → `app.js`. Cambiar el orden rompe la página porque `app.js` asume `DATOS` e `ICONOS` como globales ya disponibles.
- **No uses `import`/`export` ni `type="module"`**: la página se abre con `file://` y los módulos ES fallan por CORS. Todo debe ser `<script src="...">` clásico con variables globales.
- **El tema se aplica en el `<head>` antes de pintar** (script inline en `index.html` línea 10–20). Si mueves esa lógica a `app.js` el usuario verá parpadeo del tema incorrecto.
- **`localStorage` debe estar siempre dentro de `try/catch`**: en `file://` algunos navegadores lo bloquean.

## Validación de datos

Ejecuta el validador antes de reportar una tarea como terminada:

```bash
node .bob/validar-datos.cjs
```

Debe ejecutarse **desde la raíz del proyecto** (lee `datos.js` con ruta relativa). Detecta: campos obligatorios ausentes, datos ficticios sin reemplazar, URLs con protocolo inválido, fechas con formato incorrecto.

## IDs del DOM que `app.js` requiere (no renombrar sin actualizar ambos)

| ID                  | Uso                                      |
|---------------------|------------------------------------------|
| `contenido-cabecera`| Inyección de cabecera y errores de datos |
| `seccion-enlaces`   | Botones Linktree                         |
| `secciones`         | Tarjetas desplegables                    |
| `boton-tema`        | Botón sol/luna                           |
| `pie`               | Pie de página                            |
| `contenido`         | Target de "Saltar al contenido"          |

## Claves de icono disponibles en `iconos.js`

`linkedin`, `github`, `correo`, `enlace`, `portafolio`, `cv`, `sol`, `luna`, `ubicacion`, `externo`

Si se usa una clave inexistente, `crearIcono()` cae silenciosamente al ícono `enlace`. Para agregar un icono nuevo, solo añade la clave en `iconos.js`.

## Campos obligatorios vs. opcionales en `datos.js`

**Obligatorios** (la página muestra error visible si faltan): `persona.nombre`, `persona.titulo`.  
**Secciones**: si un arreglo es `[]` o está ausente, toda la sección se omite sin dejar hueco.  
**Fechas**: formato estricto `"AAAA-MM"`. `fin: null` → muestra "Actualidad". No uses cadenas como `"Presente"`.

## Variables CSS para personalizar (no tocar colores fuera de estas)

El color de acento actual es verde azulado (`--color-acento: #17766a` / `#7fd6c2` en oscuro), diferente al azul del `AGENTS.md`. Si la persona quiere cambiarlo, solo modifica las dos variables en `estilos.css`.
