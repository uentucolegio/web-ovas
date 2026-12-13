/* =========================================================
   OVA Comparatives & Superlatives in Technology · Familia Idiomas
   (Inglés II, unidad 2). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-comparatives-superlatives-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                 // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['detecta', 'cuantos', 'reglas', 'errores', 'ejemplos'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos (la lectura
       de la página la hace elens.js). */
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

    /* =====================================================
       3.1 DETECTA: las cuatro oraciones de la guía
       ===================================================== */
    const DETECTA = [
        { p: ['Python', 'is', 'easier', 'than', 'Java.'], ok: ['easier', 'than'], exp: 'easier + than: comparative de easy.' },
        { p: ['A', 'laptop', 'is', 'faster', 'than', 'a', 'tablet.'], ok: ['faster', 'than'], exp: 'faster + than: comparative de fast.' },
        { p: ['This', 'is', 'the', 'most', 'useful', 'app.'], ok: ['most', 'the'], exp: 'the most: superlative de useful.' },
        { p: ['That', 'is', 'the', 'best', 'programming', 'language.'], ok: ['best', 'the'], exp: 'the best: superlative irregular de good.' }
    ];
    function pintarDetecta() {
        $('[data-detecta]').innerHTML = DETECTA.map((d, i) => `<div class="frase-detecta" data-frase-det="${i}"><div class="palabras">${
            d.p.map(w => `<button type="button" data-palabra-det="${w}">${w}</button>`).join('')}</div><p class="explica"></p></div>`).join('');
    }
    function tocarPalabra(boton) {
        const fila = boton.closest('[data-frase-det]'), d = DETECTA[+fila.dataset.fraseDet];
        if (fila.classList.contains('bien')) return;
        const ok = d.ok.includes(boton.dataset.palabraDet);
        if (ok) {
            fila.classList.add('bien');
            $$('button', fila).forEach(b => b.classList.toggle('ok', d.ok.includes(b.dataset.palabraDet)));
            $('.explica', fila).innerHTML = `${I('check')} ${d.exp}`;
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            $('.explica', fila).innerHTML = `${I('lightbulb')} «${boton.dataset.palabraDet}» no compara. Busca -er, more, most o best.`;
        }
        const n = $$('[data-frase-det].bien').length;
        if (n === DETECTA.length) { retro('detecta', true, '¡Las encontraste! -er / more + than comparan dos cosas; the -est / the most / the best eligen la mejor.'); descubrir('detecta', boton); }
        else retro('detecta', ok, `${n} de ${DETECTA.length} oraciones.`);
    }

    /* =====================================================
       3.2 ¿DOS COSAS O TRES O MÁS? (la infografía del OVA anterior)
       ===================================================== */
    const CUANTOS = {
        2: { t: 'The new smartphone is faster than the old one.', html: 'The new smartphone is <b class="marca">faster than</b> the old one.', regla: '<b>Comparative</b> (2 cosas): adjetivo + -er + than · more + adjetivo + than' },
        3: { t: 'This is the most powerful laptop in the store.', html: 'This is <b class="marca">the most powerful</b> laptop in the store.', regla: '<b>Superlative</b> (3 o más): the + adjetivo + -est · the most + adjetivo' }
    };
    const vistosCuantos = new Set();
    let cuantos = null;
    function elegirCuantos(boton) {
        cuantos = boton.dataset.cuantos;
        $$('[data-cuantos]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        $('[data-comparar]').innerHTML = CUANTOS[cuantos].html;
        $('[data-comparar-regla]').innerHTML = CUANTOS[cuantos].regla;
        animar('[data-comparar] .marca', { scale: 1.5 }, { scale: 1, duration: .45, ease: 'back.out(2.5)' });
        vistosCuantos.add(cuantos);
        if (vistosCuantos.size === 2) descubrir('cuantos', boton);
    }

    /* =====================================================
       3.3 REGLAS: corto, largo e irregular
       ===================================================== */
    const ADJ = [
        { a: 'fast', c: 'faster', s: 'the fastest', t: 'corto', r: 'Corto: agrega -er y -est.' },
        { a: 'small', c: 'smaller', s: 'the smallest', t: 'corto', r: 'Corto: agrega -er y -est.' },
        { a: 'easy', c: 'easier', s: 'the easiest', t: 'corto', r: 'Corto terminado en -y: la y cambia a i (easier).' },
        { a: 'useful', c: 'more useful', s: 'the most useful', t: 'largo', r: 'Largo: usa more y the most.' },
        { a: 'efficient', c: 'more efficient', s: 'the most efficient', t: 'largo', r: 'Largo: usa more y the most.' },
        { a: 'powerful', c: 'more powerful', s: 'the most powerful', t: 'largo', r: 'Largo: usa more y the most.' },
        { a: 'good', c: 'better', s: 'the best', t: 'irregular', r: 'Irregular: cambia por completo (better, the best).' },
        { a: 'bad', c: 'worse', s: 'the worst', t: 'irregular', r: 'Irregular: cambia por completo (worse, the worst).' }
    ];
    const adj = { i: -1, tipos: new Set() };
    function pintarAdj(animarlo) {
        $('[data-adjetivos]').innerHTML = ADJ.map((x, i) => `<button type="button" data-adj="${i}" aria-pressed="${i === adj.i}">${x.a}</button>`).join('');
        if (adj.i < 0) { $('[data-formas]').innerHTML = 'fast → <b class="marca">faster</b> → <b class="marca">the fastest</b>'; return; }
        const x = ADJ[adj.i];
        $('[data-formas]').innerHTML = `${x.a} → <b class="marca">${x.c}</b> → <b class="marca">${x.s}</b>`;
        $('[data-regla-adj]').textContent = x.r;
        $$('[data-tipo]').forEach(li => li.classList.toggle('activa', li.dataset.tipo === x.t));
        if (animarlo) {
            animar('[data-formas] .marca', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .15, ease: 'back.out(2)' });
            adj.tipos.add(x.t);
            if (adj.tipos.size === 3) descubrir('reglas', $('[data-regla-adj]'));
        }
    }

    /* =====================================================
       3.4 ERRORES COMUNES
       ===================================================== */
    const ERRORES = [
        { t: 'Python is more easier than Java.', r: 1, exp: 'Doble comparativo: se dice «easier than», sin more.' },
        { t: 'Python is easier than Java.', r: 0, exp: 'Correcta: adjetivo corto + -er + than.' },
        { t: 'This is the most fast device.', r: 1, exp: '«fast» es corto: se dice «the fastest».' },
        { t: 'This is the best tool for web development.', r: 0, exp: 'Correcta: superlativo irregular de good.' },
        { t: 'A laptop is more powerful than a tablet.', r: 0, exp: 'Correcta: adjetivo largo con more + than.' }
    ];
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map((d, i) => `<div class="fila-ej" data-fila="${i}"><span>${d.t}</span><div>
            <button type="button" data-err="0">${I('check')} Bien</button><button type="button" data-err="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirError(boton) {
        const fila = boton.closest('[data-fila]'), d = ERRORES[+fila.dataset.fila];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.err === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Fíjate si el adjetivo es corto o largo, y si lleva than o the.`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Ojo de editor! Nunca juntes more con -er ni most con -est.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       3.5 EJEMPLOS: escuchar las cuatro viñetas
       ===================================================== */
    const oidos = new Set();
    function oirEjemplo(boton) { oidos.add(boton.dataset.ejemplo); if (oidos.size === 4) descubrir('ejemplos', boton); }

    /* =====================================================
       MISIÓN 3: 5 oraciones (Actividad 3 de la guía)
       ===================================================== */
    const claveTexto = 'ova-comparatives-superlatives-texto-m3';
    const COMP = /\b([a-z]+er|more [a-z]+|less [a-z]+|better|worse) than\b/;
    const SUP = /\bthe ([a-z]+est|most [a-z]+|least [a-z]+|best|worst)\b/;
    const ERROR = /\bmore [a-z]+er than\b|\bmost [a-z]+est\b|\bmore (fast|easy|big|small|good|bad|cheap|new|old|slow)\b|\b[a-z]+est than\b/;
    function medirM3(texto) {
        const ls = texto.split(/\n/).map(l => normalizar(l)).filter(l => /[a-z]{2,}\s+[a-z]{2,}/.test(l));
        const comp = ls.filter(l => COMP.test(l)).length, sup = ls.filter(l => SUP.test(l)).length, err = ls.filter(l => ERROR.test(l)).length;
        return [
            { req: 'lineas', n: ls.length, meta: 5, ok: ls.length >= 5, txt: 'oraciones' },
            { req: 'comparativos', n: comp, meta: 3, ok: comp >= 3, txt: 'comparatives con than' },
            { req: 'superlativos', n: sup, meta: 2, ok: sup >= 2, txt: 'superlatives con the' },
            { req: 'errores', n: err, meta: null, etiqueta: err ? `${err} por corregir` : '✓', ok: err === 0, txt: 'quitar los dobles comparativos (more easier, most fastest)' }
        ];
    }
    function pintarControl() {
        medirM3($('[data-texto="m3"]').value).forEach(c => {
            const li = $(`[data-control="m3"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || (c.meta ? `${Math.min(c.n, c.meta)}/${c.meta}` : String(c.n));
        });
    }
    function revisarTexto(boton) {
        const faltan = medirM3($('[data-texto="m3"]').value).filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'analista', 40, boton);
            retro('m3', true, nueva ? '¡Comparaciones claras! Cópialas y entrégalas por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. Una oración por línea.');
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m3"]'), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select()); else area.select();
    }
    function guardarTexto() { try { localStorage.setItem(claveTexto, $('[data-texto="m3"]').value); } catch { /* sin almacenamiento */ } pintarControl(); }
    function cargar() {
        try { $('[data-texto="m3"]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
    }
    document.addEventListener('input', e => { if (e.target.matches('[data-texto="m3"]')) guardarTexto(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Python is ________ than Java.', opciones: ['easy', 'easier', 'easiest', 'more easy'], correcta: 1,
            bien: 'Correcto: easy es corto; la y cambia a i: easier than.', mal: 'Con «than» va el comparative. easy es corto: ¿-er o more?', objetivo: 'o1' },
        { pregunta: 'This is the ________ programming language.', opciones: ['better', 'best', 'more good', 'goodest'], correcta: 1,
            bien: 'Correcto: good es irregular: the best.', mal: 'good es irregular: good → better → the best.', objetivo: 'o1' },
        { pregunta: 'A laptop is ________ than a tablet.', opciones: ['fast', 'fastest', 'faster', 'more fast'], correcta: 2,
            bien: 'Correcto: fast es corto: faster than.', mal: 'Comparas dos cosas con «than» y el adjetivo es corto.', objetivo: 'o1' },
        { pregunta: 'This is the ________ system.', opciones: ['efficient', 'more efficient', 'most efficient', 'the most efficient'], correcta: 2,
            bien: 'Correcto: «the» ya está en la oración; falta «most efficient».', mal: 'Fíjate: la oración ya trae «the». ¿Qué falta para el superlativo?', objetivo: 'o1' },
        { pregunta: 'Java is ________ than Python.', opciones: ['more difficult', 'difficult', 'most difficult', 'difficulter'], correcta: 0,
            bien: 'Correcto: difficult es largo: more difficult than.', mal: 'difficult es un adjetivo largo: usa more + than.', objetivo: 'o1' },
        { pregunta: 'This is the ________ device in the lab.', opciones: ['faster', 'fastest', 'more fast', 'most fast'], correcta: 1,
            bien: 'Correcto: el más rápido del grupo: the fastest.', mal: 'Comparas un grupo (in the lab): necesitas el superlative de un adjetivo corto.', objetivo: 'o1' },
        { pregunta: '¿Cuál oración está correctamente escrita?', opciones: ['Python is more easier than Java.', 'Python is easier than Java.', 'Python is easiest than Java.', 'Python is more easy than Java.'], correcta: 1,
            bien: 'Correcto: easier than, sin more.', mal: 'No juntes more con -er, ni uses -est con than.', objetivo: 'o1' },
        { pregunta: '¿Para qué se usan los comparatives?', opciones: ['Para hablar del pasado', 'Para organizar procesos', 'Para comparar dos cosas', 'Para hacer preguntas'], correcta: 2,
            bien: 'Correcto: comparan dos elementos.', mal: 'Recuerda la lámina «¿Dos cosas o tres o más?».', objetivo: 'o1' },
        { pregunta: '¿Para qué se usan los superlatives?', opciones: ['Para comparar dos cosas', 'Para describir acciones', 'Para indicar el mejor o el más alto nivel', 'Para hablar del futuro'], correcta: 2,
            bien: 'Correcto: indican el máximo dentro de un grupo.', mal: 'Piensa en «the best» y «the fastest»: ¿qué indican?', objetivo: 'o1' },
        { pregunta: 'This is the ________ app.', opciones: ['better', 'best', 'more good', 'good'], correcta: 1,
            bien: 'Correcto: the best.', mal: 'Después de «the» va el superlative irregular de good.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.ejemplo !== undefined) oirEjemplo(b); return; }
        if (b.hasAttribute('data-oir-comparar')) return cuantos && voz.hablar(CUANTOS[cuantos].t, b);
        if (b.hasAttribute('data-oir-formas')) { const x = ADJ[Math.max(adj.i, 0)]; return voz.hablar(`${x.a}, ${x.c}, ${x.s}`, b); }
        if (b.dataset.palabraDet) return tocarPalabra(b);
        if (b.dataset.cuantos) return elegirCuantos(b);
        if (b.dataset.adj !== undefined) { adj.i = +b.dataset.adj; return pintarAdj(true); }
        if (b.dataset.err !== undefined) return elegirError(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            ejemplos: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarDetecta(); pintarAdj(false); pintarErrores(); cargar(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya comparas tecnologías en inglés con precisión.' }
        }
    });
})();
