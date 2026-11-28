# Documento de Diseño — Auditor de Portafolio (`revisar-portafolio`)

## Overview

El Auditor es un componente de agente (Kiro) que revisa el portafolio web estático contra los criterios de aceptación definidos en la sección 12 de `AGENTS.md`. Realiza un análisis estático de los archivos del proyecto — `index.html`, `app.js`, `iconos.js`, `estilos.css` y `datos.js` — sin modificar ninguno de ellos.

La salida final es una tabla markdown en español con columnas **Criterio / Estado / Detalle**, donde Estado puede ser `Cumple`, `Falla` o `No verificado`. Las verificaciones que solo pueden hacerse en el navegador se delegan al usuario con instrucciones paso a paso.

### Alcance

- **Dentro del alcance:** búsquedas de patrones en los cinco archivos mencionados, comparación del contrato de datos, guía interactiva de comprobaciones manuales, generación del informe, propiedades verificables de corrección del propio auditor.
- **Fuera del alcance:** ejecutar el portafolio en un navegador, modificar archivos del proyecto, instalar dependencias o hacer peticiones de red.

### Restricciones de diseño

1. No hay backend ni servidor; el agente opera solo con lectura de archivos.
2. El protocolo `file://` impide el uso de módulos ES y `fetch`; esta misma restricción aplica al análisis: las búsquedas son operaciones de lectura de texto plano.
3. Todo el texto del agente (mensajes, informe, guías) debe estar en español.

---

## Architecture

El flujo de ejecución del Auditor se divide en cuatro fases secuenciales:

```mermaid
flowchart TD
    A([Inicio auditoría]) --> B[Leer los cinco archivos del proyecto]
    B --> C{¿Algún archivo falta?}
    C -- Sí --> C1[Registrar hallazgo de archivo ausente\n y continuar con los disponibles]
    C -- No --> D

    C1 --> D[Fase 1: Verificaciones automáticas]

    D --> D1[1a. Seguridad\ninnerHTML · eval · new Function · on...=]
    D --> D2[1b. Sin internet\ntype=module · import · export · fetch · CDN · URLs externas]
    D --> D3[1c. Diseño e idioma\nColores fijos · @media estructural · nombres en inglés]
    D --> D4[1d. Contrato de datos\nComparar datos.js vs contrato de AGENTS.md]

    D1 & D2 & D3 & D4 --> E[Fase 2: Acumular hallazgos]

    E --> F[Fase 3: Guía de comprobaciones manuales]
    F --> F1[Entregar instrucciones numeradas al usuario]
    F1 --> F2{¿Usuario reporta resultado?}
    F2 -- Sí --> F3[Actualizar Estado del criterio afectado]
    F2 -- No --> F4[Mantener Estado = No verificado]
    F3 & F4 --> G

    G[Fase 4: Construir y emitir informe] --> H[Tabla Criterio / Estado / Detalle]
    H --> I[Resumen en una línea + pregunta de corrección]
    I --> Z([Fin auditoría])
```

---

## Components and Interfaces

### 1. Lector de archivos (`leerArchivos`)

Responsable de cargar el contenido de cada archivo inspeccionado como texto plano.

```
Entrada : lista de rutas relativas al directorio del proyecto
Salida  : mapa { nombre_archivo → contenido_string | null }
```

Si un archivo no se encuentra, registra un hallazgo especial de tipo `ARCHIVO_AUSENTE` y continúa.

---

### 2. Motor de búsqueda de patrones (`buscarPatron`)

Núcleo de las verificaciones automáticas. Recibe un patrón (cadena literal o expresión regular), la lista de archivos objetivo y, opcionalmente, una función de exclusión para ignorar coincidencias válidas (p. ej. URLs en `datos.js`).

```
Entrada : patron       : string | RegExp
          archivos     : mapa de contenidos
          objetivo     : string[]          // nombres de archivo
          excluir?     : (linea, archivo) → boolean
Salida  : Hallazgo[]
```

Cada `Hallazgo` contiene:

| Campo      | Tipo   | Descripción                                          |
|------------|--------|------------------------------------------------------|
| `archivo`  | string | Nombre del archivo donde se encontró                 |
| `linea`    | number | Número de línea (base 1)                             |
| `fragmento`| string | Extracto de la línea (máx. 120 caracteres)           |
| `patron`   | string | Patrón que produjo la coincidencia                   |
| `criterio` | string | Identificador del requisito (p. ej. `"REQ-1.1"`)     |

