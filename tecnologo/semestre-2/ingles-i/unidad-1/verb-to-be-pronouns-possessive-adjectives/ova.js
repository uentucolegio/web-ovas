/* =========================================================
   OVA Verb To Be, Pronouns and Possessive Adjectives · Familia Idiomas
   (Inglés I tecnólogo, unidad 1). Migrado del formato anterior: tablas de
   las infografías, estaciones de exploración, actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-verb-to-be-pronouns-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                          // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['tobe', 'reemplazo', 'its', 'paises', 'posesivo'],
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

    /* Fila de opción única: marca ok/mal y devuelve si cambió */
    function elegirFila(boton, fila, ok) {
        if (fila.classList.contains('bien')) return false;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        return true;
    }

    /* =====================================================
       3.1 SUBJECT PRONOUNS + TO BE (tabla de la infografía, ejemplos del equipo tech)
       ===================================================== */
    const PRON = [
        { p: 'I', be: ['am', 'am not', 'Am', '\'m'], c: 'a Software Development student' },
        { p: 'You', be: ['are', 'aren\'t', 'Are', '\'re'], c: 'my project partner' },
        { p: 'He', be: ['is', 'isn\'t', 'Is', '\'s'], c: 'the backend developer' },
        { p: 'She', be: ['is', 'isn\'t', 'Is', '\'s'], c: 'the UX designer' },
        { p: 'It', be: ['is', 'isn\'t', 'Is', '\'s'], c: 'a bug in the login form' },
        { p: 'We', be: ['are', 'aren\'t', 'Are', '\'re'], c: 'classmates' },
        { p: 'They', be: ['are', 'aren\'t', 'Are', '\'re'], c: 'from Canada' }
    ];
    const FORMAS_BE = [
        { n: 'Afirmativa', r: 'Sujeto + am / is / are' },
        { n: 'Negativa', r: 'Sujeto + am not / isn\'t / aren\'t' },
        { n: 'Pregunta', r: 'Am / Is / Are + sujeto…?' },
        { n: 'Contracción', r: 'I\'m · you\'re · he\'s · she\'s · it\'s · we\'re · they\'re' }
    ];
    const be = { p: 0, f: 0, pron: new Set([0]), formas: new Set([0]) };
    function partesBe() {
        const x = PRON[be.p], f = be.f;
        if (f === 2) return [[x.be[2], 'aux'], [x.p === 'I' ? 'I' : x.p.toLowerCase(), ''], [x.c + '?', '']];
        if (f === 3) return [[x.p + x.be[3], 'aux'], [x.c + '.', '']];
        return [[x.p, ''], [x.be[f], 'aux'], [x.c + '.', '']];
    }
    function pintarBe(animarlo) {
        $('[data-pronombres]').innerHTML = PRON.map((x, i) => `<button type="button" data-pron="${i}" aria-pressed="${i === be.p}">${x.p}</button>`).join('');
        $('[data-formas-be]').innerHTML = FORMAS_BE.map((f, i) => `<button type="button" data-forma-be="${i}" aria-pressed="${i === be.f}">${f.n}</button>`).join('');
        const t = partesBe().map(([w]) => w).join(' ');
        $('[data-oracion-be]').innerHTML = partesBe().map(([w, c]) => `<span class="palabra ${c}">${w}</span>`).join('') + `<button type="button" class="oir" data-oir="${t.replace(/"/g, '&quot;')}" aria-label="Escuchar">${I('volume-2')}</button>`;
        $('[data-regla-be]').textContent = FORMAS_BE[be.f].r;
        if (animarlo) animar($$('[data-oracion-be] .aux'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function tocarBe(boton) {
        if (boton.dataset.pron !== undefined) { be.p = +boton.dataset.pron; be.pron.add(be.p); }
        else { be.f = +boton.dataset.formaBe; be.formas.add(be.f); }
        pintarBe(true);
        voz.hablar(partesBe().map(([w]) => w).join(' '), null);
        if (be.pron.size === PRON.length && be.formas.size === FORMAS_BE.length) abrirMini('tobe');
    }

    /* =====================================================
       JUEGOS DE CLASIFICACIÓN DEL CONTENIDO (estaciones del OVA anterior)
       ===================================================== */
    const JUEGOS = {
        reemplazo: { ops: [['he', 'He'], ['she', 'She'], ['it', 'It'], ['they', 'They']], filas: [
            { t: 'the QA tester (a woman)', r: 'she', s: 'She is the QA tester.' }, { t: 'the server', r: 'it', s: 'It is the server.' },
            { t: 'my two teammates', r: 'they', s: 'They are my teammates.' }, { t: 'the project manager (a man)', r: 'he', s: 'He is the project manager.' },
            { t: 'the new app', r: 'it', s: 'It is new.' }, { t: 'Laura and Juan', r: 'they', s: 'They are developers.' }],
            mal: 'Piensa: ¿es un hombre, una mujer, una cosa o varias personas?', fin: '¡Todo bien! Ya reemplazas cualquier sujeto por su pronombre.' },
        its: { ops: [['its', 'its'], ['its2', 'it\'s']], filas: [
            { t: '___ a great app.', r: 'its2', s: 'It\'s a great app.' }, { t: 'The app lost ___ connection.', r: 'its', s: 'The app lost its connection.' },
            { t: '___ been updated twice this week.', r: 'its2', s: 'It\'s been updated twice this week.' }, { t: 'The team fixed ___ main bug.', r: 'its', s: 'The team fixed its main bug.' }],
            mal: 'Prueba a decir «it is» o «it has»: si tiene sentido, lleva apóstrofe.', fin: '¡Cuatro de cuatro! Ya no confundes its con it\'s.', extra: () => itsVistas.size === 2, faltaExtra: 'Abre las dos tarjetas de arriba.' },
        posesivo: { ops: [['adjetivo', 'Adjective'], ['pronombre', 'Pronoun']], filas: [
            { t: 'This is my laptop.', r: 'adjetivo' }, { t: 'This laptop is mine.', r: 'pronombre' },
            { t: 'Her project is amazing.', r: 'adjetivo' }, { t: 'This project is hers.', r: 'pronombre' }],
            mal: 'Si va antes de un sustantivo es adjective; si lo reemplaza, pronoun.', fin: '¡Muy bien! Distingues my de mine.', extra: () => posVistos.size >= 5, faltaExtra: 'Abre al menos 5 pares de arriba.' }
    };
    function pintarJuegos() {
        Object.entries(JUEGOS).forEach(([k, j]) => {
            $(`[data-juego="${k}"]`).innerHTML = j.filas.map((f, i) => `<div class="fila-ej" data-fila-juego="${k}-${i}"><span>${f.t}</span><div>${j.ops.map(([id, n]) => `<button type="button" data-elige="${id}">${n}</button>`).join('')}</div></div>`).join('');
        });
    }
    function elegirJuego(boton) {
        const fila = boton.closest('[data-fila-juego]'), [k, i] = fila.dataset.filaJuego.split('-'), j = JUEGOS[k], f = j.filas[+i];
        const ok = boton.dataset.elige === f.r;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok && f.s) voz.hablar(f.s, null);
        retro(k, ok, ok ? 'Correct!' : `Not quite. ${j.mal}`);
        revisarJuego(k, boton);
    }
    function revisarJuego(k, boton) {
        const j = JUEGOS[k], todo = $$(`[data-juego="${k}"] .fila-ej.bien`).length === j.filas.length;
        if (!todo) return;
        if (j.extra && !j.extra()) { retro(k, true, `Correct! ${j.faltaExtra}`); return; }
        retro(k, true, j.fin); descubrir(k, boton);
    }

    /* 3.3 its / it's: tarjetas */
    const ITS = [
        { t: 'it\'s = it is / it has', e: '«It\'s raining.» (it is) · «It\'s been a long day.» (it has)' },
        { t: 'its = possessive adjective', e: '«The laptop lost its charger.» (el cargador pertenece al portátil)' }
    ];
    const itsVistas = new Set();
    function pintarIts() {
        $('[data-its-tarjetas]').innerHTML = ITS.map((x, i) => `<button type="button" data-its-t="${i}"><b>${x.t}</b><span data-ej>Toca para ver el ejemplo</span></button>`).join('');
    }
    function verIts(boton) {
        const i = +boton.dataset.itsT;
        $('[data-ej]', boton).textContent = ITS[i].e; boton.classList.add('oido'); itsVistas.add(i);
        voz.hablar(ITS[i].e.replace(/\(.*?\)/g, '').replace(/[«»·]/g, ' '), boton);
        revisarJuego('its', boton);
    }

    /* 3.4 Nationalities */
    const PAISES = [
        ['Colombia', 'Colombian', 'He is Colombian.'], ['Canada', 'Canadian', 'She is Canadian.'], ['Brazil', 'Brazilian', 'They are Brazilian.'],
        ['the United States', 'American', 'We are American.'], ['India', 'Indian', 'He is Indian.'], ['Mexico', 'Mexican', 'I am Mexican.']
    ];
    const paisesVistos = new Set();
    let nacBien = false;
    function pintarPaises() {
        $('[data-paises]').innerHTML = PAISES.map(([p], i) => `<button type="button" data-pais="${i}"><b>${p}</b><span data-nac-txt>?</span><small data-ej></small></button>`).join('');
    }
    function verPais(boton) {
        const i = +boton.dataset.pais, [p, n, e] = PAISES[i];
        $('[data-nac-txt]', boton).textContent = n; $('[data-ej]', boton).textContent = e;
        boton.classList.add('oido'); paisesVistos.add(i);
        voz.hablar(`${p}. ${n}. ${e}`, boton);
        revisarPaises(boton);
    }
    function elegirNac(boton) {
        const ok = boton.dataset.nac === '0';
        if (!elegirFila(boton, boton.closest('[data-fila-nac]'), ok)) return;
        if (ok) { nacBien = true; voz.hablar('She is from Brazil. She is Brazilian.', null); }
        retro('paises', ok, ok ? 'Correct! Con she va is: She is from Brazil. She is Brazilian.' : 'Con she siempre va is.');
        revisarPaises(boton);
    }
    function revisarPaises(boton) {
        if (nacBien && paisesVistos.size >= 5) { retro('paises', true, '¡Excelente! Ya dices de dónde es alguien y su nacionalidad.'); descubrir('paises', boton); }
        else if (nacBien) retro('paises', true, `Correct! Abre ${5 - paisesVistos.size} país${5 - paisesVistos.size === 1 ? '' : 'es'} más.`);
    }

    /* 3.5 Possessive adjectives y pronouns (infografía + estación del OVA anterior) */
    const POS = [
        ['I', 'my', 'mine', 'This is my laptop.', 'This laptop is mine.'], ['you', 'your', 'yours', 'Is this your notebook?', 'Is this notebook yours?'],
        ['he', 'his', 'his', 'This is his phone.', 'This phone is his.'], ['she', 'her', 'hers', 'This is her phone.', 'This phone is hers.'],
        ['it', 'its', '—', 'The app has its own logo.', '(its casi no se usa como pronombre)'], ['we', 'our', 'ours', 'This is our project.', 'This project is ours.'],
        ['they', 'their', 'theirs', 'This is their code.', 'This code is theirs.']
    ];
    const posVistos = new Set();
    function pintarPosesivos() {
        $('[data-posesivos]').innerHTML = POS.map(([s, a, p], i) => `<button type="button" data-pos="${i}"><small>${s}</small><b>${a}</b><em>${p}</em><span data-ej></span></button>`).join('');
    }
    function verPosesivo(boton) {
        const i = +boton.dataset.pos, x = POS[i];
        $('[data-ej]', boton).innerHTML = `${x[3]}<br>${x[4]}`; boton.classList.add('oido'); posVistos.add(i);
        voz.hablar(`${x[3]} ${x[4].startsWith('(') ? '' : x[4]}`, boton);
        revisarJuego('posesivo', boton);
    }

    /* =====================================================
       MISIONES 1 Y 3 · PASO 1: huecos escritos (actividades 1 y 3 del OVA anterior)
       ===================================================== */
    const PRONOMBRES = [
        ['___ is from England.', 'John', 'he'], ['___ is in Lorica.', 'Mary', 'she'], ['___ are married.', 'Adam and Anna', 'they'],
        ['___ is at home.', 'Bill', 'he'], ['___ is at school.', 'Donna', 'she'], ['___ are at work.', 'The teachers', 'they'],
        ['___ is small.', 'This apartment', 'it'], ['___ are at school.', 'The students', 'they'], ['___ is on the desk.', 'The book', 'it'],
        ['___ are on the table.', 'The books', 'they'], ['___ is open.', 'The door', 'it'], ['___ are in the lab.', 'Ana and I', 'we']
    ];
    const POSESIVOS_M3 = [
        ['I\'m looking for ___ notebook.', 'my'], ['She loves ___ new phone.', 'her'], ['He left ___ keys on the table.', 'his'],
        ['The app has ___ own logo.', 'its'], ['We are going to visit ___ grandparents.', 'our'], ['They took ___ umbrellas.', 'their'],
        ['Ana, is this ___ book?', 'your'], ['Carlos has a new car. That is ___ car.', 'his'], ['Students, don\'t forget ___ homework.', 'your'],
        ['The children are in ___ classroom.', 'their']
    ];
    const clavePaso1 = 'ova-verb-to-be-pronouns-posesivos';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarHuecos(tipo, lista, hecho) {
        $(`[data-huecos="${tipo}"]`).innerHTML = lista.map((h, i) => {
            const [antes, despues] = h[0].split('___'), r = h[h.length - 1];
            const valor = antes.trim() ? r : r[0].toUpperCase() + r.slice(1);
            return `<label class="fila-ej${hecho ? ' bien' : ''}" data-fila-hueco="${tipo}-${i}"><span>${i + 1}. ${antes}<input type="text" data-hueco="${tipo}-${i}" autocomplete="off" spellcheck="false" aria-label="Espacio ${i + 1}"${hecho ? ` value="${valor}" disabled` : ''}>${despues}${h.length === 3 ? ` <small class="pista-micro">(${h[1]})</small>` : ''}</span></label>`;
        }).join('');
    }
    function comprobarLista(tipo, lista) {
        let bien = 0, pista = '';
        lista.forEach((h, i) => {
            const inp = $(`[data-hueco="${tipo}-${i}"]`), v = normalizar(inp.value).replace(/[.!?,]/g, '').trim();
            const ok = v === h[h.length - 1];
            const fila = inp.closest('[data-fila-hueco]');
            fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = tipo === 'pron' ? `«${h[1]}»: ${/ and |s$/.test(h[1]) ? (/\bI\b/.test(h[1]) ? 'si te incluye a ti, es we' : 'son varios: they') : '¿hombre, mujer o cosa?'}` : `Fíjate en el sujeto de la oración número ${i + 1}.`;
        });
        return [bien, pista];
    }
    function comprobarPronombres(boton) {
        if (estado.misiones.m1) return;
        const [bien, pista] = comprobarLista('pron', PRONOMBRES);
        if (bien === PRONOMBRES.length) {
            $$('[data-hueco^="pron-"]').forEach(i => { i.disabled = true; });
            const nueva = completarMision('m1', 'pronombres', 30, boton);
            retro('m1', true, nueva ? '¡Doce de doce! Ya reemplazas sujetos por pronombres.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `Tienes ${bien} de ${PRONOMBRES.length}. ${pista || 'Completa todos los espacios.'}`);
    }
    function comprobarPosesivos() {
        if (paso1Hecho() || estado.misiones.m3) return;
        const [bien, pista] = comprobarLista('pos', POSESIVOS_M3);
        if (bien === POSESIVOS_M3.length) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            $$('[data-hueco^="pos-"]').forEach(i => { i.disabled = true; });
            retro('posesivos', true, '¡Diez de diez! Sigue con el paso 2: tu perfil.');
        } else retro('posesivos', false, `Tienes ${bien} de ${POSESIVOS_M3.length}. ${pista || 'Completa todos los espacios.'}`);
    }

    /* =====================================================
       MISIÓN 2: am, is or are? (actividad 2 del OVA anterior)
       ===================================================== */
    const BE_M2 = [
        ['Mark ___ from the United States.', 'is'], ['Rita ___ in Cereté.', 'is'], ['Charlie and Sue ___ married.', 'are'], ['I ___ at work.', 'am'],
        ['She ___ at home.', 'is'], ['They ___ at work.', 'are'], ['This house ___ small.', 'is'], ['The teachers ___ at school.', 'are'],
        ['She ___ in the classroom.', 'is'], ['The pen ___ on the desk.', 'is'], ['The flowers ___ on the table.', 'are'], ['They ___ from Honduras.', 'are'],
        ['The door ___ closed.', 'is'], ['I ___ at home.', 'am']
    ];
    function pintarBeM2() {
        const hecho = !!estado.misiones.m2;
        $('[data-be-juego]').innerHTML = BE_M2.map(([t, r], i) => `<div class="fila-ej${hecho ? ' bien' : ''}" data-fila-be="${i}"><span>${i + 1}. ${t.replace('___', `<b class="hueco-be" data-hueco-be>${hecho ? r : '___'}</b>`)}</span><div>${['am', 'is', 'are'].map(o => `<button type="button" data-be="${o}"${hecho && o === r ? ' class="ok"' : ''}>${o}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('m2', true, 'Misión completada: las 14 oraciones están bien.');
    }
    function elegirBe(boton) {
        const fila = boton.closest('[data-fila-be]'), [t, r] = BE_M2[+fila.dataset.filaBe];
        const ok = boton.dataset.be === r;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) { $('[data-hueco-be]', fila).textContent = r; voz.hablar(t.replace('___', r), null); }
        const bien = $$('[data-fila-be].bien').length;
        if (bien === BE_M2.length) {
            const nueva = completarMision('m2', 'tobe', 30, boton);
            retro('m2', true, nueva ? '¡Catorce de catorce! Ya dominas am, is y are.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', ok, ok ? `Correct! Llevas ${bien} de ${BE_M2.length}.` : 'Not quite. I → am · he, she, it o una cosa → is · you, we, they o varias cosas → are.');
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: a tech profile (perfil de Sara del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-verb-to-be-pronouns-texto';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3);
        const usosBe = (v.match(/\b(am|is|are|isn't|aren't)\b|\b(i'm|you're|he's|she's|it's|we're|they're)\b/g) || []).length;
        const pron = new Set((v.match(/\b(i|you|he|she|it|we|they)\b|\b(i|you|he|she|it|we|they)'(m|re|s)\b/g) || []).map(p => p.replace(/'.*/, ''))).size;
        const pos = (v.match(/\b(my|your|his|her|its|our|their)\b/g) || []).length;
        const r = { oraciones: [frases.length, 5], be: [usosBe, 5], pronombres: [pron, 3], posesivos: [pos, 2] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        let m;
        // «Carlos and I are…» es correcto: con and solo se marca «and I is»
        if ((m = v.match(/(^|[.!?,]\s*|\b(?:but|and(?= i is)) )i (is|are)\b/))) return `Con «I» va «am»: I am, no I ${m[2]}.`;
        if ((m = v.match(/(?<!\band )\b(he|she|it) (am|are)\b/))) return `Con ${m[1]} va «is»: ${m[1]} is, no ${m[1]} ${m[2]}.`;
        if ((m = v.match(/\b(we|they) (am|is)\b/))) return `Con ${m[1]} va «are»: ${m[1]} are, no ${m[1]} ${m[2]}.`;
        if (/\b(he|she|i) (have|has) \d+ years\b/.test(v)) return 'La edad se dice con be: She is 20 years old.';
        if ((m = v.match(/\b(lost|fixed|in|on|with|of|has|have|changed|updated) it's\b/))) return `Aquí va el posesivo «its» (sin apóstrofe): ${m[1]} its…`;
        if ((m = v.match(/\bfrom (colombian|canadian|brazilian|american|indian|mexican|spanish|peruvian|venezuelan)\b/))) return `Después de «from» va el país, no la nacionalidad: from Colombia / I am Colombian (no from ${m[1][0].toUpperCase()}${m[1].slice(1)}).`;
        if (/\bmy name are\b/.test(v)) return 'My name es singular: My name is…';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: los possessive adjectives (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', be: 'usa am / is / are al menos 5 veces', pronombres: 'usa 3 pronombres distintos (I, she, they…)', posesivos: 'usa 2 possessive adjectives (my, her, their…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'perfil', 40, boton);
        retro('m3', true, nueva ? '¡Perfil listo! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || !e.target.matches('[data-hueco]')) return;
        e.preventDefault();
        if (e.target.dataset.hueco.startsWith('pron')) comprobarPronombres($('[data-accion="pronombres"]'));
        else comprobarPosesivos();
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
        { pregunta: 'Which subject pronoun replaces «Adam and Anna»?', opciones: ['They', 'He', 'She', 'It'], correcta: 0,
            bien: 'Correcto: dos personas → they.', mal: 'Dos o más personas se reemplazan con they.', objetivo: 'o1' },
        { pregunta: '«The laptop is on the table. ___ is new.» Complete with the correct pronoun.', opciones: ['It', 'He', 'She', 'They'], correcta: 0,
            bien: 'Correcto: una cosa → it.', mal: 'Una cosa se reemplaza con it.', objetivo: 'o1' },
        { pregunta: 'Which is correct: «The cat is licking ___ paw.»', opciones: ['its', 'it\'s', 'their', 'it'], correcta: 0,
            bien: 'Correcto: its es posesivo.', mal: 'La pata le pertenece al gato: posesivo its, sin apóstrofe.', objetivo: 'o1' },
        { pregunta: 'Complete: «___ from Canada.» (I)', opciones: ['I am', 'I is', 'I are', 'I be'], correcta: 0,
            bien: 'Correcto: I am.', mal: 'Con I siempre va am: I am from Canada.', objetivo: 'o2' },
        { pregunta: 'Which sentence uses a possessive PRONOUN correctly?', opciones: ['This laptop is mine.', 'This is my laptop.', 'My laptop is new.', 'I have my laptop.'], correcta: 0,
            bien: 'Correcto: mine reemplaza al sustantivo.', mal: 'El pronombre reemplaza al sustantivo: This laptop is mine.', objetivo: 'o1' },
        { pregunta: '«He ___ a software developer.»', opciones: ['is', 'am', 'are', 'be'], correcta: 0,
            bien: 'Correcto: he is.', mal: 'Con he, she, it va is.', objetivo: 'o2' }
    ];

    /* =====================================================
       PREGUNTA DE COMPROBACIÓN: aparece al terminar de explorar una
       lámina; el descubrimiento se gana al responderla bien.
       ===================================================== */
    const MINIS = {
        tobe: { q: '«My classmates ___ from Montería.»', o: ['is', 'are', 'am'], r: 1, di: 'My classmates are from Montería.',
            bien: 'Correct! My classmates = they, y con they va are.', mal: 'My classmates son varias personas: ¿qué pronombre las reemplaza?' }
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
        if (b.dataset.pron !== undefined || b.dataset.formaBe !== undefined) return tocarBe(b);
        if (b.dataset.elige !== undefined) return elegirJuego(b);
        if (b.dataset.itsT !== undefined) return verIts(b);
        if (b.dataset.pais !== undefined) return verPais(b);
        if (b.dataset.nac !== undefined) return elegirNac(b);
        if (b.dataset.pos !== undefined) return verPosesivo(b);
        if (b.dataset.be !== undefined) return elegirBe(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { pronombres: comprobarPronombres, posesivos: comprobarPosesivos, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarBe(false); pintarJuegos(); pintarIts(); pintarPaises(); pintarPosesivos(); pintarMinis();
            pintarHuecos('pron', PRONOMBRES, !!estado.misiones.m1);
            if (estado.misiones.m1) retro('m1', true, 'Misión completada: los doce pronombres están bien.');
            pintarBeM2();
            const p1 = paso1Hecho() || !!estado.misiones.m3;
            pintarHuecos('pos', POSESIVOS_M3, p1);
            if (p1) retro('posesivos', true, 'Paso 1 completo. Sigue con el paso 2: tu perfil.');
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya usas el verbo to be, los pronombres y los posesivos.' }
        }
    });
})();
