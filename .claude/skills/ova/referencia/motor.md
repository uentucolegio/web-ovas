# Programar un OVA con el motor común

`comun/motor.js` expone `window.OVA`. Se encarga de:

- la navegación con Reveal, la barra de secciones y el modo celular (debajo de 700 px las láminas se leen hacia abajo);
- el progreso guardado en el navegador, los XP, las insignias y los descubrimientos;
- las misiones por casos y la evaluación.

El `ova.js` de cada OVA solo trae lo propio del tema.

Los pilotos son el ejemplo de **componentes e interacciones**: léelos antes de escribir. La **estructura** la manda la plantilla, porque los pilotos son anteriores a ella: su JS tiene otro nombre (`idiomas.js`, `piloto.js`…), no tienen `ova.json` y sus preguntas no dicen qué objetivo miden. Un OVA migrado sigue la plantilla en esas tres cosas.

## Orden de carga (no se cambia)

```html
<script src="../../../../../comun/vendor/reveal/reveal.js"></script>
<script src="../../../../../comun/vendor/gsap/gsap.min.js"></script>
<!-- opcional: <script src="../../../../../comun/vendor/gsap/MotionPathPlugin.min.js"></script> -->
<script src="../../../../../comun/iconos.js"></script>
<script src="../../../../../comun/motor.js"></script>
<script src="ova.js"></script>
<script src="https://elens.ecodestudio.dev/elens.js"></script>
```

Three.js va con un importmap. El fragmento exacto está en `comun/vendor/README.md`.

## `OVA.crear(opciones)`

```js
const ova = OVA.crear({
    clave: 'ova-<nombre-de-la-carpeta>-v1', // única: guarda el progreso. Escríbela literal (el validador la lee así, no desde una constante). Súbele la versión si cambias las misiones
    xpMax: 50,                               // suma de todos los XP posibles
    descubrimientos: ['ejemplo', 'grafica'], // los que cuentan para la insignia de explorador
    xpDescubrimiento: 10,                    // por defecto 10
    iconoDescubrimientos: 'search',          // ícono del chip (opcional)
    textoInsignia: '¡Insignia!',             // en Idiomas: 'Badge!'
    colores: ['#22c55e', '#fbbf24']          // confeti; usa los de la familia (ver la plantilla)
});
const { $, $$, I, descubrir, completarMision, retro, registrar, sumarXP, ganarInsignia, estado } = ova;
```

| Función | Para qué |
|---|---|
| `descubrir('id', boton)` | marca un descubrimiento (una sola vez) y da XP si está en la lista |
| `completarMision('m1', 'insignia', 40, boton)` | da los XP y la insignia. Devuelve `false` si ya estaba hecha |
| `retro('m1', ok, 'html')` | muestra el mensaje en `[data-retro="m1"]` |
| `registrar(timeline)` | registra una animación de GSAP para que se detenga al cambiar de lámina |
| `$`, `$$`, `I('icono')` | atajos de `querySelector`, `querySelectorAll` y el SVG de un ícono |

## `ova.arrancar(definicion)`

```js
ova.arrancar({
    animaciones: { portada: slide => registrar(gsap.from(...)) }, // por data-anim="portada" en la <section>
    acciones: { probar: boton => descubrir('ejemplo', boton) },   // por data-accion="probar" en un botón
    alClic: boton => { ... },          // cualquier otro botón
    alIniciar: () => { ... },          // pintar el estado inicial
    alEntrar: slide => { ... },        // cada vez que se entra a una lámina, antes de animarla
    alVisible: (slide, visible) => {}, // solo celular: la lámina entra o sale de la pantalla
    reveal: { autoAnimate: true },     // opciones extra de Reveal
    alReveal: Reveal => { ... },       // eventos extra de Reveal (fragmentshown…)
    quiz: { preguntas: QUIZ, mezclarOpciones: false, mensajes: { alto, medio, bajo } }
});
```

Un clic se reparte en este orden:

1. `data-ir`;
2. `acciones`;
3. la misión por casos;
4. `alClic`.

Los elementos con `class="entra"` se animan solos al entrar a la lámina.

## Lo que el motor llena solo (atributos en el HTML)

| Atributo | Se llena con |
|---|---|
| `data-xp` | los XP actuales |
| `data-xp-barra` | el ancho de la barra de progreso |
| `data-desc-cuenta` / `data-desc-numero` | el chip «Descubrimientos 2/4» y el número suelto |
| `data-mision-estado="m1"` | marca la misión como hecha en el centro de misiones (usa `desc` para los descubrimientos) |
| `data-insignia="m1"` | se enciende al ganar la insignia |
| `data-quiz`, `data-quiz-puntos`, `data-quiz-tarjeta` | la evaluación |

## Misión por casos, sin código

```html
<div class="casos" data-mision-casos="m1" data-puntos="40" data-insignia="m1" data-fin="¡Resolviste los tres casos!">
    <div class="m3-caso entra" data-correcta="b"><p>Situación…</p>
        <div><button type="button" data-opcion="a">…</button><button type="button" data-opcion="b">…</button></div></div>
    …
</div>
<p class="retro" data-retro="m1" aria-live="polite"></p>
```

Usa `data-puntos`, no `data-xp`: `data-xp` es el contador que el motor reescribe.

## Evaluación

```js
// Opción múltiple
{ pregunta: '¿…?', opciones: ['…', '…', '…', '…'], correcta: 1, bien: 'Porque…', mal: 'Pista…', objetivo: 'o1' }
// Completar (una o varias respuestas válidas; no distingue mayúsculas ni espacios de más,
// pero sí tildes: si la respuesta lleva tilde, agrega también la versión sin tilde)
{ pregunta: 'She ___ coffee every day.', respuesta: ['drinks'], bien: '…', mal: '…', objetivo: 'o2' }
```

## Eventos (para medir el aprendizaje más adelante)

| Evento | Detalle |
|---|---|
| `ova:diapositiva` | `{ slide }` |
| `ova:descubrimiento` | `{ id }` |
| `ova:mision` | `{ id, xp }` |
| `ova:respuesta` | `{ indice, correcta, objetivo }` |
| `ova:evaluacion` | `{ aciertos, total, porcentaje }` |

Un módulo aparte (como la escena 3D de Bucles) puede dar descubrimientos con `document.dispatchEvent(new CustomEvent('ova:descubrir', { detail: { id, origen } }))`.

## Errores que ya nos pasaron

- **`.reveal p` anula el margen superior** de las clases que van en un `<p>`. Si una nota o una pista queda pegada al bloque de arriba, la regla debe empezar por `.reveal`. La revisión visual lo detecta.
- **Íconos dentro de un dibujo SVG**: `<i data-icono>` no sirve dentro de `<svg>` (sale gigante o no se ve). Ahí va `<svg x y width height class="ico"><use href="#i-nombre"/></svg>`.
- **Selectores como `.caja svg`** también atrapan los íconos (que son `svg`). Usa `.caja > svg` o una clase propia.
- **Cada lámina mide 1280×720.** Si el contenido no cabe, se corta: divídelo en dos láminas, no achiques la letra.
- **En el celular nada puede ser más ancho que la pantalla.** Los títulos largos, el código y las tablas son los sospechosos de siempre.
- **El navegador guarda copias** de los JS: para probar, usa `node scripts/servir.mjs`, que se las prohíbe.
