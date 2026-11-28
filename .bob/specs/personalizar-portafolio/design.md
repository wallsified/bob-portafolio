# Documento de Diseño — Personalizador de Portafolio (`personalizar-portafolio`)

## Overview

La skill **personalizar-portafolio** es un componente de agente (Kiro) que guía a la persona en una entrevista de cinco bloques para modificar la apariencia y los textos de su portafolio web. Los únicos archivos que modifica son `estilos.css`, `index.html` y, opcionalmente, `app.js` (exclusivamente para el pie de página). La lógica reside en las instrucciones de la skill; no existe backend ni proceso de compilación.

La entrevista sigue un flujo lineal con una lógica de salto: si la persona dice "no sé" o "déjalo como está" en cualquier bloque, el agente lo salta sin escribir nada y avanza al siguiente. Tras completar (o saltarse) todos los bloques, el agente muestra un resumen final de cambios aplicados.

### Alcance

- **Dentro del alcance:** modificación de `--color-acento` en las variables CSS de ambos temas, atributo `open` en `<details>` de `index.html`, variable `--ancho-maximo` en `estilos.css`, texto visible de los `<summary>` en `index.html`, texto del pie en `app.js` o `index.html`.
- **Fuera del alcance:** fuentes externas, nuevas secciones, campos en `datos.js`, estructura HTML, gradientes, animaciones complejas, cambio de colores neutros (fondo, texto, borde).

### Restricciones de diseño

1. No hay servidor; el agente opera leyendo y escribiendo archivos en el workspace.
2. El portafolio usa `file://` sin módulos ES: ningún cambio introducirá `import`, `export` ni `fetch`.
3. Todo texto generado por el agente está en español.
4. Nunca se escribe un color fuera de las variables CSS en `:root` o `[data-tema="oscuro"]`.

---

## Architecture

El flujo de ejecución se divide en cinco fases secuenciales:

```mermaid
flowchart TD
    A([Persona invoca la skill]) --> B[Leer AGENTS.md, estilos.css, index.html]
    B --> C[Informar alcance en 1 frase]
    C --> D{Bloque 1: Color de acento}

    D -->|Persona proporciona color| D1[Parser de color → hex]
    D1 --> D2[Validador de contraste\nTema claro y oscuro]
    D2 -->|Cumple AA| D3[Generar CSS y escribir estilos.css]
    D2 -->|No cumple AA| D4[Proponer Variante\nexplicar por qué]
    D4 --> D5{¿Acepta variante?}
    D5 -->|Sí| D3
    D5 -->|No| D6[Mantener color actual]
    D3 & D6 --> D7[Resumen de bloque]
    D -->|"No sé / déjalo"| D7

    D7 --> E{Bloque 2: Tarjetas}
    E -->|Persona elige estados| E1[Gestor de tarjetas\nModificar atrib. open en index.html]
    E1 --> E2[Resumen de bloque]
    E -->|"No sé / déjalo"| E2

    E2 --> F{Bloque 3: Ancho}
    F -->|Valor 480–800px| F1[Actualizar --ancho-maximo\nen estilos.css]
    F1 --> F2[Resumen de bloque]
    F -->|Valor fuera de rango| F3[Explicar límites\nSugerir valor más cercano]
    F3 --> F4{¿Confirma límite?}
    F4 -->|Sí| F1
    F4 -->|No| F5[Mantener valor actual]
    F5 & F2 --> F6[Resumen de bloque]
    F -->|"No sé / déjalo"| F6

    F6 --> G{Bloque 4: Títulos}
    G -->|Persona indica nuevos títulos| G1[Reemplazar texto en summary\nen index.html]
    G1 --> G2[Resumen de bloque]
    G -->|"No sé / déjalo"| G2

    G2 --> H{Bloque 5: Pie}
    H -->|Persona quiere cambios| H1[Editar pie en app.js / index.html\nMantener año en runtime]
    H1 --> H2[Resumen de bloque]
    H -->|"No sé / déjalo"| H2

    H2 --> I[Generador de informe final]
    I --> J[Resumen_final + recargar + /revisar-portafolio]
    J --> Z([Fin de sesión])
```

