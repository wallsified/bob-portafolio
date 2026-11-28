# Documento de Diseño — llenar-portafolio

## Overview

La feature **llenar-portafolio** es una skill de agente que permite a un estudiante universitario completar o actualizar `datos.js` sin editar código manualmente. El agente opera en dos modos: **Modo entrevista** (guía a la persona por bloques de preguntas) y **Modo CV** (extrae información de un currículum en texto pegado). En ambos casos el agente aplica el mismo conjunto de validaciones antes de escribir `datos.js`, garantizando que el archivo resultante sea JavaScript sintácticamente válido y conforme al contrato de datos del proyecto.

El agente es Kiro, que ejecuta toda la lógica en conversación. No existe backend, servidor ni proceso de compilación: el único efecto secundario es la escritura del archivo `datos.js` en el sistema de archivos del workspace.

### Restricciones del entorno

- El portafolio es JavaScript vanilla que carga por `file://` con `<script src="datos.js">`. No hay módulos ES ni `fetch`.
- `datos.js` define la constante global `DATOS`; su sintaxis debe ser JavaScript válido.
- Toda la lógica del agente reside en la conversación (instrucciones de la skill); no hay código ejecutable fuera de `datos.js`.
- El idioma de toda salida generada es español.

---

## Architecture

La skill está compuesta por tres capas lógicas que el agente ejecuta internamente:

```mermaid
flowchart TD
    A[Persona inicia la skill] --> B{¿Qué información tiene el agente?}
    B -->|Lee datos.js actual| C[Estado inicial: vacío / con datos previos]
    C --> D{¿La persona indicó modo?}
    D -->|No| E[El agente pregunta: Entrevista o CV]
    D -->|Sí / se infiere| F{Modo seleccionado}
    E --> F
    F -->|Modo entrevista| G[Bucle de bloques]
    F -->|Modo CV| H[Extracción de CV]
    G --> I[Capa de validación]
    H --> I
    I --> J[Serialización a datos.js]
    J --> K[Verificación sintáctica]
    K -->|Errores| L[Autocorrección y re-verificación]
    K -->|Sin errores| M[Resumen y cierre]
    L --> M
```

### Capa 1 — Recopilación de datos

Gestiona los dos modos de entrada y produce un objeto `DatosRecopilados` en memoria que el agente mantiene en el contexto de la conversación.

### Capa 2 — Validación

Recibe `DatosRecopilados` y aplica todas las reglas del contrato (tipos, formatos, URLs, privacidad, no-duplicación de ejemplos) produciendo un `DatosValidados` o una lista de errores que se presentan a la persona.

### Capa 3 — Serialización

Convierte `DatosValidados` en el texto de `datos.js` y verifica que el resultado sea JavaScript sintácticamente válido antes de escribir el archivo.

---

## Components and Interfaces

### 3.1 Máquina de estados de la sesión

El agente mantiene un estado de sesión durante la conversación. Los estados posibles son:

```
INICIO → SELECCION_MODO → {ENTREVISTA | CV} → VALIDACION → ESCRITURA → CIERRE
```

| Estado | Descripción |
|---|---|
| `INICIO` | El agente lee `datos.js` y `datos.ejemplo.js` antes de responder. |
| `SELECCION_MODO` | El agente pregunta o infiere el modo de trabajo. |
| `ENTREVISTA` | El agente recorre los bloques secuencialmente. |
| `CV` | El agente extrae información del currículum pegado. |
| `VALIDACION` | El agente aplica todas las validaciones antes de escribir. |
| `ESCRITURA` | El agente escribe `datos.js` y verifica la sintaxis. |
| `CIERRE` | El agente muestra resumen y sugiere `/revisar-portafolio`. |

### 3.2 Módulo de entrevista por bloques

#### Definición de bloques

```
BLOQUES_ORDEN = [persona, enlaces, academico, profesional, certificaciones, proyectos]
```

