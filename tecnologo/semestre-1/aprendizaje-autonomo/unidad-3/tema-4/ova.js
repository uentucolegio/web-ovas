/* =========================================================
   OVA Estrategias de aprendizaje continuo · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t4-v1',
        xpMax: 80,
        descubrimientos: ['estrategias', 'brecha'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { estrategias: new Set(), brecha: new Set() };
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
        { pregunta: "Contexto: seguimiento personal de aprendizaje Semana Horas de estudio Reflexión registrada Ajuste de metas 1 6 No No 2 7 Sí No 3 5 Sí Sí ¿Qué estrategia está aplicando con mayor claridad este estudiante?", opciones: ["Solo actualización profesional estructurada.", "Autoevaluación y metacognición, porque monitorea y ajusta su aprendizaje.", "Únicamente aprendizaje colaborativo, porque estudia varias semanas.", "Solo uso de recursos digitales, porque registra horas de estudio."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: elección de recursos para aprender una nueva tecnología Recurso Tipo Ventaja principal Curso en Coursera Plataforma estructurada Ruta secuencial y evaluación Documentación oficial Fuente primaria Información actualizada y precisa Stack Overflow Comunidad técnica Resolución de dudas puntuales Podcast especializado Medio de tendencia Contexto y casos prácticos Si una estudiante quiere construir un ecosistema equilibrado para aprender de forma continua, ¿qué decisión es más adecuada?", opciones: ["Usar solo la documentación oficial, porque las demás fuentes son complementarias.", "Combinar curso, documentación, comunidad y medio especializado para cubrir diferentes necesidades.", "Elegir únicamente podcasts, porque resumen más rápido la información.", "Elegir solo comunidades técnicas, porque reemplazan a los cursos y a la documentación."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: gráfico de dedicación a estrategias de aprendizaje Lectura de documentación ¿Qué conclusión crítica se puede inferir del gráfico?", opciones: ["El estudiante tiene un ecosistema equilibrado y no requiere ajustes.", "El estudiante se enfoca mucho en leer, pero necesita fortalecer práctica, colaboración y metacognición.", "El porcentaje alto en documentación demuestra que ya domina todas las competencias.", "La participación en comunidades no aporta al aprendizaje continuo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: dos planes de aprendizaje Plan A: “Voy a estudiar más programación cuando tenga tiempo.” Plan B: “Durante las próximas 6 semanas completaré 2 módulos de Python, resolveré 3 ejercicios semanales y revisaré mi avance cada domingo.” ¿Cuál interpretación es más adecuada desde el enfoque de aprendizaje continuo?", opciones: ["El Plan A es mejor porque deja mayor libertad y no genera presión.", "El Plan B es más efectivo porque incorpora metas claras, seguimiento y temporalidad.", "Ambos planes son equivalentes porque los dos manifiestan intención de aprender.", "El Plan A es superior porque evita medir resultados y así reduce errores."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Contexto: análisis de brechas Competencia requerida para una vacante Nivel actual del estudiante Uso de Git y trabajo colaborativo Básico Desarrollo con React Intermedio Lectura de documentación técnica en inglés Bajo ¿Qué acción refleja mejor una estrategia de aprendizaje continuo basada en análisis de brechas?", opciones: ["Mantener las mismas rutinas sin cambios, porque ya posee conocimientos previos.", "Priorizar un plan de estudio para Git y lectura técnica en inglés, porque son las brechas más críticas frente a la meta.", "Estudiar solo React, porque ya tiene un nivel intermedio y será más fácil avanzar.", "Esperar a postularse primero y luego decidir qué aprender."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-brecha': b => revelarDesc('brecha', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Aprendes para siempre!" } }
    });
})();
