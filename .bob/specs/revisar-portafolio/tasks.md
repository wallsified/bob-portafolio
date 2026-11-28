# Implementation Plan: Auditor de Portafolio (`revisar-portafolio`)

## Overview

Implementar el Auditor como un módulo TypeScript puro (sin dependencias de servidor ni navegador) que lee los cinco archivos del portafolio, ejecuta búsquedas automáticas de patrones, guía las comprobaciones manuales e imprime un informe tabular en español. Las pruebas basadas en propiedades usan **fast-check**; las unitarias usan **Jest** (o Vitest).

## Tasks

- [ ] 1. Configurar la estructura del proyecto y los tipos base
  - Crear el directorio `auditor/` con `src/`, `tests/` y `src/tipos.ts`
  - Definir las interfaces `Hallazgo`, `TipoHallazgo`, `ResultadoManual` y `FilaCriterio` según el modelo de datos del diseño
  - Crear `src/criterios.ts` con la lista completa de los 18 criterios (REQ-1.1 a REQ-4.2 y MAN-1 a MAN-7) y su clasificación (automático / manual)
  - Inicializar `package.json` con dependencias de desarrollo: `typescript`, `jest`/`vitest`, `fast-check`, `@types/node`
  - _Requisitos: 6.1, 6.2, 10.1_

- [ ] 2. Implementar el lector de archivos y el motor de búsqueda de patrones
  - [ ] 2.1 Implementar `leerArchivos(rutas: string[]): Map<string, string | null>` en `src/lector.ts`
    - Usar `fs.readFileSync` con manejo de errores; devolver `null` y registrar hallazgo `ARCHIVO_AUSENTE` si el archivo no existe
    - _Requisitos: 7.1, 7.2_

  - [ ] 2.2 Implementar `buscarPatron(patron, archivos, objetivo, excluir?)` en `src/buscador.ts`
    - Iterar línea a línea, aplicar la función de exclusión opcional y construir objetos `Hallazgo` con archivo, línea (base 1), fragmento (máx. 120 chars) y criterio
    - _Requisitos: 1.1, 2.1, 3.1_

  - [ ]* 2.3 Escribir pruebas unitarias para `leerArchivos` y `buscarPatron`
    - Casos: patrón presente / ausente; exclusión activa; varias ocurrencias en la misma línea; archivo inexistente
    - _Requisitos: 7.1, 1.1_

- [ ] 3. Implementar las verificaciones automáticas
  - [ ] 3.1 Implementar `verificarSeguridad(archivos)` en `src/verificaciones/seguridad.ts`
    - Buscar `innerHTML`, `eval(`, `new Function`, `\bon\w+\s*=` según la tabla del diseño
    - _Requisitos: 1.1, 1.2_

  - [ ] 3.2 Implementar `verificarUrlsDatos(archivos)` en `src/verificaciones/urls.ts`
    - Extraer valores de campos `url` y `repositorio` de `datos.js` con regex; rechazar cualquier protocolo distinto de `https:`, `http:` o `mailto:`
    - _Requisitos: 1.3_

  - [ ] 3.3 Implementar `verificarSinInternet(archivos)` en `src/verificaciones/internet.ts`
    - Cubrir los seis patrones de la tabla del diseño (módulos ES, recursos externos, CDN); aplicar la exclusión de `datos.js` para REQ-2.2
    - _Requisitos: 2.1, 2.2, 2.3_

  - [ ] 3.4 Implementar `verificarLocalStorage(archivos)` en `src/verificaciones/localStorage.ts`
    - Detectar `localStorage` en `app.js`; aplicar la heurística de `try` en las ~30 líneas siguientes del mismo nivel de indentación
    - _Requisitos: 2.4_

  - [ ] 3.5 Implementar `verificarDisenoIdioma(archivos)` en `src/verificaciones/disenoIdioma.ts`
    - REQ-3.1: parsear `estilos.css` línea a línea con contador de profundidad de bloque; marcar colores fuera de `:root`/`[data-tema="oscuro"]`
    - REQ-3.2: detectar `@media` con `grid-template-columns`, `flex-direction` o `display:\s*none`
    - REQ-3.3: detectar identificadores en inglés usando la lista de términos de alerta del diseño
    - _Requisitos: 3.1, 3.2, 3.3_

  - [ ] 3.6 Implementar `verificarContratoDatos(archivos, contrato)` en `src/verificaciones/contrato.ts`
    - Extraer claves de primer y segundo nivel de `DATOS` en `datos.js` con regex
    - Comparar contra las claves obligatorias y opcionales del diseño; generar hallazgos `CAMPO_OBLIGATORIO_AUSENTE` y `CLAVE_FUERA_DE_CONTRATO`
    - _Requisitos: 4.1, 4.2, 4.3_

  - [ ]* 3.7 Escribir pruebas unitarias para cada función de verificación
    - `verificarSeguridad`: `innerHTML` con interpolación de DATOS; `onclick=` en HTML
    - `verificarSinInternet`: `type="module"` en `<script>`; `import` como comentario (debe ignorarse)
    - `verificarLocalStorage`: con `try` en la misma función; sin `try`; en función anidada
    - `verificarDisenoIdioma`: color en `:root` (válido); color fuera de `:root` (hallazgo)
    - `verificarContratoDatos`: campo obligatorio presente / ausente; clave desconocida
    - _Requisitos: 1.1, 2.1, 3.1, 4.2_

