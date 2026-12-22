/* =========================================================
   OVA Frequency Expressions & Habits · Familia Idiomas
   (Inglés I, unidad 1). Migrado del formato anterior: adverbios,
   expresiones, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-frequency-expressions-habits-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                    // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['escala', 'posicion', 'expresiones', 'howoften', 'errores'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
       3.1 DE NEVER A ALWAYS (los ejemplos del OVA anterior)
       ===================================================== */
    const ESCALA = [
        { a: 'never', es: 'nunca', p: 0, f: ['He', 'studies on Sundays.'] },
        { a: 'rarely', es: 'casi nunca', p: 10, f: ['She', 'rides a motorbike to class.'] },
        { a: 'sometimes', es: 'a veces', p: 50, f: ['I', 'check email at night.'] },
        { a: 'often', es: 'a menudo', p: 70, f: ['We', 'play soccer on weekends.'] },
        { a: 'usually', es: 'usualmente', p: 90, f: ['I', 'study after class.'] },
        { a: 'always', es: 'siempre', p: 100, f: ['I', 'wake up early.'] }
    ];
    const frec = { vistos: new Set([2]) };
    const fraseEscala = i => `${ESCALA[i].f[0]} ${ESCALA[i].a} ${ESCALA[i].f[1]}`;
    function pintarFrecuencia(i, animarlo) {
        const x = ESCALA[i];
        $('[data-escala-relleno]').style.width = Math.max(2, x.p) + '%';
        $$('.escala-marcas li').forEach((li, k) => li.classList.toggle('activa', k === i));
        $('[data-frase-frecuencia]').innerHTML = `${x.f[0]} <span class="adverbio">${x.a}</span> ${x.f[1]}`;
        $('[data-traduccion-frecuencia]').innerHTML = `<b>${x.a}</b> = ${x.es} (${x.p} % de las veces)`;
        if (animarlo) animar('[data-frase-frecuencia] .adverbio', { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function moverDeslizador(i) {
        pintarFrecuencia(i, true);
        frec.vistos.add(i);
        if (frec.vistos.size >= 5) abrirComprobacion('escala');
    }

    /* =====================================================
       3.2 ¿DÓNDE VA EL ADVERBIO? (antes del verbo / después de be)
       ===================================================== */
    const POS = [
        { suj: 'I', adv: 'usually', verbo: 'check', resto: 'email after class.', be: false },
        { suj: 'She', adv: 'always', verbo: 'is', resto: 'on time.', be: true },
        { suj: 'They', adv: 'sometimes', verbo: 'study', resto: 'programming at night.', be: false },
        { suj: 'We', adv: 'often', verbo: 'are', resto: 'tired on Mondays.', be: true },
        { suj: 'He', adv: 'doesn\'t usually', verbo: 'check', resto: 'his email at night.', be: false, neg: true },
        { suj: 'Do you', adv: 'sometimes', verbo: 'study', resto: 'programming at night?', be: false, preg: true }
    ];
    const pos = { i: 0, be: false, verbo: false };
    function pintarPosicion(animarlo) {
        $('[data-frases-pos]').innerHTML = POS.map((p, i) => `<button type="button" data-pos="${i}" aria-pressed="${i === pos.i}">${p.suj} ${p.be ? p.verbo + ' ' + p.adv.replace(/^doesn't /, '') : p.adv + ' ' + p.verbo} ${p.resto}</button>`).join('');
        const p = POS[pos.i];
        const adv = `<span class="palabra aux">${p.adv}</span>`, verbo = `<span class="palabra verbo-base">${p.verbo}</span>`;
        $('[data-oracion-pos]').innerHTML = `<span class="palabra">${p.suj}</span>${p.be ? verbo + adv : adv + verbo}<span class="palabra">${p.resto}</span>`;
        $('[data-regla-pos]').textContent = p.be ? `Con be (${p.verbo}) el adverbio va DESPUÉS: ${p.verbo} ${p.adv}.`
            : p.neg ? 'En la negativa va entre doesn\'t / don\'t y el verbo: doesn\'t usually check.'
            : p.preg ? 'En la pregunta va después del sujeto y antes del verbo: Do you sometimes study…?'
            : `Con un verbo principal (${p.verbo}) el adverbio va ANTES: ${p.adv} ${p.verbo}.`;
        $('[data-formula-pos]').innerHTML = p.be ? 'Sujeto + <b>be</b> + <b>adverbio</b> + complemento' : 'Sujeto + <b>adverbio</b> + <b>verbo</b> + complemento';
        if (animarlo) animar('[data-oracion-pos] .aux', { y: -30, scale: 1.5, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.5)' });
    }
    function elegirPosicion(boton) {
        pos.i = +boton.dataset.pos;
        const p = POS[pos.i];
        if (p.be) pos.be = true; else pos.verbo = true;
        pintarPosicion(true);
        voz.hablar(`${p.suj} ${p.be ? p.verbo + ' ' + p.adv : p.adv + ' ' + p.verbo} ${p.resto}`, null);
        if (pos.be && pos.verbo) abrirComprobacion('posicion');
    }

    /* =====================================================
       3.3 EXPRESIONES DE FRECUENCIA
       ===================================================== */
    const EXPRESIONES = [
        { e: 'every day', es: 'todos los días', f: 'I go to school every day at 7:00 a.m.' },
        { e: 'every morning', es: 'todas las mañanas', f: 'I check my email every morning.' },
        { e: 'every night', es: 'todas las noches', f: 'She reads a book every night.' },
        { e: 'once a week', es: 'una vez a la semana', f: 'We study English once a week.' },
        { e: 'twice a week', es: 'dos veces a la semana', f: 'We have English class twice a week.' },
        { e: 'three times a week', es: 'tres veces a la semana', f: 'My brother plays soccer three times a week.' },
        { e: 'on weekends', es: 'los fines de semana', f: 'They play video games on weekends.' },
        { e: 'on weekdays', es: 'entre semana', f: 'I take the bus on weekdays.' },
        { e: 'on Saturdays', es: 'los sábados', f: 'We study programming on Saturdays.' },
        { e: 'once a month', es: 'una vez al mes', f: 'They eat pizza with their friends once a month.' }
    ];
    const expr = { i: -1, vistas: new Set() };
    function pintarExpresiones() {
        $('[data-expresiones]').innerHTML = EXPRESIONES.map((x, i) => `<button type="button" data-expresion="${i}" aria-pressed="${i === expr.i}">${x.e}</button>`).join('');
        if (expr.i < 0) return;
        const x = EXPRESIONES[expr.i], k = x.f.indexOf(x.e);
        $('[data-expresion-ejemplo]').innerHTML = `${x.f.slice(0, k)}<b class="marca">${x.e}</b>${x.f.slice(k + x.e.length)}`;
        $('[data-expresion-es]').innerHTML = `<b>${x.e}</b> = ${x.es}`;
    }
    function elegirExpresion(boton) {
        expr.i = +boton.dataset.expresion; expr.vistas.add(expr.i);
        pintarExpresiones();
        animar('[data-expresion-ejemplo] .marca', { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.5)' });
        voz.hablar(EXPRESIONES[expr.i].f, null);
        if (expr.vistas.size >= 5) abrirComprobacion('expresiones');
    }

    /* =====================================================
       3.4 HOW OFTEN…? (micro quiz del OVA anterior)
       ===================================================== */
    const MICRO = [
        { t: 'I go to school at 7:00 a.m. ___.', o: ['once a week', 'every day', 'never'], r: 'every day' },
        { t: 'We study programming ___.', o: ['on Saturdays', 'twice a day', 'never'], r: 'on Saturdays' },
        { t: 'She visits her grandparents ___.', o: ['once a week', 'three times a day', 'always'], r: 'once a week' },
        { t: 'My brother plays soccer ___.', o: ['on Mondays', 'three times a week', 'sometimes'], r: 'three times a week' },
        { t: 'They eat pizza with their friends ___.', o: ['never', 'once a month', 'usually'], r: 'once a month' }
    ];
    const PISTA_MICRO = ['Va a clase de lunes a viernes, cada mañana.', 'Programamos los sábados.', 'Una visita semanal.', 'Juega varias veces por semana.', 'De vez en cuando: una vez al mes.'];
    function pintarMicro() {
        $('[data-micro]').innerHTML = MICRO.map((d, i) => `<div class="fila-ej" data-fila-micro="${i}"><span>${d.t.replace('___', '<b data-hueco>____</b>')} <small class="pista-micro">${PISTA_MICRO[i]}</small></span><div>
            ${d.o.map(o => `<button type="button" data-micro-op="${o}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirMicro(boton) {
        const fila = boton.closest('[data-fila-micro]'), d = MICRO[+fila.dataset.filaMicro];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.microOp === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) { $('[data-hueco]', fila).textContent = d.r; animar($('[data-hueco]', fila), { scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); }
        const n = $$('[data-micro] .fila-ej.bien').length;
        if (n === MICRO.length) { retro('micro', true, '¡Respuestas claras! A How often…? se responde con un adverbio o una expresión de frecuencia.'); descubrir('howoften', boton); }
        else retro('micro', ok, ok ? `${n} de ${MICRO.length}.` : 'Lee la pista: ¿cada cuánto ocurre?');
    }

    /* =====================================================
       3.5 ¿BIEN UBICADO?
       ===================================================== */
    const ERRORES = [
        { t: 'I study always at night.', r: 1, exp: 'El adverbio va antes del verbo principal: I always study at night.' },
        { t: 'She is always on time.', r: 0, exp: 'Correcta: después de be.' },
        { t: 'She often is late.', r: 1, exp: 'Con be va después: She is often late.' },
        { t: 'We play soccer on weekends.', r: 0, exp: 'Correcta: la expresión va al final.' },
        { t: 'He never studies on Sundays.', r: 0, exp: 'Correcta: never antes del verbo.' },
        { t: 'I every day go to school.', r: 1, exp: 'La expresión no va entre el sujeto y el verbo: I go to school every day.' }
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
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa: ¿hay be (is, are, am) o un verbo principal? ¿La expresión quedó entre el sujeto y el verbo?`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Todo en su lugar! Antes del verbo, después de be y la expresión al final.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (Ordering del OVA anterior)
       ===================================================== */
    const ORDENAR = [
        ['I', 'always', 'have', 'breakfast', 'at', 'seven', '.'],
        ['She', 'is', 'never', 'late', '.'],
        ['We', 'play', 'soccer', 'on', 'weekends', '.']
    ];
    const claveOrden = 'ova-frequency-expressions-habits-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: mis hábitos.');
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
            retro('ordenar', true, '¡Bien armadas! Adverbio antes del verbo, después de be, y la expresión al final. Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda dónde va el adverbio y que la oración termina con el punto.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: mis hábitos (reemplaza la grabación del OVA anterior)
       ===================================================== */
    const claveRutina = 'ova-frequency-expressions-habits-texto';
    const ADVERBIOS = ['always', 'usually', 'often', 'sometimes', 'rarely', 'never'];
    const EXPR = /\b(every (day|morning|afternoon|evening|night|week|weekend|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(once|twice|three times|four times|[a-z]+ times) a (day|week|month|year)|on (weekends|weekdays|mondays|tuesdays|wednesdays|thursdays|fridays|saturdays|sundays))\b/g;
    const ADV = '(always|usually|often|sometimes|rarely|never)';
    function medirRutina() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const adverbios = ADVERBIOS.filter(a => new RegExp(`\\b${a}\\b`).test(v)).length;
        const expresiones = new Set(v.match(EXPR) || []).size;
        const r = { oraciones: [oraciones, 6], adverbios: [adverbios, 4], expresiones: [expresiones, 2] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    // sometimes, often y usually también pueden cerrar la oración: I play soccer sometimes.
    const ADV_MAL = '(always|rarely|never|(sometimes|often|usually)(?!\\s*([.!?,]|$)))';
    function errorRutina(v) {
        if (new RegExp(`\\b(i|you|we|they|he|she|it) ${ADV} (am|is|are)\\b`).test(v)) return 'Con be el adverbio va después: I am always…, She is usually…';
        if (new RegExp(`\\b(i|you|we|they) (study|play|go|have|check|wake|use|watch|do|eat|read|take|practice|get) ${ADV_MAL}\\b`).test(v)) return 'El adverbio va antes del verbo principal: I always study…, no I study always.';
        if (new RegExp(`\\b(he|she|it) (studies|plays|goes|has|checks|wakes|uses|watches|does|eats|reads|takes|practices|gets) ${ADV_MAL}\\b`).test(v)) return 'El adverbio va antes del verbo principal: She always studies…';
        if (/\b(don't|doesn't|do not|does not) never\b/.test(v)) return 'Never ya es negativo: I never study…, sin don\'t.';
        if (/\b(i|you|we|they|he|she) (every (day|morning|night)|once a week|twice a week|on weekends) [a-z]+/.test(v)) return 'La expresión de frecuencia no va entre el sujeto y el verbo: I go to school every day.';
        return '';
    }
    function revisarRutina(boton) {
        const r = medirRutina(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 6 oraciones', adverbios: 'usa al menos 4 adverbios distintos (always, usually, often, sometimes, rarely, never)', expresiones: 'usa al menos 2 expresiones distintas (every day, once a week, on weekends…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorRutina(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'habitos', 40, boton);
        retro('m3', true, nueva ? '¡Tus hábitos, con detalle! Copia el párrafo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarRutina(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-frecuencia]')) return moverDeslizador(+e.target.value);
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
        { pregunta: 'Posición correcta: I ___ study programming at night.', opciones: ['always', 'study always', 'am always', 'I always'], correcta: 0,
            bien: 'Correcto: I always study…', mal: 'El adverbio va antes del verbo principal.', objetivo: 'o2' },
        { pregunta: 'Elige la oración bien ordenada:', opciones: ['We play soccer on weekends.', 'We often on weekends play soccer.', 'On weekends we play often soccer.', 'We play on weekends often soccer.'], correcta: 0,
            bien: 'Correcto: la expresión normalmente va al final. También puede abrir la oración: On weekends, we play soccer.', mal: 'La expresión de frecuencia normalmente va al final de la oración.', objetivo: 'o2' },
        { pregunta: 'La equivalencia más cercana de «rarely» es:', opciones: ['casi nunca', 'siempre', 'a veces', 'nunca'], correcta: 0,
            bien: 'Correcto: rarely ≈ casi nunca (10 %).', mal: 'Recuerda la escala: rarely ≈ casi nunca.', objetivo: 'o1' },
        { pregunta: 'Traducción natural: «Yo nunca estudio los domingos.»', opciones: ['I never study on Sundays.', 'I study never on Sundays.', 'I do never study on Sundays.', 'I not study never on Sundays.'], correcta: 0,
            bien: 'Correcto: never antes del verbo.', mal: 'Never va antes del verbo, y ya es negativo.', objetivo: 'o3' },
        { pregunta: 'Elige la pregunta correcta:', opciones: ['How often do you study?', 'How often you study?', 'How often are you study?', 'How often does you study?'], correcta: 0,
            bien: 'Correcto: How often + do + you + verbo base.', mal: 'How often + do + you + verbo base.', objetivo: 'o4' },
        { pregunta: 'Elige la mejor opción:', opciones: ['She is often late.', 'She often is late.', 'She late often is.', 'Often she late is.'], correcta: 0,
            bien: 'Correcto: después de be.', mal: 'Con be el adverbio va después: is often.', objetivo: 'o2' },
        { pregunta: 'Quieres saber si un amigo suele estudiar de noche. ¿Cómo le preguntas?', opciones: ['Do you usually study at night?', 'Do usually you study at night?', 'Does you usually study at night?', 'Are you usually study at night?'], correcta: 0,
            bien: 'Correcto: Do + you + adverbio + verbo base.', mal: 'En la pregunta el adverbio va después del sujeto y antes del verbo: Do you + adverbio + verbo.', objetivo: 'o4' },
        { pregunta: 'Traducción: «dos veces por semana»', opciones: ['twice a week', 'two times by week', 'two times in week', 'two in a week'], correcta: 0,
            bien: 'Correcto: once / twice a week.', mal: 'La estructura es once / twice a week.', objetivo: 'o1' },
        { pregunta: 'I ___ study in the evening. (a menudo)', respuesta: 'often',
            bien: 'Correcto: often ≈ 70 %.', mal: '«A menudo» es often.', objetivo: 'o3' },
        { pregunta: 'We study English ___. (una vez a la semana)', respuesta: ['once a week', 'once per week'],
            bien: 'Correcto: once a week, al final.', mal: '«Una vez a la semana» es once a week.', objetivo: 'o5' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        escala: { p: '¿Cuál es <b>más frecuente</b> que often?', o: ['usually', 'sometimes', 'rarely'],
            exp: 'usually (90 %) está más cerca de always que often (70 %).', pista: 'Mira la escala: busca un porcentaje mayor que 70 %.' },
        posicion: { p: 'She is late. ¿Dónde pones <b>never</b>?', o: ['después de is', 'antes de is', 'al final'],
            exp: 'Con be, el adverbio va después: She is never late.', pista: 'Mira la oración con be: She is always on time.' },
        expresiones: { p: '«Tres veces a la semana» es:', o: ['three times a week', 'three times in week', 'third a week'],
            exp: 'número + times + a week. Para una y dos: once, twice.', pista: 'Toca three times a week y mira su traducción.' }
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
        if (b.hasAttribute('data-oir-frecuencia')) return voz.hablar(fraseEscala(+$('[data-frecuencia]').value), b);
        if (b.dataset.pos !== undefined) return elegirPosicion(b);
        if (b.dataset.expresion !== undefined) return elegirExpresion(b);
        if (b.hasAttribute('data-oir-expresion')) return expr.i >= 0 && voz.hablar(EXPRESIONES[expr.i].f, b);
        if (b.dataset.microOp) return elegirMicro(b);
        if (b.dataset.err !== undefined) return elegirError(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            frecuencia: () => pintarFrecuencia(+$('[data-frecuencia]').value, false),
            posicion: () => pintarPosicion(false)
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarRutina, 'copiar-rutina': copiarRutina },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarComprobaciones(); pintarFrecuencia(2, false); pintarPosicion(false); pintarExpresiones(); pintarMicro(); pintarErrores(); pintarOrdenar(); cargarRutina(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya describes tus hábitos con frecuencia y detalle.' }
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
