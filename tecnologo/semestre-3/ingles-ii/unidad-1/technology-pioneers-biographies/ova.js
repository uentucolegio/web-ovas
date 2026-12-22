/* =========================================================
   OVA Technology Pioneers: Short Biographies · Familia Idiomas
   (Inglés II tecnólogo, unidad 1). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-technology-pioneers-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['vocabulario', 'ada', 'linea', 'preguntas', 'famosa'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-technology-pioneers-paso1';
    const CLAVE_TEXTO = 'ova-ii-technology-pioneers-texto';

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
        vocabulario: {
            tarjetas: [ ['', 'was born', '', '<b>nació</b><br>«Grace Hopper was born in New York.»', 'Grace Hopper was born in New York.'],
                ['', 'grew up', '', '<b>creció</b><br>«He grew up in Finland.»', 'He grew up in Finland.'],
                ['', 'studied', '', '<b>estudió</b><br>«She studied mathematics.»', 'She studied mathematics.'],
                ['', 'worked at / for', '', '<b>trabajó en / para</b><br>«He worked at CERN.»', 'He worked at CERN.'],
                ['', 'invented', '', '<b>inventó</b><br>«He invented the World Wide Web.»', 'He invented the World Wide Web.'],
                ['', 'founded', '', '<b>fundó</b><br>«They founded Microsoft in 1975.»', 'They founded Microsoft in 1975.'],
                ['', 'won', '', '<b>ganó</b><br>«She won many awards.»', 'She won many awards.'],
                ['', 'died', '', '<b>murió</b><br>«Ada Lovelace died in 1852.»', 'Ada Lovelace died in 1852.']],
            minimo: 6, pista: 'Toca para ver el significado',
            pregunta: ['«They founded a company» means…', ['fundaron una empresa', 'encontraron una empresa', 'financiaron una empresa'], 0, 'Correct! Found → founded = fundar.', 'Founded viene de found (fundar), no de find (encontrar).'],
            fin: '¡Muy bien! Ya conoces el lenguaje de las biografías.'
        },
        ada: {
            tarjetas: [ ['', '1815', 'Born', 'Ada Lovelace was born in London in 1815.'], ['', 'As a girl', 'Studied', 'She studied mathematics and science at home with private teachers.'],
                ['', '1833', 'Met', 'She met Charles Babbage, the inventor of a calculating machine.'], ['', '1843', 'Wrote', 'She wrote notes with an algorithm for his Analytical Engine: the first computer program.'],
                ['', 'Today', 'Famous', 'She is famous as the first programmer. A programming language, Ada, is named after her.']],
            pista: 'Toca para leer',
            pregunta: ['why is Ada Lovelace famous?', ['She built the first laptop', 'She wrote the first computer program', 'She founded a company'], 1, 'Correct! The first computer program.', 'Lee la tarjeta de 1843.'],
            fin: '¡Excelente! Lees una biografía por partes.'
        },
        linea: {
            tarjetas: [ ['', '1843', 'Ada Lovelace', 'wrote the first algorithm for a machine.'], ['', '1936', 'Alan Turing', 'described the «Turing machine», the basis of modern computers.'],
                ['', '1952', 'Grace Hopper', 'created one of the first compilers.'], ['', '1969', 'Margaret Hamilton', 'led the software team of the Apollo 11 mission to the Moon.'],
                ['', '1989', 'Tim Berners-Lee', 'invented the World Wide Web at CERN.'], ['', '1991', 'Linus Torvalds', 'started Linux as a university student.']],
            pista: 'Toca para ver qué hizo',
            juego: { filas: [ ['Ada Lovelace wrote the first algorithm.', 'a'], ['Tim Berners-Lee invented the web.', 'b'], ['Alan Turing described his machine.', 'a'], ['Linus Torvalds started Linux.', 'b'], ['Grace Hopper created a compiler.', 'a'], ['Margaret Hamilton led the Apollo 11 software team.', 'b']],
                cats: [ ['a', 'Before 1960'], ['b', 'After 1960']], mal: 'Revisa los años de la línea de tiempo.' },
            pregunta: ['who invented the World Wide Web?', ['Alan Turing', 'Tim Berners-Lee', 'Linus Torvalds'], 1, 'Correct! At CERN, in 1989.', 'Mira el año 1989.'],
            fin: '¡Muy bien! Ubicas a los pioneros en la historia.'
        },
        preguntas: {
            tarjetas: [ ['calendar-range', 'When was she born?', 'was + born', 'Nacer usa was, no did: «When was she born?»', 'When was she born?'],
                ['map-pin', 'Where did he study?', 'did + verbo base', '«He studied in Helsinki.»', 'Where did he study?'],
                ['lightbulb', 'What did she invent?', 'did + verbo base', '«She invented a compiler.»', 'What did she invent?'],
                ['user-round', 'Who created Linux?', 'who sujeto: sin did', 'Si who es el sujeto, el verbo va en pasado y sin did.', 'Who created Linux?'],
                ['star', 'Why is he famous?', 'presente', 'Ser famoso hoy: is.', 'Why is he famous?']],
            juego: { filas: [ ['When did she born?', 'm'], ['What did he invented?', 'm'], ['Where did Turing work?', 'b'], ['Who created the web?', 'b'], ['Who did create Linux?', 'm'], ['When was Grace Hopper born?', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'When was… born?; did + verbo base; si who es el sujeto, no se usa did.' },
            fin: '¡Muy bien! Preguntas por la vida de una persona.'
        },
        famosa: {
            tarjetas: [ ['', 'is famous for…', '', '<b>es famosa por</b><br>«Turing is famous for his work on computers.»', 'Turing is famous for his work on computers.'],
                ['', 'is known as…', '', '<b>es conocida como</b><br>«Ada Lovelace is known as the first programmer.»', 'Ada Lovelace is known as the first programmer.'],
                ['', 'was the first… to…', '', '<b>fue la primera en…</b><br>«Ada Lovelace was the first to publish an algorithm for a machine.»', 'Ada Lovelace was the first to publish an algorithm for a machine.'],
                ['', 'is called the father / mother of…', '', '<b>es llamado el padre / la madre de…</b><br>«Turing is called the father of computer science.»', 'Turing is called the father of computer science.']],
            pista: 'Toca para ver el ejemplo',
            pregunta: ['complete: «Tim Berners-Lee is famous ___ the World Wide Web.»', ['for', 'of', 'to'], 0, 'Correct! famous for.', 'Se dice famous for.'],
            fin: '¡Excelente! Dices por qué una persona es importante.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const LISTAS = {
        logros: { mision: 'm1', insignia: 'logros', xp: 30, retro: 'm1',
            banco: ['invented the World Wide Web', 'started Linux', 'created an early compiler', 'wrote the first algorithm', 'led the Apollo 11 software team', 'described the Turing machine'],
            filas: [ ['Ada Lovelace', 'wrote the first algorithm'], ['Alan Turing', 'described the Turing machine'], ['Grace Hopper', 'created an early compiler'],
                ['Margaret Hamilton', 'led the Apollo 11 software team'], ['Tim Berners-Lee', 'invented the World Wide Web'], ['Linus Torvalds', 'started Linux']],
            pista: 'Repasa la línea de tiempo del contenido.', fin: '¡Seis de seis! Conoces a los pioneros del software.', hecho: 'Misión completada: los 6 logros están bien.' }
    };
    const FILAS = {
        hopper: { mision: 'm2', insignia: 'hopper', xp: 30, retro: 'm2',
            filas: [ ['Grace Hopper ___ born in New York in 1906.', ['was', 'is', 'did'], 0],
                ['She ___ mathematics at Yale University.', ['studied', 'study', 'studies'], 0],
                ['In 1943 she ___ the US Navy.', ['join', 'joined', 'joins'], 1],
                ['She ___ on the Harvard Mark I computer.', ['was work', 'work', 'worked'], 2],
                ['In 1952 she ___ one of the first compilers.', ['created', 'creates', 'create'], 0],
                ['Later, she ___ to create the language COBOL.', ['help', 'helped', 'helps'], 1],
                ['She ___ in 1992, at the age of 85.', ['dead', 'died', 'die'], 1]],
            pista: 'Es una biografía: todo en pasado, y nacer es «was born».', fin: '¡Siete de siete! La biografía de Grace Hopper está completa.', hecho: 'Misión completada: la biografía está completa.' },
        torvalds: { mision: 'paso1', retro: 'torvalds',
            filas: [ ['Where was Linus Torvalds born?', ['In Helsinki, Finland', 'In London', 'In New York'], 0],
                ['What did he study?', ['Mathematics', 'Computer science', 'Physics'], 1],
                ['How old was he in 1991?', ['18', '21', '25'], 1],
                ['What was the name of his project?', ['Git', 'Linux', 'Android'], 1],
                ['What did he create in 2005?', ['Git', 'Android', 'A website'], 0]],
            pista: 'Escanea la biografía: busca años y nombres.', fin: '¡Biografía comprendida! Ahora escribe la tuya.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu biografía.' }
    };
    const ORDEN = {};

    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, v => contarOraciones(v)],
            ['anios', 2, v => contarDistintos(v, /\b(1[5-9]\d\d|20[0-2]\d)\b/g)],
            ['verbos', 3, v => contarDistintos(v, /\b(was born|grew up|studied|worked|invented|created|founded|won|died|designed|developed|wrote|started|joined|built|led|discovered|helped|received|moved|programmed)\b/g)],
            ['famoso', 1, v => /\b(is|was|are|were) (famous for|(?:best |well |also )?known (?:for|as)|the first|one of the first|called the (father|mother))\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', anios: 'incluye 2 años distintos (was born in 1906…)', verbos: 'usa 3 verbos de biografía (studied, created, founded…)', famoso: 'di por qué es famoso (is famous for, is known for, was the first)' },
        errores: [ [v => { const m = [...v.matchAll(/\b([a-z]+) (born|borned) (in|on)\b/g)].find(x => !['was', 'were', 'is', 'are', 'be', 'been'].includes(x[1])); return m ? `Nacer se dice con was: «${m[1]} was born ${m[3]}…».` : null; }, m => m],
            [/\b(is|are) born in (1[5-9]|20)\d\d\b/, 'Para un año pasado usa was: «was born in…».'],
            [/\bdid (he|she|they|it) ((?!(?:need|succeed|proceed|exceed|feed|speed)\b)[a-z]+ed|wrote|built|won|led|made)\b/, m => `En la pregunta con did el verbo va en base: no «did ${m[1]} ${m[2]}».`],
            [/\b(he|she|they|[a-z]+) (?<!found )(dead|was died) in\b/, m => `Morir en pasado es died: «${m[1]} died in…».`],
            [/\bwhen did (he|she|they) (born|was born)\b/, 'Se pregunta «When was he born?», sin did.'],
            [/\b(invented|created|founded|designed|developed) (in|on) (19|20)\d\d (the|a|an) /, 'Pon primero qué creó y después el año: «He created Linux in 1991».'],
            [/\bfamous of\b/, 'Se dice «famous for».']],
        antes: 'Primero completa el paso 1: la biografía de Linus Torvalds (lámina anterior).',
        insignia: 'biografo', fin: '¡Biografía lista! Cópiala y entrégala por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Read: «Tim Berners-Lee invented the World Wide Web at CERN in 1989.» Where did he invent the web?', opciones: ['At CERN', 'At Microsoft', 'At Harvard', 'At home'], correcta: 0, bien: 'Correcto: at CERN.', mal: 'Escanea la oración: at CERN.', objetivo: 'o1' },
        { pregunta: 'Read: «Ada Lovelace wrote the first algorithm for a machine in 1843.» What did she do in 1843?', opciones: ['She wrote an algorithm', 'She was born', 'She built a computer', 'She founded a company'], correcta: 0, bien: 'Correcto: wrote an algorithm.', mal: 'Wrote = escribió.', objetivo: 'o1' },
        { pregunta: 'Which sentence is correct?', opciones: ['She was born in 1906.', 'She born in 1906.', 'She is born in 1906.', 'She did born in 1906.'], correcta: 0, bien: 'Correcto: was born.', mal: 'Nacer se dice was born.', objetivo: 'o2' },
        { pregunta: '«Bill Gates and Paul Allen founded Microsoft» means that they…', opciones: ['started the company', 'found the company in the street', 'paid for the company', 'closed the company'], correcta: 0, bien: 'Correcto: founded = fundaron.', mal: 'Found (fundar) → founded.', objetivo: 'o2' },
        { pregunta: 'Choose the correct question.', opciones: ['What did Turing describe?', 'What did Turing described?', 'What Turing did describe?', 'What was Turing describe?'], correcta: 0, bien: 'Correcto: did + verbo base.', mal: 'Did + sujeto + verbo base.', objetivo: 'o3' },
        { pregunta: 'Choose the correct question.', opciones: ['Who invented the web?', 'Who did invent the web?', 'Who did invented the web?', 'Who invent the web?'], correcta: 0, bien: 'Correcto: who es el sujeto, sin did.', mal: 'Si who es el sujeto, no se usa did.', objetivo: 'o3' },
        { pregunta: 'Answer: «When was Linus Torvalds born?»', opciones: ['He was born in 1969.', 'He born in 1969.', 'He did born in 1969.', 'He is born in 1969.'], correcta: 0, bien: 'Correcto: was born in 1969.', mal: 'Usa was born.', objetivo: 'o3' },
        { pregunta: 'Which sentence explains why a person is important?', opciones: ['Margaret Hamilton is known as a pioneer of software engineering.', 'Margaret Hamilton is born in 1936.', 'Margaret Hamilton studied.', 'Margaret Hamilton did work.'], correcta: 0, bien: 'Correcto: is known as…', mal: 'Busca is known as / is famous for.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-logros': b => comprobarListas('logros', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya lees y escribes biografías en inglés.' }
        }
    });
})();
