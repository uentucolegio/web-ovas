/* =========================================================
   OVA Evaluación de la fiabilidad de las fuentes · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t3-v1',
        xpMax: 80,
        descubrimientos: ['criterios', 'contraste'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { criterios: new Set(), contraste: new Set() };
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
        { pregunta: "Contexto: comparación de dos fuentes Criterio Fuente A Fuente B Autor Ingeniero de software con afiliación universitaria Autor anónimo Fecha 2025 2026 Referencias Incluye citas verificables No presenta referencias Lenguaje Neutral y técnico “La mejor solución del mundo” Si un estudiante necesita sustentar un informe técnico, ¿cuál es la mejor decisión?", opciones: ["Elegir la Fuente B porque es más reciente.", "Elegir la Fuente A porque presenta mayor fiabilidad global.", "Usar ambas sin evaluarlas porque tratan el mismo tema.", "Preferir la Fuente B porque usa afirmaciones más contundentes."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: actualización de contenidos Un equipo debe decidir qué tutorial usar para implementar una librería de desarrollo web. Fuente Año Versión tratada Tipo de contenido Tutorial X 2019 Versión 2.0 Blog personal con ejemplos completos Documentación Y 2026 Versión 5.1 Documentación oficial resumida ¿Qué análisis es más adecuado para seleccionar la fuente principal de consulta?", opciones: ["Elegir el Tutorial X porque contiene más ejemplos, sin considerar la versión.", "Elegir la Documentación Y porque la actualidad es crítica en un entorno tecnológico cambiante.", "Descartar la Documentación Y por ser resumida y usar únicamente el blog.", "Usar solo la fuente más antigua porque ha sido consultada más veces."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: gráfico de evaluación de una fuente Autoridad Con base en el gráfico, ¿cuál es la conclusión más razonable?", opciones: ["La fuente puede usarse sin reservas porque autoridad y relevancia son altas.", "La fuente debe descartarse solo porque no alcanza 100% en objetividad.", "La baja evidencia obliga a verificar los datos antes de usar la fuente como sustento principal.", "La actualidad por sí sola garantiza la fiabilidad completa de la fuente."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: dos textos sobre una misma tecnología Texto 1: “Esta herramienta revolucionaria eliminará todos los problemas de seguridad. Si no la usas, tu proyecto fracasará.” Texto 2: “La herramienta mejora ciertos procesos de seguridad en contextos específicos, aunque su efectividad depende del tipo de implementación.” ¿Qué opción interpreta mejor el criterio de objetividad?", opciones: ["El Texto 1 es más objetivo porque usa afirmaciones firmes y directas.", "El Texto 2 es más objetivo porque presenta una afirmación matizada y contextualizada.", "Ambos son igual de objetivos porque hablan de la misma herramienta.", "Ninguno puede evaluarse porque la objetividad depende solo de la fecha."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: selección de una fuente para un problema específico Una estudiante investiga accesibilidad digital en plataformas educativas . Encuentra cuatro recursos: Fuente Características A Artículo revisado por pares sobre accesibilidad en educación virtual. B Blog reciente sobre tendencias generales en diseño web. C Video motivacional sobre innovación educativa, sin referencias. D Manual técnico sobre redes de computadores. Si la prioridad es la relevancia para la pregunta de investigación, ¿cuál fuente debería elegirse primero?", opciones: ["La fuente A, porque se ajusta directamente al problema investigado.", "La fuente B, porque es reciente aunque trate otro enfoque.", "La fuente C, porque el formato en video siempre es más claro.", "La fuente D, porque todo manual técnico es automáticamente relevante."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-contraste': b => revelarDesc('contraste', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Contrastas y validas fuentes con criterio!" } }
    });
})();
