/* =========================================================
   OVA [[Título del OVA]] · Familia Idiomas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/simple-present/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-[[slug-del-ova]]-v1',        // única por OVA: guarda el progreso del estudiante
        xpMax: 50,                                 // suma de los XP de misiones y descubrimientos
        descubrimientos: ['ejemplo'],              // ids de los descubrimientos del contenido
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar } = ova;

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
    function alClic(b) {
        if (b.hasAttribute('data-oir-ejemplo')) { voz.hablar($('[data-frase-ejemplo]').textContent, b); return descubrir('ejemplo', b); }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: {},
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: '[[Mensaje para quien saca 80 % o más]]' }
        }
    });
})();
