/* =========================================================
   OVA Claves primarias y foráneas · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-claves-pk-fk-v1',
        xpMax: 90,
        descubrimientos: ['pk', 'fk'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { pk: new Set(), fk: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Qué dos propiedades NO negociables debe cumplir toda clave primaria?', opciones: ['Atomicidad y simplicidad', 'Unicidad y no nulidad', 'Orden y estabilidad', 'Duplicidad y nulidad'], correcta: 1, bien: 'Única y jamás nula: así identifica cada fila.', mal: 'La PK exige unicidad y no nulidad.', objetivo: 'o1' },
        { pregunta: 'Una clave primaria compuesta está formada por:', opciones: ['Un solo atributo numérico', 'La combinación de dos o más atributos que juntos identifican cada tupla', 'Solo claves foráneas', 'Atributos tomados de dos tablas distintas'], correcta: 1, bien: 'Compuesta = varios atributos que juntos identifican.', mal: 'Varios atributos de la misma tabla que, combinados, son únicos.', objetivo: 'o1' },
        { pregunta: 'Una clave foránea es un atributo (o conjunto de atributos) cuyo valor:', opciones: ['Siempre es único dentro de su propia tabla', 'Debe coincidir con el valor de la clave primaria de otra tabla, o ser nulo si la relación lo permite', 'Nunca puede repetirse entre filas', 'Es siempre la clave primaria de su propia tabla'], correcta: 1, bien: 'La FK referencia una PK existente — o es NULL si la relación lo permite.', mal: 'La FK apunta a la PK de otra tabla; puede repetirse y puede ser nula.', objetivo: 'o2' },
        { pregunta: 'En una relación uno a muchos (1:N), ¿dónde se coloca la clave foránea?', opciones: ['En la tabla del lado "uno"', 'En la tabla del lado "muchos"', 'En ambas tablas a la vez', 'Siempre en una tabla intermedia'], correcta: 1, bien: 'El lado "muchos" guarda la FK que apunta al lado "uno".', mal: 'La FK siempre viaja al lado "muchos".', objetivo: 'o3' },
        { pregunta: 'En una relación uno a uno (1:1), ¿dónde se recomienda colocar la clave foránea?', opciones: ['En la tabla con más atributos', 'En la tabla cuya participación es obligatoria', 'En la tabla cuya participación en la relación es opcional', 'Da exactamente igual: no existe ningún criterio'], correcta: 2, bien: 'En el lado opcional: así el NULL de la FK significa "sin pareja".', mal: 'En el lado de participación opcional, para evitar nulos innecesarios.', objetivo: 'o3' },
        { pregunta: '¿Cómo se resuelve correctamente una relación muchos a muchos (N:M)?', opciones: ['Poniendo la clave foránea en la tabla más grande', 'Creando una tabla intermedia (de enlace) con, como mínimo, dos claves foráneas', 'Duplicando todos los registros en ambas tablas', 'Guardando varios identificadores separados por comas en una sola celda'], correcta: 1, bien: 'N:M = tabla intermedia con las dos FKs.', mal: 'Siempre tabla intermedia: nunca listas por comas ni duplicados.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Claves primarias y foráneas dominadas!' } }
    });
})();
