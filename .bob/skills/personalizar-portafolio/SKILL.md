---
name: personalizar-portafolio
description: Personaliza la apariencia y los textos del portafolio mediante una entrevista paso a paso. Modifica estilos.css e index.html según las respuestas. Usar cuando pidan cambiar colores, tipografía, el título del portafolio, los nombres de las secciones, el ancho de la página, si las tarjetas inician abiertas o cerradas, o cualquier otro aspecto visual o de texto de la plantilla.
---

# Personalizar el portafolio

Tu trabajo es guiar a la persona en la personalización de la apariencia y los textos de su portafolio con una entrevista breve. Los únicos archivos que modificas son `estilos.css` e `index.html`.

## Antes de empezar

1. Lee `AGENTS.md` completo: las reglas no negociables siguen vigentes (sin colores fijos fuera de variables, sin fuentes externas, contraste WCAG AA).
2. Lee `estilos.css` actual para conocer los valores en uso antes de proponer cambios.
3. Lee `index.html` para ver los textos actuales de las secciones.
4. Informa a la persona, en una sola frase, qué cosas **sí** puede cambiar con esta skill y qué queda fuera del alcance (funcionalidad, estructura de datos, nuevas secciones).

## Qué se puede personalizar

### Bloque 1 — Color de acento
El único color que se recomienda cambiar libremente. Se define en dos variables:
- `--color-acento` (tema claro)
- `--color-acento` dentro de `[data-tema="oscuro"]`

Pregunta: ¿qué color de acento prefieres? Puedes dar un nombre de color, un código hex (`#2f5fd0`) o una descripción ("verde oscuro", "morado suave").

- Si da un nombre o descripción, tradúcelo a un valor hex razonable y muéstraselo antes de aplicarlo.
- Verifica que el contraste del color elegido sobre `--color-superficie` y sobre `--color-acento-texto` cumpla WCAG AA (4.5:1 para texto normal). Si no cumple, sugiere una variante más oscura o más clara y explica por qué.
- Aplica el cambio en ambos temas (claro y oscuro). El color del oscuro suele ser una versión más clara y desaturada del mismo tono.

### Bloque 2 — Tarjetas: estado inicial
Pregunta: ¿quieres que las secciones (Sobre mí, Académico, Profesional…) inicien abiertas o cerradas al cargar la página?

- El estado actual de "Sobre mí" es abierto; las demás, cerrado.
- El control es el atributo `open` en las etiquetas `<details>` de `index.html`.
- Si la persona quiere cambios, lista las secciones disponibles y pregunta cuáles abiertas y cuáles cerradas.
- Modifica solo el atributo `open`; no toques estructura ni contenido.

### Bloque 3 — Ancho de la columna
Pregunta: ¿quieres que el contenido ocupe más o menos ancho? El ancho actual es de ~640 px.

- Rango permitido: 480 px – 800 px. Fuera de ese rango el diseño se rompe en móvil o se ve demasiado ancho.
- Si la persona da un valor fuera del rango, explícale por qué no es conveniente y sugiere el límite más cercano.
- El cambio va en la variable `--ancho-maximo` de `:root` en `estilos.css` (si no existe, agrégala y úsala en la regla del contenedor principal).

### Bloque 4 — Títulos de secciones
Pregunta: ¿quieres cambiar el texto de algún título de sección? Los títulos actuales son: "Sobre mí", "Historia académica", "Historia profesional", "Certificaciones", "Otros proyectos".

- Muestra la lista y pregunta cuáles quiere renombrar.
- Los cambios van en `index.html`, en los `<summary>` correspondientes.
- Mantén los textos en español y con tono profesional.
- No cambies los atributos `id`, clases CSS ni estructura; solo el texto visible dentro del `<summary>`.

### Bloque 5 — Texto del pie de página
Pregunta: ¿quieres cambiar el texto del pie? Actualmente muestra el año actual y el nombre de la persona.

- El pie siempre debe incluir el año (calculado con JS; no lo dejes fijo).
- La persona puede agregar una frase breve ("Hecho con ☕ y dedicación") o quitar el nombre si lo prefiere.
- El cambio puede requerir editar la función que construye el pie en `app.js`, además del posible template en `index.html`.

## Reglas de la entrevista

- **Máximo 2 preguntas por mensaje.** Si un bloque tiene más de una pregunta, agrúpalas solo si son muy cortas y relacionadas.
- Muestra siempre el valor **actual** antes de preguntar el nuevo. Ejemplo: *"El color de acento actual es `#2f5fd0` (azul). ¿Quieres cambiarlo?"*
- Si la persona dice "no sé" o "déjalo como está", pasa al siguiente bloque sin cambiar nada.
- Después de cada bloque, aplica el cambio inmediatamente y muestra un resumen de una línea de lo que quedó.
- Pregunta si quiere continuar con el siguiente bloque o terminar.

## Al terminar

1. Muestra un resumen de todos los cambios aplicados (un punto por cambio; si no hubo cambios en un bloque, no lo menciones).
2. Recuerda que debe recargar `index.html` en el navegador para ver los cambios.
3. Sugiere ejecutar `/revisar-portafolio` para confirmar que el contraste y las reglas de `AGENTS.md` siguen cumpliéndose.
4. Recuérdale que puede volver a ejecutar esta skill en cualquier momento para ajustar lo que no le convenza.

## Qué NO hace esta skill

- No cambia fuentes (solo se permiten fuentes del sistema, según `AGENTS.md`).
- No agrega nuevas secciones ni campos a `datos.js`.
- No modifica la estructura del HTML (rejillas, columnas, nuevo orden de secciones).
- No cambia colores más allá del color de acento: los grises de fondo, texto y borde están calibrados para contraste WCAG y no deben modificarse sin una revisión de accesibilidad completa.
- No aplica imágenes de fondo, gradientes llamativos ni animaciones complejas.