Cada bloque tiene:

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | string | Identificador único del bloque |
| `titulo` | string | Nombre para el resumen ("Datos personales", etc.) |
| `obligatorio` | boolean | `true` solo para el bloque `persona` (nombre y título) |
| `preguntas` | Pregunta[] | Lista de preguntas del bloque |
| `camposObligatorios` | string[] | Campos que se deben requerir aunque la persona quiera saltar |

#### Estructura Pregunta

```
Pregunta {
  campo: string         // ruta en DATOS, e.g. "persona.nombre"
  texto: string         // texto de la pregunta en español
  obligatoria: boolean  // si false, se puede omitir
  tipo: "texto" | "url" | "fecha" | "arreglo" | "booleano"
}
```

#### Algoritmo del bucle de bloques

```
PARA CADA bloque EN BLOQUES_ORDEN:
  1. Presentar el bloque: "Ahora vamos con [titulo]"
  2. Formular máximo 3 preguntas por mensaje
  3. Esperar respuestas
  4. SI falta algún campoObligatorio:
       a. Señalar el campo faltante
       b. Volver a solicitarlo (máximo 1 reintento)
  5. Escribir la sección correspondiente en datos.js
  6. Mostrar resumen en texto de lo registrado
  7. SI !bloque.obligatorio:
       Preguntar: "¿Continuar con [siguiente bloque] o saltarlo?"
  8. SI la persona salta: omitir bloque y continuar con el siguiente
FIN
```

#### Flujo de preguntas por mensaje

El agente no hace más de 3 preguntas en un solo mensaje. Si un bloque tiene más de 3 preguntas, las divide así:

```
mensaje 1: preguntas 1, 2, 3
           → esperar respuesta
mensaje 2: preguntas 4, 5, 6
           → esperar respuesta
...
```

### 3.3 Módulo de extracción de CV

#### Algoritmo de extracción

```
1. RECIBIR texto del currículum
2. IDENTIFICAR secciones del texto (encabezado, educación, experiencia, etc.)
   mediante palabras clave en español e inglés
3. PARA CADA sección identificada:
     a. Extraer campos según el contrato de datos
     b. Normalizar formatos (fechas → AAAA-MM, URLs → protocolo seguro)
     c. Marcar campos con baja confianza (fecha ambigua, nombre incompleto, URL ausente)
4. CONSTRUIR DatosRecopilados preliminar
5. ENUMERAR campos con baja confianza al usuario
6. SOLICITAR confirmación o aclaración para cada campo incierto
7. ACTUALIZAR DatosRecopilados con las aclaraciones
8. VERIFICAR campos obligatorios (persona.nombre, persona.titulo)
   SI falta alguno: solicitarlo antes de continuar
9. PASAR a Capa de Validación
```

#### Heurísticas de detección de secciones

| Palabra clave detectada | Sección mapeada |
|---|---|
| "educación", "estudios", "formación", "education" | `academico` |
| "experiencia", "trabajo", "empleo", "experience", "work" | `profesional` |
| "certificaciones", "certificados", "cursos", "certifications" | `certificaciones` |
| "proyectos", "projects", "portfolio" | `proyectos` |
| "linkedin", "github", "twitter", "web", "portfolio" (en sección de contacto) | `persona.enlaces` |

#### Criterios de baja confianza

Un campo se marca como de baja confianza cuando:
- La fecha no tiene mes (solo año) → se pide confirmación del mes.
- El nombre del puesto o institución aparece abreviado.
- Una URL está mencionada sin protocolo explícito.
- El período "inicio–fin" no puede delimitarse claramente.
- Aparecen caracteres de codificación rota (ï¿½, Ã©, etc.).

### 3.4 Módulo de validación

Aplica las siguientes reglas en orden. Cada regla puede producir un **error** (bloquea la escritura) o una **advertencia** (se notifica a la persona y se aplica corrección automática).