- [ ] 4. Punto de control — Verificar que todas las pruebas pasan
  - Ejecutar `npx jest --run` (o `npx vitest --run`), confirmar 0 fallos antes de continuar
  - Preguntar al usuario si tiene dudas antes de avanzar.

- [ ] 5. Implementar los generadores de portafolios sintéticos y las pruebas basadas en propiedades
  - [ ] 5.1 Implementar los generadores PBT en `tests/generadores.ts`
    - `generarPortafolioConHallazgo(criterio)`: inserta el patrón prohibido en el archivo correcto según el criterio
    - `generarPortafolioLimpio()`: genera contenidos válidos sin ningún patrón prohibido y con todas las claves del contrato
    - `generarConjuntoHallazgos(n)`: crea n hallazgos aleatorios de tipos variados
    - _Requisitos: 10.1_

  - [ ]* 5.2 Escribir prueba PBT para la Propiedad 1: todo defecto inyectado se detecta
    - **Propiedad 1: Todo defecto inyectado se detecta (completitud)**
    - **Valida: Requisitos 10.2, 1.1, 1.2, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 4.2, 4.3**
    - Mínimo 100 iteraciones con `fc.constantFrom` sobre los criterios automáticos
    - _Requisitos: 10.2_

  - [ ]* 5.3 Escribir prueba PBT para la Propiedad 2: sin falsos positivos en portafolios limpios
    - **Propiedad 2: Sin falsos positivos en portafolios limpios**
    - **Valida: Requisitos 10.3, 8.3, 8.1, 6.4, 4.1**
    - Generar portafolios limpios y verificar que todos los criterios automáticos devuelven `Cumple`
    - _Requisitos: 10.3_

  - [ ]* 5.4 Escribir prueba PBT para la Propiedad 3: sin evidencia → No verificado
    - **Propiedad 3: Sin evidencia → No verificado**
    - **Valida: Requisitos 10.4, 6.3, 5.3**
    - Verificar que criterios manuales sin respuesta del usuario devuelven exactamente `No verificado`
    - _Requisitos: 10.4_

  - [ ]* 5.5 Escribir prueba PBT para la Propiedad 4: idempotencia de la auditoría
    - **Propiedad 4: Idempotencia de la auditoría**
    - **Valida: Requisitos 10.5**
    - Ejecutar `auditar()` dos veces sobre el mismo estado y comparar los informes línea a línea
    - _Requisitos: 10.5_

  - [ ]* 5.6 Escribir prueba PBT para la Propiedad 5: la corrección mueve solo su criterio
    - **Propiedad 5: La corrección mueve solo su criterio**
    - **Valida: Requisitos 10.6**
    - Generar portafolio con un hallazgo en C1 y sin hallazgos en C2; corregir C1; verificar que solo C1 cambia de estado
    - _Requisitos: 10.6_

  - [ ]* 5.7 Escribir prueba PBT para la Propiedad 6: cobertura total de criterios automáticos
    - **Propiedad 6: Cobertura total de criterios automáticos**
    - **Valida: Requisitos 8.2, 6.1**
    - Verificar que el informe siempre contiene exactamente una fila por cada criterio REQ-1.1 a REQ-4.2
    - _Requisitos: 8.2_

  - [ ]* 5.8 Escribir prueba PBT para la Propiedad 7: protocolo inválido → Falla
    - **Propiedad 7: URLs con protocolo inválido siempre producen Falla**
    - **Valida: Requisitos 1.3, 10.2**
    - Generar URLs con protocolos arbitrarios distintos de `https:`, `http:` y `mailto:`; verificar que REQ-1.2 marca `Falla`
    - _Requisitos: 1.3_

