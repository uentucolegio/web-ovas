/* =========================================================
   OVA Introducción al Pensamiento Crítico · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t1-v1',
        xpMax: 80,
        descubrimientos: ['componentes', 'sesgos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { componentes: new Set(), sesgos: new Set() };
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
        { pregunta: "Un estudiante de programación encuentra tres tutoriales diferentes para implementar una base de datos. En lugar de seguir el primero, decide comparar la eficiencia y seguridad de cada método. ¿Qué componente cognitivo está aplicando principalmente?", opciones: ["Evaluación de argumentos", "Inferencia", "Humildad epistémica", "Síntesis"], correcta: 0, bien: "Analizar la solidez y eficiencia de diferentes propuestas es parte de la evaluación de argumentos.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al leer un artículo técnico, un desarrollador nota que el autor trabaja para la empresa que vende la herramienta recomendada. ¿Qué habilidad pedagógica está activando al notar esto?", opciones: ["Identificar sesgos implícitos", "Formular preguntas generativas", "Escritura reflexiva", "Análisis comparativo"], correcta: 0, bien: "¡Muy bien! Reconocer intereses ocultos o prejuicios es fundamental para la neutralidad del pensamiento.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante reconoce que no entiende cómo funciona un algoritmo de cifrado y decide buscar documentación base antes de intentar implementarlo. ¿Qué componente actitudinal demuestra?", opciones: ["Humildad epistémica", "Escepticismo constructivo", "Responsabilidad intelectual", "Autoconciencia"], correcta: 0, bien: "Exacto. Reconocer la propia ignorancia es el primer paso para un aprendizaje profundo.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Tras fallar en una entrega, un alumno analiza sus hábitos de estudio y decide cambiar su técnica de toma de notas. ¿Qué proceso metacognitivo está realizando?", opciones: ["Autorregulación", "Monitoreo", "Síntesis", "Curiosidad intelectual"], correcta: 0, bien: "Ajustar las estrategias en función de los resultados es la esencia de la autorregulación.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un programador revisa su propio código de hace seis meses y detecta errores de lógica que antes no veía. Según Paul y Elder, esto es el arte de:", opciones: ["Pensar sobre el propio pensamiento", "Acumular datos", "Escepticismo irracional", "Aprendizaje pasivo"], correcta: 0, bien: "Así es. La metacognición permite mejorar la calidad del pensamiento revisando procesos previos.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Antes de usar una librería de código abierto, un estudiante investiga quién la mantiene y cuándo fue su última actualización. Esta acción es un ejemplo de:", opciones: ["Evaluar recursos de aprendizaje", "Identificar tesis", "Pensamiento superficial", "Inferencia"], correcta: 0, bien: "En el aprendizaje autónomo, filtrar la calidad de las fuentes es vital.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al enfrentar un error de sistema, el estudiante se pregunta: '¿Qué supuestos estoy dando por sentados en mi configuración?' ¿Qué estrategia está utilizando?", opciones: ["Preguntas generativas", "Análisis de casos", "Lectura crítica", "Debate estructurado"], correcta: 0, bien: "¡Excelente! Cuestionar los supuestos ayuda a profundizar en la resolución de problemas.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante integra conceptos de lógica matemática con estructuras de control en Python para crear un script original. ¿Qué componente cognitivo destaca aquí?", opciones: ["Síntesis", "Comprensión", "Escepticismo", "Monitoreo"], correcta: 0, bien: "La síntesis permite unir diversas fuentes o saberes para generar algo nuevo.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un alumno mantiene su postura crítica ante una nueva tecnología de moda, evaluándola con rigor pero sin rechazarla de entrada. ¿Cómo se define esta actitud?", opciones: ["Escepticismo constructivo", "Humildad epistémica", "Responsabilidad intelectual", "Autoconciencia"], correcta: 0, bien: "Exacto. Evaluar con rigor sin caer en el rechazo irracional es ser constructivo.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante decide aprender un nuevo lenguaje de programación por su cuenta, definiendo sus propios tiempos y metas. El pensamiento crítico actúa aquí como:", opciones: ["Pilar del aprendizaje autónomo", "Simple acumulación de datos", "Proceso no intencional", "Habilidad aislada"], correcta: 0, bien: "¡Correcto! Sin pensamiento crítico, la autonomía carece de dirección y evaluación.", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-sesgos': b => revelarDesc('sesgos', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Piensas críticamente sobre tu aprendizaje!" } }
    });
})();
