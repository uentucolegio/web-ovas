/* =========================================================
   OVA Modal Verbs: Can, Could, Should · Familia Idiomas
   (Inglés II tecnólogo, unidad 2). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-modal-verbs-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['can', 'could', 'pedidos', 'should', 'funciones'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-modal-verbs-paso1';
    const CLAVE_TEXTO = 'ova-ii-modal-verbs-texto';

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
        can: {
            tarjetas: [ ['check', 'This app can translate text.', 'afirmativa', 'can + verbo base.', 'This app can translate text.'],
                ['ban', 'My old phone can\'t run this game.', 'negativa', 'can\'t (cannot) + verbo base.', 'My old phone can\'t run this game.'],
                ['circle-help', 'Can it work offline?', 'pregunta', 'Can + sujeto + verbo base.', 'Can it work offline?'],
                ['message-square', 'Yes, it can. / No, it can\'t.', 'respuesta corta', 'Se responde con can o can\'t.', 'Yes, it can. No, it can\'t.']],
            juego: { filas: [ ['The robot can speaks five languages.', 'm'], ['This printer can scan documents.', 'b'], ['Can it to connect to Wi-Fi?', 'm'], ['My laptop can\'t run Photoshop.', 'b'], ['She cans program in Java.', 'm'], ['Can you code in Python?', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Can no cambia (sin -s) y va seguido del verbo base, sin to.' },
            fin: '¡Muy bien! Usas can para hablar de habilidades.'
        },
        could: {
            tarjetas: [ ['', 'In 2005, phones couldn\'t take good photos.', 'pasado: no podían', 'couldn\'t + verbo base.', 'In 2005, phones couldn\'t take good photos.'],
                ['', 'My first computer could run only one program.', 'pasado: podía', 'could + verbo base.', 'My first computer could run only one program.'],
                ['', 'Could you program at school?', 'pregunta', 'Could + sujeto + verbo base.', 'Could you program at school?'],
                ['', 'I couldn\'t code then, but now I can.', 'antes vs. ahora', 'could (antes) frente a can (ahora).', 'I couldn\'t code then, but now I can.']],
            pista: 'Toca para ver la estructura',
            pregunta: ['complete: «When I was ten, I ___ program, but now I can.»', ['couldn\'t', 'can\'t', 'shouldn\'t'], 0, 'Correct! couldn\'t = no podía.', 'Habla del pasado: couldn\'t.'],
            fin: '¡Excelente! Hablas de lo que se podía hacer antes.'
        },
        pedidos: {
            tarjetas: [ ['', 'Can I use your charger?', 'pedir permiso', '<b>Sure! / Of course.</b>', 'Can I use your charger? Sure!'],
                ['', 'Could you check my code, please?', 'pedido cortés', '<b>Of course. / Sorry, I can\'t right now.</b>', 'Could you check my code, please? Of course.'],
                ['', 'Can you send me the photos of the Sinú River?', 'pedido informal', '<b>Yes, no problem.</b>', 'Can you send me the photos of the Sinú River? Yes, no problem.'],
                ['', 'Could I install this program?', 'permiso cortés', '<b>Sorry, you can\'t. Ask the IT team.</b>', 'Could I install this program? Sorry, you can\'t.']],
            pista: 'Toca para ver la respuesta',
            pregunta: ['which request is the MOST polite?', ['Give me the password.', 'Can you give me the password?', 'Could you give me the password, please?'], 2, 'Correct! Could… please es lo más cortés.', 'Could + please suena más cortés.'],
            fin: '¡Muy bien! Pides ayuda con cortesía.'
        },
        should: {
            tarjetas: [ ['shield-check', 'You should update your antivirus.', 'consejo', 'should + verbo base.', 'You should update your antivirus.'],
                ['ban', 'You shouldn\'t share your password.', 'consejo negativo', 'shouldn\'t + verbo base.', 'You shouldn\'t share your password.'],
                ['circle-help', 'Should I restart the server?', 'pedir consejo', 'Should + sujeto + verbo base.', 'Should I restart the server?'],
                ['lightbulb', 'I think you should…', 'suavizar', '«I think you should make a backup.»', 'I think you should make a backup.']],
            juego: { filas: [ ['You should make backups every week.', 'b'], ['You should use 123456 as your password.', 'm'], ['You shouldn\'t open emails from strangers.', 'b'], ['You should turn off the antivirus.', 'm'], ['You should comment your code.', 'b'], ['You shouldn\'t save your work.', 'm']],
                cats: [ ['b', 'Good advice'], ['m', 'Bad advice']], mal: 'Piensa en la seguridad y en las buenas prácticas.' },
            fin: '¡Excelente! Das buenos consejos con should.'
        },
        funciones: {
            tarjetas: [ ['cpu', 'can / can\'t', 'habilidad hoy', '«It can play 4K videos.»', 'It can play 4K videos.'],
                ['clock', 'could / couldn\'t', 'habilidad en el pasado', '«Old phones couldn\'t play videos.»', 'Old phones couldn\'t play videos.'],
                ['message-square', 'Can…? / Could…?', 'pedidos y permisos', '«Could you help me?»', 'Could you help me?'],
                ['lightbulb', 'should / shouldn\'t', 'consejos', '«You should rest your eyes.»', 'You should rest your eyes.']],
            juego: { filas: [ ['It can edit videos.', 'h'], ['Could you open the door, please?', 'p'], ['You should drink water.', 'c'], ['This laptop can\'t play games.', 'h'], ['Can I sit here?', 'p'], ['You shouldn\'t work all night.', 'c']],
                cats: [ ['h', 'Ability'], ['p', 'Request'], ['c', 'Advice']], mal: 'can = habilidad; Can…? / Could…? = pedido; should = consejo.' },
            pregunta: ['«You should take breaks.» What does it express?', ['Ability', 'Advice', 'Request'], 1, 'Correct! Should = advice.', 'Should da un consejo.'],
            fin: '¡Muy bien! Eliges el modal según lo que quieres decir.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const FILAS = {
        reloj: { mision: 'm1', insignia: 'reloj', xp: 30, retro: 'm1',
            filas: [ ['The new SmartFit watch ___ count your steps.', ['can', 'should', 'can\'t'], 0],
                ['It ___ measure your heart rate during exercise.', ['should', 'can', 'couldn\'t'], 1],
                ['Old watches ___ connect to the internet.', ['couldn\'t', 'can', 'should'], 0],
                ['It ___ make phone calls: you need your phone for that.', ['can', 'should', 'can\'t'], 2],
                ['You ___ charge it every two days.', ['couldn\'t', 'should', 'can\'t'], 1],
                ['You ___ use it in the sea: it is not waterproof.', ['shouldn\'t', 'can', 'could'], 0],
                ['«___ it play music?» «Yes, it can.»', ['Should', 'Can', 'Could'], 1]],
            pista: 'can = puede; can\'t = no puede; couldn\'t = no podía; should = debería.', fin: '¡Siete de siete! Conoces todas las funciones del reloj.', hecho: 'Misión completada: las 7 frases están bien.' },
        soporte: { mision: 'm2', insignia: 'soporte', xp: 30, retro: 'm2',
            filas: [ ['«My computer is very slow.»', ['You should close the programs you don\'t use.', 'You can\'t use your computer.', 'You should buy a new car.'], 0],
                ['«I forgot my password.»', ['You should write it on the screen.', 'You can reset it with your email.', 'You couldn\'t log in yesterday.'], 1],
                ['«Could you install Python for me, please?»', ['Yes, you should.', 'No, it can\'t.', 'Of course. I can do it now.'], 2],
                ['«Can I share my password with my friend?»', ['No, you shouldn\'t do that.', 'Yes, you should.', 'Yes, it could.'], 0],
                ['«I received a strange email with a link.»', ['You should click the link.', 'You shouldn\'t open the link.', 'You can answer with your password.'], 1],
                ['«Can this laptop run the new version of Android Studio?»', ['Yes, you should.', 'Yes, it can. It has 16 GB of RAM.', 'Could you?'], 1]],
            pista: 'Busca la respuesta útil, segura y con el modal correcto.', fin: '¡Usuarios felices! Das buenas respuestas.', hecho: 'Misión completada: los 6 usuarios tienen respuesta.' }
    };
    const LISTAS = {
        clasificar: { mision: 'paso1', retro: 'clasificar', banco: ['Ability now', 'Past ability', 'Request', 'Advice'],
            filas: [ ['My phone can read QR codes.', 'Ability now'], ['You should change your password often.', 'Advice'], ['Could you explain this error, please?', 'Request'],
                ['In 1990, computers couldn\'t connect to Wi-Fi.', 'Past ability'], ['Can I borrow your mouse?', 'Request'], ['You shouldn\'t eat near your laptop.', 'Advice'],
                ['This program can\'t open PDF files.', 'Ability now'], ['When I was a child, I could type very fast.', 'Past ability']],
            pista: 'can = habilidad hoy; could en una afirmación del pasado = habilidad pasada; Can…? / Could…? = pedido; should = consejo.', fin: '¡Ocho de ocho! Ahora escribe tus consejos.', hecho: 'Paso 1 completo. Sigue con el paso 2: tus consejos.' }
    };
    const ORDEN = {};

    const NO_S = new Set(['access', 'process', 'focus', 'discuss', 'pass', 'express', 'miss', 'guess', 'cross', 'press', 'address', 'bless', 'this', 'us', 'as', 'is', 'his', 'its', 'always', 'sometimes', 'perhaps', 'yes', 'less', 'class', 'besides', 'nowadays', 'afterwards', 'towards', 'users', 'students', 'people', 'apps', 'files', 'programs', 'was']);
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, (v, t) => contarOraciones(t)],
            ['can', 2, v => (v.match(/\b(can|can't|cannot|can not) [a-z]+/g) || []).length],
            ['could', 1, v => /\b(could|couldn't|could not) [a-z]+/.test(v) ? 1 : 0],
            ['should', 2, v => (v.match(/\b(should|shouldn't|should not) [a-z]+/g) || []).length]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', can: 'escribe 2 frases con can o can\'t (you can save…)', could: 'escribe 1 frase con could o couldn\'t (before, I couldn\'t…)', should: 'da 2 consejos con should o shouldn\'t' },
        errores: [ [/\b(can|could|should|can't|couldn't|shouldn't|cannot) to [a-z]+/, m => `Después de ${m[1]} no va «to»: «${m[1]} + verbo».`],
            [v => verboConS(v, /\b(can|could|should|can't|couldn't|shouldn't|cannot)( not)? ([a-z]+s)\b/g, NO_S), m => `Después de ${m[1]} el verbo va sin -s: «${m[1]} ${base(m[3])}».`],
            [v => { const m = [...v.matchAll(/\b(can|could|should|can't|couldn't|shouldn't)( not)? ([a-z]+ing)\b/g)].find(x => !['bring', 'thing', 'sing', 'ring', 'string', 'ping', 'during', 'nothing', 'something', 'anything', 'everything'].includes(x[3]) && !frase(v, x.index).pregunta); return m ? `Después de ${m[1]} va el verbo base: no «${m[1]} ${m[3]}».` : null; }, m => m],
            [/(?<!\b(trash|the|these|those) )\b(cans|coulds|shoulds)\b/, m => `Los modales no llevan -s: «${m[0].slice(0, -1)}».`],
            [/\b(should|could|will|might|may|must) can\b/, m => `No se juntan dos modales: «${m[1]} be able to…».`],
            [/\b(don't|doesn't|didn't) can\b/, 'La negativa de can es can\'t: «you can\'t…».']],
        antes: 'Primero completa el paso 1: clasificar las oraciones (lámina anterior).',
        insignia: 'consejero', fin: '¡Consejos listos! Cópialos y entrégalos por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Choose the correct sentence.', opciones: ['This app can translate 100 languages.', 'This app cans translate 100 languages.', 'This app can translates 100 languages.', 'This app can to translate 100 languages.'], correcta: 0, bien: 'Correcto: can + verbo base.', mal: 'Can no cambia y va con el verbo base.', objetivo: 'o1' },
        { pregunta: 'Complete: «In 1995, most people ___ use the internet at home.»', opciones: ['couldn\'t', 'can\'t', 'shouldn\'t', 'don\'t can'], correcta: 0, bien: 'Correcto: couldn\'t para el pasado.', mal: 'Habilidad en el pasado: couldn\'t.', objetivo: 'o1' },
        { pregunta: '«My laptop can\'t run this program» means…', opciones: ['the laptop is not able to run it', 'the laptop must run it', 'the laptop ran it yesterday', 'you shouldn\'t run it'], correcta: 0, bien: 'Correcto: no es capaz.', mal: 'Can\'t = no puede.', objetivo: 'o1' },
        { pregunta: 'Which request is the most polite?', opciones: ['Could you help me with this error, please?', 'Help me with this error.', 'You help me with this error.', 'Should you help me?'], correcta: 0, bien: 'Correcto: Could… please.', mal: 'Could + please es lo más cortés.', objetivo: 'o2' },
        { pregunta: '«Can I use your charger?» Choose a good answer.', opciones: ['Sure, here you are.', 'Yes, you should.', 'Yes, I could.', 'No, it can\'t.'], correcta: 0, bien: 'Correcto: Sure.', mal: 'Para dar permiso: Sure / Of course.', objetivo: 'o2' },
        { pregunta: 'Your friend uses the same password everywhere. Choose the best advice.', opciones: ['You should use different passwords.', 'You can use the same password.', 'You couldn\'t use passwords.', 'You should to change it.'], correcta: 0, bien: 'Correcto: should + verbo base.', mal: 'Un consejo: You should use…', objetivo: 'o3' },
        { pregunta: 'Complete: «You ___ download programs from unknown websites.»', opciones: ['shouldn\'t', 'should', 'could', 'can'], correcta: 0, bien: 'Correcto: shouldn\'t = no deberías.', mal: 'Es peligroso: shouldn\'t.', objetivo: 'o3' },
        { pregunta: 'Which text is the best tip for a new user?', opciones: ['With this editor you can open many files. You should save your work often.', 'This editor can opens many files. You should to save.', 'You could saving work.', 'Editor can. Should save.'], correcta: 0, bien: 'Correcto: can + should bien usados.', mal: 'Busca can y should con el verbo base.', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya usas can, could y should con seguridad.' }
        }
    });
})();
