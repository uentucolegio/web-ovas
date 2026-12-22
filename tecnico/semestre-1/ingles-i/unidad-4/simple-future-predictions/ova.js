/* =========================================================
   OVA Simple Future and Predictions · Familia Idiomas
   (Inglés I, unidad 4). Migrado del formato anterior: contenido,
   mini reto, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-simple-future-predictions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['will', 'going', 'evidencia', 'minireto', 'trabajo'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos
       (la lectura de la página la hace elens.js). */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) { if (boton) boton.title = 'Tu navegador no tiene voz en inglés'; return; }
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();
    // GSAP saca de su lugar los nodos de una lámina oculta al medirlos: solo se anima lo que se ve
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        will: { q: '¿Cuál predicción está bien escrita?', o: ['Robots will cooks our food.', 'Robots will to cook our food.', 'Robots will cook our food.'], r: 2,
            bien: 'Will + verbo base: will cook.', mal: 'Después de will el verbo va en forma base: sin -s y sin «to».' },
        going: { q: '«My friends ___ going to create an app.» ¿Qué va en el espacio?', o: ['is', 'are', 'am'], r: 1,
            bien: 'My friends son varios (they): are going to.', mal: 'Cambia «my friends» por «they»: ¿am, is o are?' },
        evidencia: { q: 'Un vaso está a punto de caer de la mesa. ¿Qué dices?', o: ['It is going to fall.', 'It is going to falls.', 'It going to fall.'], r: 0,
            bien: 'Ves la señal, así que usas is going to + verbo base.', mal: 'Necesitas el verbo «is» y el verbo en forma base: is going to…' },
        trabajo: { q: '¿Cuál oración es una predicción?', o: ['Some people work with robots today.', 'Some people will work with robots.', 'Some people worked with robots last year.'], r: 1,
            bien: 'Will work habla de lo que crees que pasará.', mal: 'Today habla del presente y last year, del pasado. Busca will.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (estado.descubrimientos[id] || caja.firstElementChild) return;
        caja.innerHTML = `<div class="fila-ej"><span>${c.q}</span><div>${mezclar(c.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div></div>`;
        animar(caja.firstElementChild, { y: 14 }, { y: 0, duration: .35, ease: 'power2.out' });
        if (ova.MOVIL && caja.getBoundingClientRect().bottom > innerHeight) caja.scrollIntoView({ block: 'nearest' });
    }
    function responderPregunta(boton) {
        const fila = boton.closest('.fila-ej'), id = boton.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.comp === c.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${c.bien}` : `${I('lightbulb')} ${c.mal}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       3.1 Y 3.2 WILL Y GOING TO (las tablas de estructura del OVA anterior)
       Cada oración va en partes: [texto, clase] para resaltar el auxiliar.
       ===================================================== */
    const FORMAS = [
        { k: 'af', n: 'Afirmativa' }, { k: 'neg', n: 'Negativa' }, { k: 'int', n: 'Interrogativa' }
    ];
    const WILL = {
        extras: ['—', 'I think', 'I believe', 'Probably', 'Maybe'],
        af: { e: 'Sujeto + will + verbo base', p: [['Robots', ''], ['will', 'aux'], ['help', 'verbo-base'], ['programmers.', '']] },
        neg: { e: 'Sujeto + will not (won\'t) + verbo base', p: [['Computers', ''], ['won\'t', 'aux'], ['replace', 'verbo-base'], ['human creativity.', '']] },
        int: { e: 'Will + sujeto + verbo base?', p: [['Will', 'aux'], ['people', ''], ['work', 'verbo-base'], ['from home in 2035?', '']] }
    };
    const GOING = {
        extras: ['I', 'Sara', 'We'],
        be: { I: ['am', 'am not', 'Am'], Sara: ['is', 'isn\'t', 'Is'], We: ['are', 'aren\'t', 'Are'] },
        e: { af: 'Sujeto + am / is / are going to + verbo base', neg: 'Sujeto + am / is / are not going to + verbo base', int: 'Am / Is / Are + sujeto + going to + verbo base?' }
    };
    function partesGoing(forma, suj) {
        const [af, neg, int] = GOING.be[suj];
        if (forma === 'af') return [[suj, ''], [af, 'aux'], ['going to', 'aux'], ['study', 'verbo-base'], ['web development in Montería.', '']];
        if (forma === 'neg') return [[suj, ''], [neg, 'aux'], ['going to', 'aux'], ['use', 'verbo-base'], ['that old server.', '']];
        return [[int, 'aux'], [suj === 'We' ? 'we' : suj, ''], ['going to', 'aux'], ['learn', 'verbo-base'], ['Python?', '']];
    }
    const forma = {
        will: { f: 0, x: 0, formas: new Set([0]), extras: new Set() },
        going: { f: 0, x: 1, formas: new Set([0]), extras: new Set([1]) }
    };
    function partes(tipo) {
        const s = forma[tipo], f = FORMAS[s.f].k;
        if (tipo === 'going') return partesGoing(f, GOING.extras[s.x]);
        const p = WILL[f].p.map(x => [...x]);
        const ex = WILL.extras[s.x];
        if (ex !== '—' && f !== 'int') { p[0][0] = p[0][0].replace(/^Robots$/, 'robots').replace(/^Computers$/, 'computers'); p.unshift([ex, 'opinion']); }
        return p;
    }
    const texto = tipo => partes(tipo).map(([t]) => t).join(' ');
    function pintarForma(tipo, animarlo) {
        const raiz = $(`[data-forma="${tipo}"]`), s = forma[tipo];
        const extras = tipo === 'will' ? WILL.extras : GOING.extras;
        $('[data-formas]', raiz).innerHTML = FORMAS.map((f, i) => `<button type="button" data-f="${i}" aria-pressed="${i === s.f}">${f.n}</button>`).join('');
        $('[data-extras]', raiz).innerHTML = extras.map((e, i) => `<button type="button" data-x="${i}" aria-pressed="${i === s.x}"${tipo === 'will' && FORMAS[s.f].k === 'int' && i ? ' disabled' : ''}>${e === '—' ? 'Sin opinión' : e}</button>`).join('');
        $('[data-oracion]', raiz).innerHTML = partes(tipo).map(([t, c]) => `<span class="palabra ${c}">${t}</span>`).join('')
            + `<button type="button" class="oir" data-oir-forma="${tipo}" aria-label="Escuchar">${I('volume-2')}</button>`;
        $('[data-estructura]', raiz).textContent = tipo === 'will' ? WILL[FORMAS[s.f].k].e : GOING.e[FORMAS[s.f].k];
        if (animarlo) animar($$('[data-oracion] .aux', raiz), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .05, ease: 'back.out(2.5)' });
    }
    function tocarForma(boton) {
        const tipo = boton.closest('[data-forma]').dataset.forma, s = forma[tipo];
        if (boton.dataset.f !== undefined) { s.f = +boton.dataset.f; s.formas.add(s.f); if (tipo === 'will' && FORMAS[s.f].k === 'int') s.x = 0; }
        else { s.x = +boton.dataset.x; if (tipo === 'going' || s.x) s.extras.add(s.x); }
        pintarForma(tipo, true);
        voz.hablar(texto(tipo), null);
        const meta = tipo === 'will' ? s.extras.size >= 1 : s.extras.size >= 3;
        if (s.formas.size === 3 && meta) preguntar(tipo);
    }

    /* =====================================================
       3.3 LO PUEDES VER VENIR (evidencias presentes del OVA anterior)
       ===================================================== */
    const ESCENAS = [
        { ico: 'plug-zap', ev: 'The battery is at 1%.', f: 'Look at the computer! It is going to turn off.', es: 'La batería está al 1 %: se va a apagar.', nivel: 1 },
        { ico: 'cloud', ev: 'There are dark clouds in the sky.', f: 'Look at those dark clouds! It is going to rain.', es: 'Hay nubes oscuras: va a llover.', nivel: 0 },
        { ico: 'hard-drive', ev: 'The progress bar is at 98%.', f: 'Look at the progress bar! The download is going to finish.', es: 'La barra va en 98 %: la descarga va a terminar.', nivel: 98 }
    ];
    const escenasVistas = new Set();
    function pintarEscenas() {
        $('[data-escenas]').innerHTML = ESCENAS.map((e, i) => `<li><button type="button" data-escena="${i}">${I(e.ico)}<em>${e.ev}</em>
            ${e.nivel ? `<span class="nivel" aria-hidden="true"><i style="width:${e.nivel}%"></i></span>` : ''}
            <span class="prediccion" data-prediccion>¿Qué va a pasar? Toca para ver.</span><small data-es></small></button></li>`).join('');
    }
    function verEscena(boton) {
        const i = +boton.dataset.escena, e = ESCENAS[i];
        $('[data-prediccion]', boton).innerHTML = e.f.replace('is going to', '<b class="marca">is going to</b>');
        $('[data-es]', boton).textContent = e.es;
        boton.classList.add('oido'); escenasVistas.add(i);
        animar($('[data-prediccion]', boton), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        voz.hablar(e.f, boton);
        if (escenasVistas.size === ESCENAS.length) preguntar('evidencia');
    }

    /* =====================================================
       3.4 MINI RETO RÁPIDO (del OVA anterior)
       ===================================================== */
    const MINI = { q: 'My classmates ______ a website for the final project. They already have the plan.', o: ['will create', 'are going to create'], r: 1 };
    function pintarMini() {
        $('[data-minireto]').innerHTML = `<div class="fila-ej" data-fila-mini><span>${MINI.q}</span><div>${MINI.o.map((o, k) => `<button type="button" data-mini="${k}">${o}</button>`).join('')}</div></div>`;
    }
    function elegirMini(boton) {
        const fila = boton.closest('[data-fila-mini]');
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.mini === MINI.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) { retro('minireto', true, '¡Correcto! El plan ya existe («They already have the plan»): are going to create.'); descubrir('minireto', boton); voz.hablar('My classmates are going to create a website for the final project.', null); }
        else retro('minireto', false, 'Not quite. Como el plan ya existe («They already have the plan»), ¿qué forma usamos?');
    }

    /* =====================================================
       3.5 THE FUTURE OF WORK (las predicciones del OVA anterior)
       ===================================================== */
    const TRABAJO = [
        { ico: 'laptop', f: 'Programmers will use AI tools more often.', es: 'Los programadores usarán herramientas de IA con más frecuencia.' },
        { ico: 'globe', f: 'More people will work remotely in the future.', es: 'Más personas trabajarán de forma remota en el futuro.' },
        { ico: 'puzzle', f: 'Programmers will need new digital skills.', es: 'Los programadores necesitarán nuevas habilidades digitales.' },
        { ico: 'briefcase', f: 'I believe programming will become more important.', es: 'Creo que la programación será cada vez más importante.' }
    ];
    const trabajoOido = new Set();
    function pintarTrabajo() {
        $('[data-trabajo]').innerHTML = TRABAJO.map((t, i) => `<li><button type="button" data-trabajo-i="${i}">${I(t.ico)}<span>${t.f.replace(/\b(will)\b/, '<b class="marca">$1</b>')}</span><small>${t.es}</small></button></li>`).join('');
    }
    function oirTrabajo(boton) {
        const i = +boton.dataset.trabajoI;
        voz.hablar(TRABAJO[i].f, boton);
        boton.classList.add('oido'); trabajoOido.add(i);
        if (trabajoOido.size === TRABAJO.length) preguntar('trabajo');
    }

    /* =====================================================
       MISIONES 1 Y 2: el motor resuelve los casos; aquí se suma la
       explicación original de cada situación (data-porque)
       ===================================================== */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'); if (!b) return;
        const caso = b.closest('.m3-caso'), id = b.closest('[data-mision-casos]').dataset.misionCasos;
        setTimeout(() => {
            const r = $(`[data-retro="${id}"]`);
            if (r && caso.dataset.porque && b.classList.contains('ok')) r.insertAdjacentHTML('beforeend', ` <span class="porque">${I('lightbulb')} ${caso.dataset.porque}</span>`);
        }, 0);
    });

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (ejemplos del contenido)
       ===================================================== */
    const ORDENAR = [
        ['Programmers', 'will', 'need', 'new', 'digital', 'skills', '.'],
        ['Sara', 'is', 'going', 'to', 'study', 'web', 'development', '.'],
        ['Will', 'people', 'work', 'from', 'home', '?']
    ];
    const claveOrden = 'ova-simple-future-predictions-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: tus predicciones.');
    }
    function moverFicha(f) {
        const caso = f.closest('[data-orden]');
        const destino = f.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(f);
        caso.classList.remove('bien', 'mal');
        animar(f, { scale: .6 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    }
    function comprobarOrden() {
        let bien = 0;
        $$('[data-orden]').forEach(caso => {
            const armada = $$('[data-armado] button', caso).map(b => b.textContent).join(' ');
            const ok = armada === ORDENAR[+caso.dataset.orden].join(' ');
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            try { localStorage.setItem(claveOrden, '1'); } catch { /* sin almacenamiento */ }
            retro('ordenar', true, '¡Oraciones bien armadas! Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. La pregunta empieza con Will y termina con «?».`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: tus predicciones (el «Your turn» del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-simple-future-predictions-texto';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3);
        const conWill = frases.filter(s => /\b(will|won't|will not|i'll|we'll|they'll|you'll|he'll|she'll|it'll)\b/.test(normalizar(s))).length;
        const conGoing = frases.filter(s => /\bgoing to\b/.test(normalizar(s))).length;
        const opinion = /\b(i think|i believe|probably|maybe)\b/.test(v) ? 1 : 0;
        const r = { oraciones: [frases.length, 5], will: [conWill, 2], going: [conGoing, 2], opinion: [opinion, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    const VERBOS_S = 'creates|changes|helps|works|uses|needs|replaces|learns|becomes|makes|develops|studies|takes|gives|offers|improves|goes|does|has';
    function errorTexto(v) {
        let m;
        if (/(?<!\b(the|a|my|your|his|her|our|their|strong|free|no) )\b(will|won't) to \w+/.test(v)) return 'Después de will no va «to»: AI will help, no will to help.';
        if ((m = v.match(new RegExp(`\\b(will|won't)( not)? (${VERBOS_S})\\b`)))) return `Después de will el verbo va en forma base, sin -s: «${m[1]} ${m[3]}» está mal.`;
        if ((m = [...v.matchAll(/\b(will|won't)( not)? (\w+ing)\b/g)].find(x => !/^(bring|sing|ring|string|spring|ping)$/.test(x[3])))) return `Después de will el verbo va en forma base, sin -ing: «${m[1]} ${m[3]}» está mal.`;
        if ((m = v.match(/\b(will|won't)( not)? (worked|created|changed|helped|used|needed|replaced|learned|developed|studied|became|made|went|started)\b/))) return `Después de will el verbo va en forma base, sin -ed: «${m[1]} ${m[3]}» está mal.`;
        // Estas reglas miran solo el inicio de la oración o de la idea: «My friend and I are going to…», «One of you is going to…»
        // y «Are my friends and I going to…?» son correctas
        const LUGAR = '(?!(the|a|an|my|our|your|his|her|their|school|work|class|university|college|bed|town|montería|monteria|bogotá|bogota)\\b)';
        if (new RegExp(`((^|[.!?] ?|\\b(but|so|because|think|believe|that|maybe|probably) )(i|you|we|they|he|she|it|my \\w+|our \\w+|the \\w+|sara|laura)|\\b(future|year|month|week|day|semester|tomorrow|20\\d\\d), (i|we|they|he|she|it)) (not )?going to ${LUGAR}\\w+`).test(v)) return 'A going to le falta el verbo be: I am going to, she is going to, we are going to.';
        const IDEA = "(?:^|[.!?,;:] ?|\\b(?:but|so|because|think|believe|that|maybe|probably|if|when|then|tomorrow) )";
        if (new RegExp(`${IDEA}i (is|are|isn't|aren't) (not )?going to\\b`).test(v)) return 'Con «I» va «am»: I am going to learn…';
        if (new RegExp(`${IDEA}(he|she|it) (am|are|aren't) (not )?going to\\b`).test(v)) return 'Con he, she o it va «is»: She is going to study…';
        if (new RegExp(`${IDEA}(we|they|you) (am|is|isn't) (not )?going to\\b`).test(v)) return 'Con we, they o you va «are»: We are going to create…';
        // «Going to training» o «going to programming classes» son lugares o actividades, no el futuro
        if ((m = [...v.matchAll(/\bgoing to (\w+ing)\b(?! (class|classes|lessons?|school|camp|course|courses)\b)/g)].find(x => !/^(bring|sing|ring|string|spring|ping|training|swimming|everything)$/.test(x[1])))) return `Después de going to va el verbo base: no «going to ${m[1]}».`;
        if ((m = v.match(new RegExp(`\\bgoing to (${VERBOS_S})\\b`)))) return `Después de going to va el verbo base, sin -s: no «going to ${m[1]}».`;
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones completas', will: 'escribe 2 predicciones con will', going: 'escribe 2 planes con going to', opinion: 'agrega una opinión: I think, I believe, probably o maybe' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'futurologist', 40, boton);
        retro('m3', true, nueva ? '¡Predicciones listas! Cópialas y entrégalas por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Completa la predicción: «In ten years, most companies ______ artificial intelligence in their daily work.»', opciones: ['will use', 'uses', 'used', 'are use'], correcta: 0,
            bien: 'Correcto: will + verbo base.', mal: 'Una predicción se expresa con will + verbo base: will use.', objetivo: 'o3' },
        { pregunta: 'Tu equipo ya planeó pasar el sitio web a un servidor nuevo el próximo fin de semana. ¿Qué dices?', opciones: ['We are going to migrate the website next weekend.', 'We migrated the website yesterday.', 'We will probably never migrate the website.', 'We migrate the website every day.'], correcta: 0,
            bien: 'Correcto: es un plan ya decidido.', mal: 'Un plan ya decidido se expresa con going to.', objetivo: 'o2' },
        { pregunta: '¿Qué oración expresa una predicción basada en una opinión?', opciones: ['I believe smartphones will translate languages in real time.', 'The developers are going to release the update tomorrow; it is scheduled.', 'The app crashed last night.', 'Look at the progress bar! The download is going to finish.'], correcta: 0,
            bien: 'Correcto: «I believe» marca una opinión.', mal: 'Busca la opinión: I believe… will.', objetivo: 'o2' },
        { pregunta: 'La sala de servidores está muy caliente y los ventiladores se dañaron. ¿Qué oración es correcta?', opciones: ['The server is going to crash.', 'The server will crashed.', 'The server crashed tomorrow.', 'The server is crashing every day.'], correcta: 0,
            bien: 'Correcto: hay una evidencia presente.', mal: 'Hay una evidencia que puedes ver: going to.', objetivo: 'o2' },
        { pregunta: 'Elige la oración negativa correcta sobre el futuro:', opciones: ['Robots won\'t replace human programmers completely.', 'Robots will not to replace human programmers.', 'Robots not will replace human programmers.', 'Robots won\'t replaced human programmers.'], correcta: 0,
            bien: 'Correcto: won\'t + verbo base.', mal: 'La negativa es sujeto + won\'t + verbo base.', objetivo: 'o1' },
        { pregunta: 'Elige la pregunta correcta sobre el futuro:', opciones: ['Will people work in virtual offices?', 'Will people works in virtual offices?', 'People will work in virtual offices?', 'Do people will work in virtual offices?'], correcta: 0,
            bien: 'Correcto: Will + sujeto + verbo base?', mal: 'La pregunta es Will + sujeto + verbo base?', objetivo: 'o1' },
        { pregunta: 'Ana decidió tomar un curso en línea de bases de datos el próximo semestre. ¿Cuál es su plan?', opciones: ['Ana is going to take an online course on databases.', 'Ana took a course on databases.', 'Ana will probably hate databases.', 'Ana takes a course on databases every day.'], correcta: 0,
            bien: 'Correcto: es su plan.', mal: 'Ana ya lo decidió: going to.', objetivo: 'o3' },
        { pregunta: '¿Qué oración usa bien «will»?', opciones: ['Technology will create new digital jobs.', 'Technology will creating new digital jobs.', 'Technology will creates new digital jobs.', 'Technology will created new digital jobs.'], correcta: 0,
            bien: 'Correcto: will create.', mal: 'Después de will, siempre el verbo base: will create.', objetivo: 'o4' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.f !== undefined || b.dataset.x !== undefined) return tocarForma(b);
        if (b.dataset.oirForma) return voz.hablar(texto(b.dataset.oirForma), b);
        if (b.dataset.escena !== undefined) return verEscena(b);
        if (b.dataset.mini !== undefined) return elegirMini(b);
        if (b.dataset.trabajoI !== undefined) return oirTrabajo(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarForma('will', false); pintarForma('going', false); pintarEscenas(); pintarMini(); pintarTrabajo();
            pintarOrdenar(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya haces predicciones en inglés con will y going to.' }
        }
    });
})();
