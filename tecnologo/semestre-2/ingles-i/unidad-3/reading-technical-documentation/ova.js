/* =========================================================
   OVA Reading Technical Documentation · Familia Idiomas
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
        clave: 'ova-reading-technical-documentation-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['estrategias', 'cognados', 'claves', 'readme', 'mensajes'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-reading-technical-documentation-paso1';
    const CLAVE_TEXTO = 'ova-reading-technical-documentation-texto';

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
       CONTENIDO: las 3 estaciones del OVA anterior + palabras clave y mensajes
       ===================================================== */
    const ESTACIONES = {
        estrategias: {
            tarjetas: [ ['search', 'Skim: read the headings', 'Skimming', 'Recorre los encabezados (Requirements, Installation, Usage) y en 10 segundos conoces el mapa de la página.'],
                ['book-open', 'Skim: first line of each paragraph', 'Skimming', 'La primera oración resume el párrafo: léela y decide si el resto te sirve.'],
                ['target', 'Scan: hunt for numbers and code', 'Scanning', 'Busca dígitos (3.10, 18), bloques de código y texto con formato especial.'],
                ['keyboard', 'Scan: use Ctrl+F', 'Scanning', 'Busca la palabra clave en la página: version, install, error. Es scanning asistido.']],
            juego: { filas: [ ['Quiero saber de qué trata esta página de ayuda.', 'sk'], ['Necesito el número de versión de pip.', 'sc'], ['¿Este tutorial me sirve o busco otro?', 'sk'], ['¿Cuál es el comando exacto para instalar?', 'sc'], ['¿Qué temas cubre este manual?', 'sk'], ['¿Cuánto espacio en disco piden?', 'sc']],
                cats: [ ['sk', 'Skimming'], ['sc', 'Scanning']], mal: 'Idea general = skimming; un dato exacto = scanning.' },
            pregunta: ['you only need the version of Node.js required by a tool. Which strategy?', ['Skimming', 'Scanning', 'Translating the whole page'], 1, 'Correct! Un dato exacto: scanning.', 'Buscas un solo dato: scanning.'],
            fin: '¡Muy bien! Eliges la estrategia según lo que necesitas.'
        },
        cognados: {
            tarjetas: [ ['circle-check', 'Cognates', 'te salvan', 'application = aplicación, version = versión, system = sistema, connection = conexión, document = documento.'],
                ['ban', 'library ≠ librería', 'falso amigo', 'En software, <b>library</b> es una biblioteca de código reutilizable. Librería = bookstore.'],
                ['ban', 'actually ≠ actualmente', 'falso amigo', '<b>Actually</b> = en realidad. Actualmente = <b>currently</b>.'],
                ['ban', 'file ≠ fila', 'falso amigo', '<b>File</b> = archivo. Una fila de una tabla es <b>row</b>.'],
                ['ban', 'support ≠ soportar', 'falso amigo', '<b>The tool supports Windows</b> = es compatible con Windows, no que lo «aguanta».'],
                ['circle-check', 'command = comando', 'aquí sí coincide', '<b>Run the following command</b>: una orden que escribes en la terminal.']],
            pregunta: ['in software, the word «library» means…', ['a place that sells books', 'a collection of reusable code', 'a free e-book'], 1, 'Correct! Una biblioteca de código.', 'Library es un falso amigo: no es librería.'],
            fin: '¡Excelente! Ya no caes en los falsos amigos.'
        },
        claves: {
            tarjetas: [ ['list-checks', 'requirements', '', 'requisitos: lo que necesitas antes de instalar', 'requirements'],
                ['package', 'install', '', 'instalar', 'install'], ['play', 'usage', '', 'modo de uso', 'usage'],
                ['code-xml', 'example', '', 'ejemplo listo para copiar', 'example'], ['notebook-text', 'note', '', 'nota: información útil', 'note'],
                ['triangle-alert', 'warning', '', 'advertencia: ¡no la ignores!', 'warning'], ['circle-help', 'error', '', 'error: algo salió mal', 'error'],
                ['rocket', 'run', '', 'ejecutar un comando o programa', 'run']],
            minimo: 6,
            pregunta: ['which keyword introduces something that can damage your work?', ['note', 'usage', 'warning', 'example'], 2, 'Correct! Warning = advertencia.', 'Las acciones peligrosas van en warning.'],
            fin: '¡Muy bien! Reconoces las palabras clave de la documentación.'
        },
        readme: {
            tarjetas: [ ['', '# Title + description', '', 'Qué es la herramienta, en una línea.'], ['', '## Requirements', '', 'Lo que necesitas antes: versiones, espacio, sistema.'],
                ['', '## Installation', '', 'Pasos numerados en imperativo: Open…, Run…'], ['', '## Usage', '', 'Ejemplos: las líneas con $ se escriben en la terminal.'],
                ['', '## Note', '', 'Información útil: dónde se guardan los archivos.'], ['', '## Warning', '', 'Acciones peligrosas: Do not delete…']],
            pista: 'Toca para ver qué buscar',
            pregunta: ['you want to know what to type to install TaskLite. Which section do you scan?', ['Requirements', 'Installation', 'Note'], 1, 'Correct! Installation: pip install tasklite.', 'El comando de instalación está en Installation.'],
            fin: '¡Excelente! Ya sabes dónde mirar en un README.'
        },
        mensajes: {
            tarjetas: [ ['ban', 'command not found', '', 'El comando no existe o no está instalado.'], ['lock', 'Permission denied', '', 'No tienes permiso para esa acción.'],
                ['search', 'File not found', '', 'El archivo no está en esa ubicación.'], ['circle-check', 'Installed successfully', '', 'La instalación terminó bien.'],
                ['plug-zap', 'Connection failed', '', 'No hay conexión con el servidor.'], ['triangle-alert', 'Deprecated', '', 'Obsoleto: funciona, pero pronto dejará de existir.']],
            juego: { filas: [ ['Error: module not found.', 'e'], ['Build completed successfully.', 'o'], ['Access denied.', 'e'], ['All tests passed.', 'o'], ['Failed to connect to the server.', 'e'], ['Done! 3 files updated.', 'o']],
                cats: [ ['o', 'OK'], ['e', 'Problem']], mal: 'Busca la palabra clave: error, denied, failed o successfully, passed, done.' },
            fin: '¡Muy bien! Entiendes los mensajes del software.'
        }
    };

    /* =====================================================
       MISIONES (actividades 1 y 2 del OVA anterior + el esqueleto)
       ===================================================== */
    const FILAS = {
        pixelbot: { mision: 'm1', insignia: 'scanner', xp: 30, retro: 'm1',
            filas: [ ['What version of Node.js is required?', ['16 or higher', '18 or higher', '20 or higher'], 1],
                ['How much free disk space do you need?', ['50 MB', '120 MB', '500 MB'], 1],
                ['Which command installs PixelBot?', ['pip install pixelbot', 'npm install -g pixelbot', 'pixelbot --install'], 1],
                ['Where are resized images saved?', ['In the ./output folder', 'In Downloads', 'In tasks.json'], 0],
                ['What should you NOT do while it converts images?', ['Open another photo', 'Close the terminal', 'Check the version'], 1]],
            pista: 'Escanea: busca números, comandos y la sección Warning.', fin: '¡Cinco de cinco! Tu radar de datos funciona.', hecho: 'Misión completada: encontraste los 5 datos.' }
    };
    const LISTAS = {
        secciones: { mision: 'm2', insignia: 'organizador', xp: 30, retro: 'm2', banco: ['Requirements', 'Steps', 'Example', 'Warning'],
            filas: [ ['Python 3.10 or higher', 'Requirements'], ['Do not close the terminal during installation.', 'Warning'], ['2. Run: pip install tasklite', 'Steps'],
                ['$ tasklite add "Buy milk"', 'Example'], ['50 MB of free disk space', 'Requirements'], ['1. Open your terminal.', 'Steps'],
                ['You may lose your data.', 'Warning'], ['Output: Task added successfully.', 'Example']],
            pista: 'Versiones y espacio: Requirements; pasos numerados: Steps; líneas con $ y resultados: Example; Do not…: Warning.', fin: '¡Ocho de ocho! El README vuelve a estar en orden.', hecho: 'Misión completada: las 8 líneas están en su sección.' }
    };
    const ORDEN = {
        esqueleto: { mision: 'paso1', retro: 'esqueleto',
            pasos: ['# Title', 'Description', '## Requirements', '## Installation', '## Usage', '## Warning'],
            pista: n => ['Arriba va el nombre de la herramienta.', 'Justo debajo del título: qué es la herramienta.', 'Antes de instalar: lo que necesitas.', 'Ahora los pasos para instalar.', 'Ya instalada: cómo se usa.', 'Al final, la advertencia.'][n],
            fin: '¡Esqueleto listo! Ahora escribe tu mini README.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu mini README.' }
    };

    const ESCRITURA = {
        requisitos: [ ['secciones', 4, (v, t) => ['requirements', 'installation', 'usage', 'warning'].filter(s => new RegExp(`^\\s*#*\\s*${s}\\b`, 'im').test(t)).length],
            ['pasos', 3, (v, t) => (t.match(/^\s*\d+[.)]\s+\S/gm) || []).length],
            ['comando', 1, (v, t) => /^\s*\$\s*\S+/m.test(t) ? 1 : 0],
            ['aviso', 1, v => /\b(do not|don't|dont) [a-z]+/.test(v) ? 1 : 0]],
        pistas: { secciones: 'usa los 4 encabezados, cada uno en su línea: Requirements, Installation, Usage y Warning', pasos: 'escribe 3 pasos numerados, uno por línea (1. Open your terminal.)', comando: 'agrega un comando en una línea que empiece con $', aviso: 'agrega una advertencia con Do not o Don\'t' },
        errores: [ [/\brequeriments?\b/, 'Revisa la ortografía: «Requirements».'], [/\binstalation\b/, 'Revisa la ortografía: «Installation», con doble l.'],
            [/\b(?:python|node(?:\.js)?|npm|pip|java|php|version|windows|android|chrome) v?\d+(\.\d+)* or more\b/, 'Para versiones se dice «or higher»: «Python 3.10 or higher».'], [/\b(don't|do not) to\b/, 'Después de Do not va el verbo sin «to»: «Do not delete…».'],
            [/\b(you must to|you need install)\b/, m => m[1] === 'you must to' ? 'Después de must no va to: «You must install…».' : 'Need lleva to: «You need to install…».']],
        antes: 'Primero completa el paso 1: el esqueleto del README (lámina anterior).',
        insignia: 'readme', fin: '¡Mini README listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN: las 7 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'You only need to find the version of Node.js required by a tool. Which reading strategy do you use?', opciones: ['Scanning', 'Skimming', 'Reading word by word', 'Translating the whole page'], correcta: 0, bien: 'Correcto: scanning para un dato exacto.', mal: 'Un dato exacto se busca con scanning.', objetivo: 'o1' },
        { pregunta: 'What is «skimming»?', opciones: ['Reading quickly to get the general idea of a text', 'Reading slowly to memorize every word', 'Searching for one specific number', 'Copying the examples into the terminal'], correcta: 0, bien: 'Correcto: la idea general.', mal: 'Skimming = leer rápido para la idea general.', objetivo: 'o1' },
        { pregunta: 'In software, the English word «library» means…', opciones: ['A collection of reusable code', 'A place that sells books (librería)', 'A free e-book', 'A reading room'], correcta: 0, bien: 'Correcto: código reutilizable.', mal: 'Library es un falso amigo: código reutilizable.', objetivo: 'o2' },
        { pregunta: 'You want to know what you need BEFORE installing a tool. Which section of the README do you check?', opciones: ['Requirements', 'Usage', 'Warning', 'Note'], correcta: 0, bien: 'Correcto: Requirements.', mal: 'Lo que necesitas antes está en Requirements.', objetivo: 'o3' },
        { pregunta: 'Which section of a docs page usually shows commands you can copy and run?', opciones: ['Example / Usage', 'Title', 'Requirements', 'Description'], correcta: 0, bien: 'Correcto: Example / Usage.', mal: 'Los comandos para copiar están en Usage.', objetivo: 'o3' },
        { pregunta: 'A README says: «Warning: Do not delete tasks.json». What does this mean?', opciones: ['It alerts you about an action that can cause problems', 'It is an optional suggestion', 'It is the first installation step', 'It lists a requirement'], correcta: 0, bien: 'Correcto: es una advertencia.', mal: 'Warning advierte una acción peligrosa.', objetivo: 'o4' },
        { pregunta: 'Which of these words is a cognate (very similar in English and Spanish)?', opciones: ['application', 'warning', 'run', 'file'], correcta: 0, bien: 'Correcto: application = aplicación.', mal: 'Application se parece a aplicación.', objetivo: 'o2' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-secciones': b => comprobarListas('secciones', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya lees documentación técnica de forma estratégica.' }
        }
    });
})();
