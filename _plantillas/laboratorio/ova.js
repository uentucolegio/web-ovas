/* =========================================================
   OVA [[Título del OVA]] · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/bucles-iterativos/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-[[slug-del-ova]]-v1',        // única por OVA: guarda el progreso del estudiante
        xpMax: 50,                                 // suma de los XP de misiones y descubrimientos
        descubrimientos: ['ejemplo'],              // ids de los descubrimientos del contenido
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar } = ova;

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
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            probar: b => descubrir('ejemplo', b)
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: '[[Mensaje para quien saca 80 % o más]]' }
        }
    });
})();
