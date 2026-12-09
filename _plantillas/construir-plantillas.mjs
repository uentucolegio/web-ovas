#!/usr/bin/env node
/* =========================================================
   Genera las plantillas de las cinco familias a partir de una base
   común, para que no se separen con el tiempo.

   Uso:  node _plantillas/construir-plantillas.mjs

   Escribe _plantillas/<familia>/index.html y ova.js. Si cambias la
   estructura común de un OVA, cámbiala aquí y vuelve a ejecutarlo.

   Las rutas a comun/ tienen cinco niveles (../../../../../comun/)
   porque la plantilla se copia a su ruta definitiva:
   tecnico/semestre-N/materia/unidad-N/ova/

   Todo lo que hay que reemplazar va entre [[ y ]]: el validador no
   deja pasar un OVA que conserve alguno.
   ========================================================= */
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = dirname(AQUI);
const C = '../../../../../comun';

/* ---------- Lo propio de cada familia ---------- */
const FAMILIAS = {
    idiomas: {
        nombre: 'Idiomas',
        piloto: 'piloto/simple-present',
        colores: "['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']",
        portada: `
            <div class="tira-portada" aria-hidden="true">
                <div class="vineta v-portada"><span class="vineta-escena"><i class="ico" data-icono="message-circle"></i></span><span class="globo">[[Frase de ejemplo 1 en el idioma]]</span></div>
                <div class="vineta v-portada"><span class="vineta-escena"><i class="ico" data-icono="users"></i></span><span class="globo">[[Frase de ejemplo 2]]</span></div>
                <div class="vineta v-portada"><span class="vineta-escena"><i class="ico" data-icono="circle-help"></i></span><span class="globo">[[Frase de ejemplo 3]]</span></div>
            </div>`,
        animPortada: `slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))`,
        ejemplo: `
        <div class="globo-grande entra" aria-live="polite"><span data-frase-ejemplo>[[Una oración modelo en el idioma]]</span><button type="button" class="oir" data-oir-ejemplo aria-label="Escuchar la oración"><i class="ico" data-icono="volume-2"></i></button></div>
        <p class="regla-chip entra">[[La regla en una frase: qué cambia y por qué]]</p>`,
        // Pronunciación con la voz del navegador (modelo de cada ejemplo, no la lectura de la página)
        jsExtra: `
    /* Pronunciación: voz en inglés del navegador para los ejemplos (la lectura
       de la página la hace elens.js). Cambia 'en-US' si el idioma es otro. */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) return;
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();
`,
        alClic: `
        if (b.hasAttribute('data-oir-ejemplo')) { voz.hablar($('[data-frase-ejemplo]').textContent, b); return descubrir('ejemplo', b); }`,
        alEntrar: `() => { if ('speechSynthesis' in window) speechSynthesis.cancel(); }`
    },
    laboratorio: {
        nombre: 'Laboratorio de código',
        piloto: 'piloto/bucles-iterativos',
        colores: "['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']",
        icono: 'search',
        // Código de la portada: 3 o 4 líneas cortas (unos 24 caracteres) para que quepa en la columna
        portada: `
            <pre class="codigo grande entra" aria-label="Fragmento de código de ejemplo"><code><span class="kw">[[palabra clave]]</span> [[una línea de código del tema]]
    <span class="kw">[[Escribir]]</span> <span class="str">"[[texto]]"</span>
<span class="kw">[[Fin]]</span></code></pre>`,
        animPortada: `slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))`,
        ejemplo: `
        <pre class="codigo entra"><code><span class="kw">[[Inicio]]</span>
    [[instrucción 1]]
    <span class="kw">[[Escribir]]</span> <span class="str">"[[salida]]"</span>
<span class="kw">[[Fin]]</span></code></pre>
        <div class="fila-centro entra"><button type="button" class="btn" data-accion="probar"><i class="ico" data-icono="play"></i> [[Probar]]</button></div>`,
        acciones: `probar: b => descubrir('ejemplo', b)`
    },
    pizarra: {
        nombre: 'Pizarra viva',
        piloto: 'piloto/funciones',
        colores: "['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']",
        portada: `
            <div class="pizarra entra" aria-hidden="true">
                <span class="tiza-titulo">[[Idea central en tiza]]</span>
                <p class="formula" style="color: #f1f5f2">[[f(x) = …]]</p>
            </div>`,
        animPortada: `slide => registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))`,
        ejemplo: `
        <div class="pizarra entra">
            <span class="tiza-titulo">[[Título del ejemplo]]</span>
            <p class="formula" style="color: #f1f5f2">[[expresión o fórmula]]</p>
        </div>
        <div class="fila-centro entra"><button type="button" class="btn" data-accion="probar"><i class="ico" data-icono="play"></i> [[Calcular]]</button></div>`,
        acciones: `probar: b => descubrir('ejemplo', b)`
    },
    taller: {
        nombre: 'Taller de habilidades',
        piloto: 'piloto/lean-canvas',
        colores: "['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']",
        portada: `
            <div class="notas-portada" aria-hidden="true" style="display:flex;flex-wrap:wrap;gap:18px;justify-content:center">
                <span class="nota-adh n1">[[Idea 1]]</span>
                <span class="nota-adh n2">[[Idea 2]]</span>
                <span class="nota-adh n3">[[Idea 3]]</span>
                <span class="nota-adh n4">[[Idea 4]]</span>
            </div>`,
        animPortada: `slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))`,
        ejemplo: `
        <div class="entra" style="display:flex;flex-wrap:wrap;gap:16px">
            <span class="nota-adh n1">[[Paso o idea 1]]</span>
            <span class="nota-adh n3">[[Paso o idea 2]]</span>
            <span class="nota-adh n5">[[Paso o idea 3]]</span>
        </div>
        <div class="fila-centro entra"><button type="button" class="btn" data-accion="probar"><i class="ico" data-icono="sparkles"></i> [[Probar]]</button></div>`,
        acciones: `probar: b => descubrir('ejemplo', b)`
    },
    sala: {
        nombre: 'Sala de máquinas',
        piloto: 'piloto/estructura-app-nube',
        colores: "['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']",
        icono: 'search',
        portada: `
            <div class="cadena entra" aria-hidden="true" style="grid-template-columns: 1fr 1fr">
                <div class="eslabon"><span><i class="ico" data-icono="monitor"></i></span><b>[[Pieza 1]]</b></div>
                <div class="eslabon"><span><i class="ico" data-icono="server"></i></span><b>[[Pieza 2]]</b></div>
            </div>`,
        animPortada: `slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))`,
        ejemplo: `
        <div class="cadena">
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="monitor"></i></span><b>[[Pieza 1]]</b><p>[[Qué hace]]</p></div>
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="server"></i></span><b>[[Pieza 2]]</b><p>[[Qué hace]]</p></div>
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="database"></i></span><b>[[Pieza 3]]</b><p>[[Qué hace]]</p></div>
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="globe"></i></span><b>[[Pieza 4]]</b><p>[[Qué hace]]</p></div>
        </div>
        <div class="fila-centro entra"><button type="button" class="btn" data-accion="probar"><i class="ico" data-icono="play"></i> [[Probar]]</button></div>`,
        acciones: `probar: b => descubrir('ejemplo', b)`
    }
};

