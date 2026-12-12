# Leyes de adición y multiplicación
## Conexión Sinú — La feria de las probabilidades

Estadística y Probabilidad · Técnico profesional · Semestre 2 · Unidad 2 · OVA 5

Versión local para revisión docente. La evidencia procede de recorridos automatizados en Chrome sin interfaz con datos simulados. No hay validación institucional en GitHub de esta versión.

## Propuesta pedagógica

El grupo coordina una feria en Montería. Debe evitar el doble conteo en las inscripciones, decidir cuántas credenciales imprimir y planear pruebas del portal según el dispositivo y el navegador. Lía acompaña el razonamiento con preguntas, ejemplos y pistas.

Las 24 láminas conservan las siete secciones y los tres objetivos originales. La introducción presenta el problema de las listas repetidas. Las láminas 4 a 16 conectan unión, intersección, exclusión, independencia y probabilidad condicionada. La 17 reúne el progreso, las 18 a 21 desarrollan misiones, la 22 evalúa y las dos últimas conservan recursos y bibliografía.

## Interacción y evaluación

- La comparación de listas, el constructor de Venn y el lector de regiones distinguen pertenencia y doble conteo.
- La matriz moneda–dado, las extracciones y el cambio de grupo de referencia permiten contrastar independencia y dependencia.
- El árbol de visitas y el centro de decisiones traducen probabilidades en cantidades para la feria.
- Las cuatro misiones reúnen los diez ejercicios de origen y cuatro decisiones de planificación. El informe en PNG incluye nombre opcional y justificación.
- Diez descubrimientos de 10 XP y catorce respuestas de 10 XP suman 240 XP. Se obtienen seis insignias. Mi coordinación muestra el avance y permite volver a las actividades.
- Las diez preguntas con retroalimentación se distribuyen entre los objetivos en proporción 3, 4 y 3. La calificación es independiente de los XP.

## Evidencias del recorrido

### Construcción de Venn con seis coincidencias
![Cuatro regiones que suman 40 personas](evidencias/pc-caso8.jpg)

### Árbol de 500 visitas
![Cálculo de la probabilidad conjunta de móvil y Chrome](evidencias/pc-caso14.jpg)

### Mi coordinación durante las misiones
![150 XP, dos insignias y segunda misión en progreso](evidencias/pc-medio.jpg)

## Comprobaciones matemáticas

- Se compararon los tres objetivos con el HTML anterior y se verificaron las diez claves y las opciones distintas por pregunta.
- Venn pasó 4.598.125 particiones válidas con población de 1 a 100. Las regiones son no negativas, suman la población y reconstruyen ambos totales y la unión.
- Se contrastaron 1.030.301 árboles de tres porcentajes enteros entre 0 y 100. Cada hoja coincide con el producto de su camino y las cuatro suman 1 con tolerancia de 10⁻¹².
- Se probaron 16 entradas válidas e inválidas, incluidas coma, punto, fracción, porcentaje y división por cero.
- En inscripciones, (12 + 10 − 4)/30 = 60 %, solo portátil equivale a 8/30 y quedan 12 fuera. En el portal, 0,55 × 0,80 = 0,44 y se esperan 88 de 200 visitas.
- Para la apertura se necesitan 55 + 40 − 15 = 80 credenciales. Con 75 faltan 5. De 500 visitas se esperan 210 de móvil con Chrome y 100 de escritorio con Chrome, 310 en total.

## Validaciones de la versión local

- [x] scripts/validar-ova.mjs aceptó la estructura. scripts/revisar-ova.mjs revisó 24 láminas en computador y 24 en celular. Registró cero errores y dos avisos de descarga DNS, uno por perfil. La prueba bloqueó la red externa y registró la solicitud de eLens.
- [x] Recorrido con Chrome a 1280 × 800, 768 × 1024, 390 × 844 y 320 × 844. Se comprobaron las 24 láminas y los bordes de la evaluación en celular tras ajustar la contención horizontal. La galería local presenta 117 capturas, incluidas vistas superiores e inferiores del panel.
- [x] Avance observado de 0 a 150 y 240 XP. Coincidieron indicadores, barras y número de insignias. La repetición probada de un descubrimiento y de la primera misión no duplicó los puntos. Al recargar se recuperaron los 240 XP, las seis insignias y el texto de justificación.
- [x] Se probó el salto del panel a la lámina 8. Con la ayuda enfocada, Enter abrió y Escape cerró en computador. Se abrió la ayuda mediante toque emulado en los otros tres tamaños. Las demás pruebas combinaron navegación programada y activación de controles en el navegador.
- [x] Se obtuvo 10/10 en los cuatro tamaños y 0/10 en un segundo intento en computador, sin alterar los 240 XP. Se generó un informe de muestra en PNG.

## Archivos y alcance

