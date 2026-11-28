# Implementation Plan: llenar-portafolio

## Overview

Implementar la skill `llenar-portafolio` como un archivo de instrucciones de agente en JavaScript. La skill guía al agente Bob para completar `datos.js` en modo entrevista o modo CV. La lógica reside en las instrucciones de la skill y en funciones auxiliares JavaScript puras que el agente usa para validar, normalizar y serializar datos antes de escribir `datos.js`.

## Tasks

## Tareas

- [ ] 1. Leer estructura del proyecto y crear módulo de tipos y contratos
  - Leer `AGENTS.md` para entender el contrato exacto de `datos.js`
  - Crear `src/tipos.js` con la definición documentada de los modelos de datos: `DatosRecopilados`, `EnlaceInput`, `EntradaAcademico`, `EntradaProfesional`, `Certificacion`, `Proyecto`, `EstadoSesion`, `CampoIncierto`
  - Crear `src/constantes.js` con `BLOQUES_ORDEN` y las heurísticas de detección de secciones del módulo 3.3
  - _Requisitos: 4.1, 2.1, 3.1_

- [ ] 2. Implementar módulo de validación (`src/validacion.js`)
  - [ ] 2.1 Implementar `esUrlSegura(url)`
    - Extraer el protocolo antes de `:` y retornar `true` si es `https`, `http` o `mailto`
    - _Requisitos: 4.4, 10.3_

  - [ ]* 2.2 Escribir prueba de propiedad para `esUrlSegura`
    - **Propiedad 3: Filtrado correcto de URLs por protocolo**
    - **Valida: Requisitos 10.3, 4.4**

  - [ ] 2.3 Implementar `esDatoSensible(texto)`
    - Detectar patrones: teléfono (7–15 dígitos), domicilio (palabras clave), IDs (RFC, CURP, DNI, etc.), fecha de nacimiento, correo fuera de enlaces
    - _Requisitos: 5.1, 5.2, 10.7_

  - [ ]* 2.4 Escribir prueba de propiedad para `esDatoSensible`
    - **Propiedad 7: Detección de datos sensibles**
    - **Valida: Requisitos 5.1, 5.2**

  - [ ] 2.5 Implementar `normalizarFecha(entrada)`
    - Cubrir: ISO `AAAA-MM-DD`, `MM/AAAA`, `MM-AAAA`, mes en español + año, solo año → `AAAA-01` con marca de baja confianza
    - _Requisitos: 4.2, 9.3, 10.4_

  - [ ]* 2.6 Escribir prueba de propiedad para `normalizarFecha`
    - **Propiedad 4: Normalización de fechas**
    - **Valida: Requisitos 10.4, 4.2**

  - [ ] 2.7 Implementar `validarDatos(datosRecopilados, datosEjemplo)`
    - Aplicar reglas V1–V10 en orden: campos obligatorios, fechas, URLs, datos sensibles, duplicados contra `datos.ejemplo.js`, campos opcionales vacíos
    - Retornar `{ datosValidados, errores, advertencias }`
    - _Requisitos: 4.1–4.7, 5.1–5.4, 7.1–7.3_

  - [ ]* 2.8 Escribir pruebas unitarias para `validarDatos`
    - Casos: URL `javascript:alert(1)`, valor de `datos.ejemplo.js`, dato sensible (teléfono), campo opcional vacío
    - _Requisitos: 4.4, 7.2, 5.1_

- [ ] 3. Punto de verificación — pruebas del módulo de validación
  - Asegurarse de que todas las pruebas pasen. Consultar al usuario si surgen dudas.

- [ ] 4. Implementar módulo de serialización (`src/serializacion.js`)
  - [ ] 4.1 Implementar `escaparCadena(valor)`
    - Escapar `\`, `"`, saltos de línea (`\n`) y retornar la cadena entre comillas dobles
    - _Requisitos: 4.7, 10.6_

  - [ ]* 4.2 Escribir prueba de propiedad para `escaparCadena` / `serializarDatos` con caracteres adversariales
    - **Propiedad 6: Sintaxis JavaScript válida bajo entradas adversariales**
    - **Valida: Requisitos 10.6, 4.7**

  - [ ] 4.3 Implementar `serializarDatos(datosValidados)`
    - Generar el texto completo de `datos.js` con cabecera de comentarios, bloque `persona`, y secciones de arreglo solo si tienen elementos
    - Omitir campos opcionales ausentes (nunca escribir `""` ni `null` en escalares opcionales)
    - _Requisitos: 4.1, 4.5, 6.5, 9.1, 10.1, 10.5_

  - [ ]* 4.4 Escribir prueba de propiedad de ida y vuelta (round-trip)
    - **Propiedad 1: Ida y vuelta de serialización**
    - **Valida: Requisitos 10.1**

  - [ ]* 4.5 Escribir prueba de propiedad de preservación de orden
    - **Propiedad 2: Preservación del orden en arreglos**
    - **Valida: Requisitos 10.2, 4.6**

  - [ ]* 4.6 Escribir prueba de propiedad de omisión limpia de opcionales
    - **Propiedad 5: Omisión limpia de campos opcionales ausentes**
    - **Valida: Requisitos 10.5, 9.1**

  - [ ] 4.7 Implementar `verificarSintaxis(textoJs)`
    - Comprobar: una sola declaración `const DATOS = {`, cierre `};` al final, llaves y corchetes balanceados, cadenas cerradas
    - Retornar `{ valido: boolean, error: string | null }`
    - _Requisitos: 4.7, 10.6_

- [ ] 5. Punto de verificación — pruebas del módulo de serialización
  - Asegurarse de que todas las pruebas pasen. Consultar al usuario si surgen dudas.

