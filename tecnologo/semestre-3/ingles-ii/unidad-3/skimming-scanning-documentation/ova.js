/* =========================================================
   OVA Skimming and Scanning Software Documentation · Familia Idiomas
   (Inglés II tecnólogo, unidad 3). OVA nuevo, creado a partir del
   plan de curso: 5 descubrimientos en el contenido y 3 misiones.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ii-skimming-scanning-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['estrategias', 'pistas', 'secciones', 'datos', 'trucos'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;
    const CLAVE_PASO1 = 'ova-ii-skimming-scanning-paso1';
    const CLAVE_TEXTO = 'ova-ii-skimming-scanning-texto';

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
        estrategias: {
            tarjetas: [ ['book-open', 'Skimming', '', 'Leer muy rápido para saber <b>de qué trata</b> el texto: títulos, primeras oraciones, negritas. Pregunta típica: «What is this about?»', 'Skimming. What is this about?'],
                ['search', 'Scanning', '', 'Buscar <b>un dato concreto</b> sin leer lo demás: un número, un nombre, un comando. Pregunta típica: «What is the minimum version?»', 'Scanning. What is the minimum version?']],
            pista: 'Toca para ver cómo se hace',
            juego: { filas: [ ['Is this library for charts or for databases?', 'k'], ['What is the minimum Node.js version?', 'c'], ['Is this page a tutorial or an advertisement?', 'k'], ['What is the exact command to install it?', 'c'], ['Is this article useful for my project?', 'k'], ['What is the default port number?', 'c']],
                cats: [ ['k', 'Skimming (general idea)'], ['c', 'Scanning (specific data)']], mal: 'Idea general = skimming; un dato exacto = scanning.' },
            pregunta: ['you need the release date of version 2.0. You…', ['skim the whole page', 'scan for «2.0»', 'read every word'], 1, 'Correct! Un dato concreto: scanning.', 'Buscas un dato exacto: scanning.'],
            fin: '¡Muy bien! Eliges la estrategia correcta.'
        },
        pistas: {
            tarjetas: [ ['', 'Title', '', 'Dice el tema principal en pocas palabras.', 'Title'],
                ['', 'Headings', '', 'Los subtítulos (##) muestran la estructura.', 'Headings'],
                ['', 'First sentence', '', 'La primera oración de cada párrafo suele resumirlo.', 'First sentence'],
                ['', 'Bold words', '', 'Las negritas marcan lo importante.', 'Bold words'],
                ['', 'Images and diagrams', '', 'Una imagen o un diagrama muestra la idea sin texto.', 'Images and diagrams'],
                ['', 'Summary / Overview', '', 'Si hay un resumen al inicio, léelo primero.', 'Summary. Overview.']],
            minimo: 5, pista: 'Toca para ver para qué sirve',
            pregunta: ['when you skim a paragraph, you read…', ['the first sentence', 'only the last word', 'every word slowly'], 0, 'Correct! La primera oración suele dar la idea.', 'La primera oración suele resumir el párrafo.'],
            fin: '¡Excelente! Sabes en qué fijarte al hacer skimming.'
        },
        secciones: {
            tarjetas: [ ['', 'Overview', '', '<b>Qué es</b> el proyecto y para qué sirve.', 'Overview'],
                ['', 'Requirements', '', '<b>Qué necesitas</b> antes: versiones, sistema, memoria.', 'Requirements'],
                ['', 'Installation', '', '<b>Cómo instalarlo</b>: los comandos y los pasos.', 'Installation'],
                ['', 'Usage / Quick start', '', '<b>Cómo usarlo</b>: un ejemplo básico de código.', 'Usage. Quick start.'],
                ['', 'Configuration', '', '<b>Las opciones</b> y sus valores por defecto.', 'Configuration'],
                ['', 'Troubleshooting / FAQ', '', '<b>Problemas comunes</b> y preguntas frecuentes.', 'Troubleshooting. F A Q.'],
                ['', 'Changelog', '', '<b>Qué cambió</b> en cada versión.', 'Changelog'],
                ['', 'License', '', '<b>Cómo puedes usarlo</b> legalmente (MIT, GPL…).', 'License']],
            minimo: 6, pista: 'Toca para ver qué contiene',
            pregunta: ['you want to know what is new in version 5. You go to…', ['License', 'Changelog', 'Requirements'], 1, 'Correct! Changelog = registro de cambios.', 'Lo nuevo de cada versión está en el Changelog.'],
            fin: '¡Muy bien! Sabes dónde está cada cosa.'
        },
        datos: {
            tarjetas: [ ['code-xml', 'Commands', '', 'Van en letra de código: <code>npm install axios</code>, <code>pip install flask</code>.', 'Commands'],
                ['hash', 'Versions', '', 'Números con puntos: <b>v3.2.0</b>, <b>Python 3.12</b>.', 'Versions'],
                ['folder', 'File names', '', 'Tienen extensión: <b>config.json</b>, <b>.env</b>, <b>README.md</b>.', 'File names']],
            juego: { filas: [ ['npm install chartnest', 'c'], ['v4.1.0', 'v'], ['settings.yaml', 'f'], ['pip install requests', 'c'], ['2.7.1', 'v'], ['package.json', 'f']],
                cats: [ ['c', 'Command'], ['v', 'Version'], ['f', 'File name']], mal: 'Comando = una instrucción para la terminal; versión = números con puntos; archivo = nombre con extensión.' },
            fin: '¡Excelente! Reconoces los datos por su forma.'
        },
        trucos: {
            tarjetas: [ ['', 'Use Ctrl + F', '', 'Busca la palabra clave en la página: «version», «install», «port».', 'Use control F.'],
                ['', 'Know your question', '', 'Antes de buscar, decide qué dato necesitas exactamente.', 'Know your question.'],
                ['', 'Look for numbers and capitals', '', 'Los datos y los nombres resaltan: 18, 3.2.0, GitHub.', 'Look for numbers and capitals.'],
                ['', 'Read the tables', '', 'Las opciones y los valores por defecto suelen estar en una tabla.', 'Read the tables.'],
                ['', 'Read around the keyword', '', 'Cuando encuentres la palabra, lee la oración completa.', 'Read around the keyword.'],
                ['', 'Ignore the rest', '', 'No te detengas en lo que no responde tu pregunta.', 'Ignore the rest.']],
            minimo: 5, pista: 'Toca para ver el truco',
            pregunta: ['you need the default value of «timeout». Where do you look first?', ['in the configuration table', 'in the license', 'in the title'], 0, 'Correct! Los valores por defecto están en la tabla.', 'Los valores por defecto suelen estar en la tabla de configuración.'],
            fin: '¡Muy bien! Encuentras datos en segundos.'
        }
    };

    /* =====================================================
       MISIONES
       ===================================================== */
    const FILAS = {
        seccion: { mision: 'm1', insignia: 'seccion', xp: 30, retro: 'm1',
            filas: [ ['«Run pip install dataflow to add the package to your project.»', ['Installation', 'License', 'Changelog'], 0],
                ['«Version 2.1: we fixed the login bug and added a dark mode.»', ['Usage', 'Changelog', 'Requirements'], 1],
                ['«You need Python 3.9 or later and 2 GB of RAM.»', ['Troubleshooting', 'Overview', 'Requirements'], 2],
                ['«If you get the error "Port 3000 in use", close the other server.»', ['Troubleshooting', 'Installation', 'License'], 0],
                ['«This project is free to use and modify under the MIT license.»', ['Usage', 'License', 'Overview'], 1],
                ['«DataFlow is a tool that cleans and organizes CSV files.»', ['Changelog', 'Requirements', 'Overview'], 2],
                ['«Call clean(file) to remove the empty rows from your file.»', ['Changelog', 'Usage', 'License'], 1]],
            pista: 'Busca la palabra clave: pip install, version, need, error, license, is a tool, call…', fin: '¡Siete de siete! Reconoces cada sección de un vistazo.', hecho: 'Misión completada: identificaste todas las secciones.' },
        readme: { mision: 'm2', insignia: 'readme', xp: 30, retro: 'm2',
            filas: [ ['What is ChartNest? (skim)', ['a database', 'a JavaScript chart library', 'a code editor'], 1],
                ['What is the current version?', ['3.2.0', '18', '1000'], 0],
                ['Which command installs it?', ['npm start chartnest', 'pip install chartnest', 'npm install chartnest'], 2],
                ['Which Node.js version do you need?', ['16 or later', '18 or later', 'any version'], 1],
                ['What is the default theme?', ['dark', 'light', 'blue'], 1],
                ['How many points can a series have by default?', ['1,000', '100', '10,000'], 0],
                ['Where do you report bugs?', ['by email', 'on GitHub Issues', 'in the FAQ'], 1]],
            pista: 'No leas todo: ve a la sección o a la tabla donde está el dato.', fin: '¡Siete de siete! Haces scanning como un desarrollador.', hecho: 'Misión completada: encontraste todos los datos.' }
    };
    const LISTAS = {
        donde: { mision: 'paso1', retro: 'donde', banco: ['Installation', 'Usage', 'Troubleshooting', 'Changelog', 'License'],
            filas: [ ['You want to know how to install the tool.', 'Installation'], ['You want to see what changed in the new version.', 'Changelog'], ['The app shows an error and you don\'t know why.', 'Troubleshooting'],
                ['You want an example of how to use the main function.', 'Usage'], ['You want to know if you can use it in a commercial project.', 'License'], ['You need the exact command to add the package.', 'Installation'],
                ['You want to know if version 4 fixed a bug.', 'Changelog'], ['The program doesn\'t start after the update.', 'Troubleshooting']],
            pista: 'Installation = instalar; Usage = ejemplos; Troubleshooting = errores; Changelog = cambios; License = permisos de uso.', fin: '¡Ocho de ocho! Ahora escribe tu resumen.', hecho: 'Paso 1 completo. Sigue con el paso 2: tu resumen.' }
    };
    const ORDEN = {};

    const ESCRITURA = {
        requisitos: [ ['oraciones', 5, (v, t) => contarOraciones(t)],
            ['secciones', 2, v => contarDistintos(v, /\b(overview|requirements?|installation|install|usage|quick start|configuration|troubleshooting|faq|changelog|license|readme|documentation|support|examples?|getting started|introduction|features|guide|tutorial|api reference|community|help|issues|contributing)\b/g)],
            ['dato', 1, v => /\d/.test(v) ? 1 : 0],
            ['comando', 1, v => /\b(npm|pip|git|apt|brew|winget|choco|yarn|docker|pnpm|composer|gem|cargo|pip3|npx|downloads?|downloaded|install(s|ed|er|ing|ation)?|setup)\b/.test(v) ? 1 : 0]],
        pistas: { oraciones: 'escribe al menos 5 oraciones', secciones: 'menciona 2 secciones de la documentación (installation, requirements, usage…)', dato: 'agrega un dato con número (version 3.12, 4 GB…)', comando: 'di cómo se instala (npm install…, download the installer…)' },
        errores: [ [/(?:^|[.!?:]\s*)(the documentation|the readme|the guide|the page|the tool|the library|the app|the program|it) (say|explain|show|have|need|allow|include|describe|use|work|support|run|offer|contain)\b(?! (is|are|was|team|page|pages|forum|section|center|case|cases)\b)/, m => `Con ${m[1]} el verbo lleva -s: «${m[1]} ${m[2] === 'have' ? 'has' : m[2] + 's'}».`],
            [/\b(informations|documentations|softwares|feedbacks)\b/, m => `«${m[1]}» no lleva -s: «${m[1].slice(0, -1)}».`],
            [/(?<!\b(does|did|doesn't|didn't|will|can) )\bit permit\b|\bpermits to\b/, 'En inglés se dice «it allows you to…» o «it lets you…».'],
            [/\bis used for to\b/, 'Escribe «is used to + verbo» o «is used for + -ing».'],
            [/\ban (library|tool|program|command|version)\b/, m => `«${m[1]}» empieza con consonante: «a ${m[1]}».`],
            [/\b(you|we) needs\b/, m => `Con ${m[1]} el verbo no lleva -s: «${m[1]} need».`]],
        antes: 'Primero completa el paso 1: ¿dónde buscarías? (lámina anterior).',
        insignia: 'resumen', fin: '¡Resumen listo! Cópialo y entrégalo por la plataforma del curso.'
    };

    /* =====================================================
       EVALUACIÓN (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Skimming is reading…', opciones: ['quickly to get the general idea', 'slowly every word', 'only the numbers', 'the text backwards'], correcta: 0, bien: 'Correcto: idea general, rápido.', mal: 'Skimming = leer rápido para la idea general.', objetivo: 'o1' },
        { pregunta: 'You need the exact port number of a server. You use…', opciones: ['scanning', 'skimming', 'translation of every word', 'the license'], correcta: 0, bien: 'Correcto: un dato concreto, scanning.', mal: 'Un dato concreto se busca con scanning.', objetivo: 'o1' },
        { pregunta: 'When you skim a documentation page, you look first at…', opciones: ['the title and the headings', 'the last line of the license', 'every example of code', 'the comments of other users'], correcta: 0, bien: 'Correcto: título y subtítulos.', mal: 'El título y los subtítulos dan la idea.', objetivo: 'o2' },
        { pregunta: 'Which section tells you WHAT the project is?', opciones: ['Overview', 'Changelog', 'License', 'Troubleshooting'], correcta: 0, bien: 'Correcto: Overview.', mal: 'Lo que es el proyecto está en el Overview.', objetivo: 'o2' },
        { pregunta: 'Which one is a command?', opciones: ['pip install flask', 'v2.4.1', 'config.json', 'MIT license'], correcta: 0, bien: 'Correcto: es una instrucción para la terminal.', mal: 'Un comando se escribe en la terminal: pip install…', objetivo: 'o3' },
        { pregunta: 'You want the default value of an option. Where do you look?', opciones: ['in the Configuration table', 'in the Changelog', 'in the License', 'in the title'], correcta: 0, bien: 'Correcto: la tabla de configuración.', mal: 'Los valores por defecto están en Configuration.', objetivo: 'o3' },
        { pregunta: 'Choose the correct sentence for a summary.', opciones: ['The documentation explains how to install it.', 'The documentation explain how to install it.', 'The documentation explaining install.', 'The documentations explains it.'], correcta: 0, bien: 'Correcto: the documentation explains.', mal: 'Con the documentation el verbo lleva -s.', objetivo: 'o4' },
        { pregunta: 'Which is the best quick summary of a tool?', opciones: ['Flask is a Python framework for web apps. You need Python 3.9 or later. Install it with pip install flask.', 'Flask is good. I like it.', 'Flask flask flask python.', 'The documentation is long.'], correcta: 0, bien: 'Correcto: qué es, requisito y comando.', mal: 'Un buen resumen dice qué es, qué necesita y cómo se instala.', objetivo: 'o4' }
    ];


    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'sel-donde': b => comprobarListas('donde', b), 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic: b => { if (alClicKit(b)) return;  },
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { iniciarKit();  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya encuentras lo que necesitas en cualquier documentación.' }
        }
    });
})();
