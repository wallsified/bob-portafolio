# AGENTS.md — Portafolio universitario estilo Linktree

Este archivo guía a cualquier agente de código que trabaje en este repositorio. Léelo completo antes de modificar nada.

## 1. Propósito

Plantilla de portafolio web personal para **estudiantes universitarios**, con la apariencia de una página tipo Linktree: una sola columna centrada, con foto, nombre, título y una lista de tarjetas/botones.

**Principio central:** la persona que use la plantilla **solo edita un archivo (`datos.js`)**. Todo lo demás (HTML, CSS, JS) lee esos datos y construye la página. Nadie debería tener que tocar el código para llenar su portafolio.

## 2. Reglas no negociables

1. **JavaScript vanilla.** Sin frameworks, sin librerías, sin `npm`, sin paso de compilación, sin bundlers.
2. **Cero dependencias externas y cero conexión.** Nada de CDN, Google Fonts, iconos remotos, analíticas ni `fetch` a servicios externos. Todo debe funcionar sin internet.
3. **Debe funcionar abriendo `index.html` con doble clic (protocolo `file://`).** Por eso:
   - Los datos viven en `datos.js` y se cargan con una etiqueta `<script>` clásica que asigna una variable global. **No** uses `fetch('datos.json')` ni `import`/`export` (módulos ES): ambos fallan en `file://` por restricciones de CORS.
   - Los scripts se cargan con `<script src="...">` normales (sin `type="module"`), en este orden: `datos.js`, `iconos.js`, `app.js`.
4. **Todo en español:** la interfaz, los textos, los comentarios, los nombres de variables, funciones, clases CSS, archivos y mensajes de consola. El atributo `lang` del HTML es `es`.
5. **Mismo diseño en móvil y escritorio.** No hay un diseño "de escritorio" distinto del "móvil" (ver sección 7).
6. **Modo claro y modo oscuro** obligatorios (ver sección 6).
7. **Un solo archivo de datos.** Si necesitas un dato nuevo para la página, agrégalo a `datos.js` y documéntalo; nunca lo escribas fijo en el HTML o en `app.js`.

## 3. Estructura de archivos

```
/
├── index.html        # Esqueleto semántico; sin contenido personal
├── datos.js          # ÚNICO archivo que edita la persona usuaria
├── app.js            # Lee DATOS y construye la página
├── iconos.js         # Iconos SVG en línea (objeto ICONOS)
├── estilos.css       # Estilos, variables de tema y diseño
├── assets/
│   └── foto.jpg      # Foto de perfil (ruta configurable en datos.js)
├── AGENTS.md         # Este archivo
└── LEEME.md          # Guía breve para quien llena el portafolio
```

No agregues carpetas ni archivos fuera de esta estructura sin una razón clara.

## 4. Contrato de datos (`datos.js`)

`datos.js` define una constante global `DATOS`. Este es el contrato; `app.js` debe respetarlo exactamente.

```js
const DATOS = {
  persona: {
    nombre: "Nombre Apellido",
    titulo: "Estudiante de Ingeniería en Sistemas",
    foto: "assets/foto.jpg",
    descripcion: "Texto breve (2–4 líneas) sobre quién eres y qué buscas.",
    ubicacion: "Ciudad, País",            // opcional
    enlaces: [                             // botones estilo Linktree
      { etiqueta: "LinkedIn", url: "https://...", icono: "linkedin" },
      { etiqueta: "GitHub",   url: "https://...", icono: "github" },
      { etiqueta: "Correo",   url: "mailto:correo@ejemplo.com", icono: "correo" }
    ]
  },

  academico: [
    {
      institucion: "Universidad Ejemplo",
      programa: "Licenciatura en ...",
      inicio: "2022-08",                   // formato AAAA-MM
      fin: null,                           // null = "Actualidad"
      promedio: "9.2",                     // opcional
      descripcion: "Opcional.",
      logros: ["Opcional", "Lista de logros"]
    }
  ],

  profesional: [
    {
      organizacion: "Empresa u organización",
      puesto: "Practicante de desarrollo",
      inicio: "2024-06",
      fin: "2024-12",
      descripcion: "Qué hiciste y qué lograste.",
      tecnologias: ["JavaScript", "SQL"]   // opcional
    }
  ],

  certificaciones: [
    {
      nombre: "Nombre de la certificación",
      emisor: "Quien la emite",
      fecha: "2024-03",
      url: "https://...",                  // opcional, enlace de verificación
      credencial: "ID-123"                 // opcional
    }
  ],

  proyectos: [
    {
      nombre: "Nombre del proyecto",
      descripcion: "Qué hace y por qué importa.",
      tecnologias: ["HTML", "CSS", "JS"],
      url: "https://...",                  // opcional, demo
      repositorio: "https://..."           // opcional
    }
  ]
};
```

