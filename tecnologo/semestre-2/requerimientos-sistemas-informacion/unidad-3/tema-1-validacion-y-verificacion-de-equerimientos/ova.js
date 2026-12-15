/* =========================================================
   OVA Validación y verificación de requerimientos · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-validacion-verificacion-v1',
        xpMax: 90,
        descubrimientos: ['criterios', 'ruta'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { criterios: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    function verRuta(b) {
        const nota = $('[data-ruta-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        descubrir('ruta', b);
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Cuál es la pregunta central que responde la VERIFICACIÓN de un requerimiento?', opciones: ['¿El requerimiento está redactado e identificado de forma técnica correcta?', '¿El cliente tiene presupuesto suficiente para pagar la función?', '¿El software le gusta a los usuarios finales?'], correcta: 0, bien: 'Verificar = ¿está bien construido/descrito el requerimiento?', mal: 'Verificación revisa la forma técnica del requerimiento, no el presupuesto ni el gusto.', objetivo: 'o1' },
        { pregunta: 'El equipo hace un taller con la jefa de admisiones mostrando wireframes para confirmar el flujo. ¿Qué actividad ejecutan?', opciones: ['Verificación técnica interna', 'Validación con usuarios e interesados', 'Revisión estática de código fuente'], correcta: 1, bien: 'Validar = confirmar con el interesado que es lo que necesita.', mal: 'Con usuarios e interesados confirmando el flujo: eso es validación.', objetivo: 'o1' },
        { pregunta: 'Evalúa: "El módulo de inscripciones debe cargar velozmente para evitar quejas". ¿Qué criterio de calidad incumple?', opciones: ['Factibilidad técnica', 'Trazabilidad', 'Claro y sin ambigüedad / Verificable'], correcta: 2, bien: '"Velozmente" no se puede medir: falta claridad y verificabilidad.', mal: '"Velozmente" es ambiguo e inmedible: incumple claridad y verificabilidad.', objetivo: 'o2' },
        { pregunta: 'En la consulta de certificados se omite qué pasa al consultar un radicado ajeno. ¿Qué defecto es?', opciones: ['Requerimiento incompleto (omisión de excepción)', 'Requerimiento duplicado', 'Requerimiento no trazable'], correcta: 0, bien: 'Omitir el caso de excepción = requerimiento incompleto.', mal: 'Es una omisión de excepción: el requerimiento quedó incompleto.', objetivo: 'o2' },
        { pregunta: 'Durante la inspección se halla un requerimiento contradictorio. ¿Cuál es el procedimiento correcto?', opciones: ['El desarrollador elige la regla más fácil de programar', 'El analista consulta la fuente autorizada, acuerda la corrección y actualiza la trazabilidad', 'Se elimina el requerimiento sin notificar al cliente'], correcta: 1, bien: 'Se resuelve con la fuente autorizada y se actualiza la trazabilidad.', mal: 'Jamás se decide solo ni se borra en silencio: se consulta la fuente y se traza.', objetivo: 'o3' },
        { pregunta: '¿Qué herramienta relaciona cada requerimiento con sus criterios de aceptación y evidencias?', opciones: ['La matriz de trazabilidad', 'El diagrama de Gantt', 'El organigrama de la empresa'], correcta: 0, bien: 'La matriz de trazabilidad enlaza requerimiento, criterio de aceptación y prueba.', mal: 'La matriz de trazabilidad es la que conecta requerimientos con criterios y evidencias.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'ver-ruta': verRuta },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Tu ojo de V&V está afinado!' } }
    });
})();