Se migró index.html y se añadieron ova.css, ova.js, ova.json, REVISION.md y las cinco capturas de evidencias. Se retiraron del formato activo tailwind.css y las figuras estáticas img/tema2-img1.png, img/tema2-img2.png e img/tema2-img3.png. Se mantiene el respaldo en formato-anterior. El logotipo y los dos QR locales permanecen sin cambios. La galería completa y los registros quedan fuera de la entrega de Git en _capturas.

## Pendientes de revisión

- [ ] Contrastar con la guía oficial de aprendizaje, no localizada en el repositorio. Confirmar la pertinencia pedagógica de los cambios con la docente.
- [ ] Verificar integralmente las referencias de Cadena Lozano, Lind, Triola y Walpole, en especial el punto final de la URL de Walpole. Confirmar redirecciones de ME-QR y acceso al video y a la infografía desde la red estudiantil.
- [ ] Probar eLens conectado, lectura audible, lector de pantalla, orden completo de tabulación, contraste y movimiento reducido. La prueba parcial de teclado y toque no certifica accesibilidad integral.
- [ ] Probar Safari y equipos físicos, conexión rural, almacenamiento restringido e impresión o exportación a PDF. La persistencia comprobada corresponde al mismo navegador y origen local.
- [ ] Aprobación docente, comprobaciones de GitHub y revisión institucional.

## Refinamiento de Mi coordinación

La credencial muestra el porcentaje de los XP. Diez pictogramas identifican los descubrimientos. Cada puesto combina ilustración, texto de estado y cantidad de encargos. Las seis insignias tienen símbolos y colores propios, con candado y rótulo cuando están bloqueadas. Se reutiliza el registro de logros existente.

| Evidencia en Chrome | Avance | Puestos | Insignias |
|---|---|---|---|
| [Inicio](evidencias/pc-inicio.jpg) | 0 de 240 · 0 % | Cuatro pendientes | 0 |
| [Durante la feria](evidencias/pc-medio.jpg) | 150 de 240 · 62,5 % | Una misión completa, otra en curso y dos pendientes | 2 |
| [Cierre](evidencias/pc-completo.jpg) | 240 de 240 · 100 % | Cuatro completas | 6 |

El diagrama muestra cantidades sin marcas de corrección. Las láminas 5 y 6 distinguen la imposibilidad de coincidir de una unión con solapamiento. Las láminas 11 a 13 comparan la probabilidad condicionada con la marginal. Si P(A) > 0, hay independencia cuando P(B | A) = P(B). Dos eventos mutuamente excluyentes de probabilidad positiva son dependientes.

## Estándar obligatorio de compatibilidad para los nueve OVAs

Aplicar este protocolo a cada nueva entrega y registrar versión, sistema, dispositivo, método, resultado y pendientes por separado. En esta fase se aplicó únicamente al OVA 5. No implica una certificación retrospectiva de los anteriores.

- Verificar Chrome, Safari, Edge, Firefox y Samsung Internet donde corresponda en computadores Windows y Mac, Android, iPhone y tabletas. Incluir equipos modestos, pantallas pequeñas y conexiones lentas e intermitentes.
- Repetir los simuladores y actividades, errores y aciertos, avance parcial y completo, repetición de premios, recarga, evaluación y apertura del informe descargado. Probar ratón, teclado y controles táctiles. Diferenciar dispositivo físico de emulación.
- Exigir acceso desde el navegador sin instalar programas, extensiones ni aplicaciones. Medir recursos, comprimir imágenes, reutilizar bibliotecas locales y justificar cualquier dependencia externa.

### Matriz de pruebas de este refinamiento

| Entorno | Alcance y resultado |
|---|---|
| Google Chrome 158.0.8127.108 en macOS, navegador real sin interfaz | Recorrido automatizado completo, panel, tres estados, persistencia, evaluación y generación de PNG superados. Ratón simulado sobre puesto de credenciales, Escape y Enter hacia Venn correctos. |
| Chrome con tamaños y entrada emulados | Cuatro dimensiones indicadas arriba. Se comprobaron diez iconos, cuatro puestos, seis insignias, estados, porcentajes y anchos. Toque simulado en la ayuda. Movimiento reducido activado. No acredita Android, iOS ni otros navegadores. |
| Chrome con red interrumpida después de cargar | Navegación del panel y Venn operativos. Con seis coincidencias se obtuvieron 12, 6, 9 y 13. Sin prueba de arranque desconectado ni de red rural real. |
| Safari | Revisión visual docente de la versión anterior. Pendiente repetir el panel refinado y el recorrido funcional. |
| Edge, Firefox y Samsung Internet | Pendientes. No se sustituyeron con cambios en la identificación de Chrome. |
| Windows, teléfonos Android, iPhone, tabletas físicas y equipos de recursos limitados | Pendientes. No se midió consumo en equipos de gama baja. |