### Reglas del contrato

- Los campos marcados como "opcional" pueden omitirse; la interfaz no debe dejar huecos ni textos vacíos.
- Las **secciones vacías o ausentes no se muestran** (ni su título). Si `certificaciones` es `[]`, no aparece "Certificaciones".
- Las fechas se escriben `"AAAA-MM"` en los datos y se muestran en español con `Intl.DateTimeFormat('es-MX', ...)` (viene en el navegador, funciona sin internet). `fin: null` se muestra como **"Actualidad"**.
- Si falta `persona.foto` o la imagen no carga, se muestra un avatar con las **iniciales** del nombre (generadas con JS/CSS, sin imágenes externas).
- Si un valor obligatorio falta (`persona.nombre`, `persona.titulo`), `app.js` muestra un aviso visible y claro en español indicando qué campo falta de `datos.js`, en lugar de romperse en silencio.
- Orden: se respeta el orden en que la persona escribió los elementos del arreglo. No reordenes automáticamente.

## 5. Secciones de la página

Orden fijo, de arriba hacia abajo:

1. **Cabecera:** foto circular, nombre, título, ubicación (si existe).
2. **Enlaces:** botones de ancho completo estilo Linktree (`persona.enlaces`), con icono + etiqueta.
3. **Sobre mí:** `persona.descripcion`.
4. **Historia académica:** `academico`.
5. **Historia profesional:** `profesional`.
6. **Certificaciones:** `certificaciones`.
7. **Otros proyectos:** `proyectos`.
8. **Pie:** línea discreta con el año actual y el nombre de la persona.

Las secciones 3 a 7 son **tarjetas desplegables** construidas con `<details>`/`<summary>` (accesibles de forma nativa, sin JS adicional). "Sobre mí" inicia abierta; las demás, cerradas. Dentro de cada tarjeta, los elementos se presentan como una lista vertical (línea de tiempo simple para académico y profesional).

Los enlaces externos usan `target="_blank"` con `rel="noopener noreferrer"`.

## 6. Diseño y temas

### Estilo visual
Sobrio, limpio y académico: apropiado para un entorno universitario y profesional, sin ser aburrido.

