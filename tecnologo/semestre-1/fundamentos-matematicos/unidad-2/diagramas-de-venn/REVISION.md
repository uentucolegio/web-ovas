# Revisión local · Diagramas de Venn

**Estado:** listo para revisión académica local.
**Copia de trabajo:** ruta institucional relativa del OVA.
**Origen protegido:** OVA original de `web-ovas`; no se sobrescribió.

## Implementado

- Formato nuevo de diapositivas, familia Pizarra viva y siete secciones institucionales.
- Objetivos conservados del OVA original, con la inconsistencia de la Guía 4 documentada para validación institucional.
- Explicaciones de universo, unión, intersección, diferencia, complemento y diferencia simétrica.
- Constructor funcional de diagramas de dos y tres conjuntos.
- Entrada de elementos separada por comas, actualización dinámica y regiones calculadas con conjuntos reales.
- Selección visual de regiones, listado de elementos y retroalimentación contextual.
- Tres misiones con XP, insignias y prevención de recompensas duplicadas.
- Ocho preguntas evaluativas con objetivo, distractores plausibles y explicación.
- Logo y SVG original conservados; no se añadieron imágenes externas.

## Pruebas realizadas

- `node --check ova.js`: superada.
- `node scripts/validar-ova.mjs .../diagramas-de-venn`: **Validación OK**, sin advertencias.
- `node scripts/revisar-ova.mjs .../diagramas-de-venn --sin-capturas`: **15 láminas**, computador y celular sin errores.
- Revisión visual con capturas reales de portada, regiones, misiones, progreso y celular.
- Prueba Chrome sin interfaz: generación de dos conjuntos con cuatro regiones y SVG visible.
- Prueba Chrome sin interfaz: `A ∩ B` devuelve `{Beto, Cata}` para el ejemplo suministrado.
- Prueba Chrome sin interfaz: generación de tres conjuntos con ocho regiones.
- Prueba Chrome sin interfaz: misión de intersección, retroalimentación y persistencia de XP.
- Prueba de evaluación: opciones, retroalimentación y avance de pregunta.
- Prueba móvil a 390 px: sin desplazamiento horizontal.

## Verificaciones pendientes

- Prueba manual en Safari, Firefox, Edge y Samsung Internet.
- Confirmación institucional de la Guía 4 de Unidad 2: su título/objetivo menciona tablas de verdad, pero su desarrollo corresponde a diagramas de Venn.
- Confirmación del plan de curso vigente específico de Fundamentos Matemáticos para Tecnólogo.
- Prueba táctil presencial en un dispositivo físico.
- Revisión bibliográfica institucional integral y confirmación de versiones.

No se realizaron commits, push, ramas remotas ni modificaciones en el repositorio institucional.
