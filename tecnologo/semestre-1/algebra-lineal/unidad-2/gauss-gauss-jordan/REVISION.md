# Revisión local · Método de Gauss y Gauss-Jordan

**Estado:** listo para revisión académica local.
**Copia de trabajo:** ruta institucional relativa del OVA.
**Origen protegido:** OVA original de `web-ovas`; no se sobrescribió.

## Implementado

- Formato nuevo de diapositivas, familia Pizarra viva y siete secciones institucionales.
- Objetivos basados en la Guía 2 de la Unidad 2 de Álgebra Lineal y contenidos del OVA original.
- Ejemplo resuelto de matriz aumentada, eliminación, REF, RREF y clasificación.
- Simulador funcional de sistemas 2×2 con entrada de decimales por coma o punto.
- Operaciones por filas, historial de pasos, rutas Gauss/Gauss-Jordan y sustitución regresiva.
- Clasificación matemática de solución única, infinitas soluciones y sistema incompatible.
- Tres misiones con retroalimentación, XP e insignias sin duplicación.
- Ocho preguntas evaluativas con objetivo, distractores plausibles y explicación.
- Logo y SVG original conservados; no se añadieron imágenes externas.

## Pruebas realizadas

- `node --check ova.js`: superada.
- `node scripts/validar-ova.mjs .../gauss-gauss-jordan`: **Validación OK**, sin advertencias.
- `node scripts/revisar-ova.mjs .../gauss-gauss-jordan --sin-capturas`: **16 láminas**, computador y celular sin errores.
- Revisión visual con capturas reales de portada, simulador, misiones, bibliografía y celular.
- Prueba Chrome sin interfaz: Gauss y Gauss-Jordan resolvieron `2x+y=11`, `3x-y=4` como `x=3`, `y=5`.
- Prueba Chrome sin interfaz: clasificación correcta de sistema único, infinitas soluciones e incompatible.
- Prueba Chrome sin interfaz: misión con `1,5`, retroalimentación y persistencia de XP.
- Prueba de evaluación: opciones, retroalimentación y avance de pregunta.
- Prueba móvil a 390 px: sin desplazamiento horizontal.

## Verificaciones pendientes

- Prueba manual en Safari, Firefox, Edge y Samsung Internet.
- Contraste con el plan de curso específico vigente de Álgebra Lineal para Tecnólogo.
- Confirmación institucional definitiva de la versión y aprobación de la guía U2.
- Prueba con sistemas de más de dos variables en el alcance curricular aprobado.
- Prueba táctil presencial en un dispositivo físico.

No se realizaron commits, push, ramas remotas ni modificaciones en el repositorio institucional.
