# Requirements Document

## Introduction

La feature **llenar-portafolio** es una skill de agente que ayuda a una persona estudiante a completar o actualizar el archivo `datos.js` de su portafolio web estático. El agente puede operar en dos modos: **modo entrevista** (hace preguntas por bloques) o **modo CV** (extrae la información de un currículum pegado por la persona). En ambos casos el agente escribe `datos.js` respetando el contrato de datos del proyecto, sin inventar información, sin copiar datos ficticios del ejemplo y protegiendo la privacidad de la persona.

## Glossary

- **Agente**: la instancia de IA que ejecuta esta skill y se comunica con la persona.
- **Persona**: el estudiante universitario que usa el portafolio y proporciona sus datos.
- **datos.js**: único archivo editable del portafolio; define la constante global `DATOS` con la información personal, académica, profesional, certificaciones y proyectos.
- **datos.ejemplo.js**: archivo de referencia con datos ficticios que ilustra el contrato; nunca debe copiarse al portafolio real.
- **Contrato_de_datos**: esquema y reglas que define los campos, tipos y formatos válidos de `DATOS`, descrito en `AGENTS.md` sección 4.
- **Modo_entrevista**: flujo donde el Agente hace preguntas en bloques y escribe `datos.js` después de cada bloque completado.
- **Modo_CV**: flujo donde la Persona pega su currículum y el Agente extrae, confirma y escribe `datos.js`.
- **Bloque**: unidad temática de preguntas del modo entrevista; los bloques son en este orden fijo: persona → enlaces → académico → profesional → certificaciones → proyectos.
- **Campo_obligatorio**: campo que debe existir para que la página funcione (`persona.nombre`, `persona.titulo`).
- **Campo_opcional**: campo que puede omitirse; si no existe, la interfaz no deja huecos.
- **URL_segura**: URL cuyo protocolo es `https:`, `http:` o `mailto:`. Cualquier otro protocolo es inválido.
- **Formato_fecha**: cadena con formato `"AAAA-MM"` (año de 4 dígitos, guion, mes de 2 dígitos).
- **Dato_sensible**: información privada como teléfono, domicilio, fecha de nacimiento, número de identificación o correo personal.
- **Revisar_portafolio**: comando `/revisar-portafolio` que audita el portafolio completo; el Agente debe sugerirlo al terminar.

## Requirements

### Requisito 1: Inicio de sesión y selección de modo

**Historia de usuario:** Como estudiante, quiero indicarle al agente cómo prefiero trabajar (entrevista o CV), para que el flujo se adapte a mi situación.

#### Criterios de aceptación

1. WHEN la Persona invoca la skill sin especificar un modo, THE Agente SHALL leer el contenido actual de `datos.js` antes de responder y preguntar a la Persona si prefiere el Modo_entrevista o el Modo_CV.
2. WHEN la Persona invoca la skill con texto que indica claramente un modo (por ejemplo pega un currículum o dice "entrevístame"), THE Agente SHALL inferir el modo correspondiente sin pedir confirmación adicional.
3. WHEN `datos.js` ya contiene información previa, THE Agente SHALL mostrar un resumen breve de lo existente y preguntar si la Persona desea reemplazarlo o agregar a lo existente antes de continuar.
4. IF `datos.js` no existe o está vacío, THEN THE Agente SHALL iniciar el flujo seleccionado con una estructura de `DATOS` vacía como base.

---

### Requisito 2: Modo entrevista — recopilación por bloques

**Historia de usuario:** Como estudiante que no tiene un CV listo, quiero que el agente me haga preguntas ordenadas para completar mi portafolio paso a paso.

#### Criterios de aceptación

1. WHEN el Agente inicia el Modo_entrevista, THE Agente SHALL recorrer los Bloques en el orden fijo: persona → enlaces → académico → profesional → certificaciones → proyectos.
2. WHILE el Agente está dentro de un Bloque, THE Agente SHALL formular como máximo 3 preguntas por mensaje.
3. WHEN la Persona termina de responder las preguntas de un Bloque, THE Agente SHALL escribir o actualizar la sección correspondiente en `datos.js` antes de pasar al siguiente Bloque.
4. WHEN el Agente escribe un Bloque en `datos.js`, THE Agente SHALL mostrar un resumen en texto de lo que quedó registrado en ese Bloque.
5. WHEN el Agente termina de presentar el resumen de un Bloque, THE Agente SHALL preguntar a la Persona si desea continuar con el siguiente Bloque o saltarlo.
6. WHERE la Persona decide saltar un Bloque no obligatorio, THE Agente SHALL omitir ese Bloque y continuar con el siguiente, dejando la sección vacía o ausente en `datos.js`.
7. IF la Persona no proporciona algún Campo_obligatorio (`persona.nombre` o `persona.titulo`) durante el Bloque persona, THEN THE Agente SHALL indicar qué campo falta y volver a solicitarlo antes de continuar.

