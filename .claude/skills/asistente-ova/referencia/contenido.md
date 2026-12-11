# Contenido de un OVA

Estas reglas vienen de `context.md` (que sigue valiendo para el formato anterior), adaptadas a las diapositivas. Si alguna choca con `context.md`, en el formato nuevo manda esta.

## Para quién se escribe

Estudiantes de último año de bachillerato y primeros semestres técnicos. Escribe:

- en segunda persona («tú»), como un amigo que explica, no como un libro;
- con ejemplos de su vida diaria y de la región;
- con la menor cantidad de texto posible: el estudiante **hace** más de lo que lee.

En el formato nuevo no hay emojis: el sistema de íconos Lucide los reemplaza (se ven igual en todos los equipos). Usa `<i class="ico" data-icono="…">` donde antes iba un emoji.

## Relación con la guía de aprendizaje (obligatoria)

| Sección | Qué lleva |
|---|---|
| Introducción | el tema de la guía, contado para enganchar: una portada y una lámina de «para qué sirve» |
| Objetivos | **los mismos de la guía, con el mismo texto y en su idioma** (en inglés, si la guía los trae en inglés). Cada uno empieza con su verbo en negrita y va en lista, no en tarjetas. El campo `verbo` de `ova.json` es ese mismo verbo |
| Contenido | información **complementaria** a la guía, sin copiar su desarrollo: ejemplos, casos, datos y simulaciones. Es la sección donde el OVA aporta lo suyo |
| Actividades | **las mismas actividades de la guía**, convertidas en misiones (ver «Misiones» abajo) |
| Evaluación | al crear, **nueva**. Al migrar, conserva las preguntas buenas del original (corrige las ambiguas) y completa hasta tener mínimo 5, de dificultad progresiva y al menos una por objetivo |
| Recursos | los mismos recursos y anexos de la guía, cada uno con su QR local |
| Bibliografía | la misma de la guía, completa |

**Nunca menciones la guía ante el estudiante**: nada de «lo que tu guía no te contó», «a diferencia de la guía» ni «esto complementa tu guía». El OVA se vive como un recurso completo por sí mismo.

Al migrar, el OVA original ya hizo este trabajo: conserva sus objetivos, actividades, recursos y bibliografía. Si sospechas que el original se apartó de la guía (por ejemplo, objetivos inventados), dilo en el resumen; no lo corrijas por tu cuenta.

## Láminas

- **Una idea por lámina.** Si hace falta desplazarse para leerla, son dos láminas.
- **Cuánto cabe**: un título, un párrafo `lead` de una o dos frases y un componente (tarjetas, código, pizarra, figura). Como referencia, unas 60 palabras de texto corrido por lámina; las tarjetas, 15 a 25 palabras cada una.
- **Contenido**: cada lámina tiene algo que hacer (explorar, ejecutar, comparar, mover). Las interacciones importantes son **descubrimientos** que suman XP. Lo normal son de 4 a 8 láminas de contenido.
- **Actividades**: un centro de misiones y luego una lámina por misión (ver «Misiones» abajo).
- El chip de descubrimientos (`descubre-chip`) va solo en las láminas que tienen un descubrimiento.
- **Idiomas**: la interfaz y las instrucciones van en español (barra, títulos de sección, consignas, retroalimentación), porque el estudiante está en niveles A1–A2. Los ejemplos, los diálogos y la práctica van en el idioma que se aprende.

## Misiones

- **El XP se gana solo cuando el OVA comprueba lo que hizo el estudiante.** Nunca por casillas que él mismo marca («ya lo hice») ni por abrir una lámina.
- **Las que se resuelven dentro del OVA** (clasificar, completar, ordenar, decidir) dan XP y una insignia, y aparecen en el centro de misiones.
- **Las que se entregan fuera** (un documento, un audio, un video para el aula virtual) tienen dos caminos:
  - Si el OVA puede revisar algo objetivo del trabajo, la actividad es una misión con XP. Un ejemplo es un texto escrito en el propio OVA, donde se cuentan oraciones afirmativas, negativas y preguntas, o se buscan las partes que pide la consigna. La lista de lo que se revisa se ve y se actualiza mientras escribe, el XP llega cuando cumple todo, y hay un botón para copiar el texto y entregarlo. Ejemplo: misiones 2 y 3 de `tecnico/semestre-2/ingles-ii/unidad-1/present-continuous-technical-work`.
  - Si no hay nada objetivo que revisar (un video, una entrevista), va al final como «Reto para entregar», igual que en el piloto de Idiomas: instrucciones claras, criterios de lo que se espera, sin XP y sin contar en `xpMax`.
