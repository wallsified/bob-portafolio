# Portafolio universitario - AWS re:invent Watch Party @ Playa Vicente

Plantilla de portafolio web personal con estilo tipo Linktree, pensada para estudiantes universitarios. Está hecha con HTML, CSS y JavaScript puro: **no necesita instalar nada ni conexión a internet**.

Solo tienes que llenar **un archivo** (`datos.js`) y la página se arma sola.

## Cómo usarla (5 pasos)

1. Abre el archivo `datos.js` con cualquier editor de texto.
2. Reemplaza los datos de ejemplo con los tuyos (nombre, título, estudios, experiencia, certificaciones y proyectos).
3. Guarda tu foto en la carpeta `assets/` (por ejemplo, `assets/foto.jpg`) y escribe su ruta en `persona.foto`.
4. Abre `index.html` en tu navegador con doble clic para ver el resultado.

## Modo Agente

Abre una conversación nueva con Kiro en cada caso y prueba con estos mensajes: 
- _"Ayudame a crear mi portafolio. Lee AGENTS.md primero"_. Esto hará que Kiro lea las reglas preconfiguradas y se guiará para hacerlo desde este punto. 
- _"Quiero llenar mi portafolio"_ o "_/llenar-portafolio_. Esto activará una _skill_ de Kiro para que el agente te entreviste y puedas llenar el repositorio.
- _"Quiero personalizar mi portafolio"_ o "_/personalizar-portafolio_. Esto hará que Kiro te entreviste para conocer como te gustaria cambiar el estilo de tu portafolio.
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
└── README.md      # Este archivo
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