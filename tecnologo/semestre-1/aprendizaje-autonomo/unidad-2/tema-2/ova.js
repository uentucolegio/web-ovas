/* =========================================================
   OVA Reflexión continua sobre el aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t2-v1',
        xpMax: 80,
        descubrimientos: ['herramientas', 'vida'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { herramientas: new Set(), vida: new Set() };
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
        { pregunta: "¿Qué es la reflexión continua?", opciones: ["Un ejercicio que se realiza una sola vez al final del curso.", "Un hábito de analizar constantemente pensamientos, emociones y aprendizajes.", "Un método exclusivo de los docentes.", "Una técnica para memorizar información."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál estrategia ayuda a reflexionar sobre experiencias escolares?", opciones: ["Memorizar listas de palabras.", "Repetir ejercicios mecánicamente.", "Copiar apuntes sin analizarlos.", "Escribir en un diario reflexivo."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué representa el color amarillo en la técnica del semáforo?", opciones: ["Lo comprendido completamente.", "Lo que no entendí en absoluto.", "Lo que necesito reforzar.", "Lo que ya dominé."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué herramienta permite evaluar el propio desempeño con criterios específicos?", opciones: ["Rúbricas de autoevaluación.", "Juegos de memoria.", "Lectura sin análisis.", "Copiar al pie de la letra."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué estrategia organiza visualmente aprendizajes y sus conexiones?", opciones: ["Esquemas de repetición.", "Mapas mentales reflexivos.", "Tarjetas de vocabulario.", "Resúmenes mecánicos."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué fomenta la retroalimentación de compañeros o docentes?", opciones: ["Memorizar más rápido.", "Copiar sin reflexionar.", "Descubrir errores y nuevas perspectivas.", "Evitar analizar lo aprendido."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué significa metacognición en la reflexión continua?", opciones: ["Pensar sobre cómo pensamos y aprendemos.", "Memorizar sin reflexionar.", "Resolver sin planificación.", "Repetir mecánicamente."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cómo influye la reflexión continua en la motivación?", opciones: ["Desanima el aprendizaje.", "Elimina la práctica constante.", "Provoca olvidar lo aprendido.", "Refuerza la motivación al mostrar avances."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué permite al estudiante desarrollar la reflexión continua?", opciones: ["Evitar analizar errores.", "Identificar fortalezas y debilidades.", "Ignorar retroalimentación.", "Copiar estrategias de otros sin crítica."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál es una ventaja clave de la reflexión continua en la vida cotidiana?", opciones: ["Aprender de memoria fechas.", "Evitar aplicar lo aprendido.", "Conectar aprendizajes con la vida diaria.", "Copiar información sin comprenderla."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-vida': b => revelarDesc('vida', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Reflexionas como quien aprende de verdad!" } }
    });
})();