| # | Regla | Tipo | Acción |
|---|---|---|---|
| V1 | `persona.nombre` y `persona.titulo` presentes y no vacíos | Error | Solicitar a la persona |
| V2 | Fechas en formato `AAAA-MM` | Advertencia | Normalizar automáticamente y notificar |
| V3 | Actividad en curso → `fin: null` | Advertencia | Asignar `null` y notificar |
| V4 | URLs con protocolo `https:`, `http:` o `mailto:` | Advertencia | Omitir URLs inválidas y notificar |
| V5 | URLs sin protocolo → completar con `https://` | Advertencia | Corregir y notificar |
| V6 | Datos sensibles (teléfono, domicilio, DNI, fecha de nacimiento) | Advertencia | Omitir y preguntar si la persona quiere incluirlos |
| V7 | Ningún valor textual coincide con `datos.ejemplo.js` | Error | Solicitar el dato real |
| V8 | Secciones sin datos → `[]` o ausentes (nunca `""` ni `null` en opcionales escalares) | Advertencia | Corregir automáticamente |
| V9 | Orden de elementos preservado tal como lo proporcionó la persona | Invariante | No reordenar |
| V10 | Sintaxis JavaScript válida del archivo completo | Error | Autocorregir (escapar caracteres) y re-verificar |

#### Función de validación de URL

```
esUrlSegura(url):
  protocolo = extraer protocolo de url (todo antes de ":")
  RETORNAR protocolo EN ["https", "http", "mailto"]
```

#### Función de detección de dato sensible

```
esDatoSensible(texto):
  RETORNAR texto coincide con alguno de:
    - patrón de teléfono: secuencias de 7-15 dígitos con separadores ()-. o +
    - patrón de domicilio: palabras "calle", "av.", "col.", "colonia", "cp", "código postal"
    - patrón de ID: "RFC", "CURP", "DNI", "INE", "pasaporte" seguidos de alfanumérico
    - patrón de fecha de nacimiento: "nacido", "fecha de nac", "DOB"
    - correo que NO está en sección de enlaces (correo como texto suelto)
```

#### Función de normalización de fecha

```
normalizarFecha(entrada):
  SI entrada coincide con /^\d{4}-\d{2}$/: RETORNAR entrada  (ya está en formato)
  SI entrada es "AAAA-MM-DD": RETORNAR entrada[0:7]
  SI entrada es "MM/AAAA" o "MM-AAAA": RETORNAR "AAAA-MM" reorganizado
  SI entrada contiene nombre de mes en español:
    mes = mapear nombre a número 2 dígitos
    año = extraer 4 dígitos
    RETORNAR "año-mes"
  SI entrada solo contiene un año de 4 dígitos:
    RETORNAR "año-01" Y marcar como baja confianza para confirmación
  SINO: marcar como campo incierto y solicitar a la persona
```

### 3.5 Módulo de serialización

#### Algoritmo de serialización

```
serializarDatos(datosValidados):
  lineas = []
  lineas.push("// datos.js — Portafolio personal")
  lineas.push("// Modifica solo este archivo para actualizar tu portafolio.")
  lineas.push("// Generado por la skill llenar-portafolio de Kiro.")
  lineas.push("")
  lineas.push("const DATOS = {")

  // Sección persona (siempre presente)
  lineas.push("  // Información personal principal")
  lineas.push("  persona: {")
  lineas.push(`    nombre: ${escaparCadena(datos.persona.nombre)},`)
  lineas.push(`    titulo: ${escaparCadena(datos.persona.titulo)},`)
  ... (campos opcionales solo si están presentes)
  lineas.push("  },")

  // Secciones de arreglo solo si tienen elementos
  PARA CADA seccion EN [academico, profesional, certificaciones, proyectos]:
    SI seccion tiene elementos:
      serializar arreglo con comentarios por campo
    SINO:
      omitir sección (no escribir la clave)

  lineas.push("};")
  RETORNAR lineas.join("\n")
```

#### Función de escape de cadenas

