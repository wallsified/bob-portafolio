# Portafolio universitario - Aprende a crear con IBM Bob

Plantilla de portafolio web personal con estilo tipo Linktree, pensada para estudiantes universitarios. Está hecha con HTML, CSS y JavaScript puro: **no necesita instalar nada ni conexión a internet**.

Solo tienes que llenar **un archivo** (`datos.js`) y la página se arma sola.

Para conocer como empezar a crear con IBM Bob utilizando este repositorio revisa la sección final de este archivo.

## Cómo usarla (5 pasos)

1. Abre el archivo `datos.js` con cualquier editor de texto.
2. Reemplaza los datos de ejemplo con los tuyos (nombre, título, estudios, experiencia, certificaciones y proyectos).
3. Guarda tu foto en la carpeta `assets/` (por ejemplo, `assets/foto.jpg`) y escribe su ruta en `persona.foto`.
4. Abre `index.html` en tu navegador con doble clic para ver el resultado.

## Modo Agente

Abre una conversación nueva con Bob en cada caso y prueba con estos mensajes:
- _"Ayudame a crear mi portafolio. Lee AGENTS.md primero"_. Esto hará que Bob lea las reglas preconfiguradas y se guiará para hacerlo desde este punto.
- _"Quiero llenar mi portafolio"_ o "_/llenar-portafolio_. Esto activará una _skill_ de Bob para que el agente te entreviste y puedas llenar el repositorio.
- _"Quiero personalizar mi portafolio"_ o "_/personalizar-portafolio_. Esto hará que Bob te entreviste para conocer como te gustaria cambiar el estilo de tu portafolio.
- _"Revisa mi portafolio"_ o _"/revisar-portafolio"_. Esto activará una _skill_ que comprobará que tu portafolio no tenga errores. 


## Qué contiene tu portafolio

- **Cabecera:** foto, nombre, título y ubicación.
- **Enlaces:** botones a tus redes y contacto (LinkedIn, GitHub, correo, etc.).
- **Sobre mí:** una descripción breve tuya.
- **Historia académica:** tus estudios.
- **Historia profesional:** prácticas, empleos o voluntariados.
- **Certificaciones:** cursos y certificados.
- **Otros proyectos:** proyectos personales o escolares.

Las secciones que dejes vacías **no se muestran**, así que puedes empezar con poco y completar después.

## Cómo llenar `datos.js`

Cada bloque del archivo tiene comentarios que explican sus campos. Estos son los puntos clave:

- Las fechas se escriben como `"AAAA-MM"`, por ejemplo `"2024-06"`.
- Si algo sigue en curso (tus estudios o un trabajo actual), pon `fin: null` y se mostrará como **"Actualidad"**.
- Los campos marcados como *opcional* puedes borrarlos sin problema.
- Respeta las comillas, las comas y los corchetes: si se te pasa alguno, la página no cargará.
- Los enlaces deben empezar con `https://` (o `mailto:` para correos).

### Ejemplo

```js
const DATOS = {
  persona: {
    nombre: "Ana López",
    titulo: "Estudiante de Ingeniería en Sistemas",
    foto: "assets/foto.jpg",
    descripcion: "Me apasiona el desarrollo web y la ciencia de datos.",
    enlaces: [
      { etiqueta: "GitHub", url: "https://github.com/usuario", icono: "github" }
    ]
  },
  academico: [],
  profesional: [],
  certificaciones: [],
  proyectos: []
};
```

## Iconos disponibles para los enlaces

`github`, `linkedin`, `correo`, `enlace`, `ubicacion`. Si escribes uno que no existe, se usará `enlace`.

## Modo claro y modo oscuro

La página usa el tema de tu dispositivo de forma automática. También puedes cambiarlo con el botón de sol/luna en la esquina superior derecha; el navegador recordará tu elección.

## Cambiar el color de acento

Abre `estilos.css` y modifica la variable `--color-acento` en los dos temas (claro y oscuro):

```css
:root { --color-acento: #2f5fd0; }
[data-tema="oscuro"] { --color-acento: #7aa2ff; }
```

## Estructura del proyecto

```
├── index.html     # Esqueleto de la página (no hace falta editarlo)
├── datos.js       # TU información: el único archivo que debes editar
├── app.js         # Construye la página con tus datos
├── iconos.js      # Iconos incluidos
├── estilos.css    # Estilos y temas
├── assets/        # Tu foto
├── AGENTS.md      # Guía para agentes de código
├── README.md      # Este archivo
└── .bob/
    ├── rules-agent/AGENTS.md   # Reglas para el modo Agent de Bob
    ├── rules-ask/AGENTS.md     # Reglas para el modo Ask de Bob
    ├── rules-plan/AGENTS.md    # Reglas para el modo Plan de Bob
    ├── hooks/
    │   └── revisar-al-guardar.json  # Hook que valida datos.js tras cada escritura
    ├── skills/
    │   ├── llenar-portafolio/SKILL.md
    │   ├── personalizar-portafolio/SKILL.md
    │   └── revisar-portafolio/SKILL.md
    └── validar-datos.cjs       # Validador de contrato (Node.js)
```


## Publicar tu portafolio

Como es un sitio estático, puedes publicarlo gratis, por ejemplo con **GitHub Pages**:

1. Crea un repositorio en GitHub y sube todos los archivos.
2. Ve a **Settings → Pages**.
3. En *Source*, elige la rama `main` y la carpeta raíz (`/`).
4. Guarda; en unos minutos tu portafolio estará disponible en la dirección que GitHub te indique.

## Solución de problemas

