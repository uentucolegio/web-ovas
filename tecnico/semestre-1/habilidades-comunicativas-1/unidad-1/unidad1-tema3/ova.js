/* =========================================================
   OVA «Revisión y corrección de textos» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u1t3-revision-v1',
        xpMax: 130,
        descubrimientos: ['pulido', 'etapas', 'tipos', 'signo', 'estilo'],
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

    /* ---------- Comprobación: el descubrimiento llega al responder bien ----------
       Al terminar de explorar aparece una pregunta en [data-comprueba="id"].
       La primera opción de cada lista es la correcta; en pantalla salen mezcladas. */
    const COMPRUEBA = {
        'pulido': {
            p: '¿Qué se hace en el último paso, el del texto pulido?',
            o: ['Quitar repeticiones y conectar ideas', 'Poner las tildes que faltan', 'Buscar los errores'],
            bien: 'Las tildes y los puntos ya se corrigieron: al final se mejora el estilo.',
            mal: 'Mira de nuevo los pasos 3 y 4: ¿qué cambió entre los dos?'
        },
        'etapas': {
            p: 'Un párrafo mezcla tres temas distintos. ¿En qué etapa lo notas?',
            o: ['Estructura', 'Gramática y ortografía', 'Externa'],
            bien: 'Ahí revisas que cada párrafo desarrolle una idea.',
            mal: 'No es un problema de tildes ni necesitas a otra persona: es la organización del texto.'
        },
        'tipos': {
            p: '«Las casa son blancas.» ¿Qué tipo de error es?',
            o: ['Gramatical', 'Ortográfico', 'De estilo'],
            bien: 'Falla la concordancia: «las casas son blancas».',
            mal: 'Cada palabra está bien escrita. Mira si concuerdan entre sí.'
        },
        'signo': {
            p: 'Quieres pedirle a Ana que llame. ¿Cómo lo escribes?',
            o: ['Llama, Ana.', 'Llama Ana.', 'Llama Ana,'],
            bien: 'La coma separa el nombre de la persona a la que le hablas.',
            mal: 'Sin esa coma, parece que es Ana quien llama. ¿Dónde va?'
        }
    };
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (caja.childElementCount || ova.estado.descubrimientos[id]) return;
        caja.classList.add('m3-caso');
        caja.closest('section').classList.add('comprobando');
        caja.innerHTML = `<p><b>Comprueba:</b> ${c.p}</p><div></div><p class="retro" aria-live="polite"></p>`;
        const aviso = $('.retro', caja);
        ova.mezclar(c.o).forEach(texto => {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = texto;
            b.addEventListener('keydown', e => { if (e.key === ' ') e.stopPropagation(); });
            b.addEventListener('click', () => {
                if (caja.classList.contains('resuelto')) return;
                const ok = texto === c.o[0];
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                b.classList.add(ok ? 'ok' : 'mal');
                aviso.className = 'retro ' + (ok ? 'ok' : 'mal');
                aviso.textContent = ok ? `¡Correcto! ${texto.replace(/\.$/, '')}. ${c.bien}` : `Todavía no. ${c.mal} Inténtalo otra vez.`;
                if (!ok) return;
                descubrir(id, b);
                caja.classList.add('resuelto');
                caja.closest('section').classList.remove('comprobando');
                aviso.tabIndex = -1; aviso.focus({ preventScroll: true });
            });
            $('div', caja).appendChild(b);
        });
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .45, clearProps: 'transform,opacity' });
    }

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
        if (!$('[data-ver]:not(.vista)', grupo)) comprobar(grupo.dataset.explora);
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

    /* ---------- El signo que cambia todo ---------- */
    ACCIONES.signo = b => {
        const caja = b.closest('[data-signo]');
        const puesto = caja.classList.toggle('con');
        caja.classList.add('vista');
        b.setAttribute('aria-pressed', String(puesto));
        gsap.fromTo($('.signo-frase', caja), { scale: 1.08 }, { scale: 1, duration: .4, clearProps: 'transform' });
        const faltan = $$('[data-signo]:not(.vista)').length;
        if (faltan) return retro('signo', true, `Te ${faltan === 1 ? 'falta 1 frase' : `faltan ${faltan} frases`}.`);
        retro('signo', true, '¡Un signo pequeño cambia todo el mensaje!');
        comprobar('signo');
    };

    /* ---------- Misión 2: tocar los errores ---------- */
    CLICS.push(b => {
        if (b.dataset.palabraError === undefined) return false;
        if (b.classList.contains('corregida')) return true;
        const limpia = b.textContent.replace(/[.,]$/, '');
        const enOracion = () => $$('[data-bien]:not(.corregida)', b.closest('.oracion')).length;
        if (!b.dataset.bien) {
            const n = enOracion();
            gsap.fromTo(b, { x: -5 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            retro('m2', false, `«${limpia}» está bien. ${n ? `En esta oración ${n === 1 ? 'hay 1 error' : `hay ${n} errores`} por encontrar.` : 'En esta oración ya no hay errores.'}`);
            return true;
        }
        b.classList.add('corregida'); b.textContent = b.dataset.bien;
        if (!enOracion()) b.closest('.oracion').classList.add('lista');
        const faltan = $$('[data-oraciones] [data-bien]:not(.corregida)').length;
        $('[data-errores]').textContent = faltan;
        if (faltan) retro('m2', true, `«${limpia}» → «${b.dataset.bien}». ${b.dataset.por}`);
        else {
            const nueva = completarMision('m2', 'detective', 40, b);
            retro('m2', true, nueva ? '¡Encontraste los 9 errores!' : '¡Correcto! Ya habías completado esta misión.');
        }
        return true;
    });

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: '¿Cuál de las siguientes NO es una etapa de la corrección de textos?',
            opciones: ['Revisión de estilo', 'Revisión gramatical y ortográfica', 'Revisión global', 'Revisión temática avanzada'], correcta: 3,
            bien: 'Las etapas son: global, estructura, estilo, gramatical y ortográfica, y externa.',
            mal: 'Las etapas son: global, estructura, estilo, gramatical y ortográfica, y externa.', objetivo: 'o1'
        },
        {
            pregunta: '¿Qué estrategia es útil en la revisión global de un texto?',
            opciones: ['Leer en voz alta y preguntarse si el texto tiene sentido', 'Usar correctores digitales como Word o LanguageTool', 'Pedir la opinión de un compañero', 'Reemplazar verbos genéricos por otros más precisos'], correcta: 0,
            bien: 'En la revisión global importa que el texto tenga sentido y cumpla su propósito.',
            mal: 'La revisión global mira el contenido y la coherencia, no los detalles.', objetivo: 'o1'
        },
        {
            pregunta: 'Un error de puntuación sería:',
            opciones: ['Escribir «baca» para hablar del animal que da leche', 'Usar «los casas blancas» en vez de «las casas blancas»', 'Omitir la coma en una enumeración', 'Repetir varias veces la misma palabra en un párrafo'], correcta: 2,
            bien: 'La coma que separa los elementos de una enumeración es un signo de puntuación.',
            mal: 'Confundir b y v es un error ortográfico; «los casas», gramatical; y repetir, de estilo.', objetivo: 'o2'
        },
        {
            pregunta: 'Cuando en un texto se encuentran frases demasiado largas, repetitivas y poco claras, se trata de:',
            opciones: ['Errores de estilo', 'Errores ortográficos', 'Errores de coherencia global', 'Errores de puntuación'], correcta: 0,
            bien: 'Las frases largas, repetitivas y poco claras son errores de estilo.',
            mal: 'Aquí las palabras pueden estar bien escritas; falla la forma de decirlo.', objetivo: 'o2'
        },
        {
            pregunta: '¿Qué se busca en la revisión externa y retroalimentación?',
            opciones: ['Detectar errores ortográficos específicos', 'Asegurar que otra persona comprenda el texto y pueda dar sugerencias', 'Eliminar palabras innecesarias y redundantes', 'Revisar la concordancia entre sujeto y verbo'], correcta: 1,
            bien: 'Otra persona comprueba que el texto se entiende y sugiere mejoras.',
            mal: '«Externa» significa que participa alguien distinto de quien escribió.', objetivo: 'o1'
        },
        {
            pregunta: 'Vas a escribir un texto sobre el reciclaje en tu colegio. ¿Cuál es la mejor forma de organizarlo?',
            opciones: ['Conclusión con una propuesta, presentación del tema y datos sueltos', 'Presentación del tema, datos y ejemplos, y cierre con una propuesta', 'Datos y ejemplos, cierre con una propuesta y presentación del tema', 'Un solo párrafo con todas las ideas mezcladas'], correcta: 1,
            bien: 'Sigue el orden introducción, desarrollo y conclusión.',
            mal: 'Recuerda el orden: introducción, desarrollo y conclusión.', objetivo: 'o3'
        },
        {
            pregunta: '«El evento fue un evento bonito, porque en el evento hicieron cosas.» ¿Qué cambio mejora más su claridad?',
            opciones: ['El evento bonito fue un evento con cosas.', 'El evento fue un evento muy, muy bonito, porque hicieron muchas cosas.', 'El evento gustó porque hubo porro, danza y comida típica.', 'El evento fue bonito porque sí.'], correcta: 2,
            bien: 'No repite «evento» y cambia «cosas» por datos precisos.',
            mal: 'Busca la versión sin repeticiones y con palabras precisas en lugar de «cosas».', objetivo: 'o4'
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
            mensajes: { alto: '¡Excelente! Tienes ojo de corrector.', medio: 'Vas bien: repasa los tipos de error en los que fallaste.', bajo: 'Vuelve a las etapas y a los tipos de error, e inténtalo otra vez.' }
        }
    });
})();
