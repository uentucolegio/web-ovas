/* =========================================================
   OVA Autoevaluación y mejora continua · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t4-v1',
        xpMax: 80,
        descubrimientos: ['ciclo', 'mito'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { ciclo: new Set(), mito: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* Botones que revelan una nota y cuentan como descubrimiento */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        descubrir(id, b);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Un estudiante identifica que tuvo dificultades en una actividad académica, pero decide continuar con el siguiente tema sin analizar las causas de su bajo desempeño. Desde la perspectiva de la autoevaluación, ¿qué debería hacer el estudiante? ¿Qué debería hacer el estudiante?", opciones: ["Continuar con el siguiente contenido para no retrasar su proceso de aprendizaje.", "Revisar la actividad realizada, identificar las causas de la dificultad y reflexionar sobre las estrategias utilizadas.", "Repetir la actividad varias veces hasta obtener un mejor resultado sin analizar el proceso."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante implementa una nueva estrategia de aprendizaje, pero no realiza seguimiento a su efectividad ni evalúa los resultados obtenidos. ¿Cuál sería la acción más adecuada en el marco del ciclo de mejora continua? ¿Cuál sería la acción más adecuada?", opciones: ["Continuar utilizando la estrategia hasta finalizar el curso para evaluar su impacto global.", "Evaluar periódicamente los resultados de la estrategia y realizar ajustes en función de su efectividad.", "Cambiar constantemente de estrategia sin evaluar los resultados obtenidos."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante afirma que la autoevaluación consiste principalmente en verificar si obtuvo la respuesta correcta en una actividad, sin necesidad de analizar el proceso, las estrategias utilizadas ni las dificultades presentadas. Esta afirmación es:", opciones: ["Verdadera", "Falsa"], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante que aplica la mejora continua en su aprendizaje analiza sus resultados, ajusta sus estrategias y realiza seguimiento a los cambios implementados para verificar su efectividad. Esta afirmación es:", opciones: ["Verdadera", "Falsa"], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "La autoevaluación consiste principalmente en verificar si se obtuvo la respuesta correcta al final de la actividad.", opciones: ["Verdadero", "Falso"], correcta: 1, bien: "Va más allá del resultado: requiere reflexión sobre el proceso de aprendizaje.", mal: "La autoevaluación analiza el proceso, no solo el resultado.", objetivo: 'o1' },
        { pregunta: "Un estudiante que aplica la mejora continua en su aprendizaje analiza sus resultados, ajusta sus estrategias y verifica si los cambios contribuyen al aprendizaje.", opciones: ["Verdadero", "Falso"], correcta: 0, bien: "Exacto: ese es el ciclo completo de mejora continua.", mal: "Piensa en el ciclo: analizar, ajustar y hacer seguimiento.", objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-mito': b => revelarDesc('mito', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Mejoras continuamente!" } }
    });
})();
