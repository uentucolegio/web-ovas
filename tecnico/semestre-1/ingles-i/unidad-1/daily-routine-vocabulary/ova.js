/* =========================================================
   OVA Daily Routine Vocabulary · Familia Idiomas
   (Inglés I, unidad 1). Migrado del formato anterior: vocabulario,
   actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-daily-routine-vocabulary-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['categorias', 'parejas', 'pasos', 'confusiones', 'ejemplos'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para el vocabulario y los
       ejemplos (la lectura de la página la hace elens.js). */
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
       3.1 TU CAJA DE HERRAMIENTAS (Key Vocabulary del OVA anterior)
       ===================================================== */
    const CATEGORIAS = [
        { id: 'morning', n: 'Morning', es: 'Mañana', ico: 'alarm-clock', p: [['wake up', 'despertarse'], ['get up', 'levantarse'], ['make the bed', 'hacer la cama'], ['take a shower', 'ducharse'], ['brush my teeth', 'cepillarme los dientes'], ['get dressed', 'vestirse'], ['have breakfast', 'desayunar'], ['leave home', 'salir de casa']] },
        { id: 'school', n: 'School', es: 'Colegio', ico: 'book-open', p: [['go to school', 'ir al colegio'], ['attend classes', 'asistir a clases'], ['take notes', 'tomar apuntes'], ['ask questions', 'hacer preguntas'], ['work in groups', 'trabajar en grupos'], ['take a test', 'presentar un examen'], ['do homework', 'hacer tareas'], ['hand in homework', 'entregar tareas']] },
        { id: 'meals', n: 'Meals & breaks', es: 'Comidas y descansos', ico: 'utensils', p: [['have lunch', 'almorzar'], ['have a snack', 'merendar'], ['drink water', 'beber agua'], ['take a break', 'tomar un descanso'], ['rest', 'descansar'], ['relax', 'relajarse']] },
        { id: 'social', n: 'Social', es: 'Con otros', ico: 'users', p: [['talk with friends', 'hablar con amigos'], ['chat with classmates', 'chatear con compañeros'], ['hang out', 'pasar el rato'], ['play sports', 'practicar deportes'], ['go for a walk', 'dar un paseo'], ['ride a bike', 'montar bicicleta'], ['take the bus', 'tomar el bus']] },
        { id: 'fun', n: 'Entertainment', es: 'Entretenimiento', ico: 'headphones', p: [['listen to music', 'escuchar música'], ['watch TV', 'ver televisión'], ['watch series', 'ver series'], ['read books', 'leer libros'], ['play video games', 'jugar videojuegos'], ['browse social media', 'navegar en redes sociales']] },
        { id: 'evening', n: 'Evening', es: 'Noche', ico: 'moon', p: [['have dinner', 'cenar'], ['wash the dishes', 'lavar los platos'], ['help at home', 'ayudar en casa'], ['clean my room', 'limpiar mi cuarto'], ['prepare for tomorrow', 'prepararse para mañana'], ['go to bed', 'ir a la cama'], ['sleep', 'dormir']] },
        { id: 'tech', n: 'Technology', es: 'Tecnología', ico: 'laptop', p: [['turn on the computer', 'encender el computador'], ['log in', 'iniciar sesión'], ['check emails', 'revisar correos'], ['watch tutorials', 'ver tutoriales'], ['type code', 'escribir código'], ['run a program', 'ejecutar un programa'], ['fix errors', 'corregir errores'], ['save a file', 'guardar un archivo']] }
    ];
    const cat = { i: 0, vistas: new Set([0]) };
    function pintarCategorias(animarlo) {
        $('[data-categorias]').innerHTML = CATEGORIAS.map((c, i) => `<button type="button" data-categoria="${i}" aria-pressed="${i === cat.i}">${I(c.ico)} ${c.n}</button>`).join('');
        const c = CATEGORIAS[cat.i];
        $('[data-vocab]').innerHTML = c.p.map(([en, es]) => `<button type="button" class="palabra-vocab" data-oir="${en}"><span>${en}</span><small>${es}</small>${I('volume-2')}</button>`).join('');
        if (animarlo) animar('[data-vocab]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' });
    }
    function elegirCategoria(boton) {
        cat.i = +boton.dataset.categoria; cat.vistas.add(cat.i);
        pintarCategorias(true);
        if (cat.vistas.size >= 5) abrirComprobacion('categorias');
    }

    /* =====================================================
       3.2 PALABRAS QUE VAN JUNTAS (verbo + complemento)
       ===================================================== */
    const PAREJAS = [
        { v: 'wake', c: ['up'], f: 'I wake up at 6:00 a.m.', r: 'wake + up: despertarse. «Wake up» es la forma más usada para contar la rutina.' },
        { v: 'have', c: ['breakfast', 'lunch', 'dinner'], f: 'I have breakfast at 6:30.', r: 'have + comida: have breakfast, have lunch, have dinner. No se dice «take breakfast».' },
        { v: 'go', c: ['to school', 'to bed'], f: 'I go to school by bus.', r: 'go to + lugar: go to school. Ojo: go to bed, sin «the».' },
        { v: 'do', c: ['homework', 'exercise'], f: 'I do homework in the afternoon.', r: 'do + tarea o actividad: do homework, do exercise.' },
        { v: 'take', c: ['a shower', 'the bus', 'notes'], f: 'I take a shower every morning.', r: 'take: take a shower, take the bus, take notes.' },
        { v: 'brush', c: ['my teeth'], f: 'I brush my teeth after breakfast.', r: 'brush + my teeth: cepillarme los dientes. En inglés se dice de quién son: my.' },
        { v: 'check', c: ['my email'], f: 'I check my email every evening.', r: 'check + my email: revisar mi correo.' },
        { v: 'turn on', c: ['the computer'], f: 'I turn on the computer on Saturdays.', r: 'turn on: encender. Su contrario es turn off: apagar.' }
    ];
    const par = { i: 0, vistos: new Set([0]) };
    function pintarParejas(animarlo) {
        $('[data-verbos-par]').innerHTML = PAREJAS.map((p, i) => `<button type="button" data-par="${i}" aria-pressed="${i === par.i}">${p.v}</button>`).join('');
        const p = PAREJAS[par.i];
        $('[data-par-frase]').innerHTML = p.f.replace(p.v, `<span class="verbo">${p.v}</span>`).replace(new RegExp(`\\b(${p.c.join('|')})\\b`), '<b class="marca">$1</b>');
        $('[data-par-regla]').textContent = p.r;
        if (animarlo) animar('[data-par-frase] .marca', { y: -18, scale: 1.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: .5, ease: 'back.out(2.5)' });
    }
    function elegirPareja(boton) {
        par.i = +boton.dataset.par; par.vistos.add(par.i);
        pintarParejas(true);
        voz.hablar(PAREJAS[par.i].f, null);
        if (par.vistos.size >= 5) abrirComprobacion('parejas');
    }

    /* =====================================================
       3.3 EL SÁBADO DE PROGRAMACIÓN: pasos en orden
       ===================================================== */
    const PASOS = [
        { en: 'I turn on the computer.', es: 'Enciendo el computador.', ico: 'monitor' },
        { en: 'I log in.', es: 'Inicio sesión.', ico: 'lock' },
        { en: 'I check my emails.', es: 'Reviso mis correos.', ico: 'mail' },
        { en: 'I watch a tutorial.', es: 'Veo un tutorial.', ico: 'video' },
        { en: 'I type code.', es: 'Escribo código.', ico: 'keyboard' },
        { en: 'I run the program.', es: 'Ejecuto el programa.', ico: 'play' },
        { en: 'I fix errors.', es: 'Corrijo errores.', ico: 'wrench' },
        { en: 'I save the file.', es: 'Guardo el archivo.', ico: 'folder' }
    ];
    const oidosPasos = new Set();
    function pintarPasos() {
        $('[data-pasos-tec]').innerHTML = PASOS.map((p, i) => `<li><button type="button" data-paso="${i}">${I(p.ico)}<span>${p.en}</span><small>${p.es}</small></button></li>`).join('');
    }
    function oirPaso(boton) {
        const i = +boton.dataset.paso;
        voz.hablar(PASOS[i].en, boton);
        boton.classList.add('oido'); oidosPasos.add(i);
        if (oidosPasos.size === PASOS.length) abrirComprobacion('pasos');
    }

    /* =====================================================
       3.4 ¿BIEN DICHO? (do / make, go to bed, have breakfast)
       ===================================================== */
    const CONFUSIONES = [
        { t: 'I make my homework in the afternoon.', r: 1, exp: 'La tarea se «hace» con do: I do my homework.' },
        { t: 'I make the bed every morning.', r: 0, exp: 'Correcta: make the bed (tender la cama).' },
        { t: 'I take breakfast at 6:30.', r: 1, exp: 'Las comidas van con have: I have breakfast.' },
        { t: 'I go to the bed at 10:00 p.m.', r: 1, exp: 'Se dice go to bed, sin «the».' },
        { t: 'I brush my teeth after dinner.', r: 0, exp: 'Correcta: brush my teeth.' },
        { t: 'I wake up me at 6:00 a.m.', r: 1, exp: 'Sobra me: en inglés se dice I wake up at 6:00 a.m.' }
    ];
    function pintarConfusiones() {
        $('[data-confusiones]').innerHTML = CONFUSIONES.map((d, i) => `<div class="fila-ej" data-fila-conf="${i}"><span>${d.t}</span><div>
            <button type="button" data-conf="0">${I('check')} Bien</button><button type="button" data-conf="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirConfusion(boton) {
        const fila = boton.closest('[data-fila-conf]'), d = CONFUSIONES[+fila.dataset.filaConf];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.conf === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Piensa en las parejas de la lámina anterior: do homework, have breakfast, go to bed, wake up.`;
        const n = $$('[data-confusiones] .fila-ej.bien').length;
        if (n === CONFUSIONES.length) { retro('confusiones', true, '¡Buen oído! do homework, make the bed, have breakfast, go to bed, wake up.'); descubrir('confusiones', boton); }
        else retro('confusiones', ok, `${n} de ${CONFUSIONES.length} bien.`);
    }

    /* 3.5 Un día de Andrés: escuchar las seis viñetas */
    const oidos = new Set();
    function oirEjemplo(boton) { oidos.add(boton.dataset.ejemplo); if (oidos.size === 6) abrirComprobacion('ejemplos'); }

    /* =====================================================
       MISIÓN 1: unir inglés ↔ español (Match the words)
       ===================================================== */
    const UNIR = [
        ['wake up', 'despertarse'], ['go to school', 'ir al colegio'], ['check email', 'revisar el correo'], ['have lunch', 'almorzar'],
        ['play sports', 'practicar deportes'], ['go to bed', 'ir a la cama'], ['turn on the computer', 'encender el computador'],
        ['type code', 'escribir código'], ['create a project', 'crear un proyecto'], ['use the internet', 'usar internet']
    ];
    const unir = { en: null };
    function pintarUnir() {
        const hecho = !!estado.misiones.m1;
        $('[data-unir-en]').innerHTML = UNIR.map(([en], i) => `<button type="button" data-unir-a="${i}"${hecho ? ' class="unido" disabled' : ''}>${en}</button>`).join('');
        $('[data-unir-es]').innerHTML = mezclar(UNIR.map((p, i) => i)).map(i => `<button type="button" data-unir-b="${i}"${hecho ? ' class="unido" disabled' : ''}>${UNIR[i][1]}</button>`).join('');
        if (hecho) retro('m1', true, 'Misión completada: las diez parejas están unidas.');
    }
    function tocarUnir(boton) {
        if (boton.dataset.unirA !== undefined) {
            unir.en = boton;
            $$('[data-unir-a]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
            voz.hablar(UNIR[+boton.dataset.unirA][0], null);
            return;
        }
        if (!unir.en) { retro('m1', false, 'Primero toca una expresión en inglés (columna izquierda).'); return; }
        const a = unir.en;
        if (a.dataset.unirA === boton.dataset.unirB) {
            [a, boton].forEach(b => { b.classList.add('unido'); b.disabled = true; b.removeAttribute('aria-pressed'); });
            animar(boton, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(3)' });
            unir.en = null;
            const n = $$('[data-unir-a].unido').length;
            if (n === UNIR.length) {
                const nueva = completarMision('m1', 'traductor', 30, boton);
                retro('m1', true, nueva ? '¡Diez parejas! Ya reconoces el vocabulario de la rutina y de la tecnología.' : '¡Correcto! Ya habías completado esta misión.');
            } else retro('m1', true, `${n} de ${UNIR.length} parejas.`);
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            retro('m1', false, `«${UNIR[+a.dataset.unirA][0]}» no significa «${boton.textContent}». Intenta otra.`);
        }
    }

    /* =====================================================
       MISIÓN 3: escribe tu rutina (reemplaza la grabación del OVA anterior)
       ===================================================== */
    const ACCIONES = [
        /\bwake up\b/, /\bget up\b/, /\bmake (my|the) bed\b/, /\btake a shower\b/, /\bbrush my teeth\b/, /\bwash my face\b/, /\bget dressed\b/, /\bcomb my hair\b/,
        /\bhave (breakfast|lunch|dinner|a snack)\b/, /\beat (breakfast|lunch|dinner)\b/, /\bdrink (water|coffee)\b/, /\bleave home\b/, /\bpack my backpack\b/,
        /\bgo to school\b/, /\barrive at school\b/, /\battend (classes|class)\b/, /\btake notes\b/, /\bstudy\b/, /\bdo (my )?homework\b/, /\breview (my )?notes\b/, /\bwork in groups\b/, /\bask questions\b/, /\btake (a|the) test\b/, /\bhand in (my |the )?homework\b/,
        /\btake a break\b/, /\brest\b/, /\brelax\b/, /\btalk with (my )?friends\b/, /\bchat with (my )?classmates\b/, /\bhang out\b/, /\bplay (sports|soccer|football|games|video games)\b/, /\bexercise\b/, /\bgo for a walk\b/, /\bride a bike\b/, /\btake the bus\b/,
        /\blisten to music\b/, /\bwatch (tv|series|movies|a tutorial|tutorials|videos)\b/, /\bread (books|a book)\b/, /\bbrowse social media\b/, /\bsurf the internet\b/,
        /\bwash the dishes\b/, /\bhelp at home\b/, /\bclean my room\b/, /\bprepare for tomorrow\b/, /\bgo to bed\b/, /\bsleep\b/,
        /\bturn (on|off) the computer\b/, /\blog (in|out)\b/, /\bcheck (my )?emails?\b/, /\bsend emails?\b/, /\buse the (computer|internet)\b/, /\b(type|write) code\b/, /\brun (a|the) program\b/,
        /\btest the program\b/, /\bfix (the )?errors\b/, /\bdebug\b/, /\bcreate (a )?projects?\b/, /\bsave (a|the) file\b/, /\bprogram\b/, /\bpractice programming\b/, /\bsearch online\b/, /\bupload (my )?homework\b/
    ];
    const TECH = /\b(computer|log (in|out)|emails?|internet|code|program|programming|projects?|file|tutorials?|debug|online)\b/;
    const claveRutina = 'ova-daily-routine-vocabulary-m3';
    function medirRutina() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const acciones = ACCIONES.filter(r => r.test(v)).length;
        const tech = TECH.test(v) ? 1 : 0;
        const hora = /\bat \d{1,2}([:.]\d{2})?\b|\bat (noon|night|midnight)\b|\b(in the (morning|afternoon|evening)|every (day|morning|night|evening)|on (saturdays|weekends))\b/.test(v) ? 1 : 0;
        const r = { oraciones: [oraciones, 5], acciones: [acciones, 5], tech: [tech, 1], hora: [hora, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function revisarRutina(boton) {
        const r = medirRutina(), v = normalizar($('[data-rutina]').value);
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', acciones: 'usa 5 acciones distintas del vocabulario (wake up, have breakfast, go to school…)', tech: 'incluye una acción de tecnología (turn on the computer, check my email…)', hora: 'di a qué hora haces algo (at 6:00 a.m.)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        if (/\bi (wakes|goes|haves|has|does|brushes|takes|checks|studies)\b/.test(v)) { retro('m3', false, 'Con «I» el verbo no lleva -s: I wake up, I go, I have, I do.'); return; }
        if (/\b(make|makes) (my |the )?homework\b/.test(v)) { retro('m3', false, 'La tarea va con do: I do my homework.'); return; }
        if (/\bgo to the bed\b/.test(v)) { retro('m3', false, 'Se dice go to bed, sin «the».'); return; }
        const nueva = completarMision('m3', 'narrador', 40, boton);
        retro('m3', true, nueva ? '¡Tu rutina está lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarRutina(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveRutina, e.target.value); } catch { /* sin almacenamiento */ }
        medirRutina();
    });
    function cargarRutina() {
        try { $('[data-rutina]').value = localStorage.getItem(claveRutina) || ''; } catch { /* sin almacenamiento */ }
        medirRutina();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: 10 preguntas de vocabulario, a partir de las del OVA anterior
       (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'I usually _____ at 6:30 a.m. before school.', opciones: ['wake up', 'go to bed', 'have dinner', 'have lunch'], correcta: 0,
            bien: 'Correcto: wake up, despertarse.', mal: 'Repasa el vocabulario de la mañana (Morning).', objetivo: 'o1' },
        { pregunta: 'I _____ my teeth after breakfast.', opciones: ['brush', 'make', 'do', 'take'], correcta: 0,
            bien: 'Correcto: brush my teeth, cepillarme los dientes.', mal: 'Repasa «Palabras que van juntas»: ¿qué verbo va con my teeth?', objetivo: 'o5' },
        { pregunta: 'We _____ to school at 7:00 every weekday.', opciones: ['go', 'do', 'have', 'make'], correcta: 0,
            bien: 'Correcto: go to + lugar: go to school.', mal: 'Hablas de ir a un lugar: ¿qué verbo va con to school?', objetivo: 'o5' },
        { pregunta: 'They _____ lunch at noon.', opciones: ['have', 'do', 'go', 'play'], correcta: 0,
            bien: 'Correcto: have lunch, almorzar.', mal: 'Las comidas van con el mismo verbo: breakfast, lunch, dinner.', objetivo: 'o3' },
        { pregunta: 'On Saturdays, I _____ programming in the computer lab.', opciones: ['study', 'make', 'go', 'turn on'], correcta: 0,
            bien: 'Correcto: I study programming, estudio programación.', mal: 'Programming es lo que aprendes los sábados: ¿qué verbo significa «estudiar»?', objetivo: 'o2' },
        { pregunta: 'Elige la oración correcta:', opciones: ['I check my email every evening.', 'I make my email every evening.', 'I check at my email every evening.', 'I go my email every evening.'], correcta: 0,
            bien: 'Correcto: check my email, revisar mi correo.', mal: '«Revisar mi correo» usa el verbo check, directo y sin otra palabra en medio.', objetivo: 'o2' },
        { pregunta: 'My friends _____ their homework in the afternoon.', opciones: ['do', 'make', 'go', 'play'], correcta: 0,
            bien: 'Correcto: do homework, hacer tareas.', mal: 'En español es «hacer», pero la tarea no va con make.', objetivo: 'o1' },
        { pregunta: 'We _____ the computer to search for information.', opciones: ['use', 'type', 'go', 'do'], correcta: 0,
            bien: 'Correcto: use the computer, usar el computador.', mal: 'El computador es la herramienta: ¿qué verbo significa «usar»?', objetivo: 'o2' },
        { pregunta: 'I always _____ at 10:00 p.m. and sleep for eight hours.', opciones: ['go to bed', 'wake up', 'have breakfast', 'go to school'], correcta: 0,
            bien: 'Correcto: go to bed, ir a la cama.', mal: 'Repasa el vocabulario de la noche (Evening).', objetivo: 'o3' },
        { pregunta: 'Lee el diálogo en voz alta y complétalo. A: What do you do on Saturdays? B: _____', opciones: ['I study programming.', 'I go to bed at school.', 'Yes, I do homework?', 'At 6:00 a.m.'], correcta: 0,
            bien: 'Correcto: respondes con una acción de tu sábado, I study programming.', mal: 'Te preguntan qué haces los sábados: responde con una acción que tenga sentido.', objetivo: 'o4' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        categorias: { p: '¿Qué significa <b>get dressed</b>?', o: ['vestirse', 'ducharse', 'levantarse'],
            exp: 'get dressed: vestirse. Ducharse es take a shower y levantarse, get up.', pista: 'Vuelve a Morning y busca la tarjeta get dressed.' },
        parejas: { p: 'I _____ a shower every morning.', o: ['take', 'make', 'do'],
            exp: 'take a shower: ducharse. También take the bus y take notes.', pista: 'Toca los verbos do y take, y mira cuál va con a shower.' },
        pasos: { p: 'Ya escribiste el código. ¿Qué paso sigue?', o: ['I run the program.', 'I log in.', 'I turn on the computer.'],
            exp: 'Primero type code y después run the program.', pista: 'Mira los números: ¿qué paso va después de I type code?' },
        ejemplos: { p: '¿Qué hace Andrés a las 3:00 p.m.?', o: ['do homework', 'take the bus', 'go to bed'],
            exp: 'A las 3:00 p.m. dice: I do homework and review my notes.', pista: 'Escucha otra vez la viñeta de las 3:00 p.m.' }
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
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.ejemplo !== undefined) oirEjemplo(b); return; }
        if (b.dataset.categoria !== undefined) return elegirCategoria(b);
        if (b.dataset.par !== undefined) return elegirPareja(b);
        if (b.hasAttribute('data-oir-par')) return voz.hablar(PAREJAS[par.i].f, b);
        if (b.dataset.paso !== undefined) return oirPaso(b);
        if (b.dataset.conf !== undefined) return elegirConfusion(b);
        if (b.dataset.unirA !== undefined || b.dataset.unirB !== undefined) return tocarUnir(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .08, ease: 'power2.out', clearProps: 'transform,opacity' })),
            ejemplos: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .1, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { 'revisar-rutina': revisarRutina, 'copiar-rutina': copiarRutina },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarComprobaciones(); pintarCategorias(false); pintarParejas(false); pintarPasos(); pintarConfusiones(); pintarUnir(); cargarRutina(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya tienes el vocabulario para contar tu rutina en inglés.' }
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