```
escaparCadena(valor):
  valor = reemplazar \ con \\
  valor = reemplazar " con \"
  valor = reemplazar saltos de línea con \n
  RETORNAR `"${valor}"`
```

#### Verificación sintáctica

Después de generar el texto de `datos.js`, el agente simula un parse mental del archivo comprobando:
1. Que `const DATOS = {` abre exactamente una vez.
2. Que `};` cierra al final.
3. Que el número de `{` iguala al de `}`.
4. Que el número de `[` iguala al de `]`.
5. Que todas las cadenas entre comillas dobles estén correctamente cerradas.

Si detecta un error, aplica la corrección (re-escapar el carácter problemático) y repite la verificación.

---

## Data Models

### DatosRecopilados (en memoria, durante la sesión)

Refleja el contrato de `DATOS` pero con campos marcados como presentes o ausentes:

```
DatosRecopilados {
  persona: {
    nombre: string | null
    titulo: string | null
    foto: string | null           // opcional
    descripcion: string | null    // opcional
    ubicacion: string | null      // opcional
    enlaces: EnlaceInput[]        // puede estar vacío
  }
  academico: EntradaAcademico[]
  profesional: EntradaProfesional[]
  certificaciones: Certificacion[]
  proyectos: Proyecto[]
}
```

### EnlaceInput

```
EnlaceInput {
  etiqueta: string
  url: string        // sin validar aún en esta etapa
  icono: string      // nombre de icono; "enlace" como respaldo
}
```

### EntradaAcademico

```
EntradaAcademico {
  institucion: string
  programa: string
  inicio: string         // se normalizará a AAAA-MM
  fin: string | null     // null = actualidad; string se normalizará
  promedio: string | null    // opcional
  descripcion: string | null // opcional
  logros: string[]           // puede estar vacío
}
```

### EntradaProfesional

```
EntradaProfesional {
  organizacion: string
  puesto: string
  inicio: string
  fin: string | null
  descripcion: string
  tecnologias: string[]    // puede estar vacío
}
```

### Certificacion

```
Certificacion {
  nombre: string
  emisor: string
  fecha: string            // se normalizará a AAAA-MM
  url: string | null       // opcional, debe ser URL_segura
  credencial: string | null // opcional
}
```

### Proyecto

```
Proyecto {
  nombre: string
  descripcion: string
  tecnologias: string[]
  url: string | null         // opcional
  repositorio: string | null // opcional
}
```

### EstadoSesion

El agente mantiene este objeto en contexto durante toda la conversación:

```
EstadoSesion {
  modo: "entrevista" | "cv" | null
  bloqueActual: string | null        // id del bloque en curso (modo entrevista)
  datosExistentes: DATOS | null      // contenido previo de datos.js
  datosRecopilados: DatosRecopilados
  camposInciertos: CampoIncierto[]   // campos que necesitan confirmación
  advertencias: string[]             // advertencias acumuladas para el resumen
}
```

### CampoIncierto

```
CampoIncierto {
  ruta: string        // e.g. "academico[0].inicio"
  valorTentativo: string
  motivo: string      // descripción del problema detectado
}
```

---

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe cumplirse en todas las ejecuciones válidas del sistema. Las propiedades son la traducción formal de los requisitos a garantías verificables automáticamente.*

### Property 1: Ida y vuelta de serialización (round-trip)

*Para todo* conjunto de datos válidos que proporcione la persona, serializar ese conjunto con `serializarDatos()` y luego evaluar el resultado como JavaScript debe producir una constante `DATOS` que sea profundamente igual al conjunto de datos original.

**Validates: Requirements 10.1**

---

### Property 2: Preservación del orden en arreglos

*Para todo* arreglo de entradas en cualquier sección (`academico`, `profesional`, `certificaciones`, `proyectos`, `persona.enlaces`), el arreglo resultante en `DATOS` después de serializar y parsear debe tener los mismos elementos en el mismo orden que el arreglo de entrada.

