/* =========================================================
   OVA JOIN: consultas entre tablas · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-joins-v1',
        xpMax: 80,
        descubrimientos: ['joins'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { joins: new Set() };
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
        { pregunta: '¿Cuál es el propósito principal de un JOIN?', opciones: ['Borrar filas repetidas entre tablas', 'Combinar en una sola consulta filas de tablas relacionadas', 'Crear nuevas tablas a partir de otras', 'Ordenar los resultados de una consulta'], correcta: 1, bien: 'JOIN combina filas de tablas relacionadas en una sola respuesta.', mal: 'JOIN cruza filas de tablas relacionadas — no borra ni crea tablas.', objetivo: 'o1' },
        { pregunta: 'En un JOIN, ¿qué compara casi siempre la condición ON?', opciones: ['La clave primaria de una tabla con la clave foránea de la otra', 'Los nombres de las dos tablas', 'Dos columnas de texto cualesquiera', 'El número de filas de cada tabla'], correcta: 0, bien: 'ON enlaza PK de una tabla con la FK de la otra.', mal: 'ON compara la PK de un lado con la FK del otro.', objetivo: 'o1' },
        { pregunta: '¿Qué filas devuelve un INNER JOIN?', opciones: ['Todas las filas de la tabla izquierda', 'Todas las filas de ambas tablas', 'Solo las filas que tienen coincidencia en ambas tablas', 'Solo las filas sin coincidencia'], correcta: 2, bien: 'INNER = intersección: solo coincidencias.', mal: 'INNER JOIN devuelve solo donde ambas tablas coinciden.', objetivo: 'o2' },
        { pregunta: 'Luis Torres está registrado pero no tiene matrículas. ¿Qué consulta lo incluye correctamente, con NULL en su matrícula?', opciones: ['estudiante e INNER JOIN matricula m ...', 'estudiante e LEFT JOIN matricula m ...', 'Ninguna, es imposible mostrarlo', 'estudiante e JOIN matricula m sin ON'], correcta: 1, bien: 'LEFT JOIN conserva todas las filas de la izquierda.', mal: 'Con INNER desaparece; con LEFT aparece con NULLs a la derecha.', objetivo: 'o3' },
        { pregunta: 'En un LEFT JOIN, ¿qué valor aparece en las columnas de la tabla derecha cuando no hay coincidencia?', opciones: ['0', 'Un texto vacío', 'NULL', 'El mismo valor de la tabla izquierda'], correcta: 2, bien: 'Sin pareja = NULL en todas las columnas de la derecha.', mal: 'Sin coincidencia, la derecha se rellena con NULL.', objetivo: 'o3' },
        { pregunta: 'En FROM matricula m INNER JOIN curso c ON m.id_curso = c.id_curso, ¿qué son m y c?', opciones: ['Alias de tabla', 'Claves foráneas', 'Funciones de agregación', 'Nombres de columnas'], correcta: 0, bien: 'm y c son alias: atajos para escribir la consulta.', mal: 'Son alias de tabla para abreviar y desambiguar.', objetivo: 'o2' },
        { pregunta: 'Para saber cuántas matrículas tiene cada estudiante (incluidos los que no tienen ninguna) necesitas combinar:', opciones: ['Solo WHERE y ORDER BY', 'LEFT JOIN con GROUP BY y COUNT', 'Solo INNER JOIN con LIMIT'], correcta: 1, bien: 'LEFT JOIN conserva a todos los estudiantes; GROUP BY + COUNT agrega por cada uno.', mal: 'Incluir a los que no tienen matrícula exige LEFT JOIN, agrupar y contar.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡JOINs dominados!' } }
    });
})();