- El XP es motivacional: hoy se guarda solo en el navegador del estudiante y no califica nada. Lo que mide el aprendizaje es la evaluación por objetivo.
- Si todas las actividades de la guía son de entregar y ninguna se puede revisar, convierte una parte de cada una en práctica dentro del OVA (por ejemplo, elegir los verbos que va a usar o armar una oración modelo), para que haya al menos dos misiones con XP.
- Si una actividad remite a algo que no está en el OVA (una lista, un anexo), búscalo en los recursos de la guía. Si no está, dilo en el resumen; no lo inventes.
- Las láminas se apilan en vertical dentro de cada sección (`<section>` dentro de `<section>`): las flechas ← → saltan entre secciones y ↑ ↓ recorren la sección.
- Lo que aparece por partes usa `class="fragment fade-up"`. Lo que entra con la lámina usa `class="entra"`.

## Gamificación

- Los puntos, las insignias y el progreso viven **dentro** de Contenido y Actividades. Nada flota sobre el OVA.
- La retroalimentación es inmediata: si el estudiante acierta, se le dice por qué; si falla, una pista para intentarlo otra vez, no solo «incorrecto».
- `xpMax` en `ova.js` es la suma de todos los XP posibles: misiones más descubrimientos. Si no cuadra, la barra nunca se llena.

## Imágenes

Antes de decidir qué hacer con una imagen, ábrela y mírala. Clasifícala así:

| Tipo | Ejemplos | Qué hacer |
|---|---|---|
| Decorativa | foto de stock, adorno, fondo | se borra; la familia ya pone el ambiente |
| Con contenido | diagrama, infografía, tabla, gráfica | se conserva en la lámina donde explica algo, con un `alt` que diga lo que muestra. Si se puede, se rehace como componente de la familia: una tabla en imagen pasa a tabla real, y una gráfica sencilla al pizarrón o a un SVG que se construye |
| Captura de una herramienta | pantalla de Excel, de un programa o de un sitio | se conserva como figura con su `alt`; sirve para que el estudiante reconozca la herramienta |
| Código QR | `qr-*.png` | se conserva si su recurso sigue en Recursos |

- Una infografía con mucho texto no cabe en una lámina: toma sus ideas y repártelas en láminas, o úsala completa como recurso. No la achiques hasta que no se lea.
- Ninguna imagen debe pesar más de 500 KB. Si pesa más, redúcela con `node scripts/reducir-imagenes.mjs <ruta del OVA>`: la deja en WebP de 1600 px como máximo y corrige los nombres en el OVA. El validador avisa de las imágenes pesadas y de las que el OVA no usa.
- Nunca descargues imágenes de internet ni las generes: solo valen las del OVA original, las de la guía, las del material adicional y los QR.

## Recursos externos

Si un video o un simulador ayudaría en el Contenido, **no lo incrustes ni inventes la URL**. Deja la tarjeta `recurso-ext-N` que viene comentada en la plantilla, con el tema y los términos de búsqueda sugeridos en el comentario. El docente encuentra el recurso y se lo pasa al agente.

## Evaluación

- De 5 a 10 preguntas, de opción múltiple o de completar.
- Cada pregunta tiene `objetivo: 'oN'` con el id del objetivo que mide (los de `ova.json`). Así, más adelante, se podrá medir el logro por objetivo.
- Los distractores son creíbles: errores reales que comete un estudiante, no opciones absurdas.
- `bien` explica por qué es correcta y `mal` da una pista. El motor agrega la respuesta correcta al final de `mal`.
- Mezcla la posición de la respuesta correcta, o usa `mezclarOpciones: true`.

## Accesibilidad

- `elens.js` al final del `<body>`: obligatorio. Lee la página en voz alta, así que no agregues lectura propia (la excepción es la pronunciación de ejemplos en Idiomas).
- Todo botón es un `<button type="button">` con texto o `aria-label`. Las imágenes llevan `alt` y las figuras decorativas `aria-hidden="true"`.
- No dependas solo del color para decir si algo está bien o mal: acompáñalo de un ícono o de texto.
- El motor respeta `prefers-reduced-motion`: no agregues animaciones que lo ignoren.
