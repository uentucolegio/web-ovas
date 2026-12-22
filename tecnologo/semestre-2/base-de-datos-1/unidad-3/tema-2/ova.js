/* =========================================================
   OVA DML: INSERT, UPDATE y DELETE · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-dml-insert-update-delete-v1',
        xpMax: 80,
        descubrimientos: ['borrados'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { borrados: new Set() };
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
        { pregunta: '¿Sobre qué trabaja siempre el DML?', opciones: ['Sobre la estructura de las tablas (columnas y restricciones)', 'Sobre el contenido de las tablas, es decir, sus filas', 'Sobre los permisos de los usuarios', 'Sobre la creación de bases de datos'], correcta: 1, bien: 'DML manipula filas: INSERT, UPDATE, DELETE.', mal: 'DML = contenido (filas); DDL = estructura.', objetivo: 'o1' },
        { pregunta: 'En INSERT INTO estudiante (nombre, correo, fecha_nacimiento) VALUES (...), ¿por qué no se escribe id_estudiante?', opciones: ['Porque es AUTO_INCREMENT y el SGBD le asigna el valor automáticamente', 'Porque las claves primarias nunca se pueden insertar', 'Porque es opcional y quedará en NULL', 'Porque SQL lo ignora siempre'], correcta: 0, bien: 'AUTO_INCREMENT: el SGBD genera el id.', mal: 'El id es AUTO_INCREMENT: se omite y el SGBD lo asigna.', objetivo: 'o2' },
        { pregunta: 'Intentas insertar un producto con id_categoria = 999, pero esa categoría no existe. ¿Qué ocurre?', opciones: ['Se crea automáticamente la categoría 999', 'El producto se inserta con id_categoria en NULL', 'El producto se inserta sin problema', 'El SGBD rechaza la fila por violar la clave foránea'], correcta: 3, bien: 'FK hacia algo inexistente = rechazo por integridad referencial.', mal: 'La FK prohíbe referenciar categorías inexistentes: la fila se rechaza.', objetivo: 'o2' },
        { pregunta: '¿Qué ocurre al ejecutar UPDATE producto SET precio = 195000; sin WHERE?', opciones: ['Solo se actualiza el primer producto', 'Todos los productos de la tabla quedan con precio 195000', 'El SGBD siempre lo rechaza por error de sintaxis', 'No pasa nada hasta escribir COMMIT'], correcta: 1, bien: 'Sin WHERE, el UPDATE toca TODAS las filas.', mal: 'Sin WHERE no hay filtro: se actualiza la tabla entera.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la buena práctica antes de ejecutar un UPDATE o DELETE sobre datos reales?', opciones: ['Desactivar todas las restricciones de la tabla', 'Ejecutar primero DROP TABLE como prueba', 'Ejecutar un SELECT con el mismo WHERE para ver cuáles y cuántas filas se afectarán', 'Quitar la clave primaria'], correcta: 2, bien: 'El SELECT previo muestra exactamente qué filas tocarás.', mal: 'Siempre un SELECT con el mismo WHERE como ensayo.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la diferencia entre DELETE FROM matricula; y DROP TABLE matricula;?', opciones: ['Son exactamente iguales', 'DELETE elimina la tabla y DROP solo sus filas', 'DELETE da error sin WHERE y DROP no', 'DELETE elimina todas las filas y conserva la tabla; DROP elimina también la tabla'], correcta: 3, bien: 'DELETE (DML) vacía; DROP (DDL) destruye la tabla.', mal: 'DELETE quita filas y conserva la tabla; DROP elimina todo.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡DML dominado!' } }
    });
})();
