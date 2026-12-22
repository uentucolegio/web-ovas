/* =========================================================
   OVA Tablas, tuplas, atributos y dominios · Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modelo-relacional-v1',
        xpMax: 90,
        descubrimientos: ['atributos', 'reglas'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, mezclar, descubrir, registrar } = ova;

    /* Pregunta de comprobación: aparece al tocar todas las tarjetas. Los XP llegan al acertar;
       si falla, hay pista y otro intento. ops: [texto] es la correcta; [texto, pista] son las demás. */
    const PREGUNTAS = {
        atributos: {
            p: 'Un cliente tiene tres correos. ¿Qué tipo de atributo es <code>correos</code>?',
            ops: [['Multivaluado'], ['Compuesto', 'Ese se divide en partes distintas, como calle y ciudad.'], ['Simple', 'Ese guarda un solo valor, y aquí hay tres.']],
            bien: 'Correcto: guarda varios valores, así que va a otra tabla.'
        },
        reglas: {
            p: 'Muestras la tabla ESTUDIANTE ordenada por nombre. ¿Cambió la relación?',
            ops: [['No: el orden no importa'], ['Sí: cambió el esquema', 'El esquema son las columnas, y siguen iguales.'], ['Sí: hay tuplas nuevas', 'No se insertó nada: son las mismas filas.']],
            bien: 'Correcto: son las mismas tuplas en otro orden.'
        }
    };
    function preguntar(id, grupo) {
        const lamina = grupo.closest('section');
        if ($('.pregunta', lamina)) return;
        const { p, ops } = PREGUNTAS[id], caja = document.createElement('div');
        caja.className = 'pregunta'; caja.setAttribute('aria-live', 'polite');
        $('[data-pista]', lamina).replaceWith(caja);
        caja.innerHTML = `<p><b>Responde y gana 10 XP.</b> ${p}</p><div>${mezclar(ops).map(o => `<button type="button" data-op="${ops.indexOf(o)}">${o[0]}</button>`).join('')}</div><p class="retro"></p>`;
        caja.dataset.id = id;
    }
    function responder(b, caja) {
        if ($('.ok', caja)) return;
        const { ops, bien } = PREGUNTAS[caja.dataset.id], pista = ops[+b.dataset.op][1], r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(pista ? 'mal' : 'ok');
        r.className = `retro ${pista ? 'mal' : 'ok'}`;
        r.innerHTML = pista ? `${I('circle-help')} ${pista} Intenta otra vez.` : `${I('circle-check')} ${bien}`;
        if (!pista) descubrir(caja.dataset.id, b);
    }

    const vistos = { atributos: new Set(), reglas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id, grupo);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Quién propuso el modelo relacional y en qué año?', opciones: ['Bill Gates, en 1985', 'Edgar F. Codd, en 1970', 'Linus Torvalds, en 1991', 'Tim Berners-Lee, en 1989'], correcta: 1, bien: 'Codd publicó el modelo relacional en 1970.', mal: 'Fue Edgar F. Codd, en 1970.', objetivo: 'o1' },
        { pregunta: 'En el lenguaje práctico de los SGBD, una "tupla" equivale a:', opciones: ['Una columna o campo', 'Una tabla completa', 'Una fila o registro', 'Un dominio'], correcta: 2, bien: 'Tupla = fila o registro.', mal: 'Tupla = fila; atributo = columna.', objetivo: 'o2' },
        { pregunta: 'La expresión ESTUDIANTE(id, nombre, correo) representa:', opciones: ['La instancia de la relación', 'El esquema de la relación', 'Una tupla de la relación', 'El dominio del atributo id'], correcta: 1, bien: 'Nombre + atributos = esquema (la plantilla).', mal: 'Eso es el esquema: la estructura, no los datos.', objetivo: 'o2' },
        { pregunta: 'Si se inserta un nuevo registro en una tabla, ¿qué cambia?', opciones: ['El esquema de la tabla', 'El nombre de la tabla', 'Solo la instancia de la relación', 'El dominio de todos los atributos'], correcta: 2, bien: 'Los datos nuevos cambian la instancia, no la plantilla.', mal: 'Insertar cambia la instancia; el esquema queda igual.', objetivo: 'o2' },
        { pregunta: 'Una celda que almacena "3001234567, 3107654321" incumple directamente:', opciones: ['La propiedad de atomicidad', 'La regla del nombre único de tabla', 'La regla del orden de las columnas', 'La unicidad de las tuplas'], correcta: 0, bien: 'Dos valores en una celda = atomicidad violada.', mal: 'Cada celda debe tener un solo valor: atomicidad.', objetivo: 'o3' },
        { pregunta: '¿Cuál es el dominio más adecuado para el atributo estado_pedido?', opciones: ['Cualquier texto libre', 'Número entero entre 0 y 100', 'Conjunto {pendiente, en proceso, entregado, cancelado}', 'Fecha válida anterior a hoy'], correcta: 2, bien: 'Un dominio cerrado de estados evita valores basura.', mal: 'El dominio debe restringir a los estados reales del pedido.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) return tocar(pieza);
        const caja = b.closest('.pregunta');
        if (caja) responder(b, caja);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Modelo relacional dominado!' } }
    });
})();
