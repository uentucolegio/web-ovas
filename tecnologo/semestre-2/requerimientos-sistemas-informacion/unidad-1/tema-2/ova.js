/* =========================================================
   OVA Stakeholders, usuarios y necesidades · Familia Taller
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-stakeholders-usuarios-v1',
        xpMax: 90,
        descubrimientos: ['tipos', 'necesidad'],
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

    /* Bloques tocables: los 5 tipos de stakeholder */
    const vistos = { tipos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    /* Problema/necesidad/deseo: revelar la regla (descubrimiento) */
    function verNecesidad(b) {
        const nota = $('[data-necesidad-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('necesidad');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [

        { pregunta: '¿Qué es un stakeholder o parte interesada en el contexto de software?', opciones: ['Únicamente el programador que escribe el código del sistema', 'Cualquier persona, grupo o entidad que influye, tiene interés o se ve afectada por el sistema', 'El servidor en la nube donde se aloja la base de datos', 'Cualquier persona externa que no tiene relación con el proyecto'], correcta: 1, bien: 'Influir, interesarse o verse afectado: las tres formas de ser parte interesada.', mal: 'Un stakeholder no tiene que programar ni usar el sistema: basta con que le afecte o influya.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia clave entre un usuario y un stakeholder general?', opciones: ['Los usuarios financian el proyecto y los stakeholders lo programan', 'No hay diferencia; ambos términos significan exactamente lo mismo', 'El usuario interactúa directamente con el software, mientras que algunos stakeholders influyen en las metas sin operarlo', 'Los stakeholders son del departamento de IT y los usuarios son los clientes externos'], correcta: 2, bien: 'Usuario = lo opera. Stakeholder = le interesa o le afecta (use o no el sistema).', mal: 'Todo usuario es stakeholder, pero un gerente puede ser stakeholder sin abrir jamás el sistema.', objetivo: 'o2' },
        { pregunta: 'Si un cliente te dice: "Los cajeros cometen muchos errores al digitar precios", ¿cómo clasificas esto?', opciones: ['Es un deseo', 'Es un requerimiento funcional', 'Es un requerimiento técnico de seguridad', 'Es un problema organizacional actual'], correcta: 3, bien: 'Describe una falla de hoy: es un problema observado, no aún una solución.', mal: 'La frase describe lo que está fallando ahora, no lo que se quiere construir.', objetivo: 'o2' },
        { pregunta: 'En la matriz Poder-Interés, ¿cuál es la mejor estrategia para un stakeholder con bajo poder pero alto interés?', opciones: ['Mantenerlo informado y consultarle periódicamente sobre necesidades operativas', 'Ignorarlo por completo porque no tiene poder de firma', 'Vincularlo en todas las reuniones de presupuesto técnico de forma semanal', 'Tratarlo con la estrategia de "gestionar de cerca" dándole prioridad absoluta'], correcta: 0, bien: 'Bajo poder + alto interés = mantener informado y consultar.', mal: 'Alto interés sin poder: es tu mejor fuente operativa, pero no decide. Infórmalo y consúltalo.', objetivo: 'o3' },
        { pregunta: '¿Por qué es un error grave consultar únicamente a jefes y directivos en la fase de análisis?', opciones: ['Porque los jefes no conocen las reglas estratégicas de la empresa', 'Porque los directivos conocen las metas estratégicas pero pueden omitir la complejidad operativa real del día a día', 'Porque los directivos no firman las facturas de pago del software', 'Porque los jefes suelen pedir cambios de color constantemente'], correcta: 1, bien: 'La operación diaria la vive el operario, no el directivo.', mal: '¿Quién digita los datos y sufre los errores todos los días? A ese también hay que escucharlo.', objetivo: 'o1' }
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
        acciones: {
            'ver-necesidad': verNecesidad
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Ya ves el organigrama invisible! Nadie importante se te escapa.' }
        }
    });
})();
