/* =========================================================
   OVA «Habilidades de escucha activa» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u3t1-escucha-v1',
        xpMax: 140,
        descubrimientos: ['formas', 'dimensiones', 'elementos', 'barreras', 'tecnicas', 'empatica'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, retro, registrar, MOVIL } = ova;
    const CLICS = [];           // cada pieza revisa si el clic es suyo

    /* ---------- Teclado ----------
       Reveal usa el espacio y las flechas para pasar de lámina. Dentro de un
       botón o de una lista deben servir para el botón o la lista. */
    $('.slides').addEventListener('keydown', e => {
        if (e.target.closest('select') || (e.key === ' ' && e.target.closest('button'))) e.stopPropagation();
    });

    /* ---------- Pregunta de comprobación ----------
       Al terminar de explorar aparece una pregunta en la misma lámina; el
       descubrimiento se gana al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`); if (!c || !c.hidden) return;
        c.hidden = false;
        if (!MOVIL) c.closest('section').classList.add('con-pregunta');   // deja sitio a la pregunta
        gsap.fromTo(c, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
        if (MOVIL) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    CLICS.push(b => {
        if (b.dataset.resp === undefined) return false;
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === 'si';
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        c.classList.toggle('resuelto', ok);
        retro('p-' + id, ok, b.dataset.por);
        if (ok) descubrir(id, b);
        return true;
    });

    /* ---------- Botones que muestran su ficha ---------- */
    CLICS.push(b => {
        if (b.dataset.ver === undefined) return false;
        const grupo = b.closest('[data-explora]');
        $$('[data-ver]', grupo).forEach(x => { x.classList.toggle('activa', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        b.classList.add('vista');
        const panel = $(`[data-panel="${b.dataset.ver}"]`, grupo);
        $$('[data-panel]', grupo).forEach(p => p.classList.toggle('visible', p === panel));
        gsap.fromTo(panel, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
        if (MOVIL) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        if (!$('[data-ver]:not(.vista)', grupo)) preguntar(grupo.dataset.explora);
        return true;
    });

    /* ---------- Pista al fallar en las misiones por casos (el motor ya corrigió) ---------- */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] .m3-caso button.mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista;
        if (pista) retro(b.closest('[data-mision-casos]').dataset.misionCasos, false, pista);
    });

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: 'Los tres pasos o dimensiones de la escucha activa para comprender bien un mensaje son:',
            opciones: ['Distraer, interrumpir y juzgar.', 'Percibir, procesar y responder.', 'Contactar, hablar y solucionar.', 'Escucha pasiva, selectiva y activa.'], correcta: 1,
            bien: 'Percibir, procesar y responder son las tres dimensiones de la escucha activa.',
            mal: 'Las dimensiones son pasos del proceso, no tipos de escucha ni barreras.', objetivo: 'o2'
        },
        {
            pregunta: 'Uno de los elementos de la escucha activa pide suspender el juicio sobre lo que dice o hace el otro, para crear un espacio seguro. ¿Cuál es?',
            opciones: ['Clarificar lo que se escuchó.', 'Retroalimentación.', 'Empatía.', 'No juzgar.'], correcta: 3,
            bien: '«No juzgar» crea un espacio seguro para expresarse con libertad.',
            mal: 'La descripción habla de suspender el juicio: busca el elemento que lo dice.', objetivo: 'o2'
        },
        {
            pregunta: 'Si una persona está enojada, ansiosa o triste mientras intenta escuchar, puede no entender bien el mensaje. Esa barrera es causada por:',
            opciones: ['Prejuicios.', 'Distracciones.', 'Emociones.', 'Querer hablar siempre.'], correcta: 2,
            bien: 'Las emociones intensas desvían la atención y dificultan la escucha.',
            mal: 'Enojo, ansiedad y tristeza son emociones.', objetivo: 'o3'
        },
        {
            pregunta: 'Cuando usas la paráfrasis, ¿qué objetivo principal buscas?',
            opciones: ['Dar una solución inmediata al problema de la otra persona.', 'Demostrar que has escuchado y comprendido el mensaje.', 'Evaluar si la preocupación del compañero tiene lógica o evidencia.', 'Cambiar el tema de la conversación para evitar un conflicto.'], correcta: 1,
            bien: 'La paráfrasis demuestra que escuchaste y comprendiste.',
            mal: 'Repetir con tus palabras sirve para confirmar que entendiste, no para resolver ni evaluar.', objetivo: 'o2'
        },
        {
            pregunta: 'Revisas una propuesta con distancia para analizar y una duda razonable. Esa actitud es propia de la escucha crítica, porque su propósito es:',
            opciones: ['Comprender la experiencia emocional del orador.', 'Acompañar al otro sin juzgar para fortalecer la relación.', 'Buscar apoyo emocional ante un problema personal.', 'Evaluar la calidad de la información y la solidez de los argumentos.'], correcta: 3,
            bien: 'La escucha crítica evalúa la información y los argumentos.',
            mal: 'Las otras opciones describen la escucha empática.', objetivo: 'o2'
        },
        {
            pregunta: '¿Qué cambia en una relación cuando hay escucha activa?',
            opciones: ['Una de las personas gana siempre la discusión.', 'Se fortalece la relación y se previenen conflictos.', 'Ya no hace falta hacer preguntas.', 'Se habla más rápido.'], correcta: 1,
            bien: 'Escuchar bien construye comprensión mutua, fortalece la relación y previene conflictos.',
            mal: 'Escuchar no es ganar ni hablar rápido: es comprender al otro.', objetivo: 'o1'
        },
        {
            pregunta: 'Tu amiga empieza a contarte una idea y tú decides que es mala antes de que termine. ¿Qué barrera aparece?',
            opciones: ['Mucha información.', 'Prejuicios.', 'Distracciones.', 'Valorar el silencio.'], correcta: 1,
            bien: 'Juzgar antes de escuchar todo el mensaje es un prejuicio.',
            mal: 'Fíjate en que juzgas antes de que termine.', objetivo: 'o3'
        }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                registrar(gsap.from($$('.mesa > *', slide), { y: -90, rotation: () => (Math.random() - .5) * 40, opacity: 0, duration: .7, stagger: .14, ease: 'back.out(1.4)', delay: .2, clearProps: 'transform,opacity' }));
            }
        },
        alClic: b => CLICS.some(f => f(b)),
        quiz: {
            preguntas: PREGUNTAS,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Escuchas para comprender.', medio: 'Vas bien: repasa los elementos y las barreras en los que fallaste.', bajo: 'Vuelve al contenido, prueba las tres formas de escuchar e inténtalo otra vez.' }
        }
    });
})();
