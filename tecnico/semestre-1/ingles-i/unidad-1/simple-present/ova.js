/* =========================================================
   OVA Simple Present · Familia Idiomas (Inglés I, unidad 1).
   Migrado del formato anterior; parte del piloto piloto/simple-present
   (constructor, ayudante do / does) y conserva las actividades y la
   evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-simple-present-v1',  // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                       // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        // Ojo: no usar 'constructor' como id: existe en todo objeto de JavaScript
        descubrimientos: ['usos', 'tercera', 'auxiliar', 'preguntas', 'errores'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
    // Las oraciones armadas son <span class="palabra"> pegados: la voz las lee palabra por palabra
    const textoDe = el => {
        const palabras = $$('.palabra', el).filter(p => !p.parentElement.closest('.palabra'));
        return (palabras.length ? palabras.map(p => p.textContent).join(' ') : el.textContent).replace(/\s+/g, ' ').trim();
    };

    /* =====================================================
       3.1 ¿RUTINA, HECHO O SITUACIÓN PERMANENTE?
       ===================================================== */
    const USOS = [
        { t: 'We have English class on Mondays.', r: 'rutina', exp: 'Se repite cada semana: rutina escolar.' },
        { t: 'Water freezes at 0 °C.', r: 'hecho', exp: 'Siempre es cierto: hecho científico.' },
        { t: 'My father works in a hospital.', r: 'permanente', exp: 'Es su trabajo estable: situación permanente.' },
        { t: 'I check my email every morning.', r: 'rutina', exp: 'Lo hace todas las mañanas: hábito.' },
        { t: 'The sun rises in the east.', r: 'hecho', exp: 'Verdad universal.' },
        { t: 'She lives in Montería.', r: 'permanente', exp: 'Dónde vive: situación permanente.' }
    ];
    const NOMBRE_USO = { rutina: 'Rutina', hecho: 'Hecho', permanente: 'Permanente' };
    function pintarUsos() {
        $('[data-usos]').innerHTML = USOS.map((d, i) => `<div class="fila-ej" data-fila-uso="${i}"><span>${d.t}</span><div>
            ${Object.entries(NOMBRE_USO).map(([v, n]) => `<button type="button" data-uso="${v}">${n}</button>`).join('')}</div></div>`).join('');
    }
    function elegirUso(boton) {
        const fila = boton.closest('[data-fila-uso]'), d = USOS[+fila.dataset.filaUso];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.uso === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ¿Se repite (rutina), es siempre cierto (hecho) o describe cómo es la vida de alguien (permanente)?`;
        const n = $$('[data-usos] .fila-ej.bien').length;
        if (n === USOS.length) { retro('usos', true, '¡Exacto! Rutinas, hechos y situaciones permanentes: los tres usan Simple Present.'); descubrir('usos', boton); }
        else retro('usos', ok, `${n} de ${USOS.length} bien.`);
    }

    /* =====================================================
       3.2 CONSTRUCTOR: tercera persona del singular (del piloto)
       ===================================================== */
    /** Partes del verbo para mostrar el cambio: raíz + sufijo base / sufijo de tercera persona. */
    function conjugar(base) {
        if (base === 'have') return { raiz: 'ha', base: 've', ter: 's', regla: 'irr' };
        if (/[^aeiou]y$/.test(base)) return { raiz: base.slice(0, -1), base: 'y', ter: 'ies', regla: 'ies' };
        if (/(s|sh|ch|x|z|o)$/.test(base)) return { raiz: base, base: '', ter: 'es', regla: 'es' };
        return { raiz: base, base: '', ter: 's', regla: 's' };
    }
    const verboHTML = (c, tercera) => `<span class="verbo">${c.raiz}<span class="sufijo">${tercera ? c.ter : c.base}</span></span>`;
    const EXPLICA = {
        s: v => `${v} → ${conjugar(v).raiz}s: a la mayoría de verbos se les agrega -s.`,
        es: v => `${v} → ${v}es: termina en s, sh, ch, x u o, así que se agrega -es.`,
        ies: v => `${v} → ${conjugar(v).raiz}ies: consonante + y cambia a -ies.`,
        irr: () => 'have → has: es irregular.'
    };
    const SUJETOS = [{ t: 'I', ter: false }, { t: 'You', ter: false }, { t: 'She', ter: true }, { t: 'He', ter: true }, { t: 'My father', ter: true }, { t: 'We', ter: false }, { t: 'They', ter: false }];
    const VERBOS = [
        { b: 'work', c: 'in a hospital' }, { b: 'check', c: 'email every day' }, { b: 'watch', c: 'tutorials at night' },
        { b: 'fix', c: 'computers on weekends' }, { b: 'go', c: 'to class every day' }, { b: 'study', c: 'programming on Saturdays' },
        { b: 'play', c: 'soccer after school' }, { b: 'have', c: 'lunch at noon' }
    ];
    const cons = { s: 2, v: 5, reglas: new Set() };
    function pintarChips() {
        $('[data-sujetos]').innerHTML = SUJETOS.map((s, i) => `<button type="button" data-sujeto="${i}" aria-pressed="${i === cons.s}">${s.t}</button>`).join('');
        $('[data-verbos]').innerHTML = VERBOS.map((v, i) => `<button type="button" data-verbo="${i}" aria-pressed="${i === cons.v}">${v.b}</button>`).join('');
    }
    function pintarOracion(animarlo) {
        const s = SUJETOS[cons.s], v = VERBOS[cons.v], c = conjugar(v.b);
        $('[data-oracion]').innerHTML = `${s.t} ${verboHTML(c, s.ter)} ${v.c}.`;
        $$('[data-regla]').forEach(li => li.classList.toggle('activa', s.ter && li.dataset.regla === c.regla));
        $('[data-regla-chip]').textContent = s.ter ? EXPLICA[c.regla](v.b) : `Forma base: con ${s.t === 'I' ? 'I' : s.t.toLowerCase()} el verbo no cambia.`;
        if (animarlo) {
            animar('[data-oracion]', { scale: .94 }, { scale: 1, duration: .35, ease: 'back.out(3)' });
            if (s.ter) animar('[data-oracion] .sufijo', { y: -26, scale: 2.4, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .55, ease: 'back.out(2.5)' });
            cons.reglas.add(s.ter ? c.regla : 'base');
            if (s.ter && cons.reglas.size >= 3 && [...cons.reglas].filter(r => r !== 'base').length >= 3) abrirComprobacion('tercera');
        }
    }

    /* =====================================================
       3.3 EL AYUDANTE DO / DOES (del piloto)
       ===================================================== */
    const FRASES = [
        { suj: 'She', ter: true, verbo: 'study', resto: 'programming on Saturdays' },
        { suj: 'He', ter: true, verbo: 'go', resto: 'to class on Sundays' },
        { suj: 'I', ter: false, verbo: 'watch', resto: 'TV in the morning' },
        { suj: 'They', ter: false, verbo: 'play', resto: 'soccer after school' },
        { suj: 'My father', ter: true, verbo: 'work', resto: 'in a hospital' }
    ];
    const aux = { f: 0, modo: 'afirmativa', vistos: {} };
    const ESTRUCTURA = {
        afirmativa: 'Sujeto + <b>verbo</b> (con -s si es he, she, it) + complemento',
        negativa: 'Sujeto + <b>don\'t / doesn\'t</b> + verbo en forma base + complemento',
        pregunta: '<b>Do / Does</b> + sujeto + verbo en forma base + complemento + ?'
    };
    function tokensFrase() {
        const f = FRASES[aux.f], c = conjugar(f.verbo);
        const base = `<span class="palabra verbo-base" data-k="verbo">${f.verbo}</span>`;
        if (aux.modo === 'afirmativa') return `<span class="palabra" data-k="suj">${f.suj}</span><span class="palabra" data-k="verbo">${verboHTML(c, f.ter)}</span><span class="palabra" data-k="resto">${f.resto}.</span>`;
        if (aux.modo === 'negativa') return `<span class="palabra" data-k="suj">${f.suj}</span><span class="palabra aux" data-k="aux">${f.ter ? 'doesn\'t' : 'don\'t'}</span>${base}<span class="palabra" data-k="resto">${f.resto}.</span>`;
        const sujQ = f.suj === 'I' ? 'I' : f.suj.charAt(0).toLowerCase() + f.suj.slice(1);
        return `<span class="palabra aux" data-k="aux">${f.ter ? 'Does' : 'Do'}</span><span class="palabra" data-k="suj">${sujQ}</span>${base}<span class="palabra" data-k="resto">${f.resto}?</span>`;
    }
    function pintarAux(desde) {
        const caja = $('[data-oracion-viva]');
        const visible = !!caja.offsetParent;
        const antes = {};
        if (visible) $$('[data-k]', caja).forEach(el => { antes[el.dataset.k] = el.getBoundingClientRect(); });
        const suf = $('[data-k="verbo"] .sufijo', caja);
        const sufRect = visible && suf && suf.textContent ? suf.getBoundingClientRect() : null;
        caja.innerHTML = tokensFrase();
        $('[data-estructura]').innerHTML = ESTRUCTURA[aux.modo];
        if (!desde || !visible) return;
        // FLIP: cada palabra se desliza desde donde estaba
        $$('[data-k]', caja).forEach(el => {
            const a = antes[el.dataset.k], b = el.getBoundingClientRect();
            if (a) registrar(gsap.from(el, { x: a.left - b.left, y: a.top - b.top, duration: .6, ease: 'power3.inOut' }));
            else registrar(gsap.from(el, { scale: 0, opacity: 0, duration: .45, delay: .35, ease: 'back.out(2.4)' }));
        });
        // La -s viaja del verbo al ayudante does
        const f = FRASES[aux.f], destino = $('[data-k="aux"]', caja);
        if (f.ter && sufRect && destino && MOVIMIENTO) {
            const d = destino.getBoundingClientRect();
            const letra = document.createElement('span');
            letra.className = 'letra-viajera'; letra.textContent = 's';
            letra.style.left = sufRect.left + 'px'; letra.style.top = sufRect.top + 'px';
            document.body.appendChild(letra);
            registrar(gsap.timeline({ onComplete: () => letra.remove() })
                .to(letra, { y: -46, duration: .3, ease: 'power2.out' })
                .to(letra, { x: d.left + d.width * .55 - sufRect.left, y: d.top - sufRect.top, duration: .55, ease: 'power2.inOut' })
                .to(letra, { scale: 1.8, opacity: 0, duration: .25 }));
        }
    }
    function pintarFrases() {
        $('[data-frases]').innerHTML = FRASES.map((f, i) => { const c = conjugar(f.verbo); return `<button type="button" data-frase="${i}" aria-pressed="${i === aux.f}">${f.suj} ${f.ter ? c.raiz + c.ter : f.verbo} ${f.resto}.</button>`; }).join('');
    }
    function elegirFrase(boton) {
        aux.f = +boton.dataset.frase; aux.modo = 'afirmativa';
        $$('[data-frase]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === 'afirmativa')));
        pintarAux(false);
        animar('[data-oracion-viva]', { scale: .95 }, { scale: 1, duration: .3 });
    }
    function elegirModo(boton) {
        if (aux.modo === boton.dataset.modo) return;
        aux.modo = boton.dataset.modo;
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarAux(true);
        if (aux.modo !== 'afirmativa') {
            aux.vistos[`${aux.modo}-${FRASES[aux.f].ter ? 'does' : 'do'}`] = true;
            if (aux.vistos['negativa-does'] && aux.vistos['pregunta-does'] && (aux.vistos['negativa-do'] || aux.vistos['pregunta-do'])) abrirComprobacion('auxiliar');
        }
    }

    /* =====================================================
       3.4 PREGUNTAS CON WH-
       ===================================================== */
    const WH = [
        { q: 'Where do you study?', a: 'I study at the technical school in Montería.', wh: 'Where', es: '¿Dónde?' },
        { q: 'What time does she have lunch?', a: 'She has lunch at noon.', wh: 'What time', es: '¿A qué hora?' },
        { q: 'When do they play soccer?', a: 'They play soccer after school.', wh: 'When', es: '¿Cuándo?' },
        { q: 'What does he study on Saturdays?', a: 'He studies programming.', wh: 'What', es: '¿Qué?' },
        { q: 'How do you go to school?', a: 'I go to school by bus.', wh: 'How', es: '¿Cómo?' }
    ];
    const whVistas = new Set();
    function pintarWh() {
        $('[data-wh]').innerHTML = WH.map((w, i) => {
            const q = w.q.replace(w.wh, `<b class="wh">${w.wh}</b>`).replace(/\b(do|does)\b/, '<b class="aux-txt">$1</b>');
            return `<button type="button" class="pregunta-wh" data-wh-i="${i}"><span class="wh-es">${w.es}</span><span class="wh-q">${q}</span><span class="wh-a">${w.a}</span></button>`;
        }).join('');
    }
    function elegirWh(boton) {
        const i = +boton.dataset.whI, w = WH[i];
        boton.classList.add('abierta'); whVistas.add(i);
        voz.hablar(`${w.q} ${w.a}`, boton);
        animar($('.wh-a', boton), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: .35 });
        if (whVistas.size >= 4) abrirComprobacion('preguntas');
    }

    /* =====================================================
       3.5 ¿BIEN ESCRITA?
       ===================================================== */
    const ERRORES = [
        { t: 'She studies programming on Saturdays.', r: 0, exp: 'Correcta: she + studies.' },
        { t: 'She doesn\'t studies on Sundays.', r: 1, exp: 'Después de doesn\'t va el verbo base: She doesn\'t study.' },
        { t: 'Does he goes to class?', r: 1, exp: 'Con does el verbo va en base: Does he go to class?' },
        { t: 'They plays soccer after school.', r: 1, exp: '«They» va sin -s: They play.' },
        { t: 'We don\'t watch TV in the morning.', r: 0, exp: 'Correcta: we + don\'t + watch.' },
        { t: 'My father work in a hospital.', r: 1, exp: '«My father» es he: My father works.' }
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
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa el sujeto y dónde está la -s: en el verbo (afirmativa) o en does (negativa y pregunta).`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Ojo de editor! Una sola -s: en el verbo, o en does / doesn\'t.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar preguntas (Order the questions)
       ===================================================== */
    const ORDENAR = [
        ['Do', 'you', 'study', 'programming', 'at', 'night', '?'],
        ['Does', 'she', 'go', 'to', 'class', 'on', 'Mondays', '?'],
        ['Where', 'do', 'you', 'have', 'lunch', '?']
    ];
    const claveOrden = 'ova-simple-present-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: My Routine.');
    }
    function moverFicha(ficha) {
        const caso = ficha.closest('[data-orden]');
        const destino = ficha.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(ficha);
        caso.classList.remove('bien', 'mal');
        animar(ficha, { scale: .6 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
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
            retro('ordenar', true, '¡Preguntas perfectas! Auxiliar (o Wh- + auxiliar) + sujeto + verbo base. Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda: la pregunta empieza con Do / Does (o con Where + do).`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: My Routine (producción escrita del OVA anterior)
       ===================================================== */
    const claveRutina = 'ova-simple-present-rutina';
    const VERBOS_COMUNES = 'work|study|go|have|watch|play|check|wake|use|live|like|eat|do|take|brush|read|write|practice|clean|help|drink|fix|get|listen|ride|walk|start|finish|need|want|visit';
    const TERCERA = /\b(he|she|it|my (mother|father|sister|brother|friend|teacher|classmate|mom|dad)|[a-z]+ (works|studies|goes|has|watches|plays|checks|wakes|uses|lives|likes|eats|does|takes|brushes|reads|writes|practices|cleans|helps|drinks|fixes|gets|listens|rides|walks|starts|finishes|needs|wants|visits))\b/;
    function oracionesDe(t) { return (t.match(/[^.!?]+[.!?]?/g) || []).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 3); }
    function medirRutina() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const r = {
            oraciones: [oracionesDe(t).length, 6],
            tercera: [TERCERA.test(v) ? 1 : 0, 1],
            negativa: [/\b(don't|doesn't|do not|does not)\b/.test(v) ? 1 : 0, 1],
            pregunta: [/\b(do|does)\b[^.!?]*\?/.test(v) ? 1 : 0, 1]
        };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorRutina(v) {
        if (new RegExp(`\\b(doesn't|does not|don't|do not) (${VERBOS_COMUNES.replace(/\|/g, 's|')}s|studies|goes|has|watches|fixes|does|brushes|finishes)\\b`).test(v)) return 'Después de don\'t / doesn\'t va el verbo en forma base: She doesn\'t study.';
        const sinAdv = v.replace(/\b(always|usually|often|sometimes|rarely|never|also) /g, ''); // la -s de always no es del verbo
        if (/\bdoes (he|she|it|your [a-z]+|my [a-z]+) [a-z]+(s|es)\b/.test(sinAdv) && !/\bdoes (he|she|it|your [a-z]+|my [a-z]+) (use|close|guess|pass|miss|discuss|focus|access|express)\b/.test(sinAdv)) return 'En la pregunta con Does el verbo va en base: Does she study…?';
        if (new RegExp(`\\b(i|you|we|they) (${VERBOS_COMUNES.replace(/\|/g, 's|')}s|studies|goes|watches|fixes|does|brushes|finishes)\\b`).test(v)) return 'Con I, you, we, they el verbo va sin -s: I study, they go.';
        if (/(^|[.!?]\s*)((what|where|when|why|how|who|what time|how often) )?do (he|she|it)\b/.test(v)) return 'Con he / she / it se pregunta con Does: Does she study…?';
        if (/\b(he|she|it) (don't|do not)\b/.test(v)) return 'Con he / she / it se niega con doesn\'t.';
        // «My father and my mother work» y «can she read» van sin -s
        if (/(?<!\b(do|does|doesn't|does not|can|can't|will) )(?<!(\b(my [a-z]+|i|you|he|she|we|they)|(^|[.!?]\s*)[a-záéíóúñ]+) and )\b(he|she|my (mother|father|sister|brother|friend|teacher|mom|dad)) (work|study|go|have|watch|play|check|wake|use|live|like|eat|take|read|write|practice)\b/.test(v)) return 'Con he / she (o my mother, my father…) el verbo lleva -s: she works, he goes, she has.';
        return '';
    }
    function revisarRutina(boton) {
        const r = medirRutina(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres preguntas (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 6 oraciones', tercera: 'cuenta algo de otra persona (My sister studies…)', negativa: 'incluye una negativa con don\'t o doesn\'t', pregunta: 'incluye una pregunta con Do o Does y signo ?' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorRutina(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'cronista', 40, boton);
        retro('m3', true, nueva ? '¡My Routine está lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarRutina(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveRutina, e.target.value); } catch { /* sin almacenamiento */ }
        medirRutina();
    });
    function cargarRutina() {
        try { $('[data-rutina]').value = localStorage.getItem(claveRutina) || ''; } catch { /* sin almacenamiento */ }
        medirRutina();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: 10 de las preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Elige la afirmativa correcta:', opciones: ['He goes to class.', 'He go to class.', 'He going to class.', 'He is go to class.'], correcta: 0,
            bien: 'Correcto: he + goes.', mal: 'Tercera persona: goes.', objetivo: 'o2' },
        { pregunta: 'Elige la negativa correcta:', opciones: ['She doesn\'t study.', 'She don\'t study.', 'She doesn\'t studies.', 'She not study.'], correcta: 0,
            bien: 'Correcto: doesn\'t + verbo base.', mal: 'Con she se usa doesn\'t, y el verbo va en forma base.', objetivo: 'o3' },
        { pregunta: 'Elige la pregunta correcta:', opciones: ['Does she study?', 'Do she study?', 'Does she studies?', 'She does study?'], correcta: 0,
            bien: 'Correcto: Does + sujeto + verbo base.', mal: 'Does + sujeto + verbo base.', objetivo: 'o4' },
        { pregunta: 'Completa: He ___ lunch at noon.', opciones: ['has', 'have', 'having', 'haves'], correcta: 0,
            bien: 'Correcto: have → has.', mal: 'Con he / she / it: has.', objetivo: 'o2' },
        { pregunta: 'Traduce: «¿Dónde estudias?»', opciones: ['Where do you study?', 'Where you study?', 'Where are you study?', 'Where does you study?'], correcta: 0,
            bien: 'Correcto: Wh- + do + you + verbo base.', mal: 'Wh- + do + you + verbo base.', objetivo: 'o4' },
        { pregunta: 'Elige la negativa correcta:', opciones: ['We don\'t go to class.', 'We doesn\'t go to class.', 'We not go to class.', 'We doesn\'t goes to class.'], correcta: 0,
            bien: 'Correcto: we + don\'t.', mal: 'We → don\'t + verbo base.', objetivo: 'o3' },
        { pregunta: 'Completa: She ___ programming videos at night.', opciones: ['watches', 'watch', 'watchs', 'is watch'], correcta: 0,
            bien: 'Correcto: termina en ch, así que se agrega -es.', mal: 'Después de ch se agrega -es: watches.', objetivo: 'o2' },
        { pregunta: '¿Para qué se usa el Simple Present?', opciones: ['Para hablar de rutinas, hábitos y hechos de la vida diaria', 'Para hablar de lo que pasa en este momento', 'Para contar acciones terminadas en el pasado', 'Para hablar de planes futuros'], correcta: 0,
            bien: 'Correcto: rutinas, hábitos y hechos: I study every day.', mal: 'Piensa en I study every day: ¿es algo de ahora mismo o algo habitual?', objetivo: 'o1' },
        { pregunta: 'He ___ go to class on Sundays.', respuesta: ['doesn\'t', 'does not'],
            bien: 'Correcto: he + doesn\'t + verbo base.', mal: 'He → doesn\'t + verbo base.', objetivo: 'o3' },
        { pregunta: 'Elige la oración con el adverbio de frecuencia bien ubicado:', opciones: ['She sometimes checks her email.', 'She checks sometimes her email.', 'She sometimes check her email.', 'She is sometimes check her email.'], correcta: 0,
            bien: 'Correcto: el adverbio va antes del verbo, y con she el verbo lleva -s.', mal: 'El adverbio va antes del verbo principal, y con she el verbo lleva -s.', objetivo: 'o5' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        tercera: { p: 'She _____ computers on weekends. (fix)', o: ['fixes', 'fixs', 'fix'],
            exp: 'fix termina en x, así que con she se agrega -es: fixes.', pista: 'Con she el verbo cambia. Elige fix en el constructor y mira la regla.' },
        auxiliar: { p: 'La negativa de «He goes to class» es:', o: ['He doesn\'t go to class.', 'He doesn\'t goes to class.', 'He don\'t go to class.'],
            exp: 'doesn\'t ya lleva la -s; el verbo queda en forma base: go.', pista: 'Con he el ayudante es does, y la -s va una sola vez.' },
        preguntas: { p: '¿Qué pregunta se responde con <b>At noon</b>?', o: ['What time does she have lunch?', 'Where does she have lunch?', 'Who does she have lunch with?'],
            exp: 'What time pregunta la hora: at noon, al mediodía.', pista: 'At noon es una hora. ¿Qué palabra pregunta la hora?' }
    };
    function pintarComprobaciones() {
        $$('[data-comprobar]').forEach(caja => {
            caja.hidden = !!estado.descubrimientos[caja.dataset.comprobar];
            caja.innerHTML = `<p class="nota-mini">${I('search')} Explora la lámina: al terminar, aquí aparece una pregunta que suma 10 XP.</p>`;
        });
    }
    function abrirComprobacion(id) {
        const caja = $(`[data-comprobar="${id}"]`), d = COMPROBAR[id];
        if (caja.hidden || $('.fila-ej', caja)) return;
        caja.innerHTML = `<div class="fila-ej"><span>${d.p}</span><div>${mezclar(d.o.map((o, i) => i)).map(i => `<button type="button" data-comp="${i}">${d.o[i]}</button>`).join('')}</div></div>`;
    }
    function responderComprobacion(boton) {
        const caja = boton.closest('[data-comprobar]'), id = caja.dataset.comprobar, d = COMPROBAR[id], fila = $('.fila-ej', caja);
        const ok = boton.dataset.comp === '0';
        $$('button', fila).forEach(b => { b.classList.remove('mal'); if (ok) b.disabled = true; });
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ${d.pista}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderComprobacion(b);
        if (b.dataset.uso) return elegirUso(b);
        if (b.hasAttribute('data-oir-oracion')) return voz.hablar(textoDe($('[data-oracion]')), b);
        if (b.hasAttribute('data-oir-viva')) return voz.hablar(textoDe($('[data-oracion-viva]')), b);
        if (b.dataset.sujeto !== undefined) { cons.s = +b.dataset.sujeto; pintarChips(); return pintarOracion(true); }
        if (b.dataset.verbo !== undefined) { cons.v = +b.dataset.verbo; pintarChips(); return pintarOracion(true); }
        if (b.dataset.frase !== undefined) return elegirFrase(b);
        if (b.dataset.modo) return elegirModo(b);
        if (b.dataset.whI !== undefined) return elegirWh(b);
        if (b.dataset.err !== undefined) return elegirError(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            constructor: () => pintarOracion(false),
            auxiliar: () => pintarAux(false)
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarRutina, 'copiar-rutina': copiarRutina },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarComprobaciones(); pintarUsos(); pintarChips(); pintarOracion(false); pintarFrases(); pintarAux(false); pintarWh(); pintarErrores(); pintarOrdenar(); cargarRutina(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya usas el Simple Present con seguridad.' }
        }
    });

    /* Misiones por casos: al fallar, la pista del caso reemplaza la cuenta que escribe
       el motor (este oyente se registra después del suyo). */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'), caso = b && b.closest('[data-pista]');
        if (!caso || !b.classList.contains('mal')) return;
        $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`).innerHTML = `${I('lightbulb')} ${caso.dataset.pista}`;
    });
})();
