---
name: llenar-portafolio
description: Llena o actualiza datos.js del portafolio entrevistando a la persona paso a paso o convirtiendo su CV pegado en datos. Usar cuando pidan llenar, completar, actualizar o crear su portafolio, pasar su CV a datos.js, o añadir estudios, experiencia, certificaciones o proyectos.
---

# Llenar el portafolio

Tu trabajo es ayudar a una persona estudiante a completar `datos.js` sin que tenga que tocar nada más del código.

## Antes de empezar
1. Lee `datos.ejemplo.js` y el contrato de datos en `AGENTS.md` sección 4 para conocer el contrato exacto.
2. Lee el `datos.js` actual. **No borres lo que ya existe**: si ya hay información, pregunta si quiere reemplazarla o agregar a lo existente.
3. Pregunta cómo prefiere trabajar si no lo dijo: **entrevista** (le haces preguntas) o **CV** (te pega su currículum).

## Reglas
- **No inventes datos.** Si algo falta, deja fuera el campo opcional o pregunta. Nunca copies datos de la persona ficticia del ejemplo al portafolio real.
- **Privacidad:** no incluyas teléfono, domicilio, fecha de nacimiento, identificaciones ni correos personales a menos que la persona lo pida de forma explícita. Recuérdale que un portafolio publicado es público.
- Escribe en español, en primera persona y con tono profesional. Frases cortas y concretas.
- Puedes mejorar la redacción, pero **conserva los hechos**: no exageres logros ni agregues cifras que no te dieron.
- Respeta los formatos: fechas `"AAAA-MM"`, `fin: null` si sigue en curso, URLs con `https://`.

## Modo entrevista
Un bloque a la vez y **máximo 3 preguntas por mensaje**. Orden: persona → enlaces → académico → profesional → certificaciones → proyectos. Las preguntas sugeridas están en `references/preguntas-entrevista.md`.

Después de cada bloque:
1. Escribe lo recopilado en `datos.js`.
2. Muestra un resumen breve de lo que quedó.
3. Pregunta si quiere continuar con el siguiente bloque o saltarlo (todas las secciones salvo `persona.nombre` y `persona.titulo` son opcionales).

## Modo CV
Si pega su currículum:
1. Extrae y organiza la información en las secciones del contrato.
2. Antes de escribir, enumera lo que **no** pudiste determinar (fechas ambiguas, nombres incompletos, enlaces) y confirma con la persona.
3. Escribe `datos.js` y resume qué incluiste y qué dejaste fuera.

## Al terminar
- Verifica la sintaxis: comas, comillas rectas, corchetes balanceados.
- Recuerda que la foto debe estar en `assets/` y coincidir con la ruta de `persona.foto`.
- Sugiere ejecutar `/revisar-portafolio` y abrir `index.html` para ver el resultado.