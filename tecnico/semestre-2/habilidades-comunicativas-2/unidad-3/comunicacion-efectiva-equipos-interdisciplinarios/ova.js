/* =========================================================
   OVA Comunicación efectiva en equipos interdisciplinarios ·
   Familia Taller de habilidades (Habilidades Comunicativas II,
   unidad 3). Migrado del formato anterior. El motor común
   (comun/motor.js) se encarga de la navegación, el progreso,
   las insignias, las misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-equipos-interdisciplinarios-v1',
        xpMax: 120,
        descubrimientos: ['roles', 'barreras', 'lenguaje'],
        iconoDescubrimientos: 'search',
        colores: ['#bae6fd', '#ddd6fe', '#fef08a', '#bbf7d0', '#fbcfe8', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { roles: new Set(), barreras: new Set(), lenguaje: new Set() };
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
        { pregunta: '¿Qué caracteriza a un equipo interdisciplinario?',
            opciones: ['Todos los miembros tienen la misma formación', 'Está conformado por personas de diferentes áreas que colaboran', 'Cada integrante trabaja de manera independiente', 'Solo participan desarrolladores'], correcta: 1,
            bien: 'El equipo interdisciplinario reúne personas de diferentes áreas que colaboran en un objetivo común.',
            mal: 'El equipo interdisciplinario reúne personas de diferentes áreas que colaboran en un objetivo común.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el principal objetivo de la comunicación en equipos interdisciplinarios?',
            opciones: ['Imponer ideas técnicas', 'Evitar reuniones', 'Coordinar acciones y lograr objetivos comunes', 'Reducir la participación del equipo'], correcta: 2,
            bien: 'La comunicación efectiva coordina acciones y acerca al equipo a los objetivos comunes.',
            mal: 'La comunicación efectiva coordina acciones y acerca al equipo a los objetivos comunes.', objetivo: 'o4' },
        { pregunta: '¿Cuál es una barrera común en la comunicación interdisciplinaria?',
            opciones: ['Uso de lenguaje claro', 'Escucha activa', 'Retroalimentación constructiva', 'Uso excesivo de tecnicismos'], correcta: 3,
            bien: 'El uso excesivo de tecnicismos deja por fuera a interlocutores de otras áreas.',
            mal: 'El uso excesivo de tecnicismos deja por fuera a interlocutores de otras áreas.', objetivo: 'o3' },
        { pregunta: '¿Qué estrategia mejora la comunicación con personas no técnicas?',
            opciones: ['Adaptar el lenguaje al interlocutor', 'Usar más términos complejos', 'Hablar rápidamente', 'Evitar explicar detalles'], correcta: 0,
            bien: 'Adaptar el lenguaje al interlocutor hace comprensible la idea para quien no es técnico.',
            mal: 'Adaptar el lenguaje al interlocutor hace comprensible la idea para quien no es técnico.', objetivo: 'o2' },
        { pregunta: 'En un equipo de desarrollo de software, ¿qué práctica favorece la comunicación efectiva?',
            opciones: ['Trabajar sin reuniones', 'Evitar expresar problemas', 'Realizar reuniones periódicas y compartir avances', 'Dejar la comunicación solo al líder'], correcta: 2,
            bien: 'Las reuniones periódicas y los avances compartidos mantienen al equipo coordinado.',
            mal: 'Las reuniones periódicas y los avances compartidos mantienen al equipo coordinado.', objetivo: 'o5' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya te comunicas como un profesional en equipos interdisciplinarios!' } }
    });
})();