- [ ] 6. Implementar módulo de extracción de CV (`src/extraccionCV.js`)
  - [ ] 6.1 Implementar `detectarSecciones(textoCv)`
    - Dividir el texto en secciones usando las heurísticas de palabras clave (español e inglés) definidas en `constantes.js`
    - Retornar un mapa `{ nombreSeccion: textoSeccion }`
    - _Requisitos: 3.1, 3.2_

  - [ ] 6.2 Implementar `extraerDatosCv(textoCv)`
    - Por cada sección detectada extraer campos según el contrato, normalizar formatos con `normalizarFecha` y `esUrlSegura`
    - Marcar campos con baja confianza (fecha solo con año, nombre abreviado, URL sin protocolo, período ambiguo, caracteres corruptos)
    - Retornar `{ datosRecopilados, camposInciertos }`
    - _Requisitos: 3.1–3.3, 3.5_

  - [ ]* 6.3 Escribir pruebas unitarias para `extraerDatosCv`
    - Casos: CV sin `persona.nombre`, CV con dato sensible (teléfono), campo con fecha ambigua (solo año)
    - _Requisitos: 3.2, 3.5, 5.1_

- [ ] 7. Implementar máquina de estados de sesión (`src/estadoSesion.js`)
  - Implementar `crearEstadoInicial()` y `transicionarEstado(estado, evento)`
  - Cubrir las transiciones: `INICIO → SELECCION_MODO → {ENTREVISTA|CV} → VALIDACION → ESCRITURA → CIERRE`
  - Implementar `construirResumenBloque(bloque, datos)` para generar el resumen textual después de cada bloque
  - _Requisitos: 1.1–1.4, 2.1–2.7, 3.1–3.5, 8.1–8.3_

  - [ ]* 7.1 Escribir pruebas unitarias para las transiciones de estado
    - Casos: inicio sin modo especificado, inicio con CV pegado, `datos.js` preexistente con datos parciales
    - _Requisitos: 1.1, 1.2, 1.3_

- [ ] 8. Integrar módulos y crear punto de entrada (`src/index.js`)
  - [ ] 8.1 Implementar `procesarEntradaUsuario(entrada, estadoSesion)`
    - Orquestar la lógica de los módulos: detectar modo, recorrer bloques, extraer CV, validar, serializar y escribir `datos.js`
    - Leer `datos.ejemplo.js` al inicio para pasarlo a `validarDatos`
    - Retornar la respuesta textual del agente y el nuevo estado de sesión
    - _Requisitos: 1.1–1.4, 2.1–2.7, 3.1–3.5, 4.1–4.7, 5.1–5.4, 6.1–6.5, 7.1–7.3, 8.1–8.3, 9.1–9.5_

  - [ ]* 8.2 Escribir pruebas de integración para el flujo completo
    - Escenario 1: modo entrevista completo con todos los bloques
    - Escenario 2: modo entrevista saltando `certificaciones` y `proyectos`
    - Escenario 3: modo CV desde currículum de ejemplo con campos inciertos
    - Escenario 4: modo CV sin campos obligatorios → el agente los solicita
    - _Requisitos: 2.1–2.7, 3.1–3.5, 8.1_

- [ ] 9. Crear la skill de Bob (`.bob/skills/llenar-portafolio/SKILL.md`)
  - Escribir el archivo de instrucciones de la skill con:
    - Descripción del trigger y el contexto esperado
    - Instrucciones para leer `datos.js` y `datos.ejemplo.js` al inicio
    - Instrucciones del flujo de selección de modo (Requisito 1)
    - Instrucciones del bucle de bloques del modo entrevista (Requisito 2)
    - Instrucciones del flujo de extracción de CV (Requisito 3)
    - Instrucciones de validación, serialización y cierre (Requisitos 4–9)
    - Referencias a los módulos JS de `src/` para las funciones puras
  - _Requisitos: 1.1–1.4, 2.1–2.7, 3.1–3.5, 4.1–4.7, 5.1–5.4, 6.1–6.5, 7.1–7.3, 8.1–8.3, 9.1–9.5_

- [ ] 10. Punto de verificación final — todas las pruebas pasan
  - Ejecutar todas las pruebas unitarias, de propiedad e integración. Consultar al usuario si surgen dudas.

## Notes

- Las tareas marcadas con `*` son opcionales y pueden omitirse para un MVP más rápido.
- Cada tarea referencia los requisitos específicos para trazabilidad.
- Los puntos de verificación aseguran validación incremental.
- Las pruebas de propiedad usan **fast-check** (JavaScript) para generar entradas aleatorias (mínimo 100 iteraciones).
- Las pruebas unitarias validan ejemplos concretos y casos borde específicos.
- El lenguaje de implementación es **JavaScript** (vanilla, sin framework).
- Toda la lógica del agente se concentra en la skill (`.bob/skills/`); los módulos `src/` son funciones puras que el agente invoca.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.3", "2.5"] },
    { "id": 2, "tasks": ["2.2", "2.4", "2.6"] },
    { "id": 3, "tasks": ["2.7"] },
    { "id": 4, "tasks": ["2.8"] },
    { "id": 5, "tasks": ["3"] },
    { "id": 6, "tasks": ["4.1"] },
    { "id": 7, "tasks": ["4.2", "4.3"] },
    { "id": 8, "tasks": ["4.4", "4.5", "4.6", "4.7"] },
    { "id": 9, "tasks": ["5"] },
    { "id": 10, "tasks": ["6.1"] },
    { "id": 11, "tasks": ["6.2"] },
    { "id": 12, "tasks": ["6.3", "7.1"] },
    { "id": 13, "tasks": ["8.1"] },
    { "id": 14, "tasks": ["8.2"] },
    { "id": 15, "tasks": ["9"] },
    { "id": 16, "tasks": ["10"] }
  ]
}
```
