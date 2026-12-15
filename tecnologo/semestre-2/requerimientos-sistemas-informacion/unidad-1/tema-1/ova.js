/* =========================================================
   OVA Sistemas de información y rol del analista · Familia Taller
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-sistemas-info-analista-v1',
        xpMax: 90,
        descubrimientos: ['componentes', 'rol'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       BLOQUES TOCABLES (fichas)
       Las 5 piezas del sistema de información: marcar todas es
       un descubrimiento.
       ===================================================== */
    const vistos = { componentes: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* =====================================================
       CASO PANTALLA VERDE: revelar la moraleja (descubrimiento)
       ===================================================== */
    function verRol(b) {
        const nota = $('[data-rol-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        descubrir('rol', b);
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original.
       ===================================================== */
    const QUIZ = [

        { pregunta: '¿Cuál es el propósito fundamental de un sistema de información en una organización?', opciones: ['Comprar los computadores más caros y de última tecnología', 'Apoyar la operación diaria, la toma de decisiones y el cumplimiento de objetivos estratégicos', 'Reemplazar a todos los trabajadores humanos por robots de software', 'Permitir que los estudiantes accedan a redes sociales y juegos'], correcta: 1, bien: 'El SI existe para apoyar la operación y las decisiones de la organización.', mal: 'La tecnología es solo una pieza: el propósito es organizacional.', objetivo: 'o1' },
        { pregunta: 'Si en una base de datos vemos el registro aislado "Montería", ¿a qué concepto pertenece?', opciones: ['Información', 'Conocimiento', 'Dato', 'Requerimiento'], correcta: 2, bien: 'Un registro aislado sin contexto es un dato.', mal: 'Recuerda la cadena: dato → información → decisión. Sin contexto sigue siendo dato.', objetivo: 'o4' },
        { pregunta: 'El analista de requerimientos actúa principalmente como un puente de comunicación entre:', opciones: ['El hardware del servidor y las bases de datos externas', 'Los clientes de la competencia y el gerente general', 'El mundo organizacional (usuarios, directivos) y el mundo técnico (desarrolladores, testers)', 'El Ministerio de Educación y los estudiantes del bachillerato'], correcta: 2, bien: 'Traduce necesidades de negocio a requerimientos técnicos.', mal: 'El puente conecta dos mundos: organización ↔ equipo técnico.', objetivo: 'o2' },
        { pregunta: 'Si un cliente solicita "una pantalla verde con dos botones", ¿qué acción define a un buen analista?', opciones: ['Hacer exactamente lo que pide de inmediato sin cuestionar nada', 'Investigar el proceso organizativo de fondo para entender qué datos se manejan y cuál es la verdadera necesidad', 'Decirle que ese color no está a la moda y negarse a trabajar', 'Cobrar el doble por la complejidad de cambiar colores de fondo'], correcta: 1, bien: 'La petición es una solución propuesta; el analista busca la necesidad real.', mal: 'Una petición concreta suele esconder una necesidad distinta: hay que investigar.', objetivo: 'o3' },
        { pregunta: '¿Cuál de las siguientes es una habilidad ética e indispensable del analista?', opciones: ['Saber convencer a los desarrolladores de trabajar horas extra gratis', 'Respetar la confidencialidad de la información organizativa recopilada y registrarla de forma fiel sin manipulaciones', 'Ocultar los errores del sistema para evitar regaños de la directiva', 'Copiar el código fuente de otras clínicas competidoras'], correcta: 1, bien: 'La información levantada es confidencial y se registra con fidelidad.', mal: 'Piensa en ética profesional: confidencialidad y fidelidad del registro.', objetivo: 'o2' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'ver-rol': verRol
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Ya piensas como un analista! La organización te necesita.' }
        }
    });
})();