---

## Components and Interfaces

### 1. Lector de contexto (`leerContexto`)

Carga el contenido de los archivos necesarios antes de iniciar la entrevista.

```
Entrada : lista de rutas relativas al workspace
Salida  : mapa { nombre_archivo → contenido_string }
```

Archivos que se leen obligatoriamente al inicio: `estilos.css`, `index.html`, `AGENTS.md`.
El archivo `app.js` se lee solo cuando se llega al Bloque 5 (pie).

---

### 2. Parser de color (`parsearColor`)

Traduce el input de color de la persona (nombre, descripción o hex) a un valor hexadecimal de 6 dígitos.

```
Entrada : descripcion_color : string   // "verde oscuro", "azul marino", "#2f5fd0"
Salida  : { hex: string, fuente: "hex_directo" | "nombre_sistema" | "descripcion" }
```

**Estrategia de traducción:**

| Tipo de entrada | Comportamiento |
|---|---|
| `#RRGGBB` o `#RGB` exacto | Validar formato y devolver en uppercase de 6 dígitos |
| Nombre de color CSS en español (rojo, azul, verde…) | Mapear al hex de referencia de la lista interna |
| Descripción libre ("verde oscuro", "morado suave") | Inferir el tono y la luminosidad; devolver un hex razonable |

El agente siempre muestra el hex inferido a la persona antes de continuar.

---

### 3. Validador de contraste (`validarContraste`)

Calcula la relación de luminancia relativa entre dos colores y verifica el cumplimiento de WCAG AA.

```
Entrada : colorTexto : string   // hex del color de texto
          colorFondo : string   // hex del color de fondo
Salida  : { relacion: number, cumpleAA: boolean }
```

**Algoritmo (WCAG 2.1):**

```
luminanciaRelativa(hex):
  [r, g, b] = extraer componentes de hex y normalizar a [0, 1]
  PARA CADA componente c:
    SI c <= 0.04045: c_lineal = c / 12.92
    SINO: c_lineal = ((c + 0.055) / 1.055) ^ 2.4
  RETORNAR 0.2126 * r_lineal + 0.7152 * g_lineal + 0.0722 * b_lineal

relacionContraste(color1, color2):
  L1 = luminanciaRelativa(color1)
  L2 = luminanciaRelativa(color2)
  mayor = MAX(L1, L2)
  menor = MIN(L1, L2)
  RETORNAR (mayor + 0.05) / (menor + 0.05)

cumpleAA(relacion):
  RETORNAR relacion >= 4.5
```

**Pares verificados para el color de acento:**

