/* =========================================================
   OVA Adverbs of Frequency · Familia Idiomas
   (Inglés I tecnólogo, unidad 2). Migrado del formato anterior: escala y
   posición de la guía, estaciones de exploración, actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-adverbs-of-frequency-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                           // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['escala', 'posicion', 'numerica', 'daniel', 'errores'],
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
        escala: { p: 'which adverb is closer to <b>0 %</b>?', ops: ['often', 'rarely', 'usually'], c: 1,
            bien: 'Correct! Rarely = 5 %: casi nunca.', mal: 'Mira la escala: ¿cuál de los tres tiene el porcentaje más bajo?' },
        posicion: { p: 'which sentence is correct?', ops: ['She always is late.', 'Always she is late.', 'She is always late.'], c: 2,
            bien: 'Correct! Con am / is / are, el adverbio va después: is always.', mal: 'Aquí el verbo es to be (is): ¿el adverbio va antes o después?' }
    };

    /* =====================================================
       3.1 LA ESCALA DE FRECUENCIA (figura 1 de la guía)
       ===================================================== */
    const ESCALA = [
        ['never', 0, 'I never skip my English class.'], ['rarely', 5, 'I rarely work late at night.'], ['seldom', 10, 'She seldom forgets her password.'],
        ['occasionally', 30, 'We occasionally study in the library.'], ['sometimes', 50, 'I sometimes code on weekends.'], ['often', 70, 'He often reviews his notes.'],
        ['generally', 80, 'They generally arrive on time.'], ['usually', 90, 'I usually check my email in the morning.'], ['always', 100, 'She always saves her work.']
    ];
    const escalaOida = new Set();
    function pintarEscala() {
        $('[data-escala]').innerHTML = ESCALA.map(([a, p], i) => `<button type="button" data-esc="${i}" style="--p:${Math.max(p, 3)}%"><span class="barra-p"><i></i></span><b>${p}%</b><em>${a}</em></button>`).join('');
    }
    function oirEscala(boton) {
        const i = +boton.dataset.esc, [a, p, o] = ESCALA[i];
        escalaOida.add(i); boton.classList.add('oido');
        $('[data-escala-oracion]').innerHTML = `<span>${o.replace(a, `<b class="marca">${a}</b>`)} <small>(${p}%)</small></span>`;
        animar($('[data-escala-oracion]'), { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
        voz.hablar(o, boton);
        if (escalaOida.size >= 7) abrirComprueba('escala');
    }

    /* =====================================================
       3.2 POSICIÓN DEL ADVERBIO (figura 2 de la guía)
       ===================================================== */
    const ADVS = ['always', 'usually', 'often', 'sometimes', 'rarely', 'never'];
    const SIN_NEGATIVA = /^(sometimes|rarely|never)$/; // no suenan naturales con don't / doesn't
    const TIPOS = [
        { n: 'Verbo principal', r: 'Sujeto + adverbio + verbo principal', p: a => [ ['I', ''], [a, 'aux'], ['code', 'verbo-base'], ['at night.', '']] },
        { n: 'Verbo to be', r: 'Sujeto + am / is / are + adverbio', p: a => [ ['She', ''], ['is', 'verbo-base'], [a, 'aux'], ['busy on Mondays.', '']] },
        { n: 'Pregunta', r: 'Do / Does + sujeto + adverbio + verbo?', p: a => [ ['Do', ''], ['you', ''], [a, 'aux'], ['study', 'verbo-base'], ['at night?', '']] },
        { n: 'Negativa', r: 'Sujeto + don\'t / doesn\'t + adverbio + verbo', p: a => [ ['He', ''], ['doesn\'t', ''], [SIN_NEGATIVA.test(a) ? 'usually' : a, 'aux'], ['work', 'verbo-base'], ['late.', '']] }
    ];
    const pos = { a: 0, t: 0, advs: new Set([0]), tipos: new Set([0]) };
    function pintarPosicion(animarlo) {
        $('[data-adv-chips]').innerHTML = ADVS.map((a, i) => `<button type="button" data-adv="${i}" aria-pressed="${i === pos.a}">${a}</button>`).join('');
        $('[data-tipo-or]').innerHTML = TIPOS.map((t, i) => `<button type="button" data-tipo-o="${i}" aria-pressed="${i === pos.t}">${t.n}</button>`).join('');
        const partes = TIPOS[pos.t].p(ADVS[pos.a]), texto = partes.map(([w]) => w).join(' ');
        $('[data-oracion-adv]').innerHTML = partes.map(([w, c]) => `<span class="palabra ${c}">${w}</span>`).join('') + `<button type="button" class="oir" data-oir="${texto.replace(/"/g, '&quot;')}" aria-label="Escuchar">${I('volume-2')}</button>`;
        $('[data-regla-adv]').textContent = TIPOS[pos.t].r + (pos.t === 3 && SIN_NEGATIVA.test(ADVS[pos.a]) ? ` (con don't / doesn't usa always, usually u often; ${ADVS[pos.a]} no)` : '');
        if (animarlo) animar($$('[data-oracion-adv] .aux'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function tocarPosicion(boton) {
        if (boton.dataset.adv !== undefined) { pos.a = +boton.dataset.adv; pos.advs.add(pos.a); }
        else { pos.t = +boton.dataset.tipoO; pos.tipos.add(pos.t); }
        pintarPosicion(true);
        voz.hablar(TIPOS[pos.t].p(ADVS[pos.a]).map(([w]) => w).join(' '), null);
        if (pos.tipos.size === TIPOS.length && pos.advs.size >= 3) abrirComprueba('posicion');
    }

    /* =====================================================
       3.3 HOW OFTEN + EXPRESIONES NUMÉRICAS (estaciones del OVA anterior)
       ===================================================== */
    const NUMERICAS = [
        ['once a week', 'I go to the gym once a week.'], ['twice a month', 'We have a team meeting twice a month.'],
        ['three times a year', 'I travel three times a year.'], ['every other day', 'I practice coding every other day.'],
        ['every day', 'I code every day.']
    ];
    const JUEGO_NUM = [ ['always', 'adverbio'], ['twice a week', 'numerica'], ['rarely', 'adverbio'], ['three times a month', 'numerica']];
    const numVistas = new Set();
    let howBien = false;
    function pintarNumericas() {
        $('[data-numericas]').innerHTML = NUMERICAS.map(([e], i) => `<button type="button" data-num="${i}"><b>${e}</b><span data-ej>Toca para ver un ejemplo</span></button>`).join('');
        $('[data-juego="numerica"]').innerHTML = JUEGO_NUM.map(([t], i) => `<div class="fila-ej" data-fila-num="${i}"><span>${t}</span><div><button type="button" data-cat="adverbio">Adverb</button><button type="button" data-cat="numerica">Numeric expression</button></div></div>`).join('');
    }
    function verNumerica(boton) {
        const i = +boton.dataset.num, [, ej] = NUMERICAS[i];
        $('[data-ej]', boton).textContent = ej; boton.classList.add('oido'); numVistas.add(i);
        voz.hablar(ej, boton);
        revisarNumerica(boton);
    }
    function elegirCat(boton) {
        const fila = boton.closest('[data-fila-num]'), ok = boton.dataset.cat === JUEGO_NUM[+fila.dataset.filaNum][1];
        if (!elegirFila(boton, fila, ok)) return;
        retro('numerica', ok, ok ? 'Correct!' : 'Once, twice, three times… son expresiones numéricas; always, rarely… son adverbios.');
        revisarNumerica(boton);
    }
    function elegirHow(boton) {
        const ok = boton.dataset.how === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-how]'), ok)) return;
        if (ok) { howBien = true; voz.hablar('How often do you study?', null); }
        retro('numerica', ok, ok ? 'Correct! How often + do / does + sujeto + verbo?' : 'Para preguntar por la frecuencia: How often do you…?');
        revisarNumerica(boton);
    }
    function revisarNumerica(boton) {
        const juego = $$('[data-fila-num].bien').length === JUEGO_NUM.length;
        if (juego && howBien && numVistas.size >= 4) { retro('numerica', true, '¡Excelente! Ya preguntas y respondes con precisión.'); descubrir('numerica', boton); }
        else if (juego && howBien) retro('numerica', true, `Correct! Abre ${4 - numVistas.size} tarjeta${4 - numVistas.size === 1 ? '' : 's'} más.`);
    }

    /* =====================================================
       3.4 A DEVELOPER'S WEEKLY ROUTINE + FREQUENCY VS TIME (OVA anterior)
       ===================================================== */
    const DANIEL = 'Daniel is a backend developer in Montería. He always checks his messages before starting work. He usually writes code in the morning and often reviews his teammates\' code in the afternoon. He sometimes attends meetings on Tuesdays. He rarely works late at night, and he never skips his daily stand-up meeting.';
    let danielBien = false, tiempoBien = false;
    function pintarDaniel() {
        $('[data-lectura]').innerHTML = DANIEL.replace(/\b(always|usually|often|sometimes|rarely|never)\b/g, '<b class="marca">$1</b>') + ` <span class="oir-mini">${I('volume-2')}</span>`;
    }
    function responderDaniel(boton, tipo) {
        const fila = boton.closest(tipo === 'd' ? '[data-fila-daniel]' : '[data-fila-tiempo]');
        const ok = tipo === 'd' ? boton.dataset.daniel === '1' : boton.dataset.tiempo === '2';
        if (!elegirFila(boton, fila, ok)) return;
        if (ok && tipo === 'd') danielBien = true;
        if (ok && tipo === 't') tiempoBien = true;
        retro('daniel', ok, ok ? (tipo === 'd' ? 'Correct! «He never skips his daily stand-up meeting».' : 'Correct! Today es un adverbio de tiempo: va al final.') : (tipo === 'd' ? 'Busca la oración con never.' : 'Always y usually casi siempre van en medio de la oración.'));
        if (danielBien && tiempoBien) { retro('daniel', true, '¡Muy bien! Entiendes la rutina de Daniel y la diferencia entre frecuencia y tiempo.'); descubrir('daniel', boton); }
    }

    /* =====================================================
       3.5 COMMON MISTAKES (OVA anterior)
       ===================================================== */
    const ERRORES = [
        ['I study always at night.', 'I always study at night.', 'El adverbio va antes del verbo principal.'],
        ['Always I am tired.', 'I am always tired.', 'Con to be, el adverbio va después del verbo.'],
        ['She is always late always.', 'She is always late.', 'No se repite el adverbio.'],
        ['Do often you study?', 'Do you often study?', 'En preguntas, va después del sujeto.']
    ];
    const errVistos = new Set();
    let errBien = false;
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map(([m], i) => `<button type="button" class="error-tarjeta" data-error="${i}"><span class="mal-txt">${I('ban')} ${m}</span><span class="bien-txt" data-bien></span><small data-es></small></button>`).join('');
    }
    function verError(boton) {
        const i = +boton.dataset.error, [, b, es] = ERRORES[i];
        $('[data-bien]', boton).innerHTML = `${I('check')} ${b}`; $('[data-es]', boton).textContent = es;
        boton.classList.add('oido'); errVistos.add(i);
        voz.hablar(b, null);
        revisarErrores(boton);
    }
    function elegirErr(boton) {
        const ok = boton.dataset.err === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-err]'), ok)) return;
        if (ok) errBien = true;
        retro('errores', ok, ok ? 'Correct! Does + sujeto + adverbio + verbo.' : 'En la pregunta: Does + she + rarely + arrive…?');
        revisarErrores(boton);
    }
    function revisarErrores(boton) {
        const faltan = ERRORES.length - errVistos.size;
        if (errBien && !faltan) { retro('errores', true, '¡Muy bien! Ya reconoces los errores más comunes.'); descubrir('errores', boton); }
        else if (errBien) retro('errores', true, `Correct! ${faltan === 1 ? 'Abre el error que falta.' : `Abre los ${faltan} errores que faltan.`}`);
    }

    /* =====================================================
       TABLAS Y HUECOS (actividades 1 y 3 del OVA anterior)
       ===================================================== */
    const ICONO_LIBRO = I('book-open'), CHECK = I('check');
    function tabla(dias, filas, marca) {
        return `<table><thead><tr><th></th>${dias.map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>${filas.map(([n, v]) => `<tr><th>${n}</th>${v.map(x => `<td>${x ? marca : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    const BIBLIO = [ ['Sue', [0, 0, 0, 0, 0]], ['Bob', [1, 1, 1, 1, 1]], ['Ella', [1, 0, 0, 0, 1]], ['Zoe', [0, 1, 1, 1, 0]]];
    const HUECOS_BIBLIO = [ ['Sue ___ goes to the library on weekdays.', 'never'], ['Bob ___ goes to the library on weekdays.', 'always'], ['Ella ___ goes to the library on weekdays.', 'sometimes'], ['Zoe ___ goes to the library on weekdays.', 'often']];
    const LECTURA = [ ['Newspaper · Amy', [0, 0, 0, 0, 0, 1, 1]], ['Newspaper · Ella', [1, 1, 1, 1, 1, 1, 1]], ['Magazines · Amy', [1, 0, 0, 0, 1, 1, 1]], ['Magazines · Ella', [0, 0, 0, 0, 0, 0, 0]],
        ['Comics · Amy', [0, 0, 0, 0, 0, 0, 0]], ['Comics · Ella', [0, 1, 1, 1, 1, 0, 0]], ['Storybooks · Amy', [1, 1, 1, 1, 1, 1, 1]], ['Storybooks · Ella', [0, 0, 0, 0, 0, 0, 0]],
        ['Poetry · Amy', [1, 1, 0, 0, 0, 0, 0]], ['Poetry · Ella', [0, 0, 0, 0, 0, 1, 1]]];
    const HUECOS_LECTURA = [ ['I ___ read the newspaper, but she ___ reads the newspaper.', 'sometimes', 'always'], ['I ___ read magazines, but she ___ reads magazines.', 'often', 'never'],
        ['I ___ read comics, but she ___ reads comics.', 'never', 'often'], ['I ___ read storybooks, but she ___ reads storybooks.', 'always', 'never'], ['We ___ read poetry.', 'sometimes']];
    const clavePaso1 = 'ova-adverbs-of-frequency-lectura';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarHuecos(tipo, lista, hecho) {
        $(`[data-huecos="${tipo}"]`).innerHTML = lista.map(([t, ...r], i) => {
            let k = 0;
            const html = t.split('___').map((s, j, arr) => j < arr.length - 1 ? `${s}<input type="text" data-hueco="${tipo}-${i}-${k}" autocomplete="off" spellcheck="false" aria-label="Adverbio"${hecho ? ` value="${r[k++]}" disabled` : (k++, '')}>` : s).join('');
            return `<label class="fila-ej${hecho ? ' bien' : ''}" data-fila-hueco="${tipo}-${i}"><span>${i + 1}. ${html}</span></label>`;
        }).join('');
    }
    function comprobarHuecos(tipo, lista) {
        let bien = 0, total = 0;
        lista.forEach(([, ...r], i) => r.forEach((resp, k) => {
            total++;
            const inp = $(`[data-hueco="${tipo}-${i}-${k}"]`), v = normalizar(inp.value).trim();
            const ok = v === resp;
            inp.classList.toggle('bien', ok); inp.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
        }));
        lista.forEach((_, i) => { const f = $(`[data-fila-hueco="${tipo}-${i}"]`); f.classList.toggle('bien', $$('input', f).every(x => x.classList.contains('bien'))); });
        return [bien, total];
    }
    function comprobarBiblio(boton) {
        if (estado.misiones.m1) return;
        const [bien, total] = comprobarHuecos('biblio', HUECOS_BIBLIO);
        if (bien === total) {
            $$('[data-hueco^="biblio"]').forEach(i => { i.disabled = true; });
            const nueva = completarMision('m1', 'biblioteca', 30, boton);
            retro('m1', true, nueva ? '¡Cuatro de cuatro! 5 días = always, 3 = often, 2 = sometimes, 0 = never.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `Tienes ${bien} de ${total}. Cuenta los días: 5 de 5 = always, 3 = often, 2 = sometimes, 0 = never.`);
    }
    function comprobarLectura() {
        if (paso1Hecho() || estado.misiones.m3) return;
        const [bien, total] = comprobarHuecos('lectura', HUECOS_LECTURA);
        if (bien === total) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            $$('[data-hueco^="lectura"]').forEach(i => { i.disabled = true; });
            retro('lectura', true, '¡Texto completo! Sigue con el paso 2: tu rutina de estudio.');
        } else retro('lectura', false, `Tienes ${bien} de ${total}. Cuenta los días de la semana: 7 = always, 4 = often, 2 = sometimes, 0 = never.`);
    }

    /* =====================================================
       MISIÓN 2: reescribir con el adverbio (actividad 2 del OVA anterior)
       ===================================================== */
    const REESCRIBIR = [
        ['They are late.', 'never', 'They are never late.'], ['Miss Chang goes dancing on holidays.', 'often', 'Miss Chang often goes dancing on holidays.'],
        ['Grandma is happy.', 'always', 'Grandma is always happy.'], ['Jack forgets to bring his homework.', 'sometimes', 'Jack sometimes forgets to bring his homework.'],
        ['I check my email after class.', 'usually', 'I usually check my email after class.'], ['The server is slow.', 'rarely', 'The server is rarely slow.']
    ];
    const limpiar = s => normalizar(s).replace(/,/g, '').replace(/[.!?]+$/, '').trim();
    /* Sometimes, often y usually también van al inicio o al final; They are = They're */
    const variantes = (o, a, r) => [r, r.replace(/^They are /, "They're ").replace(/ is /, "'s "),
        ...(/^(sometimes|often|usually)$/.test(a) ? [`${a} ${o}`, `${limpiar(o)} ${a}`] : [])].map(limpiar);
    function pintarReescribir() {
        const hecho = !!estado.misiones.m2;
        $('[data-reescribir]').innerHTML = REESCRIBIR.map(([o, a, r], i) => `<label class="fila-ej${hecho ? ' bien' : ''}" data-fila-re="${i}"><span>${i + 1}. ${o} <b class="marca">(${a})</b></span><input type="text" data-re="${i}" autocomplete="off" spellcheck="false" aria-label="Oración ${i + 1} reescrita"${hecho ? ` value="${r}" disabled` : ''}></label>`).join('');
        if (hecho) retro('m2', true, 'Misión completada: los seis adverbios están en su lugar.');
    }
    function comprobarReescribir(boton) {
        if (estado.misiones.m2) return;
        let bien = 0, pista = '';
        REESCRIBIR.forEach(([o, a, r], i) => {
            const inp = $(`[data-re="${i}"]`), v = limpiar(inp.value), ok = variantes(o, a, r).includes(v);
            const fila = inp.closest('[data-fila-re]');
            fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok && v !== '');
            if (ok) bien++;
            else if (!pista && v) pista = /\b(is|are|am)\b/.test(o) ? `Oración ${i + 1}: con to be, el adverbio va después de is / are.` : `Oración ${i + 1}: el adverbio va antes del verbo principal.`;
        });
        if (bien === REESCRIBIR.length) {
            $$('[data-re]').forEach(i => { i.disabled = true; });
            const nueva = completarMision('m2', 'posicion', 30, boton);
            retro('m2', true, nueva ? '¡Seis de seis! Cada adverbio está en su lugar.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de ${REESCRIBIR.length}. ${pista || 'Reescribe cada oración completa.'}`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: my study routine
       ===================================================== */
    const claveTexto = 'ova-adverbs-of-frequency-texto';
    const ADV_RE = 'always|usually|generally|often|frequently|sometimes|occasionally|seldom|rarely|hardly ever|never';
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
        const advs = new Set(v.match(new RegExp(`\\b(${ADV_RE})\\b`, 'g')) || []).size;
        const be = new RegExp(`\\b(am|is|are|i'm|you're|he's|she's|it's|we're|they're|isn't|aren't)( not| i| you| he| she| it| we| they| (?:my|the|your) \\w+)? (${ADV_RE})\\b`).test(v) ? 1 : 0;
        const num = /\b(once|twice|\w+ times) (a|per|each|every) (day|week|weekend|month|semester|year)\b|\bevery (other |single |\w+ )?(days?|weeks?|months?|semester|year|morning|afternoon|evening|night|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)\b/.test(v) ? 1 : 0;
        const r = { oraciones: [frases.length, 5], adverbios: [advs, 4], be: [be, 1], numerica: [num, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    const may = w => w === 'i' ? 'I' : w;
    const conS = w => w === 'have' ? 'has' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|sh|ch|x|o)$/.test(w) ? w + 'es' : w + 's';
    const NO_VERBO = /^(am|is|are|was|were|do|does|did|don't|doesn't|can|can't|will|won't|would|could|should|must|may|might|not|very|so|also|still|almost|nearly|really|just|both|all|only|probably|normally|who|that|now|and|or)$/;
    const ES_BASE = /^(study|work|go|have|do|watch|play|code|practice|read|write|like|live|eat|get|take|start|finish|use|check|review|test|fix|help|need|want|wake|sleep|exercise|attend|learn|teach|walk|drive|call|talk|listen|meet|love|open|make|cook|clean|run|begin|end|leave|arrive|speak|drink|send|build|design|prefer|visit|wash|travel|come|spend|save|forget|skip|ask|answer|organize|plan|prepare|rest|relax|chat|share|solve|submit|upload|download|complete|bring|stay|try|feel|think|know|look|see|give|buy)$/;
    /* «Ana and she», «my brother and my sister»: sujeto plural, el verbo va sin -s */
    const compuesto = antes => /(?:^|[.!?,;:]\s*|\b(?:because|when|but|so|if|that|do|does|and) )(?:(?:my|the|our|his|her|your) [^\s.!?,;]+(?: [^\s.!?,;]+)?|[^\s.!?,;]+) (?:and|or) $/.test(antes);
    /* Antes de «she never arrive» puede ir does, can, help…: ahí el verbo sí va sin -s */
    const AUX_ANTES = /\b(?:does|doesn't|do|don't|did|didn't|can|can't|could|will|would|should|must|may|might|let|lets|make|makes|help|helps|see|sees)\s$/;
    /* «I study often at night», «I exercise sometimes»: posiciones que también son correctas */
    const SIGUE_BIEN = /^(?:[.!?,;]|$|(?:at|in|on|with|by|after|before|during|for|from|to|when|while|because|and|but|or|so|if|too|i|you|he|she|it|we|they)\b)/;
    const PARTICIPIO = /^(?:\w+ed|been|had|done|gone|made|seen|written|read|taken|studied|wanted|known|come|eaten|slept|forgotten)\b/;
    function malColocado(x, v) {
        const [todo, , verbo, adv] = x, sigue = v.slice(x.index + todo.length).trim();
        if (NO_VERBO.test(verbo) || new RegExp(`^(${ADV_RE})$`).test(verbo) || /^to\b/.test(sigue)) return false;
        if (/^(have|has|had)$/.test(verbo) && PARTICIPIO.test(sigue)) return false;
        if (/^(often|sometimes|occasionally|frequently)$/.test(adv)) return !SIGUE_BIEN.test(sigue);
        return /^(always|never|hardly ever)$/.test(adv) || !/^(?:[.!?,;]|$)/.test(sigue);
    }
    function errorTexto(v) {
        let m;
        if ((m = v.match(new RegExp(`\\b(${ADV_RE}) (am|is|are)\\b`))) && !/^(sometimes|usually|often|generally|frequently|occasionally)$/.test(m[1])) return `Con to be, el adverbio va después: «${m[2]} ${m[1]}», no «${m[1]} ${m[2]}».`;
        if ((m = v.match(new RegExp(`(^|[.!?]\\s*)(always|never|rarely|seldom) (i|you|he|she|we|they)\\b`)))) return `«${m[2]}» no va al inicio: ponlo antes del verbo principal (I ${m[2]} study…).`;
        if ((m = [...v.matchAll(new RegExp(`\\b(i|you|we|they|he|she) (\\w+) (${ADV_RE})\\b`, 'g'))].find(x => malColocado(x, v)))) return `El adverbio va antes del verbo principal: «${may(m[1])} ${m[3]} ${m[2]}», no «${may(m[1])} ${m[2]} ${m[3]}».`;
        if ((m = [...v.matchAll(new RegExp(`\\b(he|she|it) (${ADV_RE}) (\\w+)\\b`, 'g'))].find(x => { const antes = v.slice(0, x.index); return ES_BASE.test(x[3]) && !AUX_ANTES.test(antes) && !compuesto(antes); }))) return `Con ${m[1]}, el verbo lleva -s: «${m[1]} ${m[2]} ${conS(m[3])}».`;
        if ((m = [...v.matchAll(new RegExp(`\\b(${ADV_RE})\\b((?: [a-z']+){0,4}) \\1\\b`, 'g'))].find(x => !/\b(i|you|he|she|it|we|they|and|but|or|when|because|so|if|that|who|what)\b/.test(x[2])))) return `No repitas «${m[1]}» en la misma oración.`;
        if (/\bdon't never\b|\bdoesn't never\b/.test(v)) return 'Never ya es negativo: I never…, no I don\'t never…';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar(porRenglones($('[data-rutina]').value));
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: el texto de Amy (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', adverbios: 'usa 4 adverbios distintos', be: 'escribe una oración con am / is / are + adverbio (I am always…)', numerica: 'agrega una expresión como once a week o every day' };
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
        if (e.key !== 'Enter') return;
        if (e.target.matches('[data-re]')) { e.preventDefault(); comprobarReescribir($('[data-accion="reescribir"]')); }
        else if (e.target.matches('[data-hueco^="biblio"]')) { e.preventDefault(); comprobarBiblio($('[data-accion="biblio"]')); }
        else if (e.target.matches('[data-hueco^="lectura"]')) { e.preventDefault(); comprobarLectura(); }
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
        { pregunta: 'Which sentence has the adverb in the correct position?', opciones: ['I always study English.', 'I study always English.', 'Always I study English.', 'I study English always.'], correcta: 0,
            bien: 'Correcto: antes del verbo principal.', mal: 'El adverbio va antes del verbo principal: I always study.', objetivo: 'o1' },
        { pregunta: 'Complete: «She ___ busy on Mondays.» (always, with the verb to be)', opciones: ['is always', 'always is', 'is busy always', 'always be'], correcta: 0,
            bien: 'Correcto: después de to be.', mal: 'Con to be, el adverbio va después: She is always busy.', objetivo: 'o1' },
        { pregunta: 'Which question correctly asks about frequency?', opciones: ['How often do you study English?', 'What do you study?', 'Where do you study?', 'When do you study?'], correcta: 0,
            bien: 'Correcto: How often…?', mal: 'Para preguntar por la frecuencia: How often…?', objetivo: 'o1' },
        { pregunta: 'Which of these means the same as «twice a week»?', opciones: ['Two times per week', 'One time per week', 'Every day', 'Never'], correcta: 0,
            bien: 'Correcto: twice = two times.', mal: 'Twice significa dos veces.', objetivo: 'o1' },
        { pregunta: 'Which word usually goes at the END of a sentence, not in the middle like adverbs of frequency?', opciones: ['Today', 'Always', 'Usually', 'Often'], correcta: 0,
            bien: 'Correcto: today es un adverbio de tiempo.', mal: 'Los adverbios de tiempo como today van al final.', objetivo: 'o1' },
        { pregunta: 'Which sentence is correctly formed?', opciones: ['Does she rarely arrive late?', 'Does rarely she arrive late?', 'She does rarely arrive late?', 'Rarely she does arrive late?'], correcta: 0,
            bien: 'Correcto: Does + sujeto + adverbio + verbo.', mal: 'En la pregunta el adverbio va después del sujeto: Does she rarely…?', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.compOp !== undefined) return responderComprueba(b);
        if (b.dataset.esc !== undefined) return oirEscala(b);
        if (b.dataset.adv !== undefined || b.dataset.tipoO !== undefined) return tocarPosicion(b);
        if (b.dataset.num !== undefined) return verNumerica(b);
        if (b.dataset.cat !== undefined) return elegirCat(b);
        if (b.dataset.how !== undefined) return elegirHow(b);
        if (b.hasAttribute('data-lectura')) return voz.hablar(DANIEL, b);
        if (b.dataset.daniel !== undefined) return responderDaniel(b, 'd');
        if (b.dataset.tiempo !== undefined) return responderDaniel(b, 't');
        if (b.dataset.error !== undefined) return verError(b);
        if (b.dataset.err !== undefined) return elegirErr(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { biblio: comprobarBiblio, reescribir: comprobarReescribir, lectura: comprobarLectura, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprueba(); pintarEscala(); pintarPosicion(false); pintarNumericas(); pintarDaniel(); pintarErrores();
            $('[data-tabla-biblio]').innerHTML = tabla(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], BIBLIO, ICONO_LIBRO);
            $('[data-tabla-lectura]').innerHTML = tabla(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LECTURA, CHECK);
            pintarHuecos('biblio', HUECOS_BIBLIO, !!estado.misiones.m1);
            if (estado.misiones.m1) retro('m1', true, 'Misión completada: la tabla está bien leída.');
            pintarReescribir();
            const p1 = paso1Hecho() || !!estado.misiones.m3;
            pintarHuecos('lectura', HUECOS_LECTURA, p1);
            if (p1) retro('lectura', true, 'Paso 1 completo. Sigue con el paso 2: tu rutina de estudio.');
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya describes con qué frecuencia haces las cosas en inglés.' }
        }
    });
})();
