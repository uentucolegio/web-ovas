/* =========================================================
   OVA «Técnicas de oratoria y expresión oral» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u2t1-oratoria-v1',
        xpMax: 160,
        descubrimientos: ['barreras', 'voz', 'escucha', 'oratoria', 'miedo', 'respira', 'discurso', 'noVerbal'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, MOVIL } = ova;
    const ACCIONES = {};        // botones con data-accion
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

    /* ---------- Frases con espacios para completar ---------- */
    ACCIONES.comprobar = b => {
        const caja = b.closest('[data-completar]'), id = caja.dataset.completar, listas = $$('.hueco-sel', caja);
        const vacios = listas.filter(s => !s.value).length;
        listas.forEach(s => s.classList.remove('ok', 'mal'));
        if (vacios) return retro(id, false, `${vacios === 1 ? 'Falta 1 espacio' : `Faltan ${vacios} espacios`} por llenar.`);
        const mal = listas.filter(s => {
            // En un par, las dos palabras valen en cualquier orden, pero no repetidas
            const repetida = s.dataset.par && listas.some(x => x !== s && x.dataset.par === s.dataset.par && x.value === s.value);
            const ok = s.dataset.ok.split('|').includes(s.value) && !repetida;
            s.classList.add(ok ? 'ok' : 'mal');
            return !ok;
        });
        if (mal.length) return retro(id, false, mal[0].closest('.frase').dataset.pista || 'Revisa los espacios marcados en rojo.');
        if (!caja.dataset.mision) { retro(id, true, caja.dataset.fin); return descubrir(id, b); }
        const nueva = completarMision(caja.dataset.mision, caja.dataset.insignia, +caja.dataset.puntos, b);
        retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
    };

    /* ---------- Palancas que cambian una escena ---------- */
    CLICS.push(b => {
        if (b.dataset.palanca === undefined) return false;
        const caja = b.closest('[data-escena]'), esc = $('.escena', caja);
        const puesta = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(puesta));
        esc.classList.toggle('si' + b.dataset.palanca, puesta);
        pintarEscena(caja);
        const puestas = $$('.palanca[aria-pressed="true"]', caja).length, total = $$('.palanca', caja).length;
        esc.classList.toggle('todo', puestas === total);
        if (puestas === total) { retro(caja.dataset.escena, true, caja.dataset.fin); preguntar(caja.dataset.escena); }
        else { const r = $('.retro', caja); r.className = 'retro'; r.textContent = `${puestas} de ${total}.`; }
        return true;
    });
    function pintarEscena(caja) {
        const n = $$('.palanca[aria-pressed="true"]', caja).length, total = $$('.palanca', caja).length;
        const nivel = Math.round(15 + 85 * n / total);
        $('[data-medidor]', caja).style.width = nivel + '%';
        $('[data-medidor-texto]', caja).textContent = ['Muy baja', 'Baja', 'Media', 'Alta', 'Muy alta'][Math.round(4 * n / total)];
    }
    $$('[data-escena]').forEach(pintarEscena);

    /* ---------- Ejercicio de respiración ---------- */
    ACCIONES.respirar = b => {
        const aire = $('[data-aire]'), texto = $('[data-respira-texto]');
        const r = $('[data-retro="respira"]'); r.className = 'retro'; r.textContent = '';
        gsap.killTweensOf(aire);
        if (ACCIONES.vuelta) ACCIONES.vuelta.kill();
        const decir = t => () => { texto.textContent = t; };
        const tl = gsap.timeline({
            onComplete: () => { texto.textContent = '¡Bien!'; retro('respira', true, 'Así empieza una buena presentación: con calma y con aire.'); descubrir('respira', b); }
        });
        gsap.set(aire, { scale: .35 });
        for (let k = 1; k <= 2; k++) {
            tl.call(decir('Toma aire por la nariz')).to(aire, { scale: 1, duration: 4, ease: 'sine.inOut' })
                .call(decir('Suéltalo poco a poco por la boca')).to(aire, { scale: .35, duration: 6, ease: 'sine.inOut' });
        }
        ACCIONES.vuelta = registrar(tl);
    };

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: 'La comunicación efectiva ocurre cuando:',
            opciones: ['El emisor habla mucho y rápido.', 'El emisor transmite un mensaje y el receptor lo entiende claramente.', 'El receptor solo escucha sin preguntar.', 'Ambos utilizan palabras complicadas.'], correcta: 1,
            bien: 'La comunicación efectiva se logra cuando el receptor entiende claramente el mensaje.',
            mal: 'Recuerda que la comunicación efectiva implica que el receptor comprenda el mensaje.', objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de las siguientes NO es una barrera en la comunicación?',
            opciones: ['Ruido externo.', 'Lenguaje confuso.', 'Escucha activa.', 'Prejuicios personales.'], correcta: 2,
            bien: 'La escucha activa facilita la comprensión: no es una barrera.',
            mal: 'Busca lo que ayuda a entenderse, no lo que estorba.', objetivo: 'o1'
        },
        {
            pregunta: 'La entonación en la expresión oral se refiere a:',
            opciones: ['Los movimientos del cuerpo.', 'El volumen de la voz.', 'La forma en que usamos el tono de voz para expresar intención o emoción.', 'La rapidez con la que hablamos.'], correcta: 2,
            bien: 'Con la entonación expresas si preguntas, afirmas o te sorprendes.',
            mal: 'La entonación tiene que ver con el tono, no con la rapidez ni con el cuerpo.', objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál de las siguientes conductas refleja escucha activa?',
            opciones: ['Interrumpir para dar tu opinión rápidamente.', 'Mirar el celular mientras la otra persona habla.', 'Asentir con la cabeza y hacer preguntas para aclarar.', 'Cambiar de tema sin responder.'], correcta: 2,
            bien: 'Asentir y hacer preguntas demuestra escucha activa.',
            mal: 'Quien escucha activamente muestra atención y pregunta para aclarar.', objetivo: 'o1'
        },
        {
            pregunta: 'La oratoria se define como:',
            opciones: ['El arte de leer en silencio.', 'El arte de hablar en público con claridad, persuasión y confianza.', 'La capacidad de escribir discursos para políticos.'], correcta: 1,
            bien: 'La oratoria es hablar en público con claridad, persuasión y confianza.',
            mal: 'La oratoria se hace con la voz y frente a un público.', objetivo: 'o3'
        },
        {
            pregunta: '¿Cuál de los siguientes NO es un síntoma común del miedo escénico?',
            opciones: ['Sudor en las manos.', 'Voz temblorosa.', 'Sentir total tranquilidad.'], correcta: 2,
            bien: 'Los síntomas comunes son sudor en las manos, voz temblorosa y olvidar lo que ibas a decir.',
            mal: 'El miedo escénico suele mostrarse con sudor, voz temblorosa y olvidos.', objetivo: 'o3'
        },
        {
            pregunta: 'El cierre de un discurso debe:',
            opciones: ['Presentar los datos principales.', 'Captar la atención del público.', 'Concluir con una reflexión, resumen o invitación a actuar.'], correcta: 2,
            bien: 'El cierre deja una reflexión, un resumen o una invitación a actuar.',
            mal: 'La atención se capta en el inicio y los datos van en el desarrollo.', objetivo: 'o3'
        },
        {
            pregunta: 'Estás exponiendo y notas que tus compañeros no alcanzan a seguirte, aunque te oyen bien. ¿Qué ajustas?',
            opciones: ['El volumen: hablar mucho más fuerte.', 'El ritmo: hablar más despacio y hacer pausas.', 'Los gestos: dejar las manos quietas.', 'La mirada: fijarte en una sola persona.'], correcta: 1,
            bien: 'Si te oyen pero no te siguen, vas muy rápido: baja el ritmo y haz pausas.',
            mal: 'Si ya te oyen bien, el problema no es el volumen, sino la velocidad.', objetivo: 'o2'
        }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                registrar(gsap.from($$('.mesa > *', slide), { y: -90, rotation: () => (Math.random() - .5) * 40, opacity: 0, duration: .7, stagger: .14, ease: 'back.out(1.4)', delay: .2, clearProps: 'transform,opacity' }));
            }
        },
        acciones: ACCIONES,
        alClic: b => CLICS.some(f => f(b)),
        quiz: {
            preguntas: PREGUNTAS,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tu voz ya tiene con qué llegar lejos.', medio: 'Vas bien: repasa los elementos en los que fallaste.', bajo: 'Vuelve al contenido, practica en voz alta e inténtalo otra vez.' }
        }
    });
})();
