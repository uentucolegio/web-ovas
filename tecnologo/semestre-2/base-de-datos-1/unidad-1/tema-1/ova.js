/* =========================================================
   OVA Dato e información · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-dato-informacion-v1',
        xpMax: 90,
        descubrimientos: ['tipos', 'sgbd'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { tipos: new Set(), sgbd: new Set() };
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

    /* EVALUACIÓN: las preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Qué es un dato?', opciones: ['La unidad más básica y objetiva de representación de un hecho, que por sí sola no tiene un significado completo', 'Un conjunto de datos organizados que generan conocimiento', 'Una tabla dentro de una base de datos'], correcta: 0, bien: 'El dato es la unidad básica sin significado completo por sí solo.', mal: 'El dato es bruto y objetivo; la información ya viene organizada con sentido.', objetivo: 'o1' },
        { pregunta: '¿Cuándo surge la información?', opciones: ['Cuando los datos se almacenan en un archivo de texto', 'Cuando los datos se organizan, relacionan e interpretan dentro de un contexto que les da sentido', 'Cuando un dato se repite en varios archivos'], correcta: 1, bien: 'Información = datos + contexto e interpretación.', mal: 'La información surge al organizar e interpretar datos en contexto.', objetivo: 'o1' },
        { pregunta: 'Un archivo en formato JSON o XML es un ejemplo de dato…', opciones: ['Estructurado', 'No estructurado', 'Semiestructurado'], correcta: 2, bien: 'JSON/XML llevan etiquetas pero no un esquema rígido: semiestructurado.', mal: 'Las etiquetas de JSON/XML lo hacen semiestructurado, no plenamente estructurado.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la definición de base de datos?', opciones: ['Un software que traduce instrucciones SQL', 'Un conjunto organizado y estructurado de datos relacionados entre sí, almacenado de forma persistente y gestionado eficientemente', 'Un archivo plano gestionado por cada programa'], correcta: 1, bien: 'BD = colección organizada, relacionada, persistente y gestionada.', mal: 'La BD es el conjunto de datos relacionados; el software es el SGBD.', objetivo: 'o1' },
        { pregunta: '¿Cuál era un problema del sistema de archivos tradicional?', opciones: ['Acceso simultáneo seguro de múltiples usuarios', 'Redundancia de datos e inconsistencia entre archivos', 'Integridad garantizada de la información'], correcta: 1, bien: 'Archivos duplicados que se desactualizan entre sí: redundancia e inconsistencia.', mal: 'El problema clásico era la redundancia y la inconsistencia entre archivos.', objetivo: 'o1' },
        { pregunta: '¿Qué es un Sistema Gestor de Bases de Datos (SGBD)?', opciones: ['Un archivo de texto donde se guardan los datos', 'El software especializado que permite crear, administrar, consultar y proteger una base de datos', 'Un modelo de datos jerárquico'], correcta: 1, bien: 'El SGBD es el software que gestiona la BD.', mal: 'SGBD = el software gestor (PostgreSQL, MySQL, Oracle…).', objetivo: 'o1' },
        { pregunta: 'Un equipo desarrolla una app de citas médicas. ¿En qué etapa se pregunta qué datos e información necesita el usuario?', opciones: ['En el análisis', 'En la construcción', 'En el mantenimiento'], correcta: 0, bien: 'Primero se analiza qué se necesita; después se diseña la base de datos y se construye en un SGBD.', mal: 'Piensa en lo que hay que saber antes de diseñar o programar.', objetivo: 'o2' },
        { pregunta: '¿En cuál de estos grupos todos son SGBD?', opciones: ['Excel, Word, PowerPoint', 'PostgreSQL, MySQL, Oracle', 'JSON, XML, HTML'], correcta: 1, bien: 'Los tres son programas que administran bases de datos y se usan hoy en la industria.', mal: 'Busca programas que administran bases de datos, no formatos ni programas de oficina.', objetivo: 'o3' }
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
            portada: slide => registrar(gsap.from($$('.portada .tarjeta, .portada .ficha', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya piensas como una base de datos!' } }
    });
    document.addEventListener('click', explicarCaso);
})();
