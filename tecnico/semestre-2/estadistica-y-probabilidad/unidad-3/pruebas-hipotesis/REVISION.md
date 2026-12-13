# Cine Sinú — El estreno de la evidencia

## Alcance y estado

Técnico profesional · Semestre 2 · Estadística y Probabilidad · Unidad 3 · Pruebas de hipótesis estadísticas. Migración local de Pizarra viva desde origin/main (daa74f1). Primera revisión visual docente realizada en Safari.

## Aprobación docente definitiva

Luz Daniela Pineda aprobó expresamente la versión definitiva de Cine Sinú con sus refinamientos y autorizó su entrega a revisión institucional. Las seis imágenes de evidencias/ incluyen un acta completa generada con un perfil de prueba. No forman parte de la carga de las láminas.

Se preservan literalmente los tres objetivos, las nueve decisiones de las tres actividades, las seis referencias, el logo, ambos enlaces educativos y sus QR locales. Las seis imágenes académicas estáticas se reemplazaron por representaciones SVG y controles. Se retiró la hoja Tailwind del formato anterior. Antes del retiro se verificó su coincidencia con la etiqueta formato-anterior. Se conservan navegación institucional, créditos y eLens.

## Diseño y trazabilidad pedagógica

23 láminas en siete secciones. Introducción 1–2, objetivos 3, contenido 4–15, actividades 16–20, evaluación 21, recursos 22 y bibliografía 23. Los ocho instrumentos cubren secuenciación, formulación, colas, falsas alarmas, p-valor, regla y región crítica, una proporción y comparación A/B.

Las preguntas 1, 3 y 4 trabajan el objetivo 1, las 5 y 6 el objetivo 2 y las 2 y 7–10 el objetivo 3. Las cinco primeras recuperan los temas del cuestionario original con ajustes de precisión y las restantes amplían su aplicación. El motor ofrece retroalimentación tras cada elección. La nota no altera los XP.

Diez descubrimientos de 10 XP y tres misiones de tres tomas de 10 XP. Máximo de 190 XP. Se desbloquean cinco insignias por los diez descubrimientos, cada misión completa y el total de XP. La sala permite retomar prácticas. El acta registra respuestas acreditadas, pendientes, barras, insignias, nombre opcional y dictamen libre. La reflexión y la descarga no dan puntos. El progreso se guarda en el navegador y depende de que se permita el almacenamiento local en ese origen.

## Criterios matemáticos

- Se distingue la hipótesis unilateral completa de la igualdad usada en la frontera para el cálculo. La cola se establece antes de observar los resultados. La decisión usa valores internos sin redondear y p ≤ α incluye igualdad.
- Bajo H₀ se simulan p-valores uniformes independientes en un modelo continuo para visualizar falsas alarmas. La frecuencia observada puede variar.
- Los p-valores de 0,03 y 0,04 son suministrados por el material original. Los tamaños de las reconstrucciones son simulados. Para 65 de 125 frente al 60 % se obtiene z ≈ −1,82574 y p unilateral ≈ 0,0339446. Para 156 y 182 de 325 por versión se obtiene z ≈ 2,04124 y p bilateral ≈ 0,0412268. Se usa la proporción combinada bajo igualdad y se exigen diez éxitos y diez fallos esperados por grupo. La independencia y asignación aleatoria son supuestos del escenario, no se deducen de los conteos.
- Se distingue la mejora de ocho puntos porcentuales del incremento relativo del 16,67 %. El caso rural de consumo de datos y la introducción al error de tipo II son ampliaciones didácticas.

## Validaciones locales de la primera versión

- validar-ova.mjs superado. revisar-ova.mjs revisó 23 láminas de computador y 23 de celular con cero errores finales y dos avisos de descarga externa de eLens bloqueada en pruebas. Se corrigió el límite derecho de la ilustración móvil y se agregaron controles para fijar z.
- Contraste de las funciones JavaScript con erfc de Python y cálculos independientes. 3 316 comprobaciones numéricas con tolerancia absoluta de 10⁻¹² y 13 casos de borde. Comprenden tres direcciones, nueve valores críticos, una y dos proporciones, umbral 0,049 / 0,050 / 0,051 / 0,054, coma, punto, datos inválidos y condiciones de aplicación.
- Recorrido automatizado con perfiles simulados, casos incorrectos e incompletos, reintentos, nueve tomas, diez descubrimientos, cinco insignias y evaluación al 100 % usando las claves programadas sin alterar los XP. Esa prueba verifica la ejecución del cuestionario, no sustituye la revisión docente de los distractores.
- Estados 0, 80, 160 y 190 XP. Se recuperaron los 190 XP y la reflexión al recargar. Prueba adicional en Chrome de acta personalizada sin red y recuperación del nombre, dictamen y texto de 276 caracteres. Con 1500 caracteres continuos la altura de la previsualización pasó de 2781 a 3780 px.
- Chrome a 320 px con toque emulado, cierre con Escape, apertura con Enter, campos con etiquetas y panel sin exceso horizontal. Se comprobó el acceso al extremo inferior de la colección. La revisión visual automática se complementó con inspección de capturas seleccionadas.

## Matriz de compatibilidad de la primera versión

