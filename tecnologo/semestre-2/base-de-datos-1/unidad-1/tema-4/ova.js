/* =========================================================
   OVA Levantamiento de requerimientos de datos · Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-levantamiento-datos-v1',
        xpMax: 90,
        descubrimientos: ['tecnicas', 'bueno'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { tecnicas: new Set(), bueno: new Set() };
    /* Pregunta de comprobación: aparece al terminar de explorar la lámina
       y el descubrimiento (con sus XP) llega al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        c.hidden = false;
        gsap.from(c, { y: 12, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]');
        if (!c) return false;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === c.dataset.correcta;
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-retro', c).innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? c.dataset.bien : c.dataset.mal}`;
        if (ok) { c.classList.add('resuelto'); descubrir(c.dataset.comprueba, b); }
        return true;
    }

    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal del levantamiento de requerimientos de datos?', opciones: ['Identificar y documentar la información que necesita el sistema', 'Diseñar la interfaz gráfica', 'Programar consultas SQL'], correcta: 0, bien: 'Es identificar y documentar qué información necesita el sistema.', mal: 'El levantamiento documenta la información requerida, antes de diseñar o programar.', objetivo: 'o1' },
        { pregunta: '¿Qué técnica conviene para obtener información de muchos usuarios rápidamente?', opciones: ['Cuestionarios o encuestas', 'Entrevistas individuales', 'Observación directa'], correcta: 0, bien: 'Los cuestionarios cubren volumen en poco tiempo.', mal: 'Muchos usuarios + poco tiempo = cuestionarios.', objetivo: 'o2' },
        { pregunta: '¿Qué revela la observación directa que las entrevistas pueden pasar por alto?', opciones: ['Los procesos manuales y comportamientos reales no mencionados', 'Solo los datos numéricos', 'Únicamente requerimientos técnicos'], correcta: 0, bien: 'La observación descubre lo que los usuarios dan por obvio.', mal: 'La observación capta lo que nadie menciona por considerarlo obvio.', objetivo: 'o2' },
        { pregunta: '¿Qué debe incluir un buen requerimiento de datos?', opciones: ['Palabras ambiguas para cubrir todos los casos', 'Descripción clara, específica y verificable', 'Requerimientos de hardware y software'], correcta: 1, bien: 'Claro, específico, atómico y verificable.', mal: 'Un buen requerimiento es claro, específico y verificable — jamás ambiguo.', objetivo: 'o3' },
        { pregunta: '¿Cuál de estos es un mal requerimiento de datos?', opciones: ['"El sistema debe gestionar información de proveedores"', '"Registrar el correo electrónico del paciente"', '"Almacenar fecha de nacimiento para calcular la edad"'], correcta: 0, bien: '"Gestionar información" no dice qué datos ni cómo se relacionan.', mal: 'Busca el que no dice qué datos se guardan.', objetivo: 'o3' },
        { pregunta: '¿Por qué documentar formalmente los requerimientos de datos?', opciones: ['Para aumentar la duración del proyecto', 'Para justificar contrataciones', 'Para tener referencia, facilitar la trazabilidad y prevenir olvidos'], correcta: 2, bien: 'La documentación formal da trazabilidad y evita que nada se pierda.', mal: 'Documentar da referencia común, trazabilidad y previene olvidos.', objetivo: 'o1' },
        { pregunta: 'En "la biblioteca presta libros a socios y registra cada préstamo con fecha", ¿cuáles son las entidades candidatas?', opciones: ['Biblioteca, libro, socio, préstamo', 'Prestar, registrar, fecha', 'Solo libro y fecha'], correcta: 0, bien: 'Las entidades son los sustantivos persistentes: biblioteca, libro, socio, préstamo.', mal: 'Busca sustantivos que representan cosas con datos propios: biblioteca, libro, socio, préstamo.', objetivo: 'o4' }
    ];

    /* Misiones: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]'), caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${caso.dataset.pista}`;
    }

    function alClic(b) {
        if (responder(b)) return;
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Levantamiento de requerimientos dominado!' } }
    });
    document.addEventListener('click', explicarCaso);
})();
