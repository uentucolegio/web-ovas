/* =========================================================
   OVA Evaluación del progreso en el aprendizaje · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u2t3-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u2t3-v1',
        xpMax: 150,
        descubrimientos: ['formas', 'preguntas', 'rasgos', 'estrategias', 'codigo'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, registrar } = ova;

    const bien = t => I('circle-check') + ' ' + t, pista = t => I('lightbulb') + ' ' + t;
    const sacudir = el => gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)', clearProps: 'transform' });
    const aparecer = el => gsap.fromTo(el, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
    /** Retroalimentación: corta la animación anterior para que el mensaje no quede a medio aparecer si se toca muy seguido. */
    const retro = (id, ok, html) => { gsap.set(gsap.utils.toArray($$(`[data-retro="${id}"]`)), { overwrite: true, clearProps: 'all' }); ova.retro(id, ok, html); };
    /** Cierra una actividad: si trae data-puntos es una misión; si no, un descubrimiento. */
    function lograr(caja, origen) {
        const { id, puntos, fin } = caja.dataset;
        /* Explorar no da XP: abre una pregunta corta, y el descubrimiento llega al responderla bien */
        const pregunta = !puntos && caja.dataset.comprueba === undefined && $(`[data-comprueba="${id}"]`);
        if (pregunta) {
            if (!pregunta.hidden) return;
            pregunta.hidden = false; aparecer(pregunta);
            return retro(id, true, pista('Responde la pregunta para ganar el descubrimiento.'));
        }
        if (!puntos) { descubrir(id, origen); return retro(id, true, bien(fin)); }
        const nueva = completarMision(id, id, +puntos, origen);
        retro(id, true, bien(nueva ? fin : fin + ' Ya habías sumado el XP de esta misión.'));
    }

    /* Tarjetas que se abren: al abrirlas todas se gana el descubrimiento */
    function abrirCarta(b) {
        if (b.classList.contains('abierta')) return;
        const caja = b.closest('[data-cartas]'), texto = $('.carta-texto', b);
        b.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        texto.hidden = false; aparecer(texto);
        if ($$('[data-carta]', caja).every(x => x.classList.contains('abierta'))) lograr(caja, b);
    }

    /* Selector: cada opción muestra su panel; al verlas todas se gana el descubrimiento */
    function elegir(b) {
        const caja = b.closest('[data-selector]'), n = +b.dataset.elige;
        $$('[data-elige]', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.classList.add('visto');
        $$('[data-panel]', caja).forEach((p, k) => { p.hidden = k !== n; if (k === n) aparecer(p); });
        if ($$('[data-elige]', caja).every(x => x.classList.contains('visto'))) lograr(caja, b);
    }

    /* Recorrido por pasos (línea o ciclo): al llegar al último se gana el descubrimiento */
    function mover(b) {
        const caja = b.closest('[data-pasos]'), paneles = $$('[data-panel]', caja), nodos = $$('[data-nodo]', caja);
        const vueltas = caja.dataset.vueltas !== undefined, marca = $('[data-marca]', caja);
        const antes = +(caja.dataset.k || 0), k = Math.max(0, Math.min(paneles.length - 1, antes + +b.dataset.mover));
        caja.dataset.k = k;
        paneles.forEach((p, n) => { p.hidden = n !== k; if (n === k) aparecer(p); });
        nodos.forEach((x, n) => { x.classList.toggle('activo', !vueltas && n === k); x.classList.toggle('pasado', vueltas ? k > 0 : n < k); });
        if (vueltas) gsap.fromTo(nodos.map(x => x.firstElementChild), { scale: 1 }, { scale: 1.25, duration: .2, stagger: .12, yoyo: true, repeat: 1 });
        else gsap.fromTo(nodos[k].firstElementChild, { scale: .7 }, { scale: 1, duration: .4, ease: 'back.out(2)' });
        if (marca) gsap.to(marca, { rotation: vueltas ? k * 360 : k * 360 / nodos.length, svgOrigin: '200 200', duration: vueltas ? 1.1 : .5, ease: 'power2.inOut' });
        $('[data-mover="-1"]', caja).disabled = k === 0;
        $('[data-mover="1"]', caja).disabled = k === paneles.length - 1;
        if (k === paneles.length - 1) lograr(caja, b);
    }

    /* Mazo: se muestra una ficha y se toca la zona donde va */
    function colocar(b) {
        const caja = b.closest('[data-mazo]'), id = caja.dataset.id, fichas = $$('[data-ficha]', caja), f = fichas.find(x => !x.hidden);
        if (!f) return;
        if (f.dataset.ficha !== b.dataset.zona) { sacudir(f); return retro(id, false, pista(f.dataset.mal)); }
        const puesta = document.createElement('span');
        puesta.textContent = f.dataset.corta || f.textContent; $('.mazo-puestas', b).appendChild(puesta); aparecer(puesta);
        f.hidden = true;
        const sig = fichas[fichas.indexOf(f) + 1];
        if (sig) {
            sig.hidden = false; aparecer(sig);
            $('[data-cuenta]', caja).textContent = `Ficha ${fichas.indexOf(sig) + 1} de ${fichas.length}`;
            return retro(id, true, bien(f.dataset.bien));
        }
        $('[data-cuenta]', caja).innerHTML = bien('Todas en su lugar'); caja.classList.add('completo');
        lograr(caja, b);
    }

    /* Casos: cada respuesta trae su explicación o una pista */
    function decidir(b) {
        const caso = b.closest('[data-caso]'), caja = b.closest('[data-casos]'), nota = $('.caso-nota', caso);
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.op === caso.dataset.caso;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        nota.hidden = false; nota.classList.toggle('mal', !ok); nota.innerHTML = ok ? bien(caso.dataset.bien) : pista(caso.dataset.mal);
        if (!ok) return sacudir(caso);
        caso.classList.add('resuelto'); $$('button', caso).forEach(x => { x.disabled = true; });
        if ($$('[data-caso]', caja).every(x => x.classList.contains('resuelto'))) lograr(caja, b);
    }

    /* Taller: lo que se escribe se guarda solo en este navegador; se revisa lo que se puede comprobar */
    const palabras = t => String(t || '').trim().split(/\s+/).filter(x => x.length > 1).length;
    const llaveTaller = id => ova.estado && `${CLAVE}#${id}`;
    const leerTaller = caja => Object.fromEntries($$('[data-campo]', caja).map(c => [c.dataset.campo, c.value.trim()]));
    function revisarTaller(caja) {
        const v = leerTaller(caja), r = TALLERES[caja.dataset.id].reglas.map(([t, f]) => [t, !!f(v)]);
        $('[data-revision]', caja).innerHTML = r.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} <span>${t}</span></li>`).join('');
        return r.every(x => x[1]);
    }
    function montarTalleres() {
        $$('[data-taller]').forEach(caja => {
            const llave = llaveTaller(caja.dataset.id);
            try { const g = JSON.parse(localStorage.getItem(llave)) || {}; $$('[data-campo]', caja).forEach(c => { c.value = g[c.dataset.campo] || ''; }); } catch { /* sin almacenamiento */ }
            caja.addEventListener('input', () => { revisarTaller(caja); try { localStorage.setItem(llave, JSON.stringify(leerTaller(caja))); } catch { /* sin almacenamiento */ } });
            // Reveal usa el teclado para navegar: dentro de un campo, las teclas son del estudiante
            caja.addEventListener('keydown', e => { if (e.target.matches('textarea, select')) e.stopPropagation(); });
            revisarTaller(caja);
        });
    }
    function comprobarTaller(b) {
        const caja = b.closest('[data-taller]');
        if (revisarTaller(caja)) return lograr(caja, b);
        sacudir($('[data-revision]', caja)); retro(caja.dataset.id, false, pista('Todavía falta algo: mira los puntos sin marcar.'));
    }
    async function copiarTaller(b) {
        const caja = b.closest('[data-taller]'), texto = TALLERES[caja.dataset.id].copia(leerTaller(caja));
        try { await navigator.clipboard.writeText(texto); }
        catch { const a = document.createElement('textarea'); a.value = texto; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
        retro(caja.dataset.id, true, bien('Texto copiado. Pégalo en tu cuaderno digital.'));
    }

    /* Interruptores: cada uno cambia una línea del resultado; al probarlos todos se gana el descubrimiento */
    function conmutar(b) {
        const caja = b.closest('[data-llaves]'), todas = $$('[data-llave]', caja), li = $$('.llaves-hoja li', caja)[+b.dataset.llave];
        const si = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(si)); b.classList.add('visto'); li.classList.toggle('si', si); aparecer(li);
        const n = todas.filter(x => x.getAttribute('aria-pressed') === 'true').length;
        $('[data-medidor]', caja).style.width = n / todas.length * 100 + '%'; $('[data-mide]', caja).textContent = `${n} de ${todas.length}`;
        if (todas.every(x => x.classList.contains('visto'))) lograr(caja, b);
    }

    /* Filtro: resalta las tarjetas que sirven para lo que se elige */
    function filtrar(b) {
        const caja = b.closest('[data-filtro]');
        $$('[data-filtra]', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b))); b.classList.add('visto');
        const items = $$('[data-claves]', caja);
        items.forEach(x => { const va = x.dataset.claves.split(' ').includes(b.dataset.filtra); x.classList.toggle('va', va); x.classList.toggle('no', !va); });
        const van = items.filter(x => x.classList.contains('va')); gsap.fromTo(van, { scale: .94 }, { scale: 1, duration: .35, stagger: .05, ease: 'back.out(2)', clearProps: 'transform' });
        if ($$('[data-filtra].visto', caja).length >= +caja.dataset.filtro) lograr(caja, b);
        else retro(caja.dataset.id, true, `Te sirven: ${van.map(x => $('b', x).textContent).join(', ')}.`);
    }

    /* Qué se comprueba en cada taller y cómo queda el texto al copiarlo */
    const TALLERES = {
        m3: {
            reglas: [
                ['Hay un logro', v => palabras(v.logro) >= 3],
                ['Hay una dificultad', v => palabras(v.dificultad) >= 1],
                ['Hay una estrategia', v => palabras(v.estrategia) >= 1],
                ['Hay un próximo paso', v => palabras(v.paso) >= 3]
            ],
            copia: v => `MI DIARIO DE PROGRESO\nLogro: ${v.logro}\nDificultad: ${v.dificultad}\nEstrategia: ${v.estrategia}\nPróximo paso: ${v.paso}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal de la evaluación del progreso?',
          opciones: ['Calificar los productos finales del estudiante.', 'Analizar y mejorar el proceso de aprendizaje continuamente.', 'Medir solo el conocimiento teórico del estudiante.'], correcta: 1,
          bien: '¡Bien! Sirve para mejorar mientras aprendes.',
          mal: 'No se trata solo del final ni solo de la teoría.', objetivo: 'o1' },
        { pregunta: 'Una evaluación formativa se caracteriza por:',
          opciones: ['Realizarse únicamente al final del curso.', 'Ser cuantitativa y centrada en la nota.', 'Acompañar el proceso de aprendizaje para mejorar.'], correcta: 2,
          bien: '¡Correcto! Acompaña y da pistas para mejorar.',
          mal: 'Formar es ayudar durante el camino.', objetivo: 'o1' },
        { pregunta: '¿Verdadero o falso? La evaluación del progreso solo debe realizarla el docente.',
          opciones: ['Verdadero', 'Falso'], correcta: 1,
          bien: '¡Bien! Tú también participas, y tus compañeros pueden ayudar.',
          mal: 'Piensa en el diario de Liz: ¿quién lo escribe?', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes estrategias fomenta la autorreflexión?',
          opciones: ['Diario de progreso.', 'Examen final.', 'Evaluación numérica estandarizada.'], correcta: 0,
          bien: '¡Correcto! Al escribir, miras cómo estás aprendiendo.',
          mal: 'Busca la estrategia en la que tú te observas.', objetivo: 'o1' },
        { pregunta: '¿Qué significa una evaluación continua?',
          opciones: ['Que se hace solo al inicio del proceso.', 'Que se realiza regularmente para acompañar el aprendizaje.', 'Que mide únicamente la participación.'], correcta: 1,
          bien: '¡Bien! Se repite con orden, no una sola vez.',
          mal: '«Continua» quiere decir que se repite.', objetivo: 'o1' },
        { pregunta: '¿Verdadero o falso? Una buena evaluación del progreso debe incluir aspectos cognitivos, habilidades y valores.',
          opciones: ['Verdadero', 'Falso'], correcta: 0,
          bien: '¡Correcto! Mira lo que sabes, lo que haces y cómo actúas.',
          mal: 'Aprender no es solo saber datos.', objetivo: 'o1' },
        { pregunta: '¿Qué herramienta permite al estudiante ver su evolución a lo largo del tiempo?',
          opciones: ['Prueba objetiva.', 'Lista de chequeo.', 'Portafolio de evidencias.'], correcta: 2,
          bien: '¡Bien! Al guardar los trabajos se ve cómo cambian.',
          mal: 'Necesitas comparar trabajos de fechas distintas.', objetivo: 'o1' },
        { pregunta: 'La autoevaluación promueve principalmente:',
          opciones: ['La competencia entre compañeros.', 'La autorregulación y la autonomía.', 'La memorización de contenidos.'], correcta: 1,
          bien: '¡Correcto! Al evaluarte tomas el control de tu proceso.',
          mal: 'Piensa en quién dirige cuando te autoevalúas.', objetivo: 'o1' },
        { pregunta: '¿Cuál es una característica esencial de una buena evaluación del progreso?',
          opciones: ['Que compare a todos con el mejor del grupo.', 'Que sea transparente: se conocen los criterios desde el comienzo.', 'Que se haga por sorpresa y sin explicar el resultado.', 'Que señale los errores sin decir cómo mejorar.'], correcta: 1,
          bien: '¡Bien! Con criterios conocidos puedes mirar tu avance de manera objetiva.',
          mal: 'Una buena evaluación ayuda: no sorprende ni humilla.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
        if (d.elige !== undefined) return elegir(b);
        if (d.mover !== undefined) return mover(b);
        if (d.zona !== undefined) return colocar(b);
        if (d.op !== undefined) return decidir(b);
        if (d.comprobar !== undefined) return comprobarTaller(b);
        if (d.copiar !== undefined) return copiarTaller(b);
        if (d.llave !== undefined) return conmutar(b);
        if (d.filtra !== undefined) return filtrar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        alIniciar: () => { montarTalleres(); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Sabes valorar tu avance con criterios claros.' }
        }
    });
})();
