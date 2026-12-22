/* =========================================================
   OVA Priorización y gestión de cambios · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-priorizacion-cambios-v1',
        xpMax: 120,
        descubrimientos: ['moscow', 'impacto'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { moscow: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) abrirComprobacion(id);
    }

    /* Comprobación: el descubrimiento se gana al responder bien la pregunta que aparece tras explorar */
    function abrirComprobacion(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (!caja || !caja.hidden) return;
        caja.hidden = false;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]');
        if (caja.classList.contains('resuelto')) return;
        const ok = b.dataset.responde === 'si', r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = (ok ? '¡Correcto! ' : 'Todavía no. ') + b.dataset.porque + (ok ? '' : ' Inténtalo otra vez.');
        if (!ok) return;
        caja.classList.add('resuelto');
        descubrir(caja.dataset.comprueba, b);
    }

    function verImpacto(b) {
        const nota = $('[data-impacto-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        abrirComprobacion('impacto');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [

        { pregunta: '¿Cuál es el objetivo principal de la priorización de requerimientos?', opciones: ['Eliminar todos los requerimientos que no sean esenciales', 'Establecer un orden relativo para orientar decisiones de análisis, entrega y validación', 'Documentar todos los requerimientos en orden alfabético'], correcta: 1, bien: 'Priorizar = orden justificable para decidir qué va primero.', mal: 'No elimina ni ordena alfabéticamente: establece prioridad relativa.', objetivo: 'o1' },
        { pregunta: 'En el método MoSCoW, ¿qué significa la categoría "Should have"?', opciones: ['Esencial para que la versión sea viable o conforme', 'Importante; existe una alternativa temporal aceptable', 'No se incluirá en esta versión; queda registrado'], correcta: 1, bien: 'Should: importante pero con alternativa temporal.', mal: 'Eso describe Should: importante, no indispensable, con alternativa.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la fórmula del método WSJF (Weighted Shortest Job First)?', opciones: ['Valor × Esfuerzo', 'Costo del retraso (Cost of Delay) ÷ Tamaño del trabajo', 'Urgencia + Riesgo - Dependencia'], correcta: 1, bien: 'WSJF = Costo del retraso (Cost of Delay) ÷ Tamaño del trabajo: lo más costoso de esperar primero.', mal: 'Es Costo del retraso (Cost of Delay) ÷ Tamaño del trabajo.', objetivo: 'o2' },
        { pregunta: 'En el análisis de impacto, ¿qué dimensión evalúa "¿Qué objetivos cambian? ¿Quién gana o pierde valor?"', opciones: ['Alcance y prioridad', 'Negocio y usuarios', 'Técnica y datos'], correcta: 1, bien: 'Es la dimensión de negocio y usuarios.', mal: 'Habla de valor y objetivos: dimensión de negocio y usuarios.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la secuencia correcta del flujo de gestión de cambios?', opciones: ['Decidir → Registrar → Analizar → Implementar → Verificar', 'Registrar → Analizar → Decidir → Implementar → Verificar', 'Implementar → Registrar → Analizar → Decidir → Verificar'], correcta: 1, bien: 'Registrar → Analizar → Decidir → Implementar → Verificar.', mal: 'Primero se registra, luego se analiza y se decide.', objetivo: 'o3' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.dataset.responde) responder(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'ver-impacto': verImpacto },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Priorizas como un Product Owner!' } }
    });
})();
