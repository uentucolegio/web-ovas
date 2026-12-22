/* =========================================================
   OVA Narrating Past Experiences · Familia Idiomas
   (Inglés II tecnólogo, unidad 1). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-narrating-past-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['estructura', 'conectores', 'sentimientos', 'modelo', 'errores'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-narrating-past-paso1';
    const CLAVE_TEXTO = 'ova-ii-narrating-past-texto';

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
        estructura: {
            tarjetas: [ ['flag', 'Beginning', 'inicio', 'Cuándo, dónde y quién.<br>«Last year, I started my first programming course.»', 'Last year, I started my first programming course.'],
                ['triangle-alert', 'Middle', 'desarrollo', 'Qué pasó y cuál fue el problema.<br>«One day, my program stopped working.»', 'One day, my program stopped working.'],
                ['trophy', 'End', 'cierre', 'Cómo terminó y qué aprendiste.<br>«In the end, I passed the course.»', 'In the end, I passed the course.']],
            juego: { filas: [ ['Last year, I started my first programming course.', 'b'], ['One day, my program stopped working.', 'm'], ['In the end, I passed the course with a good grade.', 'e'], ['I was a first-semester student in Montería.', 'b'], ['I asked my teacher for help, but she was busy.', 'm'], ['Now I always test my code before I send it.', 'e']],
                cats: [ ['b', 'Beginning'], ['m', 'Middle'], ['e', 'End']], mal: 'El inicio presenta la situación; el desarrollo cuenta el problema; el cierre dice cómo terminó.' },
            pregunta: ['which sentence is a good ENDING?', ['One morning, I woke up late.', 'In the end, I learned to make backups.', 'I was a new student.'], 1, 'Correct! In the end… + lo que aprendiste.', 'El cierre dice cómo terminó o qué aprendiste.'],
            fin: '¡Muy bien! Reconoces las tres partes de una historia.'
        },
        conectores: {
            tarjetas: [ ['plus', 'and', 'suma', 'Une dos ideas parecidas.<br>«I wrote the code and I tested it.»', 'I wrote the code and I tested it.'],
                ['arrow-left-right', 'but', 'contraste', 'Une dos ideas opuestas.<br>«I studied a lot, but the exam was difficult.»', 'I studied a lot, but the exam was difficult.'],
                ['arrow-right', 'so', 'resultado', 'Dice la consecuencia.<br>«The internet was slow, so I worked offline.»', 'The internet was slow, so I worked offline.'],
                ['circle-help', 'because', 'causa', 'Dice la razón.<br>«I was happy because my app worked.»', 'I was happy because my app worked.']],
            pista: 'Toca para ver el ejemplo',
            pregunta: ['«My laptop broke, ___ I used a computer in the library.»', ['because', 'so', 'or'], 1, 'Correct! So = resultado.', 'Usar otro computador fue la consecuencia: so.'],
            fin: '¡Excelente! Unes las ideas con el conector correcto.'
        },
        sentimientos: {
            tarjetas: [ ['', 'nervous', '', '<b>nervioso</b><br>«I was nervous before the exam.»', 'I was nervous before the exam.'],
                ['', 'excited', '', '<b>emocionado</b><br>«I was excited about my first job.»', 'I was excited about my first job.'],
                ['', 'worried', '', '<b>preocupado</b><br>«I was worried about the deadline.»', 'I was worried about the deadline.'],
                ['', 'proud', '', '<b>orgulloso</b><br>«I felt proud of my project.»', 'I felt proud of my project.'],
                ['', 'frustrated', '', '<b>frustrado</b><br>«I was frustrated because the code failed.»', 'I was frustrated because the code failed.'],
                ['', 'tired', '', '<b>cansado</b><br>«We were tired after the hackathon.»', 'We were tired after the hackathon.'],
                ['', 'surprised', '', '<b>sorprendido</b><br>«I was surprised: the bug was very small.»', 'I was surprised. The bug was very small.'],
                ['', 'relieved', '', '<b>aliviado</b><br>«I felt relieved when the app worked.»', 'I felt relieved when the app worked.']],
            minimo: 6, pista: 'Toca para ver el significado',
            pregunta: ['«I was ___ because my code didn\'t work for three hours.»', ['proud', 'frustrated', 'excited'], 1, 'Correct! Frustrated = frustrado.', 'Tres horas sin funcionar: frustrated.'],
            fin: '¡Muy bien! Dices cómo te sentiste.'
        },
        modelo: {
            tarjetas: [ ['', '«Last semester, I worked on my final project for three weeks.»', 'Beginning', 'Cuándo (last semester) y qué hacía: la situación.'],
                ['', '«One night, my laptop stopped working and I lost all my files.»', 'Problem', 'One night presenta el problema; and une dos hechos.'],
                ['', '«I was very worried because the deadline was the next day.»', 'Feeling', 'Was + sentimiento; because explica la causa.'],
                ['', '«Luckily, I had a copy in the cloud, so I finished on time.»', 'Solution', 'So muestra el resultado de tener una copia.'],
                ['', '«In the end, I felt relieved. Now I always make backups.»', 'End', 'In the end + sentimiento; now + la lección.']],
            pista: 'Toca para ver el análisis',
            pregunta: ['what was the problem in the story?', ['The deadline changed', 'The laptop stopped working', 'The teacher was sick'], 1, 'Correct! The laptop stopped working.', 'Lee la segunda parte: one night…'],
            fin: '¡Excelente! Analizas una historia como un escritor.'
        },
        errores: {
            tarjetas: [ ['ban', 'I feeled → I felt', '', 'Feel es irregular: <b>felt</b>.', 'I felt happy.'],
                ['ban', 'I am nervous yesterday → I was nervous', '', 'Los sentimientos del pasado van con <b>was</b>.', 'I was nervous yesterday.'],
                ['ban', 'Because it was late. → I left because it was late.', '', 'Because no forma una oración sola: va unido a la idea principal.', 'I left because it was late.'],
                ['ban', 'I was very boring → I was very bored', '', 'Tú te sientes <b>bored</b>; la cosa es <b>boring</b>.', 'I was bored. The class was boring.']],
            juego: { filas: [ ['I was very nervous.', 'b'], ['I feeled happy after the test.', 'm'], ['It was a difficult day, but I didn\'t give up.', 'b'], ['Because the internet was slow.', 'm'], ['I am very happy yesterday.', 'm'], ['In the end, I learned an important lesson.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Revisa: felt (no feeled), was para el pasado y because unido a otra idea.' },
            fin: '¡Muy bien! Evitas los errores más comunes al narrar.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const ORDEN = {
        practica: { mision: 'm1', insignia: 'orden', xp: 30, retro: 'm1',
            pasos: ['Last March, I started my internship at a software company.', 'On my first day, I was nervous because I didn\'t know anybody.', 'My boss gave me a small task: to fix a bug in a form.',
                'I tried for two hours, but I couldn\'t find the error.', 'Then, a colleague helped me and we found the problem together.', 'In the end, I felt proud and I learned to ask for help.'],
            pista: n => ['Empieza por el contexto: cuándo y dónde.', 'Después, cómo se sintió el primer día.', 'Luego, qué tarea recibió.', 'Ahora el problema: but…', 'Then: cómo lo resolvió.', 'El cierre: in the end.'][n],
            fin: '¡Historia en orden! Inicio, problema y cierre.', hecho: 'Misión completada: la historia está en orden.' }
    };
    const FILAS = {
        unir: { mision: 'm2', insignia: 'conector', xp: 30, retro: 'm2',
            filas: [ ['I opened the project ___ I started to write the code.', ['and', 'but', 'because'], 0],
                ['I practiced a lot, ___ I made some mistakes.', ['so', 'but', 'because'], 1],
                ['The server was down, ___ we couldn\'t test the app.', ['so', 'because', 'but'], 0],
                ['I was happy ___ my teacher liked my project.', ['so', 'but', 'because'], 2],
                ['I worked all night, so I was very ___ the next day.', ['tired', 'excited', 'proud'], 0],
                ['When my app finally worked, I felt ___.', ['worried', 'relieved', 'bored'], 1],
                ['Before my first interview, I was ___.', ['nervous', 'boring', 'surprising'], 0, null, 'Tú te sientes: usa el adjetivo de sentimiento.']],
            pista: 'and suma, but contrasta, so da el resultado y because la causa.', fin: '¡Siete de siete! Tus ideas están bien conectadas.', hecho: 'Misión completada: las 7 oraciones están bien.' },
        daniela: { mision: 'paso1', retro: 'daniela',
            filas: [ ['When did Daniela have her presentation?', ['Last semester', 'Last week', 'Yesterday'], 0],
                ['How did she feel before it?', ['Bored', 'Very nervous', 'Relieved'], 1],
                ['What was the problem?', ['She was sick', 'Her laptop didn\'t turn on', 'The teacher was late'], 1],
                ['What happened in the end?', ['The presentation went well', 'She didn\'t present', 'She lost her files'], 0],
                ['What did she learn?', ['English is easy', 'Practice and a backup plan are important', 'Laptops are expensive'], 1]],
            pista: 'Busca las partes de la historia: inicio, problema y cierre.', fin: '¡Historia comprendida! Ahora escribe la tuya.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu narración.' }
    };
    const LISTAS = {};

    const FALSOS = { feeled: 'felt', goed: 'went', writed: 'wrote', buyed: 'bought', sended: 'sent', maked: 'made', haved: 'had', finded: 'found', getted: 'got', thinked: 'thought', teached: 'taught',
        runned: 'ran', builded: 'built', speaked: 'spoke', knowed: 'knew', gived: 'gave', taked: 'took', comed: 'came', leaved: 'left', meeted: 'met', telled: 'told', sayed: 'said', losed: 'lost', forgetted: 'forgot', breaked: 'broke' };
    const ESCRITURA = {
        requisitos: [ ['oraciones', 8, v => contarOraciones(v)],
            ['conectores', 3, v => contarDistintos(v, /\b(and|but|so|because)\b/g)],
            ['sentimientos', 2, v => contarDistintos(v, /\b(nervous|excited|worried|proud|frustrated|tired|surprised|relieved|happy|sad|angry|scared|bored|confident|calm|stressed|disappointed|satisfied|glad)\b/g)],
            ['cierre', 1, v => /\b(in the end|finally|at the end|now i|i learned|since then)\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 8 oraciones', conectores: 'usa 3 conectores distintos (and, but, so, because)', sentimientos: 'di cómo te sentiste con 2 adjetivos distintos (nervous, proud…)', cierre: 'agrega un cierre (In the end, I learned…)' },
        errores: [ [v => { const w = (v.match(/[a-z]+/g) || []).find(x => FALSOS[x]); return w ? `«${w}» no existe: es un verbo irregular. Escribe «${FALSOS[w]}».` : null; }, m => m],
            [v => { for (const o of v.split(/[.!?]+/)) { if (/\b(yesterday|last (night|week|month|year|semester|weekend)|ago|that day)\b/.test(o) && /\b(i am|i'm|we are|it is) (very )?(nervous|excited|worried|proud|frustrated|tired|happy|sad|difficult|easy)\b/.test(o)) return 'Hablas del pasado: usa was o were (I was nervous), no am / is / are.'; } return null; }, m => m],
            [v => v.split(/[.!?]+/).map(o => o.trim()).find(o => /^because\b/.test(o) && !o.includes(',')) ? 'Because no forma una oración sola: únelo a la idea principal (I was happy because…).' : null, m => m],
            [/\b(didn't|did not) ((?!(?:need|succeed|proceed|exceed|feed|speed)\b)[a-z]+ed|went|had|made|wrote|found|got|felt|lost|sent|saw)\b/, m => `Después de didn't va el verbo base: no «didn't ${m[2]}».`],
            [/\bi was (very )?(boring|interesting|exciting|surprising|frustrating|tiring)\b/, m => `Para lo que sentiste usa -ed: «I was ${m[2].replace(/ing$/, 'ed').replace('tiried', 'tired').replace('surprisied', 'surprised')}».`]],
        antes: 'Primero completa el paso 1: la historia de Daniela (lámina anterior).',
        insignia: 'narrador', fin: '¡Narración lista! Cópiala y entrégala por la plataforma del curso: es tu evidencia escrita de la unidad.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which part of a story tells WHEN, WHERE and WHO?', opciones: ['The beginning', 'The middle', 'The end', 'The title'], correcta: 0, bien: 'Correcto: el inicio presenta la situación.', mal: 'Cuándo, dónde y quién van al inicio.', objetivo: 'o1' },
        { pregunta: 'Which sentence is a good ending for a story?', opciones: ['In the end, I finished the project and I felt proud.', 'Last year, I started university.', 'One day, my computer broke.', 'I was a new student.'], correcta: 0, bien: 'Correcto: in the end + resultado.', mal: 'El cierre dice cómo terminó.', objetivo: 'o1' },
        { pregunta: 'Complete: «I didn\'t understand the exercise, ___ I asked my teacher.»', opciones: ['so', 'because', 'but', 'and then because'], correcta: 0, bien: 'Correcto: so = resultado.', mal: 'Preguntar fue la consecuencia: so.', objetivo: 'o2' },
        { pregunta: 'Complete: «I went to bed early ___ I was very tired.»', opciones: ['because', 'so', 'but', 'or'], correcta: 0, bien: 'Correcto: because = causa.', mal: 'Estar cansado es la causa de acostarse temprano: because.', objetivo: 'o2' },
        { pregunta: 'Which sentence describes a feeling in the past correctly?', opciones: ['I was nervous before the interview.', 'I am nervous before the interview yesterday.', 'I feeled nervous before the interview.', 'I was nervousing before the interview.'], correcta: 0, bien: 'Correcto: was + sentimiento.', mal: 'Pasado: I was nervous.', objetivo: 'o3' },
        { pregunta: 'Your app finally worked after many hours. How did you feel?', opciones: ['relieved', 'bored', 'worried', 'boring'], correcta: 0, bien: 'Correcto: relieved = aliviado.', mal: 'Después de un problema resuelto te sientes relieved.', objetivo: 'o3' },
        { pregunta: 'Which is the past of «feel»?', opciones: ['felt', 'feeled', 'fell', 'feels'], correcta: 0, bien: 'Correcto: feel → felt.', mal: 'Feel es irregular: felt.', objetivo: 'o3' },
        { pregunta: 'Which text is the best short narrative?', opciones: ['Last year, I had my first job interview. I was nervous, but I practiced a lot. In the end, I got the job.', 'I have an interview. I am nervous. I get the job.', 'Interview, nervous, job, happy.', 'Because I was nervous. And the interview.'], correcta: 0, bien: 'Correcto: pasado, conectores y un cierre.', mal: 'Busca el texto con pasado, conectores y final.', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya cuentas tus experiencias en inglés.' }
        }
    });
})();
