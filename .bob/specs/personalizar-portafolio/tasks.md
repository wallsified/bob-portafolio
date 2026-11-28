# Implementation Plan: Personalizador de Portafolio (`personalizar-portafolio`)

## Overview

Implementar la skill `personalizar-portafolio` como módulo TypeScript puro (sin dependencias de servidor ni navegador) que ejecuta la entrevista por bloques, valida los valores de personalización (contraste WCAG AA, rango de ancho) y genera las ediciones para `estilos.css`, `index.html` y `app.js` (solo pie). Las pruebas basadas en propiedades usan **fast-check**; las unitarias usan **Jest** (o Vitest).

## Tasks

- [ ] 1. Configurar la estructura del proyecto y los tipos base
  - Crear el directorio `personalizador/` con `src/`, `tests/` y `src/tipos.ts`
  - Definir las interfaces `CambioAplicado`, `EstadoSesion`, `ResultadoContraste` y `ConfiguracionTarjetas` según el modelo de datos del diseño
  - Crear `src/bloques.ts` con la lista ordenada de los cinco bloques (`acento`, `tarjetas`, `ancho`, `titulos`, `pie`) y su archivo objetivo
  - Inicializar `package.json` con dependencias de desarrollo: `typescript`, `jest`/`vitest`, `fast-check`, `@types/node`
  - _Requisitos: 1.1, 1.2_

- [ ] 2. Implementar el parser de color (`src/parserColor.ts`)
  - [ ] 2.1 Implementar `parsearColor(descripcion: string): { hex, fuente }`
    - Cubrir: hex directo (`#RRGGBB`, `#RGB`), nombre CSS en español, descripción libre ("verde oscuro", "morado suave")
    - Validar el formato hex; rechazar cadenas inválidas con mensaje en español
    - _Requisitos: 3.1, 3.2_

  - [ ]* 2.2 Escribir pruebas unitarias para `parsearColor`
    - Casos: "rojo" → #FF0000 aprox.; "verde oscuro" → hex con L bajo; "#2f5fd0" directo; "xyz" inválido
    - _Requisitos: 3.1, 3.2_

- [ ] 3. Implementar el validador de contraste (`src/validadorContraste.ts`)
  - [ ] 3.1 Implementar `luminanciaRelativa(hex: string): number` y `relacionContraste(hex1, hex2): number` según WCAG 2.1
    - Aplicar la fórmula de linealización de canales del diseño
    - _Requisitos: 3.3_

  - [ ] 3.2 Implementar `validarAcento(hexAcento, tema: "claro" | "oscuro"): ResultadoContraste`
    - Verificar los pares del diseño: acento sobre superficie y acento-texto sobre acento, en ambos temas
    - Retornar la relación numérica y el flag `cumpleAA` (≥ 4.5:1)
    - _Requisitos: 3.3, 3.4_

  - [ ] 3.3 Implementar `generarVariante(hex: string, oscurecer: boolean): string`
    - Convertir a HSL, ajustar luminosidad ±10%, regresar a hex; recortar en los límites 0 y 1
    - Implementar el bucle de máximo 5 intentos del diseño
    - _Requisitos: 3.4_

  - [ ]* 3.4 Escribir pruebas unitarias para el validador
    - Casos: blanco/negro → 21; `#2f5fd0` sobre blanco (esperado cumple/no cumple según cálculo); par con relación 4.5 exacto
    - _Requisitos: 3.3_

  - [ ]* 3.5 Escribir prueba PBT para la Propiedad 1: ningún acento inaccesible se escribe
    - **Propiedad 1: Ningún acento inaccesible se escribe**
    - **Valida: Requisitos 10.1, 3.3, 3.4, 3.5**
    - Generador: `generarHexValido()`; aserción: el hex aplicado (directo o via variante) siempre pasa AA en ambos temas, o el bloque termina sin escribir
    - _Requisitos: 10.1_

- [ ] 4. Implementar el generador de CSS (`src/generadorCss.ts`)
  - [ ] 4.1 Implementar `generarCambioAcento(contenidoCss: string, hexClaro: string, hexOscuro: string): string`
    - Reemplazar únicamente las líneas `--color-acento:` dentro de `:root` y `[data-tema="oscuro"]`; crear las declaraciones si no existen
    - No introducir colores fuera de esos bloques
    - _Requisitos: 3.5, 3.6_

  - [ ] 4.2 Implementar `generarCambioAncho(contenidoCss: string, px: number): string`
    - Actualizar `--ancho-maximo` en `:root`; crearla si no existe y referenciarla en el contenedor principal (`max-width: var(--ancho-maximo)`)
    - Rechazar valores fuera de [480, 800] con mensaje en español y sugerir el límite más cercano
    - _Requisitos: 5.2, 5.3, 5.4_

  - [ ]* 4.3 Escribir pruebas unitarias para el generador de CSS
    - Casos: variables existentes → solo la línea cambia; variables ausentes → se crean; ancho 700 dentro de rango; ancho 900 fuera de rango (rechazado)
    - _Requisitos: 3.5, 5.2, 5.3_

  - [ ]* 4.4 Escribir prueba PBT para la Propiedad 2: ancho siempre en rango
    - **Propiedad 2: El ancho final siempre está en rango**
    - **Valida: Requisitos 10.2, 5.2, 5.3**
    - Generador: `generarValorAncho(aleatorio)`; aserción: el valor final escrito está siempre en [480, 800] o no se escribe
    - _Requisitos: 10.2_

  - [ ]* 4.5 Escribir prueba PBT para la Propiedad 7: colores solo en variables
    - **Propiedad 7: Colores solo en variables CSS**
    - **Valida: Requisitos 10.7, 3.6**
    - Generador: hex aleatorio + CSS plantilla con reglas normales; aserción: el CSS resultante no contiene valores de color fuera de `:root`/`[data-tema="oscuro"]`
    - _Requisitos: 10.7_

