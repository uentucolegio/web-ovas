/* =========================================================
   OVA Concepto de Aprendizaje Autónomo · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u1-t1-v1',
        xpMax: 80,
        descubrimientos: ['fundamentos', 'fundamentos2'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { fundamentos: new Set(), fundamentos2: new Set() };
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
        { pregunta: "Un estudiante debe desarrollar un módulo de autenticación con un framework que no fue abordado en clase. El docente orienta los criterios de evaluación, pero no proporciona instrucciones detalladas sobre el uso de la herramienta. ¿Cuál de las siguientes actuaciones evidencia aprendizaje autónomo?", opciones: ["Consultar la documentación oficial del framework, contrastarla con tutoriales especializados y planificar pruebas progresivas antes de integrar el módulo.", "Esperar a que el docente publique una guía paso a paso y replicar el procedimiento indicado en el aula virtual.", "Buscar un repositorio en línea con una solución funcional e integrarlo al proyecto realizando ajustes mínimos."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "En un curso de estructuras de datos, un estudiante obtiene bajo desempeño en la implementación de árboles binarios. Decide revisar su proceso de estudio. ¿Cuál acción refleja un ejercicio metacognitivo propio del aprendizaje autónomo?", opciones: ["Incrementar el número de ejercicios prácticos sin modificar la estrategia utilizada previamente.", "Analizar los errores cometidos, identificar en qué fase conceptual se originaron y redefinir la estrategia de comprensión del tema.", "Asistir a todas las asesorías disponibles para repetir los ejemplos desarrollados en clase."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Durante el desarrollo de un proyecto ágil, un estudiante debe administrar su tiempo entre análisis, codificación y pruebas. Observa que constantemente retrasa la fase de testing. ¿Cuál decisión evidencia autorregulación?", opciones: ["Reorganizar el cronograma, asignar tiempos específicos para pruebas unitarias e incorporar indicadores de avance verificables.", "Mantener el cronograma inicial y ampliar las jornadas de codificación al final de cada sprint.", "Priorizar la finalización del código funcional y posponer las pruebas hasta la entrega final."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante afirma que estudia programación viendo grabaciones de clase y tomando apuntes textuales. Sin embargo, presenta dificultades al resolver problemas nuevos. Desde el enfoque de aprendizaje autónomo, ¿qué ajuste sería más pertinente?", opciones: ["Complementar el estudio con la resolución de problemas inéditos y evaluar la efectividad de las estrategias utilizadas.", "Incrementar el tiempo dedicado a transcribir ejemplos desarrollados por el docente.", "Organizar los apuntes en un repositorio digital clasificado por temas."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "En modalidad virtual, un estudiante dispone de múltiples recursos: documentación técnica, foros especializados, repositorios y videos explicativos. ¿Cuál criterio de selección evidencia autonomía en el aprendizaje?", opciones: ["Escoger los recursos con mayor número de visualizaciones o valoraciones positivas.", "Contrastar diversas fuentes, evaluar su pertinencia frente al problema planteado y justificar la elección realizada.", "Priorizar los recursos sugeridos por compañeros con mayor experiencia técnica."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante identifica que comprende la teoría sobre patrones de diseño, pero tiene dificultades al implementarlos en código. ¿Cuál acción refleja integración de metacognición y autogestión?", opciones: ["Reconocer la diferencia entre comprensión conceptual y aplicación práctica, diseñar ejercicios progresivos y evaluar su desempeño en cada intento.", "Repasar nuevamente la teoría hasta memorizar las definiciones clave de cada patrón.", "Consultar ejemplos resueltos y replicarlos en su entorno de desarrollo sin modificaciones sustanciales."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "En un proyecto colaborativo, un integrante depende constantemente de las instrucciones del líder técnico para avanzar en sus tareas. Desde el enfoque de aprendizaje autónomo, ¿qué conducta debería fortalecer?", opciones: ["Anticipar requerimientos, formular hipótesis de solución y validar sus decisiones con base en criterios técnicos definidos.", "Solicitar instrucciones más detalladas antes de iniciar cada actividad asignada.", "Esperar retroalimentación permanente antes de implementar cualquier modificación en el código."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante programa sin planificar previamente la lógica del algoritmo y luego invierte tiempo considerable corrigiendo errores estructurales. ¿Qué práctica se alinea con el aprendizaje autónomo?", opciones: ["Elaborar esquemas previos del algoritmo, prever posibles fallos y establecer criterios de validación antes de codificar.", "Codificar de manera exploratoria y corregir los errores identificados durante la ejecución.", "Utilizar plantillas prediseñadas para reducir la probabilidad de errores iniciales."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "En el desarrollo de una API, el estudiante logra cumplir los requisitos mínimos, pero identifica oportunidades de optimización en rendimiento. ¿Cuál decisión refleja aprendizaje autónomo avanzado?", opciones: ["Ajustar el código únicamente si el docente lo solicita explícitamente.", "Investigar técnicas de optimización, implementar mejoras y evaluar comparativamente los resultados obtenidos.", "Documentar las posibles mejoras sin realizar modificaciones al código entregado."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante organiza su proceso formativo estableciendo metas semanales, evaluando resultados y modificando estrategias según su desempeño en cada entrega parcial. ¿Qué dimensión del aprendizaje autónomo se evidencia de manera integrada?", opciones: ["Dependencia guiada del docente para la validación continua del aprendizaje.", "Aplicación mecánica de rutinas de estudio previamente establecidas.", "Articulación de planificación estratégica, monitoreo del proceso y evaluación crítica de resultados."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-fundamentos2': b => revelarDesc('fundamentos2', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Ya gestionas tu propio aprendizaje!" } }
    });
})();