---

### Requisito 3: Modo CV — extracción desde currículum

**Historia de usuario:** Como estudiante con un CV en texto, quiero pegar mi currículum para que el agente extraiga toda la información sin que yo tenga que responder preguntas una a una.

#### Criterios de aceptación

1. WHEN la Persona pega un currículum en el chat, THE Agente SHALL extraer y organizar la información en las secciones del Contrato_de_datos.
2. WHEN el Agente termina de extraer la información, THE Agente SHALL enumerar los campos que no pudo determinar con certeza (fechas ambiguas, nombres incompletos, URLs ausentes) antes de escribir `datos.js`.
3. WHEN el Agente enumera los campos inciertos, THE Agente SHALL solicitar confirmación o aclaración de la Persona para cada uno de esos campos antes de escribir `datos.js`.
4. WHEN el Agente escribe `datos.js` en Modo_CV, THE Agente SHALL mostrar un resumen de qué información incluyó y qué dejó fuera, con el motivo.
5. IF el currículum no contiene algún Campo_obligatorio, THEN THE Agente SHALL solicitar ese dato a la Persona antes de escribir `datos.js`.

---

### Requisito 4: Integridad del contrato de datos

**Historia de usuario:** Como desarrollador del portafolio, quiero que el agente respete exactamente el contrato de `datos.js`, para que la página funcione sin modificar el código.

#### Criterios de aceptación

1. THE Agente SHALL escribir `datos.js` con la constante global `DATOS` siguiendo la estructura exacta del Contrato_de_datos.
2. WHEN el Agente escribe una fecha en `datos.js`, THE Agente SHALL usar el Formato_fecha `"AAAA-MM"` para los campos `inicio` y `fin`.
3. WHEN una actividad académica o profesional está en curso, THE Agente SHALL asignar `null` al campo `fin`.
4. WHEN el Agente registra una URL en `datos.js`, THE Agente SHALL verificar que sea una URL_segura; IF la URL tiene un protocolo distinto a `https:`, `http:` o `mailto:`, THEN THE Agente SHALL omitir ese enlace y advertir a la Persona.
5. WHEN una sección (por ejemplo `certificaciones` o `proyectos`) no tiene datos, THE Agente SHALL escribir esa sección como arreglo vacío `[]` o no incluirla, para que la interfaz no muestre su título.
6. THE Agente SHALL preservar el orden en que la Persona proporcionó los elementos dentro de cada arreglo, sin reordenar automáticamente.
7. WHEN el Agente termina de escribir `datos.js`, THE Agente SHALL verificar la sintaxis del archivo (comas, comillas, corchetes y llaves balanceadas) y corregir cualquier error sintáctico antes de presentar el resultado.

---

### Requisito 5: Privacidad y datos sensibles

**Historia de usuario:** Como estudiante, quiero que el agente no incluya información privada sin que yo lo pida, para publicar mi portafolio sin riesgos.

#### Criterios de aceptación

1. THE Agente SHALL omitir de `datos.js` todo Dato_sensible (teléfono, domicilio, fecha de nacimiento, número de identificación) a menos que la Persona lo solicite de forma explícita.
2. WHEN el Agente detecta un Dato_sensible en la información proporcionada, THE Agente SHALL notificar a la Persona que ese dato no se incluirá porque el portafolio es público, y preguntar si aun así desea incluirlo.
3. WHEN la Persona solicita explícitamente incluir un Dato_sensible, THE Agente SHALL incluirlo respetando la decisión de la Persona, sin reiterar la advertencia.
4. THE Agente SHALL incluir correos electrónicos únicamente en la sección `persona.enlaces` bajo el protocolo `mailto:`, y solo si la Persona los proporciona voluntariamente.

---

### Requisito 6: Calidad del contenido generado

**Historia de usuario:** Como estudiante, quiero que el texto que el agente redacte suene profesional y esté en español, para que mi portafolio cause buena impresión.

#### Criterios de aceptación

1. THE Agente SHALL redactar todo el contenido textual en español, en primera persona y con tono profesional.
2. THE Agente SHALL usar frases cortas y concretas en los campos de descripción, sin exagerar logros ni agregar cifras que la Persona no haya proporcionado.
3. THE Agente SHALL conservar los hechos tal como los reportó la Persona; puede mejorar la redacción pero no debe alterar el significado ni añadir información no proporcionada.
4. IF la Persona proporciona un texto en otro idioma, THEN THE Agente SHALL traducirlo al español antes de escribirlo en `datos.js` y notificar a la Persona que hizo la traducción.
5. THE Agente SHALL escribir comentarios en `datos.js` en español, explicando el propósito de cada campo para facilitar futuras ediciones manuales.