**Validates: Requirements 10.2, 4.6**

---

### Property 3: Filtrado correcto de URLs por protocolo

*Para toda* URL con protocolo `https:`, `http:` o `mailto:`, la función `esUrlSegura()` debe retornar `true` y la URL debe estar presente en `datos.js`. *Para toda* URL con cualquier otro protocolo (por ejemplo `javascript:`, `ftp:`, `data:`), `esUrlSegura()` debe retornar `false` y la URL debe estar ausente del resultado.

**Validates: Requirements 10.3, 4.4**

---

### Property 4: Normalización de fechas

*Para toda* cadena que represente una fecha en un formato legible (ISO, DD/MM/AAAA, nombre de mes + año, solo año), la función `normalizarFecha()` debe producir una cadena que coincida con el patrón `^\d{4}-\d{2}$`.

**Validates: Requirements 10.4, 4.2**

---

### Property 5: Omisión limpia de campos opcionales ausentes

*Para todo* conjunto de datos donde uno o más campos opcionales estén ausentes, `serializarDatos()` debe producir un archivo donde esos campos están completamente ausentes o son `[]` (para secciones de arreglo). Nunca deben aparecer como `""` ni como `null` en campos escalares opcionales.

**Validates: Requirements 10.5, 9.1**

---

### Property 6: Sintaxis JavaScript válida bajo entradas adversariales

*Para todo* conjunto de datos que incluya cadenas con caracteres especiales (comillas dobles, barras invertidas, saltos de línea, caracteres Unicode, signos `<` y `>`), `serializarDatos()` debe producir un archivo que un motor JavaScript pueda parsear sin errores de sintaxis.

**Validates: Requirements 10.6, 4.7**

---

### Property 7: Detección de datos sensibles

*Para toda* cadena de texto que contenga un número de teléfono (7–15 dígitos con separadores típicos), la función `esDatoSensible()` debe retornar `true`. *Para toda* cadena que no contenga ningún patrón de dato sensible, `esDatoSensible()` debe retornar `false`.

**Validates: Requirements 5.1, 5.2**

---

## Error Handling

### Errores bloqueantes (el agente no escribe `datos.js` hasta resolverlos)

| Código | Situación | Respuesta del agente |
|---|---|---|
| `E01` | `persona.nombre` ausente o vacío | Solicitar el nombre antes de continuar |
| `E02` | `persona.titulo` ausente o vacío | Solicitar el título antes de continuar |
| `E03` | Valor textual coincide con `datos.ejemplo.js` | Señalar el campo y solicitar el dato real |
| `E04` | Sintaxis inválida tras autocorrección | Reportar el carácter problemático y pedir reformulación |

### Advertencias (el agente aplica corrección automática y notifica)

| Código | Situación | Acción automática |
|---|---|---|
| `W01` | Fecha en formato no estándar | Normalizar a `AAAA-MM`, informar el resultado |
| `W02` | URL sin protocolo | Añadir `https://`, informar el ajuste |
| `W03` | URL con protocolo no seguro | Omitir el enlace, informar |
| `W04` | Dato sensible detectado | Omitir el dato, preguntar si la persona desea incluirlo |
| `W05` | Campo opcional vacío (`""`) | Omitir el campo del archivo |
| `W06` | Texto proporcionado en otro idioma | Traducir al español, informar |
| `W07` | Actividad marcada "en curso" sin `fin: null` | Asignar `null`, informar |

### Entradas inesperadas en modo entrevista

| Situación | Respuesta |
|---|---|
| Mensaje vacío o fuera de tema | Reformular la pregunta de forma distinta una vez |
| Segunda no-respuesta | Omitir el campo opcional; para obligatorio, insistir una vez más |
| Respuesta contradictoria con dato previo | Señalar la contradicción y pedir aclaración antes de registrar |

### Comportamiento ante `datos.js` inexistente o vacío

