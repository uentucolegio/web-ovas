/* =========================================================
   OVA Greetings, Introductions and Personal Information · Familia Idiomas
   (Inglés I tecnólogo, unidad 1). Migrado del formato anterior: contenido,
   estaciones de exploración, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-greetings-introductions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                              // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['expresiones', 'registro', 'charla', 'info', 'errores'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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

    /* =====================================================
       3.1 GREETINGS, HOW ARE YOU? Y FAREWELLS (infografía del OVA anterior)
       Cada expresión: [texto, registro, cuándo se usa]
       ===================================================== */
    const MOMENTOS = [
        { n: 'Greetings', ico: 'message-circle', items: [
            ['Good morning.', 'Formal', 'en la mañana, con profesores o en una entrevista'],
            ['Good afternoon.', 'Formal', 'en la tarde, en situaciones formales'],
            ['Good evening.', 'Formal', 'en la noche, al llegar (no al despedirse)'],
            ['Hello!', 'Neutral', 'sirve en casi cualquier situación'],
            ['Hi!', 'Informal', 'con compañeros y amigos'],
            ['Hey!', 'Informal', 'con amigos que ya conoces bien'],
            ['Yo!', 'Muy informal', 'solo entre amigos muy cercanos']
        ] },
        { n: 'How are you?', ico: 'circle-help', items: [
            ['How are you?', 'Neutral', 'la pregunta más común después de saludar'],
            ['How are you doing?', 'Neutral', 'otra forma de preguntar cómo estás'],
            ['How\'s it going?', 'Informal', 'con compañeros y amigos'],
            ['What\'s up?', 'Informal', 'se responde con Not much o Nothing much'],
            ['Very well, thank you. And you?', 'Respuesta', 'formal: respondes y devuelves la pregunta'],
            ['Fine, thanks.', 'Respuesta', 'corta y amable'],
            ['Pretty good.', 'Respuesta', 'informal: bastante bien'],
            ['Not much.', 'Respuesta', 'respuesta a What\'s up?']
        ] },
        { n: 'Introductions', ico: 'user-round', items: [
            ['This is my classmate, Laura.', 'Neutral', 'para presentar a un compañero o amigo'],
            ['This is Juan. He studies Software Development.', 'Neutral', 'para presentar a alguien y decir qué estudia'],
            ['I\'d like you to meet Professor Smith.', 'Formal', 'para presentar a un profesor o a un jefe'],
            ['Nice to meet you, too.', 'Neutral', 'para responder cuando te presentan a alguien']
        ] },
        { n: 'Farewells', ico: 'users', items: [
            ['It was a pleasure meeting you.', 'Formal', 'para cerrar una conversación formal'],
            ['Have a nice day.', 'Formal', 'despedida cortés en cualquier momento'],
            ['Good night.', 'Neutral', 'solo para despedirse en la noche'],
            ['Goodbye.', 'Neutral', 'despedida general'],
            ['See you later!', 'Informal', 'cuando vas a ver a la persona otra vez'],
            ['Take care!', 'Informal', 'despedida amistosa: cuídate']
        ] }
    ];
    const vistaExp = { m: 0, momentos: new Set([0]), oidas: new Set() };
    function pintarExpresiones() {
        $('[data-momentos]').innerHTML = MOMENTOS.map((m, i) => `<button type="button" data-momento="${i}" aria-pressed="${i === vistaExp.m}">${I(m.ico)} ${m.n}</button>`).join('');
        $('[data-lista-expresiones]').innerHTML = MOMENTOS[vistaExp.m].items.map(([t], k) => {
            const id = `${vistaExp.m}-${k}`;
            return `<button type="button" data-expresion="${id}" class="${vistaExp.oidas.has(id) ? 'oido' : ''}">${t}</button>`;
        }).join('');
    }
    function tocarMomento(boton) {
        vistaExp.m = +boton.dataset.momento; vistaExp.momentos.add(vistaExp.m);
        pintarExpresiones();
        animar($$('[data-lista-expresiones] button'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .04, ease: 'power2.out' });
        revisarExpresiones(boton);
    }
    function tocarExpresion(boton) {
        const [m, k] = boton.dataset.expresion.split('-').map(Number), [t, reg, uso] = MOMENTOS[m].items[k];
        vistaExp.oidas.add(boton.dataset.expresion); boton.classList.add('oido');
        $('[data-registro]').innerHTML = `<b>${t}</b> · ${reg}: ${uso}.`;
        voz.hablar(t, boton);
        revisarExpresiones(boton);
    }
    function revisarExpresiones(boton) {
        if (vistaExp.momentos.size === MOMENTOS.length && vistaExp.oidas.size >= 8) abrirMini('expresiones');
    }

    /* =====================================================
       3.2 FORMAL OR INFORMAL? (la clasificación del OVA anterior)
       ===================================================== */
    const REGISTRO = [
        { t: 'Good afternoon, Professor Smith.', r: 'formal' },
        { t: 'Hey! What\'s up?', r: 'informal' },
        { t: 'It was a pleasure meeting you.', r: 'formal' },
        { t: 'See you later!', r: 'informal' },
        { t: 'Good morning, everyone.', r: 'formal' },
        { t: 'Take care!', r: 'informal' }
    ];
    function pintarRegistro() {
        $('[data-registro-juego]').innerHTML = REGISTRO.map((f, i) => `<div class="fila-ej" data-fila-reg="${i}"><span>${f.t}</span><div><button type="button" data-reg="formal">Formal</button><button type="button" data-reg="informal">Informal</button></div></div>`).join('');
    }
    function elegirRegistro(boton) {
        const fila = boton.closest('[data-fila-reg]'), f = REGISTRO[+fila.dataset.filaReg];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.reg === f.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) voz.hablar(f.t, null);
        const bien = $$('[data-fila-reg].bien').length;
        if (bien === REGISTRO.length) { retro('registro', true, '¡Seis de seis! Ya reconoces el registro de cada expresión.'); descubrir('registro', boton); }
        else retro('registro', ok, ok ? `Correct! Llevas ${bien} de ${REGISTRO.length}.` : 'Not quite. ¿Se lo dirías a un profesor o a un amigo?');
    }

    /* =====================================================
       3.3 A NEW CONVERSATION (el hackathon del OVA anterior)
       ===================================================== */
    const DIALOGO = [
        ['Alex', 'Hi! Good morning!'],
        ['Mia', 'Good morning! How are you doing?'],
        ['Alex', 'I\'m great, thanks. What\'s your name?'],
        ['Mia', 'I\'m Mia. Nice to meet you!'],
        ['Alex', 'Nice to meet you, too. I\'m Alex. Where are you from?'],
        ['Mia', 'I\'m from Bogotá. And you?'],
        ['Alex', 'I\'m from Montería. What are you studying?'],
        ['Mia', 'I\'m studying Software Development. What about you?'],
        ['Alex', 'Same here! Well, see you around!'],
        ['Mia', 'Take care, Alex!']
    ];
    const CHARLA = { o: ['Software Development', 'Business Administration', 'Nursing', 'Graphic Design'], r: 0 };
    const claveLineas = 'ova-greetings-introductions-lineas';
    let lineas = 0;
    function pintarDialogo() {
        try { lineas = Math.min(DIALOGO.length, +(localStorage.getItem(claveLineas) || 0)); } catch { lineas = 0; }
        if (estado.descubrimientos && estado.descubrimientos.charla) lineas = DIALOGO.length;
        $('[data-dialogo]').innerHTML = DIALOGO.slice(0, lineas).map(lineaHTML).join('');
        $('[data-opciones-charla]').innerHTML = CHARLA.o.map((o, k) => `<button type="button" data-charla="${k}">${o}</button>`).join('');
        actualizarCharla();
    }
    const lineaHTML = ([quien, t], i) => `<li class="${quien === 'Mia' ? 'ella' : 'el'}"><b>${quien}</b><span>${t}</span><button type="button" class="oir" data-oir="${t.replace(/"/g, '&quot;')}" aria-label="Escuchar la línea ${i + 1}">${I('volume-2')}</button></li>`;
    function actualizarCharla() {
        const fin = lineas >= DIALOGO.length;
        $('[data-siguiente-linea]').hidden = fin;
        $('[data-pregunta-charla]').hidden = !fin;
    }
    function siguienteLinea() {
        if (lineas >= DIALOGO.length) return;
        const l = DIALOGO[lineas];
        $('[data-dialogo]').insertAdjacentHTML('beforeend', lineaHTML(l, lineas));
        animar($('[data-dialogo] li:last-child'), { x: l[0] === 'Mia' ? 30 : -30, opacity: 0 }, { x: 0, opacity: 1, duration: .35, ease: 'power2.out' });
        voz.hablar(l[1], null);
        lineas++;
        try { localStorage.setItem(claveLineas, String(lineas)); } catch { /* sin almacenamiento */ }
        actualizarCharla();
    }
    function responderCharla(boton) {
        const ok = +boton.dataset.charla === CHARLA.r;
        $$('[data-charla]').forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        if (ok) { retro('charla', true, 'Correct! Mia dice: «I\'m studying Software Development».'); descubrir('charla', boton); }
        else retro('charla', false, 'Lee otra vez: Mia dice qué está estudiando en la octava línea.');
    }

    /* =====================================================
       3.4 PERSONAL INFORMATION (infografía y Wh-questions del OVA anterior)
       ===================================================== */
    const INFO = [
        { q: 'What\'s your name?', a: 'My name is Laura García.', wh: 'What', ico: 'book-text' },
        { q: 'How old are you?', a: 'I\'m 19 years old.', wh: 'How', ico: 'calendar-days' },
        { q: 'Where are you from?', a: 'I\'m from Montería, Colombia.', wh: 'Where', ico: 'globe' },
        { q: 'What language do you speak?', a: 'I speak Spanish and I\'m learning English.', wh: 'What', ico: 'languages' },
        { q: 'What is your major?', a: 'My major is Software Development.', wh: 'What', ico: 'laptop' },
        { q: 'What is your email?', a: 'My email is laura.garcia@correo.edu.co.', wh: 'What', ico: 'message-square' },
        { q: 'When is your birthday?', a: 'My birthday is on May 15th.', wh: 'When', ico: 'star' }
    ];
    const WH = { What: 'cosa o dato', How: 'modo o edad (How old)', Where: 'lugar', When: 'tiempo' };
    const infoVista = new Set();
    function pintarInfo() {
        $('[data-preguntas-info]').innerHTML = INFO.map((p, i) => `<li><button type="button" data-info="${i}">${I(p.ico)}<span class="q">${p.q.replace(p.wh, `<b class="marca">${p.wh}</b>`)}</span><span class="a" data-a>Toca para ver la respuesta</span><small data-wh></small></button></li>`).join('');
    }
    function verInfo(boton) {
        const i = +boton.dataset.info, p = INFO[i];
        $('[data-a]', boton).textContent = p.a;
        $('[data-wh]', boton).textContent = `${p.wh} pregunta por: ${WH[p.wh]}`;
        boton.classList.add('oido'); infoVista.add(i);
        voz.hablar(`${p.q} ${p.a}`, boton);
        if (infoVista.size === INFO.length) abrirMini('info');
    }

    /* =====================================================
       3.5 SMALL TALK PITFALLS (errores comunes del OVA anterior)
       ===================================================== */
    const ERRORES = [
        { mal: 'I have 19 years.', bien: 'I am 19 years old.', es: 'En español «tenemos» años; en inglés se usa el verbo be.' },
        { mal: 'My name is call Daniela.', bien: 'My name is Daniela.', es: 'My name is… y I am called… son dos formas distintas: no se mezclan.' },
        { mal: 'How are you? … (silence)', bien: 'I\'m fine, thanks. And you?', es: 'Siempre se responde y se devuelve la pregunta.' },
        { mal: 'I live in Bogotá city.', bien: 'I live in Bogotá.', es: 'No hace falta agregar «city» después del nombre de la ciudad.' }
    ];
    const erroresVistos = new Set();
    let edadBien = false;
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map((e, i) => `<button type="button" class="error-tarjeta" data-error="${i}"><span class="mal-txt">${I('ban')} ${e.mal}</span><span class="bien-txt" data-bien></span><small data-es></small></button>`).join('');
    }
    function verError(boton) {
        const i = +boton.dataset.error, e = ERRORES[i];
        $('[data-bien]', boton).innerHTML = `${I('check')} ${e.bien}`;
        $('[data-es]', boton).textContent = e.es;
        boton.classList.add('oido'); erroresVistos.add(i);
        voz.hablar(e.bien, null);
        revisarErrores(boton);
    }
    function elegirEdad(boton) {
        const fila = boton.closest('[data-fila-edad]');
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.edad === '1';
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) { edadBien = true; voz.hablar('I am 20 years old.', null); }
        retro('errores', ok, ok ? 'Correct! En inglés la edad se dice con be: I am 20 years old.' : 'Esa es una traducción directa del español. ¿Qué verbo usamos para la edad?');
        revisarErrores(boton);
    }
    function revisarErrores(boton) {
        if (erroresVistos.size === ERRORES.length && edadBien) descubrir('errores', boton);
        else if (edadBien && erroresVistos.size < ERRORES.length) retro('errores', true, `Correct! Ahora abre los ${ERRORES.length - erroresVistos.size} errores que faltan.`);
    }

    /* =====================================================
       MISIONES 1: el motor resuelve los casos; aquí se suma la
       explicación de cada situación (data-porque)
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
       MISIÓN 2: Complete the conversation (actividad 2 del OVA anterior)
       ===================================================== */
    const HUECOS = [
        { q: 'Laura', t: '___!', r: ['hello'] },
        { q: 'David', t: 'Hello! ___ are you?', r: ['how'] },
        { q: 'Laura', t: 'I\'m ___, thank you. And you?', r: ['fine', 'good'] },
        { q: 'David', t: 'I\'m ___, thanks.', r: ['good', 'fine'] },
        { q: 'Laura', t: 'My ___ is Laura. What\'s your name?', r: ['name'] },
        { q: 'David', t: 'I\'m David. ___ to meet you.', r: ['nice'] },
        { q: 'Laura', t: 'Nice to meet you, too. Where are you ___?', r: ['from'] },
        { q: 'David', t: 'I\'m from Colombia.', r: null },
        { q: 'Laura', t: '___! See you later.', r: ['goodbye'] }
    ];
    function pintarHuecos() {
        const hecho = !!estado.misiones.m2;
        $('[data-huecos]').innerHTML = HUECOS.map((h, i) => {
            if (!h.r) return `<p class="fila-ej sin-hueco"><span><b>${h.q}:</b> ${h.t}</span></p>`;
            const [antes, despues] = h.t.split('___');
            return `<label class="fila-ej" data-fila-hueco="${i}"><span><b>${h.q}:</b> ${antes}<input type="text" data-hueco="${i}" autocomplete="off" spellcheck="false" aria-label="Espacio ${i + 1} de la conversación"${hecho ? ` value="${h.r[0].replace(/^./, c => antes.trim() ? c : c.toUpperCase())}" disabled` : ''}>${despues}</span></label>`;
        }).join('');
        if (hecho) { $$('[data-fila-hueco]').forEach(f => f.classList.add('bien')); retro('m2', true, 'Misión completada: la conversación está completa.'); }
    }
    function comprobarHuecos(boton) {
        if (estado.misiones.m2) return;
        let bien = 0, total = 0, pista = '';
        HUECOS.forEach((h, i) => {
            if (!h.r) return;
            total++;
            const inp = $(`[data-hueco="${i}"]`), v = normalizar(inp.value).replace(/[.!?,]/g, '').trim();
            const ok = h.r.includes(v);
            const fila = inp.closest('[data-fila-hueco]');
            fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = i === 0 ? 'La conversación empieza con un saludo.' : i === 8 ? 'Laura se despide.' : i === 1 ? 'La pregunta es «___ are you?».' : 'Revisa el banco de palabras: cada palabra se usa una vez.';
        });
        if (bien === total) {
            $$('[data-hueco]').forEach(inp => { inp.disabled = true; });
            const nueva = completarMision('m2', 'conversador', 30, boton);
            voz.hablar('Hello! How are you? I\'m fine, thank you. And you? I\'m good, thanks. My name is Laura. Nice to meet you. Goodbye! See you later.', null);
            retro('m2', true, nueva ? '¡Conversación completa! Ya sabes saludar, presentarte y despedirte.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de ${total}. ${pista || 'Escribe una palabra del banco en cada espacio.'}`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: Information detective (actividad 3 del OVA anterior)
       ===================================================== */
    const DETECTIVE = [
        { q: 'What is the student\'s name?', o: ['Kevin Smith', 'Kevin Toronto', 'Smith Canada'], r: 0 },
        { q: 'How old is he?', o: ['He is 18.', 'He is 19.', 'He is 21.'], r: 1 },
        { q: 'Where is he from?', o: ['He is from Toronto, Canada.', 'He is from Colombia.', 'He is from the USA.'], r: 0 },
        { q: 'What is his nationality?', o: ['Canada', 'Canadian', 'Torontian'], r: 1 },
        { q: 'What does he study?', o: ['Nursing', 'Graphic Design', 'Software Development'], r: 2 },
        { q: 'Which university does he attend?', o: ['University of Toronto', 'Universidad de Córdoba', 'University of Canada'], r: 0 },
        { q: 'What is his email address?', o: ['kevin.smith@email.com', 'kevin.toronto@email.com', 'smith.kevin@email.com'], r: 0 }
    ];
    const clavePaso1 = 'ova-greetings-introductions-detective';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarDetective() {
        const hecho = paso1Hecho() || !!estado.misiones.m3;
        $('[data-detective]').innerHTML = DETECTIVE.map((d, i) => `<div class="fila-ej${hecho ? ' bien' : ''}" data-fila-det="${i}"><span>${i + 1}. ${d.q}</span><div>${d.o.map((o, k) => `<button type="button" data-det="${k}"${hecho && k === d.r ? ' class="ok"' : ''}>${o}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('detective', true, 'Paso 1 completo. Sigue con el paso 2: preséntate.');
    }
    function elegirDetective(boton) {
        const fila = boton.closest('[data-fila-det]'), d = DETECTIVE[+fila.dataset.filaDet];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.det === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        const bien = $$('[data-fila-det].bien').length;
        if (bien === DETECTIVE.length) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            retro('detective', true, '¡Caso resuelto! Sigue con el paso 2: preséntate a Kevin.');
        } else retro('detective', ok, ok ? `Correct! Llevas ${bien} de ${DETECTIVE.length}.` : (+fila.dataset.filaDet === 3 ? 'Nationality es el adjetivo: Colombian, Canadian…' : 'Busca el dato en el carné.'));
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: preséntate (formulario y «Now…» del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-greetings-introductions-texto';
    // «I'm Laura García.»: nombre con mayúscula después de I'm (se excluyen las nacionalidades)
    const NOMBRE = /\bI(?:['’]m| am) (?!(?:Colombian|Canadian|American|Mexican|Brazilian|Spanish)\b)[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñü]+){0,3}(?=[.,!]| and\b)/;
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 2);
        const saludo = /\b(hello|hi|hey|good (morning|afternoon|evening))\b/.test(v) ? 1 : 0;
        const datos = [/\b(my name|i am called|call me)\b|\b(i'm|i am) (?!(from|a|an|fine|good|great|ok|okay|happy|studying|learning|living)\b)[a-z]+[.,!]/, /\byears old\b|\bi'm \d+\b|\bi am \d+\b/, /\b(i'm|i am) from\b|\bi live in\b/, /\b(i study|i'm studying|i am studying|my major|my program)\b|\b(i'm|i am) an? ([a-z-]+ ){0,4}student\b/]
            .filter((re, i) => re.test(v) || (i === 0 && NOMBRE.test(t))).length;
        const preguntas = (t.match(/[^.!?]+\?/g) || []).filter(s => s.trim().split(/\s+/).length >= 2).length;
        const r = { oraciones: [frases.length, 5], saludo: [saludo, 1], datos: [datos, 3], preguntas: [preguntas, 2] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        if (/\bi have \d+ years\b/.test(v)) return 'La edad se dice con be, no con have: I am 19 years old.';
        if (/\bmy name is call(ed)?\b/.test(v)) return 'No mezcles las dos formas: My name is Daniela o I am called Daniela.';
        if (/(^|[.!?]\s*)i from\b/.test(v)) return 'A «I from» le falta el verbo be: I am from Montería.';
        if (/\b(i am|i'm) study\b/.test(v)) return 'Escribe I study Software Development o I am studying Software Development.';
        if (/\bwhere (you|he|she|they) (are|is) from\b/.test(v)) return 'En la pregunta, be va antes del sujeto: Where are you from?';
        if (/\bhow old (you|he|she|they) (are|is)\b/.test(v)) return 'En la pregunta, be va antes del sujeto: How old are you?';
        if (/\bwhat (your|his|her) \w+ (is|are)\b/.test(v)) return 'En la pregunta, be va antes del sujeto: What is your name?';
        if (/\b(you|he|she|they) is from\b|\b(he|she) are from\b/.test(v)) return 'Revisa el verbo be: he/she is, you/they are.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: responde las preguntas sobre Kevin (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', saludo: 'empieza con un saludo (Hi, Hello, Good morning…)', datos: 'comparte al menos 3 datos: My name is…, I am … years old, I am from…, I study…', preguntas: 'hazle 2 preguntas a Kevin, con signo «?»' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'detective', 40, boton);
        retro('m3', true, nueva ? '¡Presentación lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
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
    document.addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.matches('[data-hueco]')) { e.preventDefault(); comprobarHuecos($('[data-accion="huecos"]')); }
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del OVA anterior y una sobre presentar a otras personas (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which greeting is most appropriate when meeting your professor for the first time?', opciones: ['Good morning.', 'Hey!', 'What\'s up?', 'Yo!'], correcta: 0,
            bien: 'Correcto: con un profesor usamos un saludo formal.', mal: 'Con un profesor, y la primera vez, va un saludo formal: Good morning.', objetivo: 'o1' },
        { pregunta: 'Complete: «I ___ 19 years old.»', opciones: ['am', 'have', 'is', 'has'], correcta: 0,
            bien: 'Correcto: la edad se dice con be.', mal: 'En inglés la edad va con el verbo be: I am 19 years old.', objetivo: 'o2' },
        { pregunta: 'Which question correctly asks about someone\'s age?', opciones: ['How old are you?', 'What old are you?', 'Where old are you?', 'When old are you?'], correcta: 0,
            bien: 'Correcto: How old are you?', mal: 'Para la edad se pregunta con How old: How old are you?', objetivo: 'o2' },
        { pregunta: 'A classmate says «How are you?» What is the most natural response?', opciones: ['Fine, thanks. And you?', 'I\'m from Colombia.', 'My name is Laura.', 'Goodbye!'], correcta: 0,
            bien: 'Correcto: respondes y devuelves la pregunta.', mal: 'Lo natural es responder y devolver la pregunta: Fine, thanks. And you?', objetivo: 'o1' },
        { pregunta: 'Which topic is generally safe small talk when you meet someone from an English-speaking country for the first time?', opciones: ['The weather or a shared interest', 'Their salary', 'Their age', 'Their religion'], correcta: 0,
            bien: 'Correcto: son temas neutros.', mal: 'Ese tema es demasiado personal; el clima o un interés común son seguros.', objetivo: 'o1' },
        { pregunta: 'Which of these questions is correctly formed?', opciones: ['Where are you from?', 'Where you are from?', 'From where you are?', 'Are from where you?'], correcta: 0,
            bien: 'Correcto: Wh-word + be + sujeto.', mal: 'El orden es Wh-word + be + sujeto: Where are you from?', objetivo: 'o2' },
        { pregunta: 'Your classmate Laura doesn\'t know Alex. How do you introduce her?', opciones: ['Alex, this is my classmate, Laura.', 'Alex, I am my classmate, Laura.', 'Alex, she has Laura.', 'Alex, my name is Laura.'], correcta: 0,
            bien: 'Correcto: This is… sirve para presentar a otra persona.', mal: 'Para presentar a otra persona se usa This is… + su nombre.', objetivo: 'o1' }
    ];

    /* =====================================================
       PREGUNTA DE COMPROBACIÓN: aparece al terminar de explorar una
       lámina; el descubrimiento se gana al responderla bien.
       ===================================================== */
    const MINIS = {
        expresiones: { q: 'you introduce Laura to Alex. You say…', o: ['Alex, take care, Laura.', 'Alex, this is Laura.', 'Alex, I\'m Laura.'], r: 1, di: 'Alex, this is Laura.',
            bien: 'Correct! This is… presenta a otra persona.', mal: 'Hablas de otra persona, no de ti. Escucha de nuevo las expresiones de Introductions.' },
        info: { q: '«I\'m from Lorica.» answers…', o: ['What\'s your name?', 'How old are you?', 'Where are you from?'], r: 2, di: 'Where are you from? I\'m from Lorica.',
            bien: 'Correct! Where pregunta por el lugar.', mal: 'Lorica es un lugar. ¿Qué palabra pregunta por lugares?' }
    };
    function pintarMinis() {
        Object.entries(MINIS).forEach(([id, m]) => {
            const fila = $(`[data-mini="${id}"]`), hecho = !!estado.descubrimientos[id];
            fila.innerHTML = `<span><b>Quick question:</b> ${m.q}</span><div>${m.o.map((o, k) => `<button type="button" data-mini-op="${k}"${hecho && k === m.r ? ' class="ok"' : ''}>${o}</button>`).join('')}</div>`;
            fila.classList.toggle('bien', hecho); fila.hidden = !hecho;
        });
    }
    function abrirMini(id) {
        const fila = $(`[data-mini="${id}"]`);
        if (!fila.hidden) return;
        fila.hidden = false;
        retro(id, true, 'Ya exploraste la lámina. Responde la pregunta para ganar el descubrimiento.');
    }
    function elegirMini(boton) {
        const fila = boton.closest('[data-mini]'), id = fila.dataset.mini, m = MINIS[id], ok = +boton.dataset.miniOp === m.r;
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        retro(id, ok, ok ? m.bien : m.mal);
        if (ok) { voz.hablar(m.di, null); descubrir(id, boton); }
    }

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.miniOp !== undefined) return elegirMini(b);
        if (b.dataset.momento !== undefined) return tocarMomento(b);
        if (b.dataset.expresion !== undefined) return tocarExpresion(b);
        if (b.dataset.reg !== undefined) return elegirRegistro(b);
        if (b.hasAttribute('data-siguiente-linea')) return siguienteLinea();
        if (b.dataset.charla !== undefined) return responderCharla(b);
        if (b.dataset.info !== undefined) return verInfo(b);
        if (b.dataset.error !== undefined) return verError(b);
        if (b.dataset.edad !== undefined) return elegirEdad(b);
        if (b.dataset.det !== undefined) return elegirDetective(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { huecos: comprobarHuecos, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarExpresiones(); pintarRegistro(); pintarDialogo(); pintarInfo(); pintarErrores(); pintarMinis();
            pintarHuecos(); pintarDetective(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya saludas, te presentas y hablas de ti en inglés.' }
        }
    });
})();