---

### 3. Verificaciones automáticas

Cada verificación es una función pura que recibe el mapa de contenidos y devuelve `Hallazgo[]`.

#### 3a. Seguridad (`verificarSeguridad`)

| Patrón                             | Archivos objetivo                     | Criterio |
|------------------------------------|---------------------------------------|----------|
| `innerHTML`                        | `index.html`, `app.js`, `iconos.js`   | REQ-1.1  |
| `eval(`                            | `app.js`, `iconos.js`                 | REQ-1.1  |
| `new Function`                     | `app.js`, `iconos.js`                 | REQ-1.1  |
| `\bon\w+\s*=` (atributos `on...=`) | Todos                                 | REQ-1.1  |

Lógica adicional para `innerHTML`:
- Si la asignación usa **solo literales de cadena sin interpolación de `DATOS`**, se puede anotar como bajo riesgo pero aun así se registra el hallazgo (el criterio prohíbe su uso con datos de la persona).

#### 3b. Validación de URLs en `datos.js` (`verificarUrlsDatos`)

Extrae todos los valores de los campos `url` y `repositorio` del objeto `DATOS` (mediante regex sobre el texto) y verifica que el protocolo sea `https:`, `http:` o `mailto:`. Cualquier otro protocolo (p. ej. `javascript:`) genera un hallazgo.

#### 3c. Sin internet (`verificarSinInternet`)

| Patrón                                                           | Archivos objetivo        | Criterio |
|------------------------------------------------------------------|--------------------------|----------|
| `type="module"`                                                  | `index.html`             | REQ-2.1  |
| `\bimport\s` (declaración de módulo ES)                          | `app.js`, `iconos.js`    | REQ-2.1  |
| `\bexport\s`                                                     | `app.js`, `iconos.js`    | REQ-2.1  |
| `fetch\(`                                                        | `app.js`, `iconos.js`    | REQ-2.1  |
| `https?://` en `src=`, `href=` de `<link>`/`<script>`, `@import`, `url(` | `index.html`, `estilos.css` | REQ-2.2 |
| `fonts\.googleapis`, `\bcdn\b`, `unpkg`, `jsdelivr`              | Todos                    | REQ-2.3  |

Exclusión para REQ-2.2: las líneas que provienen del contenido de `datos.js` **no** se marcan; los valores de los campos `url`/`repositorio`/`enlace.url` son datos de la persona, no recursos externos cargados por el navegador.

#### 3d. `localStorage` sin `try` (`verificarLocalStorage`)

Busca `localStorage` en `app.js`. Por cada ocurrencia, verifica que exista un bloque `try` **en la misma función** (heurística: dentro de las ~30 líneas siguientes del mismo nivel de indentación). Si no hay `try` cercano, genera hallazgo.

#### 3e. Diseño e idioma (`verificarDisenoIdioma`)

| Patrón                                                                 | Archivos      | Criterio |
|------------------------------------------------------------------------|---------------|----------|
| `#[0-9a-fA-F]{3,6}\b`, `rgb(`, `hsl(` fuera de bloques `:root`/`[data-tema="oscuro"]` | `estilos.css` | REQ-3.1  |
| `@media` que contiene `grid-template-columns`, `flex-direction` o `display:\s*none` sobre bloques de contenido | `estilos.css` | REQ-3.2  |
| Nombres de función/variable/clase/comentario en inglés (lista de términos de alerta) | Todos | REQ-3.3  |

Para REQ-3.1, la estrategia es: parsear `estilos.css` línea por línea manteniendo un contador de profundidad de bloque CSS. Cuando se detecta `:root {` o `[data-tema="oscuro"] {`, se marca como "zona permitida". Los colores fuera de esas zonas generan hallazgo.

Para REQ-3.3, se usa una lista de términos en inglés de alta frecuencia en código (`function`, `const`, `let` son válidos en JS; los términos a alertar son nombres de identifiers: `name`, `title`, `photo`, `button`, `card`, `header`, `footer`, `theme`, `data`, `link`, `icon`, `color`, `style`, etc.). Se excluyen palabras clave del lenguaje.

---

### 4. Verificador de contrato de datos (`verificarContratoDatos`)

Extrae la estructura de claves de primer y segundo nivel del objeto `DATOS` en `datos.js` (regex sobre el texto) y la compara contra el contrato definido en `AGENTS.md` sección 4.

**Claves obligatorias verificadas:**

