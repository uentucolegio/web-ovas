/* =========================================================
   OVA Normalización 1FN-3FN · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-normalizacion-123-v1',
        xpMax: 80,
        descubrimientos: ['fn'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { fn: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    /* El descubrimiento se gana al responder bien la pregunta que aparece tras explorar */
    function mostrarPregunta(id) {
        const caso = $(`[data-comprueba="${id}"]`);
        if (!caso.hidden) return;
        caso.hidden = false;
        const pista = $('.pista', caso.parentElement);
        if (pista) pista.hidden = true;
        $(`[data-retro="${id}"]`).textContent = 'Ya exploraste todo. Responde la pregunta para ganar el descubrimiento.';
    }
    function comprobar(boton) {
        const caso = boton.closest('[data-comprueba]'), id = caso.dataset.comprueba;
        if (caso.classList.contains('resuelto')) return;
        const ok = boton.dataset.opcion === caso.dataset.correcta;
        $$('button', caso).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        retro(id, ok, ok ? 'Correcto. ' + caso.dataset.bien : 'Todavía no. ' + caso.dataset.mal);
        if (ok) { caso.classList.add('resuelto'); descubrir(id, boton); }
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal de la normalización en el diseño relacional?', opciones: ['Aumentar la velocidad de las consultas eliminando índices', 'Minimizar la redundancia de datos y evitar anomalías al insertar, actualizar o eliminar', 'Garantizar que ninguna clave foránea apunte a un valor inexistente', 'Convertir todas las tablas en una sola tabla grande'], correcta: 1, bien: 'La normalización descompone tablas para reducir redundancia y evitar anomalías.', mal: 'La normalización busca minimizar redundancia y anomalías. Evitar claves foráneas que apunten a un valor inexistente es integridad referencial, no normalización.', objetivo: 'o1' },
        { pregunta: 'Para que una tabla cumpla la Primera Forma Normal (1FN) es necesario que:', opciones: ['No existan dependencias transitivas entre atributos', 'Todos los atributos no clave dependan completamente de la clave primaria', 'Todos los atributos sean atómicos y no haya grupos repetitivos', 'La tabla tenga una clave primaria compuesta'], correcta: 2, bien: 'La 1FN exige atomicidad: un solo valor por celda.', mal: '1FN = atributos atómicos y sin grupos repetitivos.', objetivo: 'o3' },
        { pregunta: 'En una tabla con clave primaria compuesta, un atributo no clave depende solo de una parte de la clave. ¿Qué forma normal se viola?', opciones: ['La Primera Forma Normal (1FN)', 'La Segunda Forma Normal (2FN)', 'La Tercera Forma Normal (3FN)', 'Ninguna, es un diseño correcto'], correcta: 1, bien: 'Dependencia parcial de la PK = violación de 2FN.', mal: 'La 2FN exige dependencia completa de la clave; una dependencia parcial la viola.', objetivo: 'o3' },
        { pregunta: 'Se dice que existe una dependencia transitiva cuando:', opciones: ['Un atributo no clave depende de otro atributo no clave', 'Una clave foránea referencia a una clave primaria', 'Un atributo tiene varios valores en una misma celda', 'Un atributo depende parcialmente de una clave compuesta'], correcta: 0, bien: 'No-clave → no-clave: transitiva; la elimina la 3FN.', mal: 'Transitiva = un no-clave depende de otro no-clave; es lo que elimina la 3FN.', objetivo: 'o3' },
        { pregunta: '¿Por qué un diseño en 3FN reduce las anomalías de actualización?', opciones: ['Porque elimina todas las claves foráneas del esquema', 'Porque cada dato se almacena en un único lugar, evitando tener que actualizar múltiples copias redundantes', 'Porque impide cualquier actualización en la base de datos', 'Porque duplica la información en varias tablas como respaldo'], correcta: 1, bien: 'Cada hecho se guarda una vez: actualizar en un solo lugar evita inconsistencias.', mal: 'Al quitar redundancias y transitivas, cada dato se actualiza en un único lugar.', objetivo: 'o2' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.closest('[data-comprueba]')) comprobar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Normalización dominada!' } }
    });
})();
