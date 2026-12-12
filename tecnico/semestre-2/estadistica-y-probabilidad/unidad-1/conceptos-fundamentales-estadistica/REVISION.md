# Revisión docente y técnica · Conceptos fundamentales de estadística

## Antecedente · Auditoría de la versión publicada · OVA 1 · 12 de diciembre de 2026

**Detectives de datos** · PR #100 · Base auditada d4b0fe5a602e27cf260b12e4d9acbc2f330770e4. Esta sección describe el estado anterior al expediente. Los resultados de la implementación local figuran al final. Esta actualización local no informa una nueva comprobación de GitHub.

### Evidencia directa

- Chrome real en macOS sin interfaz. Proceso de investigación, gráficas, tarjetas y clasificación de variables. En esta versión de base, el resultado solo se consultaba en pantalla.
- WebKit mediante WKWebView temporal en macOS. Recorrido programado con servidor local y HTTPS externo bloqueado. Se recuperó el avance al recargar en la misma sesión.
- En ambos entornos se comprobaron 22 láminas disponibles, 6 descubrimientos, 2 misiones, 140 XP, 3 insignias y 11/11 aciertos con respuestas conocidas. Se registró retroalimentación en los aciertos y se comprobó un error en Chrome durante la auditoría. El puntaje de prueba no corresponde a un estudiante.
- Validadores institucionales de estructura y revisión visual sin errores. Dos avisos de descarga por bloqueo de la red externa, uno por perfil. No se repitieron pruebas combinatorias al permanecer intacto el JavaScript.

### Emulación, accesibilidad y alcance

Chrome con vistas de 1280 × 800, 768 × 1024, 390 × 844 y 320 × 844. Se recorrieron las láminas en los cuatro tamaños. Enter con foco y clic avanzaron desde la portada en computador. El toque emulado avanzó en los tres tamaños restantes. La activación programada del recorrido completo no sustituye una auditoría integral por método de entrada.

### Carga y continuidad de la sesión

| Medición | Contenido útil en bytes | Transferencia estimada en bytes | Carga en segundos |
|---|---:|---:|---:|
| Base auditada | 573.364 | 579.387 | 9,94 |


Chrome a 1280 px en servidor local, caché desactivada, 512 kb/s de bajada, 128 kb/s de subida y 300 ms de latencia. Se incluyen motor, bibliotecas, estilos y fuentes compartidos. Se excluyen eLens bloqueado y los enlaces externos. La transferencia incluye cabeceras y la consulta auxiliar de favicon con respuesta 404. Son mediciones individuales, no garantías de rendimiento.

Tras cortar la red con la página cargada se completó el recorrido y la evaluación. La recarga desconectada falló. Al reconectar y volver al mismo origen se recuperaron los XP, descubrimientos, misiones e insignias. No se garantiza la conservación de todas las respuestas parciales.

Se conserva la versión funcional de referencia. Se midieron 141.196 bytes de fuentes compartidas. Cualquier ajuste de tipografías requiere coordinación con CINTIA. Recursos externos de YouTube y Colombia Aprende.

### Evidencia indirecta y pendientes

- Chrome aporta evidencia indirecta para Chromium y WebKit para Safari. Pendiente prueba directa de esta versión en Safari, Edge, Firefox, Samsung Internet, Windows, Android, iPhone, tabletas físicas y equipos de recursos limitados.
- Pendientes eLens conectado, lectura audible y lector de pantalla, recorrido de teclado completo, contraste, cámara física, enlaces y destinos finales, conexión rural real y almacenamiento restringido. Mantener pendientes académicos, guía oficial y bibliografía hasta contraste documental.
- Consultar con CINTIA el inicio sin conexión antes de proponer cambios en componentes compartidos. No se implementó almacenamiento adicional.

### Estándar de trabajo para los nueve OVAs

En cada entrega, diseñar un producto descargable que refleje el aprendizaje y la narrativa propios. Registrar compatibilidad por navegador, motor, dispositivo y método de entrada. Medir con red limitada, interrupción y reconexión. Optimizar recursos preservando calidad. Probar progreso persistente, premios sin duplicados, evaluación independiente y accesibilidad. Conservar evidencias visuales reales, registros y límites en REVISION.md. Este estándar no certifica retroactivamente las pruebas pendientes.

## Informe del detective de datos · Versión local para aprobación docente

