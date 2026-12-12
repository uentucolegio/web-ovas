# Referente de Estadística y Probabilidad · Pizarra viva

**La U en tu Colegio · Técnico profesional · Semestre 2 · Unidad 1**
**Docente responsable** Luz Daniela Pineda
**OVA aprobado** [Conceptos fundamentales de estadística](index.html) · Detectives de datos

Esta versión sirve de referencia para los otros ocho OVAs de la asignatura. La aprobación docente corresponde a este OVA. El orden y las intervenciones del último apartado son propuestas pendientes de aprobación.

## Cómo aplicar el referente

1. Leer el original de cada tema, incluidas sus actividades externas, imágenes y evaluación. Registrar vacíos o ambigüedades. Mantener su ruta, objetivos literales, consignas, recursos y bibliografía. Identificar qué contenido complementario necesita cada actividad.
2. Preparar el guion por lámina con propósito, interacción, representación, tratamiento de imágenes y objetivo evaluado. Solicitar el visto bueno del alcance acordado antes de generar.
3. Partir de la [plantilla Pizarra viva](../../../../../_plantillas/pizarra/) y consultar el [piloto de Funciones](../../../../../piloto/funciones/). Aplicar la [guía del Asistente OVA](../../../../../.claude/skills/asistente-ova/SKILL.md). Mantener las siete secciones en orden y los créditos de CINTIA y la Universidad de Córdoba una sola vez.
4. Conservar la unidad visual y variar la pregunta central, el conjunto de datos, los dibujos, las decisiones y la clase de práctica. El número de láminas, misiones, preguntas y XP se decide según los objetivos del tema. Las cifras de este OVA no son cuotas para los demás.

## Diseño, navegación y accesibilidad

- En la lámina 1, distribuir título, contexto y botón de inicio frente a una pizarra ilustrada. Mantener visibles los tres elementos en computador. Lía ocupa un espacio breve y aporta una pregunta concreta.
- Usar la tipografía, los colores, la cuadrícula y el logo institucionales. Reservar la tiza para ejemplos y anotaciones. Presentar los objetivos en una lista alineada con verbos destacados, como en la lámina 3.
- Una idea central por lámina. Combinar una representación y una tarea en dos columnas cuando facilite la comparación. Dividir el contenido si se corta. Evitar reducir la letra para hacerlo caber.
- En computador, usar el motor Reveal institucional, menú de secciones, flechas, contador y botones de recorrido. En celular, respetar la lectura vertical del motor y dejar margen para la barra fija y eLens. Probar los estados con respuestas y mensajes largos.
- Dar nombres accesibles a los controles, etiquetas y valores a las gráficas, foco visible, alternativas de teclado y toque al arrastre, y señales de acierto que incluyan texto. Respetar movimiento reducido. Mantener eLens al final del cuerpo, sin duplicar la voz.
- Priorizar diagramas locales SVG y controles nativos. Documentar procedencia y permisos de las imágenes externas. Usar enlaces y QR locales para recursos, sin incrustar YouTube. Mantener los cambios propios en este directorio, sin editar el motor ni los estilos compartidos.

## Interacción y rigor académico

- Conectar una pregunta cercana al estudiante con datos observables, una decisión y una explicación. Distinguir ejemplos simulados de resultados reales. Combinar situaciones de Córdoba, el colegio, el comercio, la agricultura y el entorno digital cuando sean pertinentes.
- En las láminas 4 y 5, distinguir los 20 registros iniciales de los valores modificables. Siete de veinte equivalen al 35 %. La mayor frecuencia no implica mayoría absoluta. Probar también empates y total cero.
- En la lámina 7, el censo simulado permanece fijo mientras cambia la muestra. Comparar sorteos de igual tamaño antes de cambiarlo. En la 15, comprobar datos pares o impares según el ejercicio, empates de moda, unidades y redondeo.
- Cada control debe producir un cambio interpretable. Explicar cómo actuar, qué observar y qué permite concluir la evidencia. Ante errores, ofrecer una pista y permitir correcciones en la práctica. No presentar una asociación como causalidad ni una simulación como prueba.

## Progreso y evaluación

El referente tiene 22 láminas y cinco objetivos. Los seis descubrimientos de las láminas 4, 5, 7, 8, 10 y 14 valen 10 XP cada uno. Las misiones 17 y 18 aportan 40 XP cada una. La academia de la lámina 16 reúne ocho paradas y tres insignias. El máximo es 140 XP.

- Otorgar puntos solo por acciones verificadas. Cada recompensa tiene un identificador estable. La clave de almacenamiento debe ser exclusiva de cada OVA. Comprobar repeticiones y recarga en el mismo navegador y origen.
- La evaluación de la lámina 19 conserva once preguntas por decisión docente expresa. Para los siguientes guiones partir del intervalo institucional de 5 a 10 preguntas. Cubrir todos los objetivos y comprobar que cada pregunta tenga una respuesta inequívoca, distractores plausibles, explicación y enlace de repaso pertinente.
- Mezclar las opciones conservando su asociación con la respuesta correcta. Separar aciertos y porcentaje de los XP. Reservar el progreso y las insignias para motivar la práctica.

