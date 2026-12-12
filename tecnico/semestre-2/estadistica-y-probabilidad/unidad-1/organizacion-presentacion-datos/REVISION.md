# Del dato al gráfico · Revisión docente de la segunda versión

Técnico profesional · Semestre 2 · Unidad 1 · Estadística y Probabilidad

## Alcance académico

Pendiente de contrastar con la guía oficial de aprendizaje. La fuente de migración es el OVA guardado en `formato-anterior`. Los tres objetivos coinciden literalmente con el original y con la ficha actual. Luz Daniela Pineda aprobó la versión final en los componentes visual, pedagógico y funcional. La aprobación institucional está pendiente. Al recibir la guía, cotejar introducción, objetivos, consignas, fórmulas, recursos y ediciones bibliográficas. Confirmar si se exigen frecuencias acumuladas o un método específico para construir intervalos. Registrar las diferencias que se encuentren y comunicar los ajustes necesarios en la revisión institucional.

## Recorrido para comprobar la versión

- En la lámina 5, clasificar las veinte fichas. Los conteos de las cuatro redes son 8, 5, 4 y 3.
- En la 8, alternar tabla, barras y sectores. Probar empates, un único producto y total cero. Si no hay ventas, las proporciones quedan indefinidas. Las cifras se redondean al mostrarlas.
- En la 10, los conteos 2, 5, 6 y 7 de 20 equivalen a 10, 25, 30 y 35 por ciento. Los ángulos de 36°, 90°, 108° y 126° completan una vuelta.
- En la 11, los 12 tiempos de 0,4 a 3,9 s se distribuyen en intervalos cerrados a la izquierda y abiertos a la derecha. Con amplitud de 1 s resultan 2, 3, 4 y 3 observaciones. Con amplitud de 2 s resultan 5 y 7. El valor 2 entra en [2, 3) o [2, 4), según la agrupación.
- En la 12, cambiar A2 de Instagram a otra red. El resultado pasa de 8/20 a 7/20 y del 40 % al 35 %.
- En las láminas 15 a 17, reconstruir los conteos 11, 6, 5 y 3 sobre 25. Edge representa 0,24 o 24 %. Resolver los ocho encargos y redactar el titular. Chrome lidera con 44 %, sin mayoría absoluta, y aventaja a Edge por cinco respuestas. La redacción libre requiere autoevaluación y queda en el navegador.
- En la 18, revisar el resultado y los enlaces de repaso. Las diez preguntas son independientes de los XP.

## Pruebas locales

El validador estructural pasó. El revisor recorrió las 21 láminas en computador y celular sin errores y con una advertencia por formato al bloquear la descarga externa de eLens. Se mantuvo el script institucional. Se comprobaron navegación, controles, interacción táctil emulada, cuatro insignias, repetición de misiones, recarga con 170 XP y transición desde un estado de prueba de 130 XP. Con 0, 6 y 10 aciertos se obtuvieron 0 %, 60 % y 100 %, sin modificar la experiencia. Anchos ensayados en Chrome sin interfaz de usuario de 320, 390, 768, 1024 y 1280 píxeles.

La galería local se guarda en `_capturas/`, bajo la misma ruta del OVA. Los archivos de la galería quedan fuera de Git. Las capturas de la revisión sin internet no muestran eLens.

## Pendientes técnicos

Comprobar voz y navegación con eLens conectado, lector de pantalla, dispositivos físicos, reproducción completa del video y juego externo en la red escolar. Las prácticas internas funcionan sin internet cuando están disponibles los archivos locales del OVA y las bibliotecas institucionales. El progreso y borrador dependen del almacenamiento permitido para el navegador y origen utilizados.

## Ajustes finales para revisión docente · 12 de diciembre de 2026

Se conservaron las 21 láminas, los objetivos, las siete secciones, la clave de progreso, el máximo de 170 XP, las tres misiones y las cuatro insignias. Solo se intervinieron las siguientes láminas.

- **5.** Leyenda para IG, FB, TT y WA. El recuento al clasificar las fichas se mantiene en 8, 5, 4 y 3.
- **8.** Seleccionar un producto para ver el conteo, la proporción y el porcentaje con sus cálculos. Se comprobaron 30 %, 20 %, 37,5 % y 12,5 % en el ejemplo base y la indicación de valores indefinidos con total cero.
- **11.** Ejes de tiempo y frecuencia con escala numérica y comparación gráfica de intervalos contiguos y categorías separadas. Se probaron los 12 tiempos en las dos agrupaciones. Las frecuencias fueron 2, 3, 4, 3 y 5, 7.
- **12.** Simulador local de funciones concretas. El selector de filas recorre A2:A21 en grupos de cinco. En 2–6, seleccionar C2, C6 y D2 para ver CONTAR.SI, CONTARA y el cociente con referencia fija. Se verificaron 8/20 = 40 %, 7/19 ≈ 36,84 % y el caso sin respuestas. El simulador muestra fórmulas y permite editar datos. No ejecuta fórmulas arbitrarias.
- **17.** Descarga PNG de la edición terminada, generada en el navegador. Se comprobó el archivo de 1200 × 1520 píxeles con barras y comentario. La fuente indica que la encuesta es simulada.
- **18.** Diez preguntas revisadas con datos de partida y retroalimentación. En el perfil temporal se completó la misión 3 y se verificó que sus 40 XP se mantuvieron tanto con 0/10 como con 10/10.