| Entorno | Cobertura efectiva |
|---|---|
| Google Chrome real sin interfaz en macOS | 320, 390, 768 y 1280 px simulados. Cuatro estados por ancho y 16 PNG sin red. Tras los ajustes, recorrido de 1280 y prueba de acceso móvil de 320 |
| WKWebView en macOS | Motor WebKit, cuatro anchos simulados y 16 descargas con HTTP bloqueado tras cargar. Se repitieron los cuatro estados a 320 tras los ajustes |
| Safari, Edge, Firefox y Samsung Internet | Safari tuvo revisión visual docente de la primera versión. Los demás siguen pendientes. WebKit y Chrome aportan evidencia indirecta |
| Windows, Android, iPhone y tabletas físicas | Pendientes |

## Conectividad y recursos de la primera versión

Mediciones individuales en Chrome sin caché, 512 kbps de bajada, 128 kbps de subida, 300 ms de latencia. Suma de cuerpos codificados del documento y recursos, incluidos los compartidos locales y QR. Se excluyen eLens bloqueado, video e infografía externos bajo demanda y evidencias de revisión.

| Ancho | Bytes | Tiempo hasta carga |
|---|---:|---:|
| 1280 px | 561 345 | 9,77 s |
| 320 px | 569 169 | 9,90 s |

La meta inferior a 600 KB se cumple en estas condiciones. La continuidad sin internet requiere mantener abierta la página ya cargada. El QR visible no garantiza acceso al destino. El navegador debe permitir descargas.

## Evidencias y pendientes

Galería docente local separada del repositorio con 88 evidencias, incluidas vistas de ambas resoluciones institucionales, instrumentos, consola y actas de prueba. Sin datos personales reales.

- Contraste con la guía oficial no localizada y comprobación bibliográfica integral.
- Destinos finales de los QR y permisos del video y la infografía. Los QR se decodificaron en el diagnóstico y se conservaron sin cambios.
- eLens en línea, lectores de pantalla, auditoría completa de contraste y recorrido solo con teclado. Sin certificación integral de accesibilidad.
- Navegadores y dispositivos físicos pendientes de la matriz, redes rurales reales y políticas de almacenamiento o descarga restringidas.

## Refinamientos posteriores a la primera revisión docente en Safari

Se conservan objetivos literales, portada, recursos, instrumentos, insignias, evaluación y reglas de XP. Se recibió la aprobación docente definitiva de los refinamientos. Los pendientes anteriores continúan abiertos.

### Cambios

- Sala de montaje con tres símbolos de producción, requisitos alineados y acceso al acta desde ambos extremos. Se retiró la marca automática del estado seleccionado. El encabezado fijo indica la misión y la ficha identifica la toma activa. Solo los aciertos muestran acreditación.
- Escenas 8–11. Cruces y color para las falsas alarmas, frecuencias esperadas y observadas, valores actuales separados del reto, explicación según la comparación exacta y etiquetas fuera de la curva. Se distinguen el área del p-valor y la región crítica.
- Escena 13. Se mantiene la diferencia en puntos porcentuales y el cambio relativo. Si A es cero, el segundo queda indefinido. Se aclara la relevancia práctica del resultado.
- Acta de once apartados con recuentos de escenas, tomas e insignias y respuestas acreditadas diferenciadas de las pendientes. Se conserva la alternativa textual.

### Pruebas de esta intervención

| Entorno local | Evidencia |
|---|---|
| Chrome sin interfaz, anchos simulados de 1280 y 390 px | Cuatro estados por ancho, recorrido correcto, navegación sin XP, reintentos y recuperación de 190 XP y reflexión |
| WKWebView, 320 y 768 px simulados | Mismos estados, recuperación tras recarga y descargas con HTTP bloqueado |
| Chrome, 320 px emulados | Toque, Escape, Enter, etiquetas de campos y reflexión de 1500 caracteres con altura variable |
| Chrome de escritorio | Tab con foco visible en Acta de estreno. Intento con diez errores, resultado 0 de 10 y 190 XP preservados. Intento con las diez claves correctas, 100 % |

Los perfiles de 0, 80, 160 y 190 XP coincidieron con 0/0/0, 8/0/0, 10/6/3 y 10/9/5 escenas, tomas e insignias respectivamente. Comprobación de panel y datos de origen del PNG mediante su alternativa textual, altura del lienzo y descarga local sin conexión tras cargar. Se comprobó además una misión con 1/3 en progreso. No se realizó comparación automática píxel por píxel. El panel llegó hasta la colección con cierre visible sin desborde horizontal en los cuatro anchos.

Se mantienen las diez claves y su relación con los tres objetivos. Se probaron las tres direcciones en los proyectores y se midieron las cajas de las etiquetas en cinco posiciones de z por dirección. Contraste calculado de coral y verde ajustado a 3,39:1. Combinaciones principales de texto de la sala entre 7,98:1 y 10,86:1. No constituye auditoría integral de accesibilidad.

Validación estructural final correcta. Revisor institucional de las 23 láminas en escritorio y celular sin errores y con dos avisos de descarga de eLens. Después de esa ronda se ajustaron los títulos del acta, un color de la curva y el foco, con verificaciones puntuales. Mediciones de la ronda de refinamiento con el mismo perfil de red anterior, sin eLens, antes de los últimos retoques de estilo. A 1280 px, 564 664 bytes y 9,82 s. A 320 px, 572 434 bytes y 9,94 s. No se repitió la medición tras el ajuste de color y foco.

### Resultados reutilizados

Se cotejó el núcleo de cálculo sin cambios. Se conservan las 3316 comprobaciones numéricas y 13 casos de borde de la primera ronda. No se repitió la galería masiva. Se seleccionaron cinco evidencias locales complementarias. La revisión de estos cambios directamente en Safari, la guía, bibliografía, destinos externos, eLens, tecnologías de asistencia, dispositivos físicos y redes reales siguen pendientes.
