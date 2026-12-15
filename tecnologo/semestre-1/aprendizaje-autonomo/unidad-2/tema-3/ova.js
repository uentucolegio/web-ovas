/* =========================================================
   OVA Evaluación del progreso en el aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t3-v1',
        xpMax: 80,
        descubrimientos: ['herramientas', 'retro'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { herramientas: new Set(), retro: new Set() };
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
        { pregunta: "Un estudiante recibe retroalimentación sobre errores en su actividad, pero decide no revisarla antes de la siguiente entrega. ¿Cuál sería la acción más adecuada?", opciones: ["Continuar con la siguiente actividad para no retrasar el proceso.", "Revisar la retroalimentación y ajustar su desempeño antes de avanzar.", "Comparar su trabajo con el de otros compañeros para identificar diferencias."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al autoevaluar su trabajo con una rúbrica, un estudiante identifica que no cumple completamente con algunos criterios. ¿Qué debería hacer?", opciones: ["Entregar el trabajo tal como está, ya que cumple parcialmente.", "Ajustar su trabajo considerando los criterios antes de entregarlo.", "Esperar la retroalimentación del docente para realizar cambios."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante identifica que mantiene la misma dificultad en varias actividades del curso. ¿Qué acción refleja mejor la evaluación del progreso?", opciones: ["Continuar con la misma estrategia hasta mejorar con la práctica.", "Reconocer la dificultad y modificar su estrategia de aprendizaje.", "Enfocarse en las actividades donde obtiene mejores resultados."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "La evaluación del progreso en el aprendizaje se centra únicamente en los resultados finales obtenidos por el estudiante.", opciones: ["Verdadero", "Falso"], correcta: 1, bien: "La evaluación del progreso mira el proceso completo, no solo el resultado final.", mal: "Piensa en el proceso: avances, estrategias y dificultades, no solo la nota final.", objetivo: 'o1' },
        { pregunta: "La retroalimentación permite identificar avances y dificultades, favoreciendo la mejora continua del aprendizaje.", opciones: ["Verdadero", "Falso"], correcta: 0, bien: "Exacto: la retroalimentación es insumo de la mejora continua.", mal: "Revisa qué aporta la retroalimentación al proceso.", objetivo: 'o1' }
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
            'revelar-retro': b => revelarDesc('retro', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Mides tu progreso con criterio!" } }
    });
})();
