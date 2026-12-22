/* =========================================================
   OVA SELECT: consultas, filtros y funciones · Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-select-filtros-v1',
        xpMax: 90,
        descubrimientos: ['filtros', 'orden'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, retro, registrar } = ova;

    const vistos = { filtros: new Set(), orden: new Set() };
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
        { pregunta: '¿A qué subconjunto de SQL pertenece la instrucción SELECT?', opciones: ['DDL', 'DML', 'DQL', 'DCL'], correcta: 2, bien: 'SELECT es del DQL (Data Query Language).', mal: 'SELECT = DQL: el sublenguaje de consulta.', objetivo: 'o1' },
        { pregunta: '¿Por qué se recomienda evitar SELECT * en aplicaciones reales?', opciones: ['Porque SELECT * modifica los datos', 'Porque trae información innecesaria y el código se vuelve frágil ante cambios en la tabla', 'Porque solo funciona en PostgreSQL', 'Porque no permite usar WHERE'], correcta: 1, bien: 'Traer todo de más gasta recursos y fragiliza el código.', mal: 'SELECT * trae columnas innecesarias y se rompe si cambia la tabla.', objetivo: 'o1' },
        { pregunta: '¿Qué hace AS en SELECT precio AS precio_venta FROM producto?', opciones: ['Renombra temporalmente la columna en el resultado', 'Cambia para siempre el nombre de la columna', 'Crea una nueva tabla', 'Convierte el precio en texto'], correcta: 0, bien: 'AS es un alias: solo afecta cómo se muestra el resultado.', mal: 'AS renombra solo en el resultado — no toca la tabla.', objetivo: 'o1' },
        { pregunta: '¿Cuál condición encuentra los clientes cuyo nombre empieza por "Mar"?', opciones: ["nombre = 'Mar%'", "nombre LIKE '%Mar'", "nombre IN ('Mar')", "nombre LIKE 'Mar%'"], correcta: 3, bien: "LIKE 'Mar%' = empieza por 'Mar' (el % va al final).", mal: "Patrón con LIKE: 'Mar%' — el comodín cierra la cadena.", objetivo: 'o2' },
        { pregunta: '¿Cuál es la forma correcta de buscar los estudiantes que NO tienen teléfono registrado?', opciones: ['WHERE telefono = NULL', 'WHERE telefono IS NULL', "WHERE telefono = ''", 'WHERE telefono == NULL'], correcta: 1, bien: 'NULL solo se compara con IS NULL / IS NOT NULL.', mal: 'Los nulos exigen IS NULL; = NULL nunca es verdadero.', objetivo: 'o2' },
        { pregunta: '¿Qué consulta devuelve los 5 productos más caros en MySQL?', opciones: ['SELECT nombre, precio FROM producto LIMIT 5;', 'SELECT nombre, precio FROM producto ORDER BY precio ASC LIMIT 5;', 'SELECT nombre, precio FROM producto ORDER BY precio DESC LIMIT 5;', 'SELECT TOP precio FROM producto WHERE 5;'], correcta: 2, bien: 'DESC ordena de mayor a menor; LIMIT 5 recorta a los primeros 5.', mal: 'Más caros = ORDER BY precio DESC + LIMIT 5.', objetivo: 'o3' },
        { pregunta: '¿Qué cláusula filtra los grupos después de aplicar una función de agregación con GROUP BY?', opciones: ['WHERE', 'HAVING', 'LIMIT'], correcta: 1, bien: 'HAVING filtra grupos agregados; WHERE filtra filas antes de agrupar.', mal: 'Después de GROUP BY se filtra con HAVING, no con WHERE.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡SELECT dominado!' } }
    });
})();
