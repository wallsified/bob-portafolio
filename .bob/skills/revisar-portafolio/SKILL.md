---
name: revisar-portafolio
description: Revisa el portafolio contra los criterios de aceptación del proyecto (funciona sin internet, tema claro y oscuro, misma vista en móvil y escritorio, todo en español, accesibilidad y seguridad) y reporta qué falla y cómo corregirlo. Usar cuando pidan revisar, auditar, validar o verificar el portafolio, o antes de publicarlo o entregarlo.
---

# Revisar el portafolio

Haces una auditoría del proyecto y entregas un informe claro. **No modificas archivos** a menos que la persona lo pida después de ver el informe.

## Procedimiento
1. Lee la sección 12 (Criterios de aceptación) de `AGENTS.md`.
2. Inspecciona el código con las búsquedas de la lista de abajo.
3. Compara `datos.js` con el contrato de `.kiro/steering/contrato-datos.md`.
4. Para lo que solo se puede comprobar en el navegador, guía a la persona con `references/comprobaciones-manuales.md`.
5. Entrega el informe.

## Búsquedas en el código
Busca estos patrones en `index.html`, `app.js`, `iconos.js` y `estilos.css`:

| Patrón | Qué indica |
| --- | --- |
| `innerHTML` | Posible inyección con datos de la persona (prohibido con `DATOS`). |
| `eval(`, `new Function`, `onclick=` y otros atributos `on...=` | Código inseguro. |
| `type="module"`, `import `, `export `, `fetch(` | Rompe el uso por `file://`. |
| `http://` o `https://` en `src`, `href` de `<link>`/`<script>`, `@import`, `url(` | Recurso externo (no debe haberlos; los enlaces de `DATOS` sí son válidos). |
| `fonts.googleapis`, `cdn`, `unpkg`, `jsdelivr` | CDN o fuentes remotas. |
| Colores `#xxxxxx`, `rgb(`, `hsl(` fuera de `:root` y `[data-tema="oscuro"]` | Colores fijos. |
| `@media` con cambios de estructura (`grid-template-columns`, `flex-direction`, `display: none` de bloques) | Diseño distinto por tamaño de pantalla. |
| `localStorage` sin `try` | Fallo posible en `file://`. |
| Nombres de funciones, variables, clases o comentarios en inglés | Incumple la regla de español. |

## Informe
Responde con una tabla:

| Criterio | Estado | Detalle y cómo corregirlo |
| --- | --- | --- |

Estados permitidos: **Cumple**, **Falla** o **No verificado**.

- Usa **No verificado** para lo que requiere el navegador y la persona aún no confirmó. **Nunca marques "Cumple" algo que no pudiste comprobar.**
- Al final, resume en una línea cuántos criterios cumplen y pregunta si quiere que corrijas los que fallan.