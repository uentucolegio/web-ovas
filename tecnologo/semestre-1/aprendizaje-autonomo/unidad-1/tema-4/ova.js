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

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece una pregunta corta */
    const vistos = { tipos: new Set(), criterios: new Set() };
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
        { pregunta: "Un estudiante debe implementar autenticación con JWT en la aplicación web de una cooperativa de Montería. Encuentra blogs personales, un video tutorial desactualizado y la documentación oficial del framework que está utilizando. Si su objetivo es garantizar precisión técnica y actualización, ¿qué criterio debe priorizar en la selección del recurso?", opciones: ["Popularidad del recurso en redes sociales.", "Credibilidad y actualización de la fuente consultada.", "Extensión y nivel de detalle del contenido disponible."], correcta: 1, bien: "Si importan la precisión y la vigencia, manda la credibilidad y la actualización de la fuente.", mal: "El objetivo es precisión técnica y actualización. ¿Qué criterio habla de eso?", objetivo: 'o1' },
        { pregunta: "Una estudiante reúne múltiples enlaces sobre arquitectura de microservicios, pero no los clasifica ni define en qué momento los utilizará dentro de su proceso de estudio. Desde la gestión estratégica de recursos, ¿cuál es la principal limitación de su acción?", opciones: ["No incorporó suficientes recursos colaborativos en su búsqueda inicial.", "No integró los recursos en una planificación estructurada de uso.", "No utilizó suficientes fuentes audiovisuales complementarias."], correcta: 1, bien: "Reunió enlaces, pero no decidió cuándo ni para qué usarlos: falta un plan de uso.", mal: "El caso dice que no los clasifica ni define cuándo usarlos. No faltan fuentes.", objetivo: 'o1' },
        { pregunta: "Un estudiante selecciona un curso avanzado sobre Kubernetes sin haber consolidado fundamentos de contenedores y Docker. ¿Qué criterio de evaluación de recursos no fue considerado adecuadamente?", opciones: ["Nivel de profundidad y adecuación al conocimiento previo.", "Diversidad de formatos de aprendizaje disponibles.", "Cantidad de ejemplos prácticos y de ejercicios incluidos en el curso."], correcta: 0, bien: "Sin bases de contenedores, un curso avanzado no se aprovecha: falló el criterio de nivel.", mal: "Fíjate en lo que todavía no sabe. ¿Qué criterio lo tendría en cuenta?", objetivo: 'o1' },
        { pregunta: "Una estudiante utiliza la documentación oficial de un lenguaje de programación como recurso base, complementándola con foros técnicos para resolver dudas específicas. Esta estrategia evidencia:", opciones: ["Sustitución de la teoría por aprendizaje colaborativo.", "Integración estratégica de recursos textuales y colaborativos.", "Dependencia exclusiva de comunidades virtuales."], correcta: 1, bien: "Usa la documentación como base y el foro para dudas puntuales: combina dos tipos de recursos.", mal: "No reemplaza la teoría ni depende solo del foro: usa los dos.", objetivo: 'o1' },
        { pregunta: "Un estudiante descarga numerosos repositorios de código desde GitHub, pero no analiza su estructura ni la calidad de las soluciones implementadas. Desde la gestión crítica de recursos, ¿qué proceso falta en su práctica?", opciones: ["Evaluación de pertinencia y análisis técnico del recurso.", "Incremento del número de proyectos descargados.", "Priorización de recursos audiovisuales alternativos."], correcta: 0, bien: "Descargar no es seleccionar: falta analizar si el código es pertinente y de calidad.", mal: "El caso dice que no analiza lo que descarga. ¿Más repositorios lo resolverían?", objetivo: 'o1' },
        { pregunta: "Durante el desarrollo de una aplicación, una estudiante cambia constantemente de tutorial porque percibe que cada uno ofrece enfoques distintos. ¿Cuál sería la estrategia más adecuada para optimizar la gestión de recursos en esta situación?", opciones: ["Consolidar un recurso base confiable y usar otros solo como apoyo puntual.", "Continuar con varios tutoriales a la vez para comparar todos los enfoques posibles.", "Sustituir los tutoriales por recursos exclusivamente teóricos."], correcta: 0, bien: "Un recurso base da continuidad, y los demás resuelven dudas puntuales.", mal: "El problema es cambiar sin parar. ¿Qué opción le da continuidad?", objetivo: 'o1' },
        { pregunta: "Un estudiante organiza sus recursos en carpetas digitales diferenciando teoría, práctica y colaboración, y utiliza un gestor de referencias para registrar artículos técnicos. Esta práctica fortalece principalmente:", opciones: ["La acumulación indiscriminada de información.", "La organización sistemática y recuperación eficiente de recursos.", "La reducción del análisis crítico de fuentes."], correcta: 1, bien: "Con carpetas por función y un gestor de referencias encuentra lo que necesita cuando lo necesita.", mal: "Clasificar no es acumular. ¿Para qué sirve tener cada recurso en su lugar?", objetivo: 'o1' },
        { pregunta: "Al finalizar un proyecto académico, una estudiante analiza cuáles recursos fueron realmente útiles y cuáles resultaron poco pertinentes. Este proceso corresponde a:", opciones: ["Evaluación del impacto de los recursos en el logro de la meta.", "Búsqueda adicional de nuevas fuentes de información para el siguiente proyecto.", "Sustitución inmediata de los recursos previamente utilizados."], correcta: 0, bien: "Revisa qué recursos ayudaron a cumplir la meta para elegir mejor la próxima vez.", mal: "No busca ni reemplaza todavía: mira hacia atrás y valora.", objetivo: 'o1' },
        { pregunta: "Un estudiante consulta una respuesta altamente votada en un foro técnico, pero no verifica si corresponde a la versión actual del framework que está utilizando. ¿Qué riesgo se deriva de esta acción?", opciones: ["Optimización innecesaria del tiempo de desarrollo.", "Uso de información potencialmente desactualizada o incompatible.", "Reducción de la interacción con comunidades técnicas."], correcta: 1, bien: "Muchos votos no garantizan que la respuesta sirva para su versión.", mal: "El caso dice que no verificó la versión. ¿Qué puede pasar?", objetivo: 'o1' },
        { pregunta: "Una estudiante combina un artículo académico sobre patrones de diseño, un repositorio de ejemplo y un simulador interactivo para implementar una solución. Esta gestión de recursos es adecuada porque:", opciones: ["Diversifica los formatos y así evita tener que planificar el estudio.", "Integra recursos complementarios alineados con una meta concreta.", "Sustituye la práctica autónoma por dependencia tecnológica."], correcta: 1, bien: "El artículo explica, el repositorio muestra y el simulador permite practicar, todo para la misma solución.", mal: "No se trata de variar por variar: los tres apuntan a la misma meta.", objetivo: 'o1' }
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
            'revelar-criterios': b => revelarDesc('criterios', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Gestionas recursos como un profesional!" } }
    });
})();