- [ ] 6. Implementar el gestor de comprobaciones manuales
  - Crear `src/comprobacionesManual.ts` con `guiarComprobacionManual(criterioId): string` que devuelve las instrucciones numeradas en español para cada uno de los 7 criterios manuales (MAN-1 a MAN-7)
  - Implementar el protocolo de interacción: actualizar `ResultadoManual` con la respuesta del usuario; si la respuesta es ambigua, mantener estado `no_verificado` y solicitar aclaración una vez
  - _Requisitos: 5.1, 5.2, 5.3, 9.1_

- [ ] 7. Implementar el constructor del informe
  - Crear `src/informe.ts` con `construirInforme(hallazgos, resultadosManual): FilaCriterio[]`
  - Aplicar el algoritmo del diseño: `Cumple` solo con evidencia positiva, `Falla` solo con hallazgo registrado, `No verificado` sin evidencia de ningún tipo
  - Generar la tabla markdown con columnas Criterio, Estado, Detalle y el resumen en una línea al final (Requisito 6.6)
  - _Requisitos: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 8.1, 8.3, 9.1_

  - [ ]* 7.1 Escribir pruebas unitarias para `construirInforme`
    - Criterio con 0 hallazgos → Cumple con evidencia; criterio con hallazgo → Falla con detalle; sin respuesta manual → No verificado
    - _Requisitos: 6.3, 6.4, 8.1_

- [ ] 8. Implementar la función principal `auditar()` y cablear todos los componentes
  - Crear `src/auditor.ts` con la función `auditar(archivos, { respuestasManual }): FilaCriterio[]`
  - Orquestar la secuencia completa del diseño: leer → verificaciones automáticas → acumular hallazgos → guiar manuales → construir informe
  - Crear el punto de entrada `src/index.ts` que lee los archivos del portafolio real, ejecuta `auditar()` e imprime el informe en consola
  - _Requisitos: 7.1, 8.2, 9.1, 9.2_

  - [ ]* 8.1 Escribir pruebas de integración sobre el portafolio real
    - Ejecutar `auditar()` sobre los archivos reales del repositorio y verificar que el recuento de Cumple / Falla / No verificado es coherente
    - Ejecutar sobre un portafolio con todos los defectos inyectados y verificar que todos los criterios automáticos devuelven `Falla`
    - Ejecutar sobre el portafolio limpio generado y verificar que todos los criterios automáticos devuelven `Cumple`
    - _Requisitos: 8.2, 10.2, 10.3_

- [ ] 9. Punto de control final — Verificar que todas las pruebas pasan
  - Ejecutar la suite completa con `npx jest --run` (o `npx vitest --run`), confirmar 0 fallos
  - Preguntar al usuario si tiene dudas antes de dar por concluida la implementación.

## Notes

- Las tareas marcadas con `*` son opcionales y pueden omitirse para una versión MVP más rápida
- Cada tarea referencia requisitos específicos para trazabilidad
- Los puntos de control aseguran validación incremental
- Las pruebas de propiedades validan invariantes universales del Auditor (Propiedades 1–7 del diseño)
- Las pruebas unitarias validan ejemplos concretos y casos límite
- El Auditor **nunca modifica archivos**; toda escritura está fuera del alcance de estas tareas

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6"] },
    { "id": 3, "tasks": ["3.7"] },
    { "id": 4, "tasks": ["4"] },
    { "id": 5, "tasks": ["5.1"] },
    { "id": 6, "tasks": ["5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "5.8", "6"] },
    { "id": 7, "tasks": ["7.1"] },
    { "id": 8, "tasks": ["8.1"] },
    { "id": 9, "tasks": ["9"] }
  ]
}
```
