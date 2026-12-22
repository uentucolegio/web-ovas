/* =========================================================
   OVA Study Habits and Autonomous Learning Vocabulary · Familia Idiomas
   (Inglés I tecnólogo, unidad 2). Migrado del formato anterior: acciones,
   tiempo, herramientas, ciclo autónomo y hábitos de la guía, estaciones
   de exploración, actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-study-habits-autonomous-learning-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                       // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['acciones', 'tiempo', 'herramientas', 'ciclo', 'habitos'],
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
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };
    function elegirFila(boton, fila, ok) {
        if (fila.classList.contains('bien')) return false;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        return true;
    }
    const plural = (n, uno, varios) => n === 1 ? uno : varios;
    /* Pregunta de comprobación: aparece al terminar de explorar la lámina y el
       descubrimiento llega al responderla bien (con reintento). */
    function pintarComprueba() {
        Object.entries(COMPRUEBA).forEach(([id, q]) => { $(`[data-comprueba="${id}"]`).innerHTML = `<span><b>Quick question:</b> ${q.p}</span><div>${q.ops.map((o, k) => `<button type="button" data-comp-op="${k}">${o}</button>`).join('')}</div>`; });
    }
    function abrirComprueba(id) {
        const f = $(`[data-comprueba="${id}"]`);
        if (!f.hidden) return;
        f.hidden = false;
        retro(id, true, '¡Bien explorado! Responde la pregunta para ganar los puntos.');
    }
    function responderComprueba(boton) {
        const f = boton.closest('[data-comprueba]'), id = f.dataset.comprueba, q = COMPRUEBA[id], ok = +boton.dataset.compOp === q.c;
        if (!elegirFila(boton, f, ok)) return;
        retro(id, ok, ok ? q.bien : q.mal);
        if (ok) descubrir(id, boton);
    }
    const COMPRUEBA = {
        acciones: { p: 'which action means «repasar los apuntes»?', ops: ['take notes', 'review notes', 'take a break'], c: 1,
            bien: 'Correct! Review notes = repasar los apuntes.', mal: 'Apuntes = notes. ¿Es tomarlos o leerlos otra vez?' }
    };

    /* =====================================================
       3.1 STUDY HABITS (figura 1 de la guía)
       ===================================================== */
    const ACCIONES = [
        ['pen-line', 'take notes', 'I write important ideas during class.', 'tomar apuntes'],
        ['notebook-text', 'review notes', 'I read my notes to understand better.', 'repasar los apuntes'],
        ['book-open', 'read', 'I read my textbook or online articles.', 'leer'],
        ['code-xml', 'practice', 'I practice exercises to improve my skills.', 'practicar'],
        ['clipboard-list', 'do homework', 'I complete my homework on time.', 'hacer la tarea'],
        ['file-text', 'study for a test', 'I prepare for tests in advance.', 'estudiar para un examen'],
        ['circle-help', 'ask questions', 'I ask when I don\'t understand.', 'hacer preguntas'],
        ['presentation', 'work on a project', 'I plan and create projects.', 'trabajar en un proyecto'],
        ['coffee', 'take a break', 'I take short breaks to stay focused.', 'tomar un descanso']
    ];
    const accionesOidas = new Set();
    function pintarAcciones() {
        $('[data-acciones]').innerHTML = ACCIONES.map(([ico, a], i) => `<button type="button" data-accion-e="${i}">${I(ico)}<b>${a}</b></button>`).join('');
    }
    function oirAccion(boton) {
        const i = +boton.dataset.accionE, [, a, o, es] = ACCIONES[i];
        accionesOidas.add(i); boton.classList.add('oido');
        $('[data-accion-oracion]').innerHTML = `<span><b class="marca">${a}</b> = ${es}<br>${o}</span>`;
        animar($('[data-accion-oracion]'), { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
        voz.hablar(`${a}. ${o}`, boton);
        if (accionesOidas.size === ACCIONES.length) abrirComprueba('acciones');
    }

    /* =====================================================
       3.2 ORGANIZING YOUR STUDY TIME (figuras 2 y 3 + Pomodoro)
       ===================================================== */
    const VOCAB_T = [
        ['calendar-days', 'make a schedule', 'plan your time'], ['target', 'set a goal', 'decide what you want to achieve'],
        ['route', 'plan', 'decide the steps to do something'], ['folder', 'organize', 'put things in order'],
        ['star', 'prioritize', 'choose what is most important'], ['alarm-clock', 'deadline', 'the date to finish a task'],
        ['list-checks', 'task', 'a piece of work to do'], ['book-marked', 'study session', 'a period of time to study'],
        ['coffee', 'break', 'a short time to rest'], ['timer', 'study time', 'the time you use to study']
    ];
    const vocabVisto = new Set();
    let pomoBien = false;
    function pintarTiempo() {
        $('[data-vocab-tiempo]').innerHTML = VOCAB_T.map(([ico, w], i) => `<button type="button" class="vocab-tarjeta" data-vocab-t="${i}">${I(ico)}<b>${w}</b><small data-txt>Toca para ver</small></button>`).join('');
    }
    function verVocabT(boton) {
        const i = +boton.dataset.vocabT, [, w, d] = VOCAB_T[i];
        $('[data-txt]', boton).textContent = d; boton.classList.add('oido'); vocabVisto.add(i);
        voz.hablar(`${w}: ${d}.`, null);
        revisarTiempo(boton);
    }
    function elegirPomo(boton) {
        const ok = boton.dataset.pomo === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-pomo]'), ok)) return;
        if (ok) pomoBien = true;
        retro('tiempo', ok, ok ? 'Correct! 25 minutes of focused work.' : 'Lee otra vez: work 25 minutes…');
        revisarTiempo(boton);
    }
    function revisarTiempo(boton) {
        const faltan = VOCAB_T.length - vocabVisto.size;
        if (pomoBien && !faltan) { retro('tiempo', true, '¡Muy bien! Ya tienes el vocabulario para organizar tu tiempo.'); descubrir('tiempo', boton); }
        else if (pomoBien) retro('tiempo', true, `Correct! ${plural(faltan, 'Abre la palabra que falta.', `Abre las ${faltan} palabras que faltan.`)}`);
    }

    /* =====================================================
       3.3 STUDY PLACE AND LEARNING TOOLS (figura 4 + aprendizaje en línea)
       ===================================================== */
    const HERRAMIENTAS = [
        ['laptop', 'laptop', 'I write code on my laptop.'], ['notebook-text', 'notes', 'I review my notes before the test.'],
        ['calendar-range', 'calendar', 'I write my deadlines on the calendar.'], ['pencil', 'pen / pencil', 'I need a pen to take notes.'],
        ['book', 'textbook', 'I read my textbook every week.'], ['book-text', 'notebook', 'I write new words in my notebook.'],
        ['monitor', 'online platform', 'I submit my homework on the online platform.'], ['play', 'tutorial', 'I watch a tutorial about functions.'],
        ['headphones', 'headphones', 'I use headphones to listen to podcasts.']
    ];
    const ENLINEA = [ ['enroll', 'accion', 'I enroll in an online course.'], ['forum', 'cosa', 'I ask questions in the course forum.'], ['submit', 'accion', 'I submit my assignments before the deadline.'],
        ['certificate', 'cosa', 'I get a certificate at the end of the course.'], ['download', 'accion', 'I download the course materials.'], ['tutorial', 'cosa', 'I watch a tutorial on the platform.']];
    const herrOidas = new Set();
    function pintarHerramientas() {
        $('[data-herramientas]').innerHTML = HERRAMIENTAS.map(([ico, h], i) => `<button type="button" data-herr="${i}">${I(ico)}<b>${h}</b></button>`).join('');
        $('[data-juego="enlinea"]').innerHTML = ENLINEA.map(([w], i) => `<div class="fila-ej" data-fila-linea="${i}"><span>${w}</span><div><button type="button" data-tipo-l="accion">Action</button><button type="button" data-tipo-l="cosa">Thing</button></div></div>`).join('');
    }
    function oirHerr(boton) {
        const i = +boton.dataset.herr;
        herrOidas.add(i); boton.classList.add('oido');
        voz.hablar(HERRAMIENTAS[i][2], boton);
        retro('herramientas', true, HERRAMIENTAS[i][2]);
        revisarHerr(boton);
    }
    function elegirTipoL(boton) {
        const fila = boton.closest('[data-fila-linea]'), [w, t, o] = ENLINEA[+fila.dataset.filaLinea], ok = boton.dataset.tipoL === t;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(o, null);
        retro('herramientas', ok, ok ? `Correct! ${o}` : `«${w}» ${t === 'accion' ? 'es algo que haces (un verbo).' : 'es una cosa (un sustantivo).'}`);
        revisarHerr(boton);
    }
    function revisarHerr(boton) {
        const juego = $$('[data-fila-linea].bien').length === ENLINEA.length, faltan = Math.max(0, 6 - herrOidas.size);
        if (juego && !faltan) { retro('herramientas', true, '¡Excelente! Ya nombras tus herramientas de estudio.'); descubrir('herramientas', boton); }
        else if (juego) retro('herramientas', true, `Correct! Escucha ${plural(faltan, '1 herramienta más', `${faltan} herramientas más`)}.`);
    }

    /* =====================================================
       3.4 AUTONOMOUS LEARNING (figura 5 de la guía)
       ===================================================== */
    const CICLO = [
        ['target', 'Plan', 'Set your goals. Plan your time. Choose what you need to learn.'],
        ['book-open', 'Learn', 'Use learning resources. Read, watch and understand. Take notes.'],
        ['code-xml', 'Practice', 'Practice what you learn. Do exercises and projects. Solve problems.'],
        ['list-checks', 'Check', 'Check your progress. Review your work. Identify what you need to improve.'],
        ['trending-up', 'Improve', 'Learn from your mistakes. Ask for help if necessary. Keep improving!']
    ];
    const cicloVisto = new Set();
    let autoBien = false;
    function pintarCiclo() {
        $('[data-ciclo]').innerHTML = CICLO.map(([ico, t], i) => `<button type="button" class="paso-ciclo" data-ciclo-p="${i}"><span class="num">${i + 1}</span>${I(ico)}<b>${t}</b><small data-txt>Toca para ver</small></button>`).join('');
    }
    function verCiclo(boton) {
        const i = +boton.dataset.cicloP;
        $('[data-txt]', boton).textContent = CICLO[i][2]; boton.classList.add('oido'); cicloVisto.add(i);
        voz.hablar(`${CICLO[i][1]}. ${CICLO[i][2]}`, null);
        revisarCiclo(boton);
    }
    function elegirAuto(boton) {
        const ok = boton.dataset.auto === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-auto]'), ok)) return;
        if (ok) autoBien = true;
        retro('autonomo', ok, ok ? 'Correct! Tú diriges tu propio aprendizaje.' : 'El aprendizaje autónomo también pasa fuera del salón y con recursos.');
        revisarCiclo(boton);
    }
    function revisarCiclo(boton) {
        const faltan = CICLO.length - cicloVisto.size;
        if (autoBien && !faltan) { retro('autonomo', true, '¡Muy bien! Plan → learn → practice → check → improve.'); descubrir('ciclo', boton); }
        else if (autoBien) retro('autonomo', true, `Correct! ${plural(faltan, 'Abre el paso que falta.', `Abre los ${faltan} pasos que faltan.`)}`);
    }

    /* =====================================================
       3.5 GOOD VS POOR HABITS (figura 6 + errores del OVA anterior)
       ===================================================== */
    const HABITOS = [ ['Plan your time', 'bueno'], ['Get distracted', 'malo'], ['Take notes', 'bueno'], ['Just read and forget', 'malo'], ['Stay focused', 'bueno'],
        ['Ignore mistakes', 'malo'], ['Review and check progress', 'bueno'], ['No plan', 'malo']];
    let errorBien = false;
    function pintarHabitos() {
        $('[data-juego="habitos"]').innerHTML = HABITOS.map(([h], i) => `<div class="fila-ej" data-fila-hab="${i}"><span>${h}</span><div><button type="button" data-tipo-h="bueno">${I('check')} Good</button><button type="button" data-tipo-h="malo">${I('ban')} Poor</button></div></div>`).join('');
    }
    function elegirTipoH(boton) {
        const fila = boton.closest('[data-fila-hab]'), [h, t] = HABITOS[+fila.dataset.filaHab], ok = boton.dataset.tipoH === t;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(h, null);
        retro('habitos', ok, ok ? 'Correct!' : '¿Este hábito te ayuda a aprender o no?');
        revisarHabitos(boton);
    }
    function elegirErrorQ(boton) {
        const ok = boton.dataset.errorQ === '2';
        if (!elegirFila(boton, boton.closest('[data-fila-error]'), ok)) return;
        if (ok) errorBien = true;
        retro('habitos', ok, ok ? 'Correct! Attend class = asistir a clase.' : 'Recuerda: do homework y attend class.');
        revisarHabitos(boton);
    }
    function revisarHabitos(boton) {
        const juego = $$('[data-fila-hab].bien').length === HABITOS.length;
        if (juego && errorBien) { retro('habitos', true, '¡Excelente! Distingues los buenos hábitos y evitas los errores comunes.'); descubrir('habitos', boton); }
    }

    /* =====================================================
       MISIÓN 1: my study routine (actividad 1 de la guía)
       ===================================================== */
    const RUTINA = ['take notes', 'review notes', 'practice', 'read', 'watch a tutorial', 'do homework', 'work on a project', 'take a break', 'organize files', 'study for a test'];
    /* Oración con hueco para cada acción: comprueba que el estudiante sabe qué significa */
    const FRASES_RUTINA = {
        'take notes': ['I ___ during the class.', 'tomar apuntes'], 'review notes': ['I ___ before the test.', 'repasar los apuntes'],
        'practice': ['I ___ with short exercises.', 'practicar'], 'read': ['I ___ about programming.', 'leer'],
        'watch a tutorial': ['I ___ about loops.', 'ver un tutorial'], 'do homework': ['I ___ every night.', 'hacer la tarea'],
        'work on a project': ['I ___ with my team.', 'trabajar en un proyecto'], 'take a break': ['I ___ for five minutes.', 'tomar un descanso'],
        'organize files': ['I ___ in folders.', 'organizar los archivos'], 'study for a test': ['I ___ in the library.', 'estudiar para un examen']
    };
    const MOMENTOS = [ ['antes', 'Before'], ['durante', 'While'], ['despues', 'After']];
    const claveRutina = 'ova-study-habits-rutina';
    let elegidos = {};
    function pintarRutina() {
        try { elegidos = JSON.parse(localStorage.getItem(claveRutina) || '{}'); } catch { elegidos = {}; }
        const hecho = !!estado.misiones.m1;
        $('[data-juego="rutina"]').innerHTML = RUTINA.map((a, i) => `<div class="fila-ej" data-fila-rut="${i}"><span>${a}</span><div>${MOMENTOS.map(([k, n]) => `<button type="button" data-momento-r="${k}" aria-pressed="${elegidos[i] === k}"${hecho ? ' disabled' : ''}>${n}</button>`).join('')}<button type="button" data-momento-r="" aria-pressed="${!elegidos[i]}"${hecho ? ' disabled' : ''}>—</button></div></div>`).join('');
        pintarColumnas();
        if (hecho) retro('m1', true, 'Misión completada: esta es tu rutina de estudio.');
    }
    const unir = lista => lista.length > 1 ? `${lista.slice(0, -1).join(', ')} and ${lista[lista.length - 1]}` : lista[0];
    function pintarColumnas() {
        $('[data-columnas]').innerHTML = MOMENTOS.map(([k, n]) => {
            const lista = RUTINA.filter((_, i) => elegidos[i] === k);
            return `<div class="col-rutina"><b>${n} studying</b><p>${lista.length ? `${n} studying, I ${unir(lista)}.` : '<em>—</em>'}</p></div>`;
        }).join('');
    }
    function elegirMomento(boton) {
        if (estado.misiones.m1) return;
        const fila = boton.closest('[data-fila-rut]'), i = +fila.dataset.filaRut, k = boton.dataset.momentoR;
        if (k) elegidos[i] = k; else delete elegidos[i];
        $$('button', fila).forEach(b => b.setAttribute('aria-pressed', b === boton));
        try { localStorage.setItem(claveRutina, JSON.stringify(elegidos)); } catch { /* sin almacenamiento */ }
        pintarColumnas();
        $('[data-completar]').innerHTML = '';
    }
    /* Dos oraciones con acciones que el estudiante eligió: al completarlas llega el XP */
    function pintarCompletar(lista) {
        $('[data-completar]').innerHTML = lista.map((a, k) => {
            const i = RUTINA.indexOf(a), [frase, es] = FRASES_RUTINA[a], ops = [a, RUTINA[(i + 3) % 10], RUTINA[(i + 6) % 10]], g = (i + k + 1) % 3;
            return `<div class="fila-ej" data-fila-comp="${a}"><span>${frase} <small>(${es})</small></span><div>${[...ops.slice(g), ...ops.slice(0, g)].map(o => `<button type="button" data-op-rut="${o}">${o}</button>`).join('')}</div></div>`;
        }).join('');
    }
    function elegirCompletar(boton) {
        if (estado.misiones.m1) return;
        const fila = boton.closest('[data-fila-comp]'), a = fila.dataset.filaComp, ok = boton.dataset.opRut === a, [frase, es] = FRASES_RUTINA[a];
        if (!elegirFila(boton, fila, ok)) return;
        if ($$('[data-fila-comp].bien').length === 2) { terminarRutina(boton); return; }
        if (ok) voz.hablar(frase.replace('___', a), null);
        retro('m1', ok, ok ? `Correct! ${a} = ${es}. Completa la otra oración.` : `Busca la acción que significa «${es}».`);
    }
    function comprobarRutina(boton) {
        if (estado.misiones.m1) return;
        const usados = Object.values(elegidos), faltan = MOMENTOS.filter(([k]) => !usados.includes(k)).map(([, n]) => n.toLowerCase());
        if (usados.length < 5) { retro('m1', false, `Elige al menos 5 acciones de tu rutina (llevas ${usados.length}).`); return; }
        if (faltan.length) { retro('m1', false, `Pon al menos una acción en: ${faltan.join(', ')} studying.`); return; }
        if (!$('[data-fila-comp]')) {
            pintarCompletar(RUTINA.filter((_, i) => elegidos[i]).slice(0, 2));
            retro('m1', true, 'Tu rutina está armada. Ahora completa estas dos oraciones con acciones que elegiste.');
        } else retro('m1', false, 'Completa las dos oraciones para terminar la misión.');
    }
    function terminarRutina(boton) {
        $$('[data-momento-r]').forEach(b => { b.disabled = true; });
        const texto = $$('.col-rutina p').map(p => p.textContent).join(' ');
        voz.hablar(texto, null);
        const nueva = completarMision('m1', 'rutina', 30, boton);
        retro('m1', true, nueva ? '¡Tu rutina está lista! Escúchala y léela en voz alta.' : '¡Listo! Ya habías completado esta misión.');
    }

    /* =====================================================
       MISIÓN 2: el motor resuelve los casos; aquí se suma la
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

    /* =====================================================
       MISIÓN 3 · PASO 1: my learning challenge (actividad 2)
       ===================================================== */
    const RECURSOS = ['my notes', 'a textbook', 'a tutorial', 'an online platform', 'videos', 'podcasts'];
    const claveReto = 'ova-study-habits-reto';
    const paso1Hecho = () => { try { return JSON.parse(localStorage.getItem(claveReto) || '{}').listo === true; } catch { return false; } };
    function pintarReto() {
        let r = {};
        try { r = JSON.parse(localStorage.getItem(claveReto) || '{}'); } catch { r = {}; }
        const bloqueado = paso1Hecho() || !!estado.misiones.m3;
        $('[data-reto-recursos]').innerHTML = RECURSOS.map((x, i) => `<button type="button" data-recurso="${i}" aria-pressed="${(r.recursos || []).includes(i)}"${bloqueado ? ' disabled' : ''}>${x}</button>`).join('');
        $$('[data-reto-campo]').forEach(inp => { inp.value = r[inp.dataset.retoCampo] || ''; inp.disabled = bloqueado; });
        if (bloqueado) retro('reto', true, 'Paso 1 completo. Sigue con el paso 2: tu perfil de hábitos de estudio.');
    }
    function guardarReto(listo) {
        const r = { recursos: $$('[data-recurso][aria-pressed="true"]').map(b => +b.dataset.recurso), listo };
        $$('[data-reto-campo]').forEach(inp => { r[inp.dataset.retoCampo] = inp.value; });
        try { localStorage.setItem(claveReto, JSON.stringify(r)); } catch { /* sin almacenamiento */ }
        return r;
    }
    function tocarRecurso(boton) {
        boton.setAttribute('aria-pressed', boton.getAttribute('aria-pressed') !== 'true');
        guardarReto(false);
    }
    function comprobarReto() {
        if (paso1Hecho() || estado.misiones.m3) return;
        const r = guardarReto(false);
        const nombres = { plan: 'Plan (tu meta)', practice: 'Practice', check: 'Check', improve: 'Improve' };
        const cortos = Object.keys(nombres).filter(k => (r[k] || '').trim().split(/\s+/).filter(Boolean).length < (k === 'improve' ? 2 : 3));
        if (cortos.length) { retro('reto', false, `Completa en inglés: ${cortos.map(k => nombres[k]).join(', ')} (unas palabras en cada uno).`); return; }
        if (!r.recursos.length) { retro('reto', false, 'Elige al menos un recurso en Learn.'); return; }
        if (/\b(estudiar|mejorar|aprender|practicar|ingles)\b/.test(normalizar(Object.values(r).join(' ')))) { retro('reto', false, 'Escribe tu reto en inglés: improve, learn, practice…'); return; }
        guardarReto(true);
        $$('[data-reto-campo], [data-recurso]').forEach(x => { x.disabled = true; });
        retro('reto', true, `¡Reto guardado! My goal is to ${r.plan.trim().replace(/^my goal is to\s*/i, '')}. Sigue con el paso 2.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: my study habits profile (actividad 3)
       ===================================================== */
    const claveTexto = 'ova-study-habits-texto';
    const VOCAB_RE = /\b(take notes|review (my )?notes|practice|read|do (my )?homework|study for (a|the) test|ask questions|work on (a|my|the) project|take (a )?(short )?breaks?|watch (a )?tutorials?|organize (my )?files|make a schedule|set (a |my )?goals?|plan|organize|prioritize|deadlines?|tasks?|study sessions?|study time|laptop|notebook|textbook|calendar|online platform|headphones|stay focused|check my progress|autonomous|forum|submit|enroll|certificate)\b/g;
    /* Cada renglón cuenta como una oración aunque no termine en punto; se quitan
       la numeración («1)», «-») y los puntos de a.m. / p.m. */
    const porRenglones = t => t.split(/\n+/)
        .map(s => s.replace(/^\s*(?:step\s+\d+\s*[.):-]*|\d+\s*[.):-]+(?!\d)|[-*•])\s*/i, '').trim()).filter(Boolean)
        .map(s => /[.!?:;,]$/.test(s) ? s : s + '.').join(' ')
        .replace(/\b([ap])\.\s?m\.(?=\s+[A-Z]|\s*$)/gi, (m, l, i, todo) => /^\s+[a-z]/.test(todo.slice(i + m.length)) ? l + 'm' : l + 'm.')
        .replace(/\b([ap])\.\s?m\./gi, '$1m');
    function medirTexto() {
        const t = porRenglones($('[data-rutina]').value), v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3);
        const vocab = new Set((v.match(VOCAB_RE) || []).map(x => x.replace(/\b(my|a|the|short)\b\s*/g, '').replace(/s$/, ''))).size;
        const frec = new Set(v.match(/\b(always|usually|often|sometimes|rarely|never)\b/g) || []).size;
        const meta = /\b(my (\w+ )?goals?( [a-z]+){0,4} (is|are)|i want to|i would like to|i'd like to)\b/.test(v) ? 1 : 0;
        const r = { oraciones: [frases.length, 5], vocabulario: [vocab, 5], frecuencia: [frec, 2], meta: [meta, 1] };
        Object.entries(r).forEach(([k, [n, m]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= m);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, m)}/${m}`;
        });
        return r;
    }
    function errorTexto(v) {
        let m;
        if ((m = v.match(/\b(make|makes|making) (my |the |our )?(homework|exercises)\b/))) return `En inglés se dice «do ${m[2] || ''}${m[3]}», no «${m[0]}».`;
        if ((m = v.match(/\bassists? (to )?(the )?(class|classes)\b/))) return `«Assist» significa ayudar: di «attend class», no «${m[0]}».`;
        if ((m = v.match(/\brealizes? (my |the )?(exercises|homework|tasks?)\b/))) return `«Realize» significa darse cuenta: di «do ${m[1] || ''}${m[2]}».`;
        if ((m = v.match(/\b(i|you|we|they) (always |usually |often |sometimes |never )?(takes|reviews|practices|reads|does|studies|asks|works|organizes|watches|plans)\b/))) return `Con ${m[1] === 'i' ? 'I' : m[1]} el verbo va sin -s: «${m[1] === 'i' ? 'I' : m[1]} ${m[2] || ''}${m[3] === 'does' ? 'do' : m[3] === 'studies' ? 'study' : m[3] === 'watches' ? 'watch' : m[3].replace(/s$/, '')}».`;
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar(porRenglones($('[data-rutina]').value));
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: tu reto de aprendizaje (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, m]]) => n < m).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', vocabulario: 'usa 5 palabras de la unidad (take notes, deadline, study session…)', frecuencia: 'usa 2 adverbios distintos (always, sometimes…)', meta: 'escribe tu meta: My goal for this week is to…' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'autonomo', 40, boton);
        retro('m3', true, nueva ? '¡Perfil listo! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-reto-campo]')) { guardarReto(false); return; }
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
       EVALUACIÓN: preguntas del OVA anterior ajustadas al contenido
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which is the correct expression: «I ___ my homework every night.»?', opciones: ['do', 'make', 'study', 'practice'], correcta: 0,
            bien: 'Correcto: do homework.', mal: 'En inglés se dice do homework.', objetivo: 'o1' },
        { pregunta: 'According to the Pomodoro technique, how long is a focused study session?', opciones: ['25 minutes', '5 minutes', '60 minutes', '2 hours'], correcta: 0,
            bien: 'Correcto: 25 minutos y luego un descanso.', mal: 'Pomodoro: 25 minutos de trabajo y 5 de descanso.', objetivo: 'o1' },
        { pregunta: 'Which one is a POOR study habit?', opciones: ['Ignore mistakes', 'Take notes', 'Plan your time', 'Stay focused'], correcta: 0,
            bien: 'Correcto: los errores te ayudan a mejorar.', mal: 'Ignorar los errores no te ayuda a aprender.', objetivo: 'o1' },
        { pregunta: 'What is a «deadline»?', opciones: ['The date to finish a task', 'A short time to rest', 'A period of time to study', 'A piece of work to do'], correcta: 0,
            bien: 'Correcto: la fecha límite.', mal: 'Deadline = the date to finish a task.', objetivo: 'o1' },
        { pregunta: 'Which sentence correctly uses study habits vocabulary?', opciones: ['I attend class every day.', 'I assist to class every day.', 'I make class every day.', 'I go class every day.'], correcta: 0,
            bien: 'Correcto: attend class.', mal: '«Assist» significa ayudar: attend class.', objetivo: 'o1' },
        { pregunta: 'What does «autonomous learning» mean?', opciones: ['Taking an active role in your own learning process', 'Learning only in the classroom', 'Learning without any resources', 'Studying only with a teacher'], correcta: 0,
            bien: 'Correcto: tú diriges tu aprendizaje.', mal: 'Un aprendiz autónomo tiene un papel activo en su aprendizaje.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.compOp !== undefined) return responderComprueba(b);
        if (b.dataset.opRut !== undefined) return elegirCompletar(b);
        if (b.dataset.accionE !== undefined) return oirAccion(b);
        if (b.dataset.vocabT !== undefined) return verVocabT(b);
        if (b.dataset.pomo !== undefined) return elegirPomo(b);
        if (b.dataset.herr !== undefined) return oirHerr(b);
        if (b.dataset.tipoL !== undefined) return elegirTipoL(b);
        if (b.dataset.cicloP !== undefined) return verCiclo(b);
        if (b.dataset.auto !== undefined) return elegirAuto(b);
        if (b.dataset.tipoH !== undefined) return elegirTipoH(b);
        if (b.dataset.errorQ !== undefined) return elegirErrorQ(b);
        if (b.dataset.momentoR !== undefined) return elegirMomento(b);
        if (b.dataset.recurso !== undefined) return tocarRecurso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { 'rutina-estudio': comprobarRutina, reto: comprobarReto, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprueba(); pintarAcciones(); pintarTiempo(); pintarHerramientas(); pintarCiclo(); pintarHabitos();
            pintarRutina(); pintarReto();
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya describes tus hábitos de estudio en inglés.' }
        }
    });
})();
