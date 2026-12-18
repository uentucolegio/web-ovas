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
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { correo: new Set(), plataformas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* Botón que revela una nota y cuenta como descubrimiento */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        descubrir(id, b);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: 'Un correo profesional debe incluir:',
            opciones: ['Emojis y lenguaje informal', 'Un asunto claro y específico', 'Abreviaturas para ahorrar tiempo', 'Un mensaje sin saludo'], correcta: 1,
            bien: 'El asunto claro permite identificar el propósito del mensaje desde el inicio.',
            mal: 'El asunto claro permite identificar el propósito del mensaje desde el inicio.', objetivo: 'o1' },
        { pregunta: 'En un foro técnico se debe:',
            opciones: ['Responder sin leer aportes previos', 'Escribir en mayúsculas para destacar', 'Argumentar con respeto', 'Criticar sin explicar'], correcta: 2,
            bien: 'Los foros funcionan mejor cuando el debate se sostiene con argumentos y trato respetuoso.',
            mal: 'Los foros funcionan mejor cuando el debate se sostiene con argumentos y trato respetuoso.', objetivo: 'o2' },
        { pregunta: 'Las plataformas colaborativas sirven principalmente para:',
            opciones: ['Evitar la comunicación del equipo', 'Organizar trabajo en equipo', 'Reemplazar el código del proyecto', 'Enviar mensajes informales sin seguimiento'], correcta: 1,
            bien: 'Su función principal es coordinar tareas, compartir archivos y hacer seguimiento al trabajo.',
            mal: 'Su función principal es coordinar tareas, compartir archivos y hacer seguimiento al trabajo.', objetivo: 'o3' },
        { pregunta: '¿Qué conviene evitar en un correo profesional?',
            opciones: ['Ortografía revisada', 'Asunto pertinente', 'Emojis y abreviaturas informales', 'Cierre cordial'], correcta: 2,
            bien: 'Ese tipo de recursos debilita el tono formal y puede afectar tu imagen profesional.',
            mal: 'Ese tipo de recursos debilita el tono formal y puede afectar tu imagen profesional.', objetivo: 'o1' },
        { pregunta: '¿Cuál medio es más adecuado para registrar tareas, comentarios y entregables de un equipo de desarrollo?',
            opciones: ['Una plataforma colaborativa', 'Un foro de debate abierto', 'Un mensaje casual por chat personal', 'Un correo sin copia al equipo'], correcta: 0,
            bien: 'Las plataformas colaborativas centralizan la información del proyecto y permiten seguimiento conjunto.',
            mal: 'Las plataformas colaborativas centralizan la información del proyecto y permiten seguimiento conjunto.', objetivo: 'o4' }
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
            'revelar-foro': b => revelarDesc('foro', b)
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya te comunicas en entornos digitales como un profesional!' } }
    });
})();
