/* =========================================================
   OVA Comparative Structures for Describing Emerging Technologies
   Familia Idiomas (Inglés I, unidad 3). Migrado del formato anterior:
   contenido, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-comparative-structures-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                             // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['reglas', 'comparar', 'expresiones', 'errores', 'caso'],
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
    const resaltar = (f, m) => f.replace(m, `<b class="marca">${m}</b>`);

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        reglas: { q: '¿Cuál es el comparativo de «happy»?', o: ['more happy', 'happyer', 'happier'], r: 2,
            bien: 'Termina en -y: la y cambia por i y se agrega -er.', mal: 'Piensa en easy → easier: happy también termina en -y.' },
        comparar: { q: '«VR is more expensive than a phone.» ¿Cuál dice lo mismo al revés?', o: ['A phone is less expensive than VR.', 'A phone is more expensive than VR.', 'A phone is less expensive that VR.'], r: 0,
            bien: 'Al dar la vuelta, more pasa a less, y than se mantiene.', mal: 'Al cambiar el orden, more pasa a less. Y después del comparativo va than, no that.' },
        expresiones: { q: '¿Cuál oración dice que VR y AR no son iguales?', o: ['Both VR and AR use images.', 'VR is similar to AR.', 'VR is different from AR.'], r: 2,
            bien: 'Different from expresa diferencia.', mal: 'Both… and y similar to hablan de lo que tienen en común.' }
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
       3.1 ¿-ER O MORE? (los adjetivos y reglas del OVA anterior)
       ===================================================== */
    const REGLAS = {
        er: { t: 'Adjetivo corto: + -er', d: 'Los adjetivos cortos (una sílaba) solo agregan -er. Si terminan en -e, solo se agrega -r.' },
        doble: { t: 'Consonante + vocal + consonante: se dobla', d: 'Si el adjetivo de una sílaba termina en consonante + una sola vocal + consonante (big), la última se dobla. No se dobla con dos vocales (cheap) ni con w (slow).' },
        ier: { t: 'Termina en -y: -ier', d: 'Los adjetivos de dos sílabas que terminan en -y cambian la y por i y agregan -er.' },
        more: { t: 'Adjetivo largo: more + adjetivo', d: 'Los adjetivos de tres sílabas o más, y la mayoría de los de dos que no terminan en -y (modern, useful), no cambian: se escribe more antes.' },
        irr: { t: 'Irregular: cambia por completo', d: 'Unos pocos adjetivos tienen una forma propia que hay que aprender de memoria.' }
    };
    const ADJ = [
        { a: 'fast', c: 'faster', r: 'er', e: 'The internet in Montería is faster than in my town.' },
        { a: 'cheap', c: 'cheaper', r: 'er', e: 'Smart devices are cheaper than VR headsets.' },
        { a: 'safe', c: 'safer', r: 'er', e: 'Cloud computing is safer than a USB drive.' },
        { a: 'big', c: 'bigger', r: 'doble', e: 'A server is bigger than a laptop.' },
        { a: 'easy', c: 'easier', r: 'ier', e: 'Smart devices are easier to use than VR headsets.' },
        { a: 'modern', c: 'more modern', r: 'more', e: 'Cloud computing is more modern than USB storage.' },
        { a: 'powerful', c: 'more powerful', r: 'more', e: 'AI is more powerful than traditional programs.' },
        { a: 'expensive', c: 'more expensive', r: 'more', e: 'VR headsets are more expensive than smart devices.' },
        { a: 'good', c: 'better', r: 'irr', e: 'Cloud storage is better than a USB drive for teamwork.' },
        { a: 'bad', c: 'worse', r: 'irr', e: 'No connection is worse than a slow connection.' }
    ];
    const adj = { i: 0, reglas: new Set(['er']) };
    function pintarAdjetivos(animarlo) {
        $('[data-adjetivos]').innerHTML = ADJ.map((x, i) => `<button type="button" data-adj="${i}" aria-pressed="${i === adj.i}">${x.a}</button>`).join('');
        const x = ADJ[adj.i], r = REGLAS[x.r];
        $('[data-ficha-adj]').innerHTML = `<p class="adj-cambio"><span>${x.a}</span> ${I('arrow-right')} <b>${x.c}</b></p>
            <h3>${r.t}</h3><p>${r.d}</p>
            <div class="ejemplo-oir"><span>${resaltar(x.e, x.c)}</span><button type="button" class="oir" data-oir="${x.e}" aria-label="Escuchar">${I('volume-2')}</button></div>
            <p class="nota-mini">Reglas encontradas: <b>${adj.reglas.size} de 5</b></p>`;
        if (animarlo) animar('[data-ficha-adj] .adj-cambio b', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function elegirAdjetivo(boton) {
        adj.i = +boton.dataset.adj; adj.reglas.add(ADJ[adj.i].r);
        pintarAdjetivos(true);
        voz.hablar(`${ADJ[adj.i].a}, ${ADJ[adj.i].c}`, null);
        if (adj.reglas.size === 5) preguntar('reglas');
    }

    /* =====================================================
       3.2 COMPARA DOS TECNOLOGÍAS (ejemplos del OVA anterior)
       Cada pareja: [A, verbo, comparativo, B] y su versión al revés.
       ===================================================== */
    const PAREJAS = [
        { n: 'AI · programs', f: ['AI', 'is', 'more powerful', 'traditional programs'], v: ['Traditional programs', 'are', 'less powerful', 'AI'] },
        { n: 'VR · video games', f: ['VR', 'is', 'more immersive', 'video games'], v: ['Video games', 'are', 'less immersive', 'VR'] },
        { n: 'Cloud · USB', f: ['Cloud computing', 'is', 'safer', 'a USB drive'], v: ['A USB drive', 'is', 'less safe', 'cloud computing'] },
        { n: '3D printing · robotics', f: ['3D printing', 'is', 'less expensive', 'robotics'], v: ['Robotics', 'is', 'more expensive', '3D printing'] },
        { n: 'Wearables · VR', f: ['Wearable tech', 'is', 'less complex', 'VR equipment'], v: ['VR equipment', 'is', 'more complex', 'wearable tech'] },
        { n: 'Robotics · humans', f: ['Robotics', 'is', 'more precise', 'human work'], v: ['Human work', 'is', 'less precise', 'robotics'] }
    ];
    const comp = { i: 0, alReves: false, vistas: new Set([0]), voltea: false };
    const textoComp = () => { const [a, v, c, b] = PAREJAS[comp.i][comp.alReves ? 'v' : 'f']; return `${a} ${v} ${c} than ${b}.`; };
    function pintarComparador(animarlo) {
        $('[data-parejas]').innerHTML = PAREJAS.map((p, i) => `<button type="button" data-pareja="${i}" aria-pressed="${i === comp.i}">${p.n}</button>`).join('');
        const [a, v, c, b] = PAREJAS[comp.i][comp.alReves ? 'v' : 'f'];
        $('[data-oracion-comp]').innerHTML = `<span class="palabra">${a}</span><span class="palabra">${v}</span><span class="palabra aux">${c}</span><span class="palabra verbo-base">than</span><span class="palabra">${b}.</span>`;
        const ins = c.startsWith('less') ? 'less + adjetivo: lo contrario de more.' : c.startsWith('more') ? 'more + adjetivo largo.' : 'adjetivo corto + -er.';
        $('[data-nota-comp]').textContent = `Comparativo: ${ins}`;
        if (animarlo) animar($$('[data-oracion-comp] .palabra'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .06, ease: 'power2.out' });
    }
    function revisarComparador() {
        if (comp.vistas.size >= 3 && comp.voltea) preguntar('comparar');
    }
    function elegirPareja(boton) {
        comp.i = +boton.dataset.pareja; comp.alReves = false; comp.vistas.add(comp.i);
        pintarComparador(true); voz.hablar(textoComp(), null);
        revisarComparador();
    }
    function voltear() {
        comp.alReves = !comp.alReves; comp.voltea = true;
        pintarComparador(true); voz.hablar(textoComp(), null);
        revisarComparador();
    }

    /* =====================================================
       3.3 ¿IGUALES O DIFERENTES? (expresiones del OVA anterior)
       ===================================================== */
    const EXPRESIONES = [
        { x: 'both… and', m: 'Both', ico: 'users', tipo: 'Similitud compartida', e: 'Both AI and machine learning use data.', es: 'Las dos comparten una característica.' },
        { x: 'similar to', m: 'similar to', ico: 'scale', tipo: 'Similitud', e: 'VR is similar to AR in how they create virtual elements.', es: 'Se parecen en algo.' },
        { x: 'different from', m: 'different from', ico: 'git-compare', tipo: 'Diferencia', e: 'Robotics is different from 3D printing.', es: 'No son iguales.' },
        { x: 'unlike', m: 'Unlike', ico: 'flip-horizontal-2', tipo: 'Contraste fuerte', e: 'Unlike VR, AI does not create visual environments.', es: 'A diferencia de…' },
        { x: 'however', m: 'however', ico: 'arrow-left-right', tipo: 'Contraste de ideas', e: '3D printing is slow; however, it is very precise.', es: 'Sin embargo…' }
    ];
    const oidas = new Set();
    function pintarExpresiones() {
        $('[data-expresiones]').innerHTML = EXPRESIONES.map((p, i) => `<li><button type="button" data-expresion="${i}">${I(p.ico)}<b class="marca">${p.x}</b><em>${p.tipo}</em><span>${resaltar(p.e, p.m)}</span><small>${p.es}</small></button></li>`).join('');
    }
    function oirExpresion(boton) {
        const i = +boton.dataset.expresion;
        voz.hablar(EXPRESIONES[i].e, boton);
        boton.classList.add('oido'); oidas.add(i);
        if (oidas.size === EXPRESIONES.length) preguntar('expresiones');
    }

    /* =====================================================
       3.4 ¿BIEN DICHO? (verdadero o falso del OVA anterior)
       ===================================================== */
    const ERRORES = [
        { t: 'AI is more fast than manual work.', r: 1, exp: '«Fast» es corto: se dice faster, no more fast.' },
        { t: 'Cloud computing is safer than a USB drive.', r: 0, exp: 'Correcta: safe → safer (adjetivo corto).' },
        { t: 'VR is immersiver than video games.', r: 1, exp: '«Immersive» es largo: se dice more immersive.' },
        { t: 'Smart devices are cheaper than VR headsets.', r: 0, exp: 'Correcta: cheap → cheaper (adjetivo corto).' },
        { t: 'Robotics is more precise than humans.', r: 0, exp: 'Correcta: «precise» es largo, usa more precise.' }
    ];
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map((d, i) => `<div class="fila-ej" data-fila-err="${i}"><span>${d.t}</span><div>
            <button type="button" data-err="0">${I('check')} Bien</button><button type="button" data-err="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirError(boton) {
        const fila = boton.closest('[data-fila-err]'), d = ERRORES[+fila.dataset.filaErr];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.err === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa: ¿el adjetivo es corto (-er) o largo (more)?`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Buen ojo! Corto con -er, largo con more, y nunca los dos juntos.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       3.5 MINI CASO (la situación del OVA anterior)
       ===================================================== */
    const CASO = [
        { q: 'Which technology is more practical for students and why?', r: 0, o: [
            'Smart devices are more practical because they are easier to use and cheaper.',
            'VR headsets are more practical because they are more expensive.',
            'Smart devices is practicaler than VR headsets.'],
          exp: ['Bien argumentado: dos comparativos que apoyan la idea.', 'Ser más caro no es una razón para ser más práctico.', 'Practical es largo: more practical. Y «smart devices» va con are.'] },
        { q: 'Which one is more expensive, and what is an advantage of the cheaper one?', r: 1, o: [
            'Smart devices are more expensive than VR headsets.',
            'VR headsets are more expensive; however, smart devices are cheaper and more useful for daily tasks.',
            'VR headsets are expensiver; smart devices are cheap.'],
          exp: ['Al revés: los VR headsets son los más costosos.', 'Excelente: comparativo, however y una ventaja clara.', 'Expensive es largo: more expensive.'] }
    ];
    function pintarCaso() {
        $('[data-caso]').innerHTML = CASO.map((c, i) => `<div class="fila-ej pregunta-caso" data-fila-caso="${i}"><span>${i + 1}. ${c.q}</span>
            <div>${c.o.map((o, k) => `<button type="button" data-caso-op="${k}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirCaso(boton) {
        const fila = boton.closest('[data-fila-caso]'), c = CASO[+fila.dataset.filaCaso], k = +boton.dataset.casoOp;
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = k === c.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = `${I(ok ? 'check' : 'lightbulb')} ${c.exp[k]}`;
        if (ok) voz.hablar(c.o[k], null);
        const n = $$('[data-caso] .fila-ej.bien').length;
        if (n === CASO.length) { retro('caso', true, '¡Caso resuelto! Comparar te ayuda a justificar una decisión.'); descubrir('caso', boton); }
        else retro('caso', ok, ok ? 'Bien. Sigue con la otra pregunta.' : 'Busca la respuesta lógica y bien escrita.');
    }

    /* =====================================================
       MISIÓN 2: escribe el comparativo (Complete the sentences)
       ===================================================== */
    const HUECOS = [
        { t: '3D printing is ___ than robotics.', base: 'slow', r: 'slower' },
        { t: 'Smart devices are ___ to use than VR.', base: 'easy', r: 'easier' },
        { t: 'AI systems are ___ than human calculation.', base: 'fast', r: 'faster' },
        { t: 'Wearable tech is ___ than VR equipment.', base: 'cheap', r: 'cheaper' },
        { t: 'Cloud computing is ___ than USB storage.', base: 'modern', r: 'more modern' },
        { t: 'VR is ___ than video games.', base: 'immersive', r: 'more immersive' }
    ];
    function pintarHuecos() {
        const hecho = !!estado.misiones.m2;
        $('[data-huecos]').innerHTML = HUECOS.map((h, i) => {
            const [antes, despues] = h.t.split('___');
            return `<label class="fila-ej" data-fila-hueco="${i}"><span>${i + 1}. ${antes}<input type="text" data-hueco="${i}" autocomplete="off" spellcheck="false" aria-label="Comparativo de ${h.base}"${hecho ? ` value="${h.r}" disabled` : ''}> <small class="pista-micro">(${h.base})</small>${despues}</span></label>`;
        }).join('');
        if (hecho) { $$('[data-fila-hueco]').forEach(f => f.classList.add('bien')); retro('m2', true, 'Misión completada: los seis comparativos están bien.'); }
    }
    function comprobarHuecos(boton) {
        if (estado.misiones.m2) return;
        let bien = 0, pista = '';
        HUECOS.forEach((h, i) => {
            const inp = $(`[data-hueco="${i}"]`), v = normalizar(inp.value).replace(/\s+/g, ' ').trim();
            const ok = v === h.r;
            const fila = inp.closest('[data-fila-hueco]');
            fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = h.r.startsWith('more') ? `«${h.base}» es largo: usa more + ${h.base}.` : h.base.endsWith('y') ? `«${h.base}» termina en -y: cambia la y por i y agrega -er.` : `«${h.base}» es corto: agrega -er.`;
        });
        if (bien === HUECOS.length) {
            $$('[data-hueco]').forEach(inp => { inp.disabled = true; });
            const nueva = completarMision('m2', 'preciso', 30, boton);
            retro('m2', true, nueva ? '¡Seis de seis! Ya formas comparativos sin dudar.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de ${HUECOS.length}. ${pista || 'Escribe un comparativo en cada espacio.'}`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (las del OVA anterior)
       ===================================================== */
    const ORDENAR = [
        ['AI', 'is', 'more', 'powerful', 'than', 'traditional', 'programs', '.'],
        ['Smart', 'devices', 'are', 'easier', 'to', 'use', 'than', 'VR', '.'],
        ['Cloud', 'computing', 'is', 'safer', 'than', 'a', 'USB', 'drive', '.']
    ];
    // Otro orden correcto
    const TAMBIEN = { 1: ['Smart devices are easier than VR to use .'] };
    const claveOrden = 'ova-comparative-structures-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: compara dos tecnologías.');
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
            const i = +caso.dataset.orden, ok = armada === ORDENAR[i].join(' ') || (TAMBIEN[i] || []).includes(armada);
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            try { localStorage.setItem(claveOrden, '1'); } catch { /* sin almacenamiento */ }
            retro('ordenar', true, '¡Comparaciones bien armadas! Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda: A + verbo + comparativo + than + B, y el punto al final.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: el párrafo (reemplaza la grabación del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-comparative-structures-texto';
    const CORTOS = 'fast|cheap|safe|easy|slow|big|small|smart|good|bad|new|old|light|heavy|quick|high|low|busy|happy';
    const LARGOS = 'modern|immersive|powerful|useful|expensive|precise|complex|efficient|practical|reliable|accurate|intelligent|portable|popular|advanced';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
// Entre el comparativo y than puede haber hasta cuatro palabras: «easier to use than», «more modern and useful than»
        const comparativos = (v.match(/\b((\w+er|worse|(more|less) [\w-]+)( (?!than\b)[\w-]+){0,4} than|both \w+[\w ]*? and|similar to|different (from|to|than))\b/g) || []).length;
        const contraste = (v.match(/\b(unlike|however)\b/g) || []).length;
        const r = { oraciones: [oraciones, 6], comparativos: [comparativos, 4], contraste: [contraste, 2] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        const m1 = v.match(/\bmore (faster|cheaper|safer|easier|slower|bigger|smaller|smarter|newer|older|lighter|heavier|quicker|higher|lower|simpler) than\b/);
        if (m1) return `No mezcles more y -er: «${m1[1]}» ya es comparativo.`;
        // «More light than» o «more good than harm» son correctas (light y good son sustantivos): se exige el verbo be, look o seem
        const m2 = v.match(new RegExp(`(?<!\\bthere )\\b(?:am|is|are|was|were|be|looks?|seems?|isn't|aren't) (?:not |much |far |even |a lot )?more (${CORTOS}) than\\b`));
        if (m2) return ['good', 'bad'].includes(m2[1]) ? `«${m2[1]}» es irregular: ${m2[1] === 'good' ? 'better' : 'worse'} than, sin more.` : `«${m2[1]}» es un adjetivo corto: usa la forma con -er, no more ${m2[1]}.`;
        const m3 = v.match(new RegExp(`\\b(${LARGOS})(er|r)\\b`));
        if (m3) return `«${m3[1]}» es un adjetivo largo: escribe more ${m3[1]}.`;
        if (/\b(gooder|badder|more better|more worse)\b/.test(v)) return 'Good y bad son irregulares: better y worse, sin more.';
        // Solo comparativos reales: «A 3D printer that uses plastic…» y «something better that works…» son correctas
        const COMP = `(?:faster|cheaper|safer|easier|slower|bigger|smaller|smarter|newer|older|lighter|heavier|quicker|higher|lower|simpler|better|worse|(?:more|less) (?:${LARGOS}))`;
        if (new RegExp(`\\b(?:is|are|was|were) (?:much |even |a lot )?${COMP} (?:then (?!(?:i|you|we|they|he|she|it)\\b)|that (?:an?|the|my|old|older|traditional|human|humans|manual|vr|ar|ai|usb|video|robots?|robotics|3d|cloud|smart|other)\\b)`).test(v)
            && !/\bit (is|was) (better|worse|easier|safer) that\b/.test(v)) return 'Después del comparativo va «than»: faster than, more modern than.';
        if (/\bdifferent of\b/.test(v)) return 'Se dice «different from»: Robotics is different from 3D printing.';
        if (/\bsimilar (of|than|as (an?|the|vr|ar|ai|robotics|3d|cloud|smart|video|traditional))\b/.test(v)) return 'Se dice «similar to»: VR is similar to AR.';
        if (/\bboth (?!(\w+ )?(is|are|was|were|can|could|will|have|need|use|help|make|work|run|do|cost|save|store|offer|create|learn) )(\w+ ){1,2}or\b/.test(v)) return 'Con both va and: Both AI and machine learning use data.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 6 oraciones completas', comparativos: 'usa 4 estructuras comparativas (faster than, more modern than, both… and, similar to, different from)', contraste: 'usa unlike y however para contrastar' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'analista', 40, boton);
        retro('m3', true, nueva ? '¡Comparación lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.matches('[data-hueco]')) { e.preventDefault(); comprobarHuecos($('[data-accion="huecos"]')); }
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: 10 de las 18 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'AI is ______ than traditional programs.', opciones: ['more powerful', 'powerfuler', 'powerfuller', 'powerful'], correcta: 0,
            bien: 'Correcto: more + adjetivo largo.', mal: 'Los adjetivos largos usan «more»: more powerful.', objetivo: 'o2' },
        { pregunta: 'Smart devices are ______ than old phones.', opciones: ['smarter', 'more smart', 'smart', 'smartest'], correcta: 0,
            bien: 'Excelente: los adjetivos cortos usan -er.', mal: 'Smart es corto: smarter.', objetivo: 'o2' },
        { pregunta: 'Elige la oración correcta:', opciones: ['AI is faster than manual work.', 'AI is more fast than manual work.', 'AI more fast than manual work.', 'AI faster than manual work.'], correcta: 0,
            bien: 'Correcto: fast → faster, con el verbo «is».', mal: 'Fast es corto: faster. Y la oración necesita el verbo «is».', objetivo: 'o1' },
        { pregunta: 'Traduce: «La nube es más segura que una memoria USB.»', opciones: ['The cloud is safer than a USB drive.', 'The cloud is more safe than a USB drive.', 'The cloud safer than a USB drive.', 'The cloud is safe than a USB drive.'], correcta: 0,
            bien: '¡Bien! Safe → safer.', mal: 'Safe es corto: safer than.', objetivo: 'o5' },
        { pregunta: 'Smart devices are ______ to use than VR. (easy)', respuesta: 'easier',
            bien: 'Correcto: easy → easier.', mal: 'Easy termina en -y: easier.', objetivo: 'o2' },
        { pregunta: 'Cloud computing is ______ than USB storage. (modern)', respuesta: 'more modern',
            bien: 'Muy bien: modern es largo.', mal: 'Modern es largo: more modern.', objetivo: 'o3' },
        { pregunta: 'Elige la expresión de similitud correcta:', opciones: ['Both AI and machine learning use data.', 'Both AI or machine learning use data.', 'AI both and machine learning use data.', 'Both AI with machine learning use data.'], correcta: 0,
            bien: 'Perfecto: both… and.', mal: 'Para similitudes se usa «both… and».', objetivo: 'o4' },
        { pregunta: 'Elige la expresión de diferencia:', opciones: ['Robotics is different from 3D printing.', 'Robotics is similar to 3D printing.', 'Robotics is same as 3D printing.', 'Robotics both 3D printing.'], correcta: 0,
            bien: 'Correcto: different from expresa diferencia.', mal: 'Para diferencias se usa «different from».', objetivo: 'o4' },
        { pregunta: 'Elige la expresión de contraste:', opciones: ['3D printing is slow; however, it is very precise.', '3D printing is slow; similar, it is very precise.', '3D printing is slow; both, it is very precise.', '3D printing is slow; different, it is very precise.'], correcta: 0,
            bien: 'Correcto: however expresa contraste.', mal: 'Para contrastar dos ideas se usa «however».', objetivo: 'o4' },
        { pregunta: 'Unlike VR, AI ______ create visual environments.', opciones: ['does not', 'do not', 'not does', 'does'], correcta: 0,
            bien: 'Correcto: unlike marca la diferencia y AI va con does not.', mal: 'Unlike contrasta: AI does not create…', objetivo: 'o3' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.adj !== undefined) return elegirAdjetivo(b);
        if (b.dataset.pareja !== undefined) return elegirPareja(b);
        if (b.hasAttribute('data-voltear')) return voltear();
        if (b.hasAttribute('data-oir-comp')) return voz.hablar(textoComp(), b);
        if (b.dataset.expresion !== undefined) return oirExpresion(b);
        if (b.dataset.err !== undefined) return elegirError(b);
        if (b.dataset.casoOp !== undefined) return elegirCaso(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .08, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { huecos: comprobarHuecos, ordenar: comprobarOrden, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarAdjetivos(false); pintarComparador(false); pintarExpresiones(); pintarErrores(); pintarCaso();
            pintarHuecos(); pintarOrdenar(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya comparas tecnologías en inglés con precisión.' }
        }
    });
})();
