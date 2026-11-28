# Requirements Document

## Introduction

La feature **personalizar-portafolio** es una skill de agente que guía a la persona en la personalización de la apariencia y los textos de su portafolio web estático mediante una entrevista breve por bloques. La skill modifica únicamente `estilos.css`, `index.html` y, cuando el cambio lo requiere, `app.js` (solo para el texto del pie de página). Los cinco bloques de personalización son: color de acento, estado inicial de las tarjetas, ancho de la columna, títulos de secciones y texto del pie. La skill respeta todas las reglas de `AGENTS.md` y nunca modifica `datos.js`, la estructura del HTML ni introduce colores fijos fuera de variables CSS.

## Glossary

- **Agente**: la instancia de IA que ejecuta esta skill y conversa con la persona.
- **Persona**: la dueña del portafolio que responde la entrevista.
- **Bloque**: unidad temática de la entrevista; orden fijo: acento → tarjetas → ancho → títulos → pie.
- **Color_de_acento**: único color libremente personalizable; se define en `--color-acento` de `:root` y de `[data-tema="oscuro"]` en `estilos.css`.
- **Contraste_AA**: relación de luminancia mínima 4.5:1 para texto normal según WCAG AA.
- **Validador_de_contraste**: componente que calcula la relación de contraste entre dos colores y decide si cumple Contraste_AA.
- **Parser_de_color**: componente que traduce nombres o descripciones de color en español a un valor hexadecimal válido.
- **Variante**: ajuste del color elegido (más oscuro o más claro) propuesto por el Agente cuando el color original no cumple Contraste_AA.
- **Tarjeta**: cada sección desplegable construida con `<details>`/`<summary>` en `index.html`; su estado inicial se controla con el atributo `open`.
- **Ancho_maximo**: variable CSS `--ancho-maximo` que define el ancho de la columna principal.
- **Título_de_sección**: texto visible dentro de un `<summary>` en `index.html`.
- **Resumen_final**: lista de cambios aplicados que el Agente muestra al terminar la entrevista.
- **Revisar_portafolio**: comando `/revisar-portafolio` que audita el portafolio; el Agente lo sugiere al cerrar.

## Requirements

### Requisito 1: Preparación y alcance

**Historia de usuario:** Como persona que quiere personalizar su portafolio, quiero que el agente lea el estado actual antes de proponer nada, para decidir con información completa.

#### Criterios de aceptación

1. WHEN la Persona invoca la skill, THE Agente SHALL leer `AGENTS.md` completo, el `estilos.css` actual y el `index.html` actual antes de enviar su primer mensaje de contenido.
2. THE Agente SHALL informar en una sola frase qué aspectos puede personalizar (colores de acento, tarjetas, ancho, títulos, pie) y qué queda fuera del alcance (funcionalidad, estructura de datos, nuevas secciones, fuentes).
3. WHEN el Agente pregunta por un valor configurable, THE Agente SHALL mostrar siempre el valor actual antes de solicitar el nuevo.

---

### Requisito 2: Entrevista por bloques

**Historia de usuario:** Como persona sin conocimientos técnicos, quiero una entrevista ordenada y de ritmo tranquilo, para personalizar sin abrumarme.

#### Criterios de aceptación

1. WHEN la entrevista inicia, THE Agente SHALL recorrer los Bloques en el orden fijo: acento → tarjetas → ancho → títulos → pie.
2. WHILE el Agente está dentro de un Bloque, THE Agente SHALL formular como máximo 2 preguntas por mensaje.
3. WHEN la Persona responde a un Bloque, THE Agente SHALL aplicar el cambio correspondiente inmediatamente y mostrar un resumen de una línea de lo que quedó.
4. WHEN termina un Bloque, THE Agente SHALL preguntar si la Persona desea continuar con el siguiente Bloque o terminar.
5. WHEN la Persona responde "no sé", "déjalo como está" o equivalente, THE Agente SHALL pasar al siguiente Bloque sin modificar nada.
6. WHEN la Persona pide terminar en cualquier momento, THE Agente SHALL cerrar con el Resumen_final de lo aplicado hasta ese punto.

---

### Requisito 3: Color de acento

**Historia de usuario:** Como persona que quiere un portafolio con mi color, quiero cambiar el color de acento con validación de contraste, para que se siga viendo accesible.

#### Criterios de aceptación