- [ ] 5. Implementar el gestor de estado de tarjetas (`src/gestorTarjetas.ts`)
  - [ ] 5.1 Implementar `localizarDetalles(contenidoHtml: string): { id, textoSummary, abierto }[]`
    - Extraer cada `<details>` con su `<summary>` y su atributo `open` mediante parsing de texto
    - _Requisitos: 4.1_

  - [ ] 5.2 Implementar `aplicarConfiguracion(contenidoHtml: string, config: ConfiguracionTarjetas): string`
    - Agregar o eliminar el atributo `open` según la configuración, sin tocar id, clases ni contenido
    - Alertar (retorno marcado) cuando una sección no se localiza
    - _Requisitos: 4.2, 4.3, 4.4_

  - [ ]* 5.3 Escribir pruebas unitarias para el gestor de tarjetas
    - Casos: cerrada→abierta; abierta→cerrada; sección no afectada idéntica; sección inexistente → alerta
    - _Requisitos: 4.2, 4.3_

- [ ] 6. Implementar el editor de títulos (`src/editorTitulos.ts`)
  - [ ] 6.1 Implementar `renombrarTitulo(contenidoHtml: string, idSeccion: string, nuevoTexto: string): string`
    - Reemplazar solo el texto visible del `<summary>`; rechazar cadenas vacías
    - Sugerir alternativa en español profesional cuando el texto propuesto esté en otro idioma o sea informal (retornar la sugerencia junto al resultado)
    - _Requisitos: 6.2, 6.3, 6.4_

  - [ ]* 6.2 Escribir prueba PBT para la Propiedad 5: sin títulos vacíos ni en otro idioma
    - **Propiedad 5: Sin títulos vacíos ni en otro idioma**
    - **Valida: Requisitos 10.5, 6.2, 6.3**
    - Generadores: `generarTitulo()` y `generarTituloVacio()`; aserción: el título escrito es no vacío y está en español, o el cambio se rechaza
    - _Requisitos: 10.5_

- [ ] 7. Implementar el editor del pie (`src/editorPie.ts`)
  - [ ] 7.1 Implementar `construirTextoPie(opciones: { incluirNombre: boolean, frase: string | null }): string`
    - Integrar la frase breve opcional y el nombre opcional, manteniendo el año calculado en runtime
    - _Requisitos: 7.2, 7.4_

  - [ ] 7.2 Implementar `localizarConstruccionPie(appJs: string): string | null` y `aplicarCambiosPie(appJs, nuevoTexto): string | null`
    - Localizar la función que construye el pie; si no existe, retornar `null` y notificar
    - Sustituir el texto del pie preservando la expresión `new Date().getFullYear()` (o equivalente)
    - _Requisitos: 7.1, 7.3, 8.1_

  - [ ]* 7.3 Escribir prueba PBT para la Propiedad 6: año nunca fijo
    - **Propiedad 6: Año nunca fijo**
    - **Valida: Requisitos 10.6, 7.3**
    - Aserción: tras cualquier edición del pie, el código contiene `getFullYear()` y no contiene el año en curso como literal en las líneas del pie
    - _Requisitos: 10.6_

- [ ] 8. Punto de control — Verificar que las pruebas pasan
  - Ejecutar `npx jest --run` (o `npx vitest --run`), confirmar 0 fallos antes de continuar
  - Preguntar al usuario si tiene dudas antes de avanzar.

