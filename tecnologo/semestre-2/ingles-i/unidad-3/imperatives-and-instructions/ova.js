/* =========================================================
   OVA Imperatives and Instructions · Familia Idiomas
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
        clave: 'ova-imperatives-and-instructions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['imperativo', 'verbos', 'secuencia', 'errores', 'botones'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-imperatives-and-instructions-paso1';
    const CLAVE_TEXTO = 'ova-imperatives-and-instructions-texto';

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
       CONTENIDO: las 3 estaciones del OVA anterior + errores y botones
       ===================================================== */
    const ESTACIONES = {
        imperativo: {
            tarjetas: [ ['check', 'Open the terminal.', 'Afirmativo', 'Verbo base + complemento: «Abre la terminal».'],
                ['check', 'Save your changes.', 'Afirmativo', 'Verbo base + complemento: «Guarda tus cambios».'],
                ['ban', 'Don\'t close the window.', 'Negativo', 'Don\'t + verbo base: «No cierres la ventana».'],
                ['ban', 'Do not delete the folder.', 'Negativo', 'Do not + verbo base: «No elimines la carpeta».'],
                ['hand', 'Please restart your computer.', 'Cortés', 'Please + verbo base: «Por favor, reinicia tu computador».']],
            juego: { filas: [ ['Install the update.', 'a'], ['Don\'t turn off the device.', 'n'], ['Accept the terms.', 'a'], ['Do not share your password.', 'n'], ['Try again.', 'a'], ['Don\'t refresh the page.', 'n']],
                cats: [ ['a', 'Affirmative'], ['n', 'Negative']], mal: 'Las negativas empiezan con Don\'t o Do not.' },
            pregunta: ['which sentence is a correct imperative instruction?', ['You opens the terminal.', 'Open the terminal.', 'To opening the terminal.', 'He open the terminal.'], 1, 'Correct! Verbo base, sin sujeto.', 'Recuerda: sin sujeto, sin -s, sin -ing y sin to.'],
            fin: '¡Muy bien! Reconoces el imperativo afirmativo y negativo.'
        },
        verbos: {
            tarjetas: [ ['mouse-pointer-click', 'click', '', 'hacer clic<br>«Click the Run button.»', 'Click the Run button.'],
                ['keyboard', 'type', '', 'escribir con el teclado<br>«Type your password.»', 'Type your password.'],
                ['list-checks', 'select', '', 'seleccionar una opción<br>«Select your language.»', 'Select your language.'],
                ['hand', 'drag', '', 'arrastrar con el mouse<br>«Drag the file to the folder.»', 'Drag the file to the folder.'],
                ['hard-drive', 'save', '', 'guardar<br>«Save your changes before closing.»', 'Save your changes before closing.'],
                ['package', 'install', '', 'instalar<br>«Install the latest version.»', 'Install the latest version.'],
                ['cloud', 'download', '', 'descargar<br>«Download the file from the website.»', 'Download the file from the website.'],
                ['rotate-ccw', 'restart', '', 'reiniciar<br>«Restart your computer.»', 'Restart your computer.']],
            minimo: 6,
            pregunta: ['which verb means «mover un elemento con el mouse sin soltarlo»?', ['save', 'drag', 'type', 'restart'], 1, 'Correct! Drag = arrastrar.', 'Piensa en la acción del mouse: drag.'],
            fin: '¡Excelente! Ya conoces los verbos de la interfaz.'
        },
        secuencia: {
            tarjetas: [ ['', 'First', 'primero', 'First, download the installer from the official website.'],
                ['', 'Then', 'luego', 'Then, open the file and accept the license agreement.'],
                ['', 'Next', 'después', 'Next, choose the installation folder.'],
                ['', 'After that', 'después de eso', 'After that, click Install and wait a few seconds.'],
                ['', 'Finally', 'por último', 'Finally, open Visual Studio Code and start coding!']],
            pista: 'Toca para ver el paso',
            pregunta: ['which word introduces the LAST step of a tutorial?', ['First', 'Next', 'Finally', 'Then'], 2, 'Correct! Finally = por último.', 'El último paso empieza con finally.'],
            fin: '¡Muy bien! Sigues un tutorial paso a paso.'
        },
        errores: {
            tarjetas: [ ['ban', 'You open the file.', '', 'Open the file. (sin sujeto)'], ['ban', 'Opens the file.', '', 'Open the file. (sin -s)'],
                ['ban', 'To click the button.', '', 'Click the button. (sin to)'], ['ban', 'No close the window.', '', 'Don\'t close the window.'],
                ['ban', 'Don\'t to delete it.', '', 'Don\'t delete it. (sin to)']].map(([ico, m, , b]) => [ico, m, '', `<b>${b}</b>`, b.replace(/ \(.*\)/, '')]),
            juego: { filas: [ ['Select your language.', 'b'], ['You type your password.', 'm'], ['Don\'t unplug the device.', 'b'], ['Installing the app.', 'm'], ['Not close the program.', 'm'], ['Please wait.', 'b']],
                cats: [ ['b', 'Correct'], ['m', 'Wrong']], mal: 'Revisa: sin sujeto, sin -ing y con Don\'t para prohibir.' },
            fin: '¡Excelente! Ya evitas los errores más comunes.'
        },
        botones: {
            tarjetas: [ ['arrow-right', 'Next', '', 'Pasa a la siguiente pantalla.'], ['arrow-left-right', 'Back', '', 'Vuelve a la pantalla anterior.'],
                ['ban', 'Cancel', '', 'Detiene el proceso sin guardar.'], ['circle-check', 'Accept / I agree', '', 'Aceptas los términos de la licencia.'],
                ['flag', 'Finish', '', 'Terminas la instalación.'], ['refresh-cw', 'Try again', '', 'Vuelve a intentarlo.'],
                ['rotate-ccw', 'Restart now', '', 'Reinicia el equipo ahora.'], ['shuffle', 'Skip', '', 'Omite este paso.']],
            minimo: 6,
            pregunta: ['the installer says «Click Finish to exit». What do you do?', ['Click Back', 'Click Finish', 'Restart the computer'], 1, 'Correct! Finish termina la instalación.', 'Lee el botón que nombra el mensaje.'],
            fin: '¡Muy bien! Ya entiendes los botones de un instalador.'
        }
    };

    /* =====================================================
       MISIONES (misiones 1 y 2 del OVA anterior + el instalador)
       ===================================================== */
    const ORDEN = {
        instalar: { mision: 'm1', insignia: 'orden', xp: 30, retro: 'm1',
            pasos: ['First, go to the official website of the code editor.', 'Then, download the installer for your operating system.', 'Next, open the downloaded file.',
                'After that, accept the terms and conditions.', 'Then, click the Install button and wait.', 'Finally, restart your computer and open the app.'],
            pista: n => ['Empieza por First.', 'Antes de abrir el instalador, hay que descargarlo.', 'Ya lo descargaste: ahora ábrelo.', 'Antes de instalar, acepta los términos.', 'Ahora sí: el botón Install.', 'Termina con Finally.'][n],
            fin: '¡Instalación perfecta! Seis pasos en orden.', hecho: 'Misión completada: los pasos están en orden.' }
    };
    const FILAS = {
        imperativos: { mision: 'm2', insignia: 'imperativo', xp: 30, retro: 'm2',
            filas: [ ['___ the green button to start the download.', ['Click', 'Type', 'Don\'t click'], 0],
                ['___ your password in the box and press Enter.', ['Drag', 'Type', 'Don\'t type'], 1],
                ['___ the file before closing the program.', ['Delete', 'Don\'t save', 'Save'], 2],
                ['___ the System32 folder. Windows needs it to work.', ['Delete', 'Don\'t delete', 'Select'], 1, null, 'Windows la necesita: ¿la borras o no?'],
                ['___ the window while the update is running.', ['Don\'t close', 'Close', 'Open'], 0, null, 'La actualización está en curso: ¿qué no debes hacer?'],
                ['___ the icon to the desktop to create a shortcut.', ['Save', 'Don\'t drag', 'Drag'], 2],
                ['___ your computer to finish the installation.', ['Don\'t restart', 'Type', 'Restart'], 2]],
            pista: 'Lee toda la instrucción: ¿es algo que debes hacer o algo que no debes hacer?', fin: '¡Siete de siete! Eliges el imperativo correcto, afirmativo y negativo.', hecho: 'Misión completada: las 7 instrucciones están bien.' },
        instalador: { mision: 'paso1', retro: 'instalador',
            filas: [ ['«Click Save before you exit.»', ['Salir sin guardar', 'Hacer clic en Save antes de salir', 'Reiniciar el computador'], 1],
                ['«Do not turn off your computer.»', ['Apagar el computador', 'No apagar el computador', 'Reiniciar ahora'], 1],
                ['«Select a folder and click Next.»', ['Elegir una carpeta y hacer clic en Next', 'Borrar la carpeta', 'Hacer clic en Cancel'], 0],
                ['«Read the license and click I agree.»', ['Cerrar el instalador', 'Descargar otra versión', 'Leer la licencia y aceptarla'], 2],
                ['«Type your University of Córdoba email and click Continue.»', ['Escribir tu correo de la Universidad de Córdoba y continuar', 'Arrastrar el correo', 'Cancelar la instalación'], 0],
                ['«Installation complete. Restart now?»', ['La instalación falló', 'La instalación terminó: ¿reiniciar ahora?', 'Instala otra vez'], 1]],
            pista: 'Busca el verbo de cada instrucción.', fin: '¡Sigues el instalador sin problemas! Ahora escribe tu mini tutorial.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu mini tutorial.' }
    };
    const LISTAS = {};

    const VERBOS_ACC = ['open', 'click', 'select', 'type', 'enter', 'save', 'download', 'upload', 'install', 'connect', 'check', 'search', 'delete', 'update', 'restart', 'close', 'choose', 'write', 'find', 'go', 'press', 'turn', 'accept', 'create', 'drag', 'copy', 'paste', 'run', 'wait', 'read', 'follow', 'add', 'log', 'sign', 'visit', 'unplug', 'share', 'use', 'start', 'verify', 'refresh', 'remember'];
    const ES_VERBO = new RegExp(`^(${VERBOS_ACC.join('|')})$`);
    const oraciones = v => v.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 2);
    const sinInicio = s => s.replace(/^(?:(?:and|but|so|also|now|first of all|first|second|third|next|then|after that|finally|lastly|last|please)(?:\s*,\s*|\s+))+/, '');
    /* ¿Hay otro verbo de acción más adelante? («To open the app click the icon») */
    const otroVerbo = s => s.split(/[\s,]+/).slice(2).some(w => ES_VERBO.test(w));
    /* «Updates are…», «The Downloads folder…»: ahí la palabra es un sustantivo */
    const ES_NOMBRE = /^(is|are|was|were|will|can|may|must|need|take|have|folder|menu|button|page)$/;
    function errorInstruccion(v) {
        for (const o of oraciones(v)) {
            const s = sinInicio(o), [w1, w2, w3] = s.split(/[\s,]+/);
            if (w1 === 'you' && w2 && ES_VERBO.test(w2.replace(/s$/, ''))) return `Las instrucciones no llevan sujeto: «${w2.replace(/s$/, '')}…», no «you ${w2}…».`;
            if (w1 === 'to' && w2 && ES_VERBO.test(w2) && !s.includes(',') && !otroVerbo(s)) return `Empieza con el verbo, sin «to»: «${w2}…».`;
            if (/^(no|not)$/.test(w1) && w2 && ES_VERBO.test(w2)) return `Para prohibir usa Don't: «Don't ${w2}…», no «${w1} ${w2}…».`;
            if ((w1 === "don't" && w2 === 'to') || (w1 === 'do' && w2 === 'not' && w3 === 'to')) return 'Después de Don\'t va el verbo sin «to»: «Don\'t close…».';
            if (w1 && !ES_VERBO.test(w1) && !ES_NOMBRE.test(w2)) {
                const base = w1.replace(/(sh|ch|x)es$/, '$1').replace(/s$/, '');
                if (base !== w1 && ES_VERBO.test(base)) return `Usa el verbo en forma base: «${base}…», no «${w1}…».`;
                const ing = w1.replace(/ing$/, '');
                const cand = [ing, ing.replace(/(.)\1$/, '$1'), ing + 'e'].find(x => ES_VERBO.test(x));
                if (/ing$/.test(w1) && cand && !s.includes(',') && !/\b(is|are|takes?|helps?|can)\b/.test(s)) return `Usa el verbo en forma base: «${cand}…», no «${w1}…».`;
            }
        }
        return null;
    }
    const ESCRITURA = {
        requisitos: [ ['pasos', 5, v => oraciones(v).length], ['secuencia', 4, v => contarDistintos(v, /\b(first|second|third|next|then|after that|finally|last)\b/g)],
            ['verbos', 4, v => new Set((v.match(/[a-z']+/g) || []).filter(w => ES_VERBO.test(w))).size], ['negativa', 1, v => /\b(don't|do not|dont) [a-z]+/.test(v) ? 1 : 0]],
        pistas: { pasos: 'escribe al menos 5 pasos', secuencia: 'usa 4 palabras de secuencia (first, then, next, after that, finally)', verbos: 'usa 4 verbos de acción distintos (open, click, type…)', negativa: 'agrega una advertencia: Don\'t close…' },
        errores: [ [v => errorInstruccion(v), m => m] ],
        antes: 'Primero completa el paso 1: el instalador (lámina anterior).',
        insignia: 'tutorial', fin: '¡Mini tutorial listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la estructura del imperativo afirmativo en inglés?', opciones: ['Verbo en forma base + complemento, sin sujeto', 'Sujeto + verbo con -s', 'To + verbo + complemento', 'Verbo con -ing + complemento'], correcta: 0, bien: 'Correcto: verbo base, sin sujeto.', mal: 'El imperativo es el verbo base sin sujeto.', objetivo: 'o1' },
        { pregunta: 'Completa la advertencia del sistema: «Don\'t ___ the System folder.»', opciones: ['delete', 'deletes', 'deleting', 'deleted'], correcta: 0, bien: 'Correcto: Don\'t + verbo base.', mal: 'Después de Don\'t va el verbo base.', objetivo: 'o1' },
        { pregunta: 'Which instruction is NEGATIVE?', opciones: ['Do not share your password.', 'Save your changes.', 'Click the green button.', 'Please restart the app.'], correcta: 0, bien: 'Correcto: Do not + verbo.', mal: 'La negativa empieza con Do not o Don\'t.', objetivo: 'o1' },
        { pregunta: 'En una interfaz, la instrucción «Type your username» significa:', opciones: ['Escribe tu nombre de usuario', 'Borra tu nombre de usuario', 'Selecciona tu nombre de usuario', 'Descarga tu nombre de usuario'], correcta: 0, bien: 'Correcto: type = escribir.', mal: 'Type = escribir con el teclado.', objetivo: 'o2' },
        { pregunta: 'Which sequence word introduces the FIRST step of a tutorial?', opciones: ['First', 'Finally', 'Then', 'Next'], correcta: 0, bien: 'Correcto: first.', mal: 'El primer paso empieza con first.', objetivo: 'o3' },
        { pregunta: '«___, download the installer. Then, open the file. Finally, click Install.» ¿Qué palabra falta al inicio?', opciones: ['First', 'After that', 'Next', 'Don\'t'], correcta: 0, bien: 'Correcto: first.', mal: 'El tutorial empieza con first.', objetivo: 'o3' },
        { pregunta: 'El instalador muestra: «Click Save before you exit.» ¿Qué debes hacer?', opciones: ['Hacer clic en Save antes de salir', 'Salir del programa sin guardar', 'Cerrar la ventana inmediatamente', 'Reiniciar el computador'], correcta: 0, bien: 'Correcto: guardar antes de salir.', mal: 'Before you exit = antes de salir.', objetivo: 'o2' },
        { pregunta: 'Which sentence is a CORRECT imperative instruction for a tutorial?', opciones: ['Install the latest version.', 'You installing the latest version.', 'Installs the latest version.', 'To install the latest version you.'], correcta: 0, bien: 'Correcto: verbo base.', mal: 'Verbo base, sin sujeto: Install…', objetivo: 'o4' }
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
            mensajes: { alto: 'Great job! Ya entiendes y escribes instrucciones en inglés.' }
        }
    });
})();
