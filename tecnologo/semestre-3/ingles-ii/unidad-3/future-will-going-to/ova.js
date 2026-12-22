/* =========================================================
   OVA Future: Will and Going To · Familia Idiomas
   (Inglés II tecnólogo, unidad 3). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-future-will-going-to-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['will', 'decisiones', 'going', 'evidencia', 'cual'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-future-will-going-to-paso1';
    const CLAVE_TEXTO = 'ova-ii-future-will-going-to-texto';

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
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };
    function elegirFila(boton, fila, ok) {
        if (fila.classList.contains('bien')) return false;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        return true;
    }
    const plural = (n, uno, varios) => n === 1 ? uno : varios;
    const esc = s => String(s).replace(/"/g, '&quot;');
    const quitarEtiquetas = s => String(s).replace(/<[^>]+>/g, '');

    /* =====================================================
       ESTACIONES DEL CONTENIDO: tarjetas que se abren, un juego de
       clasificación opcional y una pregunta rápida. Cada estación es
       un descubrimiento.
       ===================================================== */
    const vistas = {}, preguntaBien = {};
    function pintarEstaciones() {
        Object.entries(ESTACIONES).forEach(([id, e]) => {
            vistas[id] = new Set();
            const t = $(`[data-tarjetas="${id}"]`);
            if (t) t.innerHTML = e.tarjetas.map(([ico, titulo, sub], i) => `<button type="button" class="tarjeta-e" data-tarjeta="${id}-${i}">${ico ? I(ico) : ''}<b>${titulo}</b>${sub ? `<em>${sub}</em>` : ''}<small data-txt>${e.pista || 'Toca para ver'}</small></button>`).join('');
            const j = $(`[data-juego="${id}"]`);
            if (j && e.juego) j.innerHTML = e.juego.filas.map(([txt], i) => `<div class="fila-ej" data-fila-j="${id}-${i}"><span>${txt}</span><div>${e.juego.cats.map(([k, n]) => `<button type="button" data-cat-j="${k}">${n}</button>`).join('')}</div></div>`).join('');
            const q = $(`[data-fila-q="${id}"]`);
            if (q && e.pregunta) q.innerHTML = `<span><b>Quick question:</b> ${e.pregunta[0]}</span><div>${e.pregunta[1].map((o, k) => `<button type="button" data-q-op="${k}">${o}</button>`).join('')}</div>`;
        });
    }
    function abrirTarjeta(boton) {
        const [id, i] = boton.dataset.tarjeta.split('-'), e = ESTACIONES[id], [, titulo, , detalle, decir] = e.tarjetas[+i];
        $('[data-txt]', boton).innerHTML = detalle; boton.classList.add('oido'); vistas[id].add(+i);
        voz.hablar(decir || quitarEtiquetas(titulo), boton);
        revisarEstacion(id, boton);
    }
    function elegirCatJ(boton) {
        const fila = boton.closest('[data-fila-j]'), [id, i] = fila.dataset.filaJ.split('-'), e = ESTACIONES[id], [txt, cat, decir] = e.juego.filas[+i];
        const ok = boton.dataset.catJ === cat;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(decir || quitarEtiquetas(txt), null);
        retro(id, ok, ok ? 'Correct!' : (e.juego.mal || 'Try again.'));
        revisarEstacion(id, boton);
    }
    function elegirQ(boton) {
        const fila = boton.closest('[data-fila-q]'), id = fila.dataset.filaQ, [, , c, bien, mal] = ESTACIONES[id].pregunta, ok = +boton.dataset.qOp === c;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) preguntaBien[id] = true;
        retro(id, ok, ok ? bien : mal);
        revisarEstacion(id, boton);
    }
    function revisarEstacion(id, boton) {
        const e = ESTACIONES[id], min = e.minimo || e.tarjetas.length;
        const faltan = Math.max(0, min - vistas[id].size);
        const juego = !e.juego || $$(`[data-fila-j^="${id}-"].bien`).length === e.juego.filas.length;
        const q = !e.pregunta || preguntaBien[id];
        if (!faltan && juego && q) { retro(id, true, e.fin); descubrir(id, boton); return; }
        if (boton.dataset.tarjeta === undefined && juego && q) retro(id, true, `Correct! ${plural(faltan, 'Abre 1 tarjeta más.', `Abre ${faltan} tarjetas más.`)}`);
    }

    /* =====================================================
       MISIONES DE FILAS: cada fila tiene opciones; se resuelve fila
       por fila y la misión se completa cuando todas están bien.
       ===================================================== */
    function hechaFilas(cfg) { return cfg.mision === 'paso1' ? paso1Hecho() || !!estado.misiones.m3 : !!estado.misiones[cfg.mision]; }
    function pintarFilas() {
        Object.entries(FILAS).forEach(([id, cfg]) => {
            const hecho = hechaFilas(cfg);
            $(`[data-filas="${id}"]`).innerHTML = cfg.filas.map(([txt, ops, c], i) => `<div class="fila-ej${hecho ? ' bien' : ''}" data-fila-m="${id}-${i}"><span>${txt}</span><div>${ops.map((o, k) => `<button type="button" data-op-m="${k}"${hecho && k === c ? ' class="ok"' : ''}>${o}</button>`).join('')}</div></div>`).join('');
            if (hecho) retro(cfg.retro, true, cfg.hecho);
        });
    }
    function elegirOpM(boton) {
        const fila = boton.closest('[data-fila-m]'), [id, i] = fila.dataset.filaM.split('-'), cfg = FILAS[id];
        if (hechaFilas(cfg)) return;
        const [txt, ops, c, decir, pista] = cfg.filas[+i], ok = +boton.dataset.opM === c;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(decir || quitarEtiquetas(txt).replace(/_{2,}/, ops[c]), null);
        const bien = $$(`[data-fila-m^="${id}-"].bien`).length, total = cfg.filas.length;
        if (bien === total) terminar(cfg, boton);
        else retro(cfg.retro, ok, ok ? `Correct! Llevas ${bien} de ${total}.` : (pista || cfg.pista || 'Lee otra vez y elige otra opción.'));
    }
    function terminar(cfg, boton) {
        if (cfg.mision === 'paso1') {
            try { localStorage.setItem(CLAVE_PASO1, '1'); } catch { /* sin almacenamiento */ }
            retro(cfg.retro, true, cfg.fin);
            return;
        }
        const nueva = completarMision(cfg.mision, cfg.insignia, cfg.xp, boton);
        retro(cfg.retro, true, nueva ? cfg.fin : '¡Correcto! Ya habías completado esta misión.');
    }

    /* =====================================================
       MISIONES DE LISTAS: cada fila se resuelve con una lista
       desplegable; se comprueba con un botón.
       ===================================================== */
    function pintarListas() {
        Object.entries(LISTAS).forEach(([id, cfg]) => {
            const hecho = hechaFilas(cfg), banco = cfg.banco || [...new Set(cfg.filas.map(f => f[1]))].sort();
            $(`[data-listas="${id}"]`).innerHTML = cfg.filas.map(([txt, r], i) => `<label class="fila-lista${hecho ? ' bien' : ''}"><span>${txt}</span><select data-lista="${id}-${i}" aria-label="${esc(quitarEtiquetas(txt))}"${hecho ? ' disabled' : ''}><option value="">— elige —</option>${banco.map(w => `<option${hecho && w === r ? ' selected' : ''}>${w}</option>`).join('')}</select></label>`).join('');
            if (hecho) retro(cfg.retro, true, cfg.hecho);
        });
    }
    function comprobarListas(id, boton) {
        const cfg = LISTAS[id];
        if (hechaFilas(cfg)) return;
        let bien = 0;
        cfg.filas.forEach(([, r], i) => {
            const sel = $(`[data-lista="${id}-${i}"]`), ok = sel.value === r, f = sel.closest('label');
            f.classList.toggle('bien', ok); f.classList.toggle('mal', !ok && sel.value !== '');
            if (ok) bien++;
        });
        if (bien === cfg.filas.length) { $$(`[data-lista^="${id}-"]`).forEach(s => { s.disabled = true; }); terminar(cfg, boton); }
        else retro(cfg.retro, false, `Tienes ${bien} de ${cfg.filas.length}. ${cfg.pista || ''}`);
    }

    /* =====================================================
       MISIONES DE ORDEN: se tocan los pasos en el orden correcto.
       ===================================================== */
    const ordenHecho = {};
    function pintarOrden() {
        Object.entries(ORDEN).forEach(([id, cfg]) => {
            const hecho = hechaFilas(cfg);
            ordenHecho[id] = hecho ? cfg.pasos.length : 0;
            let orden = cfg.pasos.map((_, i) => i);
            if (!hecho) { orden = mezclar(orden); if (orden.every((x, i) => x === i)) orden.reverse(); }
            $(`[data-orden-banco="${id}"]`).innerHTML = hecho ? '' : orden.map(i => `<button type="button" data-paso-o="${id}-${i}">${cfg.pasos[i]}</button>`).join('');
            $(`[data-orden-linea="${id}"]`).innerHTML = hecho ? cfg.pasos.map(p => `<li>${p}</li>`).join('') : '';
            if (hecho) retro(cfg.retro, true, cfg.hecho);
        });
    }
    function tocarPasoO(boton) {
        const [id, i] = boton.dataset.pasoO.split('-'), cfg = ORDEN[id];
        if (+i !== ordenHecho[id]) {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 600);
            retro(cfg.retro, false, cfg.pista(ordenHecho[id]));
            return;
        }
        ordenHecho[id]++;
        boton.remove();
        $(`[data-orden-linea="${id}"]`).insertAdjacentHTML('beforeend', `<li>${cfg.pasos[+i]}</li>`);
        animar($(`[data-orden-linea="${id}"] li:last-child`), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
        voz.hablar(quitarEtiquetas(cfg.pasos[+i]), null);
        if (ordenHecho[id] === cfg.pasos.length) terminar(cfg, boton);
        else retro(cfg.retro, true, `Correct! Paso ${ordenHecho[id]} de ${cfg.pasos.length}.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: escritura con requisitos y revisión de errores
       ===================================================== */
    const paso1Hecho = () => { try { return localStorage.getItem(CLAVE_PASO1) === '1'; } catch { return false; } };
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const r = {};
        ESCRITURA.requisitos.forEach(([k, meta, contar]) => { r[k] = [contar(v, t), meta]; });
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    const contarOraciones = (t, min = 3) => (t.match(/[^.!?\n]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= min).length;
    const contarDistintos = (v, re) => new Set((v.match(re) || []).map(x => x.trim())).size;
    /* La oración donde está la posición i: lo que va antes, y si es una pregunta. */
    const frase = (v, i) => {
        const antes = v.slice(0, i).split(/[.!?:;](?=\s|$)/).pop(), fin = v.slice(i).match(/[.!?](?=\s|$)/);
        return { antes: antes.trim(), pregunta: !!fin && fin[0] === '?' };
    };
    const base = w => ({ has: 'have', does: 'do', goes: 'go' })[w] || w.replace(/(sh|ch|x|ss)es$/, '$1').replace(/ies$/, 'y').replace(/s$/, '');
    /* Verbo con -s después de un modal. En «Can users share files?» el modal abre la pregunta y users es el sujeto. */
    const verboConS = (v, re, permitidas) => [...v.matchAll(re)].find(x => {
        const f = frase(v, x.index);
        return !permitidas.has(x[3]) && !/ss$/.test(x[3]) && !f.pregunta && !/(^|\b(how|what|when|where|why|who|which|so|then|,))$/.test(f.antes) && !/^[\d\s)*-]*$/.test(f.antes);
    });
    /* «we going to» sin am / is / are; «How are we going to do it?» y «Are Ana and I going to…?» están bien. */
    const sinBe = v => [...v.matchAll(/\b(i|we|you|they|he|she|it) going to\b/g)].find(x => {
        const f = frase(v, x.index);
        return !/(\b(am|is|are|was|were|be|isn't|aren't|wasn't|weren't)|'s|'re)( not)?$/.test(f.antes) && !(f.pregunta && /\b(am|is|are|was|were|isn't|aren't)\b|'s\b|'re\b/.test(f.antes));
    });
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, ESCRITURA.antes); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) { retro('m3', false, `Te falta: ${falta.map(k => ESCRITURA.pistas[k]).join('; ')}.`); return; }
        for (const [re, msg] of ESCRITURA.errores) {
            const m = typeof re === 'function' ? re(v) : v.match(re);
            if (m) { retro('m3', false, typeof msg === 'function' ? msg(m) : msg); return; }
        }
        const nueva = completarMision('m3', ESCRITURA.insignia, 40, boton);
        retro('m3', true, nueva ? ESCRITURA.fin : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(CLAVE_TEXTO, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* El motor resuelve los casos; aquí se suma la explicación (data-porque) */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'); if (!b) return;
        const caso = b.closest('.m3-caso'), id = b.closest('[data-mision-casos]').dataset.misionCasos;
        setTimeout(() => {
            const r = $(`[data-retro="${id}"]`);
            if (r && caso.dataset.porque && b.classList.contains('ok')) r.insertAdjacentHTML('beforeend', ` <span class="porque">${I('lightbulb')} ${caso.dataset.porque}</span>`);
        }, 0);
    });

    function alClicKit(b) {
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); return true; }
        if (b.dataset.tarjeta !== undefined) { abrirTarjeta(b); return true; }
        if (b.dataset.catJ !== undefined) { elegirCatJ(b); return true; }
        if (b.dataset.qOp !== undefined) { elegirQ(b); return true; }
        if (b.dataset.opM !== undefined) { elegirOpM(b); return true; }
        if (b.dataset.pasoO !== undefined) { tocarPasoO(b); return true; }
        return false;
    }
    function iniciarKit() { pintarEstaciones(); pintarFilas(); pintarListas(); pintarOrden(); cargarTexto(); }


    /* =====================================================
       CONTENIDO: 5 descubrimientos
       ===================================================== */
    const ESTACIONES = {
        will: {
            tarjetas: [ ['check', 'AI will change our jobs.', 'afirmativa', 'will + verbo base (igual para todas las personas).', 'AI will change our jobs.'],
                ['ban', 'The old system won\'t work.', 'negativa', 'won\'t = will not.', 'The old system won\'t work.'],
                ['circle-help', 'Will the app be ready?', 'pregunta', 'Will + sujeto + verbo base.', 'Will the app be ready?'],
                ['message-square', 'I think it\'ll be popular.', 'con opinión', 'I think… / probably… + will. La contracción es \'ll.', 'I think it\'ll be popular.']],
            juego: { filas: [ ['The update will fixes the bug.', 'm'], ['I think robots will drive our cars.', 'b'], ['She wills finish the code tomorrow.', 'm'], ['Users won\'t like this design.', 'b'], ['Will to work the new version?', 'm'], ['It\'ll probably be cheaper next year.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Will no cambia (sin -s), no lleva to y va con el verbo base.' },
            fin: '¡Muy bien! Haces predicciones con will.'
        },
        decisiones: {
            tarjetas: [ ['', '«The server is down!»', '', '<b>— I\'ll restart it.</b><br>Decisión en el momento.', 'The server is down! I\'ll restart it.'],
                ['', '«I don\'t understand this error.»', '', '<b>— I\'ll help you.</b><br>Ofrecimiento.', 'I don\'t understand this error. I\'ll help you.'],
                ['', '«Please don\'t forget the report.»', '', '<b>— I won\'t forget, I promise.</b><br>Promesa.', 'Please don\'t forget the report. I won\'t forget, I promise.'],
                ['', '«Tea or coffee?»', '', '<b>— I\'ll have coffee, please.</b><br>Decisión en el momento.', 'Tea or coffee? I\'ll have coffee, please.']],
            pista: 'Toca para ver la respuesta',
            pregunta: ['the printer isn\'t working. You decide now: «___ call the technician.»', ['I\'ll', 'I\'m going', 'I'], 0, 'Correct! Decisión en el momento: I\'ll.', 'Decides en ese instante: I\'ll.'],
            fin: '¡Excelente! Usas I\'ll para decidir, ofrecer y prometer.'
        },
        going: {
            tarjetas: [ ['check', 'We\'re going to launch on Friday.', 'afirmativa', 'am / is / are + going to + verbo base.', 'We\'re going to launch on Friday.'],
                ['ban', 'She isn\'t going to use Java.', 'negativa', 'am not / isn\'t / aren\'t + going to.', 'She isn\'t going to use Java.'],
                ['circle-help', 'Are you going to test it?', 'pregunta', 'Am / Is / Are + sujeto + going to…?', 'Are you going to test it?'],
                ['message-square', 'Yes, I am. / No, I\'m not.', 'respuesta corta', 'Se responde con am / is / are.', 'Yes, I am. No, I\'m not.']],
            juego: { filas: [ ['We going to deploy the app.', 'm'], ['I\'m going to learn React this year.', 'b'], ['They are going to tests the API.', 'm'], ['Is he going to join the team?', 'b'], ['She is going to working at home.', 'm'], ['We aren\'t going to use that library.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Falta am / is / are, o el verbo no está en forma base.' },
            fin: '¡Muy bien! Hablas de planes con going to.'
        },
        evidencia: {
            tarjetas: [ ['', 'The CPU is at 99%.', '', '<b>It\'s going to crash!</b><br>Lo ves en el monitor.', 'The CPU is at 99%. It\'s going to crash!'],
                ['', 'Battery: 2%.', '', '<b>My laptop is going to turn off.</b>', 'Battery two percent. My laptop is going to turn off.'],
                ['', 'Download: 98%…', '', '<b>It\'s going to finish in a second.</b>', 'Download ninety eight percent. It\'s going to finish in a second.'],
                ['', 'Look at those dark clouds.', '', '<b>It\'s going to rain.</b>', 'Look at those dark clouds. It\'s going to rain.']],
            pista: 'Toca para ver la predicción',
            pregunta: ['the progress bar is at 99%. Choose:', ['The installation is going to finish.', 'The installation will to finish.', 'The installation finishes yesterday.'], 0, 'Correct! Hay evidencia: going to.', 'Lo estás viendo: going to.'],
            fin: '¡Excelente! Predices con evidencia.'
        },
        cual: {
            tarjetas: [ ['sparkles', 'will', '', 'Predicción por opinión (I think…), decisión en el momento, ofrecimiento y promesa.', 'will'],
                ['calendar-days', 'going to', '', 'Plan ya decidido o predicción con evidencia que estás viendo.', 'going to']],
            pista: 'Toca para ver cuándo se usa',
            juego: { filas: [ ['We bought the tickets. We ___ attend the technology fair in Montería.', 'g'], ['I think computers ___ be faster in 2030.', 'w'], ['— The bug is back! — I ___ check it now.', 'w'], ['The meeting is planned: we ___ review the code at 3.', 'g'], ['Look at the error log! The app ___ crash.', 'g'], ['Don\'t worry, I ___ tell anybody your password.', 'w']],
                cats: [ ['w', 'will / won\'t'], ['g', 'am / is / are going to']], mal: 'Plan decidido o evidencia = going to; opinión, decisión en el momento o promesa = will.' },
            pregunta: ['«I\'ve already decided: I ___ study cybersecurity next year.»', ['am going to', 'will', 'going'], 0, 'Correct! Ya está decidido: going to.', 'Es un plan ya decidido: am going to.'],
            fin: '¡Muy bien! Eliges entre will y going to.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const FILAS = {
        sprint: { mision: 'm1', insignia: 'sprint', xp: 30, retro: 'm1',
            filas: [ ['This sprint, we ___ build the login page.', ['are going to', 'is going to', 'going to'], 0],
                ['Carlos ___ design the database.', ['are going to', 'is going to', 'will to'], 1],
                ['I ___ work on the tests. It\'s on my list for this week.', ['will to', 'going to', 'am going to'], 2],
                ['We ___ add payments this time: it\'s for the next sprint.', ['aren\'t going to', 'won\'t to', 'isn\'t going'], 0],
                ['___ you going to use React or Vue?', ['Will', 'Are', 'Do'], 1],
                ['I think the client ___ like the new design.', ['is going', 'will', 'wills'], 1],
                ['It ___ be easy, but we can do it!', ['won\'t', 'isn\'t going', 'not will'], 0]],
            pista: 'Revisa am / is / are + going to para los planes, y will + verbo base para las opiniones.', fin: '¡Siete de siete! El plan del sprint está claro.', hecho: 'Misión completada: el sprint está planeado.' },
        chat: { mision: 'm2', insignia: 'chat', xp: 30, retro: 'm2',
            filas: [ ['Ana: «The tests failed again!»', ['I\'m going to check them yesterday.', 'Don\'t worry, I\'ll check them now.', 'I check them tomorrow.'], 1],
                ['Leo: «What are your plans for the weekend?»', ['I\'m going to finish my portfolio.', 'I\'ll to finish my portfolio.', 'I finish my portfolio last week.'], 0],
                ['Boss: «Can you send me the report today?»', ['Yes, I send.', 'Yes, I will. I\'ll send it at 5.', 'Yes, I going to send.'], 1],
                ['Ana: «The disk is 99% full.»', ['It wills stop.', 'It stops yesterday.', 'Oh no! The server is going to stop.'], 2],
                ['Leo: «Do you think AI will replace programmers?»', ['No, I don\'t think it will.', 'No, it isn\'t going.', 'No, it won\'t to.'], 0],
                ['Boss: «Who is going to present the demo?»', ['Marta is going to present it.', 'Marta will presents it.', 'Marta going to present it.'], 0]],
            pista: 'Decisión o promesa en el momento = I\'ll; plan = going to; evidencia = going to.', fin: '¡Seis de seis! Respondes en el chat como un profesional.', hecho: 'Misión completada: el chat del equipo está al día.' }
    };
    const LISTAS = {
        clasificar: { mision: 'paso1', retro: 'clasificar', banco: ['Plan', 'Prediction', 'Instant decision', 'Promise'],
            filas: [ ['We\'re going to migrate the database next week.', 'Plan'], ['I think the new version will be faster.', 'Prediction'], ['— The Wi-Fi isn\'t working. — I\'ll restart the router.', 'Instant decision'],
                ['I won\'t share your data. I promise.', 'Promise'], ['She is going to take an AWS course in May.', 'Plan'], ['In ten years, most apps will use AI.', 'Prediction'],
                ['— We need someone for the demo. — OK, I\'ll do it.', 'Instant decision'], ['I\'ll finish the documentation by Friday, I promise.', 'Promise']],
            pista: 'going to + fecha = plan; I think… will = predicción; I\'ll como respuesta = decisión; I promise = promesa.', fin: '¡Ocho de ocho! Ahora escribe tus planes y predicciones.', hecho: 'Paso 1 completo. Sigue con el paso 2: tus planes y predicciones.' }
    };
    const ORDEN = {};

    const NO_S = new Set(['access', 'process', 'focus', 'discuss', 'pass', 'express', 'miss', 'guess', 'cross', 'press', 'address', 'this', 'us', 'as', 'is', 'his', 'its', 'always', 'sometimes', 'perhaps', 'yes', 'less', 'class', 'also', 'users', 'apps', 'clients', 'people', 'students', 'programs', 'besides', 'nowadays', 'afterwards', 'was']);
    const LUGARES = new Set(['classes', 'schools', 'companies', 'offices', 'stores', 'las', 'los', 'paris', 'texas']);
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, (v, t) => contarOraciones(t)],
            ['going', 2, v => (v.match(/(\b(am|is|are|isn't|aren't)( [a-z'-]+){0,3}|('m|'s|'re|\bnot)( [a-z]+)?) going to [a-z]+/g) || []).length],
            ['will', 2, v => (v.match(/\b(will|won't|'ll)( not)? [a-z]+/g) || []).length],
            ['tiempo', 1, v => /\b(next [a-z]+|the (next|coming) [a-z0-9]+|tomorrow|tonight|soon|later|someday|one day|from now on|in the (near )?future|in (20\d\d|january|february|march|april|may|june|july|august|september|october|november|december|(week|month) \d+|(\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|twelve|a few|a couple of|some|the next [a-z0-9]+) (hours?|days?|weeks?|months?|years?|sprints?|semesters?))|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday|(january|february|march|april|may|june|july|august|september|october|november|december) \d+|the \d+)|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|20\d\d|\d+|tomorrow|next|the end)|at the end of|until (monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|next|tomorrow|the end|\d+)|(before|after) (the|our|my|we|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|week|\d+)|this (week|month|year|semester|weekend|afternoon|evening|sprint|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december))\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', going: 'escribe 2 planes con am / is / are going to', will: 'escribe 2 predicciones con will o won\'t (I think… will)', tiempo: 'agrega una expresión de futuro (next month, in 2027, soon)' },
        errores: [ [/(?<!\b(the|his|her|their|our|my|your|a|strong) )\b(will|won't) to [a-z]+/, m => { const w = m[0].split(' ')[0]; return `Después de ${w} no va «to»: «${w} + verbo».`; }],
            [v => verboConS(v, /\b(will|won't)( not)? ([a-z]+s)\b/g, NO_S) || [...v.matchAll(/('ll|\bgoing to)( not)? ([a-z]+s)\b/g)].find(x => !NO_S.has(x[3]) && !LUGARES.has(x[3]) && !/ss$/.test(x[3])), m => `Después de ${m[1]} el verbo va sin -s: «${m[1]} ${base(m[3])}».`],
            [v => { const m = [...v.matchAll(/\b(will|won't|going to) ([a-z]+ing)\b/g)].find(x => !['bring', 'thing', 'sing', 'ring', 'string', 'ping', 'during', 'nothing', 'something', 'anything', 'everything', 'training', 'meeting', 'beijing'].includes(x[2]) && !(x[1] !== 'going to' && frase(v, x.index).pregunta)); return m ? `Después de ${m[1]} va el verbo base: no «${m[1]} ${m[2]}».` : null; }, m => m],
            [sinBe, m => `Falta el verbo be: «${m[1]} ${m[1] === 'i' ? 'am' : ['he', 'she', 'it'].includes(m[1]) ? 'is' : 'are'} going to…».`],
            [/\b(am|is|are|i'm|we're|it's) will (?!and\b|who\b|from\b|is\b|smith\b)[a-z]/, 'Will no lleva am / is / are antes: «I will…», «it will…».'],
            [/\bwills\b/, 'Will no lleva -s: «she will…».'],
            [/\bwill can\b/, 'No se juntan dos modales: «will be able to…».'],
            [/\bgonna\b/, '«Gonna» es muy informal: en un texto escribe «going to».']],
        antes: 'Primero completa el paso 1: clasificar las oraciones (lámina anterior).',
        insignia: 'futurista', fin: '¡Plan listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Choose the correct prediction.', opciones: ['I think AI will help doctors.', 'I think AI wills help doctors.', 'I think AI will helps doctors.', 'I think AI will to help doctors.'], correcta: 0, bien: 'Correcto: will + verbo base.', mal: 'Will no cambia y va con el verbo base.', objetivo: 'o1' },
        { pregunta: 'Complete: «Don\'t worry, the new version ___ have that bug.»', opciones: ['won\'t', 'isn\'t', 'doesn\'t will', 'not will'], correcta: 0, bien: 'Correcto: won\'t = will not.', mal: 'La negativa de will es won\'t.', objetivo: 'o1' },
        { pregunta: 'Choose the correct plan.', opciones: ['We are going to launch the app in June.', 'We going to launch the app in June.', 'We are going launch the app in June.', 'We is going to launch the app in June.'], correcta: 0, bien: 'Correcto: are going to + verbo.', mal: 'Se necesita are + going to + verbo base.', objetivo: 'o2' },
        { pregunta: 'Complete the question: «___ she going to join the meeting?»', opciones: ['Is', 'Will', 'Does', 'Are'], correcta: 0, bien: 'Correcto: Is she going to…?', mal: 'Con she va is.', objetivo: 'o2' },
        { pregunta: 'You see that the laptop battery is at 1%. Which prediction is based on what you see?', opciones: ['It\'s going to turn off.', 'I think laptops will be cheaper next year.', 'I\'ll buy a new laptop, I promise.', 'It going to turn off.'], correcta: 0, bien: 'Correcto: ves la evidencia (1%), por eso going to.', mal: 'Una predicción con evidencia lleva is going to; I think… will es una opinión y I\'ll… I promise, una promesa.', objetivo: 'o3' },
        { pregunta: 'Your friend says: «I can\'t open the file.» You decide to help at that moment. What do you say?', opciones: ['Wait, I\'ll help you.', 'I\'m going to help you: I planned it last week.', 'Wait, I help you yesterday.', 'Wait, I going to help you.'], correcta: 0, bien: 'Correcto: ofrecimiento en el momento, I\'ll.', mal: 'Lo decides en ese momento, no es un plan de antes: I\'ll.', objetivo: 'o3' },
        { pregunta: 'Which sentence is a plan already decided?', opciones: ['We\'re going to use Python for the backend.', 'I think Python will be popular.', 'OK, I\'ll use Python.', 'Python will probably win.'], correcta: 0, bien: 'Correcto: going to para un plan.', mal: 'Los planes decididos van con going to.', objetivo: 'o4' },
        { pregunta: 'Which text is the best project plan?', opciones: ['Next month we are going to build the app. I think users will like it.', 'Next month we build the app yesterday.', 'We will to build. Users going to like.', 'Next month we going to built the app.'], correcta: 0, bien: 'Correcto: going to para el plan y will para la predicción.', mal: 'Busca el texto con going to y will bien formados.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-clasificar': b => comprobarListas('clasificar', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya hablas del futuro de tus proyectos en inglés.' }
        }
    });
})();
