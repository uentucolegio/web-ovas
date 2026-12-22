/* =========================================================
   OVA Simple Past: Regular and Irregular Verbs · Familia Idiomas
   (Inglés II tecnólogo, unidad 1). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-simple-past-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['regulares', 'sonidos', 'irregulares', 'forma', 'wasWere'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-simple-past-paso1';
    const CLAVE_TEXTO = 'ova-ii-simple-past-texto';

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
        regulares: {
            tarjetas: [ ['plus', 'work → worked', '+ ed', 'Regla general: se agrega -ed.<br>«I worked on the login page.»', 'I worked on the login page.'],
                ['plus', 'save → saved', 'termina en e: + d', 'Si el verbo termina en e, solo se agrega -d.<br>«She saved the file.»', 'She saved the file.'],
                ['refresh-cw', 'copy → copied', 'consonante + y: -ied', 'La y cambia a i y se agrega -ed.<br>«He copied the code.»', 'He copied the code.'],
                ['copy', 'stop → stopped', 'se dobla la consonante', 'Verbo de una sílaba que termina en consonante + vocal + consonante: se dobla la última letra, excepto w, x, y (fix → fixed).<br>«The program stopped.»', 'The program stopped.'],
                ['play', 'play → played', 'vocal + y: + ed', 'Si antes de la y hay vocal, la y no cambia.<br>«We played the demo video.»', 'We played the demo video.']],
            juego: { filas: [ ['install → installed', 'ed'], ['update → updated', 'd'], ['try → tried', 'ied'], ['test → tested', 'ed'], ['delete → deleted', 'd'], ['study → studied', 'ied']],
                cats: [ ['ed', '+ ed'], ['d', '+ d'], ['ied', 'y → ied']], mal: 'Mira la última letra del verbo base: ¿termina en e, en consonante + y o en otra letra?' },
            pregunta: ['what is the past of «plan»?', ['planed', 'planned', 'planted'], 1, 'Correct! plan → planned: se dobla la n.', 'Plan tiene una sílaba y termina en consonante + vocal + consonante: se dobla la última letra.'],
            fin: '¡Muy bien! Escribes bien el -ed de los verbos regulares.'
        },
        sonidos: {
            tarjetas: [ ['headphones', '/t/', 'worked · fixed · stopped', 'Después de sonidos sordos (k, p, s, sh, ch, f, x).<br>«I fixed the error.»', 'worked. fixed. stopped.'],
                ['headphones', '/d/', 'played · saved · opened', 'Después de vocales y sonidos sonoros.<br>«She opened the file.»', 'played. saved. opened.'],
                ['headphones', '/ɪd/', 'tested · updated · needed', 'Si el verbo termina en t o d, se agrega una sílaba.<br>«We tested the app.»', 'tested. updated. needed.']],
            juego: { filas: [ ['clicked', 't', 'clicked'], ['called', 'd', 'called'], ['started', 'id', 'started'], ['downloaded', 'id', 'downloaded'], ['logged', 'd', 'logged'], ['checked', 't', 'checked']],
                cats: [ ['t', '/t/'], ['d', '/d/'], ['id', '/ɪd/']], mal: 'Si el verbo termina en t o d, suena /ɪd/; después de k, p, s, sh o ch, suena /t/.' },
            pregunta: ['which verb has an extra syllable /ɪd/?', ['fixed', 'opened', 'deleted'], 2, 'Correct! delete-d: de·le·ted.', 'Busca el verbo que termina en t o d: delete.'],
            fin: '¡Excelente! Pronuncias el -ed con su sonido correcto.'
        },
        irregulares: {
            tarjetas: [ ['', 'go', '', '<b>went</b><br>«I went to the lab.»', 'go, went. I went to the lab.'], ['', 'have', '', '<b>had</b><br>«We had a meeting.»', 'have, had. We had a meeting.'],
                ['', 'make', '', '<b>made</b><br>«She made a backup.»', 'make, made. She made a backup.'], ['', 'write', '', '<b>wrote</b><br>«He wrote the report.»', 'write, wrote. He wrote the report.'],
                ['', 'find', '', '<b>found</b><br>«I found the bug.»', 'find, found. I found the bug.'], ['', 'get', '', '<b>got</b><br>«They got an error.»', 'get, got. They got an error.'],
                ['', 'buy', '', '<b>bought</b><br>«I bought a new laptop.»', 'buy, bought. I bought a new laptop.'], ['', 'send', '', '<b>sent</b><br>«She sent the email.»', 'send, sent. She sent the email.'],
                ['', 'build', '', '<b>built</b><br>«We built a website.»', 'build, built. We built a website.'], ['', 'begin', '', '<b>began</b><br>«The class began at 8.»', 'begin, began. The class began at eight.']],
            minimo: 8, pista: 'Toca para ver el pasado',
            pregunta: ['what is the past of «write»?', ['writed', 'wrote', 'written'], 1, 'Correct! write → wrote.', 'Write es irregular: wrote.'],
            fin: '¡Muy bien! Ya conoces 10 verbos irregulares.'
        },
        forma: {
            tarjetas: [ ['check', 'I fixed the bug.', 'Afirmativa', 'Sujeto + verbo en pasado.', 'I fixed the bug.'],
                ['ban', 'I didn\'t fix the bug.', 'Negativa', 'didn\'t + verbo base (no «didn\'t fixed»).', 'I didn\'t fix the bug.'],
                ['circle-help', 'Did you fix the bug?', 'Pregunta', 'Did + sujeto + verbo base.', 'Did you fix the bug?'],
                ['message-square', 'Yes, I did. / No, I didn\'t.', 'Respuesta corta', 'Se responde con did o didn\'t.', 'Yes, I did. No, I didn\'t.'],
                ['search', 'What did you fix?', 'Pregunta con wh-', 'Palabra wh- + did + sujeto + verbo base.', 'What did you fix?']],
            juego: { filas: [ ['She didn\'t sent the email.', 'm'], ['Did they install the update?', 'b'], ['We didn\'t go to the meeting.', 'b'], ['Did you finished the task?', 'm'], ['He wrote the report.', 'b'], ['I didn\'t knew the password.', 'm']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Con did y didn\'t el verbo va en forma base: didn\'t send, did you finish.' },
            fin: '¡Muy bien! Formas negativas y preguntas en pasado.'
        },
        wasWere: {
            tarjetas: [ ['user-round', 'I / he / she / it was', '', '«The server was down.»', 'The server was down.'],
                ['users', 'you / we / they were', '', '«The tests were successful.»', 'The tests were successful.'],
                ['ban', 'wasn\'t / weren\'t', 'Negativa', 'No usa did: «It wasn\'t my fault.»', 'It wasn\'t my fault.'],
                ['circle-help', 'Was it…? / Were you…?', 'Pregunta', 'El verbo va antes del sujeto: «Were you in the lab?»', 'Were you in the lab?']],
            juego: { filas: [ ['The servers ___ slow.', 'were'], ['My laptop ___ new.', 'was'], ['We ___ in the lab.', 'were'], ['The meeting ___ long.', 'was'], ['You ___ late again.', 'were'], ['It ___ a difficult bug.', 'was']],
                cats: [ ['was', 'was'], ['were', 'were']], mal: 'Con un sujeto singular (I, he, she, it) va was; con plural y you, were.' },
            fin: '¡Excelente! Usas was y were sin confundirlos.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const FILAS = {
        bitacora: { mision: 'm1', insignia: 'bitacora', xp: 30, retro: 'm1',
            filas: [ ['Yesterday Sofia ___ to the office at 7:30.', ['goes', 'went', 'goed'], 1],
                ['She ___ her email and a message from her team leader.', ['checked', 'checks', 'checkt'], 0],
                ['The team leader ___ a new task for her.', ['haved', 'has', 'had'], 2],
                ['Sofia ___ a bug in the login form.', ['found', 'finded', 'finds'], 0],
                ['She ___ the code and ___ the form again.', ['fix / test', 'fixed / tested', 'fixed / test'], 1],
                ['At 5 p.m. she ___ a short report.', ['wrote', 'writed', 'written'], 0],
                ['She ___ finish the documentation: there was no time.', ['didn\'t', 'doesn\'t', 'wasn\'t'], 0]],
            pista: 'Es la bitácora de ayer: todo va en pasado. Ojo con los irregulares.', fin: '¡Siete de siete! La bitácora de Sofia está completa.', hecho: 'Misión completada: la bitácora está completa.' },
        reunion: { mision: 'paso1', retro: 'reunion',
            filas: [ ['Leader: «___ you test the app yesterday?»', ['Do', 'Did', 'Were'], 1],
                ['Carlos: «No, I ___. The server was down.»', ['didn\'t', 'don\'t', 'wasn\'t'], 0],
                ['Leader: «What ___ you do then?»', ['did', 'was', 'do'], 0],
                ['Carlos: «I ___ the user manual.»', ['update', 'updated', 'updateed'], 1],
                ['Leader: «___ the tests successful, Ana?»', ['Did', 'Was', 'Were'], 2],
                ['Ana: «Yes. But I ___ the error on the payment page.»', ['didn\'t find', 'didn\'t found', 'not found'], 0]],
            pista: 'Did para preguntas con verbos; was / were con adjetivos; didn\'t + verbo base.', fin: '¡Reunión lista! Ahora cuenta tu propio día.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu día de ayer.' }
    };
    const LISTAS = {
        pares: { mision: 'm2', insignia: 'irregular', xp: 30, retro: 'm2',
            filas: [ ['take', 'took'], ['come', 'came'], ['know', 'knew'], ['think', 'thought'], ['see', 'saw'],
                ['give', 'gave'], ['run', 'ran'], ['lose', 'lost'], ['teach', 'taught'], ['speak', 'spoke']],
            pista: 'Dilos en voz alta: think → thought, teach → taught suenan parecido.', fin: '¡Diez de diez! Dominas los irregulares nuevos.', hecho: 'Misión completada: los 10 verbos están bien.' }
    };
    const ORDEN = {};

    const IRREG = { go: 'went', have: 'had', make: 'made', write: 'wrote', find: 'found', get: 'got', buy: 'bought', send: 'sent', build: 'built', begin: 'began',
        take: 'took', come: 'came', know: 'knew', think: 'thought', see: 'saw', give: 'gave', run: 'ran', lose: 'lost', teach: 'taught', speak: 'spoke',
        do: 'did', eat: 'ate', leave: 'left', meet: 'met', read: 'read', put: 'put', say: 'said', tell: 'told', feel: 'felt', sleep: 'slept', drive: 'drove', forget: 'forgot', understand: 'understood', break: 'broke', choose: 'chose', pay: 'paid', spend: 'spent', learn: 'learned', fall: 'fell' };
    const PASADOS_IRR = new Set(Object.values(IRREG).filter(p => !p.endsWith('ed')));
    const FALSOS = { goed: 'went', writed: 'wrote', buyed: 'bought', sended: 'sent', maked: 'made', haved: 'had', finded: 'found', getted: 'got', thinked: 'thought', teached: 'taught',
        runned: 'ran', builded: 'built', speaked: 'spoke', knowed: 'knew', gived: 'gave', taked: 'took', comed: 'came', seed: 'saw', eated: 'ate', leaved: 'left', meeted: 'met', telled: 'told', sayed: 'said', payed: 'paid', choosed: 'chose', breaked: 'broke', forgetted: 'forgot', drived: 'drove' };
    const BASES = { go: 'went', have: 'had', make: 'made', write: 'wrote', work: 'worked', study: 'studied', fix: 'fixed', do: 'did', get: 'got', send: 'sent', test: 'tested', install: 'installed', finish: 'finished' };
    const NO_REG = new Set(['need', 'red', 'bed', 'speed', 'seed', 'feed', 'used', 'tired', 'interested', 'bored', 'excited', 'worried', 'ed']);
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, v => contarOraciones(v)],
            ['regulares', 3, v => new Set((v.match(/\b[a-z]{3,}ed\b/g) || []).filter(w => !NO_REG.has(w) && !FALSOS[w])).size],
            ['irregulares', 3, v => new Set((v.match(/[a-z]+/g) || []).filter(w => PASADOS_IRR.has(w) && w !== 'read' && w !== 'put')).size],
            ['negativa', 1, v => /\b(didn't|did not) [a-z]+/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', regulares: 'usa 3 verbos regulares distintos (worked, fixed, tested…)', irregulares: 'usa 3 verbos irregulares distintos (went, had, wrote…)', negativa: 'agrega una negativa (I didn\'t finish the task)' },
        errores: [ [v => { const w = (v.match(/[a-z]+/g) || []).find(x => FALSOS[x]); return w ? `«${w}» no existe: es un verbo irregular. Escribe «${FALSOS[w]}».` : null; }, m => m],
            [/\b(didn't|did not) ((?!(?:need|succeed|proceed|exceed|feed|speed)\b)[a-z]+ed|went|had|made|wrote|found|got|bought|sent|built|began|took|came|knew|thought|saw|gave|ran|lost|taught|spoke|ate|left|met|told|said)\b/, m => `Después de didn't va el verbo base: no «didn't ${m[2]}».`],
            [/\bdid (i|you|he|she|we|they|it) ((?!(?:need|succeed|proceed|exceed|feed|speed)\b)[a-z]+ed|went|had|made|wrote|found|got|sent|saw)\b/, m => `En la pregunta con did el verbo va en base: no «did ${m[1]} ${m[2]}».`],
            [/\b(was|were) (fix|work|install|test|send|write|go|make|study|update|finish|do)\b/, m => `Para una acción no uses ${m[1]}: escribe «${BASES[m[2]] || m[2] + 'ed'}».`],
            [v => { for (const o of v.split(/[.!?]+/)) { if (!/\b(yesterday|last (night|week|month|year|monday|tuesday|wednesday|thursday|friday|weekend)|ago)\b/.test(o)) continue; const m = o.match(/\b(i|we|they) (go|have|make|write|work|study|fix|do|get|send|test|install|finish)\b/); if (m) return `Hablas del pasado: escribe «${m[1] === 'i' ? 'I' : m[1]} ${BASES[m[2]]}», no «${m[1] === 'i' ? 'I' : m[1]} ${m[2]}».`; } return null; }, m => m]],
        antes: 'Primero completa el paso 1: la reunión del equipo (lámina anterior).',
        insignia: 'ayer', fin: '¡Texto listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'What is the past of «study»?', opciones: ['studied', 'studyed', 'studed', 'studies'], correcta: 0, bien: 'Correcto: consonante + y → ied.', mal: 'study → studied: la y cambia a i.', objetivo: 'o2' },
        { pregunta: 'Which verb ends with the sound /ɪd/?', opciones: ['needed', 'played', 'fixed', 'called'], correcta: 0, bien: 'Correcto: need termina en d.', mal: 'Suena /ɪd/ cuando el verbo termina en t o d.', objetivo: 'o2' },
        { pregunta: 'Choose the correct sentence.', opciones: ['We built a new website last year.', 'We builded a new website last year.', 'We build a new website last year.', 'We was build a new website last year.'], correcta: 0, bien: 'Correcto: build → built.', mal: 'Build es irregular: built.', objetivo: 'o1' },
        { pregunta: 'Complete: «She ___ the email yesterday.»', opciones: ['sent', 'sended', 'send', 'sends'], correcta: 0, bien: 'Correcto: send → sent.', mal: 'Send es irregular: sent.', objetivo: 'o1' },
        { pregunta: 'Which is the correct negative?', opciones: ['I didn\'t find the error.', 'I didn\'t found the error.', 'I not found the error.', 'I wasn\'t find the error.'], correcta: 0, bien: 'Correcto: didn\'t + verbo base.', mal: 'Después de didn\'t va el verbo base: find.', objetivo: 'o3' },
        { pregunta: 'Complete the question: «___ you install the update yesterday?»', opciones: ['Did', 'Do', 'Were', 'Was'], correcta: 0, bien: 'Correcto: Did + sujeto + verbo base.', mal: 'Con un verbo de acción se pregunta con Did.', objetivo: 'o3' },
        { pregunta: 'Complete: «The tests ___ successful yesterday.»', opciones: ['were', 'was', 'did', 'are'], correcta: 0, bien: 'Correcto: the tests (plural) → were.', mal: 'Sujeto plural: were.', objetivo: 'o3' },
        { pregunta: 'Which sentence tells what you did yesterday?', opciones: ['Yesterday I went to the lab and wrote a report.', 'Yesterday I go to the lab and write a report.', 'Yesterday I going to the lab.', 'Yesterday I was go to the lab.'], correcta: 0, bien: 'Correcto: went y wrote.', mal: 'Con yesterday usa el pasado: went, wrote.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-pares': b => comprobarListas('pares', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya cuentas en pasado lo que hiciste.' }
        }
    });
})();