El agente inicia con una estructura `DatosRecopilados` completamente vacía como base, sin añadir ningún valor de relleno.

---

## Testing Strategy

### Pruebas unitarias (ejemplos concretos)

Verifican comportamientos específicos con entradas fijas:

| Caso | Qué se verifica |
|---|---|
| `datos.js` preexistente con datos parciales | El agente muestra resumen y pregunta si reemplazar o agregar |
| Bloque `persona` completo → escritura | La sección `persona` en el archivo tiene exactamente los campos proporcionados |
| Currículum sin `persona.nombre` | El agente solicita el nombre antes de escribir |
| URL `javascript:alert(1)` en enlaces | La URL es omitida y el agente notifica |
| Ningún valor de `datos.ejemplo.js` en la salida | Verificar con los valores ficticios del ejemplo ("Ana García López", "UNAM", etc.) |
| Saltar un bloque no obligatorio | La sección correspondiente queda ausente en `datos.js` |
| `fin` con texto "actualidad" o "presente" | Se escribe `fin: null` en el archivo |

### Pruebas de propiedad (property-based testing)

Se implementan con una biblioteca de PBT (por ejemplo **fast-check** para JavaScript o **Hypothesis** para Python, según el entorno de pruebas elegido). Cada prueba ejecuta un mínimo de 100 iteraciones con entradas generadas aleatoriamente.

Cada prueba de propiedad referencia su propiedad de diseño con la etiqueta:

```
// Feature: llenar-portafolio, Propiedad N: <texto de la propiedad>
```

| Propiedad | Generadores de entrada | Aserción |
|---|---|---|
| P1 — Round-trip | Objetos `DatosRecopilados` con campos aleatorios presentes/ausentes | `parsear(serializar(datos))` es igual a `datos` |
| P2 — Orden preservado | Arreglos de entradas en permutaciones aleatorias | El orden en la salida coincide con el orden de entrada |
| P3 — Filtrado de URLs | Cadenas con protocolos aleatorios (`https`, `http`, `mailto`, `ftp`, `javascript`, `data`) | URLs válidas presentes; URLs inválidas ausentes |
| P4 — Normalización de fechas | Fechas en variedad de formatos generados aleatoriamente | Salida coincide con `/^\d{4}-\d{2}$/` |
| P5 — Omisión de opcionales | Subconjuntos aleatorios de campos opcionales ausentes | Ningún campo opcional ausente aparece como `""` o `null` escalar |
| P6 — Sintaxis válida | Cadenas con caracteres adversariales (comillas, `\n`, Unicode) | El archivo generado es parseable como JS sin error |
| P7 — Detección de sensibles | Cadenas con y sin patrones de teléfono/domicilio/ID | `esDatoSensible()` retorna `true`/`false` correctamente |

### Pruebas de integración (flujo completo)

Verifican el comportamiento end-to-end del agente en cada modo:

| Escenario | Pasos | Resultado esperado |
|---|---|---|
| Modo entrevista completo | Responder todos los bloques con datos válidos | `datos.js` escrito correctamente, resumen presentado |
| Modo entrevista con saltos | Saltar `certificaciones` y `proyectos` | Esas secciones ausentes en `datos.js` |
| Modo CV desde currículum de ejemplo | Pegar texto de CV completo | Extracción correcta, campos inciertos enumerados, confirmación solicitada |
| Modo CV sin campos obligatorios | Pegar CV sin nombre ni título | Agente solicita ambos campos antes de escribir |
| Dato sensible en CV | CV contiene número de teléfono | Teléfono omitido, agente notifica y pregunta |

### Estrategia dual: unitarias + propiedades

Las pruebas unitarias cubren escenarios concretos y casos de borde específicos. Las pruebas de propiedad verifican invariantes universales que no dependen de ejemplos fijos. Juntas proporcionan cobertura complementaria: las unitarias detectan bugs concretos y las de propiedad detectan fallos en la generalización.