| Tema  | Par de colores verificado |
|-------|---------------------------|
| Claro | `--color-acento` sobre `--color-superficie` (#ffffff) |
| Claro | `--color-acento-texto` (#ffffff) sobre `--color-acento` |
| Oscuro | `--color-acento` (versión oscuro) sobre `--color-superficie` oscuro (#181d26) |
| Oscuro | `--color-acento-texto` (#0f1319) sobre `--color-acento` (versión oscuro) |

**Generación de Variante:**

```
generarVariante(hex, aumentarOscuridad: boolean):
  [h, s, l] = hex_a_hsl(hex)
  SI aumentarOscuridad: l = MAX(0, l - 0.10)
  SINO: l = MIN(1, l + 0.10)
  RETORNAR hsl_a_hex(h, s, l)
```

El agente prueba variantes en pasos de 10% de luminosidad hasta encontrar una que cumpla AA, con un máximo de 5 intentos. Si no hay variante posible en ese rango, lo comunica.

---

### 4. Generador de CSS (`generarCss`)

Produce el texto de las reglas CSS modificadas para escribir en `estilos.css`.

```
Entrada : tipo_cambio : "acento" | "ancho"
          valor       : string   // hex o valor de ancho
Salida  : texto_css   : string   // fragmento listo para reemplazar en el archivo
```

**Para cambio de acento:**

Localiza los bloques `:root { ... }` y `[data-tema="oscuro"] { ... }` en el contenido del archivo y reemplaza únicamente la línea que contiene `--color-acento:`. No toca ninguna otra línea dentro de esos bloques.

**Para cambio de ancho:**

Localiza la declaración `--ancho-maximo:` dentro de `:root { ... }`. Si no existe, la agrega como primera variable del bloque. Luego verifica que el contenedor principal use `max-width: var(--ancho-maximo)` o equivalente; si no, agrega la referencia.

---

### 5. Gestor de estado de tarjetas (`gestionarTarjetas`)

Modifica el atributo `open` de los elementos `<details>` en `index.html`.

```
Entrada : contenido_html : string        // texto completo del archivo
          configuracion  : { [id_seccion: string]: boolean }  // true = abierta
Salida  : contenido_html_modificado : string
```

**Estrategia:**

```
PARA CADA sección EN configuracion:
  Encontrar el <details> cuyo <summary> contiene el título de esa sección
  SI configuracion[seccion] === true Y <details> NO tiene atrib. `open`:
    Agregar atrib. `open` al tag de apertura <details>
  SI configuracion[seccion] === false Y <details> TIENE atrib. `open`:
    Eliminar el atrib. `open` del tag de apertura <details>
  Mantener intacto el resto del tag y su contenido
```

**Secciones reconocidas** (mapeadas por texto del `<summary>`):

| Texto del summary (valor por defecto) | ID de referencia |
|---------------------------------------|------------------|
| "Sobre mí" | `sec-sobre-mi` |
| "Historia académica" | `sec-academico` |
| "Historia profesional" | `sec-profesional` |
| "Certificaciones" | `sec-certificaciones` |
| "Otros proyectos" | `sec-proyectos` |

Si el texto del `<summary>` fue renombrado, el gestor lo busca por el atributo `id` del `<details>`.

---

### 6. Generador del informe final (`generarResumenFinal`)

Construye el Resumen_final a partir del registro de cambios acumulados durante la sesión.

```
Entrada : registroCambios : CambioAplicado[]
Salida  : texto_resumen   : string   // lista markdown de puntos
```

Solo lista los bloques que tuvieron al menos un cambio efectivo. Los bloques saltados o sin cambios no se mencionan.

---

## Data Models

### `CambioAplicado`

```typescript
interface CambioAplicado {
  bloque     : "acento" | "tarjetas" | "ancho" | "titulos" | "pie";
  descripcion: string;   // texto en español para el Resumen_final
  archivoMod : string;   // "estilos.css" | "index.html" | "app.js"
}
```

### `EstadoSesion`

```typescript
interface EstadoSesion {
  bloqueActual   : "acento" | "tarjetas" | "ancho" | "titulos" | "pie" | "cierre";
  cambiosAplicados: CambioAplicado[];
  colorAcento    : { claro: string; oscuro: string } | null;  // hex actuales
  anchoMaximo    : string | null;                             // px actual
  titulosSesion  : { [idSeccion: string]: string };           // títulos actuales
  textosPie      : string | null;                             // texto actual del pie
}
```

### `ResultadoContraste`

```typescript
interface ResultadoContraste {
  par           : string;    // descripción del par verificado
  relacion      : number;    // ratio calculado (e.g. 5.23)
  cumpleAA      : boolean;
  variante?     : string;    // hex de la variante si no cumple
}
```

### `ConfiguracionTarjetas`

```typescript
interface ConfiguracionTarjetas {
  [idSeccion: string]: boolean;   // true = abierta al cargar
}
```

### Lista de bloques y archivos modificados

| Bloque | Archivo principal | Archivo secundario |
|--------|-------------------|--------------------|
| Acento | `estilos.css` | — |
| Tarjetas | `index.html` | — |
| Ancho | `estilos.css` | — |
| Títulos | `index.html` | — |
| Pie | `app.js` | `index.html` (si aplica) |

---

## Correctness Properties

*Una propiedad es una garantía que debe cumplirse en todas las ejecuciones válidas del sistema. Sirven como puente entre los requisitos en lenguaje natural y la verificación automática del comportamiento.*

### Property 1: Ningún acento inaccesible se escribe

*Para todo* color de acento que el Agente aplica a `estilos.css`, la función `validarContraste()` debe haber confirmado relación ≥ 4.5:1 entre `--color-acento-texto` y el nuevo `--color-acento`, en ambos temas, antes de la escritura.

**Validates: Requirements 10.1, 3.3, 3.4, 3.5**

---

### Property 2: El ancho final siempre está en rango

*Para todo* valor de ancho escrito en `--ancho-maximo`, la función `validarAncho()` debe confirmar que el valor en píxeles está en el intervalo cerrado [480, 800].

**Validates: Requirements 10.2, 5.2, 5.3**

---

### Property 3: La abstención no muta archivos

*Para todo* bloque en que la Persona responda "no sé" o equivalente, el contenido de los archivos del workspace DEBE ser byte a byte idéntico al anterior a la pregunta de ese bloque.

**Validates: Requirements 10.3, 2.5**

---

### Property 4: Aislamiento del alcance

*Para toda* sesión completa de la skill, los archivos `datos.js`, `iconos.js` y cualquier otro fuera del alcance declarado DEBEN permanecer sin modificaciones.

**Validates: Requirements 10.4, 8.2**

---

### Property 5: Sin títulos vacíos ni en otro idioma

*Para todo* título aplicado por el Agente en un `<summary>`, la cadena resultante DEBE ser no vacía y consistir únicamente en caracteres del español (letras, diacríticos, espacios, signos de puntuación); no puede ser una cadena vacía ni contener palabras en inglés como texto principal.

**Validates: Requirements 10.5, 6.2, 6.3**

---

### Property 6: Año nunca fijo

*Para toda* modificación del pie de página, el año mostrado DEBE provenir de una expresión calculada en runtime (patrón `getFullYear()` o equivalente). La cadena del año en curso como literal numérico fijo NO debe aparecer en las líneas de código del pie en `app.js` ni en `index.html`.

**Validates: Requirements 10.6, 7.3**

---

### Property 7: Colores solo en variables CSS

*Para toda* ejecución de la skill que modifique el color de acento, el `estilos.css` resultante NO debe contener ningún valor de color (`#RRGGBB`, `rgb(`, `hsl(`) fuera de los bloques `:root { ... }` y `[data-tema="oscuro"] { ... }`.

**Validates: Requirements 10.7, 3.6, 8.1**

---

## Error Handling

| Situación | Comportamiento |
|---|---|
| Hex inválido (formato incorrecto) | El Parser solicita el color de nuevo, explica el formato `#RRGGBB` |
| Ninguna variante cumple AA en 5 intentos | El Agente informa que no encontró variante accesible y mantiene el color actual |
| `estilos.css` no contiene `--color-acento` | El Agente lo crea dentro de `:root` y `[data-tema="oscuro"]` siguiendo el esquema de `AGENTS.md` |
| `estilos.css` no contiene `--ancho-maximo` | El Agente la crea como primera declaración de `:root` y actualiza el contenedor principal |
| `<details>` no encontrado por id | El Agente alerta a la Persona que no pudo localizar esa sección y la omite del cambio |
| `app.js` no contiene construcción del pie | El Agente notifica a la Persona que el pie no sigue la estructura esperada y omite el cambio con una explicación |
| Persona proporciona título vacío | El Agente rechaza el cambio y solicita un título no vacío |

---

## Testing Strategy

### Pruebas unitarias (basadas en ejemplos)

Verifican el comportamiento con entradas concretas y cubren la lógica de cada función individual.

| Función | Casos de prueba clave |
|---|---|
| `parsearColor` | Nombre CSS en español; descripción libre; hex válido; hex inválido |
| `luminanciaRelativa` | Negro (#000000) → 0.0; blanco (#ffffff) → 1.0; azul por defecto (#2f5fd0) |
| `relacionContraste` | Blanco/negro → 21; par con relación exactamente 4.5; par por debajo de 4.5 |
| `generarVariante` | Variante más oscura acumula diferencia de 10% en L; variante más clara también; límites a 0% y 100% |
| `generarCss` (acento) | `:root` con `--color-acento` existente → solo esa línea cambia; sin la variable → se crea |
| `generarCss` (ancho) | `--ancho-maximo` existente → se reemplaza; inexistente → se crea y se referencia |
| `gestionarTarjetas` | Sección cerrada que se abre; sección abierta que se cierra; sección no afectada → sin cambios |
| `generarResumenFinal` | 0 cambios → lista vacía; 3 cambios en distintos bloques → 3 puntos; bloques saltados no mencionados |

### Pruebas basadas en propiedades (PBT)

La biblioteca a usar es **fast-check** (TypeScript/JavaScript). Cada prueba se configura con un mínimo de **100 iteraciones**.

Las propiedades 1 a 7 del apartado anterior se implementan cada una como una prueba PBT independiente, usando generadores de entradas aleatorias.

#### Generadores necesarios

```
generarHexValido()           → cadena hex de 6 dígitos aleatoria
generarHexInvalido()         → cadena que no cumple el formato hex
generarColorDescripcion()    → nombre o descripción de color en español
generarValorAncho(enRango)   → número entre 480–800 (enRango=true) o fuera (false)
generarRespuestaAbstencion() → "no sé" | "déjalo como está" | "sin cambios" | "pasa" | "siguiente"
generarTitulo()              → cadena no vacía de texto en español
generarTituloVacio()         → cadena vacía ""
```

**Etiqueta de cada prueba PBT:**

```
// Feature: personalizar-portafolio, Propiedad N: <texto de la propiedad>
```

Ejemplo para Propiedad 1:

```javascript
// Feature: personalizar-portafolio, Propiedad 1: Ningún acento inaccesible se escribe
fc.assert(
  fc.property(
    generarHexValido(),
    (hex) => {
      const { hex: hexAplicado } = simularBloquAcento(hex, fondoClaro, fondoOscuro);
      const contrastes = verificarContrastesAcento(hexAplicado);
      return contrastes.every(c => c.cumpleAA);
    }
  ),
  { numRuns: 100 }
);
```

#### Resumen de cobertura por prueba

| Prueba PBT | Propiedad | Iteraciones mínimas |
|---|---|---|
| Propiedad 1: ningún acento inaccesible | REQ-10.1 | 100 |
| Propiedad 2: ancho siempre en rango | REQ-10.2 | 100 |
| Propiedad 3: abstención no muta archivos | REQ-10.3 | 100 |
| Propiedad 4: aislamiento del alcance | REQ-10.4 | 100 |
| Propiedad 5: sin títulos vacíos | REQ-10.5 | 100 |
| Propiedad 6: año nunca fijo | REQ-10.6 | 100 |
| Propiedad 7: colores solo en variables | REQ-10.7 | 100 |

### Pruebas de integración

Ejecutar el flujo completo de la skill sobre:
1. El portafolio real del repositorio (estado actual).
2. Un portafolio con `estilos.css` sin las variables de acento ni ancho (caso de creación).
3. Una sesión donde todos los bloques se saltan.
4. Una sesión con cambios en los cinco bloques consecutivos.

Verificar que los archivos resultantes son JavaScript/CSS válidos, cumplen Contraste_AA y no modifican archivos fuera del alcance.
