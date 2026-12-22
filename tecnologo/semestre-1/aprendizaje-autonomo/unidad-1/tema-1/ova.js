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

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece una pregunta corta */
    const vistos = { fundamentos: new Set(), fundamentos2: new Set() };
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
        { pregunta: "Un estudiante debe desarrollar un módulo de autenticación para una cooperativa de Montería con un framework que no fue abordado en clase. El docente orienta los criterios de evaluación, pero no proporciona instrucciones detalladas sobre el uso de la herramienta. ¿Cuál de las siguientes actuaciones evidencia aprendizaje autónomo?", opciones: ["Consultar la documentación oficial del framework, contrastarla con tutoriales especializados y planificar pruebas progresivas antes de integrar el módulo.", "Esperar a que el docente publique una guía paso a paso y replicar el procedimiento indicado en el aula virtual.", "Buscar un repositorio en línea con una solución funcional, integrarlo al proyecto con ajustes mínimos y revisar su funcionamiento solo si aparece algún error en la entrega."], correcta: 0, bien: "Consulta, contrasta y planifica por su cuenta: toma las decisiones del proceso sin esperar instrucciones.", mal: "Busca a quien decide cómo aprender la herramienta, no a quien espera o copia la solución.", objetivo: 'o1' },
        { pregunta: "En un curso de estructuras de datos, un estudiante obtiene bajo desempeño en la implementación de árboles binarios. Decide revisar su proceso de estudio. ¿Cuál acción refleja un ejercicio metacognitivo propio del aprendizaje autónomo?", opciones: ["Incrementar el número de ejercicios prácticos cada semana, con la misma estrategia utilizada antes, hasta que el resultado mejore.", "Analizar los errores cometidos, identificar en qué fase conceptual se originaron y redefinir la estrategia de comprensión del tema.", "Asistir a todas las asesorías disponibles para repetir los ejemplos desarrollados en clase."], correcta: 1, bien: "Examina cómo estudió, ubica el origen del error y cambia de estrategia: eso es metacognición.", mal: "Hacer más de lo mismo no es metacognición: hay que revisar cómo se está aprendiendo.", objetivo: 'o1' },
        { pregunta: "Durante el desarrollo de un proyecto ágil, un estudiante debe administrar su tiempo entre análisis, codificación y pruebas. Observa que constantemente retrasa la fase de testing. ¿Cuál decisión evidencia autorregulación?", opciones: ["Reorganizar el cronograma, asignar tiempos específicos para pruebas unitarias e incorporar indicadores de avance verificables.", "Mantener el cronograma inicial, ampliar las jornadas de codificación al final de cada sprint y probar en el tiempo que sobre.", "Priorizar la finalización del código funcional y posponer las pruebas hasta la entrega final."], correcta: 0, bien: "Detecta el retraso, reorganiza el tiempo y define cómo comprobar el avance.", mal: "Autorregularse es corregir lo que no funciona. ¿Qué opción cambia el plan para darle espacio a las pruebas?", objetivo: 'o1' },
        { pregunta: "Un estudiante afirma que estudia programación viendo grabaciones de clase y tomando apuntes textuales. Sin embargo, presenta dificultades al resolver problemas nuevos. Desde el enfoque de aprendizaje autónomo, ¿qué ajuste sería más pertinente?", opciones: ["Complementar el estudio con la resolución de problemas inéditos y evaluar la efectividad de las estrategias utilizadas.", "Incrementar el tiempo dedicado a transcribir los ejemplos desarrollados por el docente y repasarlos antes de cada evaluación.", "Organizar los apuntes en un repositorio digital clasificado por temas."], correcta: 0, bien: "Su dificultad está en resolver problemas nuevos, así que los practica y comprueba si la estrategia sirve.", mal: "Copiar u ordenar apuntes no entrena lo que le cuesta: enfrentarse a problemas nuevos.", objetivo: 'o1' },
        { pregunta: "En modalidad virtual, un estudiante dispone de múltiples recursos: documentación técnica, foros especializados, repositorios y videos explicativos. ¿Cuál criterio de selección evidencia autonomía en el aprendizaje?", opciones: ["Escoger los recursos con mayor número de visualizaciones o valoraciones positivas.", "Contrastar diversas fuentes, evaluar su pertinencia frente al problema planteado y justificar la elección realizada.", "Priorizar los recursos sugeridos por compañeros con mayor experiencia técnica."], correcta: 1, bien: "Compara fuentes según el problema y puede explicar por qué eligió una.", mal: "La popularidad o la recomendación de otros no reemplazan tu propio criterio.", objetivo: 'o1' },
        { pregunta: "Un estudiante identifica que comprende la teoría sobre patrones de diseño, pero tiene dificultades al implementarlos en código. ¿Cuál acción refleja integración de metacognición y autogestión?", opciones: ["Reconocer la diferencia entre comprensión conceptual y aplicación práctica, diseñar ejercicios progresivos y evaluar su desempeño en cada intento.", "Repasar nuevamente la teoría hasta memorizar las definiciones clave de cada patrón.", "Consultar ejemplos resueltos y replicarlos en su entorno de desarrollo sin modificaciones sustanciales."], correcta: 0, bien: "Reconoce qué le falta (metacognición) y organiza cómo practicarlo y medirlo (autogestión).", mal: "Busca la opción que hace las dos cosas: darse cuenta de la dificultad y organizar cómo superarla.", objetivo: 'o1' },
        { pregunta: "En un proyecto colaborativo, un integrante depende constantemente de las instrucciones del líder técnico para avanzar en sus tareas. Desde el enfoque de aprendizaje autónomo, ¿qué conducta debería fortalecer?", opciones: ["Anticipar requerimientos, formular hipótesis de solución y validar sus decisiones con base en criterios técnicos definidos.", "Solicitar instrucciones más detalladas antes de iniciar cada actividad y confirmar cada paso con el líder técnico del proyecto.", "Esperar retroalimentación permanente antes de implementar cualquier modificación en el código."], correcta: 0, bien: "Propone y valida soluciones con criterios técnicos en lugar de depender de cada instrucción.", mal: "Pedir más instrucciones o esperar mantiene la dependencia.", objetivo: 'o1' },
        { pregunta: "Un estudiante programa sin planificar previamente la lógica del algoritmo y luego invierte tiempo considerable corrigiendo errores estructurales. ¿Qué práctica se alinea con el aprendizaje autónomo?", opciones: ["Elaborar esquemas previos del algoritmo, prever posibles fallos y establecer criterios de validación antes de codificar.", "Codificar de manera exploratoria y corregir los errores identificados durante la ejecución.", "Utilizar plantillas prediseñadas para reducir la probabilidad de errores iniciales."], correcta: 0, bien: "Planea la lógica y define cómo validarla antes de codificar, así evita errores de estructura.", mal: "El problema es empezar sin planear. ¿Qué opción actúa antes de escribir código?", objetivo: 'o1' },
        { pregunta: "En el desarrollo de una API, el estudiante logra cumplir los requisitos mínimos, pero identifica oportunidades de optimización en rendimiento. ¿Cuál decisión refleja aprendizaje autónomo avanzado?", opciones: ["Ajustar el código únicamente si el docente lo solicita, porque los requisitos mínimos ya están cumplidos.", "Investigar técnicas de optimización, implementar mejoras y evaluar comparativamente los resultados obtenidos.", "Documentar las posibles mejoras sin realizar modificaciones al código entregado."], correcta: 1, bien: "Investiga por iniciativa propia, mejora el código y compara los resultados.", mal: "Busca la opción en la que nadie se lo pide y aun así lo hace y lo comprueba.", objetivo: 'o1' },
        { pregunta: "Un estudiante organiza su proceso formativo estableciendo metas semanales, evaluando resultados y modificando estrategias según su desempeño en cada entrega parcial. ¿Qué dimensión del aprendizaje autónomo se evidencia de manera integrada?", opciones: ["Dependencia guiada del docente para la validación continua del aprendizaje.", "Aplicación mecánica de rutinas de estudio previamente establecidas.", "Articulación de planificación estratégica, monitoreo del proceso y evaluación crítica de resultados."], correcta: 2, bien: "Planea metas, observa sus resultados y ajusta: las tres acciones forman el ciclo completo.", mal: "El caso menciona metas, evaluación y cambios. ¿Qué opción reúne las tres?", objetivo: 'o1' }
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
            'revelar-fundamentos2': b => revelarDesc('fundamentos2', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Ya gestionas tu propio aprendizaje!" } }
    });
})();
