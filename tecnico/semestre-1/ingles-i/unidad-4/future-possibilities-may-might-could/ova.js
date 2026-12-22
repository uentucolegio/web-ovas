/* =========================================================
   OVA Future Possibilities with May, Might and Could
   Familia Idiomas (Inglés I, unidad 4). Migrado del formato anterior:
   contenido, retos, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-future-possibilities-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                           // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['certeza', 'reto1', 'modales', 'reto2', 'escenarios'],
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
    const resaltar = (f, m) => f.replace(new RegExp(`\\b(${m})\\b`, 'i'), '<b class="marca">$1</b>');

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        certeza: { q: 'Crees que puede pasar, pero no estás seguro. ¿Qué dices?', o: ['Robots will drive buses.', 'Robots might drive buses.', 'Robots drive buses.'], r: 1,
            bien: 'Might: es posible, no seguro.', mal: 'Will suena casi seguro y el presente habla de hoy. Busca el verbo de posibilidad.' },
        modales: { q: '¿Qué tienen en común may, might y could en estos ejemplos?', o: ['Algo es posible', 'Algo es seguro', 'Algo ya pasó'], r: 0,
            bien: 'Los tres dicen que algo es posible en el futuro, no seguro.', mal: 'Lee las traducciones: «puede», «podrían», «podría». ¿Hay certeza?' },
        escenarios: { q: '¿Cómo dices «Montería podría ser una ciudad inteligente»?', o: ['Montería could becomes a smart city.', 'Montería could become a smart city.', 'Montería could to become a smart city.'], r: 1,
            bien: 'Could + verbo base: could become.', mal: 'Después de could el verbo va en forma base: sin -s y sin «to».' }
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
       3.1 ¿SEGURO O POSIBLE? (From predictions to possibilities)
       ===================================================== */
    const CERTEZA = [
        { v: 'will', p: 90, e: 'Prediction', n: 'will: el hablante cree que esto sucederá. Expresa la idea con bastante certeza.' },
        { v: 'may', p: 50, e: 'Possibility', n: 'may: es una posibilidad real, pero no es seguro.' },
        { v: 'might', p: 45, e: 'Possibility', n: 'might: es posible, aunque no seguro. Podría pasar… o no.' },
        { v: 'could', p: 50, e: 'Possibility', n: 'could: es un escenario imaginable en el futuro.' }
    ];
    const cert = { i: 0, vistos: new Set([0]) };
    const fraseCerteza = () => `Robots ${CERTEZA[cert.i].v} work with humans.`;
    function pintarCerteza(animarlo) {
        const c = CERTEZA[cert.i];
        $('[data-certezas]').innerHTML = CERTEZA.map((x, i) => `<button type="button" data-certeza="${i}" aria-pressed="${i === cert.i}">${x.v}</button>`).join('');
        $('[data-oracion-certeza]').innerHTML = `<span class="palabra">Robots</span><span class="palabra aux">${c.v}</span><span class="palabra verbo-base">work</span><span class="palabra">with humans.</span>
            <button type="button" class="oir" data-oir-certeza aria-label="Escuchar">${I('volume-2')}</button>`;
        $('[data-certeza-relleno]').style.width = `${c.p}%`;
        $('[data-certeza-relleno]').classList.toggle('segura', c.v === 'will');
        $('[data-certeza-etiqueta]').textContent = `${c.e} · ${c.v === 'will' ? 'casi seguro' : 'puede pasar… o no'}`;
        $('[data-certeza-nota]').textContent = c.n;
        if (animarlo) animar('[data-oracion-certeza] .aux', { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function elegirCerteza(boton) {
        cert.i = +boton.dataset.certeza; cert.vistos.add(cert.i);
        pintarCerteza(true);
        voz.hablar(fraseCerteza(), null);
        if (cert.vistos.size === CERTEZA.length) preguntar('certeza');
    }

    /* =====================================================
       3.2 RETO 1: PREDICTION OR POSSIBILITY? (del OVA anterior)
       ===================================================== */
    const RETO1 = [
        { t: 'Robots will work with humans.', r: 0, exp: 'Will: el hablante está seguro. Es una predicción.' },
        { t: 'AI may create new jobs.', r: 1, exp: 'May: es posible, no seguro.' },
        { t: 'Virtual reality could change education.', r: 1, exp: 'Could: es un escenario posible.' },
        { t: 'People will use smartphones every day.', r: 0, exp: 'Will: es una predicción segura.' }
    ];
    function pintarReto1() {
        $('[data-reto1]').innerHTML = RETO1.map((d, i) => `<div class="fila-ej" data-fila-r1="${i}"><span>${d.t}</span><div>
            <button type="button" data-r1="0">${I('target')} Prediction</button><button type="button" data-r1="1">${I('sparkles')} Possibility</button></div></div>`).join('');
    }
    function elegirReto1(boton) {
        const fila = boton.closest('[data-fila-r1]'), d = RETO1[+fila.dataset.filaR1];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.r1 === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Mira el verbo: will es seguro; may, might y could son posibles.`;
        const n = $$('[data-reto1] .fila-ej.bien').length;
        if (n === RETO1.length) { retro('reto1', true, '¡Bien! Will predice; may, might y could imaginan posibilidades.'); descubrir('reto1', boton); }
        else retro('reto1', ok, `${n} de ${RETO1.length} bien.`);
    }

    /* =====================================================
       3.3 MAY, MIGHT Y COULD (ejemplos del OVA anterior)
       ===================================================== */
    const MODALES = [
        { m: 'may', ico: 'sparkles', e: 'AI may create new jobs.', es: 'La inteligencia artificial puede crear nuevos empleos: es una posibilidad real.' },
        { m: 'might', ico: 'circle-help', e: 'Robots might work with humans.', es: 'Los robots podrían trabajar con humanos: es posible, aunque no seguro.' },
        { m: 'could', ico: 'lightbulb', e: 'Virtual reality could change education.', es: 'La realidad virtual podría cambiar la educación: un escenario imaginable.' }
    ];
    const modalesOidos = new Set();
    function pintarModales() {
        $('[data-modales]').innerHTML = MODALES.map((x, i) => `<li><button type="button" data-modal="${i}">${I(x.ico)}<b>${x.m.toUpperCase()}</b><span>${resaltar(x.e, x.m)}</span><small>${x.es}</small></button></li>`).join('');
    }
    function oirModal(boton) {
        const i = +boton.dataset.modal;
        voz.hablar(MODALES[i].e, boton);
        boton.classList.add('oido'); modalesOidos.add(i);
        if (modalesOidos.size === MODALES.length) preguntar('modales');
    }

    /* =====================================================
       3.4 RETO 2: SPOT THE CORRECT SENTENCE (del OVA anterior)
       ===================================================== */
    const RETO2 = [
        { o: ['Smart cities may reduces energy consumption.', 'Smart cities may reduce energy consumption.'], r: 1 },
        { o: ['Programmers could learn new digital skills.', 'Programmers could learning new digital skills.'], r: 0 },
        { o: ['New apps might appeared next year.', 'New apps might appear next year.'], r: 1 }
    ];
    function pintarReto2() {
        $('[data-reto2]').innerHTML = RETO2.map((d, i) => `<div class="fila-ej" data-fila-r2="${i}"><span>Par ${i + 1}</span><div>
            ${d.o.map((o, k) => `<button type="button" data-r2="${k}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirReto2(boton) {
        const fila = boton.closest('[data-fila-r2]'), d = RETO2[+fila.dataset.filaR2];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.r2 === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        const n = $$('[data-reto2] .fila-ej.bien').length;
        if (n === RETO2.length) { retro('reto2', true, '¡Tres de tres! Después del modal, siempre el verbo base.'); descubrir('reto2', boton); }
        else retro('reto2', ok, ok ? `${n} de ${RETO2.length}.` : 'Busca el verbo sin -s, sin -ed y sin -ing.');
    }

    /* =====================================================
       3.5 ESCENARIOS FUTUROS (los temas de la actividad 2B anterior)
       ===================================================== */
    const TEMAS = [
        { t: 'Artificial Intelligence', ico: 'brain', f: ['In the future, AI might help programmers write code faster.', 'AI may create new types of jobs.'] },
        { t: 'Robotics', ico: 'bot', f: ['Robots could perform more tasks in hospitals.', 'In the future, robots could help people with dangerous jobs.'] },
        { t: 'Virtual Reality', ico: 'gamepad-2', f: ['Virtual reality could change the way students learn.', 'Students might use VR to attend virtual classes.'] },
        { t: 'Programming', ico: 'code-xml', f: ['Programmers could work with people from different countries.', 'New careers in cybersecurity may appear in the next few years.'] },
        { t: 'Smart Cities', ico: 'landmark', f: ['Smart cities may use technology to reduce energy consumption.', 'Smart traffic lights might reduce traffic jams in Montería.'] }
    ];
    const tema = { i: 0, vistos: new Set([0]) };
    function pintarTemas(animarlo) {
        $('[data-temas]').innerHTML = TEMAS.map((x, i) => `<button type="button" data-tema="${i}" aria-pressed="${i === tema.i}">${I(x.ico)} ${x.t}</button>`).join('');
        const x = TEMAS[tema.i];
        $('[data-ficha-tema]').innerHTML = `<h3>${I(x.ico)} ${x.t}</h3>
            ${x.f.map(f => `<div class="ejemplo-oir"><span>${resaltar(f, 'may|might|could')}</span><button type="button" class="oir" data-oir="${f}" aria-label="Escuchar">${I('volume-2')}</button></div>`).join('')}
            <p class="nota-mini">Temas explorados: <b>${tema.vistos.size} de ${TEMAS.length}</b></p>`;
        if (animarlo) animar('[data-ficha-tema]', { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .35, ease: 'power2.out' });
    }
    function elegirTema(boton) {
        tema.i = +boton.dataset.tema; tema.vistos.add(tema.i);
        pintarTemas(true);
        voz.hablar(TEMAS[tema.i].f[0], null);
        if (tema.vistos.size === TEMAS.length) preguntar('escenarios');
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (los ejemplos del contenido)
       ===================================================== */
    const ORDENAR = [
        ['AI', 'may', 'create', 'new', 'jobs', '.'],
        ['Robots', 'might', 'work', 'with', 'humans', '.'],
        ['Virtual', 'reality', 'could', 'change', 'education', '.']
    ];
    const claveOrden = 'ova-future-possibilities-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: imagina el futuro.');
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
            retro('ordenar', true, '¡Posibilidades bien armadas! Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda: sujeto + may / might / could + verbo base, y el punto al final.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: imagina el futuro (la actividad 2B, ampliada)
       ===================================================== */
    const claveTexto = 'ova-future-possibilities-texto';
    const MODAL = '\\b(may|might|could)';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const modales = new Set(v.match(/\b(may|might|could)\b/g) || []).size;
        const r = { oraciones: [oraciones, 5], modales: [modales, 3] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        let m;
        // «From May to June» y «do what you could to…» son correctas: no se marcan
        if (new RegExp(`(?<!\\b(what|all|everything|whatever|as \\w+ as) (you|we|they|i|he|she|it) )${MODAL} to (?!(january|february|march|april|june|july|august|september|october|november|december)\\b)\\w+`).test(v)) return 'Después de may, might o could no va «to»: AI could help, no could to help.';
        if ((m = v.match(new RegExp(`${MODAL} (not )?(?!(bring|sing|ring|string|spring|ping|during|anything|everything|something|nothing)\\b)(\\w+ing)\\b`)))) return `Después del modal va el verbo base, sin -ing: «${m[1]} ${m[4]}» está mal; escribe, por ejemplo, «${m[1]} help».`;
        if ((m = v.match(new RegExp(`${MODAL} (not )?(worked|created|changed|helped|used|appeared|reduced|replaced|learned|developed|improved|became|made|went|started|needed|performed)\\b`)))) return `Después del modal va el verbo base, sin -ed: no «${m[1]} ${m[3]}».`;
        if ((m = v.match(new RegExp(`${MODAL} (not )?(creates|changes|helps|works|uses|reduces|makes|becomes|appears|replaces|learns|needs|performs|gives|takes|offers|allows|improves|develops|goes|does|has)\\b`)))) return `Después del modal el verbo no lleva -s: «${m[1]} ${m[3]}» → ${m[1]} ${m[3] === 'has' ? 'have' : m[3] === 'does' ? 'do' : m[3] === 'goes' ? 'go' : m[3].replace(/(?<=[sxz]|ch|sh)es$|s$/, '')}.`;
        if (/\b(mays|mights|coulds)\b/.test(v)) return 'Los modales nunca llevan -s: may, might, could.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones completas', modales: 'usa los tres modales: may, might y could' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'builder', 40, boton);
        retro('m3', true, nueva ? '¡Futuro imaginado! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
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
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Elige la oración que expresa una posibilidad futura:', opciones: ['Developers might use new AI tools to test their code.', 'Developers will always use the same language.', 'Developers used AI tools last year.', 'Developers are using AI tools right now.'], correcta: 0,
            bien: 'Correcto: might expresa una posibilidad futura.', mal: 'Busca may, might o could: Developers might use…', objetivo: 'o1' },
        { pregunta: 'Completa: «Self-driving cars ___ reduce traffic accidents in the future.»', opciones: ['may', 'mays', 'maying', 'mayed'], correcta: 0,
            bien: 'Correcto: los modales no cambian.', mal: 'Los modales nunca llevan -s, -ing ni -ed: may.', objetivo: 'o3' },
        { pregunta: '¿Qué oración está bien escrita?', opciones: ['Blockchain could change online payments.', 'Blockchain could changes online payments.', 'Blockchain could changing online payments.', 'Blockchain could changed online payments.'], correcta: 0,
            bien: 'Correcto: could + verbo base.', mal: 'Después de could va el verbo base: could change.', objetivo: 'o4' },
        { pregunta: '«Tech companies ___ offer more remote jobs in the next decade.» ¿Qué opción la completa bien?', opciones: ['May, might o could: cualquiera de los tres.', 'Solo may.', 'Solo might.', 'Ninguno: la posibilidad se expresa con will.'], correcta: 0,
            bien: 'Correcto: los tres expresan posibilidad.', mal: 'May, might y could sirven: los tres expresan posibilidad.', objetivo: 'o2' },
        { pregunta: '¿Qué diferencia hay entre «Robots will help doctors» y «Robots might help doctors»?', opciones: ['Will es una predicción con certeza; might, una posibilidad no segura.', 'Will es una posibilidad; might, una predicción segura.', 'Will habla del futuro; might, del pasado.', 'Ninguna: las dos expresan la misma certeza.'], correcta: 0,
            bien: 'Correcto: will predice; might imagina.', mal: 'Will expresa certeza; might, una posibilidad no segura.', objetivo: 'o1' },
        { pregunta: 'Después de may, might o could, el verbo va…', opciones: ['en forma base (work, create)', 'en forma -ing (working, creating)', 'en pasado (worked, created)', 'con «to» antes (to work, to create)'], correcta: 0,
            bien: 'Correcto: siempre el verbo base.', mal: 'Después del modal va el verbo base, sin -s, -ed ni -ing.', objetivo: 'o2' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.certeza !== undefined) return elegirCerteza(b);
        if (b.hasAttribute('data-oir-certeza')) return voz.hablar(fraseCerteza(), b);
        if (b.dataset.r1 !== undefined) return elegirReto1(b);
        if (b.dataset.modal !== undefined) return oirModal(b);
        if (b.dataset.r2 !== undefined) return elegirReto2(b);
        if (b.dataset.tema !== undefined) return elegirTema(b);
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
            pintarCerteza(false); pintarReto1(); pintarModales(); pintarReto2(); pintarTemas(false);
            pintarOrdenar(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya imaginas el futuro en inglés con may, might y could.' }
        }
    });
})();