HTML, CSS, JS, logotipo y QR propios suman 92.716 bytes sin comprimir. El cálculo excluye motor, fuentes y bibliotecas compartidas, eLens y evidencias de revisión. Los nuevos dibujos son SVG integrados. No se añadieron dependencias externas. Los registros locales incluyen test.log, visual.log, matematicas.log y smoke.log.

## Cierre de compatibilidad tecnológica del OVA 5

Esta matriz actualiza la del refinamiento. Se conservaron los archivos funcionales y se reutilizaron las pruebas matemáticas, visuales, de entradas y de repetición de premios. El validador estructural volvió a pasar. La revisión visual anterior registró cero errores y dos avisos de red.

| Entorno y método | Evidencia funcional | Alcance pendiente |
|---|---|---|
| Chrome 158.0.8127.108 en macOS, navegador real sin interfaz | Tras la carga lenta y el corte, los controles programáticos completaron los simuladores y las cuatro misiones. Panel en 0, 150 y 240 XP, seis insignias, evaluación 10/10 y PNG descargado. Se recuperó el avance tras reconectar. | Windows, hardware modesto y red de campo. |
| WebKit del sistema en macOS, motor integrado mediante WKWebView temporal de 1280 × 800 | Con HTTPS externo bloqueado se comprobaron listas, Venn, regiones, moneda y dado, extracciones, condicionales, árbol, rutas y decisiones. Se completaron cuatro misiones, panel en 0, 150 y 240 XP, seis insignias, 10/10 y descarga PNG mediante el gestor de la vista. Tras recargar la misma sesión se recuperaron 240 XP, seis insignias y justificación. El sistema registró un aviso sandbox_extension_issue_file sin impedir la descarga. | No prueba la aplicación Safari, sus permisos de descarga, el reinicio del navegador ni iOS. |
| Safari real | Revisión visual docente previa al último ajuste. | Repetir la versión refinada en Mac y iPhone. |
| Microsoft Edge | Chrome aporta evidencia parcial del motor Chromium compartido. | Sin sesión independiente de Edge. |
| Firefox y Gecko | Sin navegador ni motor localizado. | Recorrido completo pendiente. |
| Chrome con dimensiones emuladas | Se reutilizaron las cuatro dimensiones anteriores, 24 láminas, evaluación y recarga. La ayuda recibió toques simulados. | No son pruebas físicas de Android, iPhone, tabletas ni Samsung Internet. |

Los dos informes de prueba se abrieron y se inspeccionaron en miniatura. Ambos miden 1200 × 1455 píxeles y muestran gráficos, decisiones, texto de prueba, acreditaciones y créditos. La activación programada de controles no equivale a una auditoría integral con ratón, teclado y lector de pantalla.

### Carga inicial y continuidad de la clase

En Chrome se desactivó la caché y se limitó la descarga a 64.000 bytes/s, la subida a 16.000 bytes/s y la latencia a 300 ms. El evento de carga terminó a los 8,86 s en el recorrido completo contra el servidor local. Es una simulación y no predice los tiempos de producción. Se midieron las entradas de navegación y recursos hasta 1,6 s después de detectar el documento y Reveal listos.

| Recurso | Bytes de contenido local |
|---|---:|
| HTML, JS, CSS e imágenes propios | 92.716 |
| Recursos compartidos de CINTIA | 411.839 |
| Total de 18 respuestas correctas | 504.555 |

Chrome registró 510.278 bytes de transferencia estimada con cabeceras y la consulta automática de favicon.ico (404, cuerpo de 23 bytes, sin efecto funcional observado). Los 504.555 bytes corresponden a contenido útil sin compresión. El total conectado con eLens queda pendiente. No se incluyeron capturas de revisión ni descargas posteriores.

- Reveal.js y motor.js sostienen la navegación, actividades y progreso. La hoja Pizarra viva, Reveal CSS, iconos, GSAP y fuentes locales intervienen en la presentación. Están servidos por la institución y requieren acceso al servidor durante la carga inicial.
- eLens se solicita desde elens.ecodestudio.dev. Se bloqueó en estas pruebas. No se certifica lectura asistida, tiempo de espera ni peso adicional con el servicio activo. El video, la infografía y las redirecciones QR requieren conectividad al consultarlos. Los QR en imagen son locales.
- Se simuló una interrupción total después de cargar. La sesión abierta permitió completar actividades y descargar el PNG. Recargar sin red falló en el servidor local con caché desactivada y política no-store. Al restablecer la red y abrir la misma dirección reaparecieron 240 XP, seis insignias y el comentario. No se verificó pérdida intermitente de paquetes, arranque desconectado en producción ni almacenamiento privado o restringido.
- Para una clase con señal inestable conviene cargar antes de empezar, conservar la pestaña abierta durante el corte y guardar el informe. El progreso depende del almacenamiento del navegador y del mismo origen.

Los registros net.log y wk.log y los dos PNG se conservan en la galería local de revisión, fuera de los archivos destinados al repositorio.
