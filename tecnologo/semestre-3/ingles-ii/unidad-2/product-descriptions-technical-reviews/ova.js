/* =========================================================
   OVA Product Descriptions and Technical Reviews · Familia Idiomas
   (Inglés II tecnólogo, unidad 2). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-product-reviews-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['partes', 'adjetivos', 'beneficios', 'contraste', 'opinion'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-product-reviews-paso1';
    const CLAVE_TEXTO = 'ova-ii-product-reviews-texto';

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
        partes: {
            tarjetas: [ ['', '1. Title', '', '«FocusNote: simple and powerful»<br>Una frase con la idea principal.', 'FocusNote: simple and powerful.'],
                ['', '2. Introduction', '', '«FocusNote is a note-taking app for Android and iOS. It is free.»<br>Qué es, para quién y cuánto cuesta.', 'FocusNote is a note-taking app for Android and iOS. It is free.'],
                ['', '3. Features', '', '«It has folders, tags and a dark mode.»<br>Lo que tiene, con datos concretos.', 'It has folders, tags and a dark mode.'],
                ['', '4. Pros', '', '«It is fast and very easy to use.»<br>Las ventajas.', 'It is fast and very easy to use.'],
                ['', '5. Cons', '', '«However, it doesn\'t work offline.»<br>Las desventajas.', 'However, it doesn\'t work offline.'],
                ['', '6. Conclusion', '', '«Overall, I recommend it. 4 out of 5.»<br>Opinión final y nota.', 'Overall, I recommend it. Four out of five.']],
            minimo: 5, pista: 'Toca para ver el ejemplo',
            pregunta: ['where do you write «However, it is expensive»?', ['in the title', 'in the cons', 'in the features'], 1, 'Correct! Es una desventaja: cons.', 'However introduce una desventaja: cons.'],
            fin: '¡Muy bien! Conoces la estructura de una reseña.'
        },
        adjetivos: {
            tarjetas: [ ['', 'reliable', '', '<b>confiable</b><br>«It never crashes. It\'s very reliable.»', 'reliable'],
                ['', 'user-friendly', '', '<b>fácil de usar</b><br>«The interface is user-friendly.»', 'user friendly'],
                ['', 'affordable', '', '<b>de precio accesible</b><br>«It\'s an affordable laptop.»', 'affordable'],
                ['', 'lightweight', '', '<b>liviano</b><br>«It\'s a lightweight tablet: only 450 g.»', 'lightweight'],
                ['', 'powerful', '', '<b>potente</b><br>«It has a powerful processor.»', 'powerful'],
                ['', 'outdated', '', '<b>desactualizado</b><br>«The design looks outdated.»', 'outdated'],
                ['', 'buggy', '', '<b>con muchos errores</b><br>«The first version was buggy.»', 'buggy'],
                ['', 'overpriced', '', '<b>demasiado caro</b><br>«It\'s good, but overpriced.»', 'overpriced'],
                ['', 'noisy', '', '<b>ruidoso</b><br>«The fan is noisy.»', 'noisy'],
                ['', 'fragile', '', '<b>frágil</b><br>«The screen is fragile.»', 'fragile']],
            minimo: 8, pista: 'Toca para ver el significado',
            juego: { filas: [ ['reliable', 'p'], ['buggy', 'n'], ['user-friendly', 'p'], ['overpriced', 'n'], ['lightweight', 'p'], ['outdated', 'n']],
                cats: [ ['p', 'Positive'], ['n', 'Negative']], mal: 'Revisa el significado de cada adjetivo en las tarjetas.' },
            fin: '¡Excelente! Valoras un producto con precisión.'
        },
        beneficios: {
            tarjetas: [ ['zap', 'a 5,000 mAh battery', 'feature', '<b>Benefit:</b> you can use your phone all day.', 'A five thousand milliamp hour battery. You can use your phone all day.'],
                ['cloud', 'automatic cloud backup', 'feature', '<b>Benefit:</b> you never lose your files.', 'Automatic cloud backup. You never lose your files.'],
                ['globe', 'offline mode', 'feature', '<b>Benefit:</b> you can work without internet.', 'Offline mode. You can work without internet.'],
                ['lock', 'two-factor authentication', 'feature', '<b>Benefit:</b> your account is safer.', 'Two factor authentication. Your account is safer.']],
            pista: 'Toca para ver el beneficio',
            juego: { filas: [ ['It has 32 GB of RAM.', 'f'], ['You can edit videos without problems.', 'b'], ['It weighs only 1.1 kg.', 'f'], ['You can carry it everywhere.', 'b'], ['It includes a dark mode.', 'f'], ['Your eyes don\'t get tired at night.', 'b']],
                cats: [ ['f', 'Feature (what it has)'], ['b', 'Benefit (what it does for you)']], mal: 'Una feature es un dato del producto; un benefit habla de ti (you can…).' },
            pregunta: ['«You can find any document in seconds» is a…', ['feature', 'benefit', 'price'], 1, 'Correct! Habla de lo que ganas tú: benefit.', 'Dice lo que hace por ti: es un benefit.'],
            fin: '¡Muy bien! Distingues características y beneficios.'
        },
        contraste: {
            tarjetas: [ ['', 'but', '', 'Une dos ideas en la misma oración.<br>«It\'s fast, <b>but</b> it\'s expensive.»', 'It\'s fast, but it\'s expensive.'],
                ['', 'however', '', 'Empieza una oración nueva, con coma.<br>«It\'s fast. <b>However</b>, it\'s expensive.»', 'It\'s fast. However, it\'s expensive.'],
                ['', 'although', '', 'Va antes de la idea que se contrasta.<br>«<b>Although</b> it\'s expensive, it\'s worth it.»', 'Although it\'s expensive, it\'s worth it.'],
                ['', 'on the other hand', '', 'Presenta el otro lado.<br>«The camera is great. <b>On the other hand</b>, the battery is weak.»', 'The camera is great. On the other hand, the battery is weak.']],
            pista: 'Toca para ver dónde va',
            pregunta: ['complete: «The app is free. ___, it has a lot of ads.»', ['However', 'Although', 'And'], 0, 'Correct! However, al inicio de una oración nueva.', 'Al inicio de una oración nueva y con coma va However.'],
            fin: '¡Excelente! Contrastas ventajas y desventajas.'
        },
        opinion: {
            tarjetas: [ ['', 'In my opinion, …', '', '<b>En mi opinión…</b><br>«In my opinion, it\'s the best app for notes.»', 'In my opinion, it\'s the best app for notes.'],
                ['', 'I recommend it for…', '', '<b>Lo recomiendo para…</b><br>«I recommend it for students.»', 'I recommend it for students.'],
                ['', 'It\'s worth the money.', '', '<b>Vale lo que cuesta.</b>', 'It\'s worth the money.'],
                ['', 'Overall, …', '', '<b>En general…</b><br>«Overall, it\'s a good product.»', 'Overall, it\'s a good product.'],
                ['', 'I give it 4 out of 5.', '', '<b>Le doy 4 de 5 (estrellas).</b>', 'I give it four out of five.'],
                ['', 'I don\'t recommend it.', '', '<b>No lo recomiendo.</b><br>«I don\'t recommend it for gamers.»', 'I don\'t recommend it for gamers.']],
            minimo: 5, pista: 'Toca para ver el significado',
            pregunta: ['which phrase is a final recommendation?', ['It has a 13-inch screen.', 'Overall, I recommend it for designers.', 'However, it is heavy.'], 1, 'Correct! Overall + I recommend = conclusión.', 'La conclusión usa Overall y I recommend.'],
            fin: '¡Muy bien! Cierras una reseña con una opinión clara.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const ORDEN = {
        estructura: { mision: 'm1', insignia: 'estructura', xp: 30, retro: 'm1',
            pasos: ['TaskFlow: a simple way to organize your team', 'TaskFlow is a project management app for small teams. The basic plan is free.', 'It has task boards, deadlines, comments and a calendar.',
                'It is user-friendly and very reliable: it never crashed in three months.', 'However, the mobile version is slow and the free plan has only 3 projects.', 'Overall, I recommend it for student projects. I give it 4 out of 5.'],
            pista: n => ['Empieza por el título.', 'Después, la presentación: qué es y cuánto cuesta.', 'Luego, las características.', 'Ahora las ventajas.', 'Después, las desventajas: However…', 'Al final, la conclusión y la nota.'][n],
            fin: '¡Reseña en orden! Título, presentación, características, ventajas, desventajas y conclusión.', hecho: 'Misión completada: la reseña está en orden.' }
    };
    const FILAS = {
        lectura: { mision: 'm2', insignia: 'lectura', xp: 30, retro: 'm2',
            filas: [ ['What product is it?', ['A laptop', 'Wireless headphones', 'A note-taking app'], 1],
                ['Why did Laura buy it?', ['for her online classes', 'for gaming', 'for her work at a store'], 0],
                ['Which is a PRO?', ['The battery lasts 6 hours.', 'The charging case is big.', 'The noise cancelling works very well.'], 2],
                ['Which is a CON?', ['The battery only lasts 6 hours.', 'They are lightweight.', 'The sound is excellent.'], 0],
                ['What is the problem with the app?', ['It is expensive.', 'It is not available for computers.', 'It is buggy.'], 1],
                ['«They are worth the money» means they are…', ['too expensive', 'free', 'good for their price'], 2],
                ['Who does Laura recommend them for?', ['gamers', 'students and remote workers', 'children'], 1]],
            pista: 'Vuelve a la reseña y busca la información en el párrafo correspondiente.', fin: '¡Siete de siete! Lees una reseña con atención.', hecho: 'Misión completada: entendiste la reseña.' }
    };
    const LISTAS = {
        clasificar: { mision: 'paso1', retro: 'clasificar', banco: ['Feature', 'Pro', 'Con', 'Recommendation'],
            filas: [ ['It has a 120 Hz display and 256 GB of storage.', 'Feature'], ['The interface is clean and user-friendly.', 'Pro'], ['However, the fan is noisy.', 'Con'],
                ['Overall, I recommend it for programmers.', 'Recommendation'], ['It includes a fingerprint reader.', 'Feature'], ['Although it\'s light, the screen is fragile.', 'Con'],
                ['It\'s reliable: it never crashed.', 'Pro'], ['I give it 5 out of 5. It\'s worth the money.', 'Recommendation']],
            pista: 'Feature = un dato; Pro = algo bueno; Con = algo malo (however, although); Recommendation = la conclusión.', fin: '¡Ocho de ocho! Ahora escribe tu reseña.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu reseña técnica.' }
    };

    const ADJ = /\b(reliable|unreliable|user-friendly|easy to use|affordable|cheap|expensive|overpriced|lightweight|light|heavy|powerful|fast|slow|outdated|modern|buggy|stable|noisy|quiet|fragile|durable|comfortable|useful|useless|excellent|great|good|bad|simple|complicated|intuitive|secure|safe|small|big|beautiful|ugly|practical|efficient|amazing|terrible|popular|portable|weak|strong|new|old|clean|clear|elegant|attractive|innovative|responsive|smooth|accurate|high-quality|compact|thin|free|perfect|nice|interesting|boring|confusing|difficult|hard|easy|long-lasting|versatile|effective|smart|helpful|unstable|limited|awesome|fantastic|wonderful|poor|basic|advanced|unique|fun|annoying|better|worse|best|worst)\b/g;
    const PLURAL = { cheaps: 'cheap', expensives: 'expensive', fasts: 'fast', slows: 'slow', moderns: 'modern', importants: 'important', beautifuls: 'beautiful', bads: 'bad', reliables: 'reliable', powerfuls: 'powerful', usefuls: 'useful', excellents: 'excellent', lightweights: 'lightweight', smalls: 'small', bigs: 'big', modernes: 'modern' };
    const ESCRITURA = {
        requisitos: [ ['oraciones', 7, (v, t) => contarOraciones(t)],
            ['adjetivos', 4, v => contarDistintos(v, ADJ)],
            ['contraste', 1, v => /\b(but|however|although|though|on the other hand|nevertheless|despite|in spite of|whereas)\b/.test(v) ? 1 : 0],
            ['recomienda', 1, v => /\b(i('d| would)?( highly| really| definitely| strongly| totally| also| still| only)* recommend|(don't|do not|wouldn't|would not|can't|cannot) recommend|(highly|strongly) recommended|my recommendation|\d+ ?\/ ?(5|10)\b|out of (5|five|10|ten)|stars?\b|worth (it|buying|the money|the price)|overall|in conclusion|you should (buy|try|get|download|use))/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 7 oraciones', adjetivos: 'usa 4 adjetivos de valoración distintos (reliable, affordable, slow…)', contraste: 'contrasta una ventaja y una desventaja con but, however o although', recomienda: 'cierra con una recomendación o una nota (I recommend it for… / 4 out of 5)' },
        errores: [ [v => { const m = v.match(/\b([a-z]+s)\b/g) || []; const x = m.find(w => PLURAL[w]); return x ? `Los adjetivos no tienen plural en inglés: escribe «${PLURAL[x]}», no «${x}».` : null; }, m => m],
            [/\b(?:is|are|very|really|so) (goods)\b/, 'Los adjetivos no tienen plural en inglés: escribe «good», no «goods».'],
            [/\bmore (better|faster|cheaper|easier|bigger|smaller|slower|lighter)\b/, m => `«${m[1]}» ya es comparativo: quita «more».`],
            [/(?<=^|[.,;:!?(] |- |\b(?:and|but|because|although|though|so|that|if|when|while|since|think|also|overall|then|now) )(it|this app|this laptop|this phone|the app) have\b/, m => `Con ${m[1] === 'it' ? 'it' : 'un sujeto singular'} se usa «has»: «${m[1]} has…».`],
            [/\ba (excellent|amazing|awesome|affordable|easy|expensive|interesting|intuitive|old|outdated|ugly|app|update|option|interface)\b/, m => `«${m[1]}» empieza con sonido de vocal: escribe «an ${m[1]}».`],
            [/\b(is|are) very recommended\b/, '«Very recommended» no suena natural: escribe «I highly recommend it» o «it\'s highly recommended».'],
            [/\bhowever (it|the|this|they|i)\b/, 'Después de «However» al inicio de la oración va coma: «However, it…».']],
        antes: 'Primero completa el paso 1: clasificar las oraciones (lámina anterior).',
        insignia: 'critico', fin: '¡Reseña lista! Cópiala y entrégala por la plataforma del curso: es tu reseña técnica de la unidad.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'What is the usual order of a technical review?', opciones: ['title, introduction, features, pros, cons, conclusion', 'conclusion, cons, title, features', 'pros, title, conclusion, introduction', 'cons, features, title, pros'], correcta: 0, bien: 'Correcto: de la presentación a la conclusión.', mal: 'Empieza con el título y termina con la conclusión.', objetivo: 'o1' },
        { pregunta: '«I give it 4 out of 5» belongs to the…', opciones: ['conclusion', 'title', 'features', 'introduction'], correcta: 0, bien: 'Correcto: la nota va al final.', mal: 'La nota es parte de la conclusión.', objetivo: 'o1' },
        { pregunta: 'An app that is easy to use is…', opciones: ['user-friendly', 'outdated', 'overpriced', 'buggy'], correcta: 0, bien: 'Correcto: user-friendly.', mal: 'Fácil de usar = user-friendly.', objetivo: 'o2' },
        { pregunta: 'Which sentence is a BENEFIT?', opciones: ['You can work all day without charging it.', 'It has a 6,000 mAh battery.', 'It weighs 180 g.', 'It has two cameras.'], correcta: 0, bien: 'Correcto: dice lo que hace por ti.', mal: 'El beneficio habla de ti: you can…', objetivo: 'o2' },
        { pregunta: 'Complete: «The laptop is powerful. ___, it is very heavy.»', opciones: ['However', 'Although', 'Because', 'Also'], correcta: 0, bien: 'Correcto: However + coma.', mal: 'Contraste en una oración nueva: However.', objetivo: 'o3' },
        { pregunta: 'Choose the correct sentence.', opciones: ['Although it is cheap, it is reliable.', 'Although it is cheap, but it is reliable.', 'However it is cheap but reliable.', 'It is cheap, although but reliable.'], correcta: 0, bien: 'Correcto: although sin but.', mal: 'No se usan although y but juntos.', objetivo: 'o3' },
        { pregunta: 'Which sentence is correct?', opciones: ['These are reliable laptops.', 'These are laptops reliables.', 'These are reliables laptops.', 'These laptops are reliables.'], correcta: 0, bien: 'Correcto: el adjetivo va antes y sin -s.', mal: 'El adjetivo va antes del sustantivo y no tiene plural.', objetivo: 'o4' },
        { pregunta: 'Which is the most useful review?', opciones: ['It has 16 GB of RAM and it is fast. However, the battery is weak. I recommend it for office work: 4/5.', 'It is very good. I like it.', 'Bad. Don\'t buy.', 'It is a laptop. It has a screen.'], correcta: 0, bien: 'Correcto: datos, ventaja, desventaja y recomendación.', mal: 'Una reseña útil tiene datos, pros, contras y recomendación.', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya describes y valoras productos tecnológicos en inglés.' }
        }
    });
})();