- Tipografía: **solo fuentes del sistema** (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`). Títulos con peso 600–700.
- Esquinas redondeadas moderadas (8–14 px), sombras suaves, mucho espacio en blanco.
- Un único color de acento (por defecto un azul o verde azulado sobrio), definido como variable para cambiarlo fácilmente.
- Transiciones breves (150–250 ms) en hover/foco/cambio de tema. Respeta `prefers-reduced-motion`: si está activo, elimina animaciones.
- Sin imágenes decorativas pesadas, sin gradientes llamativos, sin emojis como sustituto de iconos.

### Variables CSS
Todos los colores salen de variables en `:root` (tema claro) y se sobrescriben en `[data-tema="oscuro"]`:

```css
:root {
  --color-fondo: #f6f7f9;
  --color-superficie: #ffffff;
  --color-texto: #1b1f27;
  --color-texto-suave: #5a6270;
  --color-borde: #dfe3ea;
  --color-acento: #2f5fd0;
  --color-acento-texto: #ffffff;
}
[data-tema="oscuro"] {
  --color-fondo: #0f1319;
  --color-superficie: #181d26;
  --color-texto: #e8ebf0;
  --color-texto-suave: #9aa3b2;
  --color-borde: #2a313d;
  --color-acento: #7aa2ff;
  --color-acento-texto: #0f1319;
}
```

No escribas colores fijos fuera de estas variables. Verifica contraste mínimo **WCAG AA** (4.5:1 para texto) en ambos temas.

### Comportamiento del tema
- Al primer ingreso, usa `prefers-color-scheme` del sistema.
- Un botón visible (arriba a la derecha, con icono de sol/luna y `aria-label` en español) alterna entre claro y oscuro.
- La elección se guarda en `localStorage` **dentro de `try/catch`** (en `file://` algunos navegadores lo bloquean); si falla, la página sigue funcionando sin recordar la preferencia.
- Aplica el tema con un pequeño script **en el `<head>`** antes de pintar, para evitar el parpadeo del tema equivocado.
- Incluye `<meta name="color-scheme" content="light dark">`.

## 7. Diseño responsivo (misma vista en móvil y escritorio)

La página es **una sola columna centrada**, con ancho máximo de ~`640px` y márgenes laterales de `16px`. En escritorio se ve exactamente igual que en móvil, solo con márgenes mayores a los lados.

- Prohibido cambiar la estructura con `@media` (nada de rejillas de varias columnas, barras laterales ni menús distintos por tamaño de pantalla). Solo se permiten ajustes menores de espaciado.
- Usa `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Unidades relativas (`rem`, `%`, `clamp()`); sin anchos fijos en píxeles que provoquen desplazamiento horizontal.
- Áreas táctiles de al menos **44×44 px** para botones y enlaces.
- Textos largos deben ajustarse (`overflow-wrap: anywhere`); nunca debe aparecer scroll horizontal, de 320 px de ancho en adelante.

## 8. Accesibilidad

- HTML semántico: `<header>`, `<main>`, `<section>`, `<footer>`, un solo `<h1>` (el nombre) y jerarquía de encabezados correcta.
- Texto alternativo en la foto (`alt="Foto de {nombre}"`); los iconos decorativos llevan `aria-hidden="true"`.
- Todo es operable con teclado, con un indicador de foco visible (`:focus-visible`).
- Enlace "Saltar al contenido" al inicio, visible solo al recibir foco.
- Nunca transmitas información solo con color.

## 9. Convenciones de código

- Código **en español**: `construirCabecera()`, `alternarTema()`, `formatearPeriodo()`, `esUrlSegura()`. Clases CSS en español con guiones (`.tarjeta-seccion`, `.boton-enlace`).
- Comentarios en español, breves, que expliquen el *por qué* y no el *qué*.
- JavaScript moderno compatible con navegadores actuales (`const`/`let`, funciones flecha, plantillas de texto), en **modo estricto** (`"use strict";`). Sin dependencias, sin transpilar.
- Funciones pequeñas y de una sola responsabilidad: una función por sección (`construirAcademico(datos)`, etc.) y un `iniciar()` que las orquesta al cargar el DOM.
- Los iconos son SVG en línea definidos en `iconos.js` (objeto `ICONOS` con claves como `github`, `linkedin`, `correo`, `enlace`, `sol`, `luna`, `ubicacion`). Si una clave de icono no existe, usa `enlace` como respaldo.

## 10. Seguridad

Los datos los escribe una persona y se inyectan en la página; trátalos como no confiables.

- **Nunca uses `innerHTML` con datos de `DATOS`.** Crea nodos con `document.createElement` y asigna `textContent`.
- Valida las URLs antes de usarlas en `href`: solo se aceptan los protocolos `https:`, `http:` y `mailto:`. Descarta cualquier otro (por ejemplo `javascript:`) y omite ese enlace.
- No uses `eval`, `new Function` ni atributos de evento en línea (`onclick="..."`).

## 11. Qué hacer y qué no

**Sí:**
- Mantén `datos.js` simple, con comentarios que expliquen cada campo en español y valores de ejemplo claros para sobrescribir.
- Mantén `LEEME.md` actualizado con instrucciones paso a paso de 5 líneas: (1) abrir `datos.js`, (2) reemplazar los ejemplos, (3) poner la foto en `assets/`, (4) abrir `index.html`, (5) publicar (opcional, p. ej. GitHub Pages).
- Prueba cambios con datos completos, con datos mínimos (solo nombre y título) y con secciones vacías.

**No:**
- No agregues dependencias, CDN, fuentes remotas ni rastreadores.
- No hagas que la plantilla requiera un servidor local.
- No pongas contenido personal real en `index.html`, `app.js` ni `estilos.css`.
- No dupliques información entre archivos.
- No añadas funciones fuera del alcance (blog, formulario de contacto, panel de administración, multiidioma) sin que se pida explícitamente.

## 12. Criterios de aceptación

Antes de dar una tarea por terminada, verifica:

- [ ] Abrir `index.html` con doble clic muestra la página completa, sin conexión y sin errores en consola.
- [ ] Editar solo `datos.js` cambia todo el contenido visible.
- [ ] Las secciones vacías o ausentes no aparecen; los campos opcionales ausentes no dejan huecos.
- [ ] Modo claro y oscuro funcionan, respetan la preferencia del sistema y se pueden alternar manualmente.
- [ ] La vista es idéntica en estructura a 320 px, 390 px, 768 px y 1440 px, sin scroll horizontal.
- [ ] Todo el texto de interfaz, código, comentarios y nombres está en español.
- [ ] No hay ninguna petición de red ni referencia a recursos externos.
- [ ] Navegación completa con teclado y contraste AA en ambos temas.
- [ ] No se usa `innerHTML` con datos de la persona y las URLs están validadas.