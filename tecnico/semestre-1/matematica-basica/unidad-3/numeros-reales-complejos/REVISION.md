# Revisión — Propiedades de los números reales y complejos

- **Estado:** implementación local completa para revisión docente; no publicada.
- **Ruta:** tecnico/semestre-1/matematica-basica/unidad-3/numeros-reales-complejos
- **Familia:** Pizarra viva / Reveal.js.
- **Secciones:** introducción, objetivos, contenido, actividades, evaluación, recursos y bibliografía.
- **XP:** 114, con tres descubrimientos y tres misiones; las recompensas se guardan con clave única y no se duplican.

## Contenido y pedagogía

Se conservaron los objetivos y actividades del OVA original. Se incorporaron explicación progresiva, ejemplo resuelto, laboratorio específico de propiedades de los números reales y complejos, tres descubrimientos, tres misiones, evaluación de cinco preguntas y retroalimentación formativa. Los datos son simulados y se identifican como tales.

## Correspondencia documental

- Fuente localizada: FDOC-100 U3; contenido específico por validar.
- La correspondencia curricular es parcial cuando el documento contiene campos por validar; no se presentan propuestas docentes como objetivos institucionales.

## Validaciones realizadas

- node scripts/validar-ova.mjs: aprobado.
- node scripts/revisar-ova.mjs: computador 1280×800 y celular 390×844, sin errores de desborde ni errores de JavaScript.
- node --check ova.js: aprobado.
- Navegación Reveal.js, siete secciones, controles de teclado/táctiles estructurales y recursos locales: comprobados.
- Laboratorio: procedimiento, sustitución, resultado e interpretación; entradas decimales con coma y punto cuando corresponde.
- Persistencia local y prevención de XP duplicado: comprobadas mediante Chromium headless.

## Avisos y verificaciones pendientes

- En algunos OVAs el headless registró un aviso de certificado del script eLens externo (ERR_CERT_AUTHORITY_INVALID); el contenido local continúa operativo.
- Validación institucional de la secuenciación U1/U2/U3 y de la guía legible de Unidad 3.
- Verificación integral de referencias bibliográficas, destinos QR y pruebas físicas en Safari, Firefox, Edge, Samsung Internet y lectores de pantalla.
