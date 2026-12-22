/* =========================================================
   OVA Present Continuous for Technical Work Activities · Familia Idiomas
   (Inglés II, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/simple-present/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-present-continuous-technical-work-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 160,                                // 3 misiones (30 + 40 + 40) + 5 descubrimientos × 10
        descubrimientos: ['chat', 'estructura', 'ortografia', 'transformar', 'vocabulario'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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

    /* =====================================================
       3.2 CHAT DEL EQUIPO: ¿en progreso o rutina?
       (los cuatro mensajes de la activación del OVA original)
       ===================================================== */
    const CHAT = [
        { t: 'I’m fixing a bug in the login.', r: 'ahora', exp: 'I’m (I am) + fixing: está pasando ahora.' },
        { t: 'We deploy new versions every week.', r: 'rutina', exp: '«every week» habla de un hábito: no lleva am/is/are + -ing.' },
        { t: 'She’s testing the new feature.', r: 'ahora', exp: 'She’s (she is) + testing: está en progreso.' },
        { t: 'They update the database on Fridays.', r: 'rutina', exp: '«on Fridays» es algo que se repite cada semana.' }
    ];
    function pintarChat() {
        $('[data-chat]').innerHTML = CHAT.map((m, i) => `<div class="fila-ej" data-fila-chat="${i}"><span>${m.t}</span><div>
            <button type="button" data-chat-elige="ahora">${I('timer')} En progreso</button>
            <button type="button" data-chat-elige="rutina">${I('repeat')} Rutina</button></div></div>`).join('');
    }
    function elegirChat(boton) {
        const fila = boton.closest('[data-fila-chat]'), m = CHAT[+fila.dataset.filaChat];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.chatElige === m.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.textContent = (ok ? 'Correcto. ' : 'Revisa: ') + (ok ? m.exp : '¿lleva am/is/are + -ing o habla de algo que se repite?');
        if (ok) gsap.fromTo(fila, { scale: 1.02 }, { scale: 1, duration: .3 });
        else gsap.fromTo(fila, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('[data-fila-chat].bien').length;
        if (bien === CHAT.length) {
            retro('chat', true, '¡Bien! Lo que pasa ahora usa am/is/are + -ing; las rutinas usan el simple present.');
            descubrir('chat', boton);
        } else retro('chat', ok, `${bien} de ${CHAT.length} mensajes bien clasificados.`);
    }

    /* =====================================================
       3.4 CONSTRUCTOR: sujeto + am/is/are + verbo-ing
       ===================================================== */
    const SUJETOS = [
        { t: 'I', be: 'am' }, { t: 'You', be: 'are' }, { t: 'He', be: 'is' }, { t: 'She', be: 'is' },
        { t: 'My team', be: 'is' }, { t: 'We', be: 'are' }, { t: 'They', be: 'are' }
    ];
    const TAREAS = [
        { b: 'fix', ing: 'fixing', c: 'the login bug' }, { b: 'test', ing: 'testing', c: 'the new feature' },
        { b: 'deploy', ing: 'deploying', c: 'the update' }, { b: 'write', ing: 'writing', c: 'the documentation' },
        { b: 'run', ing: 'running', c: 'the tests' }, { b: 'monitor', ing: 'monitoring', c: 'the server' }
    ];
    const EXPLICA_BE = {
        am: 'Con I siempre va am (I’m).',
        is: s => `${s} es un solo sujeto (he, she, it): va con is.`,
        are: s => `Con ${s.toLowerCase()} va are (you, we, they).`
    };
    /** Parte el verbo en raíz + terminación para resaltar el -ing (write → writ|ing, run → run|ning). */
    function partirIng(base, ing) {
        let k = 0;
        while (k < base.length && base[k] === ing[k]) k++;
        return `<span class="verbo">${ing.slice(0, k)}<span class="sufijo">${ing.slice(k)}</span></span>`;
    }
    const cons = { s: 3, t: 1, vistos: new Set() };
    function pintarChips() {
        $('[data-sujetos]').innerHTML = SUJETOS.map((s, i) => `<button type="button" data-sujeto="${i}" aria-pressed="${i === cons.s}">${s.t}</button>`).join('');
        $('[data-tareas]').innerHTML = TAREAS.map((t, i) => `<button type="button" data-tarea="${i}" aria-pressed="${i === cons.t}">${t.b}</button>`).join('');
    }
    function pintarOracion(animar) {
        const s = SUJETOS[cons.s], t = TAREAS[cons.t];
        $('[data-oracion]').innerHTML = `${s.t} <span class="palabra aux">${s.be}</span> ${partirIng(t.b, t.ing)} ${t.c}.`;
        $$('[data-be]').forEach(li => li.classList.toggle('activa', li.dataset.be === s.be));
        const e = EXPLICA_BE[s.be];
        $('[data-regla-chip]').textContent = typeof e === 'function' ? e(s.t) : e;
        if (animar) {
            registrar(gsap.fromTo('[data-oracion] .aux', { y: -22, scale: 1.8, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.5)' }));
            registrar(gsap.fromTo('[data-oracion] .sufijo', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: .45, delay: .15, ease: 'back.out(2.5)' }));
            cons.vistos.add(s.be);
            if (cons.vistos.size === 3) abrirComprobacion('estructura');
        }
    }

    /* =====================================================
       3.5 ORTOGRAFÍA DEL -ING (las tres reglas de la figura 1 del original)
       ===================================================== */
    const VERBOS_ING = [
        { b: 'test', r: 'gen' }, { b: 'install', r: 'gen' }, { b: 'deploy', r: 'gen' }, { b: 'review', r: 'gen' },
        { b: 'write', r: 'e' }, { b: 'update', r: 'e' }, { b: 'code', r: 'e' }, { b: 'configure', r: 'e' },
        { b: 'run', r: 'doble' }, { b: 'debug', r: 'doble' }, { b: 'plan', r: 'doble' }, { b: 'stop', r: 'doble' }
    ];
    const formaIng = v => v.r === 'e' ? v.b.slice(0, -1) + 'ing' : v.r === 'doble' ? v.b + v.b.slice(-1) + 'ing' : v.b + 'ing';
    const EXPLICA_ING = {
        gen: v => `${v.b} → ${formaIng(v)}: solo agregas -ing.`,
        e: v => `${v.b} → ${formaIng(v)}: termina en -e, así que la quitas.`,
        doble: v => `${v.b} → ${formaIng(v)}: consonante + vocal + consonante y última sílaba fuerte, así que se duplica.`
    };
    const orto = { v: -1, reglas: new Set() };
    function pintarVerbosIng() {
        $('[data-verbos-ing]').innerHTML = VERBOS_ING.map((v, i) => `<button type="button" data-verbo-ing="${i}" aria-pressed="${i === orto.v}">${v.b}</button>`).join('');
    }
    function pintarIng(animar) {
        if (orto.v < 0) { $('[data-ing]').innerHTML = 'work → work<span class="sufijo">ing</span>'; return; }
        const v = VERBOS_ING[orto.v];
        const base = v.r === 'e' ? `${v.b.slice(0, -1)}<span class="quita">e</span>` : v.b;
        const fin = v.r === 'e' ? `${v.b.slice(0, -1)}<span class="sufijo">ing</span>`
            : v.r === 'doble' ? `${v.b}<span class="sufijo dobla">${v.b.slice(-1)}</span><span class="sufijo">ing</span>`
            : `${v.b}<span class="sufijo">ing</span>`;
        $('[data-ing]').innerHTML = `${base} → ${fin}`;
        $$('[data-regla-ing]').forEach(li => li.classList.toggle('activa', li.dataset.reglaIng === v.r));
        $('[data-ing-chip]').textContent = EXPLICA_ING[v.r](v);
        if (animar) {
            registrar(gsap.fromTo('[data-ing] .sufijo', { y: -24, scale: 2, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, stagger: .12, ease: 'back.out(2.5)' }));
            orto.reglas.add(v.r);
            if (orto.reglas.size === 3) abrirComprobacion('ortografia');
        }
    }

    /* =====================================================
       3.6 TRANSFORMADOR: afirmativa → negativa → pregunta
       (las oraciones de la figura 2 del original)
       ===================================================== */
    const FRASES = [
        { suj: 'I', be: 'am', v: 'working', resto: 'on the login page' },
        { suj: 'He', be: 'is', v: 'testing', resto: 'the feature' },
        { suj: 'They', be: 'are', v: 'deploying', resto: 'the update' },
        { suj: 'She', be: 'is', v: 'using', resto: 'that library' },
        { suj: 'We', be: 'are', v: 'installing', resto: 'the tool today' }
    ];
    const ESTRUCTURA = {
        afirmativa: 'Sujeto + <b>am / is / are</b> + verbo-ing + complemento',
        negativa: 'Sujeto + am / is / are + <b>not</b> + verbo-ing (isn’t, aren’t)',
        pregunta: '<b>Am / Is / Are</b> + sujeto + verbo-ing + complemento + ?'
    };
    const aux = { f: 0, modo: 'afirmativa', vistos: {} };
    const may = s => s.charAt(0).toUpperCase() + s.slice(1);
    function tokensFrase() {
        const f = FRASES[aux.f], q = aux.modo === 'pregunta';
        const suj = `<span class="palabra" data-k="suj">${q && f.suj !== 'I' ? f.suj.toLowerCase() : f.suj}</span>`;
        const be = `<span class="palabra aux" data-k="be">${q ? may(f.be) : f.be}</span>`;
        const v = `<span class="palabra verbo-base" data-k="v">${f.v}</span>`;
        const resto = `<span class="palabra" data-k="resto">${f.resto}${q ? '?' : '.'}</span>`;
        if (aux.modo === 'negativa') return suj + be + '<span class="palabra aux" data-k="not">not</span>' + v + resto;
        if (q) return be + suj + v + resto;
        return suj + be + v + resto;
    }
    // Texto para la voz: las palabras de la oración viva son spans sin espacios entre ellos
    function fraseViva() {
        const f = FRASES[aux.f];
        if (aux.modo === 'negativa') return `${f.suj} ${f.be} not ${f.v} ${f.resto}.`;
        if (aux.modo === 'pregunta') return `${may(f.be)} ${f.suj === 'I' ? 'I' : f.suj.toLowerCase()} ${f.v} ${f.resto}?`;
        return `${f.suj} ${f.be} ${f.v} ${f.resto}.`;
    }
    function pintarAux(desde) {
        const caja = $('[data-oracion-viva]');
        const antes = {};
        $$('[data-k]', caja).forEach(el => { antes[el.dataset.k] = el.getBoundingClientRect(); });
        caja.innerHTML = tokensFrase();
        $('[data-estructura]').innerHTML = ESTRUCTURA[aux.modo];
        if (!desde || !MOVIMIENTO) return;
        // Cada palabra se desliza desde donde estaba; la nueva («not») aparece
        $$('[data-k]', caja).forEach(el => {
            const a = antes[el.dataset.k], b = el.getBoundingClientRect();
            if (a) registrar(gsap.from(el, { x: a.left - b.left, y: a.top - b.top, duration: .6, ease: 'power3.inOut' }));
            else registrar(gsap.from(el, { scale: 0, opacity: 0, duration: .45, delay: .35, ease: 'back.out(2.4)' }));
        });
    }
    function pintarFrases() {
        $('[data-frases]').innerHTML = FRASES.map((f, i) => `<button type="button" data-frase="${i}" aria-pressed="${i === aux.f}">${f.suj} ${f.be} ${f.v} ${f.resto}.</button>`).join('');
    }
    function elegirFrase(boton) {
        aux.f = +boton.dataset.frase; aux.modo = 'afirmativa';
        $$('[data-frase]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === 'afirmativa')));
        pintarAux(false);
        registrar(gsap.fromTo('[data-oracion-viva]', { scale: .95 }, { scale: 1, duration: .3 }));
    }
    function elegirModo(boton) {
        if (aux.modo === boton.dataset.modo) return;
        aux.modo = boton.dataset.modo;
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarAux(true);
        if (aux.modo !== 'afirmativa') {
            aux.vistos[aux.modo] = true;
            if (aux.vistos.negativa && aux.vistos.pregunta) abrirComprobacion('transformar');
        }
    }

    /* =====================================================
       3.7 VOCABULARIO: escuchar las cuatro viñetas
       ===================================================== */
    const oidas = new Set();
    function oirVineta(boton) {
        oidas.add(boton.dataset.vineta);
        if (oidas.size === 4) abrirComprobacion('vocabulario');
    }

    /* =====================================================
       MISIONES 2 Y 3: escritura con lista de control
       (Actividad 1 y Actividad 2 del OVA original)
       ===================================================== */
    const claveTexto = id => `ova-present-continuous-technical-work-texto-${id}`;
    const lineas = texto => texto.split(/\n/).map(l => normalizar(l)).filter(l => l && !/…|\.\.\./.test(l));
    // Una línea está en present continuous si trae am/is/are (o su contracción) y un verbo con -ing
    const NO_VERBOS = new Set(['thing', 'things', 'something', 'anything', 'nothing', 'everything', 'morning', 'evening', 'during', 'string', 'bring', 'ring', 'king', 'spring']);
    const conIng = l => (l.match(/\b[a-z]{2,}ing\b/g) || []).filter(w => !NO_VERBOS.has(w));
    const esContinuo = l => /\b(am|is|are|isn't|aren't)\b|'m\b|'re\b|'s\s+(not\s+)?[a-z]+ing\b/.test(l) && conIng(l).length > 0;

    function medirM2(texto) {
        const r = { afirmativas: 0, negativas: 0, preguntas: 0, verbos: new Set() };
        lineas(texto).filter(esContinuo).forEach(l => {
            if (/\?\s*$/.test(l)) r.preguntas++;
            else if (/\bnot\b|n't\b/.test(l)) r.negativas++;
            else r.afirmativas++;
            conIng(l).forEach(v => r.verbos.add(v));
        });
        return [
            { req: 'afirmativas', n: r.afirmativas, meta: 5, ok: r.afirmativas >= 5, txt: 'afirmativas' },
            { req: 'negativas', n: r.negativas, meta: 5, ok: r.negativas >= 5, txt: 'negativas' },
            { req: 'preguntas', n: r.preguntas, meta: 5, ok: r.preguntas >= 5, txt: 'interrogativas' },
            { req: 'verbos', n: r.verbos.size, meta: 8, ok: r.verbos.size >= 8, txt: 'verbos distintos con -ing' }
        ];
    }
    function medirM3(texto) {
        const ls = lineas(texto);
        const problema = l => /\b(i'm|i am|we're|we are)\s+having\s+(an?\s+)?(issue|problem|trouble)/.test(l);
        const yo = ls.filter(l => /\b(i'm|i am)\s+(not\s+)?[a-z]+ing\b/.test(l) && !problema(l)).length;
        // Otra persona: he, she, un nombre propio (Carlos is testing…) o my classmate, my boss…
        const NO_PERSONA = /^(it|this|that|there|here|what|who|where|when|why|how|everything|nothing|something|today|now|git|server|team)$/i;
        const nombrePropio = l => { const m = l.match(/(?:^|[\s,])([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)(?:\s+is|['’]s)\s+(?:not\s+|currently\s+)?[a-z]+ing\b/); return !!m && !NO_PERSONA.test(m[1]); };
        const otra = texto.split(/\n/).filter(l => !/…|\.\.\./.test(l) && (nombrePropio(l) ||
            /\b(he|she|my (classmate|partner|teammate|friend|boss|leader|teacher|coworker|colleague))(\s+is|'s)\s+(not\s+)?[a-z]+ing\b/.test(normalizar(l)))).length;
        const equipo = ls.filter(l => /\b(we're|we are|(my|our|the) team(\s+is|\s+are|'s))\s+(not\s+)?[a-z]+ing\b/.test(l) && !problema(l)).length;
        const dif = ls.filter(problema).length;
        const n = texto.split(/\n/).filter(l => l.trim()).length;
        return [
            { req: 'lineas', n, meta: null, ok: n >= 6 && n <= 8, txt: 'líneas (de 6 a 8)' },
            { req: 'yo', n: yo, meta: 2, ok: yo >= 2, txt: 'acciones tuyas (I’m…)' },
            { req: 'otra', n: otra, meta: 1, ok: otra >= 1, txt: 'acción de otra persona (He / She is…)' },
            { req: 'equipo', n: equipo, meta: 1, ok: equipo >= 1, txt: 'acción del equipo (We’re…)' },
            { req: 'problema', n: dif, meta: 1, ok: dif >= 1, txt: 'dificultad (I’m having an issue with…)' }
        ];
    }
    const MEDIR = { m2: medirM2, m3: medirM3 };
    const MISION_TEXTO = {
        m2: { insignia: 'redactor', xp: 40, fin: '¡Tus 15 oraciones están listas! Cópialas y entrégalas por la plataforma del curso.' },
        m3: { insignia: 'standup', xp: 40, fin: '¡Daily update completo! Así se reporta el avance en un equipo real. Cópialo y entrégalo.' }
    };
    function pintarControl(id) {
        const area = $(`[data-texto="${id}"]`);
        MEDIR[id](area.value).forEach(c => {
            const li = $(`[data-control="${id}"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.meta ? `${Math.min(c.n, c.meta)}/${c.meta}` : String(c.n);
        });
    }
    function revisarTexto(boton) {
        const id = boton.dataset.mision, cfg = MISION_TEXTO[id];
        const res = MEDIR[id]($(`[data-texto="${id}"]`).value);
        pintarControl(id);
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision(id, cfg.insignia, cfg.xp, boton);
            retro(id, true, nueva ? cfg.fin : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro(id, false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') +
                '. Recuerda: am/is/are + verbo-ing en cada línea.');
        }
    }
    function copiarTexto(boton) {
        const area = $(`[data-texto="${boton.dataset.mision}"]`);
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select());
        else area.select();
    }
    // La plantilla del daily update del OVA original
    const PLANTILLA = ['Today, I’m working on…', 'I’m fixing…', 'I’m testing…', 'She’s working on…', 'We’re deploying…', 'I’m having an issue with…'].join('\n');
    function usarPlantilla() {
        const area = $('[data-texto="m3"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + PLANTILLA : PLANTILLA;
        guardarTexto(area); area.focus();
    }
    function guardarTexto(area) {
        try { localStorage.setItem(claveTexto(area.dataset.texto), area.value); } catch { /* sin almacenamiento */ }
        pintarControl(area.dataset.texto);
    }
    function cargarTextos() {
        $$('[data-texto]').forEach(area => {
            try { area.value = localStorage.getItem(claveTexto(area.dataset.texto)) || ''; } catch { /* sin almacenamiento */ }
            pintarControl(area.dataset.texto);
            if (estado.misiones[area.dataset.texto]) retro(area.dataset.texto, true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
        });
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-texto')) guardarTexto(e.target); });

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original + 3 nuevas,
       de menor a mayor dificultad. El OVA tiene un solo objetivo (o1).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Elige la opción correcta: «Right now, I ________ the database.»', opciones: ['update', 'am updating', 'updating', 'updates'], correcta: 1,
            bien: 'Correcto: sujeto + am/is/are + verbo-ing. «Right now» indica una acción en progreso.', mal: 'El present continuous necesita am/is/are + verbo-ing.', objetivo: 'o1' },
        { pregunta: '¿Cuál oración está bien escrita en present continuous?', opciones: ['She working on the documentation.', 'She is work on the documentation.', 'She is working on the documentation.', 'She works on the documentation right now.'], correcta: 2,
            bien: 'Correcto: She + is + working.', mal: 'Hace falta el auxiliar is y el verbo terminado en -ing.', objetivo: 'o1' },
        { pregunta: 'Según la regla del -ing: «write → ________»', opciones: ['writeing', 'writing', 'writting', 'wroteing'], correcta: 1,
            bien: 'Correcto: si el verbo termina en -e, quitas la e y agregas -ing.', mal: 'Recuerda la regla: si termina en -e, se quita la e antes de -ing.', objetivo: 'o1' },
        { pregunta: 'Completa en negativa: «We ________ the new version today.»', opciones: ['aren’t deploying', 'don’t deploying', 'not deploying', 'isn’t deploying'], correcta: 0,
            bien: 'Correcto: negativa = sujeto + am/is/are + not + verbo-ing. Con we va aren’t.', mal: 'En la negativa usa am not / isn’t / aren’t + verbo-ing (no don’t).', objetivo: 'o1' },
        { pregunta: 'Elige la pregunta correcta: «¿Estás ejecutando el script?»', opciones: ['Do you running the script?', 'Are you run the script?', 'Are you running the script?', 'You are running the script?'], correcta: 2,
            bien: 'Correcto: Am/Is/Are + sujeto + verbo-ing?', mal: 'Las preguntas en present continuous empiezan con am/is/are, no con do.', objetivo: 'o1' },
        { pregunta: 'En el stand-up te preguntan «¿En qué estás trabajando?». ¿Cómo se dice?', opciones: ['What do you working on?', 'What you are working on?', 'What are you work on?', 'What are you working on?'], correcta: 3,
            bien: 'Correcto: palabra wh- + are + you + working + on?', mal: 'Con palabras wh- el orden es: What + am/is/are + sujeto + verbo-ing.', objetivo: 'o1' },
        { pregunta: 'We are ___ (run) the tests now.', respuesta: ['running'],
            bien: 'Correcto: run termina en consonante + vocal + consonante, así que la n se duplica: running.', mal: 'Fíjate en la regla de la doble consonante (run → ru-n-n-ing).', objetivo: 'o1' },
        { pregunta: 'She ___ (review) the code right now.', respuesta: ['is reviewing', "'s reviewing", "she's reviewing", 'she is reviewing'],
            bien: 'Correcto: she + is + reviewing (o she’s reviewing).', mal: 'Escribe las dos palabras: el auxiliar para she y el verbo con -ing.', objetivo: 'o1' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        estructura: { p: 'They _____ deploying the update.', o: ['are', 'is', 'am'],
            exp: 'they va con are: They are deploying the update.', pista: 'Elige They en el constructor y mira qué forma de be aparece.' },
        ortografia: { p: 'plan + -ing se escribe:', o: ['planning', 'planing', 'planeing'],
            exp: 'plan termina en consonante + vocal + consonante: se duplica la n.', pista: 'Toca plan y mira la última letra.' },
        transformar: { p: 'Convierte en pregunta: He is testing the feature.', o: ['Is he testing the feature?', 'Does he testing the feature?', 'Is testing he the feature?'],
            exp: 'is pasa al inicio y el resto queda igual.', pista: 'Para preguntar no se usa does: is pasa al inicio, antes de he.' },
        vocabulario: { p: '«Ella está revisando el código»:', o: ['She\'s reviewing the code.', 'She\'s updating the code.', 'She reviewing the code.'],
            exp: 'reviewing es revisando, y she\'s trae el is.', pista: 'Escucha la viñeta Revisión: necesitas is y el verbo revisar.' }
    };
    function pintarComprobaciones() {
        $$('[data-comprobar]').forEach(caja => {
            caja.hidden = !!estado.descubrimientos[caja.dataset.comprobar];
            caja.innerHTML = `<p class="nota-mini">${I('search')} Explora la lámina: al terminar, aquí aparece una pregunta que suma 10 XP.</p>`;
        });
    }
    function abrirComprobacion(id) {
        const caja = $(`[data-comprobar="${id}"]`), d = COMPROBAR[id];
        if (caja.hidden || $('.fila-ej', caja)) return;
        caja.innerHTML = `<div class="fila-ej"><span>${d.p}</span><div>${mezclar(d.o.map((o, i) => i)).map(i => `<button type="button" data-comp="${i}">${d.o[i]}</button>`).join('')}</div></div>`;
    }
    function responderComprobacion(boton) {
        const caja = boton.closest('[data-comprobar]'), id = caja.dataset.comprobar, d = COMPROBAR[id], fila = $('.fila-ej', caja);
        const ok = boton.dataset.comp === '0';
        $$('button', fila).forEach(b => { b.classList.remove('mal'); if (ok) b.disabled = true; });
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ${d.pista}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderComprobacion(b);
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.vineta !== undefined) oirVineta(b); return; }
        if (b.hasAttribute('data-oir-oracion')) { const s = SUJETOS[cons.s], t = TAREAS[cons.t]; return voz.hablar(`${s.t} ${s.be} ${t.ing} ${t.c}.`, b); }
        if (b.hasAttribute('data-oir-ing')) return voz.hablar(orto.v < 0 ? 'working' : formaIng(VERBOS_ING[orto.v]), b);
        if (b.hasAttribute('data-oir-viva')) return voz.hablar(fraseViva(), b);
        if (b.dataset.chatElige) return elegirChat(b);
        if (b.dataset.sujeto !== undefined) { cons.s = +b.dataset.sujeto; pintarChips(); return pintarOracion(true); }
        if (b.dataset.tarea !== undefined) { cons.t = +b.dataset.tarea; pintarChips(); return pintarOracion(true); }
        if (b.dataset.verboIng !== undefined) { orto.v = +b.dataset.verboIng; pintarVerbosIng(); return pintarIng(true); }
        if (b.dataset.frase !== undefined) return elegirFrase(b);
        if (b.dataset.modo) return elegirModo(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            constructor: () => pintarOracion(false),
            ortografia: () => pintarIng(false),
            transformar: () => pintarAux(false),
            vocabulario: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla },
        alClic,
        // Al cambiar de diapositiva se calla la voz
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprobaciones(); pintarChat(); pintarChips(); pintarOracion(false); pintarVerbosIng(); pintarIng(false);
            pintarFrases(); pintarAux(false); cargarTextos();
        },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: 'Great job! Ya reportas tu trabajo en present continuous con seguridad.' }
        }
    });

    /* Misiones por casos: al fallar, la pista del caso reemplaza la cuenta que escribe
       el motor (este oyente se registra después del suyo). */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'), caso = b && b.closest('[data-pista]');
        if (!caso || !b.classList.contains('mal')) return;
        $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`).innerHTML = `${I('lightbulb')} ${caso.dataset.pista}`;
    });
})();
