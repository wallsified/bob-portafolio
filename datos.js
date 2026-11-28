// datos.js — ÚNICO archivo que debes editar para personalizar tu portafolio.
// Reemplaza los valores de ejemplo con tu información.
// Los campos marcados como "opcional" pueden eliminarse si no los necesitas.

"use strict";

const DATOS = {
  persona: {
    // Nombre completo que se mostrará como título principal.
    nombre: "Daniel Paredes",
    // Tu rol, carrera o frase corta que te describa profesionalmente.
    titulo: "Estudiante de Ciencias de la Computación",
    // Ruta a tu foto de perfil. Coloca la imagen en la carpeta assets/.
    foto: "assets/foto.jpg",
    // Texto breve (2–4 líneas) sobre quién eres y qué buscas.
    descripcion: "Estudiante apasionado por el cómputo en la nube y el aprendizaje tecnológico continuo. Busco oportunidades laborales en este campo para seguir creciendo y aportar en equipos colaborativos.",
    // Ciudad y país (opcional). Elimina esta línea si no quieres mostrarla.
    ubicacion: "Ciudad de México, México",
    // Botones estilo Linktree. Puedes agregar, quitar o reordenar.
    // icono: usa "linkedin", "github", "correo", "enlace", "portafolio", "cv" u otro disponible en iconos.js.
    enlaces: [
      { etiqueta: "LinkedIn", url: "https://www.linkedin.com/in/wallsified", icono: "linkedin" },
      { etiqueta: "GitHub", url: "https://github.com/wallsified", icono: "github" },
      { etiqueta: "Correo", url: "mailto:wallsified@gmail.com", icono: "correo" },
    ]
  },

  // Historia académica. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  academico: [
    {
      institucion: "Facultad de Ciencias, UNAM",
      programa: "Licenciatura en Ciencias de la Computación",
      // Formato de fecha: "AAAA-MM"
      inicio: "2024-07",
      // Usa null si todavía estás estudiando aquí; se mostrará como "Actualidad".
      fin: null,
      // Lista de logros (opcional).
      logros: ["Organizador de la comunidad estudiantil AWS Student Builder Group UNAM"]
    }
  ],

  // Experiencia profesional. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  profesional: [],

  // Certificaciones. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  certificaciones: [
    {
      nombre: "AWS Certified Cloud Practitioner",
      emisor: "Amazon Web Services",
      fecha: "2026-10",
      // Enlace de verificación (opcional).
      url: "https://www.credly.com/badges/eee16d24-391a-4b67-918e-eeb58c566ddd/public_url"
    }
  ],

  // Otros proyectos. Deja el arreglo vacío [] si no quieres mostrar esta sección.
  proyectos: [
    {
      nombre: "Pythonic Portfolio",
      descripcion: "Plantilla para crear un portafolio web personal utilizando Python y Reflex.",
      tecnologias: ["Python", "Reflex"],
      // Enlace al repositorio (opcional).
      repositorio: "https://github.com/Sudo-FCiencias/pythonic-portfolio"
    }
  ]
};
