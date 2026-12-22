/* =========================================================
   OVA Integridad referencial · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-integridad-referencial-v1',
        xpMax: 80,
        descubrimientos: ['politicas'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { politicas: new Set() };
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
        { pregunta: '¿Qué garantiza la integridad referencial?', opciones: ['Que ninguna clave primaria se repita en una tabla', 'Que toda clave foránea no nula coincida con un valor existente de la clave primaria referenciada', 'Que los valores de un atributo pertenezcan a un dominio válido', 'Que ningún atributo pueda tener valores nulos'], correcta: 1, bien: 'Ninguna FK no nula apunta a algo inexistente.', mal: 'La regla: toda FK no nula referencia una PK existente.', objetivo: 'o1' },
        { pregunta: '¿Cuál operación pone en riesgo la integridad referencial?', opciones: ['Actualizar el nombre de un autor sin cambiar su identificador', 'Consultar los registros de una tabla hija', 'Eliminar un registro de la tabla padre que está siendo referenciado por otras tablas', 'Insertar un registro en la tabla hija con una clave foránea que sí existe'], correcta: 2, bien: 'Borrar un padre referenciado deja huérfanas las FK de los hijos.', mal: 'El peligro está en eliminar un padre que otros ya referencian.', objetivo: 'o2' },
        { pregunta: 'Si se intenta eliminar un ESTUDIANTE con MATRÍCULAS activas y el SGBD rechaza la operación, ¿qué política se aplica?', opciones: ['CASCADE', 'SET NULL', 'SET DEFAULT', 'RESTRICT (o NO ACTION)'], correcta: 3, bien: 'Rechazar la operación = RESTRICT.', mal: 'Rechazar = RESTRICT; CASCADE hubiera borrado las matrículas.', objetivo: 'o3' },
        { pregunta: 'Al eliminar una publicación de un blog se eliminan automáticamente todos sus comentarios. ¿Qué política se aplicó?', opciones: ['CASCADE', 'RESTRICT', 'SET NULL', 'SET DEFAULT'], correcta: 0, bien: 'La eliminación se propaga: CASCADE.', mal: 'Borrar en cadena = CASCADE.', objetivo: 'o3' },
        { pregunta: '¿Cuándo es más adecuada la política SET NULL?', opciones: ['Cuando se desea eliminar en cadena todos los registros relacionados', 'Cuando la relación es opcional y se desea conservar el registro hijo desvinculándolo del padre eliminado', 'Cuando la clave foránea tiene la restricción NOT NULL', 'Cuando se quiere impedir cualquier eliminación en la tabla padre'], correcta: 1, bien: 'SET NULL conserva al hijo: ideal cuando la relación es opcional.', mal: 'SET NULL desvincula al hijo — solo funciona si la FK admite nulos.', objetivo: 'o3' },
        { pregunta: 'La regla "la clave primaria de una tabla no puede ser nula" corresponde a:', opciones: ['La integridad referencial', 'La integridad de entidad', 'La restricción de dominio'], correcta: 1, bien: 'PK no nula = integridad de entidad, no referencial.', mal: 'La PK no nula es integridad de entidad; la referencial cuida las FK.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Integridad referencial dominada!' } }
    });
})();
