/* =========================================================
   OVA Modal Verbs for Technical Recommendations · Familia Idiomas
   (Inglés II, unidad 3). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modal-verbs-v1',  // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                   // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['falta', 'fuerza', 'estructura', 'negativas', 'ejemplos'],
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

    // Explicación debajo de una fila .fila-ej (se crea la primera vez)
    function explicar(fila, html) {
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = html;
    }

    /* =====================================================
       COMPROBACIÓN CORTA: aparece al terminar de explorar y el
       descubrimiento llega cuando el estudiante responde bien
       ===================================================== */
    const CHEQUEOS = {
        fuerza: { p: 'Quieres sugerir algo con mucha cortesía: You ___ try another editor.', ops: ['must', 'should', 'could'], r: 2,
            si: 'could es la sugerencia más suave.', no: 'must obliga y should aconseja. ¿Cuál está en el punto más suave del termómetro?' },
        ejemplos: { p: 'El líder dice «You must back up the database». ¿Puedes omitirlo?', ops: ['Sí, es solo un consejo', 'No, es obligatorio', 'Sí, es una opción más'], r: 1,
            si: 'must expresa obligación: no se puede omitir.', no: 'Fíjate en el modal: must es el más fuerte de los cuatro.' }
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
       3.1 ¿QUÉ LES FALTA? Las cuatro instrucciones de la guía
       ===================================================== */
    const FALTA = [
        { f: 'use Python for data analysis.', s: 'Python y R sirven; el equipo elige.', r: 'can' },
        { f: 'update the library to version 3.0.', s: 'No es obligatorio, pero es lo mejor.', r: 'should' },
        { f: 'test the API before going live.', s: 'Regla del proyecto: sin pruebas no se publica.', r: 'must' },
        { f: 'deploy the application to the cloud.', s: 'También funciona en el servidor local; ambas opciones sirven.', r: 'can' }
    ];
    const NIVEL = {
        can: { txt: 'Posible', ico: 'circle-check', exp: 'Es una opción posible.' },
        should: { txt: 'Recomendado', ico: 'badge-check', exp: 'Es un consejo: lo mejor es hacerlo.' },
        must: { txt: 'Obligatorio', ico: 'alert-triangle', exp: 'Es una obligación: no se puede omitir.' }
    };
    const may = s => s.charAt(0).toUpperCase() + s.slice(1);
    function pintarFalta() {
        $('[data-falta]').innerHTML = FALTA.map((f, i) => `<div class="fila-ej" data-fila-falta="${i}"><span><span data-frase-falta>${may(f.f)}</span> <small class="situacion">${f.s}</small></span><div>${
            Object.entries(NIVEL).map(([m, n]) => `<button type="button" data-falta-modal="${m}">${I(n.ico)} ${n.txt}</button>`).join('')}</div></div>`).join('');
    }
    function elegirFalta(boton) {
        const fila = boton.closest('[data-fila-falta]'), m = boton.dataset.faltaModal, { f, r } = FALTA[+fila.dataset.filaFalta];
        if (fila.classList.contains('bien')) return;
        const ok = m === r;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (!ok) {
            explicar(fila, `${I('lightbulb')} «${NIVEL[m].txt}» no encaja. Lee la situación: ¿hay varias opciones, es un consejo o es una regla?`);
            return retro('falta', false, `${$$('[data-falta] .fila-ej.bien').length} de ${FALTA.length} instrucciones con modal.`);
        }
        $('[data-frase-falta]', fila).innerHTML = `You <b class="marca">${m}</b> ${f}`;
        explicar(fila, `${I('check')} ${NIVEL[m].exp}`);
        animar($('[data-frase-falta] .marca', fila), { scale: 1.6 }, { scale: 1, duration: .45, ease: 'back.out(2.5)' });
        voz.hablar(`You ${m} ${f}`, null);
        const n = $$('[data-falta] .fila-ej.bien').length;
        if (n === FALTA.length) { retro('falta', true, '¡Eso faltaba! Con un modal el equipo sabe si es una opción, un consejo o una obligación.'); descubrir('falta', boton); }
        else retro('falta', true, `${n} de ${FALTA.length} instrucciones con modal.`);
    }

    /* =====================================================
       3.2 TERMÓMETRO DE FUERZA: could → can → should → must
       ===================================================== */
    const FUERZA = [
        { m: 'could', es: 'podría', uso: 'Sugerencia cortés: la opción más suave.', f: 'You could try using a different framework.' },
        { m: 'can', es: 'puede', uso: 'Opción posible. También expresa habilidad: The server can handle 10,000 users.', f: 'You can use Visual Studio Code for web development.' },
        { m: 'should', es: 'debería', uso: 'Recomendación: lo aconsejable.', f: 'You should always comment your code.' },
        { m: 'must', es: 'debe', uso: 'Obligación o necesidad: no hay opción.', f: 'You must back up the database before making changes.' }
    ];
    const vistosFuerza = new Set([0]);
    function pintarFuerza(animarlo) {
        const i = +$('[data-fuerza]').value, x = FUERZA[i];
        $('[data-marcas]').innerHTML = FUERZA.map((y, k) => `<li class="${k === i ? 'activa' : ''}"><button type="button" data-marca="${k}">${y.m}</button><small>${y.es}</small></li>`).join('');
        $('[data-fuerza-barra]').style.width = `${25 + i * 25}%`;
        $('[data-fuerza-frase]').innerHTML = x.f.replace(x.m, `<b class="marca">${x.m}</b>`);
        $('[data-fuerza-regla]').textContent = `${x.m} → ${x.es} · ${x.uso}`;
        if (!animarlo) return;
        animar('[data-fuerza-frase] .marca', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2)' });
        vistosFuerza.add(i);
        if (vistosFuerza.size === FUERZA.length) abrirChequeo('fuerza');
    }

    /* =====================================================
       3.3 ESTRUCTURA: modal + verbo base
       ===================================================== */
    const ESTRUCTURA = [
        { t: 'You should update the software regularly.', r: 0, exp: 'Correcta: should + update (verbo base).' },
        { t: 'You should to update the software.', r: 1, exp: 'Después del modal no va «to»: should update.' },
        { t: 'She can write clean code.', r: 0, exp: 'Correcta: el modal no cambia con she.' },
        { t: 'She cans write clean code.', r: 1, exp: 'Los modales no llevan -s: she can.' },
        { t: 'You must updating the server.', r: 1, exp: 'Después del modal va el verbo base: must update.' }
    ];
    function pintarEstructura() {
        $('[data-estructura]').innerHTML = ESTRUCTURA.map((d, i) => `<div class="fila-ej" data-fila-est="${i}"><span>${d.t}</span><div>
            <button type="button" data-est="0">${I('check')} Bien</button><button type="button" data-est="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirEstructura(boton) {
        const fila = boton.closest('[data-fila-est]'), d = ESTRUCTURA[+fila.dataset.filaEst];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.est === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        explicar(fila, ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Fíjate en lo que va después del modal: ¿hay «to», -s o -ing?`);
        const n = $$('[data-estructura] .fila-ej.bien').length;
        if (n === ESTRUCTURA.length) { retro('estructura', true, '¡Bien! Modal + verbo base, sin to, sin -s y sin -ing.'); descubrir('estructura', boton); }
        else retro('estructura', ok, `${n} de ${ESTRUCTURA.length} bien.`);
    }

    /* =====================================================
       3.4 NEGATIVAS: no es posible, no se recomienda, prohibido
       ===================================================== */
    const NEGATIVAS = [
        { t: 'You mustn’t share your password.', r: 'prohibido', exp: 'mustn’t (must not): prohibición.' },
        { t: 'The old server can’t handle 10,000 users.', r: 'imposible', exp: 'can’t (cannot): no es posible.' },
        { t: 'You shouldn’t push code without testing it.', r: 'desaconsejado', exp: 'shouldn’t: no se recomienda.' },
        { t: 'We couldn’t connect to the database yesterday.', r: 'imposible', exp: 'couldn’t: no fue posible (pasado de can’t).' },
        { t: 'Developers must not delete production data.', r: 'prohibido', exp: 'must not: está prohibido.' },
        { t: 'You shouldn’t use very long function names.', r: 'desaconsejado', exp: 'shouldn’t: es un mal hábito, no una regla.' }
    ];
    const OPC_NEG = [['imposible', 'circle-help', 'No es posible'], ['desaconsejado', 'message-square', 'No se recomienda'], ['prohibido', 'ban', 'Prohibido']];
    function pintarNegativas() {
        $('[data-negativas]').innerHTML = NEGATIVAS.map((d, i) => `<div class="fila-ej" data-fila-neg="${i}"><span>${d.t}</span><div>${
            OPC_NEG.map(([k, ico, txt]) => `<button type="button" data-neg="${k}">${I(ico)} ${txt}</button>`).join('')}</div></div>`).join('');
    }
    function elegirNegativa(boton) {
        const fila = boton.closest('[data-fila-neg]'), d = NEGATIVAS[+fila.dataset.filaNeg];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.neg === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        explicar(fila, ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} can’t: no es posible · shouldn’t: no se recomienda · mustn’t: prohibido.`);
        const n = $$('[data-negativas] .fila-ej.bien').length;
        if (n === NEGATIVAS.length) { retro('negativas', true, '¡Bien! mustn’t prohíbe; shouldn’t solo desaconseja.'); descubrir('negativas', boton); }
        else retro('negativas', ok, `${n} de ${NEGATIVAS.length} bien.`);
    }

    /* =====================================================
       3.5 EJEMPLOS: escuchar las cuatro viñetas
       ===================================================== */
    const oidos = new Set();
    function oirEjemplo(boton) { oidos.add(boton.dataset.ejemplo); if (oidos.size === 4) abrirChequeo('ejemplos'); }

    /* =====================================================
       MISIÓN 3: texto de 4 a 5 líneas con los cuatro modales
       ===================================================== */
    const claveTexto = 'ova-modal-verbs-texto-m3';
    const claveTema = 'ova-modal-verbs-tema-m3';
    const MODALES = { can: /\b(can|can't|cannot)\b/, could: /\bcould(n't)?\b/, should: /\bshould(n't)?\b/, must: /\bmust(n't)?\b/ };
    // Errores: modal + to, modal + verbo con -ing, modal + verbo con -s (los más comunes)
    const ERROR = /\b(can|could|should|must)(n't| not)? (to [a-z]+|(?!bring|string|ring|sing|thing)[a-z]{2,}ing|(updates|uses|writes|tests|runs|installs|deploys|makes|has|does|needs|works|creates|follows|checks|fixes|backs|tries|gives|keeps|learns|protects|saves|chooses))\b|\bcans\b|\bmusts\b|\bshoulds\b/;
    const PLANTILLA = ['You can …', 'You could …', 'You should …', 'You must …'].join('\n');
    function medirM3(texto) {
        const ls = texto.split(/\n/).map(l => normalizar(l)).filter(l => /[a-z]{2,}\s+[a-z]{2,}/.test(l) && !/…/.test(l));
        const todo = ls.join('\n');
        const usados = Object.keys(MODALES).filter(m => MODALES[m].test(todo));
        const err = ls.filter(l => ERROR.test(l)).length;
        return [
            { req: 'lineas', n: ls.length, etiqueta: String(ls.length), ok: ls.length >= 4 && ls.length <= 5, txt: ls.length > 5 ? 'dejar máximo 5 líneas' : `${Math.max(4 - ls.length, 0)} línea(s) más` },
            { req: 'modales', n: usados.length, meta: 4, ok: usados.length === 4, txt: 'modal(es): ' + Object.keys(MODALES).filter(m => !usados.includes(m)).join(', ') },
            { req: 'errores', n: err, meta: null, etiqueta: err ? `${err} por corregir` : '✓', ok: err === 0, txt: 'usar el verbo base después del modal (should update, no should to update ni should updates)' }
        ];
    }
    function pintarControl() {
        medirM3($('[data-texto="m3"]').value).forEach(c => {
            const li = $(`[data-control="m3"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || `${Math.min(c.n, c.meta)}/${c.meta}`;
        });
    }
    function revisarTexto(boton) {
        const faltan = medirM3($('[data-texto="m3"]').value).filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'asesor', 40, boton);
            retro('m3', true, nueva ? '¡Recomendaciones claras y con la fuerza justa! Cópialas y entrégalas por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. Una oración por línea.');
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m3"]'), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select()); else area.select();
    }
    function usarPlantilla() {
        const area = $('[data-texto="m3"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + PLANTILLA : PLANTILLA;
        guardarTexto(); area.focus();
    }
    function guardarTexto() { try { localStorage.setItem(claveTexto, $('[data-texto="m3"]').value); } catch { /* sin almacenamiento */ } pintarControl(); }
    function elegirTema(boton) {
        $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        try { localStorage.setItem(claveTema, boton.dataset.tema); } catch { /* sin almacenamiento */ }
    }
    function cargar() {
        try {
            $('[data-texto="m3"]').value = localStorage.getItem(claveTexto) || '';
            const t = localStorage.getItem(claveTema);
            if (t) $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === t)));
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-texto="m3"]')) guardarTexto();
        else if (e.target.matches('[data-fuerza]')) pintarFuerza(true);
    });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía (opciones mezcladas).
       Las preguntas 6 y 9 llevan pista para que solo una opción sea válida.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál verbo modal se usa para expresar una obligación?', opciones: ['Can', 'Could', 'Should', 'Must'], correcta: 3,
            bien: 'Correcto: must expresa obligación.', mal: 'Recuerda el termómetro: el modal más fuerte es la obligación.', objetivo: 'o1' },
        { pregunta: 'Elige la oración correctamente escrita:', opciones: ['You should to update the software.', 'You should update the software.', 'You should updating the software.', 'You should updates the software.'], correcta: 1,
            bien: 'Correcto: should + verbo base.', mal: 'Después del modal va el verbo base: sin to, sin -ing y sin -s.', objetivo: 'o2' },
        { pregunta: '¿Qué verbo modal expresa una habilidad en el presente?', opciones: ['Must', 'Should', 'Can', 'Could'], correcta: 2,
            bien: 'Correcto: can expresa habilidad en el presente; could, en el pasado.', mal: 'Piensa en «She can write clean code»: ¿qué expresa?', objetivo: 'o1' },
        { pregunta: 'Completa la oración correctamente: You ________ always back up your data. (it is recommended)', opciones: ['can', 'could', 'should', 'must not'], correcta: 2,
            bien: 'Correcto: es una recomendación: should.', mal: 'Hacer copias de seguridad es un buen consejo. ¿Qué modal recomienda?', objetivo: 'o2' },
        { pregunta: '¿Cuál es la diferencia principal entre «should» y «must»?', opciones: ['No hay diferencia', 'Should es una recomendación, must es una obligación', 'Must es una sugerencia, should es una obligación', 'Ambos expresan posibilidad'], correcta: 1,
            bien: 'Correcto: should aconseja; must obliga.', mal: 'Revisa el termómetro: should está antes que must.', objetivo: 'o1' },
        { pregunta: 'Elige la opción correcta: The server ________ handle 10,000 users. (it has the ability)', opciones: ['should', 'can', 'must', 'could'], correcta: 1,
            bien: 'Correcto: es una capacidad del servidor: can.', mal: 'La pista habla de una habilidad. ¿Qué modal la expresa?', objetivo: 'o3' },
        { pregunta: '¿Cuál de las siguientes oraciones expresa una recomendación?', opciones: ['You can write code in Python.', 'You must not delete the database.', 'You should use version control.', 'You could try a different approach.'], correcta: 2,
            bien: 'Correcto: should expresa recomendación.', mal: 'La recomendación se expresa con should.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la forma negativa correcta de «must» para expresar prohibición?', opciones: ['Must don’t', 'Not must', 'Must not / Mustn’t', 'Don’t must'], correcta: 2,
            bien: 'Correcto: must not o mustn’t.', mal: 'El modal no usa do / don’t: se le agrega not.', objetivo: 'o3' },
        { pregunta: 'Completa correctamente: You ________ try using Linux for better server performance. (it is a soft, polite suggestion)', opciones: ['must', 'can', 'could', 'should not'], correcta: 2,
            bien: 'Correcto: una sugerencia cortés: could.', mal: 'La pista pide la sugerencia más suave y cortés. ¿Qué modal la expresa?', objetivo: 'o2' },
        { pregunta: 'Elige la opción correcta: Developers ________ write documentation for every project. (it is recommended)', opciones: ['could', 'can', 'should', 'might'], correcta: 2,
            bien: 'Correcto: es una buena práctica: should.', mal: 'Documentar es una buena práctica: ¿qué modal la recomienda?', objetivo: 'o2' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.chequeoOp !== undefined) return responderChequeo(b);
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.ejemplo !== undefined) oirEjemplo(b); return; }
        if (b.dataset.faltaModal) return elegirFalta(b);
        if (b.dataset.marca !== undefined) { $('[data-fuerza]').value = b.dataset.marca; return pintarFuerza(true); }
        if (b.hasAttribute('data-oir-fuerza')) return voz.hablar(FUERZA[+$('[data-fuerza]').value].f, b);
        if (b.dataset.est !== undefined) return elegirEstructura(b);
        if (b.dataset.neg) return elegirNegativa(b);
        if (b.dataset.tema) return elegirTema(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            ejemplos: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarFalta(); pintarFuerza(false); pintarEstructura(); pintarNegativas(); cargar(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya recomiendas con la fuerza justa en inglés.' }
        }
    });
})();