| Problema | Posible causa |
| --- | --- |
| La página sale en blanco | Hay un error de sintaxis en `datos.js` (falta una coma, comilla o corchete). Abre la consola del navegador (F12) para ver el mensaje. |
| Aparece un aviso de campo faltante | Falta `persona.nombre` o `persona.titulo` en `datos.js`. |
| No se ve mi foto | Revisa que la ruta en `persona.foto` coincida con el nombre real del archivo (incluyendo mayúsculas y extensión). Mientras tanto verás tus iniciales. |
| Una sección no aparece | Está vacía (`[]`) o no existe en `datos.js`. |
| Un enlace no aparece | La URL no es válida; debe comenzar con `https://`, `http://` o `mailto:`. |

## Notas técnicas

- JavaScript vanilla: sin frameworks, sin `npm`, sin compilación.
- Funciona sin conexión y abriendo `index.html` directamente (`file://`).
- Se ve igual en móvil y en escritorio: una sola columna centrada.
- Accesible: navegación con teclado, contraste AA y respeto a la preferencia de movimiento reducido.

Si usas un agente de código para modificar la plantilla, pídele que lea primero `AGENTS.md`.

## Cómo está construido el soporte para Bob

Este repositorio es también un ejemplo de cómo aprovechar las tres herramientas principales de configuración de Bob: **rules**, **skills** y **hooks**.

### Rules — instrucciones persistentes por modo

Las rules son archivos `AGENTS.md` dentro de `.bob/rules-<modo>/`. Bob los inyecta automáticamente en el contexto de cada conversación según el modo activo, sin que el usuario tenga que pedirlo.

```
.bob/
├── rules-agent/AGENTS.md   ← se activa en modo Agent (escribir/modificar código)
├── rules-ask/AGENTS.md     ← se activa en modo Ask (preguntas y explicaciones)
└── rules-plan/AGENTS.md    ← se activa en modo Plan (diseño y arquitectura)
```

Cada archivo contiene las reglas que son relevantes para ese modo. Por ejemplo:

- **`rules-agent`** documenta los IDs del DOM que `app.js` requiere, el orden obligatorio de los `<script>` y el comando de validación (`node .bob/validar-datos.cjs`).
- **`rules-ask`** recuerda que no hay `package.json` ni servidor, para que Bob no sugiera instalar dependencias al responder preguntas.
- **`rules-plan`** lista las restricciones arquitectónicas no negociables (sin módulos ES, sin build step, globales `DATOS` e `ICONOS`) para que cualquier plan sea compatible con el proyecto.

> Para crear tus propias rules, basta con añadir un archivo `AGENTS.md` dentro de `.bob/rules-agent/`, `.bob/rules-ask/` o `.bob/rules-plan/`. Bob lo leerá automáticamente en el modo correspondiente.

---

### Skills — flujos especializados activados por nombre

Una skill es un archivo `SKILL.md` dentro de `.bob/skills/<nombre>/`. Cuando el usuario escribe `/nombre-de-la-skill` o describe una tarea que coincide con la descripción del frontmatter, Bob carga las instrucciones de esa skill y las sigue durante la conversación.

```
.bob/skills/
├── llenar-portafolio/SKILL.md        ← entrevista al usuario y escribe datos.js
├── personalizar-portafolio/SKILL.md  ← modifica colores, anchos y títulos
└── revisar-portafolio/SKILL.md       ← audita el proyecto y genera un informe
```

Cada `SKILL.md` tiene un 'frontmatter' con dos campos:

```markdown
---
name: nombre-de-la-skill
description: Cuándo debe activarse esta skill (lo lee Bob para decidir si aplica).
---

# Instrucciones para Bob...
```

El campo `description` es el criterio de activación automática: si el usuario pide algo que encaja con esa descripción, Bob activa la skill sin que haya que escribir `/nombre`. Por ejemplo, si el usuario dice "quiero cambiar el color de mi portafolio", Bob activa `personalizar-portafolio` automáticamente.

> Para crear tu propia skill, crea la carpeta `.bob/skills/<nombre>/` y dentro un archivo `SKILL.md` con el frontmatter y las instrucciones. Las instrucciones pueden ser tan simples o detalladas como necesites: desde un párrafo hasta un protocolo paso a paso con diagramas de flujo.

---

### Hooks — comandos automáticos en respuesta a eventos

Un hook es un archivo JSON dentro de `.bob/hooks/` que ejecuta un comando de shell o hace una petición HTTP cada vez que ocurre un evento del ciclo de vida de Bob.

```
.bob/hooks/
└── revisar-al-guardar.json
```

El formato es el siguiente:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "write_file|apply_diff|search_and_replace|insert_content",
        "hooks": [
          {
            "type": "command",
            "command": "node .bob/validar-datos.cjs",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

- **`PostToolUse`** es el evento: se dispara después de que Bob usa una herramienta de escritura.
- **`matcher`** es una expresión regular contra el nombre de la herramienta. Solo se ejecuta el hook cuando coincide.
- **`type: "command"`** ejecuta el comando en la shell del proyecto. La salida estándar se añade al contexto de Bob para que pueda reaccionar a los resultados.

En este proyecto, el hook ejecuta `node .bob/validar-datos.cjs` cada vez que Bob modifica un archivo. Si `datos.js` tiene errores (fecha mal formada, URL sin protocolo, campo obligatorio ausente), el validador los imprime y Bob los ve de inmediato.

Los eventos disponibles en Bob son: `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PreCompact`, `PostCompact` y `Stop`.

> Para crear tu propio hook, crea un archivo `.json` en `.bob/hooks/` con la estructura de arriba. Puedes tener varios archivos; Bob los carga todos. Usa `type: "http"` si prefieres enviar el evento a un endpoint HTTPS en lugar de ejecutar un comando local.