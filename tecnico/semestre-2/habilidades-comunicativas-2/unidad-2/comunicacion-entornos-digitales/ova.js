/* =========================================================
   OVA Comunicación en entornos digitales · Familia Taller de
   habilidades (Habilidades Comunicativas II, unidad 2).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u2-entornos-digitales-v1',
        xpMax: 120,
        descubrimientos: ['correo', 'foro', 'plataformas'],
        iconoDescubrimientos: 'search',
        colores: ['#bae6fd', '#bbf7d0', '#fef08a', '#fbcfe8', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, retro, registrar, MOVIL } = ova;

    /* Pregunta de comprobación: aparece al terminar de explorar y el
       descubrimiento se gana al responderla bien */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        const pista = $('.pista', c.closest('section'));
        if (pista) pista.hidden = true;
        c.hidden = false;
        gsap.fromTo(c, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
        if (MOVIL) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba;
        if (c.classList.contains('resuelto')) return;
        const ok = b.dataset.resp === 'si';
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        c.classList.toggle('resuelto', ok);
        retro('p-' + id, ok, b.dataset.por);
        if (ok) descubrir(id, b);
    }

    /* Pista al fallar en las misiones por casos (el motor ya corrigió) */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] .m3-caso button.mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista;
        if (pista) retro(b.closest('[data-mision-casos]').dataset.misionCasos, false, pista);
    });

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece su pregunta */
    const vistos = { correo: new Set(), plataformas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* Botón que revela una nota y, después, su pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        preguntar(id);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: 'Un correo profesional debe incluir:',
            opciones: ['Emojis y lenguaje informal', 'Un asunto claro y específico', 'Abreviaturas para ahorrar tiempo', 'Un mensaje sin saludo'], correcta: 1,
            bien: 'El asunto claro permite identificar el propósito del mensaje desde el inicio.',
            mal: 'Los emojis, las abreviaturas y la falta de saludo le restan formalidad. Busca lo que anuncia el propósito del mensaje.', objetivo: 'o1' },
        { pregunta: 'En un foro técnico se debe:',
            opciones: ['Responder sin leer aportes previos', 'Escribir en mayúsculas para destacar', 'Argumentar con respeto', 'Criticar sin explicar'], correcta: 2,
            bien: 'Los foros funcionan mejor cuando el debate se sostiene con argumentos y trato respetuoso.',
            mal: 'Eso repite aportes, suena a grito o no ayuda a resolver el tema. Busca la opción que da razones y cuida el trato.', objetivo: 'o2' },
        { pregunta: 'Las plataformas colaborativas sirven principalmente para:',
            opciones: ['Evitar la comunicación del equipo', 'Organizar trabajo en equipo', 'Reemplazar el código del proyecto', 'Enviar mensajes informales sin seguimiento'], correcta: 1,
            bien: 'Su función principal es coordinar tareas, compartir archivos y hacer seguimiento al trabajo.',
            mal: 'Estas plataformas no evitan la comunicación ni reemplazan el código. Piensa para qué usa un equipo un tablero de tareas.', objetivo: 'o3' },
        { pregunta: '¿Qué conviene evitar en un correo profesional?',
            opciones: ['Ortografía revisada', 'Asunto pertinente', 'Emojis y abreviaturas informales', 'Cierre cordial'], correcta: 2,
            bien: 'Ese tipo de recursos debilita el tono formal y puede afectar tu imagen profesional.',
            mal: 'Eso sí conviene en un correo profesional. Busca lo que le quita formalidad.', objetivo: 'o1' },
        { pregunta: '¿Cuál medio es más adecuado para registrar tareas, comentarios y entregables de un equipo de desarrollo?',
            opciones: ['Una plataforma colaborativa', 'Un foro de debate abierto', 'Un mensaje casual por chat personal', 'Un correo sin copia al equipo'], correcta: 0,
            bien: 'Las plataformas colaborativas centralizan la información del proyecto y permiten seguimiento conjunto.',
            mal: 'Ahí las tareas se pierden entre mensajes o no las ve todo el equipo. Busca el medio que reúne todo y muestra el avance.', objetivo: 'o4' }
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
            'revelar-foro': b => revelarDesc('foro', b)
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya te comunicas en entornos digitales como un profesional!' } }
    });
})();
