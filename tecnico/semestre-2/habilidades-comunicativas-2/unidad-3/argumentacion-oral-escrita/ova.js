/* =========================================================
   OVA Argumentación oral y escrita · Familia Taller de
   habilidades (Habilidades Comunicativas II, unidad 3).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-argumentacion-v1',
        xpMax: 120,
        descubrimientos: ['elementos', 'estructura', 'tipos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#bae6fd', '#bbf7d0', '#fbcfe8', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { elementos: new Set(), estructura: new Set(), tipos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: '¿Qué significa argumentar?',
            opciones: ['Dar una opinión sin explicación', 'Explicar una idea con razones claras', 'Copiar información de internet', 'Escribir textos largos'], correcta: 1,
            bien: 'Argumentar es explicar una idea con razones claras y sustentarla.',
            mal: 'Argumentar es explicar una idea con razones claras, no solo opinar.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el orden correcto de la estructura argumentativa?',
            opciones: ['Ejemplo, idea, conclusión, razón', 'Idea, razón, ejemplo, conclusión', 'Conclusión, ejemplo, idea, razón', 'Razón, idea, conclusión, ejemplo'], correcta: 1,
            bien: 'La estructura es: idea (tesis) → razón → ejemplo → conclusión.',
            mal: 'La estructura es: idea (tesis) → razón → ejemplo → conclusión.', objetivo: 'o3' },
        { pregunta: '¿En cuál de los siguientes casos se usa la argumentación en el contexto laboral?',
            opciones: ['Cuando juegas videojuegos', 'Cuando explicas una decisión técnica en un proyecto', 'Cuando ves redes sociales', 'Cuando escribes mensajes personales'], correcta: 1,
            bien: 'Explicar una decisión técnica en un proyecto requiere argumentar con razones.',
            mal: 'En el contexto laboral argumentas cuando explicas una decisión técnica.', objetivo: 'o5' },
        { pregunta: '¿Cuál de las siguientes opciones es un buen argumento?',
            opciones: ['«Eso está mal»', '«No me gusta eso»', '«Ese diseño puede mejorar porque dificulta la lectura del usuario»', '«Eso no sirve»'], correcta: 2,
            bien: 'Un buen argumento explica qué puede mejorarse y por qué.',
            mal: 'Un buen argumento da una razón clara, no solo una opinión.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante argumentar en programación web?',
            opciones: ['Para escribir más código', 'Para decorar documentos', 'Para explicar y justificar decisiones técnicas', 'Para usar más herramientas'], correcta: 2,
            bien: 'Argumentar permite explicar y justificar decisiones técnicas ante el equipo.',
            mal: 'La argumentación sirve para explicar y justificar decisiones técnicas.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya argumentas oralmente y por escrito como un profesional!' } }
    });
})();