El validador de estructura pasó. Se usó la comprobación de láminas del revisor institucional en un ensayo focalizado con Chrome sin interfaz y anchos de 1280, 390 y 320 píxeles. Tras paginar la hoja se repitió la comprobación de la lámina 12. Sin desbordamientos detectados en los estados comprobados. La descarga de eLens se bloqueó deliberadamente al simular la falta de internet. Las pruebas de esta ronda no cubren los demás temas ni sustituyen las verificaciones pendientes de la guía oficial, eLens con conexión y dispositivos físicos.

Evidencias en la subcarpeta local `ajustes/` de la galería. Las capturas generales de la ronda anterior son históricas.

## Auditoría transversal de compatibilidad · OVA 2 · 12 de diciembre de 2026

**Del dato al gráfico** · PR #101 · Base auditada 1edd769900e00e99ad5dcee56a46d0cd1b0e92d9. Se repitieron los recorridos con el ajuste local. Esta actualización local no informa una nueva comprobación de GitHub.

### Evidencia directa

- Chrome real en macOS sin interfaz. Recuento, tablas, laboratorio gráfico, hoja de cálculo, decisiones editoriales y descarga de La Voz del Aula en PNG.
- WebKit mediante WKWebView temporal en macOS. Recorrido programado con servidor local y HTTPS externo bloqueado. Se recuperó el avance al recargar en la misma sesión.
- En ambos entornos se comprobaron 21 láminas disponibles, 5 descubrimientos, 3 misiones, 170 XP, 4 insignias y 10/10 aciertos con respuestas conocidas. Se registró retroalimentación en los aciertos y se comprobó un error en Chrome durante la auditoría. El puntaje de prueba no corresponde a un estudiante.
- Validadores institucionales de estructura y revisión visual sin errores. Dos avisos de descarga por bloqueo de la red externa, uno por perfil. No se repitieron pruebas combinatorias al permanecer intacto el JavaScript.

### Emulación, accesibilidad y alcance

Chrome con vistas de 1280 × 800, 768 × 1024, 390 × 844 y 320 × 844. Se recorrieron las láminas en los cuatro tamaños. Enter con foco y clic avanzaron desde la portada en computador. El toque emulado avanzó en los tres tamaños restantes. La activación programada del recorrido completo no sustituye una auditoría integral por método de entrada.

### Carga y continuidad de la sesión

| Medición | Contenido útil en bytes | Transferencia estimada en bytes | Carga en segundos |
|---|---:|---:|---:|
| Base auditada | 498.016 | 503.139 | 8,70 |
| Ajuste local | 501.776 | 507.499 | 8,77 |

Chrome a 1280 px en servidor local, caché desactivada, 512 kb/s de bajada, 128 kb/s de subida y 300 ms de latencia. Se incluyen motor, bibliotecas, estilos y fuentes compartidos. Se excluyen eLens bloqueado y los enlaces externos. La transferencia incluye cabeceras y la consulta auxiliar de favicon con respuesta 404. Son mediciones individuales, no garantías de rendimiento.

Tras cortar la red con la página cargada se completó el recorrido y la evaluación y se descargó el PNG. La recarga desconectada falló. Al reconectar y volver al mismo origen se recuperaron los XP, descubrimientos, misiones e insignias. No se garantiza la conservación de todas las respuestas parciales.

En la lámina 19 se sustituyó la carga diferida por carga inmediata. Los dos archivos originales (3.758 bytes en total) y sus enlaces de YouTube y Educaplay siguen idénticos. Antes, ambos QR quedaban en blanco al abrir Recursos tras el corte. Ahora los dos miden 150 px de ancho natural al cargar y al cortar. Core Image leyó ambos códigos desde las capturas de 1280 y 320 px. Poder leer el QR sin red no da acceso a su destino externo. La nota de la lámina 12 pasó de 12 a 22 px de margen CSS. En la vista de 768 px la separación renderizada pasó de unos 7 a 12,7 px sin el aviso anterior. Se midieron 22 px en los dos anchos de celular.

### Evidencia indirecta y pendientes

- Chrome aporta evidencia indirecta para Chromium y WebKit para Safari. Pendiente prueba directa de esta versión en Safari, Edge, Firefox, Samsung Internet, Windows, Android, iPhone, tabletas físicas y equipos de recursos limitados.
- Pendientes eLens conectado, lectura audible y lector de pantalla, recorrido de teclado completo, contraste, cámara física, enlaces y destinos finales, conexión rural real y almacenamiento restringido. Mantener pendientes académicos, guía oficial y bibliografía hasta contraste documental.
- Consultar con CINTIA el inicio sin conexión antes de proponer cambios en componentes compartidos. No se implementó almacenamiento adicional.

### Estándar de trabajo para los nueve OVAs

En cada entrega, diseñar un producto descargable que refleje el aprendizaje y la narrativa propios. Registrar compatibilidad por navegador, motor, dispositivo y método de entrada. Medir con red limitada, interrupción y reconexión. Optimizar recursos preservando calidad. Probar progreso persistente, premios sin duplicados, evaluación independiente y accesibilidad. Conservar evidencias visuales reales, registros y límites en REVISION.md. Este estándar no certifica retroactivamente las pruebas pendientes.
