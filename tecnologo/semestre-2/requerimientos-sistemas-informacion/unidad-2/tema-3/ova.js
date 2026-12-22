/* =========================================================
   OVA Casos de uso UML · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-casos-uso-v1',
        xpMax: 120,
        descubrimientos: ['notacion', 'flechas'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* El descubrimiento se gana al responder bien la pregunta de comprobación, no por
       tocar. La pregunta está en el HTML ([data-comprueba]): data-bien explica el acierto
       y data-pista ayuda a corregir cada opción errada. */
    function mostrarComprobacion(id) {
        const caja = $(`[data-comprueba="${id}"] > div`);
        if (!caja.hidden) return;
        caja.hidden = false;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
    }
    function responderComprobacion(b) {
        const zona = b.closest('[data-comprueba]'), caso = b.closest('.m3-caso'), r = $('.retro', zona);
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.opcion === caso.dataset.correcta;
        $$('button', caso).forEach(o => o.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = I(ok ? 'circle-check' : 'lightbulb') + ' ' + (ok ? '¡Correcto! ' + caso.dataset.bien : 'Todavía no. ' + b.dataset.pista);
        if (ok) { caso.classList.add('resuelto'); descubrir(zona.dataset.comprueba, b); }
    }

    const vistos = { notacion: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    function verFlechas(b) {
        const nota = $('[data-flechas-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('flechas');
    }

    /* EVALUACIÓN: las 6 preguntas del OVA */
    const QUIZ = [

        { pregunta: '¿Qué representa un óvalo en un diagrama de casos de uso?', opciones: ['Un actor', 'Un caso de uso', 'Una clase'], correcta: 1, bien: 'El óvalo es la meta del actor: el caso de uso.', mal: 'El actor es el muñeco; el óvalo es el caso de uso.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el formato correcto para nombrar un caso de uso?', opciones: ['Adjetivo + sustantivo', 'Verbo + objeto', 'Sustantivo + sigla técnica'], correcta: 1, bien: 'Verbo + objeto: "Consultar saldo", "Agendar cita".', mal: 'La regla es verbo + objeto, con la meta del actor en su lenguaje.', objetivo: 'o2' },
        { pregunta: '¿Cuándo se debe usar la relación «include»?', opciones: ['Cuando el comportamiento es opcional', 'Cuando el comportamiento siempre se incluye', 'Cuando hay condiciones especiales'], correcta: 1, bien: '«include» es obligatorio: el base siempre lo ejecuta.', mal: 'Lo opcional es «extend»; «include» siempre ocurre.', objetivo: 'o3' },
        { pregunta: '¿En qué dirección apunta la flecha en una relación «include»?', opciones: ['Del caso incluido al caso base', 'Del caso base al caso incluido', 'En ambas direcciones'], correcta: 1, bien: 'Del base al incluido: quien manda invoca.', mal: 'La flecha sale del caso base, que siempre requiere el incluido.', objetivo: 'o3' },
        { pregunta: '¿Cuál es un error común al crear diagramas de casos de uso?', opciones: ['Usar nombres con verbo + objeto', 'Usar nombres técnicos como "CRUD"', 'Documentar los casos de uso textualmente'], correcta: 1, bien: '"CRUD" y términos técnicos rompen el lenguaje del actor.', mal: 'Verbo+objeto y especificación textual son buenas prácticas, no errores.', objetivo: 'o4' },
        { pregunta: 'Para que un diagrama de casos de uso quede completo y claro debe incluir:', opciones: ['Solo los actores del sistema', 'Los actores, los casos de uso, el límite del sistema y las relaciones', 'Solo los óvalos con los casos de uso'], correcta: 1, bien: 'Completo = actores + casos de uso + límite del sistema + relaciones.', mal: 'Un diagrama completo integra actores, casos de uso, límite del sistema y relaciones.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.closest('[data-comprueba]')) return responderComprobacion(b);
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'ver-flechas': verFlechas },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Diagramas listos para el documento de requerimientos!' } }
    });
})();