/* Las tarjetas de «¿Para qué sirve?»: Sala usa su cadena; las demás, tarjetas */
const paraQue = f => f === 'sala' ? `
        <div class="cadena">
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="lightbulb"></i></span><b>[[Uso 1]]</b><p>[[Ejemplo cercano al estudiante]]</p></div>
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="briefcase"></i></span><b>[[Uso 2]]</b><p>[[Ejemplo del mundo laboral]]</p></div>
            <div class="eslabon fragment fade-up"><span><i class="ico" data-icono="map-pin"></i></span><b>[[Uso 3]]</b><p>[[Ejemplo de la región]]</p></div>
        </div>` : `
        <div class="tarjetas-3">
            <div class="tarjeta fragment fade-up"><span class="tarjeta-icono"><i class="ico" data-icono="lightbulb"></i></span><h3>[[Uso 1]]</h3><p>[[Ejemplo cercano al estudiante]]</p></div>
            <div class="tarjeta fragment fade-up"><span class="tarjeta-icono"><i class="ico" data-icono="briefcase"></i></span><h3>[[Uso 2]]</h3><p>[[Ejemplo del mundo laboral]]</p></div>
            <div class="tarjeta fragment fade-up"><span class="tarjeta-icono"><i class="ico" data-icono="map-pin"></i></span><h3>[[Uso 3]]</h3><p>[[Ejemplo de la región]]</p></div>
        </div>`;

