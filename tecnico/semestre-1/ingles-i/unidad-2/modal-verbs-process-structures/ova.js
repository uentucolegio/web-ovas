/* =========================================================
   OVA Modal Verbs & Process Structures · Familia Idiomas
   (Inglés I, unidad 2). Migrado del formato anterior: modales,
   ejemplos, actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modal-verbs-process-structures-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                      // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['modales', 'fuerza', 'estructura', 'proceso', 'micro'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
    const resaltar = (f, m) => f.replace(new RegExp(`\\b(${m})\\b`, 'i'), '<b class="marca">$1</b>');

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        modales: { q: 'Una app te recomienda guardar tu trabajo: «You ___ save your work.» ¿Qué modal va?', o: ['should', 'must', 'might'], r: 0,
            bien: 'Es una recomendación: should.', mal: 'No es obligatorio ni dudoso: es un consejo. Busca el modal de recomendación.' },
        fuerza: { q: '¿Cuál de estas instrucciones es la más fuerte?', o: ['You could restart it.', 'You should restart it.', 'You must restart it.'], r: 2,
            bien: 'Must no deja otra opción: es una obligación.', mal: 'Mira la escala otra vez: ¿qué modal está al final, en «debes»?' },
        proceso: { q: 'Según el proceso, ¿qué paso es obligatorio?', o: ['Close other applications', 'Run the setup file', 'Restart your computer'], r: 2,
            bien: 'El paso dice «you must restart»: must marca lo obligatorio.', mal: 'Busca el paso que usa must. Should aconseja y can da una posibilidad.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (estado.descubrimientos[id] || caja.firstElementChild) return;
        caja.innerHTML = `<div class="fila-ej"><span>${c.q}</span><div>${mezclar(c.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div></div>`;
        animar(caja.firstElementChild, { y: 14 }, { y: 0, duration: .35, ease: 'power2.out' });
        if (ova.MOVIL && caja.getBoundingClientRect().bottom > innerHeight) caja.scrollIntoView({ block: 'nearest' });
    }
    function responderPregunta(boton) {
        const fila = boton.closest('.fila-ej'), id = boton.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.comp === c.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${c.bien}` : `${I('lightbulb')} ${c.mal}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       3.1 SEIS HERRAMIENTAS (el contenido del OVA anterior)
       ===================================================== */
    const MODALES = [
        { m: 'can', t: 'Capacidad y posibilidad', d: 'Se usa para expresar habilidad, capacidad o posibilidad de hacer algo.', e: ['You can install the software easily.', 'This program can process large files.'] },
        { m: 'could', t: 'Posibilidad pasada y cortesía', d: 'Se usa para posibilidades en el pasado o para hacer sugerencias de manera cortés.', e: ['You could try restarting the application.', 'The system could handle more users before.'] },
        { m: 'should', t: 'Recomendación y consejo', d: 'Se usa para dar consejos, recomendaciones o sugerir lo que es mejor hacer.', e: ['You should save your work frequently.', 'Users should read the documentation first.'] },
        { m: 'must', t: 'Obligación y necesidad', d: 'Se usa para expresar obligación fuerte, necesidad o requisitos obligatorios.', e: ['Our team in Montería must create a backup every Friday.', 'The password must contain at least 8 characters.'] },
        { m: 'may', t: 'Posibilidad y permiso formal', d: 'Se usa para expresar posibilidad o permiso formal.', e: ['The update may take several minutes to complete.', 'You may close the window now.'] },
        { m: 'might', t: 'Posibilidad incierta', d: 'Expresa algo posible, pero no seguro. Suele sonar un poco menos seguro que may, aunque muchos hablantes los usan igual.', e: ['You might encounter this error occasionally.', 'The system might need additional memory.'] }
    ];
    const ficha = { i: 0, vistos: new Set([0]) };
    function pintarModales(animarlo) {
        $('[data-modales]').innerHTML = MODALES.map((x, i) => `<button type="button" data-modal="${i}" aria-pressed="${i === ficha.i}">${x.m}</button>`).join('');
        const x = MODALES[ficha.i];
        $('[data-ficha-modal]').innerHTML = `<h3>${x.m.toUpperCase()} · ${x.t}</h3><p>${x.d}</p>
            <p class="formula-estructura">Sujeto + <b>${x.m}</b> + verbo base</p>
            ${x.e.map(f => `<div class="ejemplo-oir"><span>${resaltar(f, x.m)}</span><button type="button" class="oir" data-oir="${f}" aria-label="Escuchar">${I('volume-2')}</button></div>`).join('')}`;
        if (animarlo) animar('[data-ficha-modal]', { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .35, ease: 'power2.out' });
    }
    function elegirModal(boton) {
        ficha.i = +boton.dataset.modal; ficha.vistos.add(ficha.i);
        pintarModales(true);
        if (ficha.vistos.size >= 5) preguntar('modales');
    }

    /* =====================================================
       3.2 ¿QUÉ TAN FUERTE ES?
       ===================================================== */
    const FUERZA = [
        { m: 'might', f: 'You might restart the server.', n: 'might: tal vez haga falta, no es seguro.' },
        { m: 'may', f: 'You may restart the server.', n: 'may: es posible, o tienes permiso para hacerlo.' },
        { m: 'could', f: 'You could restart the server.', n: 'could: una sugerencia cortés, una opción.' },
        { m: 'can', f: 'You can restart the server.', n: 'can: puedes hacerlo, es una posibilidad real.' },
        { m: 'should', f: 'You should restart the server.', n: 'should: es lo recomendable, un consejo.' },
        { m: 'must', f: 'You must restart the server.', n: 'must: es obligatorio, no hay otra opción.' }
    ];
    const fuerza = { vistos: new Set([4]) };
    function pintarFuerza(i, animarlo) {
        const x = FUERZA[i];
        $('[data-escala-relleno]').style.width = `${Math.round((i + 1) / FUERZA.length * 100)}%`;
        $$('.escala-marcas li').forEach((li, k) => li.classList.toggle('activa', k === i));
        $('[data-frase-fuerza]').innerHTML = x.f.replace(x.m, `<span class="adverbio">${x.m}</span>`);
        $('[data-nota-fuerza]').textContent = x.n;
        if (animarlo) animar('[data-frase-fuerza] .adverbio', { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function moverFuerza(i) {
        pintarFuerza(i, true);
        fuerza.vistos.add(i);
        if (fuerza.vistos.size >= 5) preguntar('fuerza');
    }

    /* =====================================================
       3.3 ¿BIEN ESCRITA?
       ===================================================== */
    const ERRORES = [
        { t: 'You must restart the server.', r: 0, exp: 'Correcta: must + restart.' },
        { t: 'You must to restart the server.', r: 1, exp: 'Después del modal no va «to»: You must restart.' },
        { t: 'The program cans process large files.', r: 1, exp: 'Los modales nunca llevan -s: The program can process.' },
        { t: 'You should saving your work.', r: 1, exp: 'Después del modal va el verbo base: You should save.' },
        { t: 'The update may take several minutes.', r: 0, exp: 'Correcta: may + take.' },
        { t: 'The system can processes the data.', r: 1, exp: 'El verbo tampoco lleva -s: The system can process.' }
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
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa: modal + verbo base, sin «to», sin «-s» y sin «-ing».`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Estructura dominada! Modal + verbo base, siempre igual con cualquier sujeto.'); descubrir('estructura', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       3.4 UN PROCESO DE INSTALACIÓN (el ejemplo del OVA anterior)
       ===================================================== */
    const PASOS = [
        { en: 'First, you should close other applications.', m: 'should', es: 'Primero, deberías cerrar otras aplicaciones.', ico: 'layers' },
        { en: 'Then, you must download the installer.', m: 'must', es: 'Después, debes descargar el instalador.', ico: 'cloud' },
        { en: 'Next, you can run the setup file.', m: 'can', es: 'Luego, puedes ejecutar el archivo de instalación.', ico: 'play' },
        { en: 'The installation may require administrator privileges.', m: 'may', es: 'La instalación puede requerir permisos de administrador.', ico: 'lock' },
        { en: 'Finally, you must restart your computer.', m: 'must', es: 'Por último, debes reiniciar el computador.', ico: 'refresh-cw' }
    ];
    const oidosPasos = new Set();
    function pintarPasos() {
        $('[data-pasos-tec]').innerHTML = PASOS.map((p, i) => `<li><button type="button" data-paso="${i}">${I(p.ico)}<span>${resaltar(p.en, p.m)}</span><small>${p.es}</small></button></li>`).join('');
    }
    function oirPaso(boton) {
        const i = +boton.dataset.paso;
        voz.hablar(PASOS[i].en, boton);
        boton.classList.add('oido'); oidosPasos.add(i);
        if (oidosPasos.size === PASOS.length) preguntar('proceso');
    }

    /* =====================================================
       3.5 ¿CUÁL MODAL VA? (micro quiz del OVA anterior, con pista)
       ===================================================== */
    const MICRO = [
        { t: 'You ___ install the software easily.', p: 'capacidad', o: ['can', 'should', 'must', 'may'], r: 'can' },
        { t: 'Users ___ read the documentation first.', p: 'consejo', o: ['can', 'should', 'must', 'might'], r: 'should' },
        { t: 'You ___ restart the server after the update.', p: 'obligación', o: ['can', 'should', 'must', 'may'], r: 'must' },
        { t: 'The system ___ require additional configuration.', p: 'posibilidad', o: ['should', 'must', 'may'], r: 'may' },
        { t: 'You ___ try using a different browser.', p: 'sugerencia cortés', o: ['can', 'could', 'should', 'must'], r: 'could' }
    ];
    function pintarMicro() {
        $('[data-micro]').innerHTML = MICRO.map((d, i) => `<div class="fila-ej" data-fila-micro="${i}"><span>${d.t.replace('___', '<b data-hueco>____</b>')} <small class="pista-micro">(${d.p})</small></span><div>
            ${d.o.map(o => `<button type="button" data-micro-op="${o}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirMicro(boton) {
        const fila = boton.closest('[data-fila-micro]'), d = MICRO[+fila.dataset.filaMicro];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.microOp === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) { $('[data-hueco]', fila).textContent = d.r; animar($('[data-hueco]', fila), { scale: 1.5 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); }
        const n = $$('[data-micro] .fila-ej.bien').length;
        if (n === MICRO.length) { retro('micro', true, '¡Cinco de cinco! Cada modal tiene su trabajo.'); descubrir('micro', boton); }
        else retro('micro', ok, ok ? `${n} de ${MICRO.length}.` : 'Lee la pista: ¿capacidad, consejo, obligación o posibilidad?');
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar instrucciones
       ===================================================== */
    const ORDENAR = [
        ['You', 'can', 'install', 'the', 'software', 'easily', '.'],
        ['You', 'should', 'save', 'your', 'work', 'frequently', '.'],
        ['You', 'must', 'restart', 'the', 'server', 'after', 'the', 'update', '.']
    ];
    // Otros órdenes correctos: el adverbio también puede ir entre el modal y el verbo
    const TAMBIEN = { 0: ['You can easily install the software .'], 1: ['You should frequently save your work .'] };
    const claveOrden = 'ova-modal-verbs-process-structures-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: manual de usuario.');
    }
    function moverFicha(f) {
        const caso = f.closest('[data-orden]');
        const destino = f.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(f);
        caso.classList.remove('bien', 'mal');
        animar(f, { scale: .6 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    }
    function comprobarOrden() {
        let bien = 0;
        $$('[data-orden]').forEach(caso => {
            const armada = $$('[data-armado] button', caso).map(b => b.textContent).join(' ');
            const i = +caso.dataset.orden, ok = armada === ORDENAR[i].join(' ') || (TAMBIEN[i] || []).includes(armada);
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            try { localStorage.setItem(claveOrden, '1'); } catch { /* sin almacenamiento */ }
            retro('ordenar', true, '¡Instrucciones claras! Sujeto + modal + verbo base + complemento. Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Recuerda: sujeto + modal + verbo base, y el punto al final.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: manual de usuario (producción escrita del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-modal-verbs-process-structures-texto';
    const MOD = '(can|could|should|must|may|might)';
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const modales = ['can', 'could', 'should', 'must', 'may', 'might'].filter(m => new RegExp(`\\b${m}\\b`).test(v)).length;
        const pasos = new Set(v.match(/\b(first|second|then|next|after that|finally|last|before|when)\b/g) || []).size;
        const r = { oraciones: [oraciones, 8], modales: [modales, 4], pasos: [pasos, 2] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        // «Do what you can to…» y «should anything fail…» son correctas: no se marcan
        if (new RegExp(`(?<!\\b(what|all|everything|whatever|as \\w+ as) (you|we|they|i|he|she|users) )\\b${MOD} to [a-z]+`).test(v)) return 'Después del modal no va «to»: You must restart, no You must to restart.';
        if (/\b(cans|coulds|shoulds|musts|mays|mights)\b/.test(v)) return 'Los modales nunca llevan -s: The program can…';
        if (new RegExp(`\\b${MOD} (not )?(?!(string|spring|during|anything|everything|something|nothing)\\b)[a-z]{3,}ing\\b`).test(v)) return 'Después del modal va el verbo base, sin -ing: You should save, no should saving.';
        if (new RegExp(`\\b${MOD} (not )?(installs|saves|runs|opens|closes|restarts|downloads|requires|needs|takes|processes|checks|uses|creates|contains|follows|clicks)\\b`).test(v)) return 'Después del modal el verbo va sin -s: The system can process, no can processes.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres instrucciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 8 oraciones', modales: 'usa al menos 4 modales distintos (can, could, should, must, may, might)', pasos: 'ordena el proceso con palabras como first, then, next, finally' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'redactor', 40, boton);
        retro('m3', true, nueva ? '¡Manual listo! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-frecuencia]')) return moverFuerza(+e.target.value);
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: 10 de las preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué verbo modal expresa capacidad?', opciones: ['can', 'should', 'must', 'may'], correcta: 0,
            bien: 'Correcto: can expresa capacidad y posibilidad.', mal: 'Can expresa capacidad y posibilidad.', objetivo: 'o1' },
        { pregunta: '¿Cuál expresa obligación fuerte?', opciones: ['must', 'should', 'can', 'might'], correcta: 0,
            bien: 'Correcto: must indica obligación y necesidad.', mal: 'Must indica obligación y necesidad.', objetivo: 'o5' },
        { pregunta: '¿Qué verbo modal se usa para dar consejos?', opciones: ['should', 'can', 'must', 'may'], correcta: 0,
            bien: 'Correcto: should para recomendaciones.', mal: 'Should se usa para recomendaciones.', objetivo: 'o1' },
        { pregunta: 'Traduce: «Debes reiniciar el servidor.»', opciones: ['You must restart the server.', 'You can restart the server.', 'You should restart the server.', 'You may restart the server.'], correcta: 0,
            bien: 'Correcto: must expresa obligación.', mal: '«Debes» es una obligación: must.', objetivo: 'o2' },
        { pregunta: '¿Qué modal expresa algo posible, pero no seguro?', opciones: ['might', 'must', 'should', 'can'], correcta: 0,
            bien: 'Correcto: might dice que tal vez pase.', mal: 'Must obliga, should aconseja y can expresa capacidad. Para «tal vez» se usa might.', objetivo: 'o5' },
        { pregunta: '¿Qué verbo modal se usa para sugerencias corteses?', opciones: ['could', 'can', 'should', 'must'], correcta: 0,
            bien: 'Correcto: could para sugerencias corteses.', mal: 'Could se usa para sugerencias corteses.', objetivo: 'o1' },
        { pregunta: 'Traduce: «Podrías probar con otro navegador.»', opciones: ['You could try a different browser.', 'You can try a different browser.', 'You should try a different browser.', 'You must try a different browser.'], correcta: 0,
            bien: 'Correcto: could para una sugerencia cortés.', mal: '«Podrías» es una sugerencia cortés: could.', objetivo: 'o3' },
        { pregunta: 'Traduce: «El sistema podría necesitar más memoria.»', opciones: ['The system might need more memory.', 'The system can need more memory.', 'The system should need more memory.', 'The system must need more memory.'], correcta: 0,
            bien: 'Correcto: might expresa una posibilidad incierta.', mal: 'Para una posibilidad incierta se usa might.', objetivo: 'o3' },
        { pregunta: 'You ___ restart the computer after installation. (es obligatorio)', respuesta: 'must',
            bien: 'Correcto: must para una obligación.', mal: 'Para algo obligatorio se usa must.', objetivo: 'o2' },
        { pregunta: 'You ___ encounter this error occasionally. (tal vez, no es seguro)', respuesta: ['might', 'may', 'could'],
            bien: 'Correcto: expresa una posibilidad no segura.', mal: 'Para algo que tal vez pase se usa might, may o could.', objetivo: 'o4' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.modal !== undefined) return elegirModal(b);
        if (b.hasAttribute('data-oir-fuerza')) return voz.hablar(FUERZA[+$('[data-frecuencia]').value].f, b);
        if (b.dataset.err !== undefined) return elegirError(b);
        if (b.dataset.paso !== undefined) return oirPaso(b);
        if (b.dataset.microOp) return elegirMicro(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            frecuencia: () => pintarFuerza(+$('[data-frecuencia]').value, false),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .08, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarModales(false); pintarFuerza(4, false); pintarErrores(); pintarPasos(); pintarMicro(); pintarOrdenar(); cargarTexto(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya explicas procesos técnicos con verbos modales.' }
        }
    });
})();
