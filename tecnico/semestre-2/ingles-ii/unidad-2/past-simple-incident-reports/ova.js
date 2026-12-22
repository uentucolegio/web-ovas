/* =========================================================
   OVA Past Simple for Incident Reports & Completed Tasks · Familia Idiomas
   (Inglés II, unidad 2). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-past-simple-incident-reports-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 160,                                    // 4 misiones (25 + 25 + 20 + 40) + 5 descubrimientos × 10
        descubrimientos: ['detecta', 'transformar', 'verbos', 'clasifica', 'reporte'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos (la lectura
       de la página la hace elens.js). */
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
    const may = s => s.charAt(0).toUpperCase() + s.slice(1);

    /* =====================================================
       COMPROBACIÓN CORTA: aparece al terminar de explorar y el
       descubrimiento llega cuando el estudiante responde bien
       ===================================================== */
    const CHEQUEOS = {
        transformar: { p: 'The app crashed. → ¿Cuál es la negativa?', ops: ['The app didn’t crashed.', 'The app didn’t crash.', 'The app not crashed.'], r: 1,
            si: 'didn’t + verbo base: didn’t crash.', no: 'La negativa lleva didn’t y el verbo vuelve a su forma base.' },
        verbos: { p: 'Yesterday, she ___ (write) the report and ___ (save) it.', ops: ['writed / saved', 'wrote / save', 'wrote / saved'], r: 2,
            si: 'write es irregular (wrote) y save es regular (save + -d).', no: 'Uno de los dos verbos es irregular y el otro es regular. Los dos van en pasado.' }
    };
    function abrirChequeo(id) {
        const caja = $(`[data-chequeo="${id}"]`), c = CHEQUEOS[id];
        if (caja.firstChild) return;
        caja.innerHTML = `<div class="fila-ej"><span>${c.p}</span><div>${
            c.ops.map((o, i) => `<button type="button" data-chequeo-op="${i}">${o}</button>`).join('')}</div><p class="explica">${I('circle-help')} Responde para sumar el descubrimiento.</p></div>`;
    }
    function responderChequeo(boton) {
        const id = boton.closest('[data-chequeo]').dataset.chequeo, c = CHEQUEOS[id], fila = boton.closest('.fila-ej');
        if (fila.classList.contains('bien')) return;
        const ok = +boton.dataset.chequeoOp === c.r;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        $('.explica', fila).innerHTML = ok ? `${I('check')} ${c.si}` : `${I('lightbulb')} ${c.no}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       3.1 NOW OBSERVE: tocar los verbos de las tres oraciones
       ===================================================== */
    const DETECTA = [
        { p: ['The', 'system', 'failed', 'yesterday.'], ok: ['failed'] },
        { p: ['I', 'checked', 'the', 'code', 'and', 'found', 'an', 'error.'], ok: ['checked', 'found'] },
        { p: ['We', 'fixed', 'the', 'problem', 'and', 'restarted', 'the', 'program.'], ok: ['fixed', 'restarted'] }
    ];
    function pintarDetecta() {
        $('[data-detecta]').innerHTML = DETECTA.map((d, i) => `<div class="frase-detecta" data-frase-det="${i}"><div class="palabras">${
            d.p.map(w => `<button type="button" data-palabra-det="${w}">${w}</button>`).join('')}</div><p class="explica"></p></div>`).join('');
    }
    function tocarPalabra(boton) {
        const fila = boton.closest('[data-frase-det]'), d = DETECTA[+fila.dataset.fraseDet], w = boton.dataset.palabraDet;
        if (fila.classList.contains('bien') || boton.classList.contains('ok')) return;
        const ok = d.ok.includes(w);
        if (ok) {
            boton.classList.add('ok');
            const faltan = d.ok.filter(v => !$(`[data-palabra-det="${v}"]`, fila).classList.contains('ok')).length;
            if (!faltan) { fila.classList.add('bien'); $('.explica', fila).innerHTML = `${I('check')} ${d.ok.join(', ')}: acciones que ya terminaron.`; }
            else $('.explica', fila).innerHTML = `${I('lightbulb')} Bien. En esta oración hay otro verbo más.`;
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            $('.explica', fila).innerHTML = `${I('lightbulb')} «${w}» no es un verbo. Busca la acción: qué pasó o qué hizo alguien.`;
        }
        const n = $$('[data-frase-det].bien').length;
        if (n === DETECTA.length) { retro('detecta', true, '¡Eso tienen en común! Todas describen acciones que ya ocurrieron y terminaron: eso es el past simple.'); descubrir('detecta', boton); }
        else retro('detecta', ok, `${n} de ${DETECTA.length} oraciones completas.`);
    }

    /* =====================================================
       3.2 TRANSFORMADOR: afirmativa → negativa → pregunta
       (los ejemplos de la explicación gramatical de la guía)
       ===================================================== */
    const FRASES = [
        { suj: 'The system', pas: 'failed', base: 'fail', resto: 'yesterday' },
        { suj: 'I', pas: 'checked', base: 'check', resto: 'the code' },
        { suj: 'We', pas: 'completed', base: 'complete', resto: 'the task' },
        { suj: 'She', pas: 'installed', base: 'install', resto: 'the application' },
        { suj: 'The team', pas: 'solved', base: 'solve', resto: 'the problem' }
    ];
    const ESTRUCTURA = {
        afirmativa: 'Sujeto + <b>verbo en pasado</b> + complemento',
        negativa: 'Sujeto + <b>didn’t</b> (did not) + verbo base + complemento',
        pregunta: '<b>Did</b> + sujeto + verbo base + complemento + ?'
    };
    const EJEMPLO_MODO = {
        afirmativa: 'Más ejemplos: <em>We completed the task.</em> · <em>She installed the application.</em>',
        negativa: 'Más ejemplos: <em>The program didn’t respond.</em> · <em>We didn’t save the file.</em>',
        pregunta: 'Más ejemplos: <em>Did you restart the computer?</em> · <em>Did the system save the data?</em>'
    };
    const aux = { f: 0, modo: 'afirmativa', vistos: {} };
    const sujetoMinus = s => (s === 'I' ? s : s.charAt(0).toLowerCase() + s.slice(1));
    function tokensFrase() {
        const f = FRASES[aux.f], q = aux.modo === 'pregunta';
        const suj = `<span class="palabra" data-k="suj">${q ? sujetoMinus(f.suj) : f.suj}</span>`;
        const resto = `<span class="palabra" data-k="resto">${f.resto}${q ? '?' : '.'}</span>`;
        if (aux.modo === 'afirmativa') return suj + `<span class="palabra verbo-pasado" data-k="v">${f.pas}</span>` + resto;
        const v = `<span class="palabra verbo-base" data-k="v">${f.base}</span>`;
        if (aux.modo === 'negativa') return suj + '<span class="palabra aux" data-k="did">didn’t</span>' + v + resto;
        return '<span class="palabra aux" data-k="did">Did</span>' + suj + v + resto;
    }
    // Texto para la voz: las palabras de la oración viva son spans sin espacios entre ellos
    function fraseViva() {
        const f = FRASES[aux.f];
        if (aux.modo === 'negativa') return `${f.suj} didn't ${f.base} ${f.resto}.`;
        if (aux.modo === 'pregunta') return `Did ${sujetoMinus(f.suj)} ${f.base} ${f.resto}?`;
        return `${f.suj} ${f.pas} ${f.resto}.`;
    }
    function pintarAux(desde) {
        const caja = $('[data-oracion-viva]');
        const antes = {};
        $$('[data-k]', caja).forEach(el => { antes[el.dataset.k] = el.getBoundingClientRect(); });
        caja.innerHTML = tokensFrase();
        $('[data-estructura]').innerHTML = ESTRUCTURA[aux.modo];
        $('[data-ejemplo-modo]').innerHTML = EJEMPLO_MODO[aux.modo];
        if (!desde || !MOVIMIENTO || !caja.offsetParent) return;
        // Cada palabra se desliza desde donde estaba; la nueva (didn't / Did) aparece
        $$('[data-k]', caja).forEach(el => {
            const a = antes[el.dataset.k], b = el.getBoundingClientRect();
            if (a) registrar(gsap.from(el, { x: a.left - b.left, y: a.top - b.top, duration: .6, ease: 'power3.inOut' }));
            else registrar(gsap.from(el, { scale: 0, opacity: 0, duration: .45, delay: .35, ease: 'back.out(2.4)' }));
        });
    }
    function pintarFrases() {
        $('[data-frases]').innerHTML = FRASES.map((f, i) => `<button type="button" data-frase="${i}" aria-pressed="${i === aux.f}">${f.suj} ${f.pas} ${f.resto}.</button>`).join('');
    }
    function elegirFrase(boton) {
        aux.f = +boton.dataset.frase; aux.modo = 'afirmativa';
        $$('[data-frase]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === 'afirmativa')));
        pintarAux(false);
        animar('[data-oracion-viva]', { scale: .95 }, { scale: 1, duration: .3 });
    }
    function elegirModo(boton) {
        if (aux.modo === boton.dataset.modo) return;
        aux.modo = boton.dataset.modo;
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarAux(true);
        if (aux.modo !== 'afirmativa') {
            aux.vistos[aux.modo] = true;
            if (aux.vistos.negativa && aux.vistos.pregunta) abrirChequeo('transformar');
        }
    }

    /* =====================================================
       3.3 REGULARES E IRREGULARES (las listas de la guía)
       ===================================================== */
    const VERBOS = {
        regular: [
            { b: 'check', p: 'checked', s: '/t/', e: 'I checked the code.' },
            { b: 'restart', p: 'restarted', s: '/ɪd/', e: 'She restarted the computer.' },
            { b: 'fix', p: 'fixed', s: '/t/', e: 'We fixed the bug.' },
            { b: 'complete', p: 'completed', s: '/ɪd/', e: 'We completed the task.' },
            { b: 'install', p: 'installed', s: '/d/', e: 'She installed the application.' },
            { b: 'report', p: 'reported', s: '/ɪd/', e: 'She reported the problem to the teacher.' },
            { b: 'test', p: 'tested', s: '/ɪd/', e: 'I tested the program.' },
            { b: 'update', p: 'updated', s: '/ɪd/', e: 'The team updated the software last week.' }
        ],
        irregular: [
            { b: 'find', p: 'found', e: 'I found an error.' },
            { b: 'go', p: 'went', e: 'We went to the lab.' },
            { b: 'have', p: 'had', e: 'We had a problem with the server.' },
            { b: 'do', p: 'did', e: 'I did the activity yesterday.' },
            { b: 'write', p: 'wrote', e: 'She wrote the report.' },
            { b: 'run', p: 'ran', e: 'They ran the program.' },
            { b: 'see', p: 'saw', e: 'I saw the error message.' },
            { b: 'make', p: 'made', e: 'He made a change in the code.' }
        ]
    };
    const verbo = { t: null, i: -1, vistos: new Set(), tipos: new Set() };
    function pintarVerbos() {
        ['regular', 'irregular'].forEach(t => {
            $(`[data-verbos="${t}"]`).innerHTML = VERBOS[t].map((v, i) => `<button type="button" data-verbo="${t}-${i}" aria-pressed="${verbo.t === t && verbo.i === i}">${v.b}</button>`).join('');
        });
        if (!verbo.t) { $('[data-forma-verbo]').innerHTML = 'check → <b class="marca">checked</b>'; return; }
        const v = VERBOS[verbo.t][verbo.i];
        $('[data-forma-verbo]').innerHTML = `${v.b} → <b class="marca">${v.p}</b>`;
        $('[data-regla-verbo]').textContent = verbo.t === 'regular'
            ? `Regular: ${v.b} + ${v.b.endsWith('e') ? '-d' : '-ed'} · la terminación suena ${v.s}`
            : 'Irregular: el pasado se aprende de memoria.';
        $('[data-ejemplo-verbo]').innerHTML = `${I('message-circle')} <em>${v.e}</em>`;
        $$('[data-tipo]').forEach(li => li.classList.toggle('activa', li.dataset.tipo === verbo.t));
    }
    function elegirVerbo(boton) {
        const [t, i] = boton.dataset.verbo.split('-');
        verbo.t = t; verbo.i = +i;
        pintarVerbos();
        const v = VERBOS[t][+i];
        voz.hablar(`${v.b}. ${v.p}.`, null);
        animar('[data-forma-verbo] .marca', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2)' });
        verbo.vistos.add(boton.dataset.verbo); verbo.tipos.add(t);
        if (verbo.tipos.size === 2 && verbo.vistos.size >= 4) abrirChequeo('verbos');
    }

    /* =====================================================
       3.4 ¿INCIDENTE O TAREA COMPLETADA?
       ===================================================== */
    const CLASIFICA = [
        { t: 'The browser crashed during the test.', r: 'incidente', exp: 'crash: algo falló.' },
        { t: 'I checked the code and fixed the bug.', r: 'tarea', exp: 'check y fix: acciones para resolver.' },
        { t: 'The computer froze this morning.', r: 'incidente', exp: 'freeze → froze (irregular): el equipo se bloqueó.' },
        { t: 'She submitted the report on time.', r: 'tarea', exp: 'submit: una tarea entregada.' },
        { t: 'The system didn’t save the changes.', r: 'incidente', exp: 'Negativa: algo que debía pasar y no pasó.' },
        { t: 'They installed the application after class.', r: 'tarea', exp: 'install: una tarea terminada.' }
    ];
    function pintarClasifica() {
        $('[data-clasifica]').innerHTML = CLASIFICA.map((m, i) => `<div class="fila-ej" data-fila-cl="${i}"><span>${m.t}</span><div>
            <button type="button" data-cl-elige="incidente">${I('triangle-alert')} Incidente</button>
            <button type="button" data-cl-elige="tarea">${I('circle-check')} Tarea completada</button></div></div>`).join('');
    }
    function elegirClasifica(boton) {
        const fila = boton.closest('[data-fila-cl]'), m = CLASIFICA[+fila.dataset.filaCl];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.clElige === m.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${m.exp}` : `${I('lightbulb')} ¿Cuenta algo que falló o algo que alguien hizo?`;
        const n = $$('[data-clasifica] .fila-ej.bien').length;
        if (n === CLASIFICA.length) { retro('clasifica', true, '¡Bien! Un buen reporte cuenta las dos cosas: qué falló y qué se hizo para resolverlo.'); descubrir('clasifica', boton); }
        else retro('clasifica', ok, `${n} de ${CLASIFICA.length} bien.`);
    }

    /* =====================================================
       3.5 UN REPORTE REAL: tocar las expresiones de tiempo
       (el reinicio del router del OVA anterior, con la plantilla de reporte)
       ===================================================== */
    const REPORTE = [
        { et: 'Issue', l: '{Yesterday}, the Wi-Fi router stopped working {during the test}.' },
        { et: 'Impact', l: 'Users lost the connection and didn’t save their work.' },
        { et: 'Actions', l: '{This morning}, I checked the cables, restarted the router and updated the software.' },
        { et: 'Result', l: 'The connection worked again {two hours ago}.' },
        { et: 'Status', l: '{After the update}, the router didn’t fail again.' }
    ];
    const TIEMPOS = [];
    function pintarReporte() {
        TIEMPOS.length = 0;
        $('[data-reporte]').innerHTML = REPORTE.map(r => {
            let k = -1;
            const partes = r.l.split(' ').map(w => {
                if (w.startsWith('{')) k = TIEMPOS.push('') - 1;
                const limpia = w.replace(/[{}]/g, ''), dentro = k >= 0;
                if (dentro) TIEMPOS[k] = (TIEMPOS[k] + ' ' + limpia.replace(/[.,]$/, '')).trim();
                const html = dentro ? `<button type="button" data-tiempo="${k}">${limpia}</button>` : `<button type="button" data-otra>${limpia}</button>`;
                if (w.includes('}')) k = -1;
                return html;
            }).join('');
            return `<div class="reporte-linea"><b>${r.et}</b><div class="palabras">${partes}</div></div>`;
        }).join('');
    }
    function tocarReporte(boton) {
        if (boton.dataset.tiempo !== undefined) {
            const k = boton.dataset.tiempo;
            if (boton.classList.contains('ok')) return;
            $$(`[data-tiempo="${k}"]`).forEach(b => b.classList.add('ok'));
            const n = new Set($$('[data-tiempo].ok').map(b => b.dataset.tiempo)).size;
            if (n === TIEMPOS.length) { retro('reporte', true, '¡Las 5! Yesterday, during the test, this morning, two hours ago y after the update ubican cada hecho en el tiempo.'); descubrir('reporte', boton); }
            else retro('reporte', true, `«${TIEMPOS[k]}» · ${n} de ${TIEMPOS.length}.`);
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            retro('reporte', false, `«${boton.textContent.replace(/[.,]/g, '')}» no dice cuándo pasó.`);
        }
    }
    const textoReporte = () => REPORTE.map(r => r.l.replace(/[{}]/g, '')).join(' ');

    /* =====================================================
       MISIÓN 3: tres oraciones a negativo (Actividad 3 de la guía)
       ===================================================== */
    const NEGATIVOS = [
        { o: 'The system responded correctly.', base: 'respond', suj: 'the system', resto: 'correctly', pas: 'responded' },
        { o: 'I fixed the error.', base: 'fix', suj: 'i', resto: 'the error', pas: 'fixed' },
        { o: 'We completed the report.', base: 'complete', suj: 'we', resto: 'the report', pas: 'completed' }
    ];
    const claveNeg = 'ova-past-simple-incident-reports-negativos';
    function pintarNegativos() {
        let guardados = [];
        try { guardados = JSON.parse(localStorage.getItem(claveNeg) || '[]'); } catch { /* sin almacenamiento */ }
        $('[data-negativos]').innerHTML = NEGATIVOS.map((n, i) => `<div class="negativo entra" data-neg="${i}">
            <p class="original">${n.o}</p>
            <input type="text" data-neg-input="${i}" autocomplete="off" spellcheck="false" placeholder="${i === 0 ? 'The system didn’t …' : 'Escribe la negativa…'}" aria-label="Negativa de: ${n.o}" value="${(guardados[i] || '').replace(/"/g, '&quot;')}">
            <p class="explica"></p></div>`).join('');
        if (estado.misiones.m3) retro('m3', true, 'Misión completada.');
    }
    const limpiar = s => normalizar(s).replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
    function revisarNegativos(boton) {
        let bien = 0;
        NEGATIVOS.forEach((n, i) => {
            const caja = $(`[data-neg="${i}"]`), v = limpiar($(`[data-neg-input="${i}"]`, caja).value);
            const ok = [`${n.suj} didn't ${n.base} ${n.resto}`, `${n.suj} did not ${n.base} ${n.resto}`].includes(v);
            let pista = '';
            if (!ok) {
                if (!v) pista = 'Escribe la oración.';
                else if (v.includes(`didn't ${n.pas}`) || v.includes(`did not ${n.pas}`)) pista = `Después de didn’t va el verbo base: <b>${n.base}</b>, no ${n.pas}.`;
                else if (!/\bdid(n't| not)\b/.test(v)) pista = 'Falta <b>didn’t</b> (did not) antes del verbo.';
                else pista = `Revisa: sujeto + didn’t + <b>${n.base}</b> + el resto de la oración.`;
            }
            caja.classList.toggle('bien', ok); caja.classList.toggle('mal', !ok);
            $('.explica', caja).innerHTML = ok ? `${I('check')} Correcto.` : `${I('lightbulb')} ${pista}`;
            if (ok) bien++;
        });
        if (bien === NEGATIVOS.length) {
            const nueva = completarMision('m3', 'negativo', 20, boton);
            retro('m3', true, nueva ? '¡Perfecto! En negativo: didn’t + verbo base.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, `${bien} de ${NEGATIVOS.length} bien. Corrige las que están en rojo.`);
    }
    function guardarNegativos() {
        try { localStorage.setItem(claveNeg, JSON.stringify(NEGATIVOS.map((_, i) => $(`[data-neg-input="${i}"]`).value))); } catch { /* sin almacenamiento */ }
    }

    /* =====================================================
       MISIÓN 4: reporte técnico de 5 a 7 líneas (Actividad 4 de la guía)
       ===================================================== */
    const claveTexto = 'ova-past-simple-incident-reports-texto-m4';
    const claveTema = 'ova-past-simple-incident-reports-tema-m4';
    const IRREGULARES = new Set(('found went had did wrote ran saw made lost froze broke sent got took began came knew thought told gave put left felt kept bought built ' +
        'chose forgot understood spoke became set cut hit met paid said sold stood won fell brought caught taught drove ate slept woke was were could tried ' +
        'wasn\'t weren\'t couldn\'t reset read shut heard spent led meant put let quit split spread drew grew hid rose stole stuck threw dealt rebuilt rewrote reran overwrote undid').split(' '));
    const NO_VERBOS = new Set('need speed feed seed bed red shed embed indeed exceed proceed succeed hundred weed breed bleed'.split(' '));
    const TIEMPO = /\b(yesterday|last (night|week|weekend|month|semester|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|this (morning|afternoon|evening)|(earlier|early) today|ago|during|after|before|in \d{4}|at (\d+|noon|midnight|night)|in the (morning|afternoon|evening)|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/;
    const NEGATIVA = /\b(didn't|did not) [a-z]+/;
    const DOBLE = /\b(didn't|did not) ([a-z]+ed|found|went|had|did|wrote|ran|saw|made|lost|froze|broke|sent|got|took|began|came|knew|gave|left|kept|chose|forgot|understood|stopped|was|were)\b/;
    const PLANTILLA = ['Yesterday, …', 'The problem started when …', 'I checked …', 'Then, I fixed …', 'Finally, …'].join('\n');
    function contarPasados(linea) {
        // «didn't + verbo» cuenta una vez como past simple; en una pregunta (Did you…?) el verbo base no cuenta
        const negativas = (linea.match(/\b(didn't|did not) [a-z]+/g) || []).length;
        const ws = linea.replace(/\b(didn't|did not) [a-z]+/g, ' ').replace(/^did [a-z]+ [a-z]+/, ' ').match(/[a-z']+/g) || [];
        return negativas + ws.filter(w => IRREGULARES.has(w) || (/^[a-z]{2,}ed$/.test(w) && !NO_VERBOS.has(w))).length;
    }
    function medirM4(texto) {
        const ls = texto.split(/\n/).map(l => normalizar(l)).filter(l => /[a-z]{2,}\s+[a-z]{2,}/.test(l) && !/…/.test(l));
        const verbos = ls.reduce((s, l) => s + contarPasados(l), 0);
        const tiempo = ls.some(l => TIEMPO.test(l)) ? 1 : 0;
        const neg = ls.some(l => NEGATIVA.test(l)) ? 1 : 0;
        const err = ls.filter(l => DOBLE.test(l) && !/\b(didn't|did not) (need|feed|speed|embed|exceed|proceed|succeed)\b/.test(l)).length;
        return [
            { req: 'lineas', n: ls.length, etiqueta: String(ls.length), ok: ls.length >= 5 && ls.length <= 7, txt: ls.length > 7 ? 'dejar máximo 7 líneas' : `${Math.max(5 - ls.length, 0)} línea(s) más` },
            { req: 'verbos', n: verbos, meta: 5, ok: verbos >= 5, txt: 'verbo(s) en pasado' },
            { req: 'tiempo', n: tiempo, meta: 1, ok: tiempo >= 1, txt: 'expresión de tiempo (yesterday, last night, two hours ago…)' },
            { req: 'negativa', n: neg, meta: 1, ok: neg >= 1, txt: 'oración negativa con didn’t' },
            { req: 'errores', n: err, meta: null, etiqueta: err ? `${err} por corregir` : '✓', ok: err === 0, txt: 'usar el verbo base después de didn’t (didn’t fix, no didn’t fixed)' }
        ];
    }
    function pintarControl() {
        medirM4($('[data-texto="m4"]').value).forEach(c => {
            const li = $(`[data-control="m4"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || `${Math.min(c.n, c.meta)}/${c.meta}`;
        });
    }
    function revisarTexto(boton) {
        const faltan = medirM4($('[data-texto="m4"]').value).filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m4', 'reportero', 40, boton);
            retro('m4', true, nueva ? '¡Reporte claro y profesional! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m4', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. Una oración por línea.');
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m4"]'), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select()); else area.select();
    }
    function usarPlantilla() {
        const area = $('[data-texto="m4"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + PLANTILLA : PLANTILLA;
        guardarTexto(); area.focus();
    }
    function guardarTexto() { try { localStorage.setItem(claveTexto, $('[data-texto="m4"]').value); } catch { /* sin almacenamiento */ } pintarControl(); }
    function elegirTema(boton) {
        $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        try { localStorage.setItem(claveTema, boton.dataset.tema); } catch { /* sin almacenamiento */ }
    }
    function cargar() {
        try {
            $('[data-texto="m4"]').value = localStorage.getItem(claveTexto) || '';
            const t = localStorage.getItem(claveTema);
            if (t) $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === t)));
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m4) retro('m4', true, 'Misión completada. Puedes seguir editando y copiar tu reporte.');
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-texto="m4"]')) guardarTexto();
        else if (e.target.matches('[data-neg-input]')) guardarNegativos();
    });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'The system ________ during the activity yesterday.', opciones: ['fail', 'failed', 'failing', 'fails'], correcta: 1,
            bien: 'Correcto: el fallo ya ocurrió: failed.', mal: 'La acción ya terminó: el verbo va en pasado (-ed).', objetivo: 'o1' },
        { pregunta: 'I ________ the code and found an error.', opciones: ['check', 'checked', 'checking', 'checks'], correcta: 1,
            bien: 'Correcto: checked, igual que found, está en pasado.', mal: 'Fíjate en «found»: la oración está en pasado.', objetivo: 'o1' },
        { pregunta: 'We ________ the task yesterday.', opciones: ['completed', 'complete', 'completes', 'completing'], correcta: 0,
            bien: 'Correcto: yesterday pide past simple: completed.', mal: '«yesterday» indica pasado: complete + -d.', objetivo: 'o1' },
        { pregunta: 'She ________ the computer after the problem last night.', opciones: ['restart', 'restarted', 'restarting', 'restarts'], correcta: 1,
            bien: 'Correcto: restarted.', mal: 'Es una acción terminada: restart + -ed.', objetivo: 'o1' },
        { pregunta: '¿Cuál oración es correcta?', opciones: ['I didn’t fixed the problem.', 'I didn’t fix the problem.', 'I not fixed the problem.', 'I didn’t fixing the problem.'], correcta: 1,
            bien: 'Correcto: didn’t + verbo base: didn’t fix.', mal: 'Después de didn’t, el verbo vuelve a su forma base.', objetivo: 'o2' },
        { pregunta: '________ you check the file?', opciones: ['Do', 'Did', 'Does', 'Are'], correcta: 1,
            bien: 'Correcto: la pregunta en pasado empieza con Did.', mal: 'Para preguntar en pasado: Did + sujeto + verbo base.', objetivo: 'o2' },
        { pregunta: 'The application ________ last night.', opciones: ['crash', 'crashed', 'crashes', 'crashing'], correcta: 1,
            bien: 'Correcto: last night pide past simple: crashed.', mal: '«last night» indica pasado: crash + -ed.', objetivo: 'o1' },
        { pregunta: 'El past simple se usa para hablar de:', opciones: ['acciones que pasan ahora', 'instrucciones y órdenes', 'acciones terminadas en el pasado', 'planes futuros'], correcta: 2,
            bien: 'Correcto: acciones terminadas en el pasado.', mal: 'Recuerda: el past simple cuenta hechos que ya terminaron.', objetivo: 'o3' },
        { pregunta: 'They ________ the software after the class yesterday.', opciones: ['install', 'installed', 'installing', 'installs'], correcta: 1,
            bien: 'Correcto: installed.', mal: 'La instalación ya terminó: install + -ed.', objetivo: 'o2' },
        { pregunta: 'The team ________ the problem quickly last night.', opciones: ['solve', 'solved', 'solving', 'solves'], correcta: 1,
            bien: 'Correcto: solve + -d: solved.', mal: 'El problema ya se resolvió: el verbo va en pasado.', objetivo: 'o3' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.chequeoOp !== undefined) return responderChequeo(b);
        if (b.dataset.palabraDet) return tocarPalabra(b);
        if (b.dataset.frase !== undefined) return elegirFrase(b);
        if (b.dataset.modo) return elegirModo(b);
        if (b.hasAttribute('data-oir-viva')) return voz.hablar(fraseViva(), b);
        if (b.dataset.verbo) return elegirVerbo(b);
        if (b.hasAttribute('data-oir-verbo')) { if (!verbo.t) return voz.hablar('check. checked.', b); const v = VERBOS[verbo.t][verbo.i]; return voz.hablar(`${v.b}. ${v.p}. ${v.e}`, b); }
        if (b.dataset.clElige) return elegirClasifica(b);
        if (b.dataset.tiempo !== undefined || b.hasAttribute('data-otra')) return tocarReporte(b);
        if (b.hasAttribute('data-oir-reporte')) return voz.hablar(textoReporte(), b);
        if (b.dataset.tema) return elegirTema(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            transformar: () => pintarAux(false),
            reporte: slide => registrar(gsap.fromTo($$('.reporte-linea', slide), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .1, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla, 'revisar-negativos': revisarNegativos },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarDetecta(); pintarFrases(); pintarAux(false); pintarVerbos(); pintarClasifica(); pintarReporte(); pintarNegativos(); cargar(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya reportas incidentes y tareas completadas en inglés.' }
        }
    });
})();
