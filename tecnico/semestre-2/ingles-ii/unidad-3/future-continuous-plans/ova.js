/* =========================================================
   OVA Future Continuous & Future Plans in Technology · Familia Idiomas
   (Inglés II, unidad 3). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-future-continuous-plans-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                               // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['detecta', 'modos', 'tiempos', 'errores', 'ejemplos'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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

    /* =====================================================
       COMPROBACIÓN CORTA: aparece al terminar de explorar y el
       descubrimiento llega cuando el estudiante responde bien
       ===================================================== */
    const CHEQUEOS = {
        modos: { p: 'At 3 p.m. tomorrow, we ___ the app. (en plena prueba)', ops: ['will testing', 'will be testing', 'are going to testing'], r: 1,
            si: 'will be + testing: la acción estará en progreso a las 3 p. m.', no: 'La acción en progreso necesita tres piezas: will + be + verbo-ing.' },
        tiempos: { p: '___ 2030, many schools will use AI tools. (para el año 2030)', ops: ['Next', 'By', 'Soon'], r: 1,
            si: 'By 2030 = para el año 2030.', no: 'Next va con week o semester; soon va sin fecha. ¿Cuál se usa con un año?' },
        ejemplos: { p: 'Según el roadmap, ¿qué estará haciendo el equipo mañana?', ops: ['Lanzando una plataforma', 'Estudiando ciberseguridad', 'Probando la actualización'], r: 2,
            si: 'Tomorrow, we will be testing the new software update.', no: 'Escucha otra vez la viñeta «Tomorrow».' }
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
       3.1 NOW OBSERVE: tocar la expresión de futuro
       (entre llaves, la expresión que cuenta)
       ===================================================== */
    const DETECTA = [
        'Next semester, developers {will be working} on a new mobile application.',
        'The company {is going to launch} a cloud platform soon.',
        'In the future, more teams {will be using} artificial intelligence tools.',
        'Students {will be improving} their web development skills during the course.'
    ];
    function pintarDetecta() {
        $('[data-detecta]').innerHTML = DETECTA.map((f, i) => {
            let dentro = false;
            const ws = f.split(' ').map(w => {
                if (w.startsWith('{')) dentro = true;
                const html = `<button type="button" data-palabra-det="${dentro ? 'si' : 'no'}">${w.replace(/[{}]/g, '')}</button>`;
                if (w.includes('}')) dentro = false;
                return html;
            }).join('');
            return `<div class="frase-detecta" data-frase-det="${i}"><div class="palabras">${ws}</div><p class="explica"></p></div>`;
        }).join('');
    }
    function tocarPalabra(boton) {
        const fila = boton.closest('[data-frase-det]');
        if (fila.classList.contains('bien')) return;
        if (boton.dataset.palabraDet === 'si') {
            fila.classList.add('bien');
            $$('[data-palabra-det="si"]', fila).forEach(b => b.classList.add('ok'));
            const exp = $$('[data-palabra-det="si"]', fila).map(b => b.textContent).join(' ');
            $('.explica', fila).innerHTML = `${I('check')} «${exp}»: ${/going/.test(exp) ? 'un plan (be going to).' : 'una acción en progreso en el futuro (will be + -ing).'}`;
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            $('.explica', fila).innerHTML = `${I('lightbulb')} «${boton.textContent.replace(/[.,]/g, '')}» no forma el futuro. Busca will o going to.`;
        }
        const n = $$('[data-frase-det].bien').length;
        if (n === DETECTA.length) { retro('detecta', true, '¡Eso tienen en común! Describen acciones futuras, planes o actividades en desarrollo en un momento futuro.'); descubrir('detecta', boton); }
        else retro('detecta', true, `${n} de ${DETECTA.length} oraciones.`);
    }

    /* =====================================================
       3.2 WILL, GOING TO O WILL BE + -ING (la infografía del OVA anterior)
       ===================================================== */
    const MODOS = {
        will: { t: ['The team', 'will', 'test', 'the new app.'], aux: [1], regla: 'will → futuro o predicción: lo que pasará.', formula: 'Sujeto + <b>will</b> + verbo base', etiqueta: 'Pasará', tipo: 'punto' },
        going: { t: ['The team', 'is going to', 'test', 'the new app.'], aux: [1], regla: 'be going to → intención o plan: ya está decidido.', formula: 'Sujeto + <b>am / is / are going to</b> + verbo base', etiqueta: 'Ya está planeado', tipo: 'plan' },
        continuo: { t: ['At 10 a.m. tomorrow, the team', 'will be', 'testing', 'the new app.'], aux: [1], verbo: 2, regla: 'will be + -ing → acción en progreso en un momento del futuro.', formula: 'Sujeto + <b>will be</b> + <b>verbo-ing</b>', etiqueta: 'En progreso a las 10 a.m.', tipo: 'tramo' }
    };
    const modo = { m: 'will', vistos: new Set(['will']) };
    function pintarModo(animarlo) {
        const x = MODOS[modo.m];
        $('[data-oracion-modo]').innerHTML = x.t.map((p, i) => `<span class="palabra${x.aux.includes(i) ? ' aux' : ''}${x.verbo === i ? ' verbo-base' : ''}">${p}</span>`).join('');
        $('[data-regla-modo]').textContent = x.regla;
        $('[data-formula-modo]').innerHTML = x.formula;
        const hito = $('[data-lt-hito]');
        hito.className = `lt-hito ${x.tipo}`;
        $('[data-lt-etiqueta]').textContent = x.etiqueta;
        if (!animarlo) return;
        animar('[data-oracion-modo] .aux', { scale: 1.5 }, { scale: 1, duration: .45, ease: 'back.out(2.5)' });
        animar(hito, { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.out' });
    }
    function elegirModo(boton) {
        modo.m = boton.dataset.modo;
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        pintarModo(true);
        voz.hablar(MODOS[modo.m].t.join(' '), null);
        modo.vistos.add(modo.m);
        if (modo.vistos.size === 3) abrirChequeo('modos');
    }

    /* =====================================================
       3.3 ¿CUÁNDO? Expresiones de tiempo en la línea
       ===================================================== */
    const TIEMPOS = [
        { e: 'tomorrow', es: 'mañana', x: 8, f: 'Tomorrow, we will be testing the new software update.' },
        { e: 'soon', es: 'pronto', x: 16, f: 'The company is going to launch a cloud platform soon.' },
        { e: 'next week', es: 'la próxima semana', x: 26, f: 'The developers will be working on the platform next week.' },
        { e: 'next semester', es: 'el próximo semestre', x: 44, f: 'Next semester, students will be creating digital projects with AI tools.' },
        { e: 'in the coming years', es: 'en los próximos años', x: 66, f: 'Developers will be creating smarter tools in the coming years.' },
        { e: 'by 2030', es: 'para el año 2030', x: 82, f: 'By 2030, many cities will be using smart technologies.' },
        { e: 'in the future', es: 'en el futuro', x: 95, f: 'In the future, more businesses will use cloud solutions.' }
    ];
    const tiempo = { i: -1, vistos: new Set() };
    function pintarTiempos() {
        $('[data-tiempos]').innerHTML = TIEMPOS.map((t, i) => `<button type="button" data-tiempo="${i}" aria-pressed="${i === tiempo.i}">${t.e}</button>`).join('');
        const punto = $('[data-lt-punto]');
        if (tiempo.i < 0) { punto.style.left = '0%'; punto.hidden = true; return; }
        const t = TIEMPOS[tiempo.i];
        punto.hidden = false; punto.style.left = `${t.x}%`;
        const et = $('[data-lt-tiempo]');
        et.textContent = `${t.e} · ${t.es}`;
        et.style.left = `${Math.min(Math.max(t.x, 14), 78)}%`;
        const i = t.f.toLowerCase().indexOf(t.e);
        $('[data-tiempo-ejemplo]').innerHTML = i < 0 ? t.f : `${t.f.slice(0, i)}<b class="marca">${t.f.substr(i, t.e.length)}</b>${t.f.slice(i + t.e.length)}`;
    }
    function elegirTiempo(boton) {
        tiempo.i = +boton.dataset.tiempo; tiempo.vistos.add(tiempo.i);
        pintarTiempos();
        voz.hablar(TIEMPOS[tiempo.i].f, null);
        if (tiempo.vistos.size >= 5) abrirChequeo('tiempos');
    }

    /* =====================================================
       3.4 ¿BIEN ESCRITA?
       ===================================================== */
    const ERRORES = [
        { t: 'The team will be testing the app tomorrow.', r: 0, exp: 'Correcta: will be + testing.' },
        { t: 'The team will testing the app tomorrow.', r: 1, exp: 'Falta be: will be testing.' },
        { t: 'The team be testing the app tomorrow.', r: 1, exp: 'Falta will: will be testing.' },
        { t: 'The team will be test the app tomorrow.', r: 1, exp: 'Después de will be va el verbo con -ing: testing.' },
        { t: 'We are going to redesign the website.', r: 0, exp: 'Correcta: are going to + verbo base.' },
        { t: 'The company are going to launch a new app.', r: 1, exp: 'En este curso «The company» va en singular (inglés estadounidense): is going to.' }
    ];
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map((d, i) => `<div class="fila-ej" data-fila-err="${i}"><span>${d.t}</span><div>
            <button type="button" data-err="0">${I('check')} Bien</button><button type="button" data-err="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirError(boton) {
        const fila = boton.closest('[data-fila-err]'), d = ERRORES[+fila.dataset.filaErr];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.err === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa las piezas: will + be + verbo-ing, o am / is / are + going to + verbo base.`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Ojo de editor! will be + -ing, y going to con am / is / are según el sujeto.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       3.5 ROADMAP: escuchar las cuatro viñetas
       ===================================================== */
    const oidos = new Set();
    function oirEjemplo(boton) { oidos.add(boton.dataset.ejemplo); if (oidos.size === 4) abrirChequeo('ejemplos'); }

    /* =====================================================
       MISIÓN 3: una oración en futuro por área (Exercise 3 de la guía)
       ===================================================== */
    const AREAS = [
        { n: 'Artificial intelligence', ico: 'bot' }, { n: 'Cybersecurity', ico: 'shield-check' }, { n: 'Cloud computing', ico: 'cloud' },
        { n: 'Web development', ico: 'code-xml' }, { n: 'Mobile applications', ico: 'smartphone' }
    ];
    const claveAreas = 'ova-future-continuous-plans-m3';
    const FUTURO = /(?:\b(?:will|won't)|'ll) [a-z]+|\bgoing to [a-z]+/;
    const ADV = '(?: (?:not|also|now|always|still|never|soon|probably|really|definitely|certainly|surely))*';
    // Lo que va después de will o going to: verbos base que terminan en -ing o -ed no son un error
    const TRAS_FUTURO = `((?:\\b(?:will|won't)|'ll|\\bgoing to)${ADV}) `;
    const CON_ING = new RegExp(TRAS_FUTURO + '(?!(?:bring|sing|ring|string|spring|swing|during|something|nothing|everything|anything)\\b)[a-z]{2,}ing\\b');
    const CON_ED = new RegExp(TRAS_FUTURO + '(?!(?:need|feed|speed|embed|exceed|proceed|succeed|shed|indeed)\\b)[a-z]{2,}ed\\b');
    const CON_S = new RegExp(TRAS_FUTURO + '(?:is|are|has|uses|changes|helps|improves|creates|grows|protects|transforms|makes|becomes|gives|needs|works|develops|replaces|brings|continues)\\b');
    function errorFuturo(v) {
        const ing = v.match(CON_ING);
        if (ing && !/^going/.test(ing[1])) return 'Después de will, para la acción en progreso, va be: will be + verbo-ing.';
        if (!/\bthere will be\b/.test(v) && /\bwill be (use|work|test|create|develop|improve|learn|study|make|build|change|transform|grow|launch|protect)\b/.test(v)) return 'Después de will be va el verbo con -ing (will be using, will be working…).';
        if (ing) return 'Después de going to va el verbo base: going to use, no going to using.';
        if (/\bwill (to|going)\b/.test(v)) return 'Después de will va el verbo base, sin «to».';
        if (CON_ED.test(v) || CON_S.test(v)) return 'Después de will y de going to va el verbo base: will change, no will changes ni will changed.';
        // Basta con que haya una forma de be antes de «going to»: is also going to, isn't going to, Is AI going to…?
        const antes = v.split(/\bgoing to\b/);
        if (antes.length > 1 && !/\b(am|is|are|was|were|be|isn't|aren't|wasn't|weren't)\b|'(m|s|re)\b/.test(antes[0])) return 'Falta am / is / are antes de going to.';
        if (/^(artificial intelligence|ai|cybersecurity|cloud computing|web development) (are|aren't)\b/.test(v)) return 'El sujeto es singular: usa is going to.';
        if (/^mobile (applications|apps) (is|isn't)\b/.test(v)) return '«Mobile applications» es plural: usa are going to.';
        return '';
    }
    function pintarAreas() {
        let guardados = [];
        try { guardados = JSON.parse(localStorage.getItem(claveAreas) || '[]'); } catch { /* sin almacenamiento */ }
        $('[data-por-area]').innerHTML = AREAS.map((a, i) => `<div class="tec-linea entra" data-area="${i}">
            <span class="tec-etiqueta">${I(a.ico)} ${a.n}</span>
            <input type="text" data-area-input="${i}" autocomplete="off" spellcheck="false" aria-label="Futuro de ${a.n}" placeholder="${a.n} will …" value="${(guardados[i] || '').replace(/"/g, '&quot;')}">
            <p class="explica"></p></div>`).join('');
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tus oraciones.');
    }
    function revisarAreas(boton) {
        let bien = 0;
        AREAS.forEach((a, i) => {
            const caja = $(`[data-area="${i}"]`), v = normalizar($(`[data-area-input="${i}"]`, caja).value);
            const palabras = (v.match(/[a-z']+/g) || []).length;
            let pista = '';
            if (!v) pista = 'Escribe una oración.';
            else if (palabras < 3) pista = 'Escribe una oración completa sobre esta área.';
            else pista = errorFuturo(v) || (FUTURO.test(v) ? '' : 'Usa una estructura de futuro: will, be going to o will be + -ing.');
            const ok = !pista;
            caja.classList.toggle('bien', ok); caja.classList.toggle('mal', !ok);
            $('.explica', caja).innerHTML = ok ? `${I('check')} Habla del futuro.` : `${I('lightbulb')} ${pista}`;
            if (ok) bien++;
        });
        if (bien === AREAS.length) {
            const nueva = completarMision('m3', 'visionario', 40, boton);
            retro('m3', true, nueva ? '¡Cinco proyecciones! Cópialas y entrégalas por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, `${bien} de ${AREAS.length} bien. Corrige las que están en rojo.`);
    }
    function copiarAreas(boton) {
        const texto = AREAS.map((_, i) => $(`[data-area-input="${i}"]`).value.trim()).filter(Boolean).join('\n'), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-area-input]')) return;
        try { localStorage.setItem(claveAreas, JSON.stringify(AREAS.map((_, i) => $(`[data-area-input="${i}"]`).value))); } catch { /* sin almacenamiento */ }
    });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál oración usa correctamente el future continuous?', opciones: ['The team will be testing the app tomorrow.', 'The team testing the app tomorrow.', 'The team will testing the app tomorrow.', 'The team be testing the app tomorrow.'], correcta: 0,
            bien: 'Correcto: will be + testing.', mal: 'El future continuous necesita las tres piezas: will + be + verbo-ing.', objetivo: 'o2' },
        { pregunta: '¿Qué estructura expresa mejor un plan futuro?', opciones: ['is going to', 'goes to', 'went to', 'is go to'], correcta: 0,
            bien: 'Correcto: be going to expresa intención o plan.', mal: 'goes to es presente y went to es pasado. El plan lleva be + going to.', objetivo: 'o1' },
        { pregunta: 'Completa correctamente la oración: Next semester, students __________ new programming tools.', opciones: ['will be learning', 'learning', 'will learned', 'are learned'], correcta: 0,
            bien: 'Correcto: will be learning.', mal: 'Next semester pide futuro: will be + verbo-ing.', objetivo: 'o2' },
        { pregunta: '¿Cuál oración describe una intención o plan?', opciones: ['The server is on the table.', 'We are going to redesign the website.', 'The browser opens quickly.', 'The code is short.'], correcta: 1,
            bien: 'Correcto: are going to + redesign.', mal: 'Busca la oración con going to.', objetivo: 'o3' },
        { pregunta: '¿Qué expresión indica una acción en progreso en un momento futuro?', opciones: ['will be working', 'worked', 'is work', 'was working yesterday'], correcta: 0,
            bien: 'Correcto: will be + -ing.', mal: 'La acción en progreso en el futuro usa will be + -ing.', objetivo: 'o2' },
        { pregunta: '¿Cuál de estas opciones habla del futuro de forma correcta?', opciones: ['More companies will use cloud services.', 'More companies use cloud services tomorrow.', 'More companies will using cloud services.', 'More companies are use cloud services.'], correcta: 0,
            bien: 'Correcto: will + verbo base.', mal: 'Después de will va el verbo base.', objetivo: 'o1' },
        { pregunta: 'La expresión «by 2030» se usa para:', opciones: ['hablar de una referencia temporal futura', 'hablar del pasado', 'describir una orden', 'comparar objetos'], correcta: 0,
            bien: 'Correcto: para el año 2030.', mal: 'Recuerda la línea de tiempo de la lámina «¿Cuándo?».', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve hablar de future plans en tecnología?', opciones: ['Para describir los equipos que ya existen', 'Para comunicar proyectos, intenciones y acciones previstas', 'Para reportar un error que ya se resolvió', 'Para dar instrucciones paso a paso'], correcta: 1,
            bien: 'Correcto: los planes cuentan lo que el equipo hará o piensa hacer.', mal: 'Piensa en la lámina «¿Para qué sirve?».', objetivo: 'o3' },
        { pregunta: 'Completa correctamente: The developer __________ release a new digital platform soon.', opciones: ['is going to', 'going', 'are going to', 'will be release'], correcta: 0,
            bien: 'Correcto: The developer (singular) + is going to.', mal: '«The developer» es singular y going to necesita is.', objetivo: 'o3' },
        { pregunta: '¿Cuál opción expresa mejor una proyección tecnológica?', opciones: ['Developers will be creating smarter tools in the coming years.', 'Developers creating smarter tools yesterday.', 'Developers are created smarter tools.', 'Developers smarter tools next year.'], correcta: 0,
            bien: 'Correcto: will be creating + in the coming years.', mal: 'Busca la oración con will be + -ing y una referencia futura.', objetivo: 'o2' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.chequeoOp !== undefined) return responderChequeo(b);
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.ejemplo !== undefined) oirEjemplo(b); return; }
        if (b.dataset.palabraDet) return tocarPalabra(b);
        if (b.dataset.modo) return elegirModo(b);
        if (b.hasAttribute('data-oir-modo')) return voz.hablar(MODOS[modo.m].t.join(' '), b);
        if (b.dataset.tiempo !== undefined) return elegirTiempo(b);
        if (b.hasAttribute('data-oir-tiempo')) return tiempo.i >= 0 && voz.hablar(TIEMPOS[tiempo.i].f, b);
        if (b.dataset.err !== undefined) return elegirError(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            modos: () => pintarModo(false),
            ejemplos: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { 'revisar-areas': revisarAreas, 'copiar-areas': copiarAreas },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarDetecta(); pintarModo(false); pintarTiempos(); pintarErrores(); pintarAreas(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya comunicas planes y proyecciones tecnológicas en inglés.' }
        }
    });
})();