- [ ] 9. Implementar la máquina de estados de la entrevista (`src/entrevista.ts`)
  - [ ] 9.1 Implementar `crearEstadoInicial()` y `avanzarBloque(estado, respuesta)`
    - Cubrir la secuencia acento → tarjetas → ancho → títulos → pie → cierre
    - Registrar cada `CambioAplicado` en `EstadoSesion.cambiosAplicados`
    - Detectar respuestas de abstención ("no sé", "déjalo como está", "pasa") y saltar el bloque sin mutar archivos
    - Aplicar el cambio inmediatamente tras cada bloque y generar el resumen de una línea
    - _Requisitos: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ] 9.2 Implementar `limitarPreguntasPorMensaje(bloque): Pregunta[]`
    - Agrupar las preguntas de cada bloque en mensajes de máximo 2 preguntas, mostrando el valor actual antes de pedir el nuevo
    - _Requisitos: 2.2, 1.3_

  - [ ]* 9.3 Escribir prueba PBT para la Propiedad 3: la abstención no muta archivos
    - **Propiedad 3: La abstención no muta archivos**
    - **Valida: Requisitos 10.3, 2.5**
    - Generador: `generarRespuestaAbstencion()`; aserción: el contenido de todos los archivos es idéntico antes y después del bloque saltado
    - _Requisitos: 10.3_

  - [ ]* 9.4 Escribir prueba PBT para la Propiedad 4: aislamiento del alcance
    - **Propiedad 4: Aislamiento del alcance**
    - **Valida: Requisitos 10.4, 8.2**
    - Simular sesiones con cambios en todos los bloques; aserción: `datos.js` e `iconos.js` permanecen byte a byte idénticos
    - _Requisitos: 10.4_

- [ ] 10. Implementar el generador del informe final (`src/resumenFinal.ts`)
  - [ ] 10.1 Implementar `generarResumenFinal(cambios: CambioAplicado[]): string`
    - Un punto por cambio aplicado; bloques sin cambios no mencionados
    - Añadir recordatorios: recargar `index.html`, ejecutar `/revisar-portafolio`, poder reejecutar la skill
    - _Requisitos: 9.1, 9.2, 9.3, 9.4_

  - [ ]* 10.2 Escribir pruebas unitarias para `generarResumenFinal`
    - Casos: 0 cambios → mensaje mínimo; cambios en 3 bloques → 3 puntos; incluye los tres recordatorios
    - _Requisitos: 9.1, 9.2, 9.3, 9.4_

- [ ] 11. Implementar el orquestador de la skill (`src/skill.ts` / `.kiro/skills/personalizar-portafolio/SKILL.md`)
  - [ ] 11.1 Escribir las instrucciones de la skill actualizando el `SKILL.md` existente
    - Instrucciones de lectura inicial (`AGENTS.md`, `estilos.css`, `index.html`) y del aviso de alcance en una frase
    - Instrucciones del flujo por bloques con las reglas de la entrevista (máx. 2 preguntas, valor actual primero, aplicar inmediatamente, abstención salta)
    - Referencias a los módulos `src/` para las funciones puras (parser, validador, generadores, gestor de tarjetas, editor de pie)
    - Instrucciones de cierre con el Resumen_final
    - _Requisitos: 1.1, 1.2, 1.3, 2.1–2.6, 3.1–3.6, 4.1–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 9.1–9.5_

  - [ ]* 11.2 Escribir pruebas de integración para el flujo completo
    - Escenario 1: sesión con cambios en los cinco bloques
    - Escenario 2: sesión donde todos los bloques se saltan ("no sé" en cada uno)
    - Escenario 3: `estilos.css` sin variables de acento ni ancho (caso de creación)
    - Escenario 4: color elegido no cumple AA → variante propuesta y aceptada
    - Verificar archivos resultantes válidos y archivos fuera de alcance intactos
    - _Requisitos: 3.3, 3.4, 5.2, 8.1, 8.2, 10.3, 10.4_

- [ ] 12. Punto de control final — Verificar que todas las pruebas pasan
  - Ejecutar la suite completa con `npx jest --run` (o `npx vitest --run`), confirmar 0 fallos
  - Preguntar al usuario si tiene dudas antes de dar por concluida la implementación.

## Notes

- Las tareas marcadas con `*` son opcionales y pueden omitirse para una versión MVP más rápida
- Cada tarea referencia requisitos específicos para trazabilidad
- Los puntos de control aseguran validación incremental
- Las pruebas de propiedades validan invariantes universales (Propiedades 1–7 del diseño)
- Las pruebas unitarias validan ejemplos concretos y casos límite
- El lenguaje de implementación es **TypeScript** con funciones puras; la skill es el único punto de entrada del agente
- La skill **nunca** modifica `datos.js`, `iconos.js` ni archivos fuera de `estilos.css`, `index.html` y `app.js`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3"] },
    { "id": 4, "tasks": ["3.4", "3.5", "4.1", "4.2"] },
    { "id": 5, "tasks": ["4.3", "4.4", "4.5", "5.1"] },
    { "id": 6, "tasks": ["5.2", "5.3", "6.1"] },
    { "id": 7, "tasks": ["6.2", "7.1", "7.2"] },
    { "id": 8, "tasks": ["7.3", "9.1", "9.2"] },
    { "id": 9, "tasks": ["9.3", "9.4", "10.1"] },
    { "id": 10, "tasks": ["10.2", "8"] },
    { "id": 11, "tasks": ["11.1"] },
    { "id": 12, "tasks": ["11.2", "12"] }
  ]
}
```
