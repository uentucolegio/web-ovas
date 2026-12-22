/* =========================================================
   OVA Technical Instructions and Imperatives · Familia Idiomas
   (Inglés II, unidad 1). Migrado del formato anterior; las tres
   actividades vienen de la guía de aprendizaje (el OVA anterior
   no las traía).
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/simple-present/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-technical-instructions-imperatives-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['claras', 'imperativo', 'negativos', 'secuencia', 'verbos'],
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

    /* =====================================================
       3.1 y 3.5 FILAS CON OPCIONES
       ===================================================== */
    const FILAS = {
        claras: {
            datos: [
                { t: 'Click “Settings” and select “Extensions”.', ops: ['Clara', 'Confusa'], r: 0, exp: 'Clara: dos verbos específicos y dice dónde hacer clic.' },
                { t: 'Do it and fix it.', ops: ['Clara', 'Confusa'], r: 1, exp: 'Confusa: «do» y «it» no dicen qué hacer ni dónde.' },
                { t: 'Run the command in the terminal.', ops: ['Clara', 'Confusa'], r: 0, exp: 'Clara: verbo específico (run) y lugar (in the terminal).' },
                { t: 'Put the thing there.', ops: ['Clara', 'Confusa'], r: 1, exp: 'Confusa: «put», «thing» y «there» son demasiado generales.' }
            ],
            fin: '¡Bien! Ya distingues una instrucción clara de una confusa.',
            pista: '¿Sabrías exactamente qué hacer y dónde con esa instrucción?'
        },
        verbos: {
            datos: [
                { t: 'Do it there.', ops: ['Click “Install”.', 'Make it there.'], r: 0, exp: '«Click» dice la acción exacta.' },
                { t: 'Put the file in the folder.', ops: ['Put it.', 'Move the file to the “docs” folder.'], r: 1, exp: '«Move» y el nombre de la carpeta evitan dudas.' },
                { t: 'Make the project work.', ops: ['Run the project.', 'Do the project.'], r: 0, exp: '«Run» es el verbo técnico para ejecutar.' }
            ],
            fin: '¡Exacto! Un verbo específico hace la instrucción clara.',
            pista: 'Busca la opción con un verbo del banco (click, move, run…).'
        }
    };
    function pintarFilas(id) {
        const f = FILAS[id];
        $(`[data-${id}]`).innerHTML = f.datos.map((d, i) => `<div class="fila-ej" data-fila="${i}"><span>${d.t}</span><div>${
            d.ops.map((o, j) => `<button type="button" data-elige="${id}" data-op="${j}">${id === 'claras' ? I(j ? 'ban' : 'check') + ' ' : ''}${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirFila(boton) {
        const id = boton.dataset.elige, f = FILAS[id];
        const fila = boton.closest('[data-fila]'), d = f.datos[+fila.dataset.fila];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.op === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ${f.pista}`;
        if (ok) gsap.fromTo(fila, { scale: 1.02 }, { scale: 1, duration: .3 });
        else gsap.fromTo(fila, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$(`[data-${id}] .fila-ej.bien`).length;
        if (bien === f.datos.length) { retro(id, true, f.fin); descubrir(id, boton); }
        else retro(id, ok, `${bien} de ${f.datos.length} bien.`);
    }

    /* =====================================================
       3.2 EL IMPERATIVO: el sujeto «you» desaparece
       ===================================================== */
    const IMPERATIVOS = [
        { v: 'Open', resto: 'the terminal.' }, { v: 'Click', resto: '“Run”.' },
        { v: 'Install', resto: 'the extension.' }, { v: 'Check', resto: 'the console.' }
    ];
    const imp = { i: 0, vistos: new Set() };
    function pintarImperativo(animar) {
        $('[data-imperativos]').innerHTML = IMPERATIVOS.map((e, i) => `<button type="button" data-imp="${i}" aria-pressed="${i === imp.i}">${e.v} ${e.resto}</button>`).join('');
        const e = IMPERATIVOS[imp.i];
        $('[data-imperativo]').innerHTML = `<span class="sujeto-fuera">You</span> <span class="verbo-imp">${e.v}</span> ${e.resto}`;
        if (animar) {
            // GSAP mueve el nodo al final si la lámina está oculta: solo se anima si se ve
            if ($('[data-imperativo]').offsetParent) {
            registrar(gsap.fromTo('[data-imperativo] .sujeto-fuera', { opacity: 1 }, { opacity: .25, duration: .6, delay: .2 }));
            registrar(gsap.fromTo('[data-imperativo] .verbo-imp', { y: -18, scale: 1.6 }, { y: 0, scale: 1, duration: .5, delay: .5, ease: 'back.out(2.5)' }));
            }
            imp.vistos.add(imp.i);
            if (imp.vistos.size === IMPERATIVOS.length) abrirComprobacion('imperativo');
        }
    }

    /* =====================================================
       3.3 ADVERTENCIAS: escuchar las tres viñetas
       ===================================================== */
    const avisosOidos = new Set();
    function oirAviso(boton) {
        avisosOidos.add(boton.dataset.aviso);
        if (avisosOidos.size === 3) abrirComprobacion('negativos');
    }

    /* =====================================================
       3.4 SECUENCIA: los pasos aparecen uno a uno
       ===================================================== */
    let pasoVisible = 1;
    function pintarPasos() {
        $$('[data-pasos] li').forEach((li, i) => li.classList.toggle('visible', i < pasoVisible));
        const b = $('[data-accion="siguiente-paso"]');
        b.innerHTML = pasoVisible >= 5 ? `${I('rotate-ccw')} Ver otra vez` : `${I('arrow-right')} Siguiente paso`;
    }
    function siguientePaso(boton) {
        pasoVisible = pasoVisible >= 5 ? 1 : pasoVisible + 1;
        pintarPasos();
        const li = $$('[data-pasos] li')[pasoVisible - 1];
        registrar(gsap.fromTo(li, { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .4, ease: 'back.out(2)' }));
        if (pasoVisible === 5) abrirComprobacion('secuencia');
    }

    /* =====================================================
       MISIÓN 2: ordenar los pasos (Actividad 2 de la guía)
       «Don't close the terminal» vale en cualquier lugar después de «Run the project».
       ===================================================== */
    const PASOS = ['Open the terminal.', 'Go to the project folder.', 'Install dependencies.', 'Run the project.', 'Don’t close the terminal.', 'Check the browser.'];
    function pintarOrden(armado = []) {
        const resto = mezclar(PASOS.filter(p => !armado.includes(p)));
        $('[data-armado]').innerHTML = armado.map(p => `<li><button type="button" data-ficha>${p}</button></li>`).join('');
        $('[data-banco]').innerHTML = resto.map(p => `<button type="button" data-ficha>${p}</button>`).join('');
    }
    function moverFicha(ficha) {
        const enArmado = !!ficha.closest('[data-armado]');
        if (enArmado) { ficha.closest('li').remove(); $('[data-banco]').appendChild(ficha); }
        else { const li = document.createElement('li'); li.appendChild(ficha); $('[data-armado]').appendChild(li); }
        gsap.fromTo(ficha, { scale: .85 }, { scale: 1, duration: .25, ease: 'back.out(2)' });
    }
    function revisarOrden(boton) {
        const orden = $$('[data-armado] [data-ficha]').map(b => b.textContent);
        $('[data-orden-caso]').classList.remove('bien', 'mal');
        if (orden.length < PASOS.length) return retro('m2', false, `Te faltan ${PASOS.length - orden.length} pasos por colocar.`);
        const sinAviso = orden.filter(p => p !== PASOS[4]);
        const base = PASOS.filter(p => p !== PASOS[4]);
        const ok = sinAviso.every((p, i) => p === base[i]) && orden.indexOf(PASOS[4]) > orden.indexOf(PASOS[3]);
        $('[data-orden-caso]').classList.add(ok ? 'bien' : 'mal');
        if (ok) {
            const nueva = completarMision('m2', 'orden', 30, boton);
            retro('m2', true, nueva ? '¡Paso a paso! Abres la terminal, vas a la carpeta, instalas, ejecutas, no cierras la terminal y revisas el navegador.' : '¡Orden correcto! Ya habías completado esta misión.');
        } else {
            const i = sinAviso.findIndex((p, k) => p !== base[k]);
            retro('m2', false, i >= 0 ? `Revisa el paso «${sinAviso[i]}»: ¿qué tiene que pasar antes?` : 'La advertencia «Don’t close the terminal» tiene sentido después de ejecutar el proyecto.');
        }
    }

    /* =====================================================
       MISIÓN 3: instructivo «How to…» (Actividad 3 de la guía)
       ===================================================== */
    const claveTexto = 'ova-technical-instructions-imperatives-texto-m3';
    const claveTema = 'ova-technical-instructions-imperatives-tema';
    const VERBOS = new Set(['open', 'click', 'select', 'choose', 'scroll', 'type', 'search', 'copy', 'paste', 'save', 'close', 'install', 'update', 'run', 'start', 'stop',
        'restart', 'configure', 'connect', 'check', 'verify', 'enable', 'disable', 'create', 'rename', 'move', 'delete', 'download', 'upload', 'go', 'write', 'press',
        'enter', 'find', 'wait', 'log', 'sign', 'add', 'drag', 'drop', 'name', 'use', 'follow', 'attach', 'confirm', 'accept',
        'navigate', 'execute', 'remove', 'extract', 'unzip', 'change', 'read', 'test', 'launch', 'set', 'replace', 'browse', 'build', 'clone', 'insert', 'send', 'share', 'refresh',
        'review', 'edit', 'turn', 'right', 'double', 'look', 'cancel', 'exit', 'import', 'export', 'print', 'scan', 'plug', 'unplug', 'activate', 'fill', 'keep']);
    const CONECTOR = /^(first|then|next|after that|finally)\b,?\s*/;
    function medirM3(texto) {
        const pasos = texto.split(/\n/).map(l => normalizar(l)).filter(l => /^\d+\s*[.)-]\s*\S/.test(l)).map(l => l.replace(/^\d+\s*[.)-]\s*/, ''));
        const verbos = new Set();
        let conectores = 0, negativa = 0;
        pasos.forEach(p => {
            if (CONECTOR.test(p)) conectores++;
            let resto = p.replace(CONECTOR, '').replace(/^please,?\s*/, '');
            if (/^(don't|do not)\s+[a-z]+/.test(resto)) { negativa++; resto = resto.replace(/^(don't|do not)\s+/, ''); }
            const v = (resto.match(/^[a-z]+/) || [''])[0];
            if (VERBOS.has(v)) verbos.add(v);
        });
        const ultimo = pasos[pasos.length - 1] || '';
        const resultado = /\b(you should see|should (see|show|open|appear|load|work|be))\b/.test(ultimo);
        return [
            { req: 'pasos', n: pasos.length, meta: null, ok: pasos.length >= 5 && pasos.length <= 10, txt: 'pasos numerados (de 5 a 10)' },
            { req: 'verbos', n: verbos.size, meta: 5, ok: verbos.size >= 5, txt: 'verbos imperativos distintos al inicio de los pasos' },
            { req: 'conectores', n: conectores, meta: 2, ok: conectores >= 2, txt: 'conectores (First, Then, Next, Finally)' },
            { req: 'negativa', n: negativa, meta: 1, ok: negativa >= 1, txt: 'advertencia con Don’t…' },
            { req: 'resultado', n: +resultado, meta: 1, ok: resultado, txt: 'resultado esperado en el último paso (You should see…)' }
        ];
    }
    function pintarControl() {
        medirM3($('[data-texto="m3"]').value).forEach(c => {
            const li = $(`[data-control="m3"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.meta ? `${Math.min(c.n, c.meta)}/${c.meta}` : String(c.n);
        });
    }
    function revisarTexto(boton) {
        const res = medirM3($('[data-texto="m3"]').value);
        pintarControl();
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision('m3', 'manual', 40, boton);
            retro('m3', true, nueva ? '¡Tu instructivo está listo! Otra persona puede seguirlo sin pedirte aclaraciones. Cópialo y entrégalo.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. Empieza cada línea con su número: «1. First, open…».');
        }
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m3"]');
        const tema = $('[data-tema][aria-pressed="true"]');
        const texto = (tema ? tema.textContent.replace(/^[A-D] · /, '') + '\n' : '') + area.value;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => area.select());
        else area.select();
    }
    // La plantilla de la guía
    const PLANTILLA = ['1. First, ________.', '2. Then, ________.', '3. Next, ________.', '4. ________.', '5. Don’t ________.', '6. Finally, ________.', '7. You should see ________.'].join('\n');
    function usarPlantilla() {
        const area = $('[data-texto="m3"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + PLANTILLA : PLANTILLA;
        guardarTexto(); area.focus();
    }
    function guardarTexto() {
        try { localStorage.setItem(claveTexto, $('[data-texto="m3"]').value); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function elegirTema(boton) {
        $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        try { localStorage.setItem(claveTema, boton.dataset.tema); } catch { /* sin almacenamiento */ }
    }
    function cargarTexto() {
        try {
            $('[data-texto="m3"]').value = localStorage.getItem(claveTexto) || '';
            const t = localStorage.getItem(claveTema);
            if (t) $$('[data-tema]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tema === t)));
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
        if (estado.misiones.m2) { pintarOrden(PASOS); $('[data-orden-caso]').classList.add('bien'); retro('m2', true, 'Misión completada: este es el orden lógico.'); }
    }
    document.addEventListener('input', e => { if (e.target.matches('[data-texto="m3"]')) guardarTexto(); });

    /* =====================================================
       EVALUACIÓN: las 5 preguntas de la guía + 2 nuevas.
       Un solo objetivo (o1).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es un imperativo correcto?', opciones: ['You open the terminal.', 'Open the terminal.', 'I open the terminal.', 'Opening the terminal.'], correcta: 1,
            bien: 'Correcto: el imperativo usa el verbo en forma base, sin sujeto.', mal: 'El imperativo no lleva sujeto (you, I) ni -ing.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la forma negativa correcta?', opciones: ['Not click the button.', 'Don’t clicking the button.', 'Don’t click the button.', 'Doesn’t click the button.'], correcta: 2,
            bien: 'Correcto: Don’t + verbo en forma base.', mal: 'La negativa no usa «doesn’t» ni -ing: es Don’t + verbo base.', objetivo: 'o1' },
        { pregunta: 'Completa: «______ the command npm install.»', opciones: ['Running', 'To run', 'Runs', 'Run'], correcta: 3,
            bien: 'Correcto: en una instrucción va el verbo base: Run.', mal: 'En instrucciones no se usa -ing, -s ni «to»: solo el verbo base.', objetivo: 'o1' },
        { pregunta: '¿Cuál instrucción es más clara?', opciones: ['Click “Settings” and select “Extensions”.', 'Put it there.', 'Do it now.', 'Make it good.'], correcta: 0,
            bien: 'Correcto: dice exactamente qué hacer y dónde.', mal: '«Do», «make» y «put it there» son ambiguos. Busca verbos específicos.', objetivo: 'o1' },
        { pregunta: '¿Cuál secuencia está mejor organizada?', opciones: ['Finally, open the terminal. Then, first run the command.', 'Run the command. First, check. Then, finally.', 'First, open the terminal. Then, run the command. Finally, check the result.', 'Open terminal. Because run. Next.'], correcta: 2,
            bien: 'Correcto: First, Then y Finally ordenan los pasos con lógica.', mal: 'Una secuencia organizada sigue el orden First → Then → Finally.', objetivo: 'o1' },
        { pregunta: 'Elige la forma amable: «______ restart VS Code.»', opciones: ['Please', 'Please to', 'Please you', 'Pleased'], correcta: 0,
            bien: 'Correcto: «Please» va antes del verbo base, sin «to» ni sujeto.', mal: 'La cortesía se agrega con «Please» + verbo base.', objetivo: 'o1' },
        { pregunta: 'Completa la advertencia con don’t y el verbo «delete»: «______ the project folder.»', respuesta: ['don\'t delete', 'do not delete'],
            bien: 'Correcto: Don’t + delete (verbo base).', mal: 'Para advertir usa Don’t + el verbo en forma base.', objetivo: 'o1' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        imperativo: { p: '¿Cuál es una instrucción en imperativo?', o: ['Check the console.', 'You check the console.', 'Checking the console.'],
            exp: 'Verbo en forma base y sin you: Check the console.', pista: 'El imperativo empieza con el verbo en forma base, sin you ni -ing.' },
        negativos: { p: '«No borres el archivo»:', o: ['Don\'t delete the file.', 'Not delete the file.', 'Doesn\'t delete the file.'],
            exp: 'Don\'t + verbo en forma base: Don\'t delete.', pista: 'Mira la regla de esta lámina: la advertencia siempre empieza igual.' },
        secuencia: { p: '¿Qué conector anuncia el <b>último</b> paso?', o: ['Finally', 'Next', 'First'],
            exp: 'Finally cierra la secuencia: después no hay más pasos.', pista: 'Vuelve a ver los pasos: ¿qué palabra abre el último?' }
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
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.aviso !== undefined) oirAviso(b); return; }
        if (b.hasAttribute('data-oir-imperativo')) { const e = IMPERATIVOS[imp.i]; return voz.hablar(`${e.v} ${e.resto.replace(/[“”]/g, '')}`, b); }
        if (b.dataset.elige) return elegirFila(b);
        if (b.dataset.imp !== undefined) { imp.i = +b.dataset.imp; return pintarImperativo(true); }
        if (b.hasAttribute('data-ficha')) return estado.misiones.m2 ? null : moverFicha(b);
        if (b.dataset.tema) return elegirTema(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            imperativo: () => pintarImperativo(false),
            negativos: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .12, ease: 'back.out(1.6)', clearProps: 'transform,opacity' })),
            secuencia: () => pintarPasos()
        },
        acciones: {
            'siguiente-paso': siguientePaso,
            'revisar-orden': revisarOrden,
            'reiniciar-orden': () => { if (!estado.misiones.m2) { pintarOrden(); $('[data-orden-caso]').classList.remove('bien', 'mal'); retro('m2', true, ''); } },
            revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla
        },
        alClic,
        // Al cambiar de diapositiva se calla la voz
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprobaciones(); pintarFilas('claras'); pintarFilas('verbos'); pintarImperativo(false); pintarPasos(); pintarOrden(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: 'Great job! Ya das instrucciones técnicas claras, ordenadas y con advertencias.' }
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
