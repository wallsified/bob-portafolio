# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Contexto no obvio para responder preguntas

- **No hay `package.json` ni herramientas de build**: el proyecto es vanilla puro. No hay `npm install`, bundlers ni transpiladores. No sugieras instalar dependencias.
- **El único archivo de validación automatizable es** `.bob/validar-datos.cjs` (Node.js, CommonJS). Se ejecuta con `node .bob/validar-datos.cjs` desde la raíz.
- **La "documentación de usuario" es `LEEME.md`** en la raíz. Las reglas técnicas para agentes están en `AGENTS.md`.
- **Las skills de Bob están en `.bob/skills/`**: `llenar-portafolio`, `personalizar-portafolio`, `revisar-portafolio`. Úsalas cuando el usuario pida llenar datos, cambiar apariencia o auditar el portafolio.
- **El portafolio funciona sin servidor**: abrir `index.html` con doble clic es suficiente. No instruyas al usuario a levantar un servidor local.
- **El color de acento real del CSS es verde azulado** (`#17766a`), no azul como sugiere el `AGENTS.md`. El `AGENTS.md` documenta el estándar esperado; `estilos.css` tiene la implementación actual.
