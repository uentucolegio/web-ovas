/* =========================================================
   OVA The Simple Present Tense · Familia Idiomas
   (Inglés I tecnólogo, unidad 2). Migrado del formato anterior: usos,
   ortografía y formas de la guía, estaciones de exploración,
   lecturas Doctor Bugs y Space Station, actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-simple-present-tense-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                           // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['usos', 'ortografia', 'sonidos', 'formas', 'camila'],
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
    /* Tercera persona: study → studies, watch → watches, play → plays */
    const IRREG = { have: 'has', do: 'does', go: 'goes' };
    const conj = v => IRREG[v] || (/[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : /(s|sh|ch|x|z|o)$/.test(v) ? v + 'es' : v + 's');
    const plural = (n, uno, varios) => n === 1 ? uno : varios;

    /* =====================================================
       3.1 USOS DEL SIMPLE PRESENT (figura 2 de la guía)
       ===================================================== */
    const USOS = [
        ['alarm-clock', 'Daily routines', 'Cosas que haces cada día.', 'I study English every morning.'],
        ['repeat', 'Habits', 'Acciones que pasan con frecuencia.', 'She practices coding every day.'],
        ['earth', 'Facts', 'Cosas que siempre son verdad.', 'The Earth goes around the Sun.'],
        ['calendar-days', 'Schedules', 'Horarios, calendarios y programas.', 'The class starts at 8:00 a.m.'],
        ['map-pin', 'Permanent situations', 'Situaciones que no cambian.', 'He lives in Montería.']
    ];
    const usosVistos = new Set();
    let usoBien = false;
    function pintarUsos() {
        $('[data-usos]').innerHTML = USOS.map(([ico, t, d], i) => `<button type="button" class="uso-tarjeta" data-uso="${i}">${I(ico)}<b>${t}</b><small>${d}</small><span data-ej>Toca para ver un ejemplo</span></button>`).join('');
    }
    function verUso(boton) {
        const i = +boton.dataset.uso, ej = USOS[i][3];
        $('[data-ej]', boton).textContent = ej; boton.classList.add('oido'); usosVistos.add(i);
        voz.hablar(ej, boton);
        revisarUsos(boton);
    }
    function elegirUsoQ(boton) {
        const ok = boton.dataset.usoQ === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-uso]'), ok)) return;
        if (ok) usoBien = true;
        retro('usos', ok, ok ? 'Correct! Es un hecho: siempre es verdad.' : 'Esa es una rutina o un horario. Busca algo que siempre es verdad.');
        revisarUsos(boton);
    }
    function revisarUsos(boton) {
        const faltan = USOS.length - usosVistos.size;
        if (usoBien && !faltan) { retro('usos', true, '¡Muy bien! Ya conoces los cinco usos del Simple Present.'); descubrir('usos', boton); }
        else if (usoBien) retro('usos', true, `Correct! ${plural(faltan, 'Abre el uso que falta.', `Abre los ${faltan} usos que faltan.`)}`);
    }

    /* =====================================================
       3.2 ORTOGRAFÍA CON HE, SHE, IT (figuras 3, 4 y 5)
       ===================================================== */
    const REGLAS_S = [
        ['+ s', 'La mayoría de los verbos: work → works, code → codes.'],
        ['+ es', 'Después de s, sh, ch, x, o: watch → watches, fix → fixes.'],
        ['y → ies', 'Consonante + y: study → studies.'],
        ['vowel + y', 'Vocal + y solo suma -s: play → plays.'],
        ['do, go, have', 'Formas especiales: does, goes, has.']
    ];
    const JUEGO_S = [ ['watch', 'watchs', 'watches', 1], ['study', 'studys', 'studies', 1], ['play', 'plaies', 'plays', 1], ['fix', 'fixes', 'fixs', 0], ['have', 'has', 'haves', 0], ['go', 'gos', 'goes', 1]];
    const reglasVistas = new Set();
    function pintarOrtografia() {
        $('[data-reglas-s]').innerHTML = REGLAS_S.map(([t], i) => `<button type="button" class="regla-tarjeta" data-regla-s="${i}"><b>${t}</b><small data-txt>Toca para ver</small></button>`).join('');
        $('[data-juego="ortografia"]').innerHTML = JUEGO_S.map(([v, a, b], i) => `<div class="fila-ej" data-fila-s="${i}"><span>he / she + <b>${v}</b></span><div><button type="button" data-forma-s="0">${a}</button><button type="button" data-forma-s="1">${b}</button></div></div>`).join('');
    }
    function verReglaS(boton) {
        const i = +boton.dataset.reglaS;
        $('[data-txt]', boton).textContent = REGLAS_S[i][1]; boton.classList.add('oido'); reglasVistas.add(i);
        revisarOrtografia(boton);
    }
    function elegirFormaS(boton) {
        const fila = boton.closest('[data-fila-s]'), [v, a, b, c] = JUEGO_S[+fila.dataset.filaS], ok = +boton.dataset.formaS === c;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(`She ${c ? b : a}.`, null);
        retro('ortografia', ok, ok ? 'Correct!' : `Revisa la regla para «${v}».`);
        revisarOrtografia(boton);
    }
    function revisarOrtografia(boton) {
        const juego = $$('[data-fila-s].bien').length === JUEGO_S.length, faltan = REGLAS_S.length - reglasVistas.size;
        if (juego && !faltan) { retro('ortografia', true, '¡Excelente! Ya escribes bien los verbos con he, she e it.'); descubrir('ortografia', boton); }
        else if (juego) retro('ortografia', true, `Correct! ${plural(faltan, 'Abre la regla que falta.', `Abre las ${faltan} reglas que faltan.`)}`);
    }

    /* =====================================================
       3.3 LOS TRES SONIDOS DE LA -S (estación del OVA anterior)
       ===================================================== */
    const SONIDOS = [
        ['s', '/s/', 'Después de sonidos sordos: p, k, t, f.', 'works, takes, stops'],
        ['z', '/z/', 'Después de sonidos sonoros y vocales.', 'studies, plays, goes'],
        ['iz', '/ɪz/', 'Después de s, sh, ch, x, z: una sílaba más.', 'watches, fixes, uses']
    ];
    const JUEGO_SON = [ ['works', 's'], ['studies', 'z'], ['watches', 'iz'], ['takes', 's'], ['plays', 'z'], ['fixes', 'iz']];
    const sonidosOidos = new Set();
    function pintarSonidos() {
        $('[data-sonidos]').innerHTML = SONIDOS.map(([k, s, d, ej]) => `<button type="button" class="sonido-tarjeta" data-sonido="${k}"><b>${s}</b><small>${d}</small><span>${ej}</span></button>`).join('');
        $('[data-juego="sonidos"]').innerHTML = JUEGO_SON.map(([v], i) => `<div class="fila-ej" data-fila-son="${i}"><span>${v} <button type="button" class="oir-mini-btn" data-oir="${v}" aria-label="Escuchar">${I('volume-2')}</button></span><div>${SONIDOS.map(([k, s]) => `<button type="button" data-son="${k}">${s}</button>`).join('')}</div></div>`).join('');
    }
    function oirSonido(boton) {
        const s = SONIDOS.find(x => x[0] === boton.dataset.sonido);
        sonidosOidos.add(s[0]); boton.classList.add('oido');
        voz.hablar(s[3], boton);
        revisarSonidos(boton);
    }
    function elegirSon(boton) {
        const fila = boton.closest('[data-fila-son]'), [v, k] = JUEGO_SON[+fila.dataset.filaSon], ok = boton.dataset.son === k;
        if (!elegirFila(boton, fila, ok)) return;
        voz.hablar(v, null);
        retro('sonidos', ok, ok ? 'Correct!' : 'Escucha el final del verbo: ¿suena como s, como z o agrega una sílaba?');
        revisarSonidos(boton);
    }
    function revisarSonidos(boton) {
        const juego = $$('[data-fila-son].bien').length === JUEGO_SON.length, faltan = SONIDOS.length - sonidosOidos.size;
        if (juego && !faltan) { retro('sonidos', true, '¡Muy bien! Distingues /s/, /z/ y /ɪz/.'); descubrir('sonidos', boton); }
        else if (juego) retro('sonidos', true, `Correct! ${plural(faltan, 'Escucha el sonido que falta.', `Escucha los ${faltan} sonidos que faltan.`)}`);
    }

    /* =====================================================
       3.4 AFIRMATIVA, NEGATIVA Y PREGUNTA (figuras 6, 7 y 8)
       ===================================================== */
    const SUJETOS = ['I', 'You', 'He', 'She', 'We', 'They'];
    const VERBOS_SP = [ ['study', 'English at night'], ['watch', 'tutorials on Fridays'], ['go', 'to the lab every day'], ['have', 'class on Mondays']];
    const FORMAS = ['Affirmative', 'Negative', 'Question'];
    const sp = { s: 2, v: 0, f: 0, vistas: new Set(['true-0']) };
    let cuidadoBien = false;
    const tercera = s => /^(He|She|It)$/.test(s);
    function oracionSP() {
        const s = SUJETOS[sp.s], [v, resto] = VERBOS_SP[sp.v], t = tercera(s), sm = s === 'I' ? 'I' : s.toLowerCase();
        if (sp.f === 0) return [ [s, ''], [t ? conj(v) : v, 'verbo-base'], [resto + '.', '']];
        if (sp.f === 1) return [ [s, ''], [t ? 'doesn\'t' : 'don\'t', 'aux'], [v, 'verbo-base'], [resto + '.', '']];
        return [ [t ? 'Does' : 'Do', 'aux'], [sm, ''], [v, 'verbo-base'], [resto + '?', '']];
    }
    function pintarFormas(animarlo) {
        $('[data-sujetos]').innerHTML = SUJETOS.map((s, i) => `<button type="button" data-sujeto="${i}" aria-pressed="${i === sp.s}">${s}</button>`).join('') + VERBOS_SP.map(([v], i) => `<button type="button" class="verbo-chip" data-verbo-sp="${i}" aria-pressed="${i === sp.v}">${v}</button>`).join('');
        $('[data-formas]').innerHTML = FORMAS.map((f, i) => `<button type="button" data-forma="${i}" aria-pressed="${i === sp.f}">${f}</button>`).join('');
        const partes = oracionSP(), texto = partes.map(([w]) => w).join(' ');
        $('[data-oracion-sp]').innerHTML = partes.map(([w, c]) => `<span class="palabra ${c}">${w}</span>`).join('') + `<button type="button" class="oir" data-oir="${texto.replace(/"/g, '&quot;')}" aria-label="Escuchar">${I('volume-2')}</button>`;
        const t = tercera(SUJETOS[sp.s]);
        $('[data-regla-sp]').textContent = [t ? 'He / she / it + verbo con -s' : 'I / you / we / they + verbo base', t ? 'He / she / it + doesn\'t + verbo base' : 'I / you / we / they + don\'t + verbo base', t ? 'Does + he / she / it + verbo base?' : 'Do + I / you / we / they + verbo base?'][sp.f];
        if (animarlo) animar($$('[data-oracion-sp] .palabra'), { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .05, ease: 'back.out(2.5)' });
    }
    function tocarForma(boton) {
        if (boton.dataset.sujeto !== undefined) sp.s = +boton.dataset.sujeto;
        else if (boton.dataset.verboSp !== undefined) sp.v = +boton.dataset.verboSp;
        else sp.f = +boton.dataset.forma;
        sp.vistas.add(`${tercera(SUJETOS[sp.s])}-${sp.f}`);
        pintarFormas(true);
        voz.hablar(oracionSP().map(([w]) => w).join(' '), null);
        revisarFormas(boton);
    }
    function elegirCuidado(boton) {
        const ok = boton.dataset.cuidado === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-cuidado]'), ok)) return;
        if (ok) cuidadoBien = true;
        retro('formas', ok, ok ? 'Correct! Con does, el verbo va en forma base: exercise.' : 'Con doesn\'t y does el verbo no lleva -s.');
        revisarFormas(boton);
    }
    function revisarFormas(boton) {
        if (sp.vistas.size === 6 && cuidadoBien) { retro('formas', true, '¡Excelente! Dominas las tres formas del Simple Present.'); descubrir('formas', boton); }
        else if (cuidadoBien) retro('formas', true, 'Correct! Ahora prueba las 3 formas con he / she y con I / you / we / they.');
    }

    /* =====================================================
       3.5 CAMILA, UNA DESARROLLADORA (estación del OVA anterior)
       ===================================================== */
    const CAMILA = 'Camila is a junior developer. She starts work at 8:00 a.m. She checks her messages and reviews her tasks for the day. She usually writes code in the morning and tests it in the afternoon. She doesn\'t work on weekends, but she sometimes studies new programming languages on Saturdays. Her team meets every Monday to plan the week.';
    let camilaBien = false, habitoBien = false;
    function pintarCamila() {
        $('[data-camila]').innerHTML = CAMILA.replace(/\b(starts|checks|reviews|writes|tests|doesn't work|studies|meets)\b/g, '<b class="marca">$1</b>') + ` <span class="oir-mini">${I('volume-2')}</span>`;
    }
    function responderCamila(boton, tipo) {
        const fila = boton.closest(tipo === 'c' ? '[data-fila-camila]' : '[data-fila-habito]');
        const ok = tipo === 'c' ? boton.dataset.camilaQ === '0' : boton.dataset.habito === '1';
        if (!elegirFila(boton, fila, ok)) return;
        if (ok && tipo === 'c') camilaBien = true;
        if (ok && tipo === 'h') habitoBien = true;
        retro('camila', ok, ok ? (tipo === 'c' ? 'Correct! «Her team meets every Monday».' : 'Correct! Para hábitos usamos el Simple Present.') : (tipo === 'c' ? 'Busca la palabra meets en el texto.' : 'El -ing (is coding) es para lo que pasa ahora, no para hábitos.'));
        if (camilaBien && habitoBien) { retro('camila', true, '¡Muy bien! Entiendes la rutina de Camila.'); descubrir('camila', boton); }
    }

    /* =====================================================
       MISIÓN 1: Doctor Bugs (lectura y actividad 1 de la guía)
       ===================================================== */
    const ARTICULO = '<h3>Doctor Bugs</h3><p>Most people <b>don\'t like</b> bugs, but Doctor Mark Moffett <b>loves</b> them! In fact, his nickname is Doctor Bugs. He is a photographer and an entomologist. An entomologist <b>studies</b> bugs.</p><p>Doctor Moffett\'s favorite bug is the ant. He <b>goes</b> all over the world to study ants. He <b>watches</b> them as they <b>eat</b>, <b>work</b>, <b>rest</b>, <b>sleep</b>, and <b>fight</b>.</p><p>He <b>takes</b> photographs of the ants. He <b>lies</b> on the ground with his camera and <b>waits</b> for the right moment. The ants and other bugs often <b>bite</b> him, but that <b>doesn\'t stop</b> Doctor Bugs. He <b>has</b> an interesting and unusual job, and he <b>loves</b> it!</p><p class="vocab"><b>entomologist:</b> a scientist who studies insects · <b>ant:</b> a small insect that lives in colonies · <b>bite:</b> to use your teeth to hurt someone</p>';
    const BUGS = [ ['studies', 'studies', 'study'], ['fight', 'fights', 'fight'], ['waits', 'waits', 'wait'], ['bite', 'bites', 'bite']];
    function pintarBugs() {
        const hecho = !!estado.misiones.m1;
        $('[data-articulo]').innerHTML = ARTICULO;
        $('[data-tabla-bugs]').innerHTML = `<div class="tv-cab"><span>Verb</span><span>Doctor Moffett (he)</span><span>Ants (they)</span></div>` + BUGS.map(([v, he, they], i) => `<div class="tv-fila${hecho ? ' bien' : ''}" data-fila-bug="${i}"><b>${i + 1}. ${v}</b>${[ ['he', he], ['they', they]].map(([k, r]) => `<input type="text" data-bug="${i}-${k}" autocomplete="off" spellcheck="false" aria-label="${v}: ${k}"${hecho ? ` value="${r}" disabled` : ''}>`).join('')}</div>`).join('');
        if (hecho) retro('m1', true, 'Misión completada: la tabla de Doctor Bugs está completa.');
    }
    function comprobarBugs(boton) {
        if (estado.misiones.m1) return;
        let bien = 0, pista = '';
        BUGS.forEach(([v, he, they], i) => [ ['he', he], ['they', they]].forEach(([k, r]) => {
            const inp = $(`[data-bug="${i}-${k}"]`), val = normalizar(inp.value).trim(), ok = val === r;
            inp.classList.toggle('bien', ok); inp.classList.toggle('mal', !ok && val !== '');
            if (ok) bien++;
            else if (!pista && val) pista = k === 'he' ? 'Con he (Doctor Moffett) el verbo lleva -s, -es o -ies.' : 'Con they (the ants) el verbo va en forma base, sin -s.';
        }));
        $$('[data-fila-bug]').forEach(f => f.classList.toggle('bien', $$('input', f).every(x => x.classList.contains('bien'))));
        if (bien === BUGS.length * 2) {
            $$('[data-bug]').forEach(x => { x.disabled = true; });
            const nueva = completarMision('m1', 'bugs', 30, boton);
            retro('m1', true, nueva ? '¡Ocho de ocho! He studies, fights, waits, bites; they study, fight, wait, bite.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `Tienes ${bien} de ${BUGS.length * 2}. ${pista || 'Completa todas las casillas.'}`);
    }

    /* =====================================================
       MISIÓN 2: choose the correct form (actividad 3 de la guía)
       ===================================================== */
    const CIRCULO = [ ['Doctor Moffett', 'love', 'loves', 'his job.', 1], ['He', 'study', 'studies', 'ants.', 1], ['A salesperson', 'sell', 'sells', 'products for a company.', 1],
        ['You and Anita', 'work', 'works', 'on weekends.', 0], ['Nurses', 'help', 'helps', 'people.', 0], ['We', 'write', 'writes', 'science books.', 0],
        ['Our office', 'close', 'closes', 'at 7:00 p.m.', 1], ['She', 'take', 'takes', 'classes at the business school.', 1], ['You', 'walk', 'walks', 'to work every day.', 0],
        ['I', 'start', 'starts', 'work at 8:00 a.m. every morning.', 0]];
    function pintarCirculo() {
        const hecho = !!estado.misiones.m2;
        $('[data-juego="circulo"]').innerHTML = CIRCULO.map(([s, a, b, r, c], i) => `<div class="fila-ej${hecho ? ' bien' : ''}" data-fila-circ="${i}"><span>${i + 1}. ${s} ___ ${r}</span><div><button type="button" data-circ="0"${hecho && c === 0 ? ' class="ok"' : ''}>${a}</button><button type="button" data-circ="1"${hecho && c === 1 ? ' class="ok"' : ''}>${b}</button></div></div>`).join('');
        if (hecho) retro('m2', true, 'Misión completada: las diez oraciones están bien.');
    }
    function elegirCirc(boton) {
        if (estado.misiones.m2) return;
        const fila = boton.closest('[data-fila-circ]'), [s, a, b, r, c] = CIRCULO[+fila.dataset.filaCirc], ok = +boton.dataset.circ === c;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(`${s} ${c ? b : a} ${r}`, null);
        const bien = $$('[data-fila-circ].bien').length;
        if (bien === CIRCULO.length) {
            const nueva = completarMision('m2', 'forma', 30, boton);
            retro('m2', true, nueva ? '¡Diez de diez! Reconoces cuándo el verbo lleva -s.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', ok, ok ? `Correct! Llevas ${bien} de ${CIRCULO.length}.` : c ? `«${s}» es he, she o it: el verbo lleva -s.` : `«${s}» no es he, she ni it: el verbo va en forma base.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: life on the space station (actividad 4)
       ===================================================== */
    const ESTACION = '<h3>Life on the Space Station</h3><p>Astronauts on the International Space Station <b>have</b> a busy schedule. Every day they <b>wake up</b> at 7:00 AM GMT! From 7:00 to 8:00, they <b>wash up</b> and <b>eat</b> breakfast. At 8:00 in the morning, they <b>call</b> Ground Control in their countries. After they talk to Ground Control, their workday <b>begins</b>. The astronauts <b>don\'t do</b> the same thing every day. Their schedules <b>change</b> every week.</p><p>The astronauts <b>don\'t work</b> all the time. Each day they <b>exercise</b> for an hour in the morning and an hour in the afternoon. After dinner, they <b>have</b> free time. Then, it\'s time to go to sleep. Sometimes this isn\'t easy because the sun <b>rises</b> and <b>sets</b> 16 times each day on the space station.</p><p>The astronauts\' work <b>doesn\'t end</b> on Friday. They <b>work</b> a half day on Saturday and all day on Sunday. Astronauts are very busy people!</p><p class="vocab"><b>GMT:</b> Greenwich Mean Time · <b>Ground Control:</b> people on Earth who work with astronauts in space</p>';
    const MOMENTOS = ['a. at 8:00 in the morning', 'b. after dinner', 'c. on Saturday', 'd. from 7:00 to 8:00 in the morning', 'e. for an hour in the morning and an hour in the afternoon'];
    const UNIR = [ ['They wash up and have breakfast.', 'd'], ['They talk to Ground Control.', 'a'], ['They exercise.', 'e'], ['They have some free time.', 'b'], ['They need to work a half day.', 'c']];
    const clavePaso1 = 'ova-simple-present-tense-estacion';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarEstacion(hecho) {
        $('[data-estacion]').innerHTML = ESTACION;
        $('[data-unir]').innerHTML = UNIR.map(([t, r], i) => {
            const fija = hecho || i === 0;
            return `<label class="fila-unir${fija ? ' bien' : ''}"><span>${i + 1}. ${t}</span><select data-momento="${i}" aria-label="Momento de la actividad ${i + 1}"${fija ? ' disabled' : ''}><option value="">—</option>${MOMENTOS.map(m => `<option value="${m[0]}"${fija && m[0] === r ? ' selected' : ''}>${m}</option>`).join('')}</select></label>`;
        }).join('');
    }
    function comprobarEstacion() {
        if (paso1Hecho() || estado.misiones.m3) return;
        let bien = 0;
        UNIR.forEach(([, r], i) => {
            const sel = $(`[data-momento="${i}"]`), ok = sel.value === r, f = sel.closest('label');
            f.classList.toggle('bien', ok); f.classList.toggle('mal', !ok && sel.value !== '');
            if (ok) bien++;
        });
        if (bien === UNIR.length) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            $$('[data-momento]').forEach(s => { s.disabled = true; });
            retro('estacion', true, '¡Todo unido! Sigue con el paso 2: tu rutina diaria.');
        } else retro('estacion', false, `Tienes ${bien} de ${UNIR.length}. Busca en el texto las expresiones de tiempo en negrita: at 8:00, after dinner, on Saturday…`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: my daily routine
       ===================================================== */
    const claveTexto = 'ova-simple-present-tense-texto';
    const VERBOS = ['study', 'work', 'go', 'have', 'do', 'watch', 'play', 'code', 'practice', 'read', 'write', 'like', 'live', 'eat', 'get', 'take', 'start', 'finish', 'use', 'check', 'review', 'test', 'fix', 'help', 'need', 'want', 'wake', 'sleep', 'exercise', 'attend', 'learn', 'teach', 'walk', 'drive', 'call', 'talk', 'listen', 'meet', 'love', 'open', 'make', 'cook', 'clean', 'run', 'begin', 'end', 'leave', 'arrive', 'speak', 'drink', 'send', 'build', 'design', 'prefer', 'visit', 'wash', 'brush', 'travel', 'come', 'spend', 'finish'];
    const DE_TERCERA = Object.fromEntries(VERBOS.filter(v => conj(v) !== v).map(v => [conj(v), v]));
    const ES_BASE = new RegExp(`^(${VERBOS.join('|')})$`);
    const ADV = '(?:always |usually |often |sometimes |never |rarely |also |generally )?';
    const SUJ3 = '(?:he|she|it|my (?:friend|brother|sister|mother|father|mom|dad|teacher|classmate|partner|roommate|cousin))';
    const NO_SUJ = /^(i|you|we|they|do|does|don't|doesn't|not|to|and|or|always|usually|often|sometimes|never|rarely|also|generally)$/;
    function contarTercera(v) {
        const w = v.match(/[a-z']+/g) || [];
        return w.filter((x, k) => DE_TERCERA[x] && x !== 'does' && k > 0 && !NO_SUJ.test(w[k - 1] === undefined ? '' : (/^(always|usually|often|sometimes|never|rarely|also|generally)$/.test(w[k - 1]) ? (w[k - 2] || 'to') : w[k - 1]))).length;
    }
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
        const ter = contarTercera(v);
        const neg = /\b(don't|doesn't|do not|does not) [a-z]+/.test(v) ? 1 : 0;
        const preg = /(^|[.!?]\s*)(?:(?:and|but|so|what|when|where|why|who|how|which)\b[^.!?]*? )?(do|does) [a-z]+[^.!?]*\?/.test(v) ? 1 : 0;
        const r = { oraciones: [frases.length, 6], tercera: [ter, 2], negativa: [neg, 1], pregunta: [preg, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    /* «Ana and she», «my brother and my sister»: sujeto plural, el verbo va sin -s */
    const compuesto = antes => /(?:^|[.!?,;:]\s*|\b(?:because|when|but|so|if|that|do|does|and) )(?:(?:my|the|our|his|her|your) [^\s.!?,;]+(?: [^\s.!?,;]+)?|[^\s.!?,;]+) (?:and|or) $/.test(antes);
    /* «Does she study…?», «I help my mother cook»: ahí el verbo sí va sin -s */
    const SIN_S_ANTES = /\b(?:does|doesn't|do|don't|did|didn't|can|can't|could|will|would|should|must|may|might|let|lets|make|makes|help|helps|see|sees|watch|with|to|for|of)\s$/;
    const singular = (x, v) => { const antes = v.slice(0, x.index); return !SIN_S_ANTES.test(antes) && !compuesto(antes); };
    /* «She helps you…», «with you…»: you no es el sujeto */
    const esObjeto = (x, v) => { const w = (v.slice(0, x.index).match(/([a-z']+) $/) || [])[1]; return x[1] === 'you' && !!w && (!!DE_TERCERA[w] || /^(gives?|sends?|tells?|shows?|with|for|to|of|help|like)$/.test(w)); };
    function errorTexto(v) {
        let m;
        if ((m = [...v.matchAll(new RegExp(`\\b(${SUJ3}) (don't|do not)\\b`, 'g'))].find(x => singular(x, v)))) return `Con ${m[1]} se usa doesn't: «${m[1]} doesn't…», no «${m[1]} ${m[2]}…».`;
        if ((m = v.match(/\b(i|you|we|they) (doesn't|does not)\b/))) return `Con ${m[1] === 'i' ? 'I' : m[1]} se usa don't: «${m[1] === 'i' ? 'I' : m[1]} don't…».`;
        if ((m = [...v.matchAll(/\b(doesn't|don't|does not|do not) ([a-z]+)\b/g)].find(x => DE_TERCERA[x[2]]))) return `Después de ${m[1]} el verbo va en forma base: «${m[1]} ${DE_TERCERA[m[2]]}», no «${m[1]} ${m[2]}».`;
        if ((m = [...v.matchAll(/\bdoes ((?:(?:my|your) )?[a-z]+) ([a-z]+)\b/g)].find(x => DE_TERCERA[x[2]]))) return `Con does el verbo va en forma base: «does ${m[1]} ${DE_TERCERA[m[2]]}…?», no «${m[2]}».`;
        if ((m = [...v.matchAll(new RegExp(`\\b(${SUJ3}) ${ADV}([a-z]+)\\b`, 'g'))].find(x => ES_BASE.test(x[2]) && singular(x, v)))) return `Con ${m[1]} el verbo lleva -s: «${m[1]} ${conj(m[2])}», no «${m[1]} ${m[2]}».`;
        if ((m = [...v.matchAll(new RegExp(`\\b(i|you|we|they) ${ADV}([a-z]+)\\b`, 'g'))].find(x => DE_TERCERA[x[2]] && !esObjeto(x, v)))) return `Con ${m[1] === 'i' ? 'I' : m[1]} el verbo va sin -s: «${m[1] === 'i' ? 'I' : m[1]} ${DE_TERCERA[m[2]]}», no «${m[2]}».`;
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar(porRenglones($('[data-rutina]').value));
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: la lectura de la estación espacial (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 6 oraciones', tercera: 'escribe 2 oraciones con he / she + verbo con -s (My friend Ana studies…)', negativa: 'agrega una negativa con don\'t o doesn\'t', pregunta: 'agrega una pregunta con Do o Does y signo ?' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'rutina', 40, boton);
        retro('m3', true, nueva ? '¡Rutina lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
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
        if (e.key === 'Enter' && e.target.matches('[data-bug]')) { e.preventDefault(); comprobarBugs($('[data-accion="bugs"]')); }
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
        { pregunta: 'Which sentence correctly uses the Simple Present in third person?', opciones: ['She studies every day.', 'She study every day.', 'She studying every day.', 'She studys every day.'], correcta: 0,
            bien: 'Correcto: study → studies.', mal: 'Con she, consonante + y cambia a -ies: studies.', objetivo: 'o1' },
        { pregunta: 'Complete: «He ___ to the gym every morning.» (go)', opciones: ['goes', 'go', 'going', 'gone'], correcta: 0,
            bien: 'Correcto: go → goes.', mal: 'Con he, go cambia a goes.', objetivo: 'o1' },
        { pregunta: 'Which sentence describes a fact?', opciones: ['The Earth goes around the Sun.', 'I study English every morning.', 'The class starts at 8:00 a.m.', 'She is coding right now.'], correcta: 0,
            bien: 'Correcto: es algo que siempre es verdad.', mal: 'Un hecho es algo que siempre es verdad.', objetivo: 'o1' },
        { pregunta: 'How is the -s pronounced in «watches»?', opciones: ['/ɪz/', '/s/', '/z/', 'It\'s silent'], correcta: 0,
            bien: 'Correcto: después de ch suma una sílaba.', mal: 'Después de s, sh, ch, x, z la -es suena /ɪz/.', objetivo: 'o1' },
        { pregunta: 'Which sentence uses the Simple Present correctly to describe a daily habit?', opciones: ['She codes every day.', 'She is coding right now.', 'She codes right now.', 'She is code every day.'], correcta: 0,
            bien: 'Correcto: hábito = Simple Present.', mal: 'Para hábitos: She codes every day.', objetivo: 'o1' },
        { pregunta: 'What is the correct negative form: «He ___ like coffee.»?', opciones: ['doesn\'t', 'don\'t', 'not', 'isn\'t'], correcta: 0,
            bien: 'Correcto: he + doesn\'t.', mal: 'Con he, she, it se usa doesn\'t.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.uso !== undefined) return verUso(b);
        if (b.dataset.usoQ !== undefined) return elegirUsoQ(b);
        if (b.dataset.reglaS !== undefined) return verReglaS(b);
        if (b.dataset.formaS !== undefined) return elegirFormaS(b);
        if (b.dataset.sonido !== undefined) return oirSonido(b);
        if (b.dataset.son !== undefined) return elegirSon(b);
        if (b.dataset.sujeto !== undefined || b.dataset.verboSp !== undefined || b.dataset.forma !== undefined) return tocarForma(b);
        if (b.dataset.cuidado !== undefined) return elegirCuidado(b);
        if (b.hasAttribute('data-camila')) return voz.hablar(CAMILA, b);
        if (b.dataset.camilaQ !== undefined) return responderCamila(b, 'c');
        if (b.dataset.habito !== undefined) return responderCamila(b, 'h');
        if (b.dataset.circ !== undefined) return elegirCirc(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { bugs: comprobarBugs, estacion: comprobarEstacion, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarUsos(); pintarOrtografia(); pintarSonidos(); pintarFormas(false); pintarCamila();
            pintarBugs(); pintarCirculo();
            const p1 = paso1Hecho() || !!estado.misiones.m3;
            pintarEstacion(p1);
            if (p1) retro('estacion', true, 'Paso 1 completo. Sigue con el paso 2: tu rutina diaria.');
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya usas el Simple Present para hablar de rutinas y hábitos.' }
        }
    });
})();
