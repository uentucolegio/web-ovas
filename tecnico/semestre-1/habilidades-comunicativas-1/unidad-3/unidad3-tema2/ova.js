/* =========================================================
   OVA «Comunicación asertiva y resolución de conflictos» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u3t2-asertiva-v1',
        xpMax: 120,
        descubrimientos: ['estilos', 'dialogos', 'tecnicas', 'etapas'],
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

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: 'No estás de acuerdo con el plan, pero dices en voz baja: «Bueno… lo que ustedes decidan está bien». ¿Qué estilo es?',
            opciones: ['Asertivo.', 'Agresivo.', 'Pasivo.', 'Pasivo-agresivo.'], correcta: 2,
            bien: 'Es pasivo: deja de lado su preferencia y cede sin decir lo que necesita.',
            mal: 'No hay ataque ni ironía: la persona cede y no dice que está en desacuerdo.', objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál frase es más asertiva para pedir que bajen el tono en una discusión?',
            opciones: ['«¡Cállate y escucha!»', '«Bueno, sigue hablando como quieras…»', '«Me siento incómodo cuando me hablas así; hablemos con calma, por favor.»', '«Si sigues así, no te volveré a hablar.»'], correcta: 2,
            bien: 'Dice cómo lo afecta, pide un cambio concreto y mantiene el respeto.',
            mal: 'La respuesta asertiva expresa lo que siente y pide calma con respeto.', objetivo: 'o2'
        },
        {
            pregunta: '¿Qué opción es el mejor ejemplo de un estilo pasivo-agresivo?',
            opciones: ['«No estoy de acuerdo, pero respeto tu opinión.»', '«Qué bien… como siempre, “olvidaste” avisar.» (con ironía)', '«Necesito 10 minutos más para terminar.»', '«Hazlo como yo digo.»'], correcta: 1,
            bien: 'La ironía y las indirectas reemplazan una petición clara.',
            mal: 'El pasivo-agresivo usa la ironía en lugar de decir las cosas de frente.', objetivo: 'o1'
        },
        {
            pregunta: 'Estas son cuatro acciones para resolver un conflicto: 1) Proponer una solución, 2) Escuchar, 3) Identificar el problema, 4) Expresar mi punto. ¿Cuál es la mejor secuencia?',
            opciones: ['2 → 3 → 4 → 1', '4 → 3 → 2 → 1', '3 → 2 → 4 → 1', '2 → 4 → 1 → 3'], correcta: 2,
            bien: 'Primero identificar, luego escuchar, después expresar tu punto y al final proponer.',
            mal: 'Antes de escuchar hay que tener claro cuál es el problema. La solución se propone al final.', objetivo: 'o3'
        },
        {
            pregunta: '¿Cuál reacción tiende a empeorar un conflicto?',
            opciones: ['Reformular lo que entendiste.', 'Subir el volumen de la voz para imponerse.', 'Pedir un tiempo breve para calmarse.', 'Poner un límite con respeto.'], correcta: 1,
            bien: 'Alzar la voz aumenta la tensión y pone al otro a la defensiva.',
            mal: 'Las otras opciones ayudan a calmar. Busca la que sube la tensión.', objetivo: 'o3'
        },
        {
            pregunta: 'La comunicación asertiva busca principalmente:',
            opciones: ['Ganar cualquier discusión.', 'Evitar hablar para no generar conflicto.', 'Expresar necesidades con respeto, cuidando la relación.', 'Demostrar superioridad con argumentos.'], correcta: 2,
            bien: 'Busca el equilibrio entre decir lo propio con claridad y respetar al otro.',
            mal: 'Ser asertivo no es ganar ni callarse.', objetivo: 'o2'
        },
        {
            pregunta: 'Un compañero no entregó su parte y te culpan a ti. ¿Cuál respuesta es más asertiva?',
            opciones: ['«Eres un irresponsable, todo es tu culpa.»', '«No importa, yo me quedo callado.»', '«Me afectó que no se entregara a tiempo; para la próxima, acordemos responsables y una fecha para unir el trabajo.»', '«Hazlo tú todo, total siempre pasa igual.»'], correcta: 2,
            bien: 'Describe cómo lo afectó y propone un acuerdo concreto.',
            mal: 'La respuesta asertiva no ataca ni calla: propone un acuerdo.', objetivo: 'o3'
        },
        {
            pregunta: '¿Qué distingue mejor la asertividad del estilo agresivo?',
            opciones: ['La asertividad evita decir «no».', 'La asertividad tiene en cuenta los derechos propios y los del otro.', 'La asertividad usa más argumentos lógicos.', 'La asertividad resuelve más rápido.'], correcta: 1,
            bien: 'La asertividad respeta los derechos de las dos partes.',
            mal: 'La diferencia está en el respeto por el otro.', objetivo: 'o1'
        },
        {
            pregunta: '¿Qué conducta NO corresponde a la escucha activa en una conversación difícil?',
            opciones: ['Parafrasear lo que entendiste.', 'Mantener contacto visual y una postura abierta.', 'Interrumpir para corregir de inmediato.', 'Hacer preguntas abiertas para comprender.'], correcta: 2,
            bien: 'Interrumpir para corregir bloquea la comprensión.',
            mal: 'Las otras opciones sí son escucha activa.', objetivo: 'o3'
        },
        {
            pregunta: 'En una reunión te interrumpen varias veces. ¿Cuál es la mejor forma de pedir respeto?',
            opciones: ['«Si no haces caso, verás.»', '«Siempre haces lo mismo.»', '«Necesito que respetes los turnos para hablar; termino mi idea y te escucho.»', '«Como quieras, total da igual.»'], correcta: 2,
            bien: 'Pide una conducta concreta y propone un marco de respeto.',
            mal: 'La mejor forma pide algo concreto sin amenazar ni rendirse.', objetivo: 'o2'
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
            mensajes: { alto: '¡Excelente! Hablas con firmeza y respeto.', medio: 'Vas bien: repasa los estilos y las etapas en los que fallaste.', bajo: 'Vuelve al contenido, recorre los diálogos e inténtalo otra vez.' }
        }
    });
})();