## Comprobaciones del referente

Desde la raíz del repositorio, ejecutar para cada OVA las dos revisiones, sustituyendo la ruta cuando corresponda.

```sh
node scripts/validar-ova.mjs tecnico/semestre-2/estadistica-y-probabilidad/unidad-1/conceptos-fundamentales-estadistica
node scripts/revisar-ova.mjs tecnico/semestre-2/estadistica-y-probabilidad/unidad-1/conceptos-fundamentales-estadistica
```

Revisar la hoja local de capturas en `_capturas/<ruta>/revision.html`. Las capturas y los perfiles temporales de pruebas no forman parte de la entrega en Git.

- El recorrido aprobado se probó en Chrome a 1280, 1024, 768, 390 y 320 píxeles. Se comprobaron navegación de ida y vuelta, teclado, toque emulado, arrastre, activación de voz, simulaciones, misiones, tres insignias y 140 XP sin duplicados tras recargar.
- Se probaron 0, 7 y 11 aciertos de 11, con repaso personalizado y sin variación de XP. Las revisiones institucionales de estructura y de 22 láminas en cada formato finalizaron sin errores ni avisos.
- Conservar la etiqueta `formato-anterior`. Para consultar el original sin reemplazar la versión aprobada, usar `git show formato-anterior:tecnico/semestre-2/estadistica-y-probabilidad/unidad-1/conceptos-fundamentales-estadistica/index.html`.

## Pendientes documentados

| Elemento | Situación y comprobación pendiente |
|---|---|
| Dispositivos y voz | Probar en celular y tableta físicos, comprobar la voz audible de eLens, el foco, el contraste y la legibilidad en ambas orientaciones. La emulación y la activación de voz no cubren toda la experiencia. |
| Video | El QR coincide con el enlace y YouTube reconoció el video. Revisar la reproducción completa y el acceso desde la red escolar. |
| Educaplay | El destino original y su QR devolvieron un error 404. Se ofrece la misión local de clasificación. Solo reponer el recurso externo si se confirma su dirección y se verifica el nuevo QR. |
| Bibliografía | Confirmar la edición española, el año y la autoría de Berenson, Levine y Szabat con la portada legal o el ISBN del ejemplar docente. Se conservó la referencia original. |
| Fotografía del colegio | No se acreditaron autoría ni permiso. Se usa un dibujo propio. La foto queda en el respaldo y solo se reconsiderará si se documenta su procedencia. |

## Secuencia didáctica propuesta para los ocho originales

| Unidad y orden | Tema y actividad que se conserva | Experiencia propia propuesta |
|---|---|---|
| 1 · 2 | Organización y presentación de datos. Encuesta de navegadores de 25 estudiantes. | Construir una tabla y vincular filas con barras y sectores. Detectar un recuento incorrecto y justificar la gráfica elegida. |
| 1 · 3 | Medidas de tendencia central y dispersión. Edades, tiempos de llegada y cuestionario digital. | Ordenar puntos, mover un valor extremo y comparar media, mediana, moda, rango y desviación estándar. |
| 2 · 4 | Conceptos y reglas de probabilidad. Experimentos, tarjetas numeradas y grupo de 20 estudiantes. | Enumerar resultados y filtrar el espacio muestral. Comparar probabilidades simples y condicionadas para decidir si hay independencia. |
| 2 · 5 | Leyes de adición y multiplicación. Dispositivos de 30 estudiantes y visitas web. | Sombrear regiones de Venn y recorrer ramas de un árbol. Detectar doble conteo y justificar qué probabilidades multiplicar. |
| 2 · 6 | Distribuciones de probabilidad. Seis intentos de carga, conteos de errores y calificaciones. | Contrastar binomial, Poisson y normal. Variar parámetros y distinguir masa en un valor de área en un intervalo. |
| 3 · 7 | Estimación puntual e intervalos de confianza. Tiempos de carga, proporciones y una o dos muestras. | Repetir muestreos y comparar cobertura, anchura y precisión. Interpretar un intervalo para una diferencia. |
| 3 · 8 | Pruebas de hipótesis. Formulación, valor p y pruebas A/B. | Fijar hipótesis y significancia antes de ver los resultados. Comparar el valor p con el umbral y redactar una decisión contextualizada. |
| 3 · 9 | Correlación y regresión lineal simple. Relación, coeficiente r y predicción web. | Mover puntos de una nube, observar recta y residuos, analizar valores atípicos y reconocer los límites de una predicción. |

Esta secuencia expresa dependencias pedagógicas. No cambia rutas, índices ni enlaces institucionales.
