/* =========================================================
   OVA «Uso de medios audiovisuales en presentaciones» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u2t3-audiovisuales-v1',
        xpMax: 120,
        descubrimientos: ['porque', 'tipos', 'herramientas', 'diseno'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, MOVIL } = ova;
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

    /* ---------- Sopa de letras ----------
       Se toca la primera y la última letra de la palabra. Con el teclado, las
       flechas mueven el cursor y Enter marca. */
    const sopa = $('[data-sopa]'), FILAS = sopa.dataset.sopa.split(' ');
    const LADO = FILAS.length, celdas = [], halladas = new Set();
    let inicio = null;
    FILAS.forEach((fila, f) => [...fila].forEach((letra, c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = letra; b.dataset.celda = f * LADO + c;
        b.tabIndex = celdas.length ? -1 : 0;
        b.setAttribute('aria-label', `${letra}, fila ${f + 1}, columna ${c + 1}`);
        celdas.push(b); sopa.appendChild(b);
    }));
    /** Celdas en línea recta entre dos posiciones, o null si no están alineadas. */
    function linea(a, z) {
        const df = Math.floor(z / LADO) - Math.floor(a / LADO), dc = z % LADO - a % LADO;
        if (df && dc && Math.abs(df) !== Math.abs(dc)) return null;
        const n = Math.max(Math.abs(df), Math.abs(dc)), paso = Math.sign(df) * LADO + Math.sign(dc);
        return Array.from({ length: n + 1 }, (_, k) => celdas[a + k * paso]);
    }
    CLICS.push(b => {
        if (b.dataset.celda === undefined) return false;
        const i = +b.dataset.celda;
        if (inicio === null) { inicio = i; b.classList.add('inicio'); retro('sopa', true, 'Ahora toca la última letra de la palabra.'); return true; }
        celdas[inicio].classList.remove('inicio');
        const tramo = linea(inicio, i); inicio = null;
        const texto = tramo ? tramo.map(x => x.textContent).join('') : '';
        const palabra = $$('[data-palabra]').find(p => [texto, [...texto].reverse().join('')].includes(p.dataset.palabra));
        if (!palabra) { retro('sopa', false, 'Ahí no hay una palabra de la lista. Toca su primera letra y después la última.'); return true; }
        tramo.forEach(x => x.classList.add('hallada'));
        gsap.fromTo(tramo, { scale: 1.25 }, { scale: 1, duration: .4, stagger: .03, clearProps: 'transform' });
        palabra.classList.add('hallada'); halladas.add(palabra.dataset.palabra);
        const total = $$('[data-palabra]').length;
        if (halladas.size < total) retro('sopa', true, `Encontraste ${$('b', palabra).textContent}. Van ${halladas.size} de ${total}.`);
        else {
            const nueva = completarMision(sopa.dataset.mision, sopa.dataset.insignia, 40, b);
            retro('sopa', true, nueva ? sopa.dataset.fin : '¡Completa! Ya habías ganado esta misión.');
        }
        return true;
    });
    sopa.addEventListener('keydown', e => {
        const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
        if (!paso || e.target.dataset.celda === undefined) return;
        e.preventDefault(); e.stopPropagation();
        const i = +e.target.dataset.celda, f = Math.floor(i / LADO) + paso[0], c = i % LADO + paso[1];
        if (f < 0 || c < 0 || f >= LADO || c >= LADO) return;
        celdas[i].tabIndex = -1; celdas[f * LADO + c].tabIndex = 0; celdas[f * LADO + c].focus();
    });

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: '¿Cuál es la principal razón para usar recursos audiovisuales en una presentación?',
            opciones: ['Reemplazar completamente al expositor.', 'Mantener la atención y facilitar la comprensión.', 'Hacer que la presentación sea más larga.', 'Llenar espacio con imágenes y sonidos.'], correcta: 1,
            bien: 'Los recursos audiovisuales mantienen la atención y facilitan la comprensión.',
            mal: 'Su función es apoyar la atención y la comprensión, no reemplazarte ni alargar.', objetivo: 'o1'
        },
        {
            pregunta: 'Los recursos audiovisuales combinan:',
            opciones: ['Solo texto y sonido.', 'Texto, imágenes, sonidos o animaciones.', 'Texto y gráficas únicamente.', 'Sonido e iluminación.'], correcta: 1,
            bien: 'Combinan texto, imágenes, sonidos o animaciones.',
            mal: 'No se limitan a dos cosas: pueden combinar varias.', objetivo: 'o1'
        },
        {
            pregunta: '¿Qué herramienta está hecha para editar un video con música y transiciones?',
            opciones: ['Google Classroom.', 'PowerPoint.', 'Google Slides.', 'CapCut.'], correcta: 3,
            bien: 'CapCut sirve para editar videos con música, texto, efectos y transiciones.',
            mal: 'Esa herramienta no está hecha para editar video. Busca la aplicación de edición de video.', objetivo: 'o3'
        },
        {
            pregunta: 'Una imagen puede ser más poderosa que un párrafo largo porque:',
            opciones: ['Hace la presentación más corta.', 'Ayuda a comprender e impacta más.', 'Es obligatoria en toda diapositiva.', 'Reemplaza al expositor.'], correcta: 1,
            bien: 'Una buena imagen facilita la comprensión e impacta más.',
            mal: 'Su valor no está en ser obligatoria ni en reemplazarte, sino en ayudar a entender.', objetivo: 'o2'
        },
        {
            pregunta: 'Un principio fundamental del diseño visual es:',
            opciones: ['Llenar las diapositivas con información.', 'Usar muchos efectos.', 'Mantener claridad y coherencia.', 'Cambiar colores en cada pantalla.'], correcta: 2,
            bien: 'La claridad y la coherencia son fundamentales en el diseño visual.',
            mal: 'Llenar, usar muchos efectos o cambiar colores rompe los principios del diseño.', objetivo: 'o3'
        },
        {
            pregunta: 'Vas a mostrar cuántos estudiantes de cada grado participaron en una campaña. ¿Qué medio es el más adecuado?',
            opciones: ['Un gráfico de barras.', 'Un video largo.', 'Un párrafo con todos los números.', 'Una imagen decorativa.'], correcta: 0,
            bien: 'Un gráfico de barras deja comparar los datos de un vistazo.',
            mal: 'Son datos numéricos para comparar: busca el medio que los muestra de forma visual.', objetivo: 'o2'
        },
        {
            pregunta: 'Una diapositiva tiene diez líneas de texto, letras amarillas sobre fondo rojo y muchas animaciones. ¿Qué haces primero?',
            opciones: ['Agregar más animaciones para que se lea mejor.', 'Dejar pocas líneas, usar fondo claro con letras oscuras y quitar los efectos.', 'Cambiar a otro color en cada diapositiva.', 'Leerla completa en voz alta.'], correcta: 1,
            bien: 'Así aplicas claridad, buen contraste y menos efectos.',
            mal: 'Recuerda los consejos: máximo 5 líneas, buen contraste y pocos efectos.', objetivo: 'o3'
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
            mensajes: { alto: '¡Excelente! Ya sabes cómo apoyar tus presentaciones con medios audiovisuales.', medio: 'Vas bien: repasa los medios y los principios en los que fallaste.', bajo: 'Vuelve al contenido, arregla de nuevo la diapositiva e inténtalo otra vez.' }
        }
    });
})();
