/* =========================================================
   OVA Comparatives and Superlatives · Familia Idiomas
   (Inglés II tecnólogo, unidad 2). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-comparatives-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['cortos', 'largos', 'irregulares', 'comparar', 'tabla'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-comparatives-paso1';
    const CLAVE_TEXTO = 'ova-ii-comparatives-texto';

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
    /* Comparativos con than: vale el más cercano antes de than (faster than, a better battery than, more user-friendly than) */
    const comparativos = v => new Set([...v.matchAll(/((?:[a-z'-]+ ){1,4})than\b/g)].map(x => (x[1].match(/\b(?:more|less|fewer) [a-z-]+|\b(?:worse|more|less|[a-z]+er)\b/g) || []).filter(w => !NO_ER.test(w)).pop()).filter(Boolean)).size;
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
        cortos: {
            tarjetas: [ ['plus', 'fast → faster → the fastest', '+ er / + est', '«My new laptop is faster.»', 'fast, faster, the fastest'],
                ['plus', 'large → larger → the largest', 'termina en e: + r / + st', '«This screen is larger.»', 'large, larger, the largest'],
                ['copy', 'big → bigger → the biggest', 'se dobla la consonante', 'Consonante + vocal + consonante.<br>«The file is bigger.»', 'big, bigger, the biggest'],
                ['refresh-cw', 'easy → easier → the easiest', 'y → ier / iest', '«Python is easier than C.»', 'easy, easier, the easiest']],
            juego: { filas: [ ['cheap → cheaper', 'er'], ['big → bigger', 'dob'], ['busy → busier', 'ier'], ['safe → safer', 'er'], ['thin → thinner', 'dob'], ['heavy → heavier', 'ier']],
                cats: [ ['er', '+ er / + r'], ['dob', 'double + er'], ['ier', 'y → ier']], mal: 'Mira el final: ¿termina en e, en consonante + vocal + consonante o en y?' },
            pregunta: ['what is the comparative of «hot»?', ['hoter', 'hotter', 'more hot'], 1, 'Correct! hot → hotter.', 'Consonante + vocal + consonante: se dobla la t.'],
            fin: '¡Muy bien! Formas comparativos de adjetivos cortos.'
        },
        largos: {
            tarjetas: [ ['arrow-up', 'more expensive than', '', '<b>más caro que</b><br>«Laptop C is more expensive than laptop A.»', 'Laptop C is more expensive than laptop A.'],
                ['trophy', 'the most popular', '', '<b>el más popular</b><br>«Python is one of the most popular languages.»', 'Python is one of the most popular languages.'],
                ['arrow-up', 'less powerful than', '', '<b>menos potente que</b><br>«This tablet is less powerful than my PC.»', 'This tablet is less powerful than my PC.'],
                ['ban', 'the least secure', '', '<b>el menos seguro</b><br>«Short passwords are the least secure.»', 'Short passwords are the least secure.']],
            juego: { filas: [ ['This app is more fast than the old one.', 'm'], ['A server is more powerful than a laptop.', 'b'], ['It is the most cheap phone.', 'm'], ['Linux is less expensive than Windows.', 'b'], ['Python is more easy than Java.', 'm'], ['It is the most reliable database.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Los adjetivos cortos usan -er / -est (faster, the cheapest, easier); los largos, more / most.' },
            fin: '¡Excelente! Usas more y most con los adjetivos largos.'
        },
        irregulares: {
            tarjetas: [ ['', 'good', '', '<b>better · the best</b><br>«VS Code is better than Notepad.»', 'good, better, the best'],
                ['', 'bad', '', '<b>worse · the worst</b><br>«The old version was worse.»', 'bad, worse, the worst'],
                ['', 'far', '', '<b>farther · the farthest</b><br>«The server is farther than the router.»', 'far, farther, the farthest'],
                ['', 'many / much', '', '<b>more · the most</b><br>«This plan has more storage.»', 'more, the most']],
            pista: 'Toca para ver las formas',
            pregunta: ['complete: «This is the ___ keyboard I have ever used. I love it!»', ['goodest', 'best', 'better'], 1, 'Correct! good → the best.', 'Good es irregular: the best.'],
            fin: '¡Muy bien! Dominas los irregulares.'
        },
        comparar: {
            tarjetas: [ ['scale', 'faster than', 'comparativo + than', '«C is faster than Python.»', 'C is faster than Python.'],
                ['arrow-left-right', 'as fast as', 'igual de… que', '«My phone is as fast as yours.»', 'My phone is as fast as yours.'],
                ['ban', 'not as fast as', 'no tan… como', '«Python is not as fast as C.»', 'Python is not as fast as C.'],
                ['spell-check', 'than ≠ then', 'cuidado', '<b>than</b> compara; <b>then</b> significa luego.', 'than. then.']],
            pista: 'Toca para ver el ejemplo',
            pregunta: ['«Laptop A is 1.2 kg and laptop B is 1.8 kg.» Which sentence is true?', ['Laptop A is heavier than laptop B.', 'Laptop B is not as light as laptop A.', 'Laptop A is as heavy as laptop B.'], 1, 'Correct! B is not as light as A.', 'A pesa menos: B no es tan liviana como A.'],
            fin: '¡Excelente! Comparas dos cosas con precisión.'
        },
        tabla: {
            tarjetas: [ ['', 'the cheapest', '', '<b>Laptop B</b>: $600.', 'Laptop B is the cheapest.'],
                ['', 'the lightest', '', '<b>Laptop A</b>: 1.2 kg.', 'Laptop A is the lightest.'],
                ['', 'the most powerful', '', '<b>Laptop C</b>: 32 GB of RAM.', 'Laptop C is the most powerful.'],
                ['', 'the best battery life', '', '<b>Laptop A</b>: 12 hours.', 'Laptop A has the best battery life.']],
            pista: 'Toca para ver cuál es',
            pregunta: ['which laptop is the most expensive?', ['Laptop A', 'Laptop B', 'Laptop C'], 2, 'Correct! Laptop C: $1,200.', 'Busca el precio más alto.'],
            fin: '¡Muy bien! Lees una tabla con superlativos.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const FILAS = {
        formas: { mision: 'm1', insignia: 'formas', xp: 30, retro: 'm1',
            filas: [ ['An SSD is ___ than a hard disk.', ['fast', 'faster', 'more fast'], 1],
                ['Java is ___ than Python for beginners.', ['more difficult', 'difficulter', 'most difficult'], 0],
                ['This is the ___ phone in the store: only $99.', ['cheaper', 'most cheap', 'cheapest'], 2],
                ['The new version is ___ than the old one: fewer bugs!', ['better', 'gooder', 'best'], 0],
                ['Copying files by hand is the ___ way to make backups.', ['worse', 'worst', 'baddest'], 1],
                ['My connection is ___ today than yesterday.', ['slower', 'more slow', 'slowest'], 0],
                ['Linux is one of the ___ operating systems for servers.', ['popularest', 'more popular', 'most popular'], 2]],
            pista: 'Corto: -er / -est. Largo: more / most. Irregular: better, worst…', fin: '¡Siete de siete! Usas la forma correcta.', hecho: 'Misión completada: las 7 formas están bien.' },
        laptops: { mision: 'm2', insignia: 'laptop', xp: 30, retro: 'm2',
            filas: [ ['Which laptop is the cheapest?', ['Laptop A', 'Laptop B', 'Laptop C'], 1],
                ['Laptop C is ___ than laptop A.', ['lighter', 'heavier', 'cheaper'], 1],
                ['Which laptop has the most RAM?', ['Laptop A', 'Laptop B', 'Laptop C'], 2],
                ['The battery life of laptop B is ___ than the battery life of laptop C.', ['shorter', 'longer', 'better'], 0],
                ['Which laptop has the best rating?', ['Laptop A', 'Laptop B', 'Laptop C'], 2],
                ['Laptop A is not as ___ as laptop C.', ['cheap', 'light', 'powerful'], 2],
                ['A student from Montería travels to Lorica every day and needs a light laptop with long battery life. The best option is…', ['Laptop A', 'Laptop B', 'Laptop C'], 0]],
            pista: 'Lee la tabla fila por fila.', fin: '¡Compra inteligente! Lees bien los datos técnicos.', hecho: 'Misión completada: elegiste bien con la tabla.' },
        resena: { mision: 'paso1', retro: 'resena',
            filas: [ ['«This editor is more fast than Notepad.»', ['This editor is more faster than Notepad.', 'This editor is faster than Notepad.', 'This editor is fastest than Notepad.'], 1],
                ['«It is more better for big projects.»', ['It is gooder for big projects.', 'It is more good for big projects.', 'It is better for big projects.'], 2],
                ['«The interface is easyer then the old one.»', ['The interface is easier than the old one.', 'The interface is more easy then the old one.', 'The interface is easier then the old one.'], 0],
                ['«It is the most cheap option.»', ['It is the more cheap option.', 'It is the cheapest option.', 'It is the cheaper option.'], 1],
                ['«Atom was not as popular than VS Code.»', ['Atom was not popular than VS Code.', 'Atom was not as popular then VS Code.', 'Atom was not as popular as VS Code.'], 2]],
            pista: 'Revisa: -er o more (no los dos), than (no then) y as… as.', fin: '¡Reseña corregida! Ahora escribe tu comparación.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu comparación.' }
    };
    const LISTAS = {};
    const ORDEN = {};

    const CORTOS = 'fast|cheap|big|small|new|old|light|heavy|easy|slow|quick|safe|large|short|long|thin|high|low|clean|hard|nice|busy|young|strong|weak';
    const NO_ER = /^(other|another|computer|browser|server|user|router|printer|developer|programmer|compiler|docker|folder|number|power|player|explorer|never|ever|over|under|later|after|however|her|per)$/;
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, (v, t) => contarOraciones(t)],
            ['comparativos', 3, comparativos],
            ['superlativo', 1, v => /\b(the|its|my|your|our|their) (second |third )?([a-z]+est|most|least|best|worst)\b/.test(v) ? 1 : 0],
            ['eleccion', 1, v => /\bi('d|'ll| would| will)?( really| definitely| personally| also| still| highly| strongly)* (prefer|choose|chose|pick|select|recommend)\b|\bmy (first |final |best |personal )?(choice|favou?rite|option)\b|\bi like [^.!?]+ (more|better)\b|\bthe best (choice|option)\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', comparativos: 'usa 3 comparativos distintos con than (faster than, more secure than…)', superlativo: 'usa un superlativo (the best, the most popular)', eleccion: 'di qué eliges (I prefer…, I recommend…)' },
        errores: [ [/\b(more|most) (better|worse|faster|cheaper|bigger|smaller|easier|lighter|heavier|newer|older|slower|larger|safer|quicker|higher|lower|best|worst|fastest|cheapest|easiest)\b/, m => `No uses ${m[1]} con «${m[2]}»: ya es comparativo o superlativo.`],
            [new RegExp(`\\bmore (${CORTOS})\\b(?!-)(?:(?<=\\ba more [a-z]+)|(?= (?:than|to|for|because|but|when|if|in|on|now|today)\\b| *[.,;:!?)]|$))`), m => `«${m[1]}» es corto: usa -er (${m[1]} → ${({ big: 'bigger', thin: 'thinner', easy: 'easier', heavy: 'heavier', busy: 'busier', large: 'larger', safe: 'safer', nice: 'nicer' })[m[1]] || m[1] + 'er'}), no «more ${m[1]}».`],
            [new RegExp(`\\bthe most (${CORTOS})\\b(?!-)(?! (?!is\\b|as\\b|this\\b|was\\b)[a-z-]+s\\b)(?! (?:people|children|software|content|storage|data|information|space)\\b)`), m => `«${m[1]}» es corto: usa the -est (the ${({ big: 'biggest', thin: 'thinnest', easy: 'easiest', heavy: 'heaviest', busy: 'busiest', large: 'largest', safe: 'safest', nice: 'nicest' })[m[1]] || m[1] + 'est'}).`],
            [/\b(gooder|goodest|badder|baddest|easyer|easyest)\b/, m => `«${m[1]}» no existe: escribe «${({ gooder: 'better', goodest: 'the best', badder: 'worse', baddest: 'the worst', easyer: 'easier', easyest: 'the easiest' })[m[1]]}».`],
            [v => [...v.matchAll(/\b([a-z]+er|more [a-z]+|less [a-z]+) then\b/g)].find(x => !NO_ER.test(x[1])), m => `Para comparar se usa than: «${m[1]} than».`],
            [/\bas ([a-z]+) than\b/, m => `La igualdad es as… as: «as ${m[1]} as».`]],
        antes: 'Primero completa el paso 1: la reseña (lámina anterior).',
        insignia: 'critico', fin: '¡Comparación lista! Cópiala y entrégala por la plataforma del curso: te servirá para el diálogo en parejas.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'What is the comparative of «cheap»?', opciones: ['cheaper', 'more cheap', 'cheapper', 'cheapest'], correcta: 0, bien: 'Correcto: cheap → cheaper.', mal: 'Adjetivo corto: + er.', objetivo: 'o1' },
        { pregunta: 'What is the superlative of «expensive»?', opciones: ['the most expensive', 'the expensivest', 'the more expensive', 'most expensiver'], correcta: 0, bien: 'Correcto: the most + adjetivo largo.', mal: 'Adjetivo largo: the most.', objetivo: 'o1' },
        { pregunta: 'Complete: «The new update is ___ than the old one.»', opciones: ['better', 'gooder', 'more good', 'best'], correcta: 0, bien: 'Correcto: good → better.', mal: 'Good es irregular: better.', objetivo: 'o1' },
        { pregunta: 'Complete: «An SSD is faster ___ a hard disk.»', opciones: ['than', 'then', 'as', 'that'], correcta: 0, bien: 'Correcto: than.', mal: 'Después del comparativo va than.', objetivo: 'o2' },
        { pregunta: '«Python is not as fast as C» means…', opciones: ['C is faster than Python.', 'Python is faster than C.', 'They are the same speed.', 'Python is the fastest.'], correcta: 0, bien: 'Correcto: C es más rápido.', mal: 'Not as fast as = no tan rápido como.', objetivo: 'o2' },
        { pregunta: 'Phone X: 6 hours of battery life. Phone Y: 9 hours. Phone Z: 12 hours. Which sentence is true?', opciones: ['Phone Z has the longest battery life.', 'Phone X has the longest battery life.', 'Phone Y has the longest battery life.', 'Phone Z has the shortest battery life.'], correcta: 0, bien: 'Correcto: 12 hours.', mal: 'La batería que más dura es la de 12 horas.', objetivo: 'o3' },
        { pregunta: 'Complete: «It is the ___ language in my university: everybody uses it.»', opciones: ['most popular', 'popularest', 'more popular', 'popular than'], correcta: 0, bien: 'Correcto: the most popular.', mal: 'Popular es largo: the most popular.', objetivo: 'o3' },
        { pregunta: 'Which sentence justifies a choice?', opciones: ['I prefer Firefox because it is more private than other browsers.', 'Firefox is a browser.', 'Firefox more private.', 'I prefer Firefox then other browsers.'], correcta: 0, bien: 'Correcto: elección + razón con comparativo.', mal: 'Busca I prefer + because + comparativo.', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya comparas tecnologías en inglés.' }
        }
    });
})();
