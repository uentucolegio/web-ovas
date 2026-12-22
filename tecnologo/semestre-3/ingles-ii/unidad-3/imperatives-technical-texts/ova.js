/* =========================================================
   OVA Imperatives and Instructions in Technical Texts · Familia Idiomas
   (Inglés II tecnólogo, unidad 3). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-imperatives-technical-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['verbos', 'negativos', 'avisos', 'condicionales', 'secuencia'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-imperatives-technical-paso1';
    const CLAVE_TEXTO = 'ova-ii-imperatives-technical-texto';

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
        verbos: {
            tarjetas: [ ['package', 'download', '', '<b>descargar</b><br>«Download the installer.»', 'Download the installer.'],
                ['play', 'run', '', '<b>ejecutar</b><br>«Run the file as administrator.»', 'Run the file as administrator.'],
                ['keyboard', 'type / enter', '', '<b>escribir / ingresar</b><br>«Type your password and press Enter.»', 'Type your password and press Enter.'],
                ['mouse-pointer-click', 'select / choose', '', '<b>seleccionar / elegir</b><br>«Select your language.»', 'Select your language.'],
                ['check', 'accept', '', '<b>aceptar</b><br>«Accept the terms and conditions.»', 'Accept the terms and conditions.'],
                ['clock', 'wait', '', '<b>esperar</b><br>«Wait until the process finishes.»', 'Wait until the process finishes.'],
                ['rotate-ccw', 'restart', '', '<b>reiniciar</b><br>«Restart your computer.»', 'Restart your computer.'],
                ['search', 'check', '', '<b>verificar</b><br>«Check the version with git --version.»', 'Check the version with git version.']],
            minimo: 6, pista: 'Toca para ver el significado',
            pregunta: ['«___ until the download finishes.»', ['Restart', 'Wait', 'Type'], 1, 'Correct! Wait = esperar.', 'Hay que esperar: Wait.'],
            fin: '¡Muy bien! Conoces los verbos de las instrucciones.'
        },
        negativos: {
            tarjetas: [ ['ban', 'Do not close the window.', '', 'Do not + verbo base (más formal).', 'Do not close the window.'],
                ['hand', 'Don\'t turn off your computer.', '', 'Don\'t + verbo base.', 'Don\'t turn off your computer.'],
                ['lock', 'Never share your password.', '', 'Never + verbo base: prohibición fuerte.', 'Never share your password.'],
                ['triangle-alert', 'Do not delete this folder.', '', 'Muy común en las advertencias.', 'Do not delete this folder.']],
            juego: { filas: [ ['Restart after the update.', 'h'], ['Turn off the PC during the update.', 'n'], ['Share your API key in a public forum.', 'n'], ['Make a backup before you upgrade.', 'h'], ['Download the installer from the official website.', 'h'], ['Close the window while it is installing.', 'n']],
                cats: [ ['h', 'Do it'], ['n', 'Don\'t do it']], mal: 'Piensa en una instalación segura: ¿esto ayuda o causa problemas?' },
            fin: '¡Excelente! Reconoces lo que se debe y lo que no se debe hacer.'
        },
        avisos: {
            tarjetas: [ ['', 'Requirements', '', 'Lo que necesitas <b>antes</b> de empezar: sistema, memoria, espacio.', 'Requirements'],
                ['', 'Note:', '', 'Información extra útil, pero no peligrosa.', 'Note'],
                ['', 'Tip:', '', 'Un consejo para trabajar mejor o más rápido.', 'Tip'],
                ['', 'Warning:', '', 'Peligro: si no lo respetas, puedes perder datos o dañar algo.', 'Warning'],
                ['', 'Make sure…', '', '<b>Asegúrate de que…</b><br>«Make sure you have 2 GB of free space.»', 'Make sure you have two gigabytes of free space.'],
                ['', 'Troubleshooting', '', 'Solución de problemas: qué hacer si algo falla.', 'Troubleshooting']],
            minimo: 5, pista: 'Toca para ver qué indica',
            pregunta: ['«___: do not remove the USB during the update.»', ['Tip', 'Warning', 'Requirements'], 1, 'Correct! Hay un peligro: Warning.', 'Si hay peligro, es un Warning.'],
            fin: '¡Muy bien! Reconoces los avisos de la documentación.'
        },
        condicionales: {
            tarjetas: [ ['', 'If the installation fails, restart your computer.', '', 'If + presente (fails), + imperativo (restart).', 'If the installation fails, restart your computer.'],
                ['', 'If you see a red message, contact support.', '', 'La coma separa la condición de la instrucción.', 'If you see a red message, contact support.'],
                ['', 'Click Retry if the connection is slow.', '', 'La condición también puede ir al final, sin coma.', 'Click Retry if the connection is slow.'],
                ['', 'If you don\'t have Python, install it first.', '', 'If + negativa en presente.', 'If you don\'t have Python, install it first.']],
            pista: 'Toca para ver la estructura',
            juego: { filas: [ ['If you will see an error, restart.', 'm'], ['If the app freezes, close it and open it again.', 'b'], ['If the screen is black, to press any key.', 'm'], ['Contact support if you need help.', 'b'], ['If it doesn\'t work, you restarted it.', 'm'], ['If you forget your password, click «Reset».', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'If + presente (sin will) y luego el imperativo (sin to ni sujeto).' },
            fin: '¡Excelente! Sigues instrucciones con condiciones.'
        },
        secuencia: {
            tarjetas: [ ['', 'First,', '', '<b>Primero</b><br>«First, download the file.»', 'First, download the file.'],
                ['', 'Then / Next,', '', '<b>Luego / Después</b><br>«Then, open it.»', 'Then, open it.'],
                ['', 'After that,', '', '<b>Después de eso</b><br>«After that, accept the terms.»', 'After that, accept the terms.'],
                ['', 'Once / When…', '', '<b>Una vez que / Cuando…</b><br>«Once it finishes, click Close.»', 'Once it finishes, click Close.'],
                ['', 'Finally,', '', '<b>Por último</b><br>«Finally, restart the computer.»', 'Finally, restart the computer.']],
            minimo: 4, pista: 'Toca para ver el ejemplo',
            pregunta: ['which word introduces the LAST step?', ['First', 'Then', 'Finally'], 2, 'Correct! Finally = por último.', 'El último paso empieza con Finally.'],
            fin: '¡Muy bien! Sigues una secuencia de pasos.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const ORDEN = {
        instalar: { mision: 'm1', insignia: 'instalar', xp: 30, retro: 'm1',
            pasos: ['Go to git-scm.com and download Git for Windows.', 'Double-click the installer to run it.', 'Read the license and click Next.',
                'Keep the default options and click Install.', 'Wait until the installation finishes and click Finish.', 'Open a terminal and type git --version to check it.'],
            pista: n => ['Primero hay que descargar el instalador.', 'Después, ejecutarlo.', 'Luego, la licencia.', 'Ahora, las opciones y el botón Install.', 'Esperar y terminar.', 'Al final, verificar en la terminal.'][n],
            fin: '¡Git instalado! Descargar, ejecutar, aceptar, instalar, esperar y verificar.', hecho: 'Misión completada: los pasos están en orden.' }
    };
    const FILAS = {
        guia: { mision: 'm2', insignia: 'guia', xp: 30, retro: 'm2',
            filas: [ ['How much free space do you need?', ['4 GB', '500 MB', '5 minutes'], 1],
                ['What is step 3?', ['Restart the PC.', 'Accept the license.', 'Choose a folder.'], 1],
                ['Can you close the window while it installs?', ['Yes, after a minute.', 'Yes, always.', 'No, you can\'t.'], 2],
                ['Which folder is a bad choice?', ['Tools/CodeNote', 'My Programs/CodeNote', 'Apps/CodeNote'], 1],
                ['What do you do at the end?', ['Restart the PC.', 'Download it again.', 'Delete the installer.'], 0],
                ['Error «Missing .NET». What do you do?', ['Restart and wait.', 'Install .NET 8.', 'Choose a new folder.'], 1],
                ['How long does the installation take?', ['about 5 minutes', 'about 50 minutes', 'one hour'], 0]],
            pista: 'Busca la respuesta en la sección correcta de la guía: Requirements, Steps, Note, Warning o Troubleshooting.', fin: '¡Siete de siete! Sigues una guía de instalación sin errores.', hecho: 'Misión completada: seguiste la guía.' }
    };
    const LISTAS = {
        clasificar: { mision: 'paso1', retro: 'clasificar', banco: ['Requirement', 'Step', 'Note / Tip', 'Warning'],
            filas: [ ['You need Python 3.10 or later.', 'Requirement'], ['Open the terminal and type npm install.', 'Step'], ['Note: the first build can take a few minutes.', 'Note / Tip'],
                ['Never share your API key with other people.', 'Warning'], ['Your computer must have 8 GB of RAM.', 'Requirement'], ['Click Save and close the editor.', 'Step'],
                ['Tip: you can also press Ctrl + S to save.', 'Note / Tip'], ['Do not delete the config folder: the app will stop working.', 'Warning']],
            pista: 'Requirement = lo que necesitas antes; Step = una acción; Note / Tip = información útil; Warning = un peligro.', fin: '¡Ocho de ocho! Ahora escribe tus instrucciones.', hecho: 'Paso 1 completo. Sigue con el paso 2: tus instrucciones.' }
    };

    const VERBOS = /\b(download|install|uninstall|open|run|click|double-click|select|choose|type|enter|press|save|restart|check|wait|go|create|copy|paste|close|accept|read|follow|write|connect|update|log in|sign in|add|use|make sure|turn on|turn off|delete|remove|find|drag|scroll|keep|start|launch|configure|share|contact|try|unzip|extract|register|sign up|visit|tap|choose|plug in|unplug|disconnect|set|change|switch|search|upload|move|rename|import|export|continue|confirm|activate|enable|disable|verify|finish|insert|allow|avoid|read|look for)\b/g;
    const ESCRITURA = {
        requisitos: [ ['pasos', 6, (v, t) => contarOraciones(t, 2)],
            ['verbos', 5, v => contarDistintos(v, VERBOS)],
            ['negativo', 1, v => /\b(do not|don't|never) [a-z]+/.test(v) ? 1 : 0],
            ['aviso', 1, v => /\b(notes?|tips?|warnings?|important|caution|danger|attention)\s*[:!-]|\bmake sure\b|\b(note|remember) that\b|\bbe careful\b/.test(v) ? 1 : 0],
            ['condicion', 1, v => /\bif [a-z]+/.test(v) ? 1 : 0]],
        pistas: { pasos: 'escribe al menos 6 pasos o líneas', verbos: 'usa 5 verbos de instrucción distintos (download, open, click, type, save…)', negativo: 'agrega una instrucción negativa (Do not… / Never…)', aviso: 'agrega una nota o una advertencia (Note: / Warning: / Make sure…)', condicion: 'agrega una condición (If…, restart…)' },
        errores: [ [/(?<!\b(check|see|know|ask|verify|sure|decide|confirm|test|tell you|tells you|shows) )\bif (you|it|the [a-z]+) will\b/, 'Después de if va el presente, sin will: «If you see…», «If it fails…».'],
            [/(^|[.:!\n]\s*|\d[.)]\s*)to (download|install|open|run|click|select|choose|type|enter|press|save|restart|check|wait|close|accept)\b(?!(?:[^.!?]|[.](?=\S))*(?:,|\byou\b|(?<!\b(?:and|or|to|then|the|a|an|next) )\b(?:follow|click|double-click|press|type|go|open|use|run|select|enter|download|choose|visit|write|make sure)\b))/, m => `El imperativo no lleva to: «${m[2][0].toUpperCase() + m[2].slice(1)}…».`],
            [/(^|[.:!\n]\s*|\d[.)]\s*)(no|not) (download|install|open|run|click|close|turn|delete|share|remove|use|touch|disconnect)\b(?! (is |are )?(needed|required|necessary))/, m => `La negativa del imperativo es «Do not» o «Don't»: «Don't ${m[3]}…».`],
            [/\b(don't|do not|never) (?!bring\b|ping\b|ring\b|string\b)([a-z]+ing)\b/, m => `Después de ${m[1]} va el verbo base: no «${m[1]} ${m[2]}».`],
            [/\bclick in\b(?! [^.!?]*\b(box|field|area|bar|cell|window|space|document|terminal|editor|order)\b)/, 'Se dice «click on…» o «click + nombre del botón» (Click Next).'],
            [/\bmust to\b/, 'Después de must no va «to»: «you must install…».']],
        antes: 'Primero completa el paso 1: clasificar las oraciones (lámina anterior).',
        insignia: 'instructor', fin: '¡Instrucciones listas! Cópialas y entrégalas por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Choose the correct instruction.', opciones: ['Click Next to continue.', 'To click Next to continue.', 'You clicking Next.', 'Clicks Next to continue.'], correcta: 0, bien: 'Correcto: verbo base sin sujeto.', mal: 'El imperativo es el verbo base, sin sujeto ni to.', objetivo: 'o1' },
        { pregunta: 'Choose the correct negative instruction.', opciones: ['Do not turn off the computer.', 'No turn off the computer.', 'Not turning off the computer.', 'Don\'t to turn off the computer.'], correcta: 0, bien: 'Correcto: Do not + verbo base.', mal: 'La negativa es Do not / Don\'t + verbo base.', objetivo: 'o1' },
        { pregunta: 'In a guide, «Warning» means…', opciones: ['there is a danger: be careful', 'this is an optional tip', 'this is the first step', 'this is the price'], correcta: 0, bien: 'Correcto: advertencia de peligro.', mal: 'Warning anuncia un peligro.', objetivo: 'o2' },
        { pregunta: 'Where do you find «Windows 10 or later, 4 GB of RAM»?', opciones: ['in the Requirements section', 'in the Troubleshooting section', 'in a Warning', 'in the last step'], correcta: 0, bien: 'Correcto: son requisitos.', mal: 'Lo que necesitas antes de instalar son Requirements.', objetivo: 'o2' },
        { pregunta: 'Choose the correct conditional instruction.', opciones: ['If the app freezes, restart it.', 'If the app will freeze, restart it.', 'If the app freezes, to restart it.', 'If the app froze, you restart.'], correcta: 0, bien: 'Correcto: If + presente, + imperativo.', mal: 'If + presente y luego el imperativo.', objetivo: 'o3' },
        { pregunta: '«Once the download finishes, open the file.» When do you open the file?', opciones: ['after the download finishes', 'before the download', 'during the download', 'never'], correcta: 0, bien: 'Correcto: once = una vez que.', mal: 'Once = una vez que termina.', objetivo: 'o3' },
        { pregunta: 'Which line is a good first step?', opciones: ['1. Download the installer from the official website.', '1. Finally, restart the computer.', '1. If it fails, contact support.', '1. Tip: use a dark theme.'], correcta: 0, bien: 'Correcto: se empieza por descargar.', mal: 'El primer paso suele ser descargar.', objetivo: 'o4' },
        { pregunta: 'Which instructions are the clearest?', opciones: ['1. Open the app. 2. Click Settings. 3. Select Dark mode. Note: you can change it again later.', '1. You opening the app. 2. To click settings.', 'Open app settings dark maybe.', 'The app has settings and modes.'], correcta: 0, bien: 'Correcto: pasos numerados con imperativos y una nota.', mal: 'Busca pasos numerados con imperativos.', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya sigues y escribes instrucciones técnicas en inglés.' }
        }
    });
})();
