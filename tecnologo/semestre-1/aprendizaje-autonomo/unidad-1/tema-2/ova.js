/* =========================================================
   OVA Metacognición y autorregulación del aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u1-t2-v1',
        xpMax: 80,
        descubrimientos: ['dimensiones', 'ciclo'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece una pregunta corta */
    const vistos = { dimensiones: new Set(), ciclo: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* Botones que revelan una nota y abren su pregunta corta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        preguntar(id);
    }

    /* Explorar no da XP: el descubrimiento llega al responder bien la pregunta corta */
    function preguntar(id) {
        const caso = $(`[data-comprueba="${id}"]`);
        if (!caso.hidden) return;
        caso.hidden = false;
        gsap.fromTo(caso, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
    }
    function responder(b, caso) {
        if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        const ok = b.dataset.opcion === caso.dataset.correcta;
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) { caso.classList.add('resuelto'); descubrir(caso.dataset.comprueba, b); }
    }
    /* Explica cada respuesta, en las preguntas cortas y en las misiones (el motor solo cuenta los casos resueltos) */
    document.addEventListener('click', e => {
        const b = e.target.closest('.m3-caso [data-opcion]');
        if (!b) return;
        const caso = b.closest('.m3-caso'), nota = $('.caso-nota', caso);
        if (nota.classList.contains('ok')) return;
        const ok = b.dataset.opcion === caso.dataset.correcta;
        nota.className = 'caso-nota ' + (ok ? 'ok' : 'mal');
        nota.innerHTML = I(ok ? 'circle-check' : 'lightbulb') + ' ' + (ok ? caso.dataset.bien : caso.dataset.mal);
    });

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Un estudiante reconoce que presenta dificultades para comprender documentación técnica en inglés y que suele perder precisión cuando traduce términos especializados. Antes de iniciar el desarrollo de una API, decide identificar estrategias que le permitan mitigar esta limitación. ¿Cuál actuación evidencia conocimiento metacognitivo?", opciones: ["Reconocer sus limitaciones en la comprensión técnica y analizar qué estrategias podrían facilitar una lectura más precisa.", "Implementar directamente herramientas de traducción automática durante la codificación y confiar en el resultado que entreguen.", "Incrementar el tiempo dedicado a la programación para compensar posibles errores conceptuales."], correcta: 0, bien: "Reconoce una limitación propia y piensa qué estrategia le conviene: es conocimiento metacognitivo.", mal: "Busca la opción en la que piensa sobre sí mismo antes de actuar.", objetivo: 'o1' },
        { pregunta: "Durante la implementación de un algoritmo de ordenamiento, un estudiante planifica previamente la lógica, ejecuta pruebas parciales y contrasta los resultados con los esperados. ¿Qué dimensión metacognitiva se evidencia principalmente en esta actuación?", opciones: ["Conciencia general sobre la dificultad del tema abordado en clase.", "Aplicación deliberada de estrategias de planificación, monitoreo y evaluación del proceso.", "Reconocimiento de que requiere más tiempo que otros compañeros para programar."], correcta: 1, bien: "Planea la lógica, prueba por partes y contrasta el resultado: planifica, monitorea y evalúa.", mal: "El caso describe tres acciones para controlar el trabajo, no una opinión sobre la dificultad.", objetivo: 'o1' },
        { pregunta: "Un estudiante afirma que “sabe” que aprende mejor mediante ejercicios prácticos que mediante lectura teórica. Sin embargo, continúa estudiando únicamente a partir de apuntes conceptuales. Desde la perspectiva metacognitiva, ¿qué elemento está ausente?", opciones: ["Conocimiento declarativo sobre las características del contenido que se estudia en la asignatura.", "Coherencia entre el conocimiento sobre su forma de aprender y la regulación efectiva de sus estrategias.", "Incremento del tiempo destinado a la revisión bibliográfica."], correcta: 1, bien: "Sabe cómo aprende mejor, pero no lo usa para estudiar: falta pasar del conocimiento a la regulación.", mal: "Compara lo que dice saber de sí mismo con lo que hace al estudiar.", objetivo: 'o1' },
        { pregunta: "En un proyecto de bases de datos, un estudiante identifica que suele cometer errores en la normalización de tablas. Decide revisar ejemplos previos, comparar estructuras y verificar cada relación antes de continuar. Esta actuación evidencia principalmente:", opciones: ["Regulación metacognitiva orientada al monitoreo y control del desempeño.", "Dependencia de modelos externos para garantizar exactitud conceptual.", "Incremento mecánico del número de ejercicios prácticos desarrollados."], correcta: 0, bien: "Conoce su error frecuente y verifica cada relación antes de seguir: controla su desempeño.", mal: "Revisar ejemplos no es depender de ellos: aquí los usa para verificar su propio trabajo.", objetivo: 'o1' },
        { pregunta: "Un estudiante reconoce que cuando programa bajo presión de tiempo disminuye su capacidad de análisis lógico. ¿En cuál situación se evidencia uso adecuado del conocimiento metacognitivo?", opciones: ["Ajustar el cronograma personal para distribuir las tareas complejas en momentos de mayor concentración cognitiva.", "Mantener el mismo ritmo de trabajo bajo presión y confiar en que la experiencia acumulada evitará los errores.", "Priorizar las tareas más sencillas y dejar las complejas para el final del sprint."], correcta: 0, bien: "Sabe en qué condiciones razona peor y organiza su tiempo de acuerdo con eso.", mal: "El conocimiento solo sirve si cambia algo. ¿Qué opción modifica su forma de trabajar?", objetivo: 'o1' },
        { pregunta: "Durante el desarrollo de un sistema, un estudiante verifica continuamente si el código cumple con los criterios de eficiencia establecidos inicialmente. Esta práctica corresponde principalmente a:", opciones: ["Identificación de fortalezas personales frente a tareas técnicas.", "Monitoreo metacognitivo del proceso de aprendizaje y desempeño.", "Evaluación externa basada en los estándares definidos por el docente."], correcta: 1, bien: "Verifica mientras trabaja, no al final: eso es monitoreo.", mal: "Fíjate en la palabra «continuamente»: ocurre durante el desarrollo y lo hace el propio estudiante.", objetivo: 'o1' },
        { pregunta: "Un estudiante obtiene resultados inconsistentes al aplicar pruebas unitarias. Decide analizar si el error proviene de la lógica implementada o de la comprensión conceptual del problema. ¿Qué proceso metacognitivo está activando?", opciones: ["Comparación social de su desempeño frente al grupo.", "Evaluación crítica del propio proceso cognitivo para identificar la fuente del error.", "Repetición sistemática del mismo procedimiento hasta obtener el resultado esperado."], correcta: 1, bien: "Se pregunta si falla el código o su comprensión: evalúa su propio razonamiento.", mal: "No se compara con otros ni repite: busca de dónde viene el error.", objetivo: 'o1' },
        { pregunta: "Antes de iniciar el aprendizaje de un nuevo lenguaje de programación, un estudiante revisa sus experiencias previas con otros lenguajes y determina qué conceptos pueden transferirse y cuáles requieren mayor dedicación. Esta actuación integra principalmente:", opciones: ["Regulación externa basada en la estructura curricular y en el orden de temas del programa.", "Conocimiento metacognitivo sobre sus saberes previos y su aplicabilidad.", "Automatización de procesos técnicos previamente aprendidos."], correcta: 1, bien: "Revisa qué sabe y qué puede aprovechar en el lenguaje nuevo.", mal: "La clave es que parte de sus propias experiencias, no del programa del curso.", objetivo: 'o1' },
        { pregunta: "En modalidad virtual, un estudiante establece metas semanales, verifica avances frente a los objetivos y ajusta estrategias cuando identifica bajo rendimiento. ¿Qué caracteriza este comportamiento?", opciones: ["Aplicación fragmentada de estrategias sin articulación reflexiva.", "Uso integrado de planificación, monitoreo y evaluación como componentes de la regulación metacognitiva.", "Dependencia de indicadores de calificación para medir el progreso académico."], correcta: 1, bien: "Fija metas, verifica y ajusta: usa los tres procesos de la regulación de forma conectada.", mal: "El caso une metas, verificación y ajustes. ¿Qué opción los reúne?", objetivo: 'o1' },
        { pregunta: "Un estudiante señala que comprende la teoría sobre arquitectura de software, pero al diseñar soluciones reales experimenta dificultades para tomar decisiones estructurales adecuadas. Decide simular escenarios, justificar cada elección y evaluar las consecuencias técnicas. Esta actuación evidencia principalmente:", opciones: ["Transferencia mecánica de los contenidos teóricos al entorno práctico, sin cambios de criterio.", "Uso consciente del análisis crítico para regular el pensamiento en situaciones complejas.", "Incremento del tiempo de práctica sin modificación de estrategias previas."], correcta: 1, bien: "Justifica cada decisión y evalúa sus consecuencias: dirige su pensamiento de forma consciente.", mal: "No solo practica más: explica por qué elige y revisa qué pasaría.", objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) return tocar(pieza);
        const caso = b.closest('[data-comprueba]');
        if (caso) responder(b, caso);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-ciclo': b => revelarDesc('ciclo', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Piensas sobre tu propio pensamiento!" } }
    });
})();