```
DATOS.persona.nombre
DATOS.persona.titulo
DATOS.persona.foto
DATOS.persona.descripcion
DATOS.persona.enlaces[]      (arreglo)
```

**Claves opcionales reconocidas:**

```
DATOS.persona.ubicacion
DATOS.academico[]
DATOS.profesional[]
DATOS.certificaciones[]
DATOS.proyectos[]
```

Genera hallazgo si:
- Falta una clave obligatoria (tipo `CAMPO_OBLIGATORIO_AUSENTE`).
- Aparece una clave de primer nivel desconocida, es decir, no listada en el contrato (tipo `CLAVE_FUERA_DE_CONTRATO`).

---

### 5. Gestor de comprobaciones manuales (`guiarComprobacionManual`)

Después de las verificaciones automáticas, el auditor entrega al usuario las instrucciones del archivo `references/comprobaciones-manuales.md` agrupadas por criterio.

**Protocolo de interacción:**

```
Auditor → Usuario : "[Comprobación N] Pasos numerados..."
Usuario → Auditor : "Cumple" | "Falla" | (sin respuesta / "no revisé")
Auditor            : actualiza Estado del criterio afectado
```

Si el usuario no responde o responde de forma ambigua, el criterio permanece en `No verificado`.

Criterios que requieren comprobación manual:

| ID     | Criterio                                              |
|--------|-------------------------------------------------------|
| MAN-1  | Funciona sin internet (abrir por `file://`)           |
| MAN-2  | Solo `datos.js` cambia el contenido visible           |
| MAN-3  | Secciones vacías no aparecen                          |
| MAN-4  | Tema claro/oscuro con persistencia y preferencia OS   |
| MAN-5  | Misma estructura visual en 320–1440 px                |
| MAN-6  | Navegación completa con teclado y contraste AA        |
| MAN-7  | Foto faltante muestra iniciales                       |

---

### 6. Constructor de informe (`construirInforme`)

Recibe el mapa de hallazgos acumulados y el mapa de resultados de comprobaciones manuales, y construye la tabla final.

**Algoritmo:**

```
Para cada criterio en la lista completa:
  si criterio es automático:
    si hallazgos[criterio].length === 0 → Estado = "Cumple"
    si hallazgos[criterio].length  > 0 → Estado = "Falla"
  si criterio es manual:
    si resultadosManual[criterio] === "cumple" → Estado = "Cumple"
    si resultadosManual[criterio] === "falla"  → Estado = "Falla"
    si no hay resultado                         → Estado = "No verificado"
  
  Detalle:
    Cumple   → evidencia: "Sin hallazgos en <archivos buscados>"
    Falla    → lista de hallazgos (archivo:línea · fragmento) + instrucción de corrección
    No verif.→ "Requiere comprobación en el navegador"
```

**Regla de oro:** nunca se asigna `Cumple` sin evidencia positiva. Nunca se asigna `Falla` sin un hallazgo registrado.

---

## Data Models

### `Hallazgo`

```typescript
interface Hallazgo {
  criterio  : string;   // p. ej. "REQ-1.1", "REQ-2.3"
  archivo   : string;   // nombre del archivo
  linea     : number;   // base 1
  fragmento : string;   // extracto de la línea
  patron    : string;   // patrón que originó el hallazgo
  tipo      : TipoHallazgo;
}

type TipoHallazgo =
  | "CODIGO_INSEGURO"
  | "RECURSO_EXTERNO"
  | "MODULO_ES"
  | "CDN_O_FUENTE_REMOTA"
  | "LOCAL_STORAGE_SIN_TRY"
  | "COLOR_FIJO"
  | "MEDIA_ESTRUCTURAL"
  | "NOMBRE_EN_INGLES"
  | "CLAVE_FUERA_DE_CONTRATO"
  | "CAMPO_OBLIGATORIO_AUSENTE"
  | "URL_INVALIDA"
  | "ARCHIVO_AUSENTE";
```

### `ResultadoManual`

```typescript
interface ResultadoManual {
  criterio  : string;         // p. ej. "MAN-1"
  estado    : "cumple" | "falla" | "no_verificado";
  detalle   : string;         // respuesta textual del usuario si aplica
}
```

### `FilaCriterio` (fila del informe)

```typescript
interface FilaCriterio {
  criterio : string;                               // nombre legible
  estado   : "Cumple" | "Falla" | "No verificado";
  detalle  : string;                               // evidencia o instrucción
}
```