/* ---------- Base común ---------- */
const html = (id, f) => `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OVA: [[Título del OVA]]</title>
    <!-- Formato de diapositivas · Familia ${f.nombre} (plantilla de _plantillas/${id}) -->
    <link rel="stylesheet" href="${C}/vendor/fuentes/fuentes.css">
    <link rel="stylesheet" href="${C}/vendor/reveal/reveal.css">
    <link rel="stylesheet" href="${C}/familias/${id}.css">
    <!-- Estilos propios de este OVA (solo si hacen falta; nunca edites comun/):
    <link rel="stylesheet" href="ova.css"> -->
</head>
<body>

<!-- ============ BARRA SUPERIOR: identidad + navegación por secciones ============ -->
<header class="barra">
    <img src="img/logo.webp" alt="Logo CINTIA" class="barra-logo">
    <div class="barra-titulo">
        <span>[[Materia]] · Unidad [[N]]</span>
        <strong>[[Título del OVA]]</strong>
    </div>
    <nav class="barra-nav" aria-label="Secciones del OVA">
        <button type="button" data-ir="0"><i class="ico" data-icono="rocket"></i><em>Introducción</em></button>
        <button type="button" data-ir="1"><i class="ico" data-icono="target"></i><em>Objetivos</em></button>
        <button type="button" data-ir="2"><i class="ico" data-icono="book-open"></i><em>Contenido</em></button>
        <button type="button" data-ir="3"><i class="ico" data-icono="pencil-line"></i><em>Actividades</em></button>
        <button type="button" data-ir="4"><i class="ico" data-icono="list-checks"></i><em>Evaluación</em></button>
        <button type="button" data-ir="5"><i class="ico" data-icono="paperclip"></i><em>Recursos</em></button>
        <button type="button" data-ir="6"><i class="ico" data-icono="book-marked"></i><em>Bibliografía</em></button>
    </nav>
</header>

<div class="reveal">
<div class="slides">

<!-- =========================================================
     1. INTRODUCCIÓN
     Portada + por qué importa el tema. Una idea por lámina.
     ========================================================= -->
<section id="introduccion">

    <section class="portada" data-anim="portada">
        <div class="portada-grid">
            <div>
                <p class="etiqueta entra">[[Técnico]] · Semestre [[N]] · [[Materia]]</p>
                <h1 class="titulo-xl entra">[[Título]] <span class="resalta">[[palabra clave]]</span></h1>
                <p class="lead entra">[[Una o dos frases que enganchen: para qué le sirve esto al estudiante]]</p>
                <p class="pista entra">Avanza con las flechas <kbd>→</kbd> <kbd>↓</kbd> o deslizando la pantalla</p>
            </div>${f.portada}
        </div>
    </section>

    <section data-anim="entrada">
        <h2 class="entra"><i class="ico" data-icono="lightbulb"></i> [[¿Para qué sirve?]]</h2>
        <p class="lead entra">[[Contexto breve: dónde aparece este tema en la vida del estudiante]]</p>${paraQue(id)}
        <p class="nota fragment fade-up"><i class="ico" data-icono="sparkles"></i> [[Qué va a poder hacer el estudiante al terminar]]</p>
    </section>

</section>

<!-- =========================================================
     2. OBJETIVOS
     Uno por cada objetivo de la guía de aprendizaje, en lista (no
     tarjetas), cada uno con un verbo de aprendizaje en negrita.
     Los mismos objetivos van en ova.json y en la evaluación.
     ========================================================= -->
<section id="objetivos" data-anim="entrada">
    <h2 class="entra"><i class="ico" data-icono="target"></i> Objetivos de aprendizaje</h2>
    <ul class="objetivos">
        <li class="entra"><i class="ico" data-icono="brain"></i><div><b>[[Verbo]]</b> [[resto del objetivo 1]]</div></li>
        <li class="entra"><i class="ico" data-icono="wrench"></i><div><b>[[Verbo]]</b> [[resto del objetivo 2]]</div></li>
    </ul>
    <p class="pista entra"><i class="ico" data-icono="search"></i> En el contenido hay <b>descubrimientos</b> que suman XP.</p>
</section>

<!-- =========================================================
     3. CONTENIDO
     Una lámina por idea, cada una con algo que hacer (explorar,
     mover, comparar). Cada interacción importante es un
     descubrimiento: descubrir('id', boton) en ova.js.
     Componentes más ricos de esta familia: ${f.piloto}/
     ========================================================= -->
<section id="contenido">

    <section data-anim="entrada">
        <span class="descubre-chip" data-desc-cuenta>Descubrimientos 0/1</span>
        <h2 class="entra"><i class="ico" data-icono="book-open"></i> [[Título de la idea 1]]</h2>
        <p class="lead entra">[[Explicación corta, en segunda persona, con un ejemplo concreto]]</p>${f.ejemplo}
    </section>

    <!-- ¿Un video o simulador externo ayudaría aquí? No incrustes YouTube ni inventes URLs:
         deja esta tarjeta (id único recurso-ext-N) para que el docente le pase la URL al agente.
         Tema: [tema] · Buscar: "[términos de búsqueda sugeridos]"
    <p class="nota" id="recurso-ext-1"><i class="ico" data-icono="play"></i> Recurso pendiente.
        Dile a tu agente: «Encontré un recurso para el recurso-ext-1 del OVA. Actualízalo con esta URL: … y ponle el título: …»
        <a class="btn" href="#" aria-disabled="true" style="opacity:.5;pointer-events:none">Ver recurso</a></p>
    -->

</section>

<!-- =========================================================
     4. ACTIVIDADES
     Centro de misiones + una lámina por misión. Las misiones por
     casos funcionan solo con HTML (data-mision-casos + data-puntos).
     ========================================================= -->
<section id="actividades">

    <section data-anim="entrada">
        <h2 class="entra"><i class="ico" data-icono="gamepad-2"></i> Centro de misiones</h2>
        <p class="lead entra">Completa las misiones para ganar XP e insignias. Tu progreso se guarda en este navegador.</p>
        <div class="centro">
            <div class="xp-caja entra">
                <div class="xp-cabecera"><span><i class="ico" data-icono="star"></i> Experiencia</span><span><i data-xp>0</i> / 50 XP</span></div>
                <div class="xp-barra"><div data-xp-barra></div></div>
                <ul class="misiones-lista">
                    <li data-mision-estado="m1">Misión 1 · [[Nombre de la misión]] <em>40 XP</em></li>
                    <li data-mision-estado="desc">Descubrimientos del contenido <em><span data-desc-numero>0</span>/1 · 10 XP</em></li>
                </ul>
            </div>
            <div class="insignias">
                <div class="insignia" data-insignia="m1"><i class="ico" data-icono="award"></i><b>[[Nombre de la insignia]]</b><small>Misión 1</small></div>
                <div class="insignia" data-insignia="explorador"><i class="ico" data-icono="compass"></i><b>Explorador</b><small>Descubrimientos</small></div>
            </div>
        </div>
        <p class="pista entra">La primera misión está en la siguiente lámina.</p>
    </section>

    <section data-anim="entrada">
        <div class="mision-cabecera entra"><h2><i class="ico" data-icono="award"></i> Misión 1 · [[Nombre de la misión]]</h2><span class="xp-chip"><i class="ico" data-icono="star"></i> <i data-xp>0</i> XP</span></div>
        <p class="lead entra">[[Instrucción: qué debe decidir el estudiante en cada caso]]</p>
        <div class="casos" data-mision-casos="m1" data-puntos="40" data-insignia="m1" data-fin="[[Mensaje al completar la misión]]">
            <div class="m3-caso entra" data-correcta="a"><p>[[Caso 1]]</p><div><button type="button" data-opcion="a">[[Opción A]]</button><button type="button" data-opcion="b">[[Opción B]]</button></div></div>
            <div class="m3-caso entra" data-correcta="b"><p>[[Caso 2]]</p><div><button type="button" data-opcion="a">[[Opción A]]</button><button type="button" data-opcion="b">[[Opción B]]</button></div></div>
            <div class="m3-caso entra" data-correcta="a"><p>[[Caso 3]]</p><div><button type="button" data-opcion="a">[[Opción A]]</button><button type="button" data-opcion="b">[[Opción B]]</button></div></div>
        </div>
        <p class="retro" data-retro="m1" aria-live="polite"></p>
    </section>

</section>

<!-- =========================================================
     5. EVALUACIÓN
     Las preguntas van en ova.js (mínimo 5), cada una con el
     objetivo que evalúa.
     ========================================================= -->
<section id="evaluacion" data-anim="entrada">
    <h2 class="entra"><i class="ico" data-icono="list-checks"></i> Evaluación</h2>
    <p class="lead entra">[[Qué evalúa y cuántas preguntas son]]</p>
    <div class="quiz" data-quiz>
        <div class="quiz-puntos" data-quiz-puntos></div>
        <div class="quiz-tarjeta" data-quiz-tarjeta></div>
    </div>
</section>

<!-- =========================================================
     6. RECURSOS
     ========================================================= -->
<section id="recursos" data-anim="entrada">
    <h2 class="entra"><i class="ico" data-icono="paperclip"></i> Recursos para profundizar</h2>
    <p class="lead entra">Escanea el código o abre el enlace.</p>
    <!-- Los mismos recursos/anexos de la guía. Cada uno con su QR local en img/ (nunca api.qrserver.com).
         Generar un QR:  python -c "import qrcode; qrcode.make('URL').save('img/qr-1.png')" -->
    <ul class="recursos">
        <li class="entra">
            <img src="img/qr-1.png" alt="Código QR de [[Nombre del recurso]]" loading="lazy">
            <div><h3>[[Nombre del recurso]]</h3><p>[[Para qué sirve]]</p>
            <a href="[[https://…]]" target="_blank" rel="noopener">Ir al recurso <i class="ico" data-icono="external-link"></i></a></div>
        </li>
    </ul>
</section>

<!-- =========================================================
     7. BIBLIOGRAFÍA + CRÉDITOS (los créditos no se quitan)
     ========================================================= -->
<section id="bibliografia" data-anim="entrada">
    <h2 class="entra"><i class="ico" data-icono="book-marked"></i> Bibliografía</h2>
    <ul class="biblio">
        <li class="entra">[[Apellido, N. (año). <i>Título</i>. Editorial.]]</li>
    </ul>
    <footer class="creditos entra">
        <p>Creado por:</p>
        <p class="creditos-cintia">Centro de Innovación en TIC para el apoyo de la Docencia CINTIA</p>
        <p>Universidad de Córdoba</p>
    </footer>
</section>

</div>
</div>

<script src="${C}/vendor/reveal/reveal.js"></script>
<script src="${C}/vendor/gsap/gsap.min.js"></script>
<script src="${C}/iconos.js"></script>
<script src="${C}/motor.js"></script>
<script src="ova.js"></script>
<script src="https://elens.ecodestudio.dev/elens.js"></script>
</body>
</html>
`;

