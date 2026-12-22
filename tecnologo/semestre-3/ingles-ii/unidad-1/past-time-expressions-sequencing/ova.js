/* =========================================================
   OVA Past Time Expressions and Sequencing Words · Familia Idiomas
   (Inglés II tecnólogo, unidad 1). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-past-time-expressions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['expresiones', 'preposiciones', 'secuencia', 'conectores', 'cronologia'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-past-time-expressions-paso1';
    const CLAVE_TEXTO = 'ova-ii-past-time-expressions-texto';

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
        expresiones: {
            tarjetas: [ ['calendar-range', 'yesterday', '', '<b>ayer</b><br>«I installed Linux yesterday.»', 'I installed Linux yesterday.'],
                ['calendar-range', 'last week / month / year', '', '<b>la semana pasada…</b><br>«We launched the app last month.»', 'We launched the app last month.'],
                ['clock', 'two days ago', '', '<b>hace dos días</b><br>Cantidad de tiempo + ago.<br>«The server crashed two days ago.»', 'The server crashed two days ago.'],
                ['coffee', 'this morning', '', '<b>esta mañana</b><br>«I fixed the bug this morning.»', 'I fixed the bug this morning.'],
                ['calendar-range', 'the day before yesterday', '', '<b>anteayer</b><br>«They sent the report the day before yesterday.»', 'They sent the report the day before yesterday.'],
                ['clock', 'in 2020', '', '<b>en 2020</b><br>Con años se usa in.<br>«I started programming in 2020.»', 'I started programming in 2020.']],
            juego: { filas: [ ['yesterday', 'p'], ['tomorrow', 'n'], ['last night', 'p'], ['next week', 'n'], ['two hours ago', 'p'], ['in two hours', 'n']],
                cats: [ ['p', 'Past'], ['n', 'Not past']], mal: 'Last y ago miran hacia atrás; next, tomorrow e in two hours miran hacia adelante.' },
            pregunta: ['«three days ago» means…', ['hace tres días', 'en tres días', 'durante tres días'], 0, 'Correct! Ago = hace.', 'Ago va después de la cantidad de tiempo: hace…'],
            fin: '¡Muy bien! Ubicas los hechos en el pasado.'
        },
        preposiciones: {
            tarjetas: [ ['calendar-range', 'in', 'años, meses, décadas', '«in 2019», «in March», «in the 1990s»', 'in 2019. in March.'],
                ['calendar-range', 'on', 'días y fechas', '«on Monday», «on May 5th»', 'on Monday. on May fifth.'],
                ['clock', 'at', 'horas y momentos', '«at 9:00», «at noon», «at night»', 'at nine o\'clock. at noon.'],
                ['ban', 'sin preposición', 'last, yesterday, ago', '«last Monday», no «on last Monday».', 'last Monday']],
            juego: { filas: [ ['___ 2019', 'in'], ['___ Friday', 'on'], ['___ 10:30', 'at'], ['___ July', 'in'], ['___ June 3rd', 'on'], ['___ midnight', 'at']],
                cats: [ ['in', 'in'], ['on', 'on'], ['at', 'at']], mal: 'Años y meses: in; días y fechas: on; horas: at.' },
            pregunta: ['which one is correct?', ['on last Monday', 'last Monday', 'in last Monday'], 1, 'Correct! Last no lleva preposición.', 'Con last no se usa in, on ni at.'],
            fin: '¡Excelente! Ya usas in, on y at sin dudar.'
        },
        secuencia: {
            tarjetas: [ ['', 'First,', 'primero', 'First, we designed the screens.'], ['', 'Then,', 'luego', 'Then, we wrote the code.'],
                ['', 'Next,', 'después', 'Next, we tested the app with ten users.'], ['', 'After that,', 'después de eso', 'After that, we fixed five bugs.'],
                ['', 'Later,', 'más tarde', 'Later, we uploaded the app to the store.'], ['', 'Finally,', 'por último', 'Finally, we celebrated with pizza!']],
            pista: 'Toca para ver el paso',
            pregunta: ['which word introduces the LAST event of a story?', ['First', 'Next', 'Finally'], 2, 'Correct! Finally = por último.', 'El último hecho va con finally.'],
            fin: '¡Muy bien! Ordenas una historia paso a paso.'
        },
        conectores: {
            tarjetas: [ ['zap', 'when', 'cuando', '«When I opened the app, it crashed.»', 'When I opened the app, it crashed.'],
                ['arrow-left-right', 'before', 'antes de', '«I checked the code before I sent it.»', 'I checked the code before I sent it.'],
                ['arrow-right', 'after', 'después de', '«After the meeting, we fixed the bug.»', 'After the meeting, we fixed the bug.']],
            juego: { filas: [ ['After I saved the file, I closed the program.', 'b'], ['Before to start, I read the manual.', 'm'], ['When I clicked the button, nothing happened.', 'b'], ['After finish the test, we went home.', 'm'], ['I backed up the files before I updated the system.', 'b'], ['We went home after that we fixed it.', 'm']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Después de before y after va un sujeto + verbo (before I started) o un sustantivo (after the meeting), no «to start».' },
            fin: '¡Muy bien! Unes dos hechos con when, before y after.'
        },
        cronologia: {
            tarjetas: [ ['', '8:45', 'Users reported a problem', 'Users reported that the website was slow.'], ['', '9:00', 'The team checked the logs', 'The team checked the logs and found many errors.'],
                ['', '9:30', 'They restarted the server', 'They restarted the server, but the problem continued.'], ['', '10:15', 'Pedro found the bug', 'Pedro found a bug in the new search function.'],
                ['', '11:00', 'The site worked again', 'The team removed the function and the site worked again.']],
            pista: 'Toca para leer',
            pregunta: ['what happened after the team restarted the server?', ['The site worked immediately', 'The problem continued', 'Users reported a problem'], 1, 'Correct! «but the problem continued».', 'Lee el momento de las 9:30.'],
            fin: '¡Excelente! Lees una cronología en inglés.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const ORDEN = {
        hackathon: { mision: 'm1', insignia: 'historia', xp: 30, retro: 'm1',
            pasos: ['Last year, my team entered a hackathon at the University of Córdoba.', 'First, we chose a problem: students lost their class notes.', 'Then, we designed a simple notes app on paper.',
                'Next, we programmed the app for twenty hours.', 'After that, we presented it to the judges.', 'Finally, we won first prize!'],
            pista: n => ['La historia empieza con el contexto: last year.', 'Antes de diseñar, eligieron el problema: first.', 'Después de elegir el problema, diseñaron: then.', 'Con el diseño listo, programaron: next.', 'Al terminar de programar, lo presentaron: after that.', 'El final de la historia: finally.'][n],
            fin: '¡Historia en orden! Las palabras de secuencia te guiaron.', hecho: 'Misión completada: la historia está en orden.' }
    };
    const FILAS = {
        cuando: { mision: 'm2', insignia: 'tiempo', xp: 30, retro: 'm2',
            filas: [ ['The company launched the app ___ 2021.', ['in', 'on', 'at'], 0],
                ['We had the demo ___ Friday.', ['in', 'on', 'at'], 1],
                ['The server crashed ___ 3:15 a.m.', ['in', 'on', 'at'], 2],
                ['I started this course two months ___.', ['ago', 'before', 'last'], 0],
                ['___ week we tested the new version.', ['In', 'On', 'Last'], 2],
                ['The first iPhone was presented ___ January 9th, 2007.', ['in', 'on', 'at'], 1, null, 'Es una fecha completa: día y mes.'],
                ['The internet became popular ___ the 1990s.', ['in', 'on', 'at'], 0]],
            pista: 'Años, meses y décadas: in; días y fechas: on; horas: at; cantidad de tiempo + ago.', fin: '¡Siete de siete! Ubicas cada hecho en el tiempo.', hecho: 'Misión completada: las 7 oraciones están bien.' },
        reporte: { mision: 'paso1', retro: 'reporte',
            filas: [ ['When did users report the problem?', ['On Tuesday at 8:45 a.m.', 'On Thursday at 11:00', 'Two days ago'], 0],
                ['What did the support team check first?', ['The database', 'The web server', 'The backup'], 1],
                ['What did they find next?', ['An error in the payments table', 'A broken laptop', 'Nothing'], 0],
                ['What time did the page work again?', ['At 10:30', 'At 8:45', 'At 11:00'], 2],
                ['When did the team write the report?', ['The same day', 'Two days later', 'One week later'], 1]],
            pista: 'Busca las palabras de secuencia y las horas en el reporte.', fin: '¡Reporte comprendido! Ahora cuenta tu propia historia.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu historia.' }
    };
    const LISTAS = {};

    const DIAS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday';
    const MESES = 'january|february|march|april|may|june|july|august|september|october|november|december';
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, v => contarOraciones(v)],
            ['secuencia', 4, v => contarDistintos(v, /\b(first|then|next|after that|later|finally|afterwards|in the end)\b/g)],
            ['tiempo', 2, v => contarDistintos(v, new RegExp(`\\b(yesterday|last (night|week|month|year|semester|weekend|${DIAS})|[a-z0-9]+ (minutes?|hours?|days?|weeks?|months?|years?) ago|in (19|20)\\d\\d|on (${DIAS})|on (${MESES}) \\d{1,2}(st|nd|rd|th)?|at \\d{1,2}(:\\d\\d)?|this morning|in (${MESES}))\\b`, 'g'))],
            ['conector', 1, v => /\b(when|before|after) (i|we|he|she|they|you|it|the|my|our)\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', secuencia: 'usa 4 palabras de secuencia (first, then, next, after that, later, finally)', tiempo: 'usa 2 expresiones de tiempo (last week, two days ago, on Monday, at 9:00)', conector: 'une dos hechos con when, before o after (When I opened the app, it crashed)' },
        errores: [ [new RegExp(`\\b(on|in|at) (last (?:night|week|month|year|semester|weekend|${DIAS}|${MESES})|yesterday)\\b(?!')`), m => `Con ${m[2].split(' ')[0]} no va preposición: escribe «${m[2].split(' ')[0]}…», sin «${m[1]}».`],
            [/\bago (\d+|one|two|three|four|five|six|seven|eight|nine|ten|a) (minutes?|hours?|days?|weeks?|months?|years?)\b/, m => `Ago va después del tiempo: «${m[1]} ${m[2]} ago».`],
            [new RegExp(`\\b(in|at) (${DIAS})\\b`), m => `Con los días se usa on: «on ${m[2][0].toUpperCase() + m[2].slice(1)}».`],
            [/\b(on|at) ((19|20)\d\d)\b/, m => `Con los años se usa in: «in ${m[2]}».`],
            [/\b(in|on) (\d{1,2}(:\d\d)?) ?(a\.?m|p\.?m|o'clock)/, m => `Con las horas se usa at: «at ${m[2]}».`],
            [/\b(before|after) to [a-z]+/, 'Después de before y after no va «to»: «before I started…» o «before starting…».']],
        antes: 'Primero completa el paso 1: el reporte del incidente (lámina anterior).',
        insignia: 'incidente', fin: '¡Historia lista! Cópiala y entrégala por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which expression refers to the PAST?', opciones: ['two weeks ago', 'next month', 'tomorrow', 'in two weeks'], correcta: 0, bien: 'Correcto: ago mira hacia atrás.', mal: 'Ago = hace: es pasado.', objetivo: 'o1' },
        { pregunta: 'Complete: «I bought my first computer five years ___.»', opciones: ['ago', 'before', 'last', 'past'], correcta: 0, bien: 'Correcto: tiempo + ago.', mal: 'Hace cinco años = five years ago.', objetivo: 'o2' },
        { pregunta: 'Complete: «The meeting started ___ 10:00.»', opciones: ['at', 'in', 'on', '—'], correcta: 0, bien: 'Correcto: at con horas.', mal: 'Las horas van con at.', objetivo: 'o2' },
        { pregunta: 'Which sentence is correct?', opciones: ['We released version 2.0 last Monday.', 'We released version 2.0 on last Monday.', 'We released version 2.0 in last Monday.', 'We released version 2.0 at last Monday.'], correcta: 0, bien: 'Correcto: last sin preposición.', mal: 'Con last no se usa preposición.', objetivo: 'o2' },
        { pregunta: 'In which sentence is the time expression in the correct position?', opciones: ['We launched the app last week.', 'We launched last week the app.', 'We last week launched the app.', 'We launched the last week app.'], correcta: 0, bien: 'Correcto: la expresión de tiempo va al final.', mal: 'La expresión de tiempo va al final o al principio, no en medio de la oración.', objetivo: 'o1' },
        { pregunta: '«First, we wrote the code. ___, we tested it.» Choose the best word.', opciones: ['Then', 'Last week', 'Before', 'Ago'], correcta: 0, bien: 'Correcto: then = luego.', mal: 'El segundo paso va con then.', objetivo: 'o3' },
        { pregunta: 'Which sentence uses «before» correctly?', opciones: ['I saved my work before I closed the laptop.', 'I saved my work before to close the laptop.', 'Before close, I saved my work.', 'I saved before my work the laptop.'], correcta: 0, bien: 'Correcto: before + sujeto + verbo.', mal: 'Después de before va sujeto + verbo o -ing, no «to».', objetivo: 'o3' },
        { pregunta: 'Which text tells a past event in a clear order?', opciones: ['First, the app crashed. Then, we checked the logs. Finally, we fixed the bug.', 'Finally, the app crashed. First, we fixed the bug. Then, we checked.', 'The app crash. We check logs. We fix bug.', 'Then first finally the app crashed.'], correcta: 0, bien: 'Correcto: first, then, finally.', mal: 'Busca el texto con pasado y secuencia lógica.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya cuentas cuándo y en qué orden pasaron las cosas.' }
        }
    });
})();
