/* =========================================================
   OVA Netiqueta, identidad digital y seguridad comunicativa ·
   Familia Taller de habilidades (Habilidades Comunicativas II,
   unidad 2). Migrado del formato anterior. El motor común
   (comun/motor.js) se encarga de la navegación, el progreso,
   las insignias, las misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u2-netiqueta-v1',
        xpMax: 120,
        descubrimientos: ['netiqueta', 'identidad', 'seguridad'],
        iconoDescubrimientos: 'search',
        colores: ['#bbf7d0', '#bae6fd', '#fef08a', '#fbcfe8', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { netiqueta: new Set(), identidad: new Set(), seguridad: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: '¿Qué es la netiqueta?',
            opciones: ['Un tipo de red social', 'Normas de comportamiento en internet', 'Una plataforma colaborativa', 'Una forma de programar'], correcta: 1,
            bien: 'La netiqueta reúne reglas y hábitos para interactuar con respeto y claridad en entornos digitales.',
            mal: 'La netiqueta reúne reglas y hábitos para interactuar con respeto y claridad en entornos digitales.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante gestionar tu identidad digital?',
            opciones: ['Para parecer más joven', 'Para controlar lo que otros ven sobre ti en línea', 'Para hacer amigos en redes sociales', 'Para publicar sin restricciones'], correcta: 1,
            bien: 'Tu identidad digital influye en la percepción que docentes, compañeros o empleadores tienen de ti.',
            mal: 'Tu identidad digital influye en la percepción que docentes, compañeros o empleadores tienen de ti.', objetivo: 'o2' },
        { pregunta: '¿Cuál es una medida básica de seguridad en línea?',
            opciones: ['Usar contraseñas fáciles de recordar', 'No verificar los enlaces en los correos', 'Usar contraseñas fuertes y únicas', 'Compartir contraseñas con amigos cercanos'], correcta: 2,
            bien: 'Una contraseña robusta y diferente para cada servicio reduce el impacto de una filtración.',
            mal: 'Una contraseña robusta y diferente para cada servicio reduce el impacto de una filtración.', objetivo: 'o3' },
        { pregunta: 'En un foro técnico, ¿qué comportamiento es adecuado?',
            opciones: ['Ignorar las opiniones de los demás', 'Criticar sin explicar', 'Argumentar con respeto y claridad', 'Escribir todo en mayúsculas'], correcta: 2,
            bien: 'La discusión técnica requiere argumentos claros, tono respetuoso y disposición al diálogo.',
            mal: 'La discusión técnica requiere argumentos claros, tono respetuoso y disposición al diálogo.', objetivo: 'o4' },
        { pregunta: '¿Qué es el phishing?',
            opciones: ['Un tipo de virus que daña el equipo', 'Un intento de fraude para obtener tus datos personales', 'Un tipo de red social', 'Un proceso de autenticación digital'], correcta: 1,
            bien: 'El phishing busca engañar al usuario para que entregue credenciales, datos o acceso a sus cuentas.',
            mal: 'El phishing busca engañar al usuario para que entregue credenciales, datos o acceso a sus cuentas.', objetivo: 'o5' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya navegas y comunicas en internet con criterio profesional!' } }
    });
})();
