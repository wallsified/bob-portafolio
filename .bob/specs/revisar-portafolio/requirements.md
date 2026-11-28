# Requirements Document

## Introduction

Este spec define una herramienta de auditoría que revisa el proyecto del portafolio contra los criterios de aceptación de la sección 12 de `AGENTS.md`. La herramienta inspecciona automáticamente los archivos de código (`index.html`, `app.js`, `iconos.js`, `estilos.css`, `datos.js`), guía a la persona en las comprobaciones que solo se pueden hacer en el navegador y entrega un informe. La auditoría **no modifica archivos**; si la persona quiere corregir algo, lo pide después de ver el informe.

## Glossary

- **Auditor**: Componente que ejecuta la revisión del portafolio y produce el informe.
- **Archivo_Inspeccionado**: Cada uno de `index.html`, `app.js`, `iconos.js`, `estilos.css`, `datos.js`.
- **Búsqueda_Automática**: Patrón de texto que el Auditor busca en los Archivos_Inspeccionados (p. ej. `innerHTML`, `eval(`, `type="module"`).
- **Comprobación_Manual**: Verificación que requiere el navegador y que la persona usuaria ejecuta siguiendo la guía del Auditor.
- **Informe**: Tabla final con columnas Criterio, Estado, Detalle.
- **Estado**: Valor de la columna Estado: **Cumple**, **Falla** o **No verificado**.
- **Hallazgo**: Coincidencia de una Búsqueda_Automática en un Archivo_Inspeccionado, con archivo, línea y fragmento.
- **Guía**: Instrucciones paso a paso en español que el Auditor entrega para cada Comprobación_Manual.

## Requirements

### Requisito 1: Inspección automática de seguridad

**User Story:** Como persona mantenedora del portafolio, quiero que la auditoría detecte código inseguro automáticamente, para saber si existe riesgo de inyección o ejecución de código sin revisar manualmente.

#### Criterios de aceptación

1. WHEN el Auditor ejecuta la revisión, THE Auditor SHALL buscar en cada Archivo_Inspeccionado los patrones `innerHTML`, `eval(`, `new Function`, y atributos `on...=` (por ejemplo `onclick=`) y registrar cada coincidencia como Hallazgo.
2. WHEN `app.js` contiene una llamada a `innerHTML`, THE Auditor SHALL marcar el criterio de seguridad como Falla y citar el Hallazgo (archivo, línea, fragmento) en el Detalle.
3. WHEN `datos.js` incluye un enlace con protocolo distinto de `https:`, `http:` o `mailto:`, THE Auditor SHALL marcar el criterio de validación de URLs como Falla.

### Requisito 2: Inspección automática de funcionamiento sin internet

**User Story:** Como persona mantenedora, quiero que la auditoría detecte recursos externos y sintaxis que rompen `file://`, para garantizar que el portafolio funciona sin conexión.

#### Criterios de aceptación

1. WHEN el Auditor ejecuta la revisión, THE Auditor SHALL buscar en los Archivos_Inspeccionados los patrones `type="module"`, `import `, `export `, `fetch(` y registrar cada coincidencia como Hallazgo.
2. WHEN el Auditor ejecuta la revisión, THE Auditor SHALL buscar `http://` y `https://` en `src`, `href` de `<link>`/`<script>`, `@import` y `url(`, excluyendo los valores de enlaces válidos dentro de `datos.js`, y registrar cada coincidencia como Hallazgo.
3. WHEN el Auditor ejecuta la revisión, THE Auditor SHALL buscar los patrones `fonts.googleapis`, `cdn`, `unpkg`, `jsdelivr` y registrar cada coincidencia como Hallazgo.
4. WHEN `localStorage` aparece en un Archivo_Inspeccionado sin un bloque `try` en la misma función, THE Auditor SHALL registrar un Hallazgo indicando posible fallo en `file://`.

### Requisito 3: Inspección automática de diseño y de idioma

**User Story:** Como persona mantenedora, quiero que la auditoría detecte colores fijos, cambios de estructura por tamaño de pantalla y código en inglés, para mantener el mismo diseño y el idioma español en todo el proyecto.

#### Criterios de aceptación

1. WHEN `estilos.css` contiene un color en formato `#xxxxxx`, `rgb(` o `hsl(` fuera de los bloques `:root` y `[data-tema="oscuro"]`, THE Auditor SHALL registrar un Hallazgo de color fijo.
2. WHEN `estilos.css` contiene un bloque `@media` que modifica `grid-template-columns`, `flex-direction` o aplica `display: none` a bloques de contenido, THE Auditor SHALL registrar un Hallazgo de diseño distinto por tamaño de pantalla.
3. WHEN un Archivo_Inspeccionado define una función, variable, clase o comentario con nombre en inglés, THE Auditor SHALL registrar un Hallazgo de idioma.

### Requisito 4: Comparación del contrato de datos

**User Story:** Como persona mantenedora, quiero que la auditoría verifique que `datos.js` respeta el contrato de datos, para detectar campos mal escritos o fuera de contrato.

#### Criterios de aceptación

1. WHEN el Auditor ejecuta la revisión, THE Auditor SHALL comparar la estructura de `datos.js` contra el contrato definido en `.kiro/steering/contrato-datos.md`.
2. WHEN `datos.js` contiene una clave que no existe en el contrato, THE Auditor SHALL registrar un Hallazgo con la clave y la sección afectada.
3. WHEN un campo obligatorio del contrato falta en `datos.js`, THE Auditor SHALL registrar un Hallazgo indicando el campo ausente.

