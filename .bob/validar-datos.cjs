// Script temporal de validación del contrato de datos.js
const vm = require("vm");
const fs = require("fs");
const src = fs.readFileSync("datos.js", "utf8");
const parchado = src.replace('"use strict";', "").replace("const DATOS", "var DATOS");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(parchado, ctx);
const D = ctx.DATOS;
let problemas = 0;

if (!D.persona || !D.persona.nombre || !D.persona.titulo) {
  console.warn("Faltan campos obligatorios: persona.nombre o persona.titulo");
  problemas++;
}

const s = JSON.stringify(D);
const ficticios = ["Mariana", "López García", "Universidad Nacional Ejemplo", "Laboratorio de Innovación Digital", "Centro de Bachillerato Tecnológico Ejemplo", "tu-usuario", "tu-correo@ejemplo.com", "Plataforma de aprendizaje Ejemplo", "Instituto Ejemplo", "ejemplo.com"];
ficticios.forEach(f => {
  if (s.includes(f)) { console.warn("Dato ficticio restante:", f); problemas++; }
});

const esUrlValida = u => u && /^(https?:|mailto:)/.test(u);
(D.persona.enlaces || []).forEach((e, i) => {
  if (!esUrlValida(e.url)) { console.warn("persona.enlaces[" + i + "].url inválida:", e.url); problemas++; }
});
(D.certificaciones || []).forEach((e, i) => {
  if (e.url && !esUrlValida(e.url)) { console.warn("certificaciones[" + i + "].url inválida:", e.url); problemas++; }
});
(D.proyectos || []).forEach((e, i) => {
  if (e.url && !esUrlValida(e.url)) { console.warn("proyectos[" + i + "].url inválida:", e.url); problemas++; }
  if (e.repositorio && !esUrlValida(e.repositorio)) { console.warn("proyectos[" + i + "].repositorio inválido:", e.repositorio); problemas++; }
});

const fechaOk = v => v === null || /^\d{4}-\d{2}$/.test(v);
["academico", "profesional"].forEach(sec => {
  (D[sec] || []).forEach((e, i) => {
    if (!fechaOk(e.inicio)) { console.warn(sec + "[" + i + "].inicio formato incorrecto:", e.inicio); problemas++; }
    if (!fechaOk(e.fin)) { console.warn(sec + "[" + i + "].fin formato incorrecto:", e.fin); problemas++; }
  });
});
(D.certificaciones || []).forEach((e, i) => {
  if (e.fecha && !/^\d{4}-\d{2}$/.test(e.fecha)) { console.warn("certificaciones[" + i + "].fecha formato incorrecto:", e.fecha); problemas++; }
});

if (problemas === 0) console.log("datos.js correcto");
