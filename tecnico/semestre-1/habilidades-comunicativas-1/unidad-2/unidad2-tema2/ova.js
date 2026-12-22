/* =========================================================
   OVA «Presentaciones efectivas en público» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u2t2-presentaciones-v1',
        xpMax: 140,
        descubrimientos: ['factores', 'caos', 'atencion', 'conectores', 'persuadir', 'tiempo'],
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

    /* ---------- Casos de práctica (dan un descubrimiento, no una misión) ---------- */
    CLICS.push(b => {
        if (b.dataset.popcion === undefined) return false;
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-practica]'), id = grupo.dataset.practica;
        if (caso.classList.contains('resuelto')) return true;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        const ok = b.dataset.popcion === caso.dataset.correcta;
        b.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        const faltan = $$('.m3-caso:not(.resuelto)', grupo).length;
        if (!ok) retro(id, false, caso.dataset.pista || 'Esa no es. Lee de nuevo el caso.');
        else if (faltan) retro(id, true, `¡Bien! ${faltan === 1 ? 'Falta 1' : 'Faltan ' + faltan}.`);
        else { retro(id, true, grupo.dataset.fin); descubrir(id, b); }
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

    /* ---------- Plan de tiempo y forma de moverse ---------- */
    const mitades = [4, 4, 2];   // medios minutos de cada parte
    let planOk = false, moverOk = false;
    const minutos = n => String(n / 2).replace('.', ',');
    function pintarPlan() {
        const total = mitades.reduce((a, b) => a + b, 0);
        mitades.forEach((m, i) => { $(`[data-min="${i}"]`).textContent = minutos(m); $(`[data-tramo="${i}"]`).style.flexGrow = m; });
        $('[data-total]').textContent = `Total: ${minutos(total)} de 5 minutos`;
        $('[data-total]').classList.toggle('pasado', total > 10);
    }
    pintarPlan();
    const cerrarTiempo = b => {
        if (planOk && moverOk) { retro('tiempo', true, '¡Buen plan! El desarrollo tiene más tiempo y te mueves sin perder al público.'); descubrir('tiempo', b); }
    };
    CLICS.push(b => {
        if (b.dataset.tiempo !== undefined) {
            const i = +b.dataset.tiempo; mitades[i] = Math.min(8, Math.max(1, mitades[i] + +b.dataset.d));
            planOk = false; pintarPlan(); return true;
        }
        if (b.dataset.mover === undefined) return false;
        $$('[data-mover]').forEach(x => x.classList.remove('ok', 'mal'));
        moverOk = !b.dataset.por;
        b.classList.add(moverOk ? 'ok' : 'mal');
        if (!moverOk) retro('tiempo', false, b.dataset.por);
        else if (!planOk) retro('tiempo', true, '¡Así es! Ahora prueba tu plan de tiempo.');
        cerrarTiempo(b);
        return true;
    });
    ACCIONES.ensayar = b => {
        const total = mitades.reduce((a, c) => a + c, 0);
        planOk = false;
        if (total !== 10) return retro('tiempo', false, total > 10 ? `Tu plan dura ${minutos(total)} minutos y solo tienes 5. Quita tiempo en alguna parte.` : `Tu plan dura ${minutos(total)} minutos: te sobra tiempo. Úsalo donde más se necesita.`);
        if (mitades[1] <= mitades[0] || mitades[1] <= mitades[2]) return retro('tiempo', false, 'El desarrollo lleva las ideas principales: dale más tiempo que a la introducción y al cierre.');
        planOk = true;
        if (!moverOk) retro('tiempo', true, '¡El tiempo está bien repartido! Ahora elige cómo moverte.');
        cerrarTiempo(b);
    };

    /* ---------- Selección múltiple (misión 2) ---------- */
    CLICS.push(b => {
        if (!b.classList.contains('marca')) return false;
        b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        b.classList.remove('ok', 'mal');
        return true;
    });
    ACCIONES.multi = b => {
        const caja = b.closest('[data-multi]'), id = caja.dataset.multi, marcas = $$('.marca', caja);
        marcas.forEach(m => m.classList.remove('ok', 'mal'));
        if ($$('.multi-preg', caja).some(p => !$('.marca[aria-pressed="true"]', p))) return retro(id, false, 'Marca al menos una opción en cada pregunta.');
        const mal = marcas.filter(m => (m.getAttribute('aria-pressed') === 'true') !== (m.dataset.ok === '1'));
        marcas.filter(m => m.getAttribute('aria-pressed') === 'true').forEach(m => m.classList.add(m.dataset.ok === '1' ? 'ok' : 'mal'));
        if (mal.length) return retro(id, false, `Aún no: ${mal.length === 1 ? 'hay 1 opción' : 'hay ' + mal.length + ' opciones'} sin resolver. Marca las correctas y deja sin marcar las demás.`);
        const nueva = completarMision(id, caja.dataset.insignia, 40, b);
        retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
    };

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: 'Una presentación es efectiva cuando:',
            opciones: ['Tiene muchas diapositivas coloridas.', 'El público comprende, recuerda e interactúa con el mensaje.', 'El presentador habla muy rápido para cubrir todo el contenido.', 'Se leen todas las diapositivas sin explicación adicional.'], correcta: 1,
            bien: 'Una presentación efectiva logra que el público comprenda, recuerde e interactúe con el mensaje.',
            mal: 'No se trata de diapositivas coloridas, sino de que el público comprenda e interactúe con el mensaje.', objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál de las siguientes NO es una estrategia para captar la atención del público?',
            opciones: ['Contar una anécdota.', 'Usar humor respetuoso.', 'Empezar con una pregunta llamativa.', 'Leer todo el discurso sin mirar al público.'], correcta: 3,
            bien: 'Leer sin mirar al público no capta la atención: la aleja.',
            mal: 'Las anécdotas, el humor respetuoso y las preguntas sí captan la atención. Busca la que no.', objetivo: 'o3'
        },
        {
            pregunta: 'Para organizar las ideas en una presentación, el orden más recomendable es:',
            opciones: ['Desarrollo → Conclusión → Introducción.', 'Introducción → Desarrollo → Cierre.', 'Conectores → Ejemplos → Conclusión.', 'Humor → Video → Preguntas.'], correcta: 1,
            bien: 'Introducción, desarrollo y cierre: así se mantiene una estructura lógica.',
            mal: 'El orden lógico empieza por presentar el tema y termina con un cierre.', objetivo: 'o1'
        },
        {
            pregunta: 'El lenguaje persuasivo se caracteriza por:',
            opciones: ['Dar órdenes sin explicación.', 'Usar emociones, preguntas retóricas o llamados a la acción.', 'Basarse únicamente en datos técnicos.', 'Evitar la interacción con el público.'], correcta: 1,
            bien: 'El lenguaje persuasivo usa emociones, preguntas retóricas o llamados a la acción.',
            mal: 'El que se basa en datos es el argumentativo. El persuasivo busca conectar con las emociones.', objetivo: 'o3'
        },
        {
            pregunta: 'Una recomendación para manejar el tiempo en una presentación es:',
            opciones: ['Ensayar con cronómetro.', 'Hablar cada vez más rápido.', 'No preparar nada y confiar en la improvisación.', 'Saltarse la conclusión para ahorrar tiempo.'], correcta: 0,
            bien: 'Ensayar con cronómetro te ayuda a respetar el tiempo asignado.',
            mal: 'Hablar rápido o improvisar no garantiza un buen manejo del tiempo.', objetivo: 'o3'
        },
        {
            pregunta: 'Vas a terminar tu presentación. ¿Qué conector usarías para empezar la conclusión?',
            opciones: ['En resumen,', 'Por ejemplo,', 'Además,', 'Es decir,'], correcta: 0,
            bien: '«En resumen» anuncia que vas a recoger lo dicho.',
            mal: 'Ese conector sirve para explicar o para sumar ideas, no para concluir.', objetivo: 'o1'
        },
        {
            pregunta: 'Un compañero llena sus diapositivas de párrafos y los lee de espaldas al público. ¿Qué dificulta su presentación?',
            opciones: ['El exceso de texto y que ignora al público.', 'Que usa conectores.', 'Que ensayó con cronómetro.', 'Que habla con voz clara.'], correcta: 0,
            bien: 'El exceso de texto aburre y, de espaldas, no hay conexión con el público.',
            mal: 'Busca las dos fallas del «Detector de caos» que aparecen en el caso.', objetivo: 'o2'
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
            mensajes: { alto: '¡Excelente! Ya puedes planear una presentación que llegue a tu público.', medio: 'Vas bien: repasa los temas en los que fallaste.', bajo: 'Vuelve al contenido, prueba de nuevo el detector de caos e inténtalo otra vez.' }
        }
    });
})();