### Lista completa de criterios del informe

| ID       | Criterio (nombre en informe)                        | Tipo       |
|----------|-----------------------------------------------------|------------|
| REQ-1.1  | Seguridad: sin `innerHTML`/`eval`/`on...=`          | Automático |
| REQ-1.2  | Seguridad: URLs válidas en `datos.js`               | Automático |
| REQ-2.1  | Sin módulos ES ni `fetch`                           | Automático |
| REQ-2.2  | Sin recursos externos en HTML/CSS                   | Automático |
| REQ-2.3  | Sin CDN ni fuentes remotas                          | Automático |
| REQ-2.4  | `localStorage` protegido con `try/catch`            | Automático |
| REQ-3.1  | Colores solo en variables CSS                       | Automático |
| REQ-3.2  | Sin `@media` estructural                            | Automático |
| REQ-3.3  | Todo el código en español                           | Automático |
| REQ-4.1  | Contrato de datos: sin claves desconocidas          | Automático |
| REQ-4.2  | Contrato de datos: campos obligatorios presentes    | Automático |
| MAN-1    | Funciona sin internet                               | Manual     |
| MAN-2    | Solo `datos.js` cambia el contenido visible         | Manual     |
| MAN-3    | Secciones vacías no aparecen                        | Manual     |
| MAN-4    | Tema claro/oscuro con persistencia y preferencia OS | Manual     |
| MAN-5    | Misma vista en 320–1440 px                          | Manual     |
| MAN-6    | Navegación por teclado y contraste AA               | Manual     |
| MAN-7    | Foto faltante muestra iniciales                     | Manual     |

---

## Correctness Properties

*Una propiedad es una característica o comportamiento que debe cumplirse en todas las ejecuciones válidas del sistema — esencialmente, una afirmación formal sobre lo que el sistema debe hacer. Las propiedades sirven como puente entre las especificaciones en lenguaje natural y las garantías de corrección verificables automáticamente.*

### Property 1: Todo defecto inyectado se detecta (completitud)

*Para cualquier* portafolio sintético que contenga al menos un patrón de las búsquedas automáticas (p. ej. una línea con `innerHTML` en `app.js`, o `type="module"` en `index.html`), el Auditor SHALL reportar Estado `Falla` en el criterio correspondiente.

**Validates: Requirements 10.2, 1.1, 1.2, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 4.2, 4.3**

---

### Property 2: Sin falsos positivos en portafolios limpios

*Para cualquier* portafolio sintético limpio (sin ningún patrón prohibido, con todas las claves del contrato y sin recursos externos), el Auditor SHALL reportar Estado `Cumple` en todos los criterios automáticos.

**Validates: Requirements 10.3, 8.3, 8.1, 6.4, 4.1**

---

### Property 3: Sin evidencia → No verificado

*Para cualquier* criterio que dependa de Comprobación_Manual y para el que no se haya recibido respuesta del usuario, el Auditor SHALL asignar exclusivamente el Estado `No verificado`.

**Validates: Requirements 10.4, 6.3, 5.3**

---

### Property 4: Idempotencia de la auditoría

*Para cualquier* estado del portafolio, ejecutar la auditoría dos veces consecutivas sin modificar ningún archivo SHALL producir un informe con exactamente los mismos criterios, Estados y Detalles.

**Validates: Requirements 10.5**

---

### Property 5: La corrección mueve solo su criterio

*Para cualquier* portafolio con al menos un hallazgo en el criterio C1 y sin hallazgos en el criterio C2, corregir únicamente el hallazgo de C1 y re-auditar SHALL cambiar C1 de `Falla` a `Cumple` y SHALL dejar C2 con el mismo Estado que tenía antes.

**Validates: Requirements 10.6**

---

### Property 6: Cobertura total de criterios automáticos

*Para cualquier* portafolio auditado, el informe SHALL contener exactamente una fila por cada criterio automático de la lista (REQ-1.1 a REQ-4.2), independientemente del contenido del portafolio.

**Validates: Requirements 8.2, 6.1**

---

### Property 7: URLs con protocolo inválido siempre producen Falla

*Para cualquier* URL cuyo protocolo sea distinto de `https:`, `http:` o `mailto:` (p. ej. `javascript:`, `ftp:`, `data:`, `blob:`), cuando aparece en un campo `url` de `datos.js`, el Auditor SHALL reportar Estado `Falla` en el criterio REQ-1.2.

