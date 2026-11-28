// app.js — Lee DATOS y construye la página.
// No edites este archivo para personalizar tu portafolio; usa datos.js.

"use strict";

(function () {
  const $ = (selector) => document.querySelector(selector);

  function iniciar() {
    const datos = obtenerDatos();
    if (!datos) return;

    const errores = validarDatos(datos);
    if (errores.length > 0) {
      mostrarErrores(errores);
      return;
    }

    configurarTema();
    construirCabecera(datos.persona);
    construirEnlaces(datos.persona.enlaces || []);
    construirSecciones(datos);
    construirPie(datos.persona.nombre);
  }

  function obtenerDatos() {
    if (typeof DATOS === "undefined" || !DATOS || typeof DATOS !== "object") {
      mostrarErrores(["No se encontró el objeto DATOS en datos.js."]);
      return null;
    }
    return DATOS;
  }

  function validarDatos(datos) {
    const errores = [];
    if (!datos.persona || typeof datos.persona !== "object") {
      errores.push("Falta el objeto persona en datos.js.");
      return errores;
    }
    if (!textoValido(datos.persona.nombre)) {
      errores.push("Falta el campo obligatorio persona.nombre en datos.js.");
    }
    if (!textoValido(datos.persona.titulo)) {
      errores.push("Falta el campo obligatorio persona.titulo en datos.js.");
    }
    return errores;
  }

  function mostrarErrores(errores) {
    const contenedor = $("#contenido-cabecera");
    if (!contenedor) return;
    const aviso = crearElemento("div", "aviso-error");
    aviso.setAttribute("role", "alert");
    const titulo = crearElemento("p", "aviso-error-titulo");
    titulo.textContent = "Revisa tu archivo datos.js";
    aviso.appendChild(titulo);
    const lista = crearElemento("ul", "aviso-error-lista");
    errores.forEach((mensaje) => {
      const item = crearElemento("li");
      item.textContent = mensaje;
      lista.appendChild(item);
    });
    aviso.appendChild(lista);
    contenedor.appendChild(aviso);
  }

  function textoValido(valor) {
    return typeof valor === "string" && valor.trim().length > 0;
  }

  function crearElemento(etiqueta, clase) {
    const elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    return elemento;
  }

  function crearIcono(nombre) {
    const contenedor = crearElemento("span", "icono");
    contenedor.setAttribute("aria-hidden", "true");
    const svg = (typeof ICONOS !== "undefined" && ICONOS[nombre]) ? ICONOS[nombre] : (ICONOS.enlace || "");
    // SVG proviene de constantes internas de iconos.js, no de DATOS.
    contenedor.innerHTML = svg;
    return contenedor;
  }

  function esUrlSegura(url) {
    if (!textoValido(url)) return false;
    try {
      const analizada = new URL(url, "https://ejemplo.com");
      return analizada.protocol === "https:" || analizada.protocol === "http:" || analizada.protocol === "mailto:";
    } catch (e) {
      return false;
    }
  }

  function obtenerIniciales(nombre) {
    const partes = nombre.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "?";
    const primeras = partes.slice(0, 2).map((parte) => parte[0].toUpperCase());
    return primeras.join("");
  }

  function formatearFecha(valor) {
    if (!textoValido(valor)) return "";
    const partes = valor.split("-");
    const anio = Number(partes[0]);
    const mes = Number(partes[1]);
    if (!anio || !mes) return valor;
    const fecha = new Date(anio, mes - 1, 1);
    try {
      return new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" }).format(fecha);
    } catch (e) {
      return valor;
    }
  }

  function formatearPeriodo(inicio, fin) {
    const inicioTexto = formatearFecha(inicio);
    const finTexto = fin === null ? "Actualidad" : formatearFecha(fin);
    if (inicioTexto && finTexto) return inicioTexto + " – " + finTexto;
    return inicioTexto || finTexto || "";
  }

  // ----- Tema -----
  function configurarTema() {
    const boton = $("#boton-tema");
    if (!boton) return;
    actualizarBotonTema(boton, obtenerTemaActual());
    boton.addEventListener("click", function () {
      const nuevo = obtenerTemaActual() === "oscuro" ? "claro" : "oscuro";
      document.documentElement.setAttribute("data-tema", nuevo);
      try {
        localStorage.setItem("tema", nuevo);
      } catch (e) {
        // localStorage puede fallar en file://; el tema funciona sin persistencia.
      }
      actualizarBotonTema(boton, nuevo);
    });

    try {
      const consulta = window.matchMedia("(prefers-color-scheme: dark)");
      const alCambiar = function (evento) {
        try {
          if (localStorage.getItem("tema")) return;
        } catch (e) {
          // Sin preferencia guardada, seguimos la del sistema.
        }
        const temaSistema = evento.matches ? "oscuro" : "claro";
        document.documentElement.setAttribute("data-tema", temaSistema);
        actualizarBotonTema(boton, temaSistema);
      };
      if (consulta.addEventListener) consulta.addEventListener("change", alCambiar);
    } catch (e) {
      // Si matchMedia no está disponible, no pasa nada.
    }
  }

  function obtenerTemaActual() {
    return document.documentElement.getAttribute("data-tema") === "oscuro" ? "oscuro" : "claro";
  }

  function actualizarBotonTema(boton, tema) {
    boton.replaceChildren();
    boton.appendChild(crearIcono(tema === "oscuro" ? "sol" : "luna"));
    const etiqueta = tema === "oscuro" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
    boton.setAttribute("aria-label", etiqueta);
    boton.setAttribute("title", etiqueta);
  }

  // ----- Cabecera -----
  function construirCabecera(persona) {
    const contenedor = $("#contenido-cabecera");
    if (!contenedor) return;
    document.title = persona.nombre + " — Portafolio";

    const bloque = crearElemento("div", "bloque-cabecera");

    const avatar = crearElemento("div", "avatar");
    if (textoValido(persona.foto)) {
      const imagen = crearElemento("img", "foto-perfil");
      imagen.src = persona.foto;
      imagen.alt = "Foto de " + persona.nombre;
      imagen.width = 120;
      imagen.height = 120;
      imagen.loading = "eager";
      imagen.addEventListener("error", function () {
        mostrarIniciales(avatar, persona.nombre);
      });
      avatar.appendChild(imagen);
    } else {
      mostrarIniciales(avatar, persona.nombre);
    }
    bloque.appendChild(avatar);

    const nombre = crearElemento("h1", "nombre");
    nombre.textContent = persona.nombre;
    bloque.appendChild(nombre);

    const titulo = crearElemento("p", "titulo");
    titulo.textContent = persona.titulo;
    bloque.appendChild(titulo);

    if (textoValido(persona.ubicacion)) {
      const ubicacion = crearElemento("p", "ubicacion");
      ubicacion.appendChild(crearIcono("ubicacion"));
      const textoUbicacion = crearElemento("span");
      textoUbicacion.textContent = persona.ubicacion;
      ubicacion.appendChild(textoUbicacion);
      bloque.appendChild(ubicacion);
    }

    contenedor.appendChild(bloque);
  }

  function mostrarIniciales(avatar, nombre) {
    avatar.replaceChildren();
    const iniciales = crearElemento("span", "avatar-iniciales");
    iniciales.textContent = obtenerIniciales(nombre);
    iniciales.setAttribute("aria-label", "Iniciales de " + nombre);
    avatar.appendChild(iniciales);
  }

  // ----- Enlaces -----
  function construirEnlaces(enlaces) {
    const contenedor = $("#seccion-enlaces");
    if (!contenedor || !Array.isArray(enlaces) || enlaces.length === 0) return;

    const lista = crearElemento("div", "lista-enlaces");
    enlaces.forEach((enlace) => {
      if (!enlace || !textoValido(enlace.etiqueta) || !esUrlSegura(enlace.url)) return;
      const ancla = crearElemento("a", "boton-enlace");
      ancla.href = enlace.url;
      if (enlace.url.startsWith("mailto:")) {
        // mailto no necesita abrir nueva pestaña
      } else {
        ancla.target = "_blank";
        ancla.rel = "noopener noreferrer";
      }
      ancla.appendChild(crearIcono(textoValido(enlace.icono) ? enlace.icono : "enlace"));
      const etiqueta = crearElemento("span", "boton-enlace-texto");
      etiqueta.textContent = enlace.etiqueta;
      ancla.appendChild(etiqueta);
      lista.appendChild(ancla);
    });

    if (lista.children.length > 0) {
      contenedor.appendChild(lista);
    }
  }

  // ----- Secciones -----
  function construirSecciones(datos) {
    const contenedor = $("#secciones");
    if (!contenedor) return;

    if (textoValido(datos.persona.descripcion)) {
      contenedor.appendChild(construirSeccionSobreMi(datos.persona.descripcion));
    }

    if (Array.isArray(datos.academico) && datos.academico.length > 0) {
      contenedor.appendChild(construirSeccionLista("Historia académica", datos.academico, construirElementoAcademico, true));
    }

    if (Array.isArray(datos.profesional) && datos.profesional.length > 0) {
      contenedor.appendChild(construirSeccionLista("Historia profesional", datos.profesional, construirElementoProfesional, true));
    }

    if (Array.isArray(datos.certificaciones) && datos.certificaciones.length > 0) {
      contenedor.appendChild(construirSeccionLista("Certificaciones y Reconocimientos", datos.certificaciones, construirElementoCertificacion, false));
    }

    if (Array.isArray(datos.proyectos) && datos.proyectos.length > 0) {
      contenedor.appendChild(construirSeccionLista("Otros proyectos", datos.proyectos, construirElementoProyecto, false));
    }
  }

  function construirSeccionSobreMi(descripcion) {
    const detalles = crearElemento("details", "tarjeta-seccion");
    detalles.open = true;
    const resumen = crearElemento("summary", "tarjeta-resumen");
    const titulo = crearElemento("h2", "tarjeta-titulo");
    titulo.textContent = "Sobre mí";
    resumen.appendChild(titulo);
    detalles.appendChild(resumen);

    const cuerpo = crearElemento("div", "tarjeta-cuerpo");
    const parrafo = crearElemento("p", "texto-descripcion");
    parrafo.textContent = descripcion;
    cuerpo.appendChild(parrafo);
    detalles.appendChild(cuerpo);
    return detalles;
  }

  function construirSeccionLista(tituloTexto, elementos, constructor, esLineaTiempo) {
    const detalles = crearElemento("details", "tarjeta-seccion");
    detalles.open = true;
    const resumen = crearElemento("summary", "tarjeta-resumen");
    const titulo = crearElemento("h2", "tarjeta-titulo");
    titulo.textContent = tituloTexto;
    resumen.appendChild(titulo);
    detalles.appendChild(resumen);

    const cuerpo = crearElemento("div", "tarjeta-cuerpo");
    const lista = crearElemento("div", esLineaTiempo ? "lista-elementos linea-tiempo" : "lista-elementos");
    elementos.forEach((elemento) => {
      if (!elemento || typeof elemento !== "object") return;
      const nodo = constructor(elemento);
      if (nodo) lista.appendChild(nodo);
    });
    cuerpo.appendChild(lista);
    detalles.appendChild(cuerpo);
    return detalles;
  }

  function construirElementoAcademico(item) {
    if (!textoValido(item.institucion) || !textoValido(item.programa)) return null;
    const articulo = crearElemento("article", "elemento-lista");
    articulo.appendChild(crearParrafo("elemento-titulo", item.programa));
    articulo.appendChild(crearParrafo("elemento-subtitulo", item.institucion));
    const periodo = formatearPeriodo(item.inicio, item.fin);
    if (periodo) articulo.appendChild(crearParrafo("elemento-meta", periodo));
    if (textoValido(item.promedio)) articulo.appendChild(crearParrafo("elemento-meta", "Promedio: " + item.promedio));
    if (textoValido(item.descripcion)) articulo.appendChild(crearParrafo("elemento-descripcion", item.descripcion));
    if (Array.isArray(item.logros) && item.logros.length > 0) {
      articulo.appendChild(crearListaSimple("Logros", item.logros));
    }
    return articulo;
  }

  function construirElementoProfesional(item) {
    if (!textoValido(item.organizacion) || !textoValido(item.puesto)) return null;
    const articulo = crearElemento("article", "elemento-lista");
    articulo.appendChild(crearParrafo("elemento-titulo", item.puesto));
    articulo.appendChild(crearParrafo("elemento-subtitulo", item.organizacion));
    const periodo = formatearPeriodo(item.inicio, item.fin);
    if (periodo) articulo.appendChild(crearParrafo("elemento-meta", periodo));
    if (textoValido(item.descripcion)) articulo.appendChild(crearParrafo("elemento-descripcion", item.descripcion));
    if (Array.isArray(item.tecnologias) && item.tecnologias.length > 0) {
      articulo.appendChild(crearEtiquetas(item.tecnologias));
    }
    return articulo;
  }

  function construirElementoCertificacion(item) {
    if (!textoValido(item.nombre) || !textoValido(item.emisor)) return null;
    const articulo = crearElemento("article", "elemento-lista");
    articulo.appendChild(crearParrafo("elemento-titulo", item.nombre));
    articulo.appendChild(crearParrafo("elemento-subtitulo", item.emisor));
    const fecha = formatearFecha(item.fecha);
    if (fecha) articulo.appendChild(crearParrafo("elemento-meta", fecha));
    if (textoValido(item.credencial)) articulo.appendChild(crearParrafo("elemento-meta", "Credencial: " + item.credencial));
    if (esUrlSegura(item.url)) {
      articulo.appendChild(crearEnlaceExterno("Ver credencial", item.url));
    }
    return articulo;
  }

  function construirElementoProyecto(item) {
    if (!textoValido(item.nombre) || !textoValido(item.descripcion)) return null;
    const articulo = crearElemento("article", "elemento-lista");
    articulo.appendChild(crearParrafo("elemento-titulo", item.nombre));
    articulo.appendChild(crearParrafo("elemento-descripcion", item.descripcion));
    if (Array.isArray(item.tecnologias) && item.tecnologias.length > 0) {
      articulo.appendChild(crearEtiquetas(item.tecnologias));
    }
    const enlaces = crearElemento("div", "elemento-enlaces");
    if (esUrlSegura(item.url)) enlaces.appendChild(crearEnlaceExterno("Ver proyecto", item.url));
    if (esUrlSegura(item.repositorio)) enlaces.appendChild(crearEnlaceExterno("Repositorio", item.repositorio));
    if (enlaces.children.length > 0) articulo.appendChild(enlaces);
    return articulo;
  }

  function crearParrafo(clase, texto) {
    const p = crearElemento("p", clase);
    p.textContent = texto;
    return p;
  }

  function crearListaSimple(titulo, elementos) {
    const contenedor = crearElemento("div", "elemento-logros");
    const etiqueta = crearElemento("p", "elemento-meta");
    etiqueta.textContent = titulo + ":";
    contenedor.appendChild(etiqueta);
    const lista = crearElemento("ul", "lista-simple");
    elementos.forEach((valor) => {
      if (!textoValido(valor)) return;
      const item = crearElemento("li");
      item.textContent = valor;
      lista.appendChild(item);
    });
    if (lista.children.length > 0) contenedor.appendChild(lista);
    return contenedor;
  }

  function crearEtiquetas(valores) {
    const contenedor = crearElemento("ul", "lista-etiquetas");
    valores.forEach((valor) => {
      if (!textoValido(valor)) return;
      const item = crearElemento("li", "etiqueta");
      item.textContent = valor;
      contenedor.appendChild(item);
    });
    return contenedor;
  }

  function crearEnlaceExterno(texto, url) {
    const ancla = crearElemento("a", "enlace-externo");
    ancla.href = url;
    ancla.target = "_blank";
    ancla.rel = "noopener noreferrer";
    ancla.textContent = texto;
    ancla.appendChild(crearIcono("externo"));
    return ancla;
  }

  // ----- Pie -----
  function construirPie(nombre) {
    const pie = $("#pie");
    if (!pie) return;
    const texto = crearElemento("p", "texto-pie");
    const anio = new Date().getFullYear();
    texto.textContent = "© " + anio + " " + nombre;
    pie.appendChild(texto);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
