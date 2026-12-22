/* =========================================================
   OVA DDL: CREATE, ALTER y DROP · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ddl-create-alter-drop-v1',
        xpMax: 80,
        descubrimientos: ['ddl'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { ddl: new Set() };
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
        { pregunta: '¿Qué subconjunto de SQL crea y modifica la estructura de una base de datos?', opciones: ['DML (Data Manipulation Language)', 'DDL (Data Definition Language)', 'DQL (Data Query Language)', 'DCL (Data Control Language)'], correcta: 1, bien: 'DDL define la estructura: CREATE, ALTER, DROP, TRUNCATE.', mal: 'El DDL (Data Definition Language) maneja la estructura.', objetivo: 'o1' },
        { pregunta: 'En CREATE TABLE, el tipo de dato de cada columna (INT, VARCHAR, DATE…) implementa el concepto de:', opciones: ['Dominio', 'Tupla', 'Clave foránea', 'Instancia'], correcta: 0, bien: 'Tipo de dato + restricciones = el dominio del atributo.', mal: 'El tipo de dato es cómo SQL implementa el dominio.', objetivo: 'o2' },
        { pregunta: '¿Qué restricción impide que dos estudiantes queden con el mismo correo, sin hacer el correo PK?', opciones: ['NOT NULL', 'DEFAULT', 'UNIQUE', 'AUTO_INCREMENT'], correcta: 2, bien: 'UNIQUE prohíbe duplicados sin ser clave primaria.', mal: 'UNIQUE garantiza valores distintos sin ser PK.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el tipo de dato más adecuado para el precio de un producto sin errores de redondeo?', opciones: ['FLOAT', 'VARCHAR(10)', 'INT', 'DECIMAL(10,2)'], correcta: 3, bien: 'DECIMAL guarda valores exactos: ideal para dinero.', mal: 'Para dinero: DECIMAL, nunca FLOAT (redondea).', objetivo: 'o2' },
        { pregunta: '¿Por qué la tabla matricula debe crearse después de estudiante y curso?', opciones: ['Porque SQL crea las tablas en orden alfabético', 'Porque la tabla referenciada por una clave foránea debe existir antes que la tabla que la referencia', 'Porque matricula tiene más columnas', 'Porque una tabla con clave primaria compuesta siempre va de última'], correcta: 1, bien: 'No puedes referenciar una tabla que aún no existe.', mal: 'La tabla referenciada debe existir antes de la FK.', objetivo: 'o2' },
        { pregunta: 'Necesitas vaciar sesiones_temporales conservando su estructura. ¿Qué instrucción usas?', opciones: ['TRUNCATE TABLE', 'DROP TABLE', 'ALTER TABLE', 'CREATE TABLE'], correcta: 0, bien: 'TRUNCATE borra las filas y deja la estructura intacta.', mal: 'TRUNCATE vacía sin destruir; DROP elimina también la tabla.', objetivo: 'o4' },
        { pregunta: 'Necesitas agregar la columna telefono a la tabla estudiante sin perder los datos. ¿Qué instrucción usas?', opciones: ['ALTER TABLE estudiante ADD telefono VARCHAR(15);', 'DROP TABLE estudiante y recrearla', 'UPDATE estudiante SET telefono = nuevo;'], correcta: 0, bien: 'ALTER TABLE modifica la estructura conservando las filas.', mal: 'ALTER TABLE ADD agrega la columna sin tocar los datos existentes.', objetivo: 'o3' },
        { pregunta: '¿Qué debes hacer antes de ejecutar un DROP TABLE en la base de datos real?', opciones: ['Ejecutar TRUNCATE para proteger las filas', 'Verificar que estás en la base correcta y tener un respaldo', 'Agregar una columna de seguridad con ALTER TABLE', 'Nada: la tabla queda guardada y se puede volver a activar'], correcta: 1, bien: 'DROP elimina la tabla y sus datos: sin respaldo no hay cómo recuperarlos.', mal: 'DROP elimina tabla y datos. Piensa qué necesitarías si te equivocas de tabla o de base.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡DDL dominado!' } }
    });
})();