Se añade acceso en las láminas 16 y 18, con un diálogo nativo, vista ampliable, lectura alternativa en texto y exportación local de un PNG. Se mantienen las 22 láminas, seis descubrimientos, dos misiones, tres insignias, 140 XP y la evaluación independiente de once preguntas. Los cambios se concentran en ova.js, ova.css y este documento. Se reutilizan los dibujos de Lía y las insignias. No se añadieron servicios, bibliotecas ni archivos compartidos.

### Evidencia de aprendizaje y privacidad

El expediente reúne identificación opcional, pistas, clasificación de variables, definiciones, barras con recuentos de fichas asignadas, insignias, balance de XP, reflexión y créditos. No se asignan premios por consultar o exportar. Se etiqueta el borrador y se conserva por separado la última entrega correcta. Los espacios sin asignar no se rellenan. Un logro histórico sin respuestas figura como tal y no genera una distribución ficticia.

Se conserva la clave de progreso previa. El nuevo apartado expediente contiene respuestas y reflexión en el almacenamiento del navegador. El nombre solo se usa en la vista y la descarga. En computadores compartidos conviene usar perfiles separados y evitar información sensible en el comentario. El navegador no transfiere el registro entre dominios, puertos o dispositivos.

### Pruebas de la versión actual

- Chrome real en macOS sin interfaz y WKWebView temporal, motor WebKit. Se generaron PNG en los estados inicial (0 XP), parcial (60 XP, seis pistas, tres clasificaciones en borrador) y completo (140 XP). Se probó repetir la descarga a 140 XP sin cambiar los logros. Las imágenes de las dos descargas completas coincidieron en cada entorno.
- Chrome recorrió 22 láminas a 1280, 768, 390 y 320 px. En cada tamaño se abrió el panel, se comprobó la conservación de la clasificación parcial y la reflexión al recargar, se terminó el recorrido y se activó la ampliación. Enter, Escape y clic en computador y toque emulado en los otros tamaños. Las capturas corresponden a Chrome.
- WebKit probó los mismos cuatro anchos en vistas de 844 px de alto. Se guardaron los PNG mediante el gestor de la vista y se recuperaron ambas entregas, la reflexión y los logros en la misma sesión. Se registraron avisos del entorno de aislamiento sin impedir las descargas.
- En Chrome se simuló un perfil anterior retirando solo el apartado nuevo de un registro completo de prueba. Se conservaron 140 XP y tres insignias, con dos avisos de respuestas históricas sin registrar. No se mostró un reparto inventado. La evaluación automatizada obtuvo 11/11 con retroalimentación y mantuvo 140 XP.
- Se probaron en Chrome un nombre de 80 caracteres y una reflexión de 600 caracteres sin espacios. El lienzo adaptó la altura de 2366 a 3014 px para ese caso, con ancho de 1080 px. El texto muy fragmentado se compacta para evitar un lienzo excesivo. El nombre no reapareció al volver a abrir el informe.
- Validación estructural aprobada. Revisión visual institucional de computador y celular sin errores y con dos avisos DNS al bloquear la red externa. Se reutilizaron las verificaciones académicas de la versión de base.

### Carga inicial y corte de red

| Chrome a 1280 px | Contenido útil | Transferencia estimada | Carga observada |
|---|---:|---:|---:|
| Antes | 573.364 B | 579.387 B | 9,94 s |
| Con expediente | 588.926 B | 594.949 B | 10,18 s |

El contenido útil se calcula con las respuestas HTTP 200. La transferencia incluye la solicitud auxiliar de favicon y cabeceras. Se usó el mismo protocolo de red de la auditoría. La diferencia temporal entre dos mediciones no mide por sí sola el coste del código. Los archivos PNG se crean a petición.

Chrome generó y descargó el informe sin red tras la carga inicial. Recargar sin conexión siguió fallando y el progreso se recuperó al reconectar. WebKit también generó los PNG con HTTP y HTTPS bloqueados después de cargar, tras verificar el bloqueo con una petición de control. Esto no garantiza inicio sin internet.

### Pendientes

Revisión docente, Safari como aplicación, Firefox, Edge, Samsung Internet, dispositivos físicos y pruebas de accesibilidad integral. Pendientes los destinos externos, eLens conectado y las verificaciones académicas de la sección anterior. Las capturas, registros y PNG de muestra se conservan en una galería local fuera de Git.
