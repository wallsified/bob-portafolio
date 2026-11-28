// datos.js — ÚNICO archivo que debes editar para personalizar tu portafolio.
// Reemplaza los valores de ejemplo con tu información.
// Los campos marcados como "opcional" pueden eliminarse si no los necesitas.

"use strict";

const DATOS = {
  persona: {
    // Nombre completo que se mostrará como título principal.
    nombre: "Ana García López",
    // Tu rol, carrera o frase corta que te describa profesionalmente.
    titulo: "Estudiante de Ingeniería en Sistemas Computacionales",
    // Ruta a tu foto de perfil. Coloca la imagen en la carpeta assets/.
    foto: "assets/foto.jpg",
    // Texto breve (2–4 líneas) sobre quién eres y qué buscas.
    descripcion: "Estudiante de ingeniería apasionada por el desarrollo web y la inteligencia artificial. Busco oportunidades de prácticas profesionales donde pueda aplicar mis conocimientos y seguir creciendo en un equipo colaborativo.",
    // Ciudad y país (opcional). Elimina esta línea si no quieres mostrarla.
    ubicacion: "Guadalajara, México",
    // Botones estilo Linktree. Puedes agregar, quitar o reordenar.
    // icono: usa "linkedin", "github", "correo", "enlace", "portafolio", "cv" u otro disponible en iconos.js.
    enlaces: [
      { etiqueta: "LinkedIn", url: "https://www.linkedin.com/in/ana-garcia-lopez", icono: "linkedin" },
      { etiqueta: "GitHub", url: "https://github.com/ana-garcia-lopez", icono: "github" },
      { etiqueta: "Correo", url: "mailto:ana.garcia@correo.com", icono: "correo" }
    ]
  },

  // Historia académica. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  academico: [
    {
      institucion: "Instituto Tecnológico de Guadalajara",
      programa: "Ingeniería en Sistemas Computacionales",
      // Formato de fecha: "AAAA-MM"
      inicio: "2022-08",
      // Usa null si todavía estás estudiando aquí; se mostrará como "Actualidad".
      fin: null,
      promedio: "9.1",
      descripcion: "Especialización en desarrollo de software y bases de datos.",
      // Lista de logros (opcional).
      logros: ["Primer lugar en hackathon universitario 2024", "Representante estudiantil ante el consejo académico"]
    }
  ],

  // Experiencia profesional. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  profesional: [
    {
      organizacion: "Startup TechMX",
      puesto: "Desarrolladora web (prácticas)",
      inicio: "2024-06",
      fin: "2024-12",
      descripcion: "Desarrollé interfaces de usuario con React y mantuve APIs REST en Node.js, reduciendo el tiempo de respuesta de la aplicación principal en un 20 %.",
      tecnologias: ["React", "Node.js", "PostgreSQL"]
    }
  ],

  // Certificaciones. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  certificaciones: [
    {
      nombre: "AWS Certified Cloud Practitioner",
      emisor: "Amazon Web Services",
      fecha: "2024-09",
      // Enlace de verificación (opcional).
      url: "https://www.credly.com/badges/abc12345-demo-credencial"
    },
    {
      nombre: "Responsive Web Design",
      emisor: "freeCodeCamp",
      fecha: "2023-11"
    }
  ],

  // Otros proyectos. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  proyectos: [
    {
      nombre: "Agenda de tareas colaborativa",
      descripcion: "Aplicación web para gestión de tareas en equipo con autenticación, tableros Kanban y notificaciones en tiempo real.",
      tecnologias: ["React", "Firebase", "CSS"],
      repositorio: "https://github.com/ana-garcia-lopez/agenda-colaborativa"
    },
    {
      nombre: "Clasificador de residuos con IA",
      descripcion: "Modelo de visión artificial entrenado para identificar el tipo de residuo en una fotografía y orientar al usuario sobre cómo desecharlo correctamente.",
      tecnologias: ["Python", "TensorFlow", "OpenCV"],
      repositorio: "https://github.com/ana-garcia-lopez/clasificador-residuos"
    }
  ]
};
