/* =========================================================
   OVA Planificación del aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u1-t3-v1',
        xpMax: 80,
        descubrimientos: ['elementos', 'meta'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece una pregunta corta */
    const vistos = { elementos: new Set(), meta: new Set() };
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
        { pregunta: "Un estudiante decide “aprender desarrollo backend” sin definir tiempos, tecnologías específicas ni productos esperados. Después de varias semanas, ha revisado múltiples recursos sin consolidar avances concretos. Desde la perspectiva de la planificación del aprendizaje, ¿cuál fue la principal debilidad en su proceso?", opciones: ["No utilizó suficientes recursos audiovisuales especializados.", "No formuló una meta específica y medible que orientara su estudio.", "No dedicó suficiente tiempo a la práctica colaborativa."], correcta: 1, bien: "Sin una meta específica y medible no pudo escoger recursos ni saber si avanzaba.", mal: "El caso dice que no definió tiempos, tecnologías ni productos. ¿Qué faltó desde el comienzo?", objetivo: 'o1' },
        { pregunta: "Una estudiante define como meta: “Dominar los fundamentos de React desarrollando tres componentes funcionales y una aplicación básica en cuatro semanas”. Desde el enfoque de metas SMART, esta formulación es adecuada porque:", opciones: ["Integra una meta general con actividades opcionales que se eligen en el camino.", "Define resultados observables, plazo determinado y producto verificable.", "Prioriza la exploración libre de recursos sin restricción temporal."], correcta: 1, bien: "Tres componentes y una aplicación en cuatro semanas: hay resultado, producto y plazo.", mal: "Una meta SMART es específica, medible, alcanzable, relevante y con plazo. ¿Qué opción lo describe?", objetivo: 'o1' },
        { pregunta: "Un estudiante divide el objetivo “Desarrollar una API REST para los pedidos de una quesera de Planeta Rica” en tareas como: diseñar rutas, configurar el servidor, implementar controladores y probar endpoints. Esta acción corresponde a la estrategia de:", opciones: ["Monitoreo metacognitivo del desempeño.", "Evaluación sumativa del aprendizaje práctico.", "Descomposición estructurada de tareas complejas."], correcta: 2, bien: "Divide un objetivo grande en tareas pequeñas que se pueden programar y revisar.", mal: "No está revisando ni calificando: está partiendo el objetivo en tareas.", objetivo: 'o1' },
        { pregunta: "Durante la ejecución de su plan de estudio, una estudiante revisa cada semana si los recursos utilizados realmente contribuyen a comprender la arquitectura del sistema que está desarrollando. Esta práctica corresponde a:", opciones: ["Autorregulación mediante revisión periódica del plan.", "Evaluación externa del desempeño técnico.", "Delegación colaborativa del aprendizaje."], correcta: 0, bien: "Revisa cada semana si los recursos sirven y puede cambiarlos a tiempo.", mal: "Es la propia estudiante quien revisa, no alguien externo.", objetivo: 'o1' },
        { pregunta: "Un estudiante establece bloques de trabajo de 40 minutos para estudiar estructuras de datos, seguidos de pausas cortas, con el fin de mantener concentración y avanzar progresivamente. Esta acción fortalece principalmente:", opciones: ["La gestión estratégica del tiempo dentro del plan de aprendizaje.", "La ampliación indiscriminada de recursos académicos.", "La sustitución del aprendizaje autónomo por automatización."], correcta: 0, bien: "Reparte el estudio en bloques con pausas: administra su tiempo y su concentración.", mal: "Bloques de 40 minutos y pausas: ¿qué recurso está organizando?", objetivo: 'o1' },
        { pregunta: "Una estudiante planifica aprender microservicios iniciando con conceptos teóricos, luego desarrolla un proyecto pequeño y finalmente integra una base de datos externa. Esta secuencia evidencia:", opciones: ["Uso de recursos en el orden en que van apareciendo disponibles.", "Integración coherente entre teoría, aplicación y profundización.", "Priorización exclusiva de la práctica sobre la fundamentación conceptual."], correcta: 1, bien: "Va de la teoría a un proyecto pequeño y luego agrega dificultad: cada paso prepara el siguiente.", mal: "Mira el orden: conceptos, proyecto pequeño, base de datos. ¿Es al azar?", objetivo: 'o1' },
        { pregunta: "Un estudiante incluye en su planificación sesiones de revisión de código propio y comparación con repositorios de referencia. Esta estrategia favorece principalmente:", opciones: ["La repetición mecánica de soluciones ya existentes.", "La reflexión crítica y mejora progresiva del desempeño.", "La sustitución del aprendizaje individual por dependencia externa."], correcta: 1, bien: "Al comparar su código con otros encuentra qué mejorar en su propio trabajo.", mal: "No copia las soluciones: las usa para revisar lo suyo.", objetivo: 'o1' },
        { pregunta: "Un estudiante define un plan detallado, pero al encontrar dificultades técnicas decide abandonarlo completamente y empezar un tema nuevo. Desde la planificación estratégica del aprendizaje, esta decisión refleja:", opciones: ["Flexibilidad adaptativa basada en evaluación crítica.", "Implementación adecuada de metas escalonadas.", "Ausencia de monitoreo y ajuste progresivo del plan."], correcta: 2, bien: "Abandonó sin revisar qué falló ni ajustar el plan: no hubo seguimiento.", mal: "Ser flexible es ajustar el plan. Aquí lo dejó por completo.", objetivo: 'o1' },
        { pregunta: "Al planificar el aprendizaje de un nuevo framework, una estudiante establece como criterio de éxito “implementar correctamente autenticación y manejo de errores en una aplicación funcional”. Este criterio cumple la función de:", opciones: ["Servir como indicador verificable del logro del aprendizaje.", "Sustituir la necesidad de evaluación posterior.", "Eliminar la necesidad de revisar el proceso formativo."], correcta: 0, bien: "Se puede comprobar: la autenticación y el manejo de errores funcionan o no.", mal: "Un criterio de éxito no reemplaza la evaluación: dice qué hay que comprobar.", objetivo: 'o1' },
        { pregunta: "Un estudiante organiza su aprendizaje en “sprints personales” de dos semanas, donde define metas, productos parciales y momentos de revisión. Esta estrategia es efectiva porque:", opciones: ["Prioriza la velocidad de entrega sobre la comprensión de los conceptos en cada ciclo.", "Reduce la necesidad de planificación formal estructurada.", "Replica dinámicas de trabajo profesional integrándolas al aprendizaje autónomo."], correcta: 2, bien: "Trabaja por ciclos con metas, productos y revisión, como muchos equipos de software.", mal: "Los sprints también se planean. ¿Qué tienen en común con el trabajo de un equipo?", objetivo: 'o1' }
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
            'revelar-meta': b => revelarDesc('meta', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Planificas como un profesional!" } }
    });
})();