const js = (id, f) => `/* =========================================================
   OVA [[Título del OVA]] · Familia ${f.nombre}
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: ${f.piloto}/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-[[slug-del-ova]]-v1',        // única por OVA: guarda el progreso del estudiante
        xpMax: 50,                                 // suma de los XP de misiones y descubrimientos
        descubrimientos: ['ejemplo'],              // ids de los descubrimientos del contenido${f.icono ? `\n        iconoDescubrimientos: '${f.icono}',` : ''}
        colores: ${f.colores}
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar } = ova;
${f.jsExtra || ''}
    /* =====================================================
       EVALUACIÓN: mínimo 5 preguntas. Cada una dice qué objetivo
       evalúa (los id de ova.json), para medir el logro por objetivo.
       Opción múltiple: { pregunta, opciones, correcta (índice), bien, mal, objetivo }
       Completar:       { pregunta: 'texto con ___', respuesta, bien, mal, objetivo }
       ===================================================== */
    const QUIZ = [
        { pregunta: '[[Pregunta 1]]', opciones: ['[[A]]', '[[B]]', '[[C]]', '[[D]]'], correcta: 0, bien: '[[Por qué es correcta]]', mal: '[[Pista para repasar]]', objetivo: 'o1' },
        { pregunta: '[[Pregunta 2]]', opciones: ['[[A]]', '[[B]]', '[[C]]', '[[D]]'], correcta: 1, bien: '[[…]]', mal: '[[…]]', objetivo: 'o1' },
        { pregunta: '[[Pregunta 3]]', opciones: ['[[A]]', '[[B]]', '[[C]]', '[[D]]'], correcta: 2, bien: '[[…]]', mal: '[[…]]', objetivo: 'o2' },
        { pregunta: '[[Pregunta 4]]', opciones: ['[[A]]', '[[B]]', '[[C]]', '[[D]]'], correcta: 3, bien: '[[…]]', mal: '[[…]]', objetivo: 'o2' },
        { pregunta: '[[Pregunta 5]]', opciones: ['[[A]]', '[[B]]', '[[C]]', '[[D]]'], correcta: 0, bien: '[[…]]', mal: '[[…]]', objetivo: 'o2' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {${f.alClic || ''}
    }

    ova.arrancar({
        animaciones: {
            portada: ${f.animPortada}
        },
        acciones: {${f.acciones ? `\n            ${f.acciones}\n        ` : ''}},
        alClic,${f.alEntrar ? `\n        alEntrar: ${f.alEntrar},` : ''}
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: '[[Mensaje para quien saca 80 % o más]]' }
        }
    });
})();
`;