---

### Requisito 7: No duplicación de datos ficticios

**Historia de usuario:** Como estudiante, quiero que el agente no mezcle mis datos con los datos de ejemplo del archivo de demostración, para que mi portafolio muestre solo mi información.

#### Criterios de aceptación

1. THE Agente SHALL leer `datos.ejemplo.js` únicamente como referencia de estructura y nunca copiar sus valores al `datos.js` real.
2. WHEN el Agente escribe `datos.js`, THE Agente SHALL verificar que ningún valor textual de `datos.ejemplo.js` aparezca en el resultado final.
3. IF el Agente detecta que un valor que iba a escribir coincide con un valor de `datos.ejemplo.js`, THEN THE Agente SHALL omitirlo y solicitar el dato real a la Persona.

---

### Requisito 8: Cierre de sesión y siguiente paso

**Historia de usuario:** Como estudiante, quiero que el agente me indique claramente cuándo terminó y qué debo hacer a continuación, para no quedarme con dudas.

#### Criterios de aceptación

1. WHEN el Agente completa la escritura de `datos.js` (en cualquier modo), THE Agente SHALL indicar que el proceso terminó y sugerir a la Persona que ejecute `/revisar-portafolio` para verificar el resultado.
2. WHEN el Agente termina, THE Agente SHALL recordar a la Persona que coloque su foto real en `assets/` con el nombre y ruta que quedaron en `persona.foto`.
3. WHEN el Agente termina, THE Agente SHALL ofrecer a la Persona la posibilidad de continuar editando o corrigiendo cualquier sección.

---

### Requisito 9: Robustez ante entradas incompletas o inesperadas

**Historia de usuario:** Como estudiante que puede no tener toda la información a mano, quiero que el agente maneje bien los datos faltantes sin romperse ni dejar huecos visibles en la página.

#### Criterios de aceptación

1. IF la Persona no proporciona un Campo_opcional, THEN THE Agente SHALL omitir ese campo en `datos.js` en lugar de escribirlo con un valor vacío o de relleno.
2. IF la Persona proporciona una URL sin protocolo (por ejemplo `github.com/usuario`), THEN THE Agente SHALL completar el protocolo `https://` y notificar a la Persona del ajuste realizado.
3. IF la Persona proporciona una fecha en un formato distinto al Formato_fecha, THEN THE Agente SHALL convertirla al Formato_fecha y notificar a la Persona.
4. WHEN el Agente encuentra información contradictoria en las respuestas de la Persona, THE Agente SHALL señalar la contradicción y pedir aclaración antes de escribir.
5. IF la Persona no responde a una pregunta del Agente durante el Modo_entrevista (mensaje vacío o fuera de tema), THEN THE Agente SHALL reformular la pregunta de forma distinta una vez, y si la Persona sigue sin responder, SHALL omitir ese campo.

---

### Requisito 10: Propiedades de corrección (property-based testing)

**Historia de usuario:** Como desarrollador de la skill, quiero propiedades verificables automáticamente para garantizar que el agente siempre produce `datos.js` válido independientemente de la entrada.

#### Criterios de aceptación

1. PARA TODO conjunto de datos de persona válidos que proporcione la Persona, THE Agente SHALL producir un `datos.js` que, al parsearse como JavaScript, define una constante `DATOS` con exactamente los campos proporcionados (propiedad de ida y vuelta: datos → datos.js → DATOS).
2. PARA TODO arreglo de entradas, THE Agente SHALL preservar el orden de los elementos tal como los proporcionó la Persona (propiedad de invarianza del orden).
3. PARA TODA URL válida con protocolo `https:`, `http:` o `mailto:`, THE Agente SHALL incluirla en `datos.js`; PARA TODA URL con protocolo distinto, THE Agente SHALL omitirla (propiedad de filtrado de URLs).
4. PARA TODA fecha en cualquier formato legible, THE Agente SHALL producir una cadena en Formato_fecha `"AAAA-MM"` (propiedad de normalización de fechas).
5. PARA TODO campo opcional ausente en la entrada, THE Agente SHALL producir un `datos.js` donde ese campo está ausente o es arreglo vacío, nunca una cadena vacía `""` ni `null` (propiedad de omisión limpia de opcionales).
6. PARA TODO `datos.js` escrito por el Agente, THE Agente SHALL garantizar que el archivo puede parsearse sin errores de sintaxis JavaScript (propiedad de sintaxis válida).
