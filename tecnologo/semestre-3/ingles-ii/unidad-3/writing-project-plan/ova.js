/* =========================================================
   OVA Writing a Short Project Plan · Familia Idiomas
   (Inglés II tecnólogo, unidad 3). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-project-plan-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['partes', 'objetivo', 'roles', 'tiempo', 'riesgos'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-project-plan-paso1';
    const CLAVE_TEXTO = 'ova-ii-project-plan-texto';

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
        partes: {
            tarjetas: [ ['target', '1. Goal', '', '«We are going to build an app that helps students find tutors.»', 'We are going to build an app that helps students find tutors.'],
                ['list-checks', '2. Features', '', '«Users will be able to search, book and rate tutors.»', 'Users will be able to search, book and rate tutors.'],
                ['users', '3. Team and roles', '', '«Mateo will be the developer. Lina is responsible for the design.»', 'Mateo will be the developer. Lina is responsible for the design.'],
                ['calendar-range', '4. Timeline', '', '«We will finish the prototype by week 4.»', 'We will finish the prototype by week four.'],
                ['wrench', '5. Tools', '', '«We are going to use React, Node.js and GitHub.»', 'We are going to use React, Node J S and GitHub.'],
                ['triangle-alert', '6. Risks', '', '«If the API is slow, we will use a cache.»', 'If the API is slow, we will use a cache.']],
            minimo: 5, pista: 'Toca para ver el ejemplo',
            pregunta: ['«We are going to use Python and PostgreSQL» belongs to…', ['Goal', 'Tools', 'Risks'], 1, 'Correct! Son herramientas: Tools.', 'Python y PostgreSQL son herramientas.'],
            fin: '¡Muy bien! Conoces las partes de un plan.'
        },
        objetivo: {
            tarjetas: [ ['', 'The goal of the project is to…', '', '<b>El objetivo del proyecto es…</b><br>«The goal of the project is to reduce lines in the cafeteria.»', 'The goal of the project is to reduce lines in the cafeteria.'],
                ['', 'We are going to build / create…', '', '<b>Vamos a construir / crear…</b><br>«We are going to build a web app for the library.»', 'We are going to build a web app for the library.'],
                ['', 'It will help… to…', '', '<b>Ayudará a… a…</b><br>«It will help teachers to save time.»', 'It will help teachers to save time.'],
                ['', 'The target users are…', '', '<b>Los usuarios a los que se dirige son…</b><br>«The target users are first-year students.»', 'The target users are first-year students.']],
            pista: 'Toca para ver el ejemplo',
            pregunta: ['which goal is the clearest?', ['We are going to do an app.', 'We are going to build a mobile app that helps students share notes.', 'App for things.'], 1, 'Correct! Dice qué, para quién y para qué.', 'Un buen objetivo dice qué, para quién y para qué.'],
            fin: '¡Excelente! Escribes un objetivo claro.'
        },
        roles: {
            tarjetas: [ ['briefcase', 'project manager', '', 'Organiza el equipo y las fechas.<br>«Ana is going to be the project manager.»', 'Ana is going to be the project manager.'],
                ['palette', 'UI/UX designer', '', 'Diseña las pantallas y la experiencia.<br>«Lina is responsible for the design.»', 'Lina is responsible for the design.'],
                ['monitor', 'front-end developer', '', 'Programa lo que el usuario ve.', 'front end developer'],
                ['server', 'back-end developer', '', 'Programa el servidor y la base de datos.<br>«Mateo will be in charge of the database.»', 'Mateo will be in charge of the database.'],
                ['test-tube', 'tester (QA)', '', 'Prueba la aplicación y reporta errores.', 'tester. Q A.']],
            minimo: 4, pista: 'Toca para ver qué hace',
            juego: { filas: [ ['Program the buttons and menus of the home page.', 'f'], ['Create the database tables.', 'b'], ['Build the login API.', 'b'], ['Make the page responsive for phones.', 'f'], ['Write the server logic for payments.', 'b'], ['Add animations to the main screen.', 'f']],
                cats: [ ['f', 'Front-end developer'], ['b', 'Back-end developer']], mal: 'Lo que el usuario ve es front-end; el servidor y los datos, back-end.' },
            fin: '¡Muy bien! Asignas cada tarea al rol correcto.'
        },
        tiempo: {
            tarjetas: [ ['', 'in week 3', '', '<b>en la semana 3</b><br>«We are going to test the app in week 7.»', 'We are going to test the app in week seven.'],
                ['', 'by + fecha', '', '<b>a más tardar</b><br>«We will finish the design by March 15.»', 'We will finish the design by March fifteenth.'],
                ['', 'from… to…', '', '<b>desde… hasta…</b><br>«From week 3 to week 6, we will program.»', 'From week three to week six, we will program.'],
                ['', 'until', '', '<b>hasta</b><br>«We will work on the design until Friday.»', 'We will work on the design until Friday.'],
                ['', 'at the end of…', '', '<b>al final de…</b><br>«We will present it at the end of the semester.»', 'We will present it at the end of the semester.'],
                ['', 'before / after', '', '<b>antes / después</b><br>«Before the presentation, we are going to test it.»', 'Before the presentation, we are going to test it.']],
            minimo: 5, pista: 'Toca para ver el ejemplo',
            pregunta: ['«We will deliver the prototype ___ April 30» (no later than that day).', ['by', 'in', 'from'], 0, 'Correct! by = a más tardar.', 'Para una fecha límite se usa by.'],
            fin: '¡Excelente! Ubicas cada tarea en el tiempo.'
        },
        riesgos: {
            tarjetas: [ ['', 'Risk: we don\'t have much time.', '', '<b>Solution:</b> we are going to work in short sprints.', 'Risk: we don\'t have much time. Solution: we are going to work in short sprints.'],
                ['', 'If the server is slow, …', '', '<b>…we will move it to the cloud.</b><br>If + presente, will + verbo.', 'If the server is slow, we will move it to the cloud.'],
                ['', 'Risk: nobody knows Flutter.', '', '<b>Solution:</b> we will take a free online course.', 'Risk: nobody knows Flutter. Solution: we will take a free online course.'],
                ['', 'If a team member is sick, …', '', '<b>…another member will do his or her tasks.</b>', 'If a team member is sick, another member will do his or her tasks.']],
            pista: 'Toca para ver la solución',
            juego: { filas: [ ['The API may change without notice.', 'r'], ['We will make a backup every day.', 's'], ['Two members have exams in week 5.', 'r'], ['We are going to finish the hard tasks in week 4.', 's'], ['We could lose the data.', 'r'], ['We will ask the teacher for help.', 's']],
                cats: [ ['r', 'Risk'], ['s', 'Solution']], mal: 'Un riesgo es un problema posible; una solución dice qué van a hacer (will / going to).' },
            pregunta: ['complete: «If the tests fail, we ___ fix the bugs before the demo.»', ['will', 'are', 'did'], 0, 'Correct! If + presente, will + verbo.', 'Después de la condición va will + verbo.'],
            fin: '¡Muy bien! Tu plan anticipa los problemas.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const ORDEN = {
        plan: { mision: 'm1', insignia: 'plan', xp: 30, retro: 'm1',
            pasos: ['Goal: we are going to build ParkEasy, a web app that helps students find parking at the University of Córdoba, in Montería.', 'Features: users will see a live map, get notifications and book a space.',
                'Team: Camilo is going to be the project manager and Valentina will be the developer.', 'Timeline: we will finish the prototype by April 30 and present it in week 8.',
                'Tools: we are going to use Vue, Firebase and GitHub.', 'Risks: if the sensors fail, we will use reports from the users.'],
            pista: n => ['Empieza por el objetivo.', 'Después, las funciones.', 'Luego, el equipo.', 'Ahora, el cronograma.', 'Después, las herramientas.', 'Al final, los riesgos.'][n],
            fin: '¡Plan en orden! Objetivo, funciones, equipo, cronograma, herramientas y riesgos.', hecho: 'Misión completada: el plan está en orden.' }
    };
    const FILAS = {
        leer: { mision: 'm2', insignia: 'leer', xp: 30, retro: 'm2',
            filas: [ ['What is StudyBuddy?', ['a web game', 'a mobile app for study groups', 'a network for teachers'], 1],
                ['Who is going to design the app?', ['Sofía', 'Laura', 'Andrés'], 0],
                ['What is Andrés\'s role?', ['project manager', 'tester', 'back-end developer'], 2],
                ['When are they going to test the app?', ['in weeks 3–6', 'in week 7', 'in week 1'], 1],
                ['Which tool is for the design?', ['Firebase', 'Figma', 'GitHub'], 1],
                ['What is the main risk?', ['little experience with Flutter', 'no money', 'a small team'], 0],
                ['How long is the project?', ['4 weeks', '6 months', '8 weeks'], 2]],
            pista: 'Busca la parte del plan que responde: Goal, Team, la tabla, Tools o Risks.', fin: '¡Siete de siete! Entiendes un plan de proyecto completo.', hecho: 'Misión completada: leíste el plan.' }
    };
    const LISTAS = {
        partes3: { mision: 'paso1', retro: 'partes3', banco: ['Goal', 'Features', 'Team', 'Timeline', 'Risks'],
            filas: [ ['The goal of the project is to reduce the time students spend in lines.', 'Goal'], ['Users will be able to pay online and download receipts.', 'Features'], ['Julián is responsible for the database.', 'Team'],
                ['We are going to finish the design by March 10.', 'Timeline'], ['If the server is slow, we will move to the cloud.', 'Risks'], ['The app will have a dark mode and notifications.', 'Features'],
                ['María will be in charge of the tests.', 'Team'], ['We don\'t have much time, so we are going to work in short sprints.', 'Risks']],
            pista: 'Goal = qué y para qué; Features = qué hará la app; Team = quién; Timeline = cuándo; Risks = problemas y soluciones.', fin: '¡Ocho de ocho! Ahora escribe tu plan.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu plan de proyecto.' }
    };

    const NO_S = new Set(['access', 'process', 'focus', 'discuss', 'pass', 'express', 'this', 'us', 'as', 'is', 'his', 'its', 'always', 'sometimes', 'also', 'users', 'apps', 'students', 'people', 'clients', 'teachers', 'besides', 'afterwards', 'was']);
    const LUGARES = new Set(['classes', 'schools', 'companies', 'offices', 'stores', 'las', 'los', 'paris', 'texas']);
    const ESCRITURA = {
        requisitos: [ ['oraciones', 7, (v, t) => contarOraciones(t)],
            ['futuro', 3, v => (v.match(/(\b(am|is|are|isn't|aren't)( [a-z'-]+){0,3}|('m|'s|'re|\bnot)( [a-z]+)?) going to [a-z]+|(\bwill|\bwon't|'ll) [a-z]+/g) || []).length],
            ['tiempo', 2, v => contarDistintos(v, /\b(in (week|sprint|month) \d+|weeks? \d+|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|(january|february|march|april|may|june|july|august|september|october|november|december)( \d+)?|\d+|week( \d+)?|tomorrow|next [a-z]+|the end of [a-z0-9 ]+|the \d+[a-z]*)|(from|until) [a-z0-9]+( \d+)?|at the (end|beginning) of [a-z ]+|next [a-z]+|tomorrow|in (january|february|march|april|may|june|july|august|september|october|november|december|20\d\d|(\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|twelve|a few|a couple of|some|the (first|second|third|fourth|last|next)) (days?|weeks?|months?|years?|sprints?))|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday|(january|february|march|april|may|june|july|august|september|october|november|december) \d+|the \d+[a-z]*)|(before|after) (the |our |my |that )?[a-z0-9]+( \d+)?|for (\d+|a|one|two|three|four|five|six|seven|eight|nine|ten|twelve|a few|a couple of|some) (days?|weeks?|months?)|this (week|month|semester|year)|during (the )?[a-z]+)\b/g)],
            ['roles', 1, v => /\b(responsible for|in charge of|(project )?managers?|developers?|programmers?|designers?|testers?|leaders?|analysts?|scrum master|product owner|coordinator)\b/.test(v) ? 1 : 0],
            ['riesgo', 1, v => /\b(risk|problem|if [a-z]+)/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 7 oraciones', futuro: 'usa 3 frases con going to o will', tiempo: 'agrega 2 expresiones de tiempo (in week 3, by May 30, from week 2…)', roles: 'di quién hace qué (is responsible for…, will be the developer)', riesgo: 'agrega un riesgo y su solución (Risk: … / If…, we will…)' },
        errores: [ [/(?<!\b(the|his|her|their|our|my|your|a|strong) )\b(will|won't) to [a-z]+/, m => { const w = m[0].split(' ')[0]; return `Después de ${w} no va «to»: «${w} + verbo».`; }],
            [v => verboConS(v, /\b(will|won't)( not)? ([a-z]+s)\b/g, NO_S) || [...v.matchAll(/('ll|\bgoing to)( not)? ([a-z]+s)\b/g)].find(x => !NO_S.has(x[3]) && !LUGARES.has(x[3]) && !/ss$/.test(x[3])), m => `Después de ${m[1]} el verbo va sin -s: «${m[1]} ${base(m[3])}».`],
            [sinBe, m => `Falta el verbo be: «${m[1]} ${m[1] === 'i' ? 'am' : ['he', 'she', 'it'].includes(m[1]) ? 'is' : 'are'} going to…».`],
            [/\bgoing to (?!(?:bring|sing|ring|ping|training|meeting|something|anything|everything)\b)([a-z]+ing)\b/, m => `Después de going to va el verbo base: no «going to ${m[1]}».`],
            [/\bthe (goal|objective|aim) (of [a-z ]+ )?is (build|create|make|develop|design|help|reduce)\b/, m => `Falta «to»: «the ${m[1]} ${m[2] || ''}is to ${m[3]}…».`],
            [/\bresponsible of\b/, 'Se dice «responsible for»: «she is responsible for the design».'],
            [/\bin charge (on|for)\b/, 'Se dice «in charge of»: «he will be in charge of the tests».'],
            [/\bin the week (\d+)/, m => `Sin artículo: «in week ${m[1]}».`]],
        antes: 'Primero completa el paso 1: ¿qué parte es? (lámina anterior).',
        insignia: 'planificador', fin: '¡Plan listo! Cópialo, entrégalo por la plataforma del curso y prepáralo para socializarlo en clase.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which part of a plan says WHAT the team is going to build and WHY?', opciones: ['the goal', 'the tools', 'the timeline', 'the risks'], correcta: 0, bien: 'Correcto: el objetivo.', mal: 'Qué y para qué = goal.', objetivo: 'o1' },
        { pregunta: '«If the API is slow, we will use a cache» belongs to…', opciones: ['risks', 'features', 'team', 'goal'], correcta: 0, bien: 'Correcto: es un riesgo con su solución.', mal: 'Un problema posible y su solución van en Risks.', objetivo: 'o1' },
        { pregunta: 'Choose the correct sentence.', opciones: ['Lina is responsible for the design.', 'Lina is responsible of the design.', 'Lina responsible for the design.', 'Lina is responsible to design the design.'], correcta: 0, bien: 'Correcto: responsible for.', mal: 'Se dice responsible for.', objetivo: 'o2' },
        { pregunta: 'Who creates the database and the server logic?', opciones: ['the back-end developer', 'the UI/UX designer', 'the tester', 'the users'], correcta: 0, bien: 'Correcto: back-end.', mal: 'El servidor y los datos son back-end.', objetivo: 'o2' },
        { pregunta: 'Complete: «We will finish the prototype ___ May 30» (no later than).', opciones: ['by', 'in', 'on the', 'from'], correcta: 0, bien: 'Correcto: by = a más tardar.', mal: 'Fecha límite = by.', objetivo: 'o3' },
        { pregunta: 'Choose the correct plan sentence.', opciones: ['In week 7, we are going to test the app.', 'In the week 7, we going to test the app.', 'In week 7, we will tests the app.', 'In week 7, we are going to testing the app.'], correcta: 0, bien: 'Correcto: in week 7 + are going to + verbo.', mal: 'Sin artículo y con are going to + verbo base.', objetivo: 'o3' },
        { pregunta: 'Which goal is the best for a project plan?', opciones: ['The goal of the project is to build a web app that helps students find tutors.', 'The goal is build app.', 'We do an app maybe.', 'App for students good.'], correcta: 0, bien: 'Correcto: qué, para quién y para qué.', mal: 'Busca el objetivo completo y correcto.', objetivo: 'o4' },
        { pregunta: 'Which text is the best short project plan?', opciones: ['We are going to build a library app. Ana will be the developer. We will finish it by week 8. If we need help, we will ask the teacher.', 'Library app. Good. Fast.', 'We going to build an app and we finishing.', 'The app is going to be nice and good and nice.'], correcta: 0, bien: 'Correcto: objetivo, rol, fecha y riesgo.', mal: 'Un buen plan tiene objetivo, roles, fechas y riesgos.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-partes3': b => comprobarListas('partes3', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya escribes y presentas el plan de un proyecto en inglés.' }
        }
    });
})();