### Requisito 5: Guía de comprobaciones manuales

**User Story:** Como persona usuaria del portafolio, quiero recibir instrucciones claras para las verificaciones que requieren navegador, para poder completar la auditoría yo misma.

#### Criterios de aceptación

1. WHEN el informe incluye al menos un criterio que requiere Comprobación_Manual, THE Auditor SHALL entregar una Guía en español con pasos numerados para cada Comprobación_Manual.
2. THE Guía SHALL cubrir: funcionamiento sin internet, actualización solo con `datos.js`, secciones vacías, tema claro/oscuro con persistencia, misma vista en 320–1440 px, navegación por teclado y foto faltante con iniciales.
3. WHEN la persona reporta el resultado de una Comprobación_Manual, THE Auditor SHALL actualizar el Estado del criterio correspondiente según ese resultado.

### Requisito 6: Formato del informe

**User Story:** Como persona mantenedora, quiero un informe tabular con estado por criterio, para saber exactamente qué falla y cómo corregirlo.

#### Criterios de aceptación

1. THE Informe SHALL ser una tabla con las columnas Criterio, Estado y Detalle.
2. THE columna Estado SHALL contener únicamente los valores Cumple, Falla o No verificado.
3. WHEN un criterio no fue comprobado ni por Búsqueda_Automática ni por resultado de Comprobación_Manual, THE Auditor SHALL asignar el Estado No verificado.
4. THE Auditor SHALL marcar el Estado Cumple únicamente para criterios con evidencia: ausencia de Hallazgos en las Búsquedas_Automáticas o resultado confirmado por la persona.
5. WHEN un criterio tiene Estado Falla, THE Detalle SHALL incluir el Hallazgo (archivo y línea o paso) y una instrucción de corrección en español.
6. WHEN el informe termina, THE Auditor SHALL resumir en una línea cuántos criterios cumplen y preguntar si la persona quiere corregir los que fallan.

### Requisito 7: Solo lectura durante la auditoría

**User Story:** Como persona mantenedora, quiero que la auditoría no toque mis archivos, para poder revisar el informe antes de decidir cualquier cambio.

#### Criterios de aceptación

1. WHILE el Auditor ejecuta la auditoría, THE Auditor SHALL limitar todas las operaciones sobre los archivos del proyecto a lectura.
2. WHEN la auditoría termina, THE Auditor SHALL dejar los Archivos_Inspeccionados con contenido idéntico al inicial.
3. WHEN la persona pide correcciones después de ver el Informe, THE Auditor MAY ejecutar las correcciones como una tarea separada y posterior a la auditoría.

### Requisito 8: Precisión y exhaustividad del estado

**User Story:** Como persona mantenedora, quiero que cada Estado refleje exactamente lo comprobado, para no confiar en un cumplimiento inexistente.

#### Criterios de aceptación

1. WHEN el Auditor marca Cumple, THE Informe SHALL incluir la evidencia que justifica el Estado.
2. THE Auditor SHALL ejecutar todas las Búsquedas_Automáticas listadas en los Requisitos 1 a 3 sobre cada Archivo_Inspeccionado en cada auditoría.
3. WHEN una Búsqueda_Automática produce cero Hallazgos, THE Auditor SHALL marcar el criterio correspondiente como Cumple con la evidencia de búsqueda realizada.

### Requisito 9: Idioma de la herramienta

**User Story:** Como hispanohablante, quiero toda la salida en español, para entender el informe sin traducir.

#### Criterios de aceptación

1. THE Informe, la Guía, los Detalles y los mensajes de la herramienta SHALL estar escritos en español.
2. WHEN la herramienta genera texto para la persona, THE Auditor SHALL usar la terminología definida en el Glosario de `AGENTS.md`.

### Requisito 10: Propiedades de corrección (property-based testing)

**User Story:** Como desarrolladora de la herramienta, quiero propiedades verificables del comportamiento de la auditoría, para asegurar que el Estado nunca miente.

#### Criterios de aceptación

1. THE Generador_de_pruebas SHALL poder crear portafolios sintéticos con Hallazgos controlados (código inseguro, recursos externos, colores fijos, `@media` estructural) y portafolios limpios, para evaluar al Auditor.
2. WHEN un portafolio sintético contiene un patrón de las Búsquedas_Automáticas, THE Auditor SHALL reportar Falla para el criterio asociado (propiedad: todo defecto inyectado se detecta).
3. WHEN un portafolio sintético limpio se audita, THE Auditor SHALL reportar Cumple para todos los criterios automáticos (propiedad: sin falsos positivos).
4. WHEN un criterio depende de Comprobación_Manual y la persona no reporta resultado, THE Auditor SHALL reportar No verificado (propiedad: el Estado No verificado es la única salida sin evidencia).
5. WHEN se audita el mismo portafolio dos veces sin cambios, THE Informe SHALL ser idéntico en criterios, Estados y Detalles (propiedad: idempotencia de la auditoría).
6. WHEN se auditó un portafolio y luego se corrige un Hallazgo y se re-audita, THE Estado del criterio asociado SHALL pasar de Falla a Cumple y los demás Estados SHALL permanecer sin cambios (propiedad: la corrección mueve solo su criterio).
