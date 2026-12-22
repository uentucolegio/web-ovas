/* =========================================================
   OVA «Trabajo colaborativo en equipos» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u3t3-colaborativo-v1',
        xpMax: 120,
        descubrimientos: ['grupoEquipo', 'caracteristicas', 'roles', 'normas'],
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

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: '¿Cuál es la principal diferencia entre un grupo y un equipo?',
            opciones: ['El grupo siempre tiene un líder.', 'En el grupo todos trabajan juntos por un objetivo común.', 'En el equipo hay colaboración y metas compartidas.', 'En el grupo todos hacen las mismas tareas.'], correcta: 2,
            bien: 'El equipo se caracteriza por la colaboración y las metas compartidas.',
            mal: 'En un grupo las personas pueden estar juntas sin colaborar.', objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de los siguientes ejemplos es un grupo y no un equipo?',
            opciones: ['Estudiantes que hacen una exposición entre todos.', 'Compañeros que trabajan cada uno por separado.', 'Personas que se reparten tareas y se ayudan.', 'Deportistas que entrenan juntos para ganar.'], correcta: 1,
            bien: 'Si cada uno trabaja por separado, es un grupo.',
            mal: 'Busca el ejemplo en el que no hay colaboración.', objetivo: 'o1'
        },
        {
            pregunta: 'En el trabajo colaborativo, la comunicación y el respeto son…',
            opciones: ['opcionales.', 'responsabilidad del líder.', 'fundamentales para lograr los objetivos.', 'necesarios solo al inicio del proyecto.'], correcta: 2,
            bien: 'Son esenciales durante todo el proceso.',
            mal: 'No dependen de una sola persona ni de un momento.', objetivo: 'o1'
        },
        {
            pregunta: '¿Qué rol cumple el secretario dentro de un equipo?',
            opciones: ['Dirigir al grupo y tomar decisiones.', 'Motivar a los compañeros.', 'Anotar acuerdos y tareas realizadas.', 'Exponer los resultados ante el público.'], correcta: 2,
            bien: 'El secretario lleva el registro de acuerdos y tareas.',
            mal: 'Dirigir y motivar es del líder; exponer, del vocero.', objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál es la función del vocero?',
            opciones: ['Organizar el tiempo.', 'Representar al grupo y comunicar sus ideas.', 'Revisar los materiales.', 'Evaluar el trabajo de los demás.'], correcta: 1,
            bien: 'El vocero es el portavoz del equipo.',
            mal: 'El vocero es quien habla en nombre del grupo.', objetivo: 'o2'
        },
        {
            pregunta: 'Un integrante no entregó su parte a tiempo. ¿Qué es lo mejor que puede hacer el equipo?',
            opciones: ['Discutir y sacarlo del grupo.', 'Hacer su parte sin decirle nada.', 'Conversar con él y buscar una solución en conjunto.', 'Quejarse con otros compañeros.'], correcta: 2,
            bien: 'Dialogar y buscar una solución juntos resuelve el conflicto de forma pacífica.',
            mal: 'Recuerda la norma: resolver los conflictos dialogando.', objetivo: 'o3'
        },
        {
            pregunta: 'En el equipo hay dos propuestas distintas para el cartel y empiezan a discutir. ¿Qué norma aplican?',
            opciones: ['Gana quien hable más fuerte.', 'El líder decide sin escuchar a nadie.', 'Cada uno hace su propio cartel.', 'Escuchar las dos propuestas sin interrumpir y decidir juntos con respeto.'], correcta: 3,
            bien: 'Escuchar, respetar las opiniones y decidir juntos es trabajar en equipo.',
            mal: 'Busca la opción que escucha a todos y decide en conjunto.', objetivo: 'o3'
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
            mensajes: { alto: '¡Excelente! Ya sabes trabajar en equipo.', medio: 'Vas bien: repasa los roles y las normas en los que fallaste.', bajo: 'Vuelve al contenido, convierte el grupo en equipo e inténtalo otra vez.' }
        }
    });
})();
