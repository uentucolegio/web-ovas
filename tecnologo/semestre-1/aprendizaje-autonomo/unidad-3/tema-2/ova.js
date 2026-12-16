/* =========================================================
   OVA Herramientas digitales para la autoformación · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t2-v1',
        xpMax: 80,
        descubrimientos: ['categorias', 'combinar'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { categorias: new Set(), combinar: new Set() };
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
        { pregunta: "Camila está aprendiendo desarrollo web y necesita una fuente confiable para consultar sintaxis, funciones, ejemplos y cambios recientes en HTML, CSS y JavaScript. La herramienta más adecuada para esta necesidad es:", opciones: ["Discord técnico", "MDN Web Docs", "LinkedIn", "GitHub Pages"], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Andrés quiere mejorar su lógica de programación resolviendo ejercicios algorítmicos con retroalimentación automática y comparación de soluciones. ¿Cuál herramienta responde mejor a ese propósito?", opciones: ["LeetCode", "Evernote", "Reddit", "edX"], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Una estudiante desea organizar sus notas, crear una base personal de recursos, conectar conceptos aprendidos y planear sus rutas de estudio. La categoría de herramienta digital más pertinente para esa necesidad es:", opciones: ["Comunidades colaborativas", "Sistemas de organización y gestión de conocimiento", "Medios para creación de portafolios", "Repositorios de código"], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un aprendiz ya terminó varios proyectos y ahora quiere publicarlos para mostrar evidencias de su proceso, fortalecer su perfil profesional y facilitar su empleabilidad. ¿Cuál opción es la más coherente con ese objetivo?", opciones: ["Usar GitHub Pages o GitLab Pages para publicar proyectos", "Consultar únicamente documentación oficial", "Resolver ejercicios en HackerRank", "Participar en Slack técnico sin crear evidencias"], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Juliana quiere construir un ecosistema personal de herramientas para su aprendizaje autónomo. Según el contenido, una estrategia recomendable es combinar recursos que cubran varias fases del proceso. ¿Cuál de las siguientes combinaciones refleja mejor esa estrategia?", opciones: ["Solo una red social para consultar tendencias", "Un único curso en línea sin práctica ni organización", "Herramientas para explorar contenidos, practicar, organizar notas y gestionar proyectos", "Únicamente plataformas de portafolio"], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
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
            'revelar-combinar': b => revelarDesc('combinar', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Tu caja de herramientas digital está lista!" } }
    });
})();