**Validates: Requirements 1.3, 10.2**

---

## Error Handling

| Situación                                       | Comportamiento                                                               |
|-------------------------------------------------|------------------------------------------------------------------------------|
| Archivo inspeccionado no existe                 | Hallazgo `ARCHIVO_AUSENTE`; el criterio asociado se marca `Falla`           |
| Archivo vacío                                   | Se trata como sin hallazgos para ese archivo; no se genera error             |
| `datos.js` no define la constante `DATOS`       | Hallazgo `CAMPO_OBLIGATORIO_AUSENTE` para todos los campos del contrato      |
| Usuario responde de forma ambigua a comprobación manual | El criterio permanece `No verificado`; el Auditor solicita aclaración una vez |
| Patrón regex mal formado (error interno)        | El Auditor reporta el fallo internamente y omite esa búsqueda indicándolo en el informe |

---

## Testing Strategy

### Pruebas unitarias (basadas en ejemplos)

Verifican el comportamiento con entradas concretas y cubren la lógica de cada función individual.

| Función                      | Casos de prueba clave                                                     |
|------------------------------|---------------------------------------------------------------------------|
| `buscarPatron`               | Patrón presente / ausente; exclusión activa; varias ocurrencias en la misma línea |
| `verificarSeguridad`         | `innerHTML` con interpolación de DATOS; `onclick=` en HTML                |
| `verificarSinInternet`       | `type="module"` en `<script>`; `import` como comentario (debe ignorarse)  |
| `verificarLocalStorage`      | `localStorage` con `try` en la misma función; sin `try`; en función anidada |
| `verificarDisenoIdioma`      | Color en `:root` (válido); color fuera de `:root` (hallazgo)              |
| `verificarContratoDatos`     | Campo obligatorio presente; campo obligatorio ausente; clave desconocida  |
| `construirInforme`           | Criterio con 0 hallazgos → Cumple; criterio con hallazgo → Falla; sin respuesta manual → No verificado |

### Pruebas basadas en propiedades (PBT)

La biblioteca a usar es **fast-check** (TypeScript/JavaScript). Cada prueba se configura con un mínimo de **100 iteraciones**.

Las propiedades 1 a 6 del apartado anterior se implementan cada una como una prueba PBT independiente, usando generadores de portafolios sintéticos.

#### Generadores necesarios

```
generarPortafolioConHallazgo(criterio: string) → contenidos de archivo con el patrón inyectado
generarPortafolioLimpio()                       → contenidos válidos sin ningún patrón prohibido
generarConjuntoHallazgos(n: number)             → n hallazgos aleatorios de tipos variados
```

**Etiqueta de cada prueba PBT:**

```
// Feature: revisar-portafolio, Propiedad N: <texto de la propiedad>
```

Ejemplo para Propiedad 1:

```javascript
// Feature: revisar-portafolio, Propiedad 1: Todo defecto inyectado se detecta
fc.assert(
  fc.property(
    fc.constantFrom("REQ-1.1", "REQ-2.1", "REQ-2.2", "REQ-2.3", "REQ-3.1"),
    (criterio) => {
      const archivos = generarPortafolioConHallazgo(criterio);
      const informe = auditar(archivos, {respuestasManual: {}});
      return informe.find(f => f.criterio === criterio)?.estado === "Falla";
    }
  ),
  { numRuns: 100 }
);
```

#### Resumen de cobertura por prueba

| Prueba PBT | Propiedad | Iteraciones mínimas |
|------------|-----------|---------------------|
| Propiedad 1: completitud | REQ-10.2 | 100 |
| Propiedad 2: sin falsos positivos | REQ-10.3 | 100 |
| Propiedad 3: sin evidencia → No verificado | REQ-10.4 | 100 |
| Propiedad 4: idempotencia | REQ-10.5 | 100 |
| Propiedad 5: corrección mueve solo su criterio | REQ-10.6 | 100 |
| Propiedad 6: cobertura total de criterios | REQ-8.2 | 100 |
| Propiedad 7: protocolo inválido → Falla | REQ-1.3 | 100 |

### Pruebas de integración

Ejecutar la función `auditar()` completa sobre:
1. El portafolio real del repositorio (estado actual).
2. Un portafolio con todos los defectos inyectados simultáneamente.
3. Un portafolio completamente limpio.

Verificar que el recuento de `Cumple` / `Falla` / `No verificado` sea coherente con los archivos de entrada.
