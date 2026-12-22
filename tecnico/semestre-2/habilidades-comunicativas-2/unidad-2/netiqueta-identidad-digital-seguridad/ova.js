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
    const vistos = { netiqueta: new Set(), identidad: new Set(), seguridad: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* EVALUACIÓN: las 5 preguntas del original y una más para el objetivo 5 */
    const QUIZ = [
        { pregunta: '¿Qué es la netiqueta?',
            opciones: ['Un tipo de red social', 'Normas de comportamiento en internet', 'Una plataforma colaborativa', 'Una forma de programar'], correcta: 1,
            bien: 'La netiqueta reúne reglas y hábitos para interactuar con respeto y claridad en entornos digitales.',
            mal: 'No es una red, una plataforma ni una forma de programar. Piensa en cómo nos comportamos al escribir en línea.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante gestionar tu identidad digital?',
            opciones: ['Para parecer más joven', 'Para controlar lo que otros ven sobre ti en línea', 'Para hacer amigos en redes sociales', 'Para publicar sin restricciones'], correcta: 1,
            bien: 'Tu identidad digital influye en la percepción que docentes, compañeros o empleadores tienen de ti.',
            mal: 'No se trata de parecer otra persona, sumar amigos o publicar sin límites. Piensa en lo que un empleador encuentra al buscarte.', objetivo: 'o2' },
        { pregunta: '¿Cuál es una medida básica de seguridad en línea?',
            opciones: ['Usar contraseñas fáciles de recordar', 'No verificar los enlaces en los correos', 'Usar contraseñas fuertes y únicas', 'Compartir contraseñas con amigos cercanos'], correcta: 2,
            bien: 'Una contraseña robusta y diferente para cada servicio reduce el impacto de una filtración.',
            mal: 'Eso le facilita el acceso a tus cuentas a otra persona. Busca el hábito que las hace más difíciles de abrir.', objetivo: 'o3' },
        { pregunta: 'En un foro técnico, ¿qué comportamiento es adecuado?',
            opciones: ['Ignorar las opiniones de los demás', 'Criticar sin explicar', 'Argumentar con respeto y claridad', 'Escribir todo en mayúsculas'], correcta: 2,
            bien: 'La discusión técnica requiere argumentos claros, tono respetuoso y disposición al diálogo.',
            mal: 'Ignorar, criticar sin explicar o escribir en mayúsculas cierra el diálogo. Busca la opción que da razones con buen trato.', objetivo: 'o4' },
        { pregunta: '¿Qué es el phishing?',
            opciones: ['Un tipo de virus que daña el equipo', 'Un intento de fraude para obtener tus datos personales', 'Un tipo de red social', 'Un proceso de autenticación digital'], correcta: 1,
            bien: 'El phishing busca engañar al usuario para que entregue credenciales, datos o acceso a sus cuentas.',
            mal: 'No es un virus, una red social ni una forma de iniciar sesión: es un engaño. Piensa en qué quiere obtener quien lo envía.', objetivo: 'o3' },
        { pregunta: 'Vas a enviar por correo un archivo del equipo con datos de un cliente. ¿Qué haces antes de enviarlo?',
            opciones: ['Lo envío rápido y corrijo después si hay un error', 'Confirmo el destinatario, el asunto y el archivo adjunto', 'Lo envío a todos mis contactos para que nadie se quede sin él', 'Lo publico en un foro abierto para que lo descarguen'], correcta: 1,
            bien: 'Confirmar destinatario, asunto y adjunto evita que la información llegue a quien no debe.',
            mal: 'Un archivo enviado a la persona equivocada ya no se puede recoger. Piensa en qué revisas antes de enviar.', objetivo: 'o5' }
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
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya navegas y comunicas en internet con criterio profesional!' } }
    });
})();
