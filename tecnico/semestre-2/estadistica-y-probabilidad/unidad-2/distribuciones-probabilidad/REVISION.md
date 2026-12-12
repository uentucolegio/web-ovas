# Distribuciones de probabilidad
## Radio Sinú — La frecuencia de lo probable

Técnico profesional · Semestre 2 · Estadística y Probabilidad · Unidad 2 · OVA 6
Revisión local del 12 de diciembre de 2026. Base institucional daa74f1. Aprobación docente recibida. Revisión institucional pendiente.

## Experiencia y alcance

El estudiante produce una transmisión educativa con Lía. Datos simulados de Montería, Cereté y Lorica. Canales numerados y rotulados, binomial turquesa, Poisson coral y normal violeta. Sin micrófono, grabación ni bibliotecas externas adicionales. Las cuatro ilustraciones estáticas se sustituyeron por explicaciones y gráficos dinámicos. Los originales y Tailwind siguen disponibles en formato-anterior.

- 23 láminas. Introducción 1–2, objetivos 3, contenido 4–15, actividades 16–19, evaluación 20, recursos 21 y bibliografía 22–23.
- Coincidencia literal comprobada de los tres objetivos con el HTML original. La guía oficial queda pendiente de contraste.
- Instrumentos en 5, 6, 8, 9, 10, 11, 12 y 15. La lámina 13 manipula el área y la 14 contrasta histogramas. Se explicitan los supuestos de independencia, tasa y forma para evitar asignar un modelo solo por el tipo de dato.
- El original tiene tres actividades con 5 + 3 + 4 respuestas puntuables. Identificar y justificar en la primera forman un ejercicio por caso. La explicación adicional se evalúa junto con el modelo. Se conserva la interpretación de n y p como selección y consigna de comunicación. Sin decimotercer premio.
- Ocho descubrimientos de 10 XP y misiones de 50, 30 y 40 XP. Máximo de 200 XP y cinco insignias. La frecuencia aleatoria, la consulta de la escaleta y la nota no conceden XP.
- Evaluación de 10 preguntas. Objetivo 1 en la 2, objetivo 2 en 1, 3, 4, 5 y 6, objetivo 3 en 7–10. La sexta exige reconocer información insuficiente.
- Mi cabina abre la escaleta con diez apartados, nombre opcional, reflexión, resultados acreditados, pendientes, gráficas e insignias. La producción del PNG se realiza en el navegador. Se guardan progreso y textos en el almacenamiento local del mismo origen y perfil. No se envía el nombre a un servicio de generación. Borrar los datos del sitio elimina ese progreso.

## Comprobaciones realizadas

- Validación estructural con node scripts/validar-ova.mjs y revisión con node scripts/revisar-ova.mjs en Chrome. 23 láminas en computador y celular, cero errores y dos avisos de descarga. Las pruebas bloquearon la única petición externa inicial, elens.js, de forma intencional. El script institucional permanece al final.
- Se corrigieron el desborde de las tablas extensas con una ventana de consulta y el desplazamiento lateral de la tarjeta de evaluación al avanzar rápidamente. A 320 y 390 px se observaron antes 364 y 434 px al finalizar en WebKit. Después, 320 y 390 px respectivamente.
- Prueba de las funciones matemáticas del OVA con 4569 comprobaciones de normalización, esperanza, extremos y referencias. Para n de 1 a 20 y p de 0 a 1 en pasos de 0,01, error máximo conjunto de 1,07 × 10⁻¹⁴. Se verificó la cola de Poisson para λ de 1 a 10 con primera categoría agrupada de 8 a 13. Con λ = 2, P(X ≥ 8) ≈ 0,001096719. Integración normal a una, dos y tres desviaciones con error inferior a 10⁻⁸.
- Casos comprobados. Binomial de cinco envíos con p = 0,8 y cuatro éxitos, 0,4096. Seis intentos con p = 0,7 dan 0,302526 para cinco y 0,117649 para seis. Poisson de media 2 para tres eventos, 0,180447. Media 3 para dos eventos, 0,224042.
- Recorrido automatizado con fallo inicial, aciertos repetidos, simulaciones y tres estados de cabina de 0, 110 y 200 XP. Cinco insignias al completar. Evaluación completa sin variar XP, recuperación de 200 XP y reflexión tras recargar. Generación de escaletas de prueba. En Chrome se probó también una reflexión de 1500 caracteres, con aumento de altura del lienzo. Revisión humana de textos extremos y caracteres especiales pendiente.
- Recursos. Se comprobó igualdad binaria de logo y QR y coincidencia de los enlaces directos con el HTML anterior. Ambos QR de 1000 × 1000 se cargan desde el inicio. Lectura previa de las imágenes originales, video https://q.me-qr.com/4d7u6c2y e infografía https://q.me-qr.com/iw62sui9. Pendientes las redirecciones y el acceso público efectivo.

## Matriz de compatibilidad

| Entorno | Anchos en px | Evidencia y alcance |
|---|---|---|
| Google Chrome en macOS, navegador real sin interfaz | 320, 390, 768, 1280 | Tamaños emulados. Recorrido, misiones, nota, persistencia, corte de red tras carga y PNG. A 320 se probó apertura por toque emulado y cierre con Escape. |
| WebKit mediante WKWebView en macOS | 320, 390, 768, 1280 | Motor real en ventanas simuladas. Se bloqueó HTTP tras la carga y se comprobó el fallo de una petición de prueba. Se completaron misiones, evaluación de 10/10 y descarga PNG. Recarga con red restablecida. El entorno Swift imprimió una advertencia sandbox_extension_issue_file, pero confirmó los archivos PNG en disco. |
| Safari, Edge y Samsung Internet | Pendiente | Solo evidencia indirecta por parentesco de motor, sin certificar esos navegadores. |
| Firefox, Windows, Android, iPhone y tabletas físicas | Pendiente | Sin ejecución directa. Tampoco se probó hardware de baja memoria. |

