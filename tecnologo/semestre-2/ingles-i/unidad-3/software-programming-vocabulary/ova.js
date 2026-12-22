/* =========================================================
   OVA Common Software and Programming Vocabulary · Familia Idiomas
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
        clave: 'ova-software-programming-vocabulary-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['hardware', 'software', 'atajos', 'programacion', 'web'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-software-programming-vocabulary-paso1';
    const CLAVE_TEXTO = 'ova-software-programming-vocabulary-texto';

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
       CONTENIDO: las 4 estaciones del OVA anterior + los atajos
       ===================================================== */
    const ESTACIONES = {
        hardware: {
            tarjetas: [ ['cpu', 'hardware', '/járd-uer/', 'Las partes físicas del computador.', 'My laptop has new hardware.'],
                ['monitor', 'computer', '/kom-piú-ter/', 'Computador, la máquina donde programas.', 'Turn on the computer, please.'],
                ['keyboard', 'keyboard', '/kí-bord/', 'Teclado: tu herramienta principal para escribir código.', 'Programmers use the keyboard a lot.'],
                ['mouse-pointer-2', 'mouse', '/máus/', 'Ratón, para mover el cursor y hacer clic.', 'Click the button with the mouse.'],
                ['monitor', 'screen / monitor', '/skrín/ /mó-ni-tor/', 'Pantalla, donde ves tu programa funcionando.', 'The error message is on the screen.'],
                ['laptop', 'laptop', '/láp-top/', 'Computador portátil.', 'I write code on my laptop at the university.'],
                ['memory-stick', 'USB drive', '/iu-es-bí dráiv/', 'Memoria USB para guardar y llevar archivos.', 'Copy the project to the USB drive.'],
                ['smartphone', 'device', '/di-váis/', 'Dispositivo: cualquier aparato (celular, tablet, computador).', 'This app works on any device.']
            ].map(([ico, p, pr, es, ej]) => [ico, p, pr, `${es}<br>«${ej}»`, ej]),
            minimo: 6,
            pregunta: ['«Programmers type the code with the ____.»', ['screen', 'keyboard', 'mouse'], 1, 'Correct! Type = escribir con el teclado.', 'Para escribir (type) usamos el teclado.'],
            fin: '¡Muy bien! Ya nombras el hardware de tu equipo.'
        },
        software: {
            tarjetas: [ ['package', 'software', '/sóft-uer/', 'Los programas del computador.', 'We develop software at the university.'],
                ['smartphone', 'app / application', '/ap/ /a-pli-kéi-shon/', 'Aplicación: un programa con un propósito específico.', 'Download the app from the store.'],
                ['file-text', 'file', '/fáil/', 'Archivo: un documento, imagen o programa guardado.', 'Save the file before you close the program.'],
                ['folder', 'folder', '/fóul-der/', 'Carpeta: contenedor que organiza archivos.', 'Put the images in the img folder.'],
                ['panels-top-left', 'interface', '/ín-ter-feis/', 'Interfaz: lo que ves y usas para comunicarte con un programa.', 'This app has a simple interface.'],
                ['cloud', 'download / install', '/dáun-loud/ /ins-tól/', 'Descargar / instalar un programa.', 'First download the program, then install it.'],
                ['hard-drive', 'save', '/séiv/', 'Guardar tu trabajo. ¡El verbo más importante!', 'Always save your work.'],
                ['ban', 'delete', '/di-lít/', 'Borrar o eliminar un archivo.', 'Don\'t delete that folder!']
            ].map(([ico, p, pr, es, ej]) => [ico, p, pr, `${es}<br>«${ej}»`, ej]),
            minimo: 6,
            juego: { filas: [ ['keyboard', 'h'], ['app', 's'], ['USB drive', 'h'], ['folder', 's'], ['screen', 'h'], ['interface', 's']], cats: [ ['h', 'Hardware'], ['s', 'Software']], mal: '¿Lo puedes tocar? Entonces es hardware.' },
            pregunta: ['your teacher says «Put all your files in one folder». What do you do?', ['Delete all the files', 'Save all the files in one folder', 'Download an app'], 1, 'Correct! Folder = carpeta.', 'Folder = carpeta: los archivos van juntos.'],
            fin: '¡Excelente! Distingues el hardware del software.'
        },
        atajos: {
            tarjetas: [ ['copy', 'Ctrl + C', 'copy', 'Copy = copiar.', 'Control C: copy.'], ['clipboard-list', 'Ctrl + V', 'paste', 'Paste = pegar.', 'Control V: paste.'],
                ['hard-drive', 'Ctrl + S', 'save', 'Save = guardar.', 'Control S: save.'], ['rotate-ccw', 'Ctrl + Z', 'undo', 'Undo = deshacer.', 'Control Z: undo.'],
                ['scale', 'Ctrl + X', 'cut', 'Cut = cortar.', 'Control X: cut.'], ['layout-grid', 'Ctrl + A', 'select all', 'Select all = seleccionar todo.', 'Control A: select all.']],
            juego: { filas: [ ['Copy the text.', 'c'], ['Save your work.', 's'], ['Undo a mistake.', 'z'], ['Paste the text.', 'v']], cats: [ ['c', 'Ctrl + C'], ['v', 'Ctrl + V'], ['s', 'Ctrl + S'], ['z', 'Ctrl + Z']], mal: 'C y S son la inicial del verbo (copy, save). V y Z no: Ctrl + V = paste y Ctrl + Z = undo.' },
            fin: '¡Muy bien! Ya trabajas más rápido con los atajos.'
        },
        programacion: {
            tarjetas: [ ['code-xml', 'code', '/kóud/', 'Código: las instrucciones que escribes para el computador.', 'She writes code in Python.'],
                ['bird', 'bug', '/bag/', 'Error o fallo en un programa (literalmente, «bicho»).', 'My program has a bug: it shows the wrong number.'],
                ['archive', 'variable', '/vé-ria-bol/', 'Espacio con nombre que guarda un valor que puede cambiar.', 'The variable age stores the user\'s age.'],
                ['blocks', 'function', '/fánk-shon/', 'Función: bloque de código con nombre que hace una tarea.', 'This function calculates the total price.'],
                ['repeat', 'loop', '/lúp/', 'Bucle o ciclo: código que se repite varias veces.', 'The loop repeats the message ten times.'],
                ['wrench', 'debug', '/di-bág/', 'Depurar: buscar y corregir los errores del código.', 'We need to debug the program before class.'],
                ['user', 'programmer / developer', '/pró-gra-mer/ /di-vé-lo-per/', 'Programador(a) / desarrollador(a): ¡tu futura profesión!', 'I want to be a software developer.'],
                ['play', 'run', '/ran/', 'Ejecutar un programa (ponerlo a funcionar).', 'Run the program and check the result.']
            ].map(([ico, p, pr, es, ej]) => [ico, p, pr, `${es}<br>«${ej}»`, ej]),
            minimo: 6,
            pregunta: ['«The program repeats the song five times.» What does it use?', ['a bug', 'a loop', 'a folder'], 1, 'Correct! A loop repeats code.', 'Repetir código = loop.'],
            fin: '¡Excelente! Ya hablas como desarrollador.'
        },
        web: {
            tarjetas: [ ['globe', 'browser', '/bráu-ser/', 'Navegador: el programa para visitar sitios web.', 'Open the browser and go to the university website.'],
                ['panels-top-left', 'website', '/uéb-sait/', 'Sitio web: un conjunto de páginas en internet.', 'Our team is building a website for the project.'],
                ['server', 'server', '/sér-ver/', 'Servidor: computador que entrega páginas y datos.', 'The website is slow because the server is busy.'],
                ['database', 'database', '/déi-ta-beis/', 'Base de datos: donde se guarda la información organizada.', 'The app saves the users\' names in a database.'],
                ['paperclip', 'link', '/link/', 'Enlace: texto o botón que te lleva a otra página.', 'Click the link to open the tutorial.'],
                ['lock', 'username / password', '/iú-ser-neim/ /pás-uerd/', 'Nombre de usuario y contraseña.', 'Enter your username and password to log in.'],
                ['cloud', 'cloud', '/kláud/', 'La nube: servicios y archivos guardados en internet.', 'My photos are in the cloud, not on my laptop.'],
                ['user-check', 'log in / log out', '/log in/ /log áut/', 'Iniciar / cerrar sesión.', 'Log out when you finish using the computer.']
            ].map(([ico, p, pr, es, ej]) => [ico, p, pr, `${es}<br>«${ej}»`, ej]),
            minimo: 6,
            pregunta: ['the app saves the names and emails of 500 students. Where?', ['In the browser', 'In the keyboard', 'In a database'], 2, 'Correct! A database stores information.', 'La información organizada se guarda en una base de datos.'],
            fin: '¡Muy bien! Ya conoces las palabras de la web.'
        }
    };

    /* =====================================================
       MISIONES (actividades 1 y 2 del OVA anterior + mensajes)
       ===================================================== */
    const LISTAS = {
        match: { mision: 'm1', insignia: 'match', xp: 30, retro: 'm1',
            filas: [ ['folder', 'carpeta'], ['bug', 'error de programa'], ['keyboard', 'teclado'], ['browser', 'navegador'], ['file', 'archivo'],
                ['server', 'servidor'], ['password', 'contraseña'], ['download', 'descargar'], ['loop', 'bucle / ciclo'], ['screen', 'pantalla']],
            pista: 'Revisa las estaciones del contenido si dudas.', fin: '¡Diez de diez! Relacionas cada término con su significado.', hecho: 'Misión completada: las 10 parejas están bien.' }
    };
    const FILAS = {
        oraciones: { mision: 'm2', insignia: 'oraciones', xp: 30, retro: 'm2',
            filas: [ ['My program does not work: I think it has a ___.', ['folder', 'bug', 'monitor'], 1],
                ['Please ___ your work with Ctrl + S before closing the editor.', ['save', 'delete', 'download'], 0],
                ['This ___ calculates the average of the grades.', ['password', 'screen', 'function'], 2],
                ['The photos are not on my laptop; they are in the ___.', ['cloud', 'mouse', 'keyboard'], 0],
                ['Enter your username and ___ to log in to the platform.', ['folder', 'password', 'printer'], 1],
                ['The ___ sends the web pages to your browser.', ['server', 'shortcut', 'variable'], 0],
                ['I need to ___ the new app before I can install it.', ['debug', 'undo', 'download'], 2]],
            pista: 'Lee la oración completa y piensa en el significado.', fin: '¡Siete de siete! Usas el vocabulario técnico en contexto.', hecho: 'Misión completada: las 7 oraciones están completas.' },
        mensajes: { mision: 'paso1', retro: 'mensajes',
            filas: [ ['«File not found.»', ['El archivo se guardó', 'El archivo no está en esa ubicación', 'La descarga terminó'], 1, 'File not found.'],
                ['«Do you want to save the changes?»', ['¿Quieres guardar los cambios?', '¿Quieres borrar el archivo?', '¿Quieres instalar la app?'], 0, 'Do you want to save the changes?'],
                ['«Download complete.»', ['La descarga falló', 'Inicia sesión', 'La descarga terminó'], 2, 'Download complete.'],
                ['«Wrong password. Try again.»', ['Contraseña incorrecta: inténtalo de nuevo', 'Cambia tu nombre de usuario', 'Reinicia el computador'], 0, 'Wrong password. Try again.'],
                ['«Delete this folder?»', ['¿Copiar esta carpeta?', '¿Borrar esta carpeta?', '¿Abrir esta carpeta?'], 1, 'Delete this folder?'],
                ['«No internet connection.»', ['El servidor está lleno', 'No hay conexión a internet', 'El enlace es nuevo'], 1, 'No internet connection.']],
            pista: 'Busca la palabra clave: file, save, download, password, delete, connection.', fin: '¡Entiendes a tu computador! Sigue con el paso 2: escribe sobre tus tareas.', hecho: 'Paso 1 completo. Sigue con el paso 2: escribe sobre tus tareas.' }
    };
    const ORDEN = {};

    const TERMINOS = /\b(hardware|software|computer|keyboard|mouse|screen|monitor|laptop|usb( drive)?|device|apps?|applications?|files?|folders?|interface|download|install|save|delete|code|bugs?|variables?|functions?|loops?|debug|programmer|developer|run|browser|website|server|database|link|username|password|cloud|log in|log out|copy|paste|undo|shortcuts?|program|python|java|editor)\b/g;
    const ESCRITURA = {
        requisitos: [ ['oraciones', 5, (v, t) => contarOraciones(t)], ['vocabulario', 8, v => contarDistintos(v, TERMINOS)],
            ['instruccion', 1, v => /(^|[.!?:]\s*)(?:(?:first|then|next|finally|after that|always|also|remember|please|don't|do not|never),? )*(save|open|download|install|run|delete|copy|paste|click|log in|log out|enter|debug|check|close|type|write|use|turn|press|restart|update|create|put|select|go|search|upload|visit|test)\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 5 oraciones', vocabulario: 'usa 8 términos técnicos distintos (file, code, browser…)', instruccion: 'agrega una instrucción que empiece con un verbo: Save the file…' },
        errores: [
            [/\b(softwares|hardwares|informations)\b/, m => `«${m[1].replace(/s$/, '')}» no tiene plural en inglés: di «${m[1].replace(/s$/, '')}».`],
            [/\b(a|an) (software|hardware|information)\b(?=\s*(?:[.,;:!?]|$|(?:that|which|to|for|in|on|with|is|called|from|and (?:a|an|the|my|i|it))\b))/, m => `«${m[2]}» no se cuenta: di «${m[2]}» o «a ${m[2] === 'software' ? 'program' : m[2] === 'hardware' ? 'device' : 'piece of information'}».`],
            [/\ban usb\b/, 'USB se pronuncia «iu-es-bí»: di «a USB drive».'],
            [/\ba (app|application|editor|interface)\b/, m => `Antes de vocal va «an»: «an ${m[1]}».`],
            [/\b(i|you|we|they) (login|logout)\b/, m => `Como verbo se escribe separado: «${m[2] === 'login' ? 'log in' : 'log out'}».`],
            [/\bclick in the (?:\w+ )?(?:button|link|icon|file|folder|app)\b/, 'En inglés se dice «click the button» o «click on the button».']
        ],
        antes: 'Primero completa el paso 1: los mensajes del computador (lámina anterior).',
        insignia: 'mensajes', fin: '¡Texto listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN: las 7 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'In software, what is a «bug»?', opciones: ['An error in a program', 'A new application', 'A type of keyboard', 'A fast server'], correcta: 0, bien: 'Correcto: bug = error.', mal: 'Un bug es un error en un programa.', objetivo: 'o2' },
        { pregunta: 'Complete: «Open the ____ and go to www.unicordoba.edu.co.»', opciones: ['browser', 'folder', 'keyboard', 'variable'], correcta: 0, bien: 'Correcto: el navegador.', mal: 'Para visitar un sitio web abres el browser.', objetivo: 'o3' },
        { pregunta: 'In programming, a ____ stores a value that can change, for example the user\'s name.', opciones: ['variable', 'mouse', 'website', 'screen'], correcta: 0, bien: 'Correcto: variable.', mal: 'Lo que guarda un valor que cambia es una variable.', objetivo: 'o2' },
        { pregunta: 'What does the instruction «Save the file» mean in Spanish?', opciones: ['Guardar el archivo', 'Borrar el archivo', 'Descargar el archivo', 'Abrir el archivo'], correcta: 0, bien: 'Correcto: save = guardar.', mal: 'Save = guardar.', objetivo: 'o3' },
        { pregunta: 'Which word means the physical parts of a computer, like the screen and the keyboard?', opciones: ['Hardware', 'Software', 'Database', 'Interface'], correcta: 0, bien: 'Correcto: hardware.', mal: 'Lo que se puede tocar es hardware.', objetivo: 'o1' },
        { pregunta: 'The keyboard shortcut Ctrl + C is used to ____ text.', opciones: ['copy', 'delete', 'paste', 'run'], correcta: 0, bien: 'Correcto: C de copy.', mal: 'Ctrl + C = copy.', objetivo: 'o3' },
        { pregunta: 'A web application saves the information of all its users in a ____.', opciones: ['database', 'loop', 'mouse', 'shortcut'], correcta: 0, bien: 'Correcto: database.', mal: 'La información se guarda en una base de datos.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-match': b => comprobarListas('match', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya entiendes el vocabulario de tus herramientas.' }
        }
    });
})();
