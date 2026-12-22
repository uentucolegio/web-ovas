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

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        categorias: { pregunta: "Quieres guardar los comandos que aprendes y encontrarlos rápido después. ¿Qué categoría necesitas?", opciones: [
            { t: "Comunidad y colaboración", r: "Ahí resuelves dudas con otras personas; tus comandos quedarían dispersos." },
            { t: "Organización y notas", ok: true, r: "Un gestor de notas te deja capturar, clasificar y recuperar lo aprendido." },
            { t: "Práctica y ejercicios", r: "Ahí entrenas con retos, pero no organizas lo que ya aprendiste." }
        ] },
        combinar: { pregunta: "Ves tutoriales y resuelves ejercicios, pero al mes no recuerdas cómo lo hiciste. ¿Qué te falta?", opciones: [
            { t: "Registrar", ok: true, r: "Consultas y practicas, pero sin un registro lo aprendido se pierde." },
            { t: "Consultar", r: "Ya consultas: ves tutoriales." },
            { t: "Practicar", r: "Ya practicas: resuelves ejercicios." }
        ] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (!caja || caja.firstElementChild) return;
        caja.innerHTML = `<div class="m3-caso"><p><b>Responde para ganar el descubrimiento:</b> ${c.pregunta}</p><div>${c.opciones.map((o, n) => `<button type="button" data-resp="${n}">${o.t}</button>`).join('')}</div><p class="retro"></p></div>`;
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]'), id = caja.dataset.comprueba, caso = $('.m3-caso', caja), r = $('.retro', caja);
        if (caso.classList.contains('resuelto')) return;
        const o = COMPRUEBA[id].opciones[+b.dataset.resp];
        $$('[data-resp]', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.textContent = (o.ok ? '¡Correcto! ' : 'Inténtalo otra vez. ') + o.r;
        if (o.ok) { caso.classList.add('resuelto'); descubrir(id, b); }
    }

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece su pregunta */
    const vistos = { categorias: new Set(), combinar: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* Botones que revelan una nota y su pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        preguntar(id);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Camila está aprendiendo desarrollo web y necesita una fuente confiable para consultar sintaxis, funciones, ejemplos y cambios recientes en HTML, CSS y JavaScript. La herramienta más adecuada para esta necesidad es:", opciones: ["Discord técnico", "MDN Web Docs", "LinkedIn", "GitHub Pages"], correcta: 1, bien: "MDN reúne la referencia de HTML, CSS y JavaScript, con ejemplos y cambios recientes.", mal: "Discord es comunidad, LinkedIn es red profesional y GitHub Pages publica sitios; para consultar sintaxis se necesita documentación.", objetivo: 'o1' },
        { pregunta: "Andrés quiere mejorar su lógica de programación resolviendo ejercicios algorítmicos con retroalimentación automática y comparación de soluciones. ¿Cuál herramienta responde mejor a ese propósito?", opciones: ["LeetCode", "Evernote", "Reddit", "edX"], correcta: 0, bien: "LeetCode propone retos algorítmicos y corrige tu solución de forma automática.", mal: "Evernote guarda notas, Reddit es comunidad y edX ofrece cursos; los retos con corrección automática están en LeetCode.", objetivo: 'o1' },
        { pregunta: "Una estudiante desea organizar sus notas, crear una base personal de recursos, conectar conceptos aprendidos y planear sus rutas de estudio. La categoría de herramienta digital más pertinente para esa necesidad es:", opciones: ["Comunidades colaborativas", "Sistemas de organización y gestión de conocimiento", "Medios para creación de portafolios", "Repositorios de código"], correcta: 1, bien: "Notas, conexiones y rutas de estudio son tareas de gestión del conocimiento.", mal: "Una comunidad resuelve dudas, un portafolio muestra resultados y un repositorio guarda código; aquí hay que organizar lo aprendido.", objetivo: 'o1' },
        { pregunta: "Un aprendiz ya terminó varios proyectos y ahora quiere publicarlos para mostrar evidencias de su proceso, fortalecer su perfil profesional y facilitar su empleabilidad. ¿Cuál opción es la más coherente con ese objetivo?", opciones: ["Usar GitHub Pages o GitLab Pages para publicar proyectos", "Consultar únicamente documentación oficial", "Resolver ejercicios en HackerRank", "Participar en Slack técnico sin crear evidencias"], correcta: 0, bien: "Con esos servicios sus proyectos quedan en línea y puede compartir el enlace.", mal: "Consultar, practicar o conversar no deja nada visible para un empleador; necesita publicar sus proyectos.", objetivo: 'o1' },
        { pregunta: "Juliana quiere construir un ecosistema personal de herramientas para su aprendizaje autónomo. Según el contenido, una estrategia recomendable es combinar recursos que cubran varias fases del proceso. ¿Cuál de las siguientes combinaciones refleja mejor esa estrategia?", opciones: ["Solo una red social para consultar tendencias", "Un único curso en línea sin práctica ni organización", "Herramientas para explorar contenidos, practicar, organizar notas y gestionar proyectos", "Únicamente plataformas de portafolio"], correcta: 2, bien: "Cada herramienta cubre una fase distinta: explorar, practicar, organizar y gestionar.", mal: "Las demás opciones cubren una sola fase; un ecosistema combina herramientas con funciones distintas.", objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.dataset.resp !== undefined) responder(b);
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
