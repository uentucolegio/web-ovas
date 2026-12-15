/* =========================================================
   OVA Cardinalidad, claves y restricciones · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-cardinalidad-claves-v1',
        xpMax: 90,
        descubrimientos: ['claves', 'integridad'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { claves: new Set(), integridad: new Set() };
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
        { pregunta: '¿Qué cardinalidad expresa que un DEPARTAMENTO tiene muchos EMPLEADOS y cada EMPLEADO pertenece a un único DEPARTAMENTO?', opciones: ['1:1', '1:N', 'N:M'], correcta: 1, bien: 'Uno a muchos: 1:N.', mal: 'Un lado tiene muchos del otro: 1:N.', objetivo: 'o1' },
        { pregunta: 'En formato (mínimo, máximo), ¿cómo se expresa que un USUARIO puede no tener listas y cada LISTA debe pertenecer a un usuario?', opciones: ['(1,1) desde USUARIO hacia LISTA', '(0,N) desde USUARIO hacia LISTA', '(1,N) desde LISTA hacia USUARIO'], correcta: 1, bien: 'Puede no tener = mínimo 0; muchas = máximo N.', mal: 'Mínimo 0 (opcional) y máximo N: (0,N).', objetivo: 'o1' },
        { pregunta: '¿Qué propiedades debe tener una clave primaria?', opciones: ['Unicidad y puede ser nula', 'No nulidad y unicidad', 'Puede repetirse y ser nula'], correcta: 1, bien: 'Única y jamás nula: así identifica cada tupla.', mal: 'La PK exige unicidad y no nulidad.', objetivo: 'o2' },
        { pregunta: '¿Qué es una clave candidata?', opciones: ['Cualquier conjunto de atributos que identifica registros', 'Una superclave mínima sin atributos innecesarios', 'La clave foránea que referencia otra tabla'], correcta: 1, bien: 'Candidata = superclave mínima (si le quitas algo, pierde unicidad).', mal: 'La candidata es la superclave mínima; la elegida pasa a ser primaria.', objetivo: 'o2' },
        { pregunta: '¿Qué es una clave foránea (FK)?', opciones: ['Un atributo que calcula valores derivados', 'Un atributo que referencia la clave primaria de otra entidad', 'Una clave primaria alternativa'], correcta: 1, bien: 'La FK apunta a la PK de otra entidad.', mal: 'La FK referencia la PK de otra tabla: conecta entidades.', objetivo: 'o2' },
        { pregunta: '¿Qué restricción se viola si se registra un PEDIDO con código de cliente que no existe?', opciones: ['Integridad de entidad', 'Integridad referencial', 'Restricción de dominio'], correcta: 1, bien: 'Una FK huérfana = violación referencial.', mal: 'Referenciar algo inexistente viola la integridad referencial.', objetivo: 'o3' },
        { pregunta: 'Un diagrama entidad-relación completo debe integrar, como mínimo:', opciones: ['Solo las entidades con su clave primaria', 'Entidades, atributos, relaciones, cardinalidad y claves', 'Solo las tablas con sus datos de ejemplo'], correcta: 1, bien: 'El diagrama completo reúne entidades, atributos, relaciones, cardinalidad y claves.', mal: 'Un diagrama completo integra entidades, atributos, relaciones, cardinalidad y claves.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Cardinalidad y claves dominadas!' } }
    });
})();
