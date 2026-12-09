/* =========================================================
   Piloto OVA en diapositivas · Familia Idiomas
   "Simple Present" (Inglés I, unidad 1)
   Reveal.js (diapositivas) + GSAP (animación) + íconos Lucide.
   La pronunciación usa la voz en inglés del navegador: es el modelo
   de pronunciación de cada ejemplo (como en el OVA original), no la
   lectura de la página, que sigue a cargo de elens.js.
   ========================================================= */
(() => {
    'use strict';

    /* =====================================================
       MOTOR COMÚN (comun/motor.js): progreso, XP, insignias,
       navegación, modo celular y evaluación
       ===================================================== */
    const ova = OVA.crear({
        clave: 'piloto-simple-present-v1',
        xpMax: 140,
        // Ojo: no usar 'constructor' como id: existe en todo objeto de JavaScript
        descubrimientos: ['tercera', 'oraciones', 'auxiliar', 'frecuencia'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;
    // Compara ignorando mayúsculas y el tipo de apóstrofo (’ o ')
    const norm = ova.normalizar;

    /* =====================================================
       PRONUNCIACIÓN (voz en inglés del navegador)
       ===================================================== */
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
    // Las oraciones armadas son <span class="palabra"> pegados (sin espacios en el HTML):
    // si se leyera textContent, la voz diría «Shedoesn'tdrink». Se unen palabra por palabra.
    const textoDe = el => {
        const palabras = $$('.palabra', el).filter(p => !p.parentElement.closest('.palabra'));
        return (palabras.length ? palabras.map(p => p.textContent).join(' ') : el.textContent).replace(/\s+/g, ' ').trim();
    };

    /* =====================================================
       GRAMÁTICA: tercera persona del singular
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

    /* =====================================================
       ANIMACIONES POR DIAPOSITIVA
       ===================================================== */
    function animPortada(slide) {
        registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }));
    }

    /* ---------- 3.1 La historieta ---------- */
    const DIA = [
        { hora: '6:00 a.m.', icono: 'alarm-clock', verbo: 'wake', resto: 'up at 6:00 a.m.' },
        { hora: '6:30 a.m.', icono: 'mail', verbo: 'check', resto: 'my email every morning.', restoElla: 'her email every morning.' },
        { hora: '7:00 a.m.', icono: 'bus', verbo: 'go', resto: 'to school by bus.' },
        { hora: '12:00 m.', icono: 'utensils', verbo: 'have', resto: 'lunch at noon.' },
        { hora: 'Saturday', icono: 'laptop', verbo: 'study', resto: 'programming on Saturdays.' },
        { hora: '9:00 p.m.', icono: 'moon', verbo: 'watch', resto: 'tutorials at night.' }
    ];
    let persona = 'yo';
    function pintarTira(animar) {
        const ella = persona === 'ella';
        $('[data-tira]').innerHTML = DIA.map((d, i) => {
            const c = conjugar(d.verbo);
            return `<div class="vineta" data-vineta="${i}"><span class="vineta-hora">${d.hora}</span>
                <button type="button" class="oir" data-oir-vineta="${i}" aria-label="Escuchar">${I('volume-2')}</button>
                <span class="vineta-escena">${I(d.icono)}</span>
                <span class="globo">${ella ? 'She' : 'I'} ${verboHTML(c, ella)} ${ella && d.restoElla ? d.restoElla : d.resto}</span></div>`;
        }).join('');
        if (animar && ella) registrar(gsap.fromTo($$('[data-tira] .sufijo'), { y: -24, scale: 2.2, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .55, stagger: .12, ease: 'back.out(2.5)' }));
        $('[data-tira-nota]').innerHTML = ella
            ? 'Con <b>he, she, it</b> el verbo cambia: <b>-s</b> (wakes, checks), <b>-es</b> (goes, watches), <b>-ies</b> (studies) o es irregular (<b>has</b>).'
            : 'Con <b>I, you, we, they</b> el verbo va en su forma base. Ahora cambia a «She…» y mira los verbos.';
    }
    function animHistorieta(slide) {
        pintarTira(false);
        registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .1, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }));
    }
    function cambiarPersona(boton) {
        persona = boton.dataset.persona;
        $$('[data-persona]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarTira(true);
        if (persona === 'ella') descubrir('tercera', boton);
    }

    /* ---------- 3.2 Constructor ---------- */
    const SUJETOS = [{ t: 'I', ter: false }, { t: 'You', ter: false }, { t: 'She', ter: true }, { t: 'He', ter: true }, { t: 'My father', ter: true }, { t: 'We', ter: false }, { t: 'They', ter: false }];
    const VERBOS = [
        { b: 'work', c: 'in a hospital' }, { b: 'check', c: 'the server logs' }, { b: 'watch', c: 'tutorials at night' },
        { b: 'fix', c: 'computers on weekends' }, { b: 'go', c: 'to class every day' }, { b: 'study', c: 'programming on Saturdays' },
        { b: 'play', c: 'soccer after school' }, { b: 'have', c: 'lunch at noon' }
    ];
    const cons = { s: 2, v: 5, reglas: new Set() };
    function pintarChips() {
        $('[data-sujetos]').innerHTML = SUJETOS.map((s, i) => `<button type="button" data-sujeto="${i}" aria-pressed="${i === cons.s}">${s.t}</button>`).join('');
        $('[data-verbos]').innerHTML = VERBOS.map((v, i) => `<button type="button" data-verbo="${i}" aria-pressed="${i === cons.v}">${v.b}</button>`).join('');
    }
    function pintarOracion(animar) {
        const s = SUJETOS[cons.s], v = VERBOS[cons.v], c = conjugar(v.b);
        $('[data-oracion]').innerHTML = `${s.t} ${verboHTML(c, s.ter)} ${v.c}.`;
        $$('[data-regla]').forEach(li => li.classList.toggle('activa', s.ter && li.dataset.regla === c.regla));
        $('[data-regla-chip]').textContent = s.ter ? EXPLICA[c.regla](v.b) : `Forma base: con ${s.t === 'I' ? 'I' : s.t.toLowerCase()} el verbo no cambia.`;
        if (animar) {
            registrar(gsap.fromTo('[data-oracion]', { scale: .94 }, { scale: 1, duration: .35, ease: 'back.out(3)' }));
            if (s.ter) registrar(gsap.fromTo('[data-oracion] .sufijo', { y: -26, scale: 2.4, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .55, ease: 'back.out(2.5)' }));
        }
        if (s.ter) { cons.reglas.add(c.regla); if (cons.reglas.size >= 3) descubrir('oraciones', $('[data-regla-chip]')); }
    }

    /* ---------- 3.3 El ayudante do / does ---------- */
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
        const suj = f.suj === 'I' ? 'I' : f.suj;
        const base = `<span class="palabra verbo-base" data-k="verbo">${f.verbo}</span>`;
        if (aux.modo === 'afirmativa') return `<span class="palabra" data-k="suj">${suj}</span><span class="palabra" data-k="verbo">${verboHTML(c, f.ter)}</span><span class="palabra" data-k="resto">${f.resto}.</span>`;
        if (aux.modo === 'negativa') return `<span class="palabra" data-k="suj">${suj}</span><span class="palabra aux" data-k="aux">${f.ter ? 'doesn\'t' : 'don\'t'}</span>${base}<span class="palabra" data-k="resto">${f.resto}.</span>`;
        const sujQ = suj === 'I' ? 'I' : suj.charAt(0).toLowerCase() + suj.slice(1);
        return `<span class="palabra aux" data-k="aux">${f.ter ? 'Does' : 'Do'}</span><span class="palabra" data-k="suj">${sujQ}</span>${base}<span class="palabra" data-k="resto">${f.resto}?</span>`;
    }
    function pintarAux(desde) {
        const caja = $('[data-oracion-viva]');
        const antes = {};
        $$('[data-k]', caja).forEach(el => { antes[el.dataset.k] = el.getBoundingClientRect(); });
        const suf = $('[data-k="verbo"] .sufijo', caja);
        const sufRect = suf && suf.textContent ? suf.getBoundingClientRect() : null;
        caja.innerHTML = tokensFrase();
        $('[data-estructura]').innerHTML = ESTRUCTURA[aux.modo];
        if (!desde) return;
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
    function elegirFrase(boton) {
        aux.f = +boton.dataset.frase; aux.modo = 'afirmativa';
        $$('[data-frase]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === 'afirmativa')));
        pintarAux(false);
        registrar(gsap.fromTo('[data-oracion-viva]', { scale: .95 }, { scale: 1, duration: .3 }));
    }
    function elegirModo(boton) {
        if (aux.modo === boton.dataset.modo) return;
        aux.modo = boton.dataset.modo;
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarAux(true);
        if (FRASES[aux.f].ter && aux.modo !== 'afirmativa') {
            aux.vistos[aux.modo] = true;
            if (aux.vistos.negativa && aux.vistos.pregunta) descubrir('auxiliar', boton);
        }
    }
    function animAuxiliar() { pintarAux(false); }

    /* ---------- 3.4 Adverbios de frecuencia ---------- */
    const ADVERBIOS = ['never', 'rarely', 'sometimes', 'often', 'usually', 'always'];
    const PORCENTAJE = [0, 10, 50, 70, 90, 100];
    const frec = { vistos: new Set([2]) };
    function pintarFrecuencia(i, animar) {
        $('[data-escala-relleno]').style.width = Math.max(2, PORCENTAJE[i]) + '%';
        $$('.escala-marcas li').forEach((li, k) => li.classList.toggle('activa', k === i));
        $('[data-frase-frecuencia]').innerHTML = `Sofía <span class="adverbio">${ADVERBIOS[i]}</span> checks her email before class.`;
        if (animar) registrar(gsap.fromTo('[data-frase-frecuencia] .adverbio', { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' }));
        frec.vistos.add(i);
        if (frec.vistos.size >= 4) descubrir('frecuencia', $('[data-frase-frecuencia]'));
    }

    /* =====================================================
       MISIONES (las cuatro actividades del OVA original)
       ===================================================== */
    // Misión 1: clasificar
    const CLASIFICAR = [
        { t: 'I wake up at 6:00 a.m. to get ready for school.', r: 'afirmativa' },
        { t: "She doesn't go to school on Saturdays because she studies programming.", r: 'negativa' },
        { t: 'Do you check your email before starting class?', r: 'pregunta' },
        { t: 'My classmates use the computer in the afternoon.', r: 'afirmativa' },
        { t: "We don't play video games during the programming lesson.", r: 'negativa' },
        { t: 'Does he study programming every Saturday morning?', r: 'pregunta' },
        { t: 'They usually have lunch at school after English class.', r: 'afirmativa' }
    ];
    // Misión 2: verdadero o falso
    const VF = [
        { t: 'Con he/she/it el verbo lleva -s (o -es/-ies).', r: true, exp: 'Ej.: She studies, He goes.' },
        { t: 'Para negar con she se usa "don\'t".', r: false, exp: 'Se usa "doesn\'t" + verbo base.' },
        { t: 'Las preguntas con you usan "Does".', r: false, exp: 'Con you → Do you…?' },
        { t: 'Con doesn\'t el verbo va con -s.', r: false, exp: 'Nunca: siempre va en forma base.' }
    ];
    // Misión 3: completar
    const HUECOS = [
        { t: '___ you study programming in the evening?', r: 'Do' },
        { t: 'He ___ go to class on Sundays.', r: "doesn't" },
        { t: 'She ___ check email at night.', r: "doesn't" },
        { t: '___ she live in Lorica?', r: 'Does' },
        { t: 'We ___ ride a motorbike to class.', r: "don't" }
    ];
    // Misión 4: ordenar
    const ORDENAR = [
        ['Do', 'you', 'study', 'programming', 'at', 'night', '?'],
        ['Does', 'she', 'go', 'to', 'class', 'on', 'Mondays', '?'],
        ['Where', 'do', 'you', 'have', 'lunch', '?']
    ];

    function filaOpciones(contenedor, datos, opciones, etiqueta) {
        contenedor.innerHTML = datos.map((d, i) => `<div class="fila-ej" data-fila="${i}"><span>${etiqueta(d)}</span><div>${opciones.map(o => `<button type="button" data-elige="${o.v}">${o.t}</button>`).join('')}</div></div>`).join('');
    }
    function pintarMisiones() {
        filaOpciones($('[data-clasifica]'), CLASIFICAR, [{ v: 'afirmativa', t: 'Afirmativa' }, { v: 'negativa', t: 'Negativa' }, { v: 'pregunta', t: 'Pregunta' }], d => d.t);
        filaOpciones($('[data-vf]'), VF, [{ v: 'true', t: 'V' }, { v: 'false', t: 'F' }], d => `<span style="font-family:Poppins,sans-serif;font-size:18px">${d.t}</span>`);
        filaOpciones($('[data-huecos]'), HUECOS, [{ v: 'do', t: 'do' }, { v: 'does', t: 'does' }, { v: "don't", t: "don't" }, { v: "doesn't", t: "doesn't" }], d => d.t.replace('___', '<b data-hueco>____</b>'));
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        cargarEscritura();
    }
    const MISION_FILAS = {
        clasifica: { datos: CLASIFICAR, id: 'm1', insignia: 'organizador', xp: 25, ok: d => d.r, fin: '¡Todas clasificadas! Afirmativa: sujeto + verbo · Negativa: don\'t/doesn\'t · Pregunta: Do/Does al inicio.' },
        vf: { datos: VF, id: 'm2', insignia: 'detective', xp: 20, ok: d => String(d.r), fin: '¡Buen ojo! Ya conoces las reglas clave del Simple Present.' },
        huecos: { datos: HUECOS, id: 'm3', insignia: 'ayudante', xp: 25, ok: d => norm(d.r), fin: '¡Dominas a los ayudantes! Do/Does para preguntar; don\'t/doesn\'t para negar.' }
    };
    function elegirOpcion(boton) {
        const fila = boton.closest('[data-fila]'), grupo = boton.closest('[data-clasifica],[data-vf],[data-huecos]');
        const tipo = grupo.hasAttribute('data-clasifica') ? 'clasifica' : grupo.hasAttribute('data-vf') ? 'vf' : 'huecos';
        const cfg = MISION_FILAS[tipo], d = cfg.datos[+fila.dataset.fila];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = norm(boton.dataset.elige) === cfg.ok(d);
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (tipo === 'vf') {
            let ex = $('.explica', fila);
            if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
            ex.textContent = (ok ? 'Correcto. ' : 'Revisa. ') + d.exp;
        }
        if (tipo === 'huecos' && ok) { const h = $('[data-hueco]', fila); h.textContent = /^___/.test(d.t) ? d.r : d.r.toLowerCase(); gsap.from(h, { scale: 1.6, duration: .4, ease: 'back.out(3)' }); }
        if (ok) gsap.fromTo(fila, { scale: 1.02 }, { scale: 1, duration: .3 });
        else gsap.fromTo(fila, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const total = cfg.datos.length, bien = $$('.fila-ej.bien', grupo).length;
        if (bien === total) {
            const nueva = completarMision(cfg.id, cfg.insignia, cfg.xp, boton);
            retro(cfg.id, true, nueva ? cfg.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(cfg.id, ok, `${bien} de ${total} correctas.`);
    }
    function moverFicha(ficha) {
        const caso = ficha.closest('[data-orden]');
        const destino = ficha.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(ficha);
        caso.classList.remove('bien', 'mal');
        gsap.from(ficha, { scale: .6, duration: .3, ease: 'back.out(3)' });
    }
    function mision4(boton) {
        let bien = 0;
        $$('[data-orden]').forEach(caso => {
            const armada = $$('[data-armado] button', caso).map(b => b.textContent).join(' ');
            const ok = armada === ORDENAR[+caso.dataset.orden].join(' ');
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            const nueva = completarMision('m4', 'preguntas', 30, boton);
            retro('m4', true, nueva ? '¡Preguntas perfectas! Auxiliar (o Wh- + auxiliar) + sujeto + verbo base.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m4', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda: la pregunta empieza con Do/Does (o con Where + do).`);
    }

    /* ---------- Reto escrito: My Routine ---------- */
    const CLAVE_TEXTO = 'piloto-simple-present-texto';
    function contarOraciones() {
        const t = $('[data-escritura]').value;
        const n = (t.match(/[^.!?]+[.!?]/g) || []).filter(s => s.trim().length > 2).length;
        $('[data-conteo]').textContent = `${n} ${n === 1 ? 'oración' : 'oraciones'}${n >= 8 ? ' · ¡listo para entregar!' : ' · meta: 8 a 10'}`;
    }
    function cargarEscritura() {
        try { $('[data-escritura]').value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        contarOraciones();
    }
    function copiarTexto(boton) {
        const t = $('[data-escritura]').value;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = `${I('copy')} Copiar texto`; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => { $('[data-escritura]').select(); });
        else { $('[data-escritura]').select(); }
    }

    /* =====================================================
       EVALUACIÓN (las 18 preguntas del OVA original)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Elige la afirmativa correcta:', opciones: ['He go to class.', 'He goes to class.', 'He going to class.', 'He is go to class.'], correcta: 1, bien: 'Correcto.', mal: 'Tercera persona: goes.' },
        { pregunta: 'Negativa correcta:', opciones: ['She don\'t study.', 'She doesn\'t study.', 'She doesn\'t studies.', 'She not study.'], correcta: 1, bien: 'Bien.', mal: 'Con doesn\'t el verbo va en forma base.' },
        { pregunta: 'Pregunta Yes/No correcta:', opciones: ['Do she study?', 'Does she study?', 'Does she studies?', 'She does study?'], correcta: 1, bien: 'Exacto.', mal: 'Does + sujeto + verbo base.' },
        { pregunta: 'Completa: They ___ programming at night.', opciones: ['study', 'studies', 'is study', 'are study'], correcta: 0, bien: 'Correcto.', mal: 'They + verbo base.' },
        { pregunta: 'Completa: He ___ lunch at noon.', opciones: ['have', 'has', 'having', 'haves'], correcta: 1, bien: 'Muy bien.', mal: 'He/She/It → has.' },
        { pregunta: 'Traduce: «¿Dónde estudias?»', opciones: ['Where do you study?', 'Where you study?', 'Where are you study?', 'Where does you study?'], correcta: 0, bien: 'Correcto.', mal: 'Wh- + do + you.' },
        { pregunta: 'Selecciona la negativa correcta:', opciones: ['We doesn\'t go to class.', 'We don\'t go to class.', 'We not go to class.', 'We doesn\'t goes to class.'], correcta: 1, bien: 'Bien.', mal: 'We → don\'t.' },
        { pregunta: 'Interrogativa correcta para Berástegui:', opciones: ['Does he go to class in Berástegui?', 'Do he go to class in Berástegui?', 'Does he goes to class in Berástegui?', 'He does go to class in Berástegui?'], correcta: 0, bien: 'Perfecto.', mal: 'Does + go (base).' },
        { pregunta: 'Completa: She ___ programming videos at night.', opciones: ['watch', 'watches', 'watchs', 'is watch'], correcta: 1, bien: 'Correcto.', mal: 'Después de ch se agrega -es.' },
        { pregunta: 'Traduce: «Nosotros no estudiamos los domingos.»', opciones: ['We don\'t study on Sundays.', 'We doesn\'t study on Sundays.', 'We not study on Sundays.', 'We do not studies on Sundays.'], correcta: 0, bien: 'Muy bien.', mal: 'We → don\'t + base.' },
        { pregunta: 'Elige la mejor opción:', opciones: ['I studies programming.', 'I study programming.', 'I study programmings.', 'I am study programming.'], correcta: 1, bien: 'Correcto.', mal: 'I + forma base.' },
        { pregunta: 'Traduce: «¿A qué hora almuerzas?»', opciones: ['What time you have lunch?', 'What time do you have lunch?', 'At what time do you has lunch?', 'When do you has lunch?'], correcta: 1, bien: 'Bien.', mal: 'Do you have (no has).' },
        { pregunta: '___ you check email at night?', respuesta: 'Do', bien: 'Correcto.', mal: 'Con you: Do.' },
        { pregunta: 'He ___ go to class on Sundays.', respuesta: 'doesn\'t', bien: 'Bien.', mal: 'He → doesn\'t + base.' },
        { pregunta: '___ she study in Lorica?', respuesta: 'Does', bien: 'Perfecto.', mal: 'She → Does.' },
        { pregunta: 'We ___ wake up at 6 a.m.', respuesta: 'don\'t', bien: 'Correcto.', mal: 'We → don\'t.' },
        { pregunta: 'She ___ lunch at noon.', respuesta: 'has', bien: 'Exacto.', mal: 'She → has.' },
        { pregunta: 'Selecciona la opción natural:', opciones: ['Do you study programming at night?', 'Are you study programming at night?', 'You study programming at night do?', 'Do you studies programming at night?'], correcta: 0, bien: 'Excelente.', mal: 'Do + you + base.' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.oirVineta !== undefined) return voz.hablar(textoDe($('.globo', b.closest('.vineta'))), b);
        if (b.hasAttribute('data-oir-oracion')) return voz.hablar(textoDe($('[data-oracion]')), b);
        if (b.hasAttribute('data-oir-viva')) return voz.hablar(textoDe($('[data-oracion-viva]')), b);
        if (b.hasAttribute('data-oir-frecuencia')) return voz.hablar(textoDe($('[data-frase-frecuencia]')).replace('Sofía', 'Sofia'), b);
        if (b.dataset.persona) return cambiarPersona(b);
        if (b.dataset.sujeto !== undefined) { cons.s = +b.dataset.sujeto; pintarChips(); return pintarOracion(true); }
        if (b.dataset.verbo !== undefined) { cons.v = +b.dataset.verbo; pintarChips(); return pintarOracion(true); }
        if (b.dataset.frase !== undefined) return elegirFrase(b);
        if (b.dataset.modo) return elegirModo(b);
        if (b.dataset.elige) return elegirOpcion(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }
    document.addEventListener('input', e => {
        if (e.target.hasAttribute('data-frecuencia')) pintarFrecuencia(+e.target.value, true);
        if (e.target.hasAttribute('data-escritura')) { try { localStorage.setItem(CLAVE_TEXTO, e.target.value); } catch { /* sin almacenamiento */ } contarOraciones(); }
    });

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        animaciones: {
            portada: animPortada,
            historieta: animHistorieta,
            constructor: () => pintarOracion(false),
            auxiliar: animAuxiliar,
            frecuencia: () => pintarFrecuencia(+$('[data-frecuencia]').value, false)
        },
        acciones: { m4: mision4, copiar: copiarTexto },
        alClic,
        // Al cambiar de diapositiva se calla la voz
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarMisiones(); pintarChips(); pintarTira(false);
            $('[data-frases]').innerHTML = FRASES.map((f, i) => { const c = conjugar(f.verbo); return `<button type="button" data-frase="${i}" aria-pressed="${i === 0}">${f.suj} ${f.ter ? c.raiz + c.ter : f.verbo} ${f.resto}.</button>`; }).join('');
            pintarAux(false); pintarOracion(false); pintarFrecuencia(2, false);
        },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: 'Great job! Ya usas el Simple Present con seguridad.' }
        }
    });
})();
