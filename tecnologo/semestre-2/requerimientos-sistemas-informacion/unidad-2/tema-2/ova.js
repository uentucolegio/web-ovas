/* =========================================================
   OVA Historias de usuario y criterios de aceptación · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-historias-usuario-v1',
        xpMax: 120,
        descubrimientos: ['tres-c', 'invest'],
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

    const vistos = { 'tres-c': new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    function verInvest(b) {
        const nota = $('[data-invest-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('invest');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [

        { pregunta: '¿Qué representan las 3 C en historias de usuario?', opciones: ['Crear, Conversar, Confirmar', 'Tarjeta, Conversación, Confirmación', 'Cliente, Código, Calidad'], correcta: 1, bien: 'Tarjeta escrita + conversación viva + confirmación con criterios.', mal: 'Recuerda: se escribe en tarjeta, se conversa, se confirma.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el formato correcto de una historia de usuario?', opciones: ['Quiero [acción], como [rol], para [beneficio]', 'Como [rol], quiero [acción], para [beneficio]', 'Para [beneficio], como [rol], quiero [acción]'], correcta: 1, bien: 'Como [rol], quiero [acción], para [beneficio].', mal: 'Primero quién (rol), luego qué (acción), al final por qué (beneficio).', objetivo: 'o1' },
        { pregunta: '¿Qué significa la "V" en INVEST?', opciones: ['Verificable', 'Valiosa', 'Veloz'], correcta: 1, bien: 'Valiosa: aporta valor real al usuario.', mal: 'No es velocidad ni verificación: la V habla de valor para el usuario.', objetivo: 'o3' },
        { pregunta: '¿Cuándo es mejor usar formato Dado-Cuando-Entonces?', opciones: ['Siempre', 'Cuando el comportamiento depende del estado previo', 'Nunca, siempre usar lista de reglas'], correcta: 1, bien: 'D-C-E modela escenarios donde el contexto previo importa.', mal: 'Para condiciones simples basta la lista de reglas; D-C-E brilla con estado previo.', objetivo: 'o4' },
        { pregunta: '¿Qué es la trazabilidad en historias de usuario?', opciones: ['Capacidad de rastrear el origen y destino de requerimientos', 'Hacer que las historias sean más rápidas', 'Eliminar historias que no sirven'], correcta: 0, bien: 'Trazar = seguir el hilo del requerimiento de punta a punta.', mal: 'Trazabilidad es seguimiento origen→destino, no velocidad ni limpieza.', objetivo: 'o5' }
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
        acciones: { 'ver-invest': verInvest },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Historias listas para el sprint! INVEST en la sangre.' } }
    });
})();
