/* =========================================================
   OVA Hardware, Software and Devices Vocabulary · Familia Idiomas
   (Inglés II tecnólogo, unidad 2). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-hardware-software-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['componentes', 'unidades', 'software', 'dispositivos', 'acciones'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-hardware-software-paso1';
    const CLAVE_TEXTO = 'ova-ii-hardware-software-texto';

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
        componentes: {
            tarjetas: [ ['cpu', 'processor (CPU)', '', 'El «cerebro»: ejecuta las instrucciones.<br>«It has a fast processor.»', 'It has a fast processor.'],
                ['memory-stick', 'RAM (memory)', '', 'Memoria temporal para los programas abiertos.<br>«It has 16 GB of RAM.»', 'It has sixteen gigabytes of RAM.'],
                ['hard-drive', 'storage (SSD / HDD)', '', 'Donde se guardan los archivos para siempre.<br>«It has a 1 TB SSD.»', 'It has a one terabyte SSD.'],
                ['monitor', 'display / screen', '', 'La pantalla.<br>«It has a 15-inch display.»', 'It has a fifteen inch display.'],
                ['zap', 'battery', '', 'La batería.<br>«The battery lasts 10 hours.»', 'The battery lasts ten hours.'],
                ['plug-zap', 'port', '', 'Conector: USB-C, HDMI…<br>«It has two USB-C ports.»', 'It has two USB C ports.'],
                ['video', 'camera / webcam', '', 'La cámara.<br>«The webcam is 1080p.»', 'The webcam is ten eighty p.'],
                ['layout-grid', 'graphics card (GPU)', '', 'Procesa imágenes, videos y juegos.<br>«Gamers need a good graphics card.»', 'Gamers need a good graphics card.']],
            minimo: 6, pista: 'Toca para ver qué hace',
            pregunta: ['where do you save your files permanently?', ['in the RAM', 'in the storage', 'in the processor'], 1, 'Correct! Storage = almacenamiento.', 'La RAM es temporal; el storage es permanente.'],
            fin: '¡Muy bien! Conoces los componentes por dentro.'
        },
        unidades: {
            tarjetas: [ ['', 'GHz', 'gigahertz', 'Velocidad del procesador: «2.8 GHz».', 'two point eight gigahertz'],
                ['', 'GB / TB', 'gigabyte / terabyte', 'Memoria y almacenamiento: «8 GB of RAM», «1 TB».', 'eight gigabytes. one terabyte.'],
                ['', 'mAh', 'milliampere-hour', 'Capacidad de la batería: «5,000 mAh».', 'five thousand milliamp hours'],
                ['', 'inches', 'pulgadas', 'Tamaño de la pantalla: «a 6.5-inch display».', 'a six point five inch display'],
                ['', 'MP', 'megapixels', 'Resolución de la cámara: «a 50 MP camera».', 'a fifty megapixel camera'],
                ['', 'Mbps', 'megabits per second', 'Velocidad de internet: «300 Mbps».', 'three hundred megabits per second']],
            pista: 'Toca para ver el uso',
            juego: { filas: [ ['2.4 GHz', 'p'], ['512 GB SSD', 's'], ['5,000 mAh', 'b'], ['3.6 GHz', 'p'], ['1 TB', 's'], ['4,500 mAh', 'b']],
                cats: [ ['p', 'Processor'], ['s', 'Storage'], ['b', 'Battery']], mal: 'GHz = processor; GB / TB = storage; mAh = battery.' },
            pregunta: ['«a 6.5-inch display» tells you the…', ['size of the screen', 'speed of the processor', 'battery life'], 0, 'Correct! Inches = tamaño de la pantalla.', 'Las pulgadas miden la pantalla.'],
            fin: '¡Excelente! Lees las unidades de una ficha técnica.'
        },
        software: {
            tarjetas: [ ['monitor', 'operating system', '', 'Controla el equipo.<br>Windows, Linux, Android.', 'operating system'],
                ['globe', 'web browser', '', 'Abre sitios web.<br>Chrome, Firefox, Safari.', 'web browser'],
                ['code-xml', 'IDE / code editor', '', 'Para escribir programas.<br>VS Code, IntelliJ IDEA.', 'I D E. code editor.'],
                ['database', 'database management system', '', 'Guarda y organiza datos.<br>MySQL, PostgreSQL.', 'database management system'],
                ['shield-check', 'antivirus', '', 'Protege contra virus y malware.', 'antivirus'],
                ['cloud', 'cloud service', '', 'Archivos y programas en internet.<br>Google Drive, OneDrive.', 'cloud service'],
                ['calculator', 'spreadsheet', '', 'Tablas y cálculos.<br>Excel, Google Sheets.', 'spreadsheet'],
                ['message-square', 'messaging app', '', 'Para chatear.<br>WhatsApp, Telegram.', 'messaging app']],
            minimo: 6, pista: 'Toca para ver qué hace',
            pregunta: ['MySQL is a…', ['web browser', 'database management system', 'operating system'], 1, 'Correct! MySQL organiza datos.', 'MySQL guarda y organiza datos.'],
            fin: '¡Muy bien! Clasificas el software por tipo.'
        },
        dispositivos: {
            tarjetas: [ ['monitor', 'laptop / desktop', '', 'Computador portátil / de escritorio.<br><b>Personal device</b>', 'laptop. desktop.'],
                ['smartphone', 'tablet / smartphone', '', 'Dispositivos móviles con pantalla táctil.<br><b>Personal device</b>', 'tablet. smartphone.'],
                ['router', 'router', '', 'Conecta tus dispositivos a internet.<br>«The router connects our classroom in Montería to the internet.»<br><b>Network device</b>', 'The router connects our classroom in Montería to the internet.'],
                ['server', 'server', '', 'Computador que ofrece servicios a otros: páginas web, datos.<br><b>Network device</b>', 'server']],
            juego: { filas: [ ['router', 'r'], ['smartwatch', 'p'], ['server', 'r'], ['tablet', 'p'], ['switch', 'r'], ['laptop', 'p']],
                cats: [ ['p', 'Personal device'], ['r', 'Network device']], mal: 'Los dispositivos de red conectan o sirven a otros equipos.' },
            fin: '¡Muy bien! Distingues los dispositivos personales y los de red.'
        },
        acciones: {
            tarjetas: [ ['', 'install an app', '', '<b>instalar</b><br>«Install the app from the store.»', 'Install the app from the store.'],
                ['', 'run a program', '', '<b>ejecutar</b><br>«Run the program as administrator.»', 'Run the program as administrator.'],
                ['', 'update the system', '', '<b>actualizar</b><br>«Update the system every month.»', 'Update the system every month.'],
                ['', 'upgrade the RAM', '', '<b>mejorar (cambiar por algo mejor)</b><br>«I upgraded my RAM to 16 GB.»', 'I upgraded my RAM to sixteen gigabytes.'],
                ['', 'back up files', '', '<b>hacer una copia de seguridad</b><br>«Back up your files to the cloud.»', 'Back up your files to the cloud.'],
                ['', 'plug in the charger', '', '<b>conectar a la corriente</b><br>«Plug in the charger.»', 'Plug in the charger.'],
                ['', 'connect to Wi-Fi', '', '<b>conectarse</b><br>«Connect to the Wi-Fi network.»', 'Connect to the Wi-Fi network.'],
                ['', 'restart the device', '', '<b>reiniciar</b><br>«Restart the device after the update.»', 'Restart the device after the update.']],
            minimo: 6, pista: 'Toca para ver el significado',
            pregunta: ['you change your 8 GB of RAM for 16 GB. You ___ the RAM.', ['update', 'upgrade', 'install'], 1, 'Correct! Upgrade = cambiar por algo mejor.', 'Update es para software; upgrade, para cambiar por algo mejor.'],
            fin: '¡Excelente! Usas los verbos técnicos correctos.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const LISTAS = {
        definiciones: { mision: 'm1', insignia: 'definiciones', xp: 30, retro: 'm1',
            filas: [ ['It executes the instructions of a program.', 'processor'], ['It keeps your files when the computer is off.', 'storage'], ['It connects your devices to the internet.', 'router'],
                ['It controls the hardware and runs other programs.', 'operating system'], ['It protects your computer from malware.', 'antivirus'], ['It gives web pages to other computers.', 'server'],
                ['You use it to write and test code.', 'IDE'], ['You plug cables into it: USB-C, HDMI…', 'port']],
            pista: 'Repasa los componentes, el software y los dispositivos del contenido.', fin: '¡Ocho de ocho! Conoces el vocabulario técnico.', hecho: 'Misión completada: las 8 definiciones están bien.' }
    };
    const FILAS = {
        ficha: { mision: 'm2', insignia: 'ficha', xp: 30, retro: 'm2',
            filas: [ ['How big is the display?', ['6.5 inches', '8 inches', '5,000 mAh'], 0],
                ['How fast is the processor?', ['8 GB', '2.8 GHz', '256 GB'], 1],
                ['How much RAM does it have?', ['256 GB', '12 MP', '8 GB'], 2],
                ['Can you add a memory card?', ['Yes, it can.', 'No, it has no memory card slot.', 'Yes, 1 TB.'], 1],
                ['Which port does it have?', ['HDMI', 'USB-C', 'A headphone jack'], 1],
                ['What is the capacity of the battery?', ['5,000 mAh', '50 MP', '6.5 inches'], 0],
                ['What operating system does it use?', ['Windows', 'Linux', 'Android'], 2]],
            pista: 'Escanea la ficha técnica: busca la palabra y su unidad.', fin: '¡Siete de siete! Lees una ficha técnica completa.', hecho: 'Misión completada: leíste toda la ficha.' },
        intruso: { mision: 'paso1', retro: 'intruso',
            filas: [ ['Chrome · Firefox · MySQL · Safari', ['Chrome', 'Firefox', 'MySQL', 'Safari'], 2, 'MySQL is not a web browser.', 'Tres son navegadores.'],
                ['processor · RAM · antivirus · battery', ['processor', 'RAM', 'antivirus', 'battery'], 2, 'Antivirus is software, not hardware.', 'Tres son hardware.'],
                ['router · server · switch · spreadsheet', ['spreadsheet', 'router', 'server', 'switch'], 0, 'A spreadsheet is not a network device.', 'Tres son dispositivos de red.'],
                ['GHz · GB · TB · OLED', ['GHz', 'GB', 'OLED', 'TB'], 2, 'OLED is a type of display, not a unit.', 'Tres son unidades de medida.'],
                ['install · update · upgrade · keyboard', ['install', 'keyboard', 'update', 'upgrade'], 1, 'Keyboard is a device, not an action.', 'Tres son verbos.']],
            pista: 'Busca la categoría de las otras tres palabras.', fin: '¡Encontraste todos los intrusos! Ahora escribe tu ficha.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu ficha descriptiva.' }
    };
    const ORDEN = {};

    const TERMINOS = /\b(processor|cpu|ram|memory|storage|ssd|hdd|hard disk|display|screen|battery|port|usb-c|usb|hdmi|camera|webcam|graphics card|gpu|keyboard|touchscreen|operating system|browser|ide|code editor|database|antivirus|cloud|spreadsheet|app|application|software|hardware|router|server|laptop|tablet|smartphone|smartwatch|wi-?fi|bluetooth|charger|speaker|microphone|interface|update|install|backup|extension|plugin|network|hard drive|motherboard|monitor|mouse|headphone|touch screen|printer|sensor|fingerprint reader|memory card|program|desktop|computer|file|website)s?\b/g;
    const ESCRITURA = {
        requisitos: [ ['oraciones', 6, (v, t) => contarOraciones(t)],
            ['terminos', 6, v => new Set((v.match(TERMINOS) || []).map(x => x.replace(/s$/, ''))).size],
            ['datos', 2, v => contarDistintos(v, /\b\d+([.,]\d+)?(([ -]?(gb|tb|mb|kb|gigabytes?|terabytes?|megabytes?|ghz|mhz|hz|gigahertz|mah|inches|inch|cm|mm|mp|megapixels?|pixels|mbps|fps|hours?|minutes|days?|cores?|w|watts?|kg|g|grams|kilos|kilograms|pounds|p|k|bits?)\b)|[ -]?("|%))/g)],
            ['funcion', 1, v => /\b((i|you|we|they|people|users|students) (can )?(also )?use (it|this [a-z]+|my [a-z]+) (to|for)|(it|i|you|we|they|users|students|this [a-z]+|the [a-z]+|my [a-z]+) can (also )?[a-z]+|(lets|allows|helps) (me|you|us|users|people|students)|(used|useful|good|great|perfect|ideal) (to|for))\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 6 oraciones', terminos: 'usa 6 términos técnicos distintos (processor, storage, battery, browser…)', datos: 'incluye 2 datos con unidad (8 GB, 2.4 GHz, 5,000 mAh)', funcion: 'di para qué sirve (you can use it to…)' },
        errores: [ [/\b(softwares|hardwares|informations|equipments|feedbacks)\b/, m => `«${m[1]}» no lleva -s en inglés: «${m[1].slice(0, -1)}».`],
            [/\b(a|an) (software|hardware|ram|information)(?= (that|which|for|to|with|is|in|of|on|from|because|but|very|called|like)\b| *[.,;:!?)]|$)/, m => `«${m[2] === 'ram' ? 'RAM' : m[2]}» no se cuenta: no uses ${m[1]} (escribe «${({ ram: '8 GB of RAM', software: 'a software program', hardware: 'a piece of hardware', information: 'some information' })[m[2]]}»).`],
            [/\ban (usb|user|uni(?!n|m|dent))/, m => `${m[1].toUpperCase()} empieza con sonido /ju/: escribe «a ${m[1] === 'usb' ? 'USB' : m[1]}…».`],
            [/\ba (8|11|18|80)\b/, m => `El número ${m[1]} empieza con sonido de vocal (eight, eleven): escribe «an ${m[1]}…».`],
            [/\bmemory ram\b/, 'En inglés se dice «RAM» o «memory», no «memory RAM».'],
            [/\b(\d+) ?gigas?\b/, m => `Escribe la unidad completa: «${m[1]} GB».`],
            [/\bdisk hard\b/, 'El adjetivo va antes: «hard disk».']],
        antes: 'Primero completa el paso 1: el intruso (lámina anterior).',
        insignia: 'ficha-propia', fin: '¡Ficha lista! Cópiala y entrégala por la plataforma del curso: es tu ficha descriptiva de la unidad.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which component executes the instructions of a program?', opciones: ['the processor', 'the battery', 'the display', 'the port'], correcta: 0, bien: 'Correcto: the processor (CPU).', mal: 'El cerebro del equipo es el processor.', objetivo: 'o1' },
        { pregunta: '«5,000 mAh» describes the…', opciones: ['battery', 'storage', 'camera', 'processor'], correcta: 0, bien: 'Correcto: mAh = batería.', mal: 'mAh mide la batería.', objetivo: 'o1' },
        { pregunta: 'Which one is a web browser?', opciones: ['Firefox', 'MySQL', 'Linux', 'Excel'], correcta: 0, bien: 'Correcto: Firefox.', mal: 'Firefox abre sitios web.', objetivo: 'o2' },
        { pregunta: 'Windows, Linux and Android are…', opciones: ['operating systems', 'antivirus programs', 'web browsers', 'databases'], correcta: 0, bien: 'Correcto: operating systems.', mal: 'Controlan el equipo: operating systems.', objetivo: 'o2' },
        { pregunta: 'Which device connects your home devices to the internet?', opciones: ['a router', 'a smartwatch', 'a keyboard', 'a spreadsheet'], correcta: 0, bien: 'Correcto: a router.', mal: 'El router conecta a internet.', objetivo: 'o3' },
        { pregunta: 'You copy your photos to the cloud in case you lose your phone. You…', opciones: ['back up your photos', 'upgrade your photos', 'plug in your photos', 'run your photos'], correcta: 0, bien: 'Correcto: back up = copia de seguridad.', mal: 'Copia de seguridad = back up.', objetivo: 'o3' },
        { pregunta: 'Which sentence is correct?', opciones: ['My laptop has 16 GB of RAM.', 'My laptop has a RAM of 16 gigas.', 'My laptop has 16 memory RAM.', 'My laptop have 16 GB RAMs.'], correcta: 0, bien: 'Correcto: 16 GB of RAM.', mal: 'Se dice «16 GB of RAM».', objetivo: 'o4' },
        { pregunta: 'Which sentence is the best description of a device?', opciones: ['It is a 14-inch laptop with an 8-core processor, 16 GB of RAM and a 512 GB SSD.', 'It is a computer very good.', 'It has many things and softwares.', 'Laptop good fast.'], correcta: 0, bien: 'Correcto: vocabulario técnico y datos precisos.', mal: 'Busca la descripción con términos técnicos y unidades.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-definiciones': b => comprobarListas('definiciones', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya hablas de tecnología con el vocabulario preciso.' }
        }
    });
})();
