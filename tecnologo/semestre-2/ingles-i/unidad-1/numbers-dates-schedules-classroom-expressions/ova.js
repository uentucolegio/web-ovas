/* =========================================================
   OVA Numbers, Dates, Schedules and Classroom Expressions · Familia Idiomas
   (Inglés I tecnólogo, unidad 1). Migrado del formato anterior: contenido,
   estaciones de exploración, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-numbers-dates-schedules-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                              // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['numeros', 'tech', 'fechas', 'horas', 'aula'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
    // GSAP saca de su lugar los nodos de una lámina oculta al medirlos: solo se anima lo que se ve
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };

    /* Fila de opción única (mini preguntas del contenido) */
    function elegirFila(boton, fila, ok) {
        if (fila.classList.contains('bien')) return false;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        return true;
    }

    /* =====================================================
       3.1 CARDINAL Y ORDINAL (tablas de la infografía del OVA anterior)
       ===================================================== */
    const UNIDADES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const DECENAS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    const IRREGULARES = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
    function cardinal(n) {
        if (n < 20) return UNIDADES[n];
        if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? '-' + UNIDADES[n % 10] : '');
        return 'one hundred';
    }
    function ordinal(n) {
        const c = cardinal(n), partes = c.split(/([- ])/), ult = partes.pop();
        const o = IRREGULARES[ult] || (ult.endsWith('y') ? ult.slice(0, -1) + 'ieth' : ult + 'th');
        return partes.join('') + o;
    }
    const sufijo = n => (n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    const numVista = { tipo: 'cardinal', vistos: new Set(), tipos: new Set(['cardinal']) };
    function pintarNumero(hablar) {
        const n = +$('[data-numero]').value, ord = numVista.tipo === 'ordinal';
        const palabra = ord ? ordinal(n) : cardinal(n);
        $('[data-numero-texto]').innerHTML = `<span><b class="marca">${n}${ord ? `<sup>${sufijo(n)}</sup>` : ''}</b> → ${palabra}</span><button type="button" class="oir" data-oir="${palabra}" aria-label="Escuchar">${I('volume-2')}</button>`;
        if (hablar) voz.hablar(palabra, null);
    }
    function moverNumero() {
        numVista.vistos.add($('[data-numero]').value);
        pintarNumero(false);
        revisarNumeros();
    }
    function tocarTipo(boton) {
        numVista.tipo = boton.dataset.tipo; numVista.tipos.add(numVista.tipo);
        $$('[data-tipo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarNumero(true);
        animar($('[data-numero-texto]'), { scale: .9 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
        revisarNumeros(boton);
    }
    function revisarNumeros(boton) {
        if (numVista.vistos.size >= 6 && numVista.tipos.size === 2) abrirMini('numeros');
    }

    /* =====================================================
       3.2 NUMBERS IN TECH (tarjetas y clasificación del OVA anterior)
       ===================================================== */
    const NUM_TECH = [
        { t: '$19.99', l: 'Nineteen dollars and ninety-nine cents (o «nineteen ninety-nine»).' },
        { t: 'version 2.5', l: 'Version two point five.' },
        { t: 'Error 404', l: 'Error four oh four: dígito por dígito. Los códigos redondos, como 500, se leen «five hundred».' },
        { t: '+57 300 123 4567', l: 'Los teléfonos se leen dígito por dígito: three zero zero, one two three…' }
    ];
    const TECH_JUEGO = [{ t: '$49.99', r: 'price' }, { t: 'version 3.0', r: 'version' }, { t: 'Error 500', r: 'error' }, { t: '$9.50', r: 'price' }];
    const techVistas = new Set();
    function pintarTech() {
        $('[data-tarjetas-num]').innerHTML = NUM_TECH.map((n, i) => `<button type="button" data-num-tech="${i}"><b>${n.t}</b><span data-lectura>¿Cómo se lee?</span></button>`).join('');
        $('[data-tech-juego]').innerHTML = TECH_JUEGO.map((f, i) => `<div class="fila-ej" data-fila-tech="${i}"><span>${f.t}</span><div><button type="button" data-tech="price">Price</button><button type="button" data-tech="version">Version</button><button type="button" data-tech="error">Error code</button></div></div>`).join('');
    }
    function verTech(boton) {
        const i = +boton.dataset.numTech;
        $('[data-lectura]', boton).textContent = NUM_TECH[i].l;
        boton.classList.add('oido'); techVistas.add(i);
        voz.hablar(NUM_TECH[i].l.split(/[(:]/)[0], boton);
        revisarTech(boton);
    }
    function elegirTech(boton) {
        const fila = boton.closest('[data-fila-tech]'), f = TECH_JUEGO[+fila.dataset.filaTech];
        const ok = boton.dataset.tech === f.r;
        if (!elegirFila(boton, fila, ok)) return;
        retro('tech', ok, ok ? 'Correct!' : 'Not quite: $ es un precio, version lleva puntos y Error lleva un código.');
        revisarTech(boton);
    }
    function revisarTech(boton) {
        const bien = $$('[data-fila-tech].bien').length;
        if (bien === TECH_JUEGO.length && techVistas.size === NUM_TECH.length) { retro('tech', true, '¡Todo clasificado! Ya lees precios, versiones y códigos de error.'); descubrir('tech', boton); }
        else if (bien === TECH_JUEGO.length) retro('tech', true, `¡Bien clasificado! Abre las ${NUM_TECH.length - techVistas.size} tarjetas que faltan.`);
    }

    /* =====================================================
       3.3 DATES (how to say dates + American vs British + ISO)
       ===================================================== */
    const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const DIAS_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const fechasVistas = new Set();
    let isoBien = false;
    const dos = n => String(n).padStart(2, '0');
    function fraseFecha() { const d = +$('[data-dia]').value, m = +$('[data-mes]').value; return `The ${ordinal(d)} of ${MESES[m]}, two thousand twenty-six`; }
    function pintarFechas() {
        $('[data-dia]').innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}"${i === 4 ? ' selected' : ''}>${i + 1}</option>`).join('');
        $('[data-mes]').innerHTML = MESES.map((m, i) => `<option value="${i}"${i === 3 ? ' selected' : ''}>${m}</option>`).join('');
        actualizarFecha(false);
    }
    function actualizarFecha(cambio) {
        const m = +$('[data-mes]').value, dSel = $('[data-dia]');
        if (+dSel.value > DIAS_MES[m]) dSel.value = String(DIAS_MES[m]);
        const d = +dSel.value;
        $('[data-fecha-dicha]').innerHTML = `The <b class="marca">${ordinal(d)}</b> of <b>${MESES[m]}</b>, two thousand twenty-six`;
        $('[data-fecha-formatos]').innerHTML = [
            ['Reino Unido y Colombia', 'día/mes/año', `${dos(d)}/${dos(m + 1)}/2026`],
            ['Estados Unidos', 'mes/día/año', `${dos(m + 1)}/${dos(d)}/2026`],
            ['ISO (código)', 'año-mes-día', `2026-${dos(m + 1)}-${dos(d)}`]
        ].map(([p, f, v]) => `<li><small>${p} · ${f}</small><b>${v}</b></li>`).join('');
        if (cambio) { fechasVistas.add(`${d}-${m}`); revisarFechas($('[data-fecha-dicha]')); }
    }
    function elegirIso(boton) {
        const ok = boton.dataset.iso === '0';
        if (!elegirFila(boton, boton.closest('[data-fila-iso]'), ok)) return;
        if (ok) isoBien = true;
        retro('fechas', ok, ok ? 'Correct! El formato ISO siempre es año-mes-día, en cualquier país.' : 'ISO no depende del país: siempre es YYYY-MM-DD (año-mes-día).');
        revisarFechas(boton);
    }
    function revisarFechas(boton) {
        if (isoBien && fechasVistas.size >= 2) descubrir('fechas', boton);
        else if (isoBien) retro('fechas', true, 'Correct! Ahora cambia la fecha en el selector al menos dos veces.');
    }

    /* =====================================================
       3.4 TIME (24-hour time del OVA anterior + My schedule de la infografía)
       ===================================================== */
    const HORAS = [
        { h12: '9:00 a.m.', h24: '09:00', dice: 'nine a.m.', es: 'En la mañana casi no cambia: solo un cero adelante.' },
        { h12: '2:00 p.m.', h24: '14:00', dice: 'two p.m.', es: 'En la tarde suma 12: 2 + 12 = 14.' },
        { h12: '8:30 p.m.', h24: '20:30', dice: 'eight thirty p.m.', es: '8 + 12 = 20.' },
        { h12: '12:00 a.m.', h24: '00:00', dice: 'twelve a.m., midnight', es: 'La medianoche (midnight) es 00:00.' }
    ];
    const HORARIO = [['8:00 a.m.', '08:00', 'Class'], ['10:00 a.m.', '10:00', 'Project'], ['1:00 p.m.', '13:00', 'Break'], ['3:00 p.m.', '15:00', 'Study'], ['5:00 p.m.', '17:00', 'Homework']];
    const horasVistas = new Set();
    let horaBien = false;
    function pintarHoras() {
        $('[data-horas]').innerHTML = HORAS.map((h, i) => `<li><button type="button" data-hora-i="${i}"><b>${h.h12}</b><span data-h24>→ ?</span><small data-es></small></button></li>`).join('');
        $('[data-mi-horario]').innerHTML = HORARIO.map(([a, b, c]) => `<li><b>${a}</b><span>${b}</span><em>${c}</em></li>`).join('');
    }
    function verHora(boton) {
        const i = +boton.dataset.horaI, h = HORAS[i];
        $('[data-h24]', boton).textContent = `→ ${h.h24}`;
        $('[data-es]', boton).textContent = h.es;
        boton.classList.add('oido'); horasVistas.add(i);
        voz.hablar(h.dice, boton);
        revisarHoras(boton);
    }
    function elegirHora(boton) {
        const ok = boton.dataset.hora === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-hora]'), ok)) return;
        if (ok) horaBien = true;
        retro('horas', ok, ok ? 'Correct! 20 − 12 = 8: son las 8:00 p.m.' : 'Si la hora es mayor que 12, réstale 12 y agrega p.m.');
        revisarHoras(boton);
    }
    function revisarHoras(boton) {
        if (horaBien && horasVistas.size === HORAS.length) descubrir('horas', boton);
        else if (horaBien) retro('horas', true, `Correct! Abre las ${HORAS.length - horasVistas.size} tarjetas de hora que faltan.`);
    }

    /* =====================================================
       3.5 CLASSROOM EXPRESSIONS (las 8 de la infografía + 5 del OVA anterior)
       ===================================================== */
    const AULA = [
        ['Can I ask a question?', 'para pedir permiso de preguntar'],
        ['Can you repeat that, please?', 'para pedir que repitan'],
        ['Can you spell that, please?', 'para pedir que deletreen una palabra'],
        ['I don\'t understand.', 'para expresar una dificultad'],
        ['I have a question.', 'para avisar al docente que tienes una pregunta'],
        ['Could you explain that, please?', 'para pedir una aclaración'],
        ['Can I go to the bathroom?', 'para pedir permiso de salir'],
        ['Here you are.', 'para entregar algo'],
        ['I\'m sorry I\'m late.', 'para disculparte por llegar tarde'],
        ['Can I turn in my assignment tomorrow?', 'para pedir un día más para entregar la tarea'],
        ['Excuse me, may I sit here?', 'para pedir permiso de sentarte, con cortesía'],
        ['I need more time, please.', 'para pedir más tiempo en un examen o actividad'],
        ['Sorry, I didn\'t catch that.', 'para decir que no escuchaste o no entendiste']
    ];
    const aulaOida = new Set();
    function pintarAula() {
        $('[data-aula]').innerHTML = AULA.map(([t], i) => `<button type="button" data-aula-i="${i}">${t}</button>`).join('');
    }
    function oirAula(boton) {
        const i = +boton.dataset.aulaI, [t, uso] = AULA[i];
        aulaOida.add(i); boton.classList.add('oido');
        $('[data-aula-uso]').innerHTML = `<b>${t}</b> · Se usa ${uso}.`;
        voz.hablar(t, boton);
        if (aulaOida.size >= 10) abrirMini('aula');
    }

    /* =====================================================
       MISIÓN 1: el motor resuelve los casos; aquí se suma la
       explicación de cada situación (data-porque)
       ===================================================== */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'); if (!b) return;
        const caso = b.closest('.m3-caso'), id = b.closest('[data-mision-casos]').dataset.misionCasos;
        setTimeout(() => {
            const r = $(`[data-retro="${id}"]`);
            if (r && caso.dataset.porque && b.classList.contains('ok')) r.insertAdjacentHTML('beforeend', ` <span class="porque">${I('lightbulb')} ${caso.dataset.porque}</span>`);
        }, 0);
    });

    /* Lectura de horas y duraciones escritas por el estudiante */
    function minutosHora(t) {
        const m = normalizar(t).replace(/\s|a\.?m\.?|p\.?m\.?/g, '').match(/^(\d{1,2})[:.](\d{2})$/);
        if (!m) return null;
        return (+m[1] % 12) * 60 + +m[2];
    }
    function minutosDuracion(t) {
        const v = normalizar(t).replace(/\band\b/g, ' ');
        if (/^half an hour$/.test(v.trim())) return 30;
        const h = v.match(/(\d+)\s*(h|hr|hrs|hour|hours)\b/), m = v.match(/(\d+)\s*(m|min|mins|minute|minutes)\b/);
        if (!h && !m) return null;
        return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
    }

    /* =====================================================
       MISIÓN 2: Scheduling time (actividades 1 y 2 del OVA anterior)
       ===================================================== */
    const TRENES = [
        { n: 'Stephanie\'s bus', filas: [['University of Córdoba', '12:30'], ['City Park', '12:40'], ['Shopping Center', '1:00'], ['Main Market', '1:25'], ['Bus Terminal', { h: 0, r: '1:45' }]] },
        { n: 'Sarah\'s bus', filas: [['University of Córdoba', '1:00'], ['City Park', { h: 2, r: '1:10' }], ['Shopping Center', { h: 3, r: '1:30' }], ['Main Market', { h: 4, r: '1:55' }], ['Bus Terminal', '2:15']] }
    ];
    const RESP_M2 = { 0: '1:45', 1: 'after', 2: '1:10', 3: '1:30', 4: '1:55' };
    function pintarTrenes() {
        const hecho = !!estado.misiones.m2;
        const celda = c => typeof c === 'string' ? c : `<input type="text" data-hueco="${c.h}" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Hora de llegada"${hecho ? ` value="${c.r}" disabled` : ''}>`;
        $('[data-trenes]').innerHTML = TRENES.map((t, k) => `<div class="tren"><p class="mini-titulo">${I('timer')} ${t.n}</p><table><thead><tr><th>Stop</th><th>Time</th></tr></thead><tbody>${t.filas.map(([s, c]) => `<tr><td>${s}</td><td>${celda(c)}</td></tr>`).join('')}</tbody></table>${k === 0 ? `<label class="antes-despues">Will she get there before or after 1:25? <input type="text" data-hueco="1" autocomplete="off" spellcheck="false" aria-label="Before o after"${hecho ? ' value="after" disabled' : ''}></label>` : ''}</div>`).join('');
        if (hecho) { $$('[data-hueco]').forEach(i => i.classList.add('bien')); retro('m2', true, 'Misión completada: los dos horarios están completos.'); }
    }
    function comprobarHuecos(boton) {
        if (estado.misiones.m2) return;
        let bien = 0, pista = '';
        Object.entries(RESP_M2).forEach(([k, r]) => {
            const inp = $(`[data-hueco="${k}"]`), v = inp.value.trim();
            const ok = k === '1' ? /^after\b/.test(normalizar(v)) : minutosHora(v) !== null && minutosHora(v) === minutosHora(r);
            inp.classList.toggle('bien', ok); inp.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = k === '0' ? '12:30 + 1 hour and 15 minutes = ?' : k === '1' ? 'Compara 1:45 con 1:25: ¿before o after?' : 'El bus de Sarah sale 30 minutos después: suma 30 minutos a cada hora de Stephanie.';
        });
        const total = Object.keys(RESP_M2).length;
        if (bien === total) {
            $$('[data-hueco]').forEach(inp => { inp.disabled = true; });
            const nueva = completarMision('m2', 'horario', 30, boton);
            retro('m2', true, nueva ? '¡Horarios completos! Stephanie llega a la 1:45, después de la 1:25.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de ${total}. ${pista || 'Completa todos los espacios (ej: 1:10).'}`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: Spending time (actividad 3 del OVA anterior)
       Celda: texto fijo o { r, tipo: 'hora' | 'dur' }
       ===================================================== */
    const TIEMPO = [
        ['Eats breakfast', '8:30', '9:00', { r: '30 minutes', tipo: 'dur' }],
        ['Takes a shower', '9:00', '9:30', { r: '30 minutes', tipo: 'dur' }],
        ['Gets dressed', { r: '9:30', tipo: 'hora' }, '10:00', '30 minutes'],
        ['Watches TV', '10:00', '11:15', { r: '1 hour 15 minutes', tipo: 'dur' }],
        ['Reads', '11:15', '12:00', { r: '45 minutes', tipo: 'dur' }],
        ['Uses her computer', '12:00', { r: '12:30', tipo: 'hora' }, '30 minutes'],
        ['Eats lunch and plays games', { r: '12:30', tipo: 'hora' }, '3:30', '3 hours'],
        ['Visits Stephanie', '3:30', '4:00', { r: '30 minutes', tipo: 'dur' }],
        ['Swims', '4:00', '6:00', { r: '2 hours', tipo: 'dur' }]
    ];
    const clavePaso1 = 'ova-numbers-dates-schedules-tiempo';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarTiempo() {
        const hecho = paso1Hecho() || !!estado.misiones.m3;
        let n = 0;
        const celda = c => {
            if (typeof c === 'string') return `<td>${c}</td>`;
            const i = n++;
            return `<td><input type="text" data-t="${i}" autocomplete="off" spellcheck="false" aria-label="${c.tipo === 'hora' ? 'Hora' : 'Tiempo empleado'}" placeholder="${c.tipo === 'hora' ? '0:00' : '… minutes'}"${hecho ? ` value="${c.r}" disabled class="bien"` : ''}></td>`;
        };
        $('[data-tiempo]').innerHTML = `<table><thead><tr><th>Activity</th><th>Starts</th><th>Ends</th><th>Time spent</th></tr></thead><tbody>${TIEMPO.map(f => `<tr><td>${f[0]}</td>${f.slice(1).map(celda).join('')}</tr>`).join('')}</tbody></table>`;
        if (hecho) retro('tiempo', true, 'Paso 1 completo. Sigue con el paso 2: tu horario.');
    }
    function comprobarTiempo() {
        const huecos = TIEMPO.flatMap(f => f.slice(1).filter(c => typeof c !== 'string'));
        let bien = 0, pista = '';
        huecos.forEach((c, i) => {
            const inp = $(`[data-t="${i}"]`), v = inp.value.trim();
            const ok = c.tipo === 'hora' ? minutosHora(v) !== null && minutosHora(v) === minutosHora(c.r) : minutosDuracion(v) === minutosDuracion(c.r);
            inp.classList.toggle('bien', ok); inp.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = c.tipo === 'hora' ? 'Escribe una hora con dos puntos, como 9:30.' : (minutosDuracion(v) === null ? 'Escribe la duración con palabras: 45 minutes, 1 hour 15 minutes, 2 hours.' : 'Cuenta de nuevo el tiempo entre la hora de inicio y la de fin.');
        });
        if (bien === huecos.length) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            $$('[data-t]').forEach(i => { i.disabled = true; });
            retro('tiempo', true, '¡Tabla completa! Sigue con el paso 2: tu horario.');
        } else retro('tiempo', false, `Tienes ${bien} de ${huecos.length}. ${pista || 'Completa todos los espacios.'}`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: my schedule
       ===================================================== */
    const claveTexto = 'ova-numbers-dates-schedules-texto';
    const DIAS_RE = /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/g;
    const MESES_RE = 'january|february|march|april|may|june|july|august|september|october|november|december';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3);
        const horas = (v.match(/\b\d{1,2}(:\d{2})?\s*(a\.?m\.?|p\.?m\.?|o'clock)|\b\d{1,2}:\d{2}\b/g) || []).length;
        const dias = new Set(v.match(DIAS_RE) || []).size;
        const fecha = new RegExp(`\\bthe \\w+(-\\w+)? of (${MESES_RE})\\b|\\b(${MESES_RE}) \\d{1,2}(st|nd|rd|th)\\b|\\bthe \\d{1,2}(st|nd|rd|th) of (${MESES_RE})\\b`).test(v) ? 1 : 0;
        const aula = /\b(can i ask a question|can you repeat|can you spell|i don't understand|i have a question|could you explain|can i go to the bathroom|here you are|i was late|i'm late|i am late|can i turn in|may i sit|i need more time|i didn't catch that)\b/.test(v) ? 1 : 0;
        const r = { oraciones: [frases.length, 5], horas: [horas, 3], dias: [dias, 2], fecha: [fecha, 1], aula: [aula, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(t) {
        const v = normalizar(t);
        let m;
        if ((m = t.match(new RegExp(`\\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|${MESES_RE.replace('may|', '')})\\b`)))) return `Los días y los meses van con mayúscula: «${m[1]}» → ${m[1][0].toUpperCase()}${m[1].slice(1)}.`;
        if ((m = v.match(/\b(in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/))) return `Con los días va «on»: on ${m[2][0].toUpperCase()}${m[2].slice(1)}, no ${m[1]} ${m[2]}.`;
        if ((m = v.match(/\b(in|on) (\d{1,2}(:\d{2})?)\s*(a\.?m|p\.?m|o'clock)?/)) && (m[3] || m[4])) return `Con las horas va «at»: at ${m[2]}, no ${m[1]} ${m[2]}.`;
        if ((m = v.match(/\bat the (morning|afternoon|evening)\b/))) return `Se dice in the ${m[1]}, no at the ${m[1]} (pero sí at night).`;
        if ((m = v.match(new RegExp(`\\bthe (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty)( |-)?\\w* of (${MESES_RE})\\b`))) && !/(first|second|third|th)$/.test(m[0].split(' of ')[0])) return 'En las fechas va el número ordinal: the fifth of April, no the five of April.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), t = $('[data-rutina]').value;
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: la tabla de Sarah (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', horas: 'incluye 3 horas (8:00 a.m., 2:30 p.m.…)', dias: 'nombra 2 días de la semana', fecha: 'escribe una fecha: the fifteenth of May', aula: 'agrega una expresión del aula (Can you repeat that, please?…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(t);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'planner', 40, boton);
        retro('m3', true, nueva ? '¡Horario listo! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-numero]')) return moverNumero();
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    document.addEventListener('change', e => { if (e.target.matches('[data-dia], [data-mes]')) actualizarFecha(true); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Enter') return;
        if (e.target.matches('[data-hueco]')) { e.preventDefault(); comprobarHuecos($('[data-accion="huecos"]')); }
        if (e.target.matches('[data-t]')) { e.preventDefault(); comprobarTiempo(); }
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'How would you correctly read the price «$25.50»?', opciones: ['Twenty-five dollars and fifty cents', 'Two five point five zero', 'Twenty-five o\'clock', 'Two hundred fifty'], correcta: 0,
            bien: 'Correcto: dólares y centavos.', mal: 'Los precios se leen como dólares y centavos: twenty-five dollars and fifty cents.', objetivo: 'o1' },
        { pregunta: 'In the American date format, what does «03/04/2026» mean?', opciones: ['March 4th, 2026', 'April 3rd, 2026', 'The 3rd of April', 'April, 2026 only'], correcta: 0,
            bien: 'Correcto: mes/día/año.', mal: 'En Estados Unidos se escribe mes/día/año: March 4th.', objetivo: 'o1' },
        { pregunta: 'Convert 3:00 p.m. to 24-hour time.', opciones: ['15:00', '03:00', '13:00', '21:00'], correcta: 0,
            bien: 'Correcto: 3 + 12 = 15.', mal: 'En la tarde se suma 12: 3 + 12 = 15:00.', objetivo: 'o1' },
        { pregunta: 'Which classroom expression is used to ask for permission?', opciones: ['Can I go to the bathroom?', 'I have a question.', 'Here you are.', 'I don\'t understand.'], correcta: 0,
            bien: 'Correcto: Can I…? pide permiso.', mal: 'Para pedir permiso usamos Can I…?', objetivo: 'o2' },
        { pregunta: 'What is the seventh month of the year?', opciones: ['July', 'June', 'August', 'September'], correcta: 0,
            bien: 'Correcto: July.', mal: 'Cuenta desde January: el séptimo (seventh) es July.', objetivo: 'o2' },
        { pregunta: 'Which classroom expression would you use if you didn\'t hear what the teacher said?', opciones: ['Can you repeat that, please?', 'Here you are.', 'I have a question.', 'Can I go to the bathroom?'], correcta: 0,
            bien: 'Correcto: pides que repitan.', mal: 'Si no escuchaste, pide: Can you repeat that, please?', objetivo: 'o2' }
    ];

    /* =====================================================
       PREGUNTA DE COMPROBACIÓN: aparece al terminar de explorar una
       lámina; el descubrimiento se gana al responderla bien.
       ===================================================== */
    const MINIS = {
        numeros: { q: 'the ordinal number of «twelve» is…', o: ['twelveth', 'twelve', 'twelfth'], r: 2, di: 'twelve, twelfth',
            bien: 'Correct! twelve → twelfth: la v cambia a f.', mal: 'Es uno de los ordinales irregulares: mira la nota de la lámina.' },
        aula: { q: 'you give your homework to the teacher. You say…', o: ['Here you are.', 'I need more time, please.', 'Excuse me, may I sit here?'], r: 0, di: 'Here you are.',
            bien: 'Correct! Here you are se usa al entregar algo.', mal: 'Estás entregando algo. Busca la expresión que se usa para entregar.' }
    };
    function pintarMinis() {
        Object.entries(MINIS).forEach(([id, m]) => {
            const fila = $(`[data-mini="${id}"]`), hecho = !!estado.descubrimientos[id];
            fila.innerHTML = `<span><b>Quick question:</b> ${m.q}</span><div>${m.o.map((o, k) => `<button type="button" data-mini-op="${k}"${hecho && k === m.r ? ' class="ok"' : ''}>${o}</button>`).join('')}</div>`;
            fila.classList.toggle('bien', hecho); fila.hidden = !hecho;
        });
    }
    function abrirMini(id) {
        const fila = $(`[data-mini="${id}"]`);
        if (!fila.hidden) return;
        fila.hidden = false;
        retro(id, true, 'Ya exploraste la lámina. Responde la pregunta para ganar el descubrimiento.');
    }
    function elegirMini(boton) {
        const fila = boton.closest('[data-mini]'), id = fila.dataset.mini, m = MINIS[id], ok = +boton.dataset.miniOp === m.r;
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        retro(id, ok, ok ? m.bien : m.mal);
        if (ok) { voz.hablar(m.di, null); descubrir(id, boton); }
    }

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.miniOp !== undefined) return elegirMini(b);
        if (b.dataset.tipo !== undefined) return tocarTipo(b);
        if (b.dataset.numTech !== undefined) return verTech(b);
        if (b.dataset.tech !== undefined) return elegirTech(b);
        if (b.hasAttribute('data-oir-fecha')) return voz.hablar(fraseFecha(), b);
        if (b.dataset.iso !== undefined) return elegirIso(b);
        if (b.dataset.horaI !== undefined) return verHora(b);
        if (b.dataset.hora !== undefined) return elegirHora(b);
        if (b.dataset.aulaI !== undefined) return oirAula(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { huecos: comprobarHuecos, tiempo: comprobarTiempo, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarNumero(false); pintarTech(); pintarFechas(); pintarHoras(); pintarAula(); pintarMinis();
            pintarTrenes(); pintarTiempo(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya usas números, fechas, horas y expresiones del aula en inglés.' }
        }
    });
})();
