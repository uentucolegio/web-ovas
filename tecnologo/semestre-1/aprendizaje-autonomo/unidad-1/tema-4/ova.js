/* =========================================================
   OVA Gestión de recursos para el aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u1-t4-v1',
        xpMax: 80,
        descubrimientos: ['tipos', 'criterios'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { tipos: new Set(), criterios: new Set() };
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
        { pregunta: "Un estudiante debe implementar autenticación con JWT en una aplicación web. Encuentra blogs personales, un video tutorial desactualizado y la documentación oficial del framework que está utilizando. Si su objetivo es garantizar precisión técnica y actualización, ¿qué criterio debe priorizar en la selección del recurso?", opciones: ["Popularidad del recurso en redes sociales.", "Credibilidad y actualización de la fuente consultada.", "Extensión detallada del contenido disponible."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Una estudiante reúne múltiples enlaces sobre arquitectura de microservicios, pero no los clasifica ni define en qué momento los utilizará dentro de su proceso de estudio. Desde la gestión estratégica de recursos, ¿cuál es la principal limitación de su acción?", opciones: ["No incorporó recursos colaborativos en su búsqueda inicial.", "No integró los recursos en una planificación estructurada de uso.", "No utilizó suficientes fuentes audiovisuales complementarias."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante selecciona un curso avanzado sobre Kubernetes sin haber consolidado fundamentos de contenedores y Docker. ¿Qué criterio de evaluación de recursos no fue considerado adecuadamente?", opciones: ["Nivel de profundidad y adecuación al conocimiento previo.", "Diversidad de formatos de aprendizaje disponibles.", "Cantidad de ejemplos prácticos incluidos en el curso."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Una estudiante utiliza la documentación oficial de un lenguaje de programación como recurso base, complementándola con foros técnicos para resolver dudas específicas. Esta estrategia evidencia:", opciones: ["Sustitución de la teoría por aprendizaje colaborativo.", "Integración estratégica de recursos textuales y colaborativos.", "Dependencia exclusiva de comunidades virtuales."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante descarga numerosos repositorios de código desde GitHub, pero no analiza su estructura ni la calidad de las soluciones implementadas. Desde la gestión crítica de recursos, ¿qué proceso falta en su práctica?", opciones: ["Evaluación de pertinencia y análisis técnico del recurso.", "Incremento del número de proyectos descargados.", "Priorización de recursos audiovisuales alternativos."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Durante el desarrollo de una aplicación, una estudiante cambia constantemente de tutorial porque percibe que cada uno ofrece enfoques distintos. ¿Cuál sería la estrategia más adecuada para optimizar la gestión de recursos en esta situación?", opciones: ["Consolidar un recurso base confiable y usar otros solo como apoyo puntual.", "Continuar explorando múltiples tutoriales simultáneamente.", "Sustituir los tutoriales por recursos exclusivamente teóricos."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante organiza sus recursos en carpetas digitales diferenciando teoría, práctica y colaboración, y utiliza un gestor de referencias para registrar artículos técnicos. Esta práctica fortalece principalmente:", opciones: ["La acumulación indiscriminada de información.", "La organización sistemática y recuperación eficiente de recursos.", "La reducción del análisis crítico de fuentes."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al finalizar un proyecto académico, una estudiante analiza cuáles recursos fueron realmente útiles y cuáles resultaron poco pertinentes. Este proceso corresponde a:", opciones: ["Evaluación del impacto de los recursos en el logro de la meta.", "Búsqueda adicional de nuevas fuentes de información.", "Sustitución inmediata de los recursos previamente utilizados."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante consulta una respuesta altamente votada en un foro técnico, pero no verifica si corresponde a la versión actual del framework que está utilizando. ¿Qué riesgo se deriva de esta acción?", opciones: ["Optimización innecesaria del tiempo de desarrollo.", "Uso de información potencialmente desactualizada o incompatible.", "Reducción de la interacción con comunidades técnicas."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Una estudiante combina un artículo académico sobre patrones de diseño, un repositorio de ejemplo y un simulador interactivo para implementar una solución. Esta gestión de recursos es adecuada porque:", opciones: ["Diversifica formatos sin necesidad de planificación previa.", "Integra recursos complementarios alineados con una meta concreta.", "Sustituye la práctica autónoma por dependencia tecnológica."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-criterios': b => revelarDesc('criterios', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Gestionas recursos como un profesional!" } }
    });
})();
