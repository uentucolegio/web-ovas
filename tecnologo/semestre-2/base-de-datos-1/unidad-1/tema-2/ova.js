/* =========================================================
   OVA Modelo entidad-relación · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modelo-er-v1',
        xpMax: 90,
        descubrimientos: ['piezas', 'atributos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { piezas: new Set(), atributos: new Set() };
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
        { pregunta: '¿Qué describe principalmente el modelo entidad-relación?', opciones: ['Cómo se almacenan físicamente los datos en un SGBD', 'La estructura lógica de la base de datos mediante entidades, atributos y relaciones', 'El lenguaje SQL para consultar la base de datos'], correcta: 1, bien: 'El E-R describe la estructura lógica conceptual.', mal: 'Es estructura lógica conceptual, no física ni SQL.', objetivo: 'o1' },
        { pregunta: 'En el modelo E-R, ¿qué representa una entidad?', opciones: ['Una característica o propiedad de un dato', 'Un conjunto de objetos similares del dominio del problema', 'Un tipo de relación entre tablas'], correcta: 1, bien: 'Entidad = conjunto de objetos similares (ESTUDIANTE, CURSO).', mal: 'La entidad agrupa objetos similares; la propiedad es el atributo.', objetivo: 'o2' },
        { pregunta: '¿Cuál es un ejemplo de entidad débil?', opciones: ['CUOTA de un préstamo', 'CLIENTE', 'CURSO'], correcta: 0, bien: 'La CUOTA no existe sin su préstamo: entidad débil.', mal: 'Una entidad débil depende de otra para existir: CUOTA depende del préstamo.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la diferencia principal entre el modelo E-R y el modelo relacional?', opciones: ['El E-R es físico y el relacional es conceptual', 'El E-R describe el diseño conceptual sin preocuparse por la implementación física', 'No hay diferencia, son lo mismo'], correcta: 1, bien: 'E-R = conceptual; relacional = ya organizado en tablas.', mal: 'El E-R es conceptual; el relacional ya habla de tablas.', objetivo: 'o1' },
        { pregunta: '¿Qué tipo de atributo puede dividirse en partes más pequeñas con significado propio?', opciones: ['Atributo simple', 'Atributo compuesto', 'Atributo derivado'], correcta: 1, bien: 'El compuesto se divide (dirección → calle, ciudad…).', mal: 'Simple no se divide; el que se divide en partes es el compuesto.', objetivo: 'o3' },
        { pregunta: '¿Cuál es un atributo multivaluado?', opciones: ['Fecha de nacimiento', 'Número de documento', 'Números de teléfono de una persona'], correcta: 2, bien: 'Una persona puede tener varios teléfonos: multivaluado.', mal: 'Fecha y documento son únicos por persona; teléfonos pueden ser varios.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya modelas como un arquitecto de datos!' } }
    });
})();