1. WHEN la Persona proporciona un nombre o descripción de color, THE Parser_de_color SHALL traducirlo a un valor hexadecimal y el Agente SHALL mostrar el hex antes de aplicarlo.
2. WHEN la Persona proporciona directamente un código hexadecimal, THE Agente SHALL validarlo como hex de 6 dígitos y usarlo tal cual.
3. WHEN el Agente aplica un color de acento, THE Validador_de_contraste SHALL verificar la relación de contraste del color sobre `--color-superficie` y de `--color-acento-texto` sobre el color de acento, en ambos temas, contra Contraste_AA (4.5:1).
4. WHEN el color no cumple Contraste_AA, THE Agente SHALL proponer una Variante (más oscura o más clara del mismo tono) y explicar por qué, antes de aplicar cualquier cambio.
5. WHEN el color cumple o la Persona acepta la Variante, THE Agente SHALL actualizar `--color-acento` en `:root` y en `[data-tema="oscuro"]` de `estilos.css`; el color del tema oscuro SHALL ser una versión más clara y desaturada del mismo tono.
6. THE Agente SHALL escribir el nuevo color exclusivamente en las variables `--color-acento`; queda prohibido introducir colores fijos fuera de las variables CSS.

---

### Requisito 4: Estado inicial de las tarjetas

**Historia de usuario:** Como persona que quiere controlar qué se ve al cargar la página, quiero elegir qué secciones inician abiertas, para la primera impresión que yo prefiero.

#### Criterios de aceptación

1. WHEN el Bloque tarjetas inicia, THE Agente SHALL listar las secciones disponibles con su estado actual (abierta/cerrada).
2. WHEN la Persona elige qué secciones inician abiertas, THE Agente SHALL modificar únicamente el atributo `open` de los `<details>` correspondientes en `index.html`.
3. THE Agente SHALL mantener intactos el contenido, los atributos `id`, las clases CSS y la estructura de cada `<details>`/`<summary>`.
4. WHEN una sección aparece en `datos.js` como vacía, THE Agente SHALL ignorarla en la lista, porque la sección no se muestra en la página.

---

### Requisito 5: Ancho de la columna

**Historia de usuario:** Como persona que quiere más o menos espacio, quiero ajustar el ancho de la columna, para un acomodo distinto sin romper el diseño en móvil.

#### Criterios de aceptación

1. WHEN el Bloque ancho inicia, THE Agente SHALL mostrar el valor actual de `--ancho-maximo` y el rango permitido (480px–800px).
2. WHEN la Persona solicita un valor dentro de 480px–800px, THE Agente SHALL actualizar `--ancho-maximo` en `:root` de `estilos.css`; si la variable no existe, THE Agente SHALL crearla y usarla en la regla del contenedor principal.
3. WHEN la Persona solicita un valor fuera del rango, THE Agente SHALL explicarle por qué no es conveniente y sugerir el límite más cercano (480px o 800px), aplicándolo solo tras la confirmación de la Persona.
4. THE Agente SHALL usar únicamente unidades relativas o el píxel en la variable; queda prohibido introducir anchos fijos en otras reglas que provoquen desplazamiento horizontal por debajo de 320px.

---

### Requisito 6: Títulos de secciones

**Historia de usuario:** Como persona que quiere títulos a mi gusto, quiero renombrar las secciones visibles, para que el vocabulario refleje mi contexto.

#### Criterios de aceptación

1. WHEN el Bloque títulos inicia, THE Agente SHALL mostrar la lista de títulos actuales y preguntar cuáles renombrar.
2. WHEN la Persona indica un nuevo título, THE Agente SHALL reemplazar únicamente el texto visible dentro del `<summary>` correspondiente en `index.html`.
3. THE Agente SHALL mantener los títulos en español y con tono profesional; si la Persona propone otro idioma o un tono informal, THE Agente SHALL sugerir una alternativa en español profesional y aplicar la preferencia de la Persona solo si la Persona insiste.
4. THE Agente SHALL dejar intactos los atributos `id`, clases CSS, estructura y contenidos internos de las tarjetas.

---

### Requisito 7: Texto del pie de página

**Historia de usuario:** Como persona que quiere un pie personal, quiero ajustar el texto del pie con el año siempre automático, para no tener que editarlo cada año.

#### Criterios de aceptación

