/* =========================================================
   OVA Describing Apps and Websites · Familia Idiomas
   (Inglés I tecnólogo, unidad 3). Migrado del formato anterior: las
   estaciones de exploración pasan a ser los descubrimientos, y las
   actividades, las misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-describing-apps-and-websites-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['estructuras', 'adjetivos', 'tipos', 'modelo', 'gramatica'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-describing-apps-and-websites-paso1';
    const CLAVE_TEXTO = 'ova-describing-apps-and-websites-texto';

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
    /* Cada renglón cuenta como una oración aunque no termine en punto; se quitan
       la numeración («1)», «-») y los puntos de a.m. / p.m. */
    const porRenglones = t => t.split(/\n+/)
        .map(s => s.replace(/^\s*(?:step\s+\d+\s*[.):-]*|\d+\s*[.):-]+(?!\d)|[-*•])\s*/i, '').trim()).filter(Boolean)
        .map(s => /[.!?:;,]$/.test(s) ? s : s + '.').join(' ')
        .replace(/\b([ap])\.\s?m\.(?=\s+[A-Z]|\s*$)/gi, (m, l, i, todo) => /^\s+[a-z]/.test(todo.slice(i + m.length)) ? l + 'm' : l + 'm.')
        .replace(/\b([ap])\.\s?m\./gi, '$1m');
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(porRenglones(t));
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
        const r = medirTexto(), v = normalizar(porRenglones($('[data-rutina]').value));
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
       CONTENIDO: las 3 estaciones del OVA anterior + tipos de apps y gramática
       ===================================================== */
    const ESTACIONES = {
        estructuras: {
            tarjetas: [ ['circle-help', 'It is a…', 'What is it?', 'Dice qué es: el tipo de app.<br>«It is a free messaging app.»', 'It is a free messaging app.'],
                ['layers', 'It has…', 'What does it have?', 'Dice sus características (features).<br>«It has group chats and video calls.»', 'It has group chats and video calls.'],
                ['target', 'You can use it to…', 'What is it for?', 'Dice para qué sirve; después va el verbo base.<br>«You can use it to send messages.»', 'You can use it to send messages.'],
                ['user-round', 'Who uses it?', 'Presente simple', 'Quién la usa.<br>«Millions of people use it every day.»', 'Millions of people use it every day.']],
            juego: { filas: [ ['It is the website of the University of Córdoba.', 'is'], ['It has a dark mode.', 'has'], ['You can use it to learn English.', 'can'], ['It is a popular browser.', 'is'], ['It has quizzes and forums.', 'has'], ['You can use it to share files.', 'can']],
                cats: [ ['is', 'What is it?'], ['has', 'What does it have?'], ['can', 'What is it for?']], mal: 'It is = qué es; It has = qué tiene; You can use it to = para qué sirve.' },
            pregunta: ['which sentence tells us what you DO with the app?', ['It is a popular website.', 'You can use it to share files with your team.', 'It has a blue icon.', 'Millions of people use it.'], 1, 'Correct! You can use it to… = para qué sirve.', 'Busca la estructura You can use it to…'],
            fin: '¡Muy bien! Ya conoces las tres frases mágicas.'
        },
        adjetivos: {
            tarjetas: [ ['circle-dollar-sign', 'free', '', 'gratis: no cuesta dinero<br>«The app is free.»', 'The app is free.'],
                ['timer', 'fast', '', 'rápido: responde sin demoras<br>«It is a fast browser.»', 'It is a fast browser.'],
                ['hand', 'easy to use', '', 'fácil de usar<br>«The platform is easy to use.» Antes del sustantivo, con guiones: «an easy-to-use app».', 'The platform is easy to use.'],
                ['shield-check', 'secure', '', 'seguro: protege tus datos<br>«It is a secure app.»', 'It is a secure app.'],
                ['trending-up', 'popular', '', 'muchas personas lo usan<br>«It is a popular website.»', 'It is a popular website.'],
                ['wrench', 'useful', '', 'útil<br>«It is a useful tool for developers.»', 'It is a useful tool for developers.'],
                ['circle-check', 'simple', '', 'sencillo, sin complicaciones<br>«It has a simple interface.»', 'It has a simple interface.'],
                ['user-check', 'user-friendly', '', 'cómodo e intuitivo<br>«The website is user-friendly.»', 'The website is user-friendly.']],
            minimo: 6,
            pregunta: ['which adjective describes an app that protects your data and passwords?', ['popular', 'fast', 'secure', 'free'], 2, 'Correct! Secure = seguro.', 'Piensa en la seguridad: secure.'],
            fin: '¡Excelente! Ya describes cómo es una app.'
        },
        tipos: {
            tarjetas: [ ['globe', 'web browser', '', 'navegador: para visitar sitios web<br>«It is a fast web browser.»', 'It is a fast web browser.'],
                ['monitor', 'code editor', '', 'editor de código: para escribir programas<br>«It is a free code editor.»', 'It is a free code editor.'],
                ['message-square', 'messaging app', '', 'app de mensajería: para chatear<br>«It is a secure messaging app.»', 'It is a secure messaging app.'],
                ['book', 'e-learning platform', '', 'plataforma de aprendizaje en línea<br>«It is an e-learning platform.»', 'It is an e-learning platform.'],
                ['package', 'online store', '', 'tienda en línea: para comprar productos<br>«It is a popular online store.»', 'It is a popular online store.'],
                ['cloud', 'cloud storage service', '', 'almacenamiento en la nube<br>«It is a cloud storage service.»', 'It is a cloud storage service.'],
                ['headphones', 'music streaming app', '', 'app para escuchar música en línea<br>«It is a music streaming app.»', 'It is a music streaming app.'],
                ['video', 'video call app', '', 'app de videollamadas<br>«It is a video call app for meetings.»', 'It is a video call app for meetings.']],
            minimo: 6,
            pregunta: ['«You can use it to buy products and pay with your card.» What is it?', ['a code editor', 'an online store', 'a web browser'], 1, 'Correct! An online store.', 'Comprar y pagar: online store.'],
            fin: '¡Muy bien! Ya nombras los tipos de apps y sitios web.'
        },
        modelo: {
            tarjetas: [ ['', '1. «…is a free code editor.»', 'What is it?', 'It is a…: tipo de app (code editor) + adjetivo (free) antes del sustantivo.'],
                ['', '2. «It has a simple interface and thousands of extensions.»', 'What does it have?', 'It has…: dos características unidas con and.'],
                ['', '3. «You can use it to write, edit and debug code.»', 'What is it for?', 'You can use it to…: verbos base después de to.'],
                ['', '4. «It is fast, easy to use and very popular.»', 'How is it?', 'Adjetivos después de to be, separados con comas y and; very intensifica.'],
                ['', '5. «Millions of developers use it every day.»', 'Who uses it?', 'Sujeto plural (developers use, sin -s) + every day.']],
            pista: 'Toca para ver el análisis',
            pregunta: ['according to the model, what can you use Visual Studio Code to do?', ['Watch movies online', 'Write, edit and debug code', 'Send voice messages', 'Buy extensions'], 1, 'Correct! Write, edit and debug code.', 'Vuelve a la frase 3 del modelo.'],
            fin: '¡Excelente! Ya analizas una descripción frase por frase.'
        },
        gramatica: {
            tarjetas: [ ['check', 'It has…', 'no «It have»', 'Con it, el verbo have cambia a <b>has</b>.', 'It has a dark mode.'],
                ['check', 'The app saves…', 'verbo + s', 'Con it / the app / the website el verbo lleva <b>-s</b>.', 'The app saves your files automatically.'],
                ['check', 'People use it.', 'sin -s', 'Con un sujeto plural (people, students) el verbo no lleva -s.', 'Students use it every day.'],
                ['check', 'You can use it to send…', 'verbo base', 'Después de can y de to va el verbo base: no «to sends».', 'You can use it to send messages.']],
            juego: { filas: [ ['It have a simple interface.', 'm'], ['The website works on phones.', 'b'], ['You can use it to uploads files.', 'm'], ['Teachers use it in class.', 'b'], ['The app save your notes.', 'm'], ['It is an easy-to-use platform.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Revisa: it has, the app saves, y verbo base después de to.' },
            fin: '¡Muy bien! Usas el presente simple en tus descripciones.'
        }
    };

    /* =====================================================
       MISIONES (misiones 1 y 2 del OVA anterior + la tienda de apps)
       ===================================================== */
    const LISTAS = {
        apps: { mision: 'm1', insignia: 'matcher', xp: 30, retro: 'm1',
            filas: [ ['You can use it to visit websites and search for information. It is fast and free.', 'web browser'],
                ['You can use it to write and edit source code. It has extensions and a dark theme.', 'code editor'],
                ['You can use it to send messages, photos and voice notes. It has group chats.', 'messaging app'],
                ['You can use it to watch video lessons, submit homework and take quizzes online.', 'e-learning platform'],
                ['You can use it to buy products, compare prices and pay with your card.', 'online store'],
                ['You can use it to keep your files online and open them on any device.', 'cloud storage service']],
            pista: 'Busca la acción después de «You can use it to…».', fin: '¡Seis de seis! Reconoces cada tipo de app por su descripción.', hecho: 'Misión completada: las 6 descripciones están bien.' }
    };
    const FILAS = {
        descripcion: { mision: 'm2', insignia: 'builder', xp: 30, retro: 'm2',
            filas: [ ['GitHub ___ a website for developers.', ['is', 'has', 'can'], 0],
                ['___ a simple and modern interface.', ['It is', 'It has', 'You can'], 1],
                ['You can use it ___ your code online.', ['to save', 'saving', 'saves'], 0],
                ['It is ___: you don\'t pay anything for the basic plan.', ['secure', 'free', 'slow'], 1],
                ['The website ___ your projects in the cloud.', ['keep', 'keeping', 'keeps'], 2],
                ['It is ___: your passwords and data are protected.', ['popular', 'secure', 'expensive'], 1],
                ['Millions of developers ___ it every day.', ['use', 'uses', 'using'], 0, null, 'Developers es plural: el verbo no lleva -s.']],
            pista: 'Piensa en la estructura (is, has, can) y en la -s del presente simple.', fin: '¡Siete de siete! Construyes una descripción completa.', hecho: 'Misión completada: la descripción está completa.' },
        tienda: { mision: 'paso1', retro: 'tienda',
            filas: [ ['What is TaskFlow?', ['A music streaming app', 'A to-do list app', 'An online store'], 1],
                ['What does it have?', ['Shared lists, reminders and a calendar', 'Video lessons and quizzes', 'Group chats and stickers'], 0],
                ['What can you use it to do?', ['Plan projects and share tasks', 'Edit photos', 'Buy products'], 0],
                ['How much is it?', ['It is expensive', 'It is free', 'It costs 4.7 dollars'], 1],
                ['Who uses it?', ['Only teachers', 'Nobody', 'More than two million people'], 2]],
            pista: 'La respuesta está en la ficha de la tienda.', fin: '¡Lees la ficha sin problemas! Ahora describe tu app.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu descripción.' }
    };
    const ORDEN = {};

    const ADJ = /\b(free|fast|easy[- ]to[- ]use|secure|popular|useful|simple|user[- ]friendly|modern|safe|cheap|easy|clean|reliable|powerful|fun|interesting|great|good|excellent|light|new|important|practical|beautiful|intuitive|slow|expensive|famous|complete|private)\b/g;
    const INICIO = '(?:^|[.!?\\n]\\s*)';
    const ESCRITURA = {
        requisitos: [ ['oraciones', 5, v => contarOraciones(v)],
            ['estructuras', 3, v => [/\b(?:[a-z]+ is|it's) (a|an|the|one of)\b/, /\b(?!(?:he|she) )[a-z]+ (?:also )?has\b/, /\byou can (?:also )?use (?:it|(?:this |the )?[a-z]+) to\b/].filter(r => r.test(v)).length],
            ['adjetivos', 3, v => contarDistintos(v, ADJ)],
            ['quien', 1, v => /\b(people|persons|students|developers|programmers|designers|teachers|users|companies|businesses|professionals|workers|children|kids|adults|everyone|everybody|i|we|my [a-z]+|millions|many|friends|classmates|family)(?: [^\s.!?,;]+){0,4} (use|uses|like|likes|love|loves|prefer|prefers)\b|\bused by\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 5 oraciones', estructuras: 'usa las tres estructuras: It is a…, It has… y You can use it to…', adjetivos: 'usa 3 adjetivos distintos (free, fast, secure…)', quien: 'di quién la usa (Millions of people use it)' },
        errores: [ [new RegExp(INICIO + '(it|the app|the website|the platform) (have)\\b'), 'Con it / the app el verbo have cambia: «It has…».'],
            [new RegExp(INICIO + '(it|the app|the website|the platform) (work|help|save|allow|let|show|send|run|need|keep|offer|give|connect)\\b'), m => `Con ${m[1]} el verbo lleva -s: «${m[1]} ${m[2]}s…».`],
            [v => { const m = [...v.matchAll(/\buse it to ([a-z]+(?:s|ing))\b/g)].find(x => !/(ss|us)$|^(bring|sing|ring|ping|canvas)$/.test(x[1])); return m ? `Después de «use it to» va el verbo base: no «to ${m[1]}».` : null; }, m => m],
            [/\bcan to\b/, 'Después de can no va to: «You can use it…».'],
            [new RegExp(INICIO + 'is (a|an|very|free|fast|easy|popular|the)\\b[^.!?]*(?:[.!]|$)'), 'En inglés la oración necesita sujeto: «It is a…», no «Is a…».'],
            [/\ba (app|online|e-learning|easy|amazing|excellent|interesting|open|educational|application)\b/, m => `Antes de vocal usa an: «an ${m[1]}».`]],
        antes: 'Primero completa el paso 1: la ficha de la tienda (lámina anterior).',
        insignia: 'pitch', fin: '¡Descripción lista! Cópiala y entrégala por la plataforma del curso: es tu borrador para la presentación.'
    };

    /* =====================================================
       EVALUACIÓN: las 7 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which sentence correctly says WHAT an app is?', opciones: ['It is a free mobile app.', 'It has a mobile app free.', 'You can a free mobile app.', 'It free is a mobile app.'], correcta: 0, bien: 'Correcto: It is a + adjetivo + sustantivo.', mal: 'Qué es: It is a free mobile app.', objetivo: 'o1' },
        { pregunta: 'Complete: «___ a simple and modern interface.»', opciones: ['It has', 'It is', 'You can', 'It uses'], correcta: 0, bien: 'Correcto: It has = características.', mal: 'Las características van con It has.', objetivo: 'o1' },
        { pregunta: 'Complete: «You can use it ___ files to the cloud.»', opciones: ['to upload', 'uploading', 'uploads', 'for upload'], correcta: 0, bien: 'Correcto: to + verbo base.', mal: 'Después de use it va to + verbo base.', objetivo: 'o1' },
        { pregunta: 'Which adjective means that an app costs no money?', opciones: ['Free', 'Fast', 'Popular', 'Secure'], correcta: 0, bien: 'Correcto: free = gratis.', mal: 'Gratis = free.', objetivo: 'o2' },
        { pregunta: '«The app is easy to use» means that…', opciones: ['the app is simple and clear for users.', 'the app is expensive.', 'the app protects your passwords.', 'the app works without internet.'], correcta: 0, bien: 'Correcto: fácil de usar.', mal: 'Easy to use = fácil de usar.', objetivo: 'o3' },
        { pregunta: 'Which question asks about the PURPOSE of an app or website?', opciones: ['What is it for?', 'Who uses it?', 'What is it?', 'How much is it?'], correcta: 0, bien: 'Correcto: What is it for? = ¿para qué sirve?', mal: 'What is it? pregunta qué es; para el propósito se agrega una palabra al final.', objetivo: 'o3' },
        { pregunta: 'Choose the correct present simple form: «The app ___ your files automatically.»', opciones: ['saves', 'save', 'saving', 'is save'], correcta: 0, bien: 'Correcto: the app saves.', mal: 'Con the app (it) el verbo lleva -s.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-apps': b => comprobarListas('apps', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya describes apps y sitios web en inglés.' }
        }
    });
})();