## Conectividad y peso

- Chrome a 320 px, perfil simulado de 512 kbps de bajada, 128 kbps de subida, latencia de 300 ms y caché desactivada. Una medición de carga de 9,63 s y 553 778 bytes de cuerpos codificados, con bibliotecas locales compartidas. No incluye cabeceras, contenido remoto de eLens ni reproducción externa.
- Comparación de archivos propios sin documentación. Original 8 356 534 bytes, migrado aproximadamente 143 kB. Es tamaño del paquete local, distinto del tráfico inicial. No se midió tiempo de carga del original.
- Tras la carga completa se conservan las prácticas y el PNG sin red. No se garantiza iniciar o recargar sin conexión. Video, infografía externa, redirecciones QR y eLens dependen de red. Sin cambios de caché compartida.

## Evidencias y pendientes

Galería local independiente con 46 capturas institucionales, ocho instrumentos en uso, doce vistas de cabina y cuatro PNG de prueba. Se seleccionaron seis evidencias para la entrega en la carpeta evidencias/.

- [x] Objetivos, siete secciones, créditos, referencias originales y recursos locales.
- [x] Validaciones locales, casos matemáticos indicados y recorridos en Chrome y WebKit.
- [x] Aprobación docente del resultado.
- [ ] Correspondencia con la guía oficial.
- [ ] Confirmación de ediciones bibliográficas, redirecciones QR y servicios externos.
- [ ] Pruebas con dispositivos físicos, navegadores pendientes, red rural real y eLens en línea.
- [ ] Auditoría integral de accesibilidad con lectores de pantalla, contraste, zoom, teclado y movimiento reducido. Hay controles nativos y alternativas tabulares. Las pruebas puntuales no certifican conformidad integral.
- [ ] Revisión institucional posterior a la autorización docente.

## Refinamiento de Mi cabina y del guion de transmisión

Esta ronda sustituye las mediciones anteriores para los elementos intervenidos. Se conservaron la portada, los objetivos, los 23 apartados de diapositivas, ejercicios, preguntas y reglas de acreditación. Cambios puntuales en ova.js, ova.css y esta revisión.

### Diseño y lectura de resultados

- Medidores de hallazgos de cada canal, numeración, etiquetas y colores propios. Indicador general en espera a 0 XP, en producción de 10 a 90, prueba de señal de 100 a 190 y lista para emitir al llegar a 200. Acceso al guion en la parte superior del panel y cierre fijo durante el desplazamiento.
- Cinco distintivos con contornos y símbolos radiales propios, candado o marca de obtención y nombre. El SVG de pantalla y el lienzo del PNG comparten las mismas rutas vectoriales.
- Las tres barras oscuras anteriores eran el fondo, incluso con relleno de ancho cero. Ahora el fondo es claro y cada tramo coloreado representa ejercicios acreditados en esa misión. Se leen fracción y porcentaje. Los descubrimientos cuentan para los XP generales, separados de las barras de misiones.
- Escala vertical del gráfico binomial con cero, punto medio y límite superior adaptado al máximo teórico u observado, en pasos de veinte puntos porcentuales para el límite. La tabla conserva los valores detallados. Sin cambios en el cálculo de probabilidades.

### Pruebas repetidas

| Entorno | 320 | 390 | 768 | 1280 |
|---|---|---|---|---|
| Chrome real sin interfaz, tamaños simulados | Superada | Superada | Superada | Superada |
| WebKit de WKWebView, ventanas simuladas | Superada | Superada | Superada | Superada |

- Recorridos de 0, 110 y 200 XP con intentos repetidos. Se recuperaron 200 XP y la reflexión tras recargar en los cuatro anchos de ambos entornos. En Chrome también se recuperaron 110 XP en el perfil con las tres misiones en curso.
- Sin exceso horizontal del panel en los 24 casos. Se comprobó de forma programática el acceso al final de la colección y la visibilidad del cierre. No se probó el gesto físico en Safari.
- Se interrumpió la red después de cargar. En Chrome se descargaron los tres estados a 1280 y el completo en los otros tres anchos. En WebKit se generaron los tres PNG en cada ancho, con bloqueo de peticiones confirmado. Se registró el aviso de entorno sandbox_extension_issue_file ya descrito y se verificó la creación de los doce archivos.
- Lectura de píxeles de las barras del lienzo en los tres estados. A 0 XP, tres fondos claros. A 110 XP con la segunda misión resuelta, solo M2 llena. A 200 XP, las tres llenas. El segundo perfil de 110 XP confirmó visualmente barras parciales de 1/5, 1/3 y 1/4 junto a los nombres y estados de las insignias.
- Chrome con caché desactivada, recursos locales incluidas bibliotecas compartidas, entre 557 875 y 565 699 bytes según ancho. A 1280 con 512/128 kbps y 300 ms, una carga de 9,71 s y 557 898 bytes. eLens bloqueado en el entorno aislado.
- Validación institucional correcta. Revisión visual de las 23 diapositivas en computador y celular con cero errores y dos avisos de descarga DNS de la prueba aislada. Se reutilizaron las validaciones matemáticas anteriores al conservar las fórmulas.
- Galería local de esta ronda con 34 imágenes fuera del repositorio. Quedan pendientes las comprobaciones físicas, de accesibilidad integral, bibliográficas y externas enumeradas previamente.
