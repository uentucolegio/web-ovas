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
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: las preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Qué es un dato?', opciones: ['La unidad más básica y objetiva de representación de un hecho, que por sí sola no tiene un significado completo', 'Un conjunto de datos organizados que generan conocimiento', 'Una tabla dentro de una base de datos'], correcta: 0, bien: 'El dato es la unidad básica sin significado completo por sí solo.', mal: 'El dato es bruto y objetivo; la información ya viene organizada con sentido.', objetivo: 'o1' },
        { pregunta: '¿Cuándo surge la información?', opciones: ['Cuando los datos se almacenan en un archivo de texto', 'Cuando los datos se organizan, relacionan e interpretan dentro de un contexto que les da sentido', 'Cuando un dato se repite en varios archivos'], correcta: 1, bien: 'Información = datos + contexto e interpretación.', mal: 'La información surge al organizar e interpretar datos en contexto.', objetivo: 'o1' },
        { pregunta: 'Un archivo en formato JSON o XML es un ejemplo de dato…', opciones: ['Estructurado', 'No estructurado', 'Semiestructurado'], correcta: 2, bien: 'JSON/XML llevan etiquetas pero no un esquema rígido: semiestructurado.', mal: 'Las etiquetas de JSON/XML lo hacen semiestructurado, no plenamente estructurado.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la definición de base de datos?', opciones: ['Un software que traduce instrucciones SQL', 'Un conjunto organizado y estructurado de datos relacionados entre sí, almacenado de forma persistente y gestionado eficientemente', 'Un archivo plano gestionado por cada programa'], correcta: 1, bien: 'BD = colección organizada, relacionada, persistente y gestionada.', mal: 'La BD es el conjunto de datos relacionados; el software es el SGBD.', objetivo: 'o1' },
        { pregunta: '¿Cuál era un problema del sistema de archivos tradicional?', opciones: ['Acceso simultáneo seguro de múltiples usuarios', 'Redundancia de datos e inconsistencia entre archivos', 'Integridad garantizada de la información'], correcta: 1, bien: 'Archivos duplicados que se desactualizan entre sí: redundancia e inconsistencia.', mal: 'El problema clásico era la redundancia y la inconsistencia entre archivos.', objetivo: 'o3' },
        { pregunta: '¿Qué es un Sistema Gestor de Bases de Datos (SGBD)?', opciones: ['Un archivo de texto donde se guardan los datos', 'El software especializado que permite crear, administrar, consultar y proteger una base de datos', 'Un modelo de datos jerárquico'], correcta: 1, bien: 'El SGBD es el software que gestiona la BD.', mal: 'SGBD = el software gestor (PostgreSQL, MySQL, Oracle…).', objetivo: 'o3' }
    ];

    function alClic(b) {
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
})();