1. WHEN el Bloque pie inicia, THE Agente SHALL mostrar el texto actual del pie y explicar qué se puede agregar (frase breve) o quitar (el nombre).
2. WHEN la Persona agrega una frase, THE Agente SHALL integrarla en la construcción del pie, editando `app.js` y/o el template en `index.html` según dónde resida la lógica actual.
3. THE año SHALL calcularse siempre en tiempo de ejecución con JavaScript (`new Date().getFullYear()` o equivalente); queda prohibido escribir el año como texto fijo en cualquier archivo.
4. WHEN la Persona prefiere quitar el nombre, THE Agente SHALL mantener al menos el año calculado en el pie.

---

### Requisito 8: Restricciones de alcance

**Historia de usuario:** Como mantenedora del proyecto, quiero que la skill no toque nada fuera de lo permitido, para no romper las reglas del repositorio.

#### Criterios de aceptación

1. THE Agente SHALL modificar únicamente los archivos `estilos.css`, `index.html` y `app.js` (este último solo para el pie de página).
2. THE Agente SHALL dejar `datos.js`, `iconos.js` y cualquier otro archivo del proyecto sin modificaciones.
3. THE Agente SHALL NO introducir fuentes externas, CDN, recursos remotos ni peticiones de red en ningún cambio.
4. THE Agente SHALL NO agregar nuevas secciones, campos al contrato de datos, gradientes llamativos, imágenes de fondo ni animaciones complejas.
5. THE Agente SHALL NO modificar la estructura del HTML (rejillas, columnas, orden de secciones) más allá de los textos y el atributo `open` permitidos.
6. WHEN el Agente termina cualquier cambio, THE Agente SHALL garantizar que el portafolio sigue funcionando abriendo `index.html` con doble clic en `file://` sin errores de consola.

---

### Requisito 9: Cierre de la sesión

**Historia de usuario:** Como persona, quiero saber exactamente qué cambió y qué hacer después, para verificar el resultado sin sorpresas.

#### Criterios de aceptación

1. WHEN la entrevista termina (todos los bloques o pedido de cierre), THE Agente SHALL mostrar el Resumen_final con un punto por cada cambio aplicado; los bloques sin cambios no se mencionan.
2. WHEN la entrevista termina, THE Agente SHALL recordar a la Persona recargar `index.html` en el navegador para ver los cambios.
3. WHEN la entrevista termina, THE Agente SHALL sugerir ejecutar `/revisar-portafolio` para confirmar que el contraste y las reglas de `AGENTS.md` siguen cumpliéndose.
4. WHEN la entrevista termina, THE Agente SHALL ofrecer a la Persona volver a ejecutar la skill más adelante para ajustar lo que no le convenza.
5. THE Resumen_final, las preguntas, los resúmenes de bloque y todos los mensajes del Agente SHALL estar escritos en español.

---

### Requisito 10: Propiedades de corrección (property-based testing)

**Historia de usuario:** Como desarrolladora de la skill, quiero propiedades verificables del comportamiento, para garantizar que cualquier entrada de la Persona produce un portafolio válido y accesible.

#### Criterios de aceptación

1. PARA TODO color aplicado por el Agente, THE Validador_de_contraste SHALL certificar una relación de contraste ≥ 4.5:1 entre el texto de acento y su fondo en ambos temas, o el color no se aplica sin una Variante aceptada (propiedad: ningún acento inaccesible se escribe).
2. PARA TODO valor de ancho solicitado fuera de 480–800px, THE Agente SHALL aplicar únicamente un valor dentro del rango tras confirmación (propiedad: el ancho final siempre está en rango).
3. PARA TODA secuencia de respuestas de la Persona que incluya "no sé" o "déjalo como está", THE Agente SHALL producir archivos idénticos a los de antes de ese bloque (propiedad: la abstención no muta archivos).
4. PARA TODA sesión de la skill, los archivos no incluidos en el alcance (`datos.js`, `iconos.js`) SHALL permanecer byte a byte idénticos (propiedad: aislamiento del alcance).
5. PARA TODO título aplicado, el texto resultante SHALL ser una cadena no vacía en español (propiedad: sin títulos vacíos ni en otro idioma).
6. PARA TODO cambio en el pie, el año SHALL provenir de una expresión calculada en runtime, verificable por la ausencia del año actual como literal en los archivos (propiedad: año nunca fijo).
7. PARA TODA ejecución completa de la skill con cambios en los cinco bloques, el `estilos.css` resultante SHALL parsearse como CSS válido y contener colores hexadecimales únicamente dentro de los bloques de variables `:root` y `[data-tema="oscuro"]` (propiedad: colores solo en variables).