/* Ficha del OVA: la leen el validador, la skill y (más adelante) el registro del aprendizaje */
const ficha = id => JSON.stringify({
    titulo: '[[Título del OVA]]',
    programa: 'tecnico',
    semestre: 0,
    materia: '[[slug-de-la-materia]]',
    unidad: 0,
    familia: id,
    estado: 'borrador',
    origen: { tipo: '[[migrado o nuevo]]', ruta: '[[ruta del OVA original o de la guía de aprendizaje]]', version: 'formato-anterior' },
    objetivos: [
        { id: 'o1', verbo: '[[Verbo]]', texto: '[[Objetivo 1 completo, igual que en la lámina de objetivos]]' },
        { id: 'o2', verbo: '[[Verbo]]', texto: '[[Objetivo 2 completo]]' }
    ]
}, null, 2) + '\n';

for (const [id, f] of Object.entries(FAMILIAS)) {
    const dir = join(AQUI, id);
    mkdirSync(join(dir, 'img'), { recursive: true });
    writeFileSync(join(dir, 'index.html'), html(id, f));
    writeFileSync(join(dir, 'ova.js'), js(id, f));
    writeFileSync(join(dir, 'ova.json'), ficha(id));
    const logo = join(RAIZ, 'piloto', 'simple-present', 'img', 'logo.webp');
    if (existsSync(logo)) copyFileSync(logo, join(dir, 'img', 'logo.webp'));
    console.log(`_plantillas/${id}/  (${f.nombre})`);
}
