/* =========================================================
   OVA Reading Simple Technical Instructions · Familia Idiomas
   (Inglés I tecnólogo, unidad 2). Migrado del formato anterior: verbos,
   secuencia y pantalla de reunión de la guía, estaciones de exploración,
   actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-reading-simple-technical-instructions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                            // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['verbos', 'imperativo', 'secuencia', 'reunion', 'mensajes'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
        verbos: { p: 'you finished your document and you don\'t want to lose it. What do you do?', ops: ['Delete it', 'Exit the program', 'Save it'], c: 2,
            bien: 'Correct! Save = guardar: así no pierdes tu trabajo.', mal: 'Busca el verbo que significa «guardar».' },
        reunion: { p: 'there is a lot of noise in your house. What do you click?', ops: ['Camera', 'Microphone', 'Cancel'], c: 1,
            bien: 'Correct! Mute your microphone: así nadie oye el ruido.', mal: 'El ruido se oye: ¿qué parte controla tu audio?' }
    };

    /* =====================================================
       3.1 COMMON ACTION VERBS (figura 2 de la guía)
       ===================================================== */
    const VERBOS = [
        ['open', 'folder', 'Open the website of the University of Córdoba.', 'abrir'], ['click', 'mouse-pointer-click', 'Click the button.', 'hacer clic'],
        ['select', 'mouse-pointer-2', 'Select your language.', 'seleccionar, elegir'], ['type', 'keyboard', 'Type your password.', 'escribir con el teclado'],
        ['enter', 'pen-line', 'Enter your username.', 'ingresar un dato'], ['save', 'hard-drive', 'Save your work.', 'guardar'],
        ['download', 'cloud', 'Download the file.', 'descargar'], ['upload', 'arrow-up', 'Upload your homework.', 'subir un archivo'],
        ['install', 'package', 'Install the app.', 'instalar'], ['connect', 'plug-zap', 'Connect the charger.', 'conectar'],
        ['check', 'list-checks', 'Check your answers.', 'revisar, verificar'], ['search', 'search', 'Search for the file.', 'buscar'],
        ['set', 'sliders-horizontal', 'Set the volume.', 'configurar, ajustar'], ['delete', 'ban', 'Delete the old files.', 'borrar'],
        ['update', 'refresh-cw', 'Update the software.', 'actualizar'], ['protect', 'shield-check', 'Protect your password.', 'proteger'],
        ['notify', 'megaphone', 'Notify your teacher.', 'avisar, notificar'], ['print', 'printer', 'Print the document.', 'imprimir'],
        ['exit', 'arrow-right', 'Exit the program.', 'salir'], ['restart', 'rotate-ccw', 'Restart your computer.', 'reiniciar']
    ];
    const verbosOidos = new Set();
    function pintarVerbos() {
        $('[data-verbos]').innerHTML = VERBOS.map(([v, ico], i) => `<button type="button" data-verbo="${i}">${I(ico)}<b>${v}</b></button>`).join('');
    }
    function oirVerbo(boton) {
        const i = +boton.dataset.verbo, [v, , o, es] = VERBOS[i];
        verbosOidos.add(i); boton.classList.add('oido');
        $('[data-verbo-oracion]').innerHTML = `<span>${o.replace(new RegExp(v, 'i'), m => `<b class="marca">${m}</b>`)} <small>(${v} = ${es})</small></span>`;
        animar($('[data-verbo-oracion]'), { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
        voz.hablar(o, boton);
        if (verbosOidos.size >= 12) abrirComprueba('verbos');
    }

    /* =====================================================
       3.2 THE IMPERATIVE (estación del OVA anterior)
       ===================================================== */
    const REGLAS_IMP = [
        ['user', 'No subject', 'Sin sujeto: «Open the file», no «You open the file».'],
        ['play', 'Base verb', 'El verbo en forma base: «Click», no «Clicks» ni «Clicked».'],
        ['hand', 'With please', 'Más amable con please: «Please enter your password».'],
        ['ban', 'Don\'t + verb', 'Para prohibir: «Don\'t close this window».']
    ];
    const JUEGO_IMP = [ ['Click Save.', 'afirmativa'], ['Don\'t close this window.', 'negativa'], ['Enter your username.', 'afirmativa'],
        ['Do not share your password.', 'negativa'], ['Please type your name.', 'afirmativa'], ['Don\'t refresh the page.', 'negativa']];
    const reglasVistas = new Set();
    let impBien = false;
    function pintarImperativo() {
        $('[data-reglas-imp]').innerHTML = REGLAS_IMP.map(([ico, t], i) => `<button type="button" class="regla-tarjeta" data-regla="${i}">${I(ico)}<b>${t}</b><small data-txt>Toca para ver</small></button>`).join('');
        $('[data-juego="imperativo"]').innerHTML = JUEGO_IMP.map(([t], i) => `<div class="fila-ej" data-fila-imp-j="${i}"><span>${t}</span><div><button type="button" data-tipo-imp="afirmativa">Affirmative</button><button type="button" data-tipo-imp="negativa">Negative</button></div></div>`).join('');
    }
    function verRegla(boton) {
        const i = +boton.dataset.regla;
        $('[data-txt]', boton).textContent = REGLAS_IMP[i][2]; boton.classList.add('oido'); reglasVistas.add(i);
        revisarImperativo(boton);
    }
    function elegirTipoImp(boton) {
        const fila = boton.closest('[data-fila-imp-j]'), [t, tipo] = JUEGO_IMP[+fila.dataset.filaImpJ], ok = boton.dataset.tipoImp === tipo;
        if (!elegirFila(boton, fila, ok)) return;
        if (ok) voz.hablar(t, null);
        retro('imperativo', ok, ok ? 'Correct!' : 'Las negativas empiezan con Don\'t o Do not.');
        revisarImperativo(boton);
    }
    function elegirImp(boton) {
        const ok = boton.dataset.imp === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-imp]'), ok)) return;
        if (ok) impBien = true;
        retro('imperativo', ok, ok ? 'Correct! El imperativo no lleva sujeto.' : 'Recuerda: sin sujeto y con el verbo en forma base.');
        revisarImperativo(boton);
    }
    function revisarImperativo(boton) {
        const juego = $$('[data-fila-imp-j].bien').length === JUEGO_IMP.length;
        if (juego && impBien && reglasVistas.size === REGLAS_IMP.length) { retro('imperativo', true, '¡Muy bien! Ya reconoces instrucciones afirmativas y negativas.'); descubrir('imperativo', boton); }
        else if (juego && impBien) retro('imperativo', true, `Correct! ${REGLAS_IMP.length - reglasVistas.size === 1 ? 'Abre la tarjeta que falta.' : `Abre las ${REGLAS_IMP.length - reglasVistas.size} tarjetas que faltan.`}`);
    }

    /* =====================================================
       3.3 FOLLOWING STEPS IN ORDER (figura 3 + ordinales del OVA anterior)
       ===================================================== */
    const PASOS = ['First, download the app.', 'Next, open the installation file.', 'Then, click Install.', 'After that, wait a few minutes.', 'Finally, restart your computer.'];
    const ORDINALES = [ ['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth'], ['5th', 'fifth']];
    let pasosHechos = 0, ordBien = false;
    function pintarSecuencia() {
        let orden = mezclar(PASOS.map((_, i) => i));
        if (orden.every((x, i) => x === i)) orden = orden.reverse();
        $('[data-pasos-banco]').innerHTML = orden.map(i => `<button type="button" data-paso="${i}">${PASOS[i].replace(/^([^,]+),/, '<b class="marca">$1</b>,')}</button>`).join('');
        $('[data-pasos-linea]').innerHTML = '';
        $('[data-ordinales]').innerHTML = ORDINALES.map(([n, w]) => `<button type="button" data-oir="${w}"><b>${n}</b> ${w}</button>`).join('');
    }
    function tocarPaso(boton) {
        const i = +boton.dataset.paso;
        if (i !== pasosHechos) {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 600);
            retro('secuencia', false, `Ese no es el paso ${pasosHechos + 1}. Busca la palabra «${PASOS[pasosHechos].split(',')[0]}».`);
            return;
        }
        pasosHechos++;
        boton.remove();
        $('[data-pasos-linea]').insertAdjacentHTML('beforeend', `<li>${PASOS[i].replace(/^([^,]+),/, '<b class="marca">$1</b>,')}</li>`);
        animar($('[data-pasos-linea] li:last-child'), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
        voz.hablar(PASOS[i], null);
        retro('secuencia', true, pasosHechos === PASOS.length ? '¡La app está instalada! First → next → then → after that → finally.' : 'Correct!');
        revisarSecuencia(boton);
    }
    function elegirOrd(boton) {
        const ok = boton.dataset.ord === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-ord]'), ok)) return;
        if (ok) { ordBien = true; voz.hablar('fifth', null); }
        retro('secuencia', ok, ok ? 'Correct! 5th = fifth.' : 'Busca la forma escrita: first, second, third, fourth, fifth.');
        revisarSecuencia(boton);
    }
    function revisarSecuencia(boton) {
        if (pasosHechos === PASOS.length && ordBien) { retro('secuencia', true, '¡Excelente! Sigues los pasos en orden.'); descubrir('secuencia', boton); }
    }

    /* =====================================================
       3.4 JOINING AN ONLINE CLASS (figuras 4 y 5 de la guía)
       ===================================================== */
    const PARTES = [
        ['Camera', 'Turn your camera on or off. Turn it on if your teacher allows it.'],
        ['Microphone', 'Mute or unmute your microphone. Keep it muted when you enter.'],
        ['Settings', 'Adjust your camera, audio and other preferences. Check them before joining.'],
        ['Meeting ID or link', 'Enter the code or link provided by your teacher. It is necessary to enter the class.'],
        ['Your name', 'Write your real name so your teacher can identify you.'],
        ['Turn off my video', 'Join without video if your connection is slow or your teacher asks for it.'],
        ['Mute my microphone', 'Your microphone will be off when you join.'],
        ['Remember my name', 'The app will save your name for next time.'],
        ['Join', 'Click to enter the class.'],
        ['Cancel', 'Go back without joining.']
    ];
    const partesVistas = new Set();
    function pintarReunion() {
        const p = i => `data-parte="${i}" aria-label="${PARTES[i][0]}"`;
        $('[data-ventana-reunion]').innerHTML = `
            <div class="barra-ventana"><i></i><i></i><i></i><span>Join Meeting</span></div>
            <div class="video-prev">${I('user-round')}
                <div class="controles"><button type="button" ${p(0)}>${I('video')}</button><button type="button" ${p(1)}>${I('headphones')}</button><button type="button" ${p(2)}>${I('cog')} Settings</button></div>
            </div>
            <button type="button" class="campo-r" ${p(3)}><small>Enter meeting ID or link</small>123 456 7890</button>
            <button type="button" class="campo-r" ${p(4)}><small>Your name</small>Maria</button>
            <button type="button" class="check-r" ${p(5)}><span class="caja si"></span>Turn off my video</button>
            <button type="button" class="check-r" ${p(6)}><span class="caja si"></span>Mute my microphone</button>
            <button type="button" class="check-r" ${p(7)}><span class="caja"></span>Remember my name for future meetings</button>
            <div class="botones-ventana"><button type="button" class="primario" ${p(8)}>Join</button><button type="button" ${p(9)}>Cancel</button></div>`;
    }
    function verParte(boton) {
        const i = +boton.dataset.parte, [n, t] = PARTES[i];
        partesVistas.add(i); boton.classList.add('vista');
        $('[data-info-reunion]').innerHTML = `<span><b class="marca">${n}</b><br>${t}</span>`;
        animar($('[data-info-reunion]'), { scale: .94 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
        voz.hablar(`${n}. ${t}`, null);
        $('[data-reunion-cuenta]').textContent = `${partesVistas.size} de ${PARTES.length} partes`;
        if (partesVistas.size === PARTES.length) abrirComprueba('reunion');
    }

    /* =====================================================
       3.5 MESSAGES AND PROMPTS (estación del OVA anterior)
       ===================================================== */
    const MENSAJES = [
        ['triangle-alert', 'Invalid password', 'La contraseña no es correcta: escríbela de nuevo.'],
        ['circle-check', 'Changes saved', 'Tu trabajo se guardó correctamente.'],
        ['circle-help', 'Are you sure?', 'El sistema pide que confirmes antes de hacer algo, como borrar un archivo.'],
        ['router', 'Connection lost', 'Se perdió la conexión: espera o inténtalo de nuevo.']
    ];
    const msgVistos = new Set();
    let msgBien = false;
    function pintarMensajes() {
        $('[data-mensajes]').innerHTML = MENSAJES.map(([ico, m], i) => `<button type="button" class="msg-tarjeta" data-mensaje="${i}">${I(ico)}<b>${m}</b><small data-txt>Toca para ver qué significa</small></button>`).join('');
    }
    function verMensaje(boton) {
        const i = +boton.dataset.mensaje;
        $('[data-txt]', boton).textContent = MENSAJES[i][2]; boton.classList.add('oido'); msgVistos.add(i);
        voz.hablar(MENSAJES[i][1], null);
        revisarMensajes(boton);
    }
    function elegirMsg(boton) {
        const ok = boton.dataset.msg === '1';
        if (!elegirFila(boton, boton.closest('[data-fila-msg]'), ok)) return;
        if (ok) msgBien = true;
        retro('mensajes', ok, ok ? 'Correct! Invalid = no válido: inténtalo de nuevo.' : 'Piensa en lo que significa invalid.');
        revisarMensajes(boton);
    }
    function revisarMensajes(boton) {
        const faltan = MENSAJES.length - msgVistos.size;
        if (msgBien && !faltan) { retro('mensajes', true, '¡Muy bien! Ya entiendes lo que te responde el software.'); descubrir('mensajes', boton); }
        else if (msgBien) retro('mensajes', true, `Correct! ${faltan === 1 ? 'Abre el mensaje que falta.' : `Abre los ${faltan} mensajes que faltan.`}`);
    }

    /* =====================================================
       MISIÓN 1: put the steps in order (actividad 1 de la guía)
       ===================================================== */
    const ORDEN = [
        ['{Finally}, open the downloaded file.', 5], ['Click the {Download} button.', 3], ['{First}, open the website.', 1],
        ['{Then}, choose the folder for your file.', 4], ['{Next}, find the file you need.', 2]
    ];
    const SECUENCIA = ['finally', 'first', 'then', 'next'];
    function pintarOrden() {
        const hecho = !!estado.misiones.m1;
        $('[data-orden-pasos]').innerHTML = ORDEN.map(([t, n], i) => {
            const texto = t.replace(/\{(\w+)\}/, (_, w) => `<button type="button" class="palabra-marca${hecho && SECUENCIA.includes(w.toLowerCase()) ? ' marcada' : ''}" data-marca="${w.toLowerCase()}" aria-pressed="${hecho && SECUENCIA.includes(w.toLowerCase())}"${hecho ? ' disabled' : ''}>${w}</button>`);
            return `<div class="fila-orden${hecho ? ' bien' : ''}" data-fila-orden="${i}"><select data-num-paso="${i}" aria-label="Número del paso"${hecho ? ' disabled' : ''}><option value="">–</option>${[1, 2, 3, 4, 5].map(k => `<option${hecho && k === n ? ' selected' : ''}>${k}</option>`).join('')}</select><span>${texto}</span></div>`;
        }).join('');
        if (hecho) retro('m1', true, 'Misión completada: los pasos están en orden.');
    }
    function marcarPalabra(boton) {
        const on = !boton.classList.contains('marcada');
        boton.classList.toggle('marcada', on); boton.setAttribute('aria-pressed', on);
    }
    function comprobarOrden(boton) {
        if (estado.misiones.m1) return;
        let bien = 0;
        ORDEN.forEach(([, n], i) => {
            const sel = $(`[data-num-paso="${i}"]`), ok = +sel.value === n;
            const fila = sel.closest('[data-fila-orden]');
            fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok && sel.value !== '');
            if (ok) bien++;
        });
        const marcadas = $$('[data-marca].marcada').map(b => b.dataset.marca);
        if (bien < ORDEN.length) { retro('m1', false, `Tienes ${bien} de ${ORDEN.length} pasos en orden. Pista: primero abres la página, luego buscas el archivo y después lo descargas.`); return; }
        if (marcadas.includes('download')) { retro('m1', false, 'El orden está bien. Pero «Download» no es una palabra de secuencia: es el nombre del botón.'); return; }
        if (marcadas.length < SECUENCIA.length) { retro('m1', false, `El orden está bien. Ahora marca las ${SECUENCIA.length} palabras de secuencia (te faltan ${SECUENCIA.length - marcadas.length}).`); return; }
        $$('[data-num-paso], [data-marca]').forEach(x => { x.disabled = true; });
        const nueva = completarMision('m1', 'orden', 30, boton);
        retro('m1', true, nueva ? '¡Perfecto! First → Next → (Click Download) → Then → Finally.' : '¡Correcto! Ya habías completado esta misión.');
    }

    /* =====================================================
       MISIÓN 2: el motor resuelve los casos; aquí se suma la
       explicación de cada respuesta (data-porque)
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
       MISIÓN 3 · PASO 1: complete the technical task (actividad 3)
       ===================================================== */
    const BANCO = ['open', 'first', 'type', 'then', 'save', 'finally'];
    const TAREA = [ ['___, ___ the application.', 'first', 'open'], ['Next, create a new document.'], ['___ your name at the top of the page.', 'type'],
        ['___, write a short sentence.', 'then'], ['Click ___.', 'save'], ['___, close the application.', 'finally']];
    const clavePaso1 = 'ova-reading-simple-technical-instructions-tarea';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarTarea(hecho) {
        $('[data-tarea-doc]').innerHTML = TAREA.map(([t, ...r], i) => {
            let k = 0;
            const html = t.split('___').map((s, j, arr) => {
                if (j === arr.length - 1) return s;
                const resp = r[k];
                const sel = `<select data-tarea="${i}-${k}" aria-label="Palabra del banco"${hecho ? ' disabled' : ''}><option value="">— elige —</option>${BANCO.map(w => `<option${hecho && w === resp ? ' selected' : ''}>${w}</option>`).join('')}</select>`;
                k++;
                return s + sel;
            }).join('');
            return `<div class="fila-ej${hecho || !r.length ? ' bien' : ''}" data-fila-tarea="${i}"><span><b>${i + 1}.</b> ${html}</span></div>`;
        }).join('');
        if (hecho) $('[data-fila-final] [data-final="0"]').classList.add('ok'), $('[data-fila-final]').classList.add('bien');
    }
    function elegirFinal(boton) {
        if (paso1Hecho()) return;
        const fila = $('[data-fila-final]'), ok = boton.dataset.final === '0';
        $$('button', fila).forEach(b => b.classList.remove('ok', 'mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
    }
    function comprobarTarea() {
        if (paso1Hecho() || estado.misiones.m3) return;
        let bien = 0, total = 0;
        TAREA.forEach(([, ...r], i) => {
            r.forEach((resp, k) => {
                total++;
                const sel = $(`[data-tarea="${i}-${k}"]`), ok = sel.value === resp;
                sel.classList.toggle('bien', ok); sel.classList.toggle('mal', !ok && sel.value !== '');
                if (ok) bien++;
            });
            if (r.length) $(`[data-fila-tarea="${i}"]`).classList.toggle('bien', $$('select', $(`[data-fila-tarea="${i}"]`)).every(s => s.classList.contains('bien')));
        });
        const finalOk = $('[data-fila-final]').classList.contains('bien');
        if (bien < total) { retro('tarea', false, `Tienes ${bien} de ${total} palabras. Pista: los pasos que terminan en coma empiezan con una palabra de secuencia.`); return; }
        if (!finalOk) { retro('tarea', false, 'Las instrucciones están completas. Ahora elige el resultado final.'); return; }
        try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
        $$('[data-tarea]').forEach(s => { s.disabled = true; });
        retro('tarea', true, '¡Documento guardado! Sigue con el paso 2: escribe tus propias instrucciones.');
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: write your own instructions
       ===================================================== */
    const claveTexto = 'ova-reading-simple-technical-instructions-texto';
    const SEC_RE = /\b(first|second|third|next|then|after that|finally|last)\b/g;
    const VERBOS_ACC = ['open', 'click', 'select', 'type', 'enter', 'save', 'download', 'upload', 'install', 'connect', 'check', 'search', 'set', 'delete', 'update', 'protect', 'notify', 'print', 'exit', 'restart',
        'close', 'choose', 'write', 'find', 'go', 'press', 'turn', 'join', 'mute', 'unmute', 'use', 'wait', 'create', 'log', 'sign', 'copy', 'paste', 'drag', 'scroll', 'read', 'follow', 'add', 'tap', 'share', 'send', 'refresh', 'remember', 'look', 'put', 'start', 'run', 'login', 'accept', 'allow', 'keep', 'listen', 'speak', 'ask', 'answer', 'raise', 'leave'];
    const ES_VERBO = new RegExp(`^(${VERBOS_ACC.join('|')})$`);
    const oraciones = v => v.split(/[.!?\n]+/).map(s => s.trim()).filter(s => s.split(/\s+/).length >= 2);
    const sinInicio = s => s.replace(/^(?:(?:and|but|so|also|now|first of all|first|second|third|next|then|after that|finally|lastly|last|please)(?:\s*,\s*|\s+))+/, '');
    /* ¿Hay otro verbo de acción más adelante? («To open the app click the icon») */
    const otroVerbo = s => s.split(/[\s,]+/).slice(2).some(w => ES_VERBO.test(w));
    /* «Updates are…», «The Downloads folder…»: ahí la palabra es un sustantivo */
    const ES_NOMBRE = /^(is|are|was|were|will|can|may|must|need|take|have|folder|menu|button|page)$/;
    /* Cada renglón cuenta como una oración aunque no termine en punto; se quitan
       la numeración («1)», «-») y los puntos de a.m. / p.m. */
    const porRenglones = t => t.split(/\n+/)
        .map(s => s.replace(/^\s*(?:step\s+\d+\s*[.):-]*|\d+\s*[.):-]+(?!\d)|[-*•])\s*/i, '').trim()).filter(Boolean)
        .map(s => /[.!?:;,]$/.test(s) ? s : s + '.').join(' ')
        .replace(/\b([ap])\.\s?m\.(?=\s+[A-Z]|\s*$)/gi, (m, l, i, todo) => /^\s+[a-z]/.test(todo.slice(i + m.length)) ? l + 'm' : l + 'm.')
        .replace(/\b([ap])\.\s?m\./gi, '$1m');
    function medirTexto() {
        const v = normalizar(porRenglones($('[data-rutina]').value));
        const sec = new Set(v.match(SEC_RE) || []).size;
        const verbos = new Set((v.match(/[a-z']+/g) || []).filter(w => ES_VERBO.test(w))).size;
        const neg = /\b(don't|do not|dont) [a-z]+/.test(v) ? 1 : 0;
        const r = { pasos: [oraciones(v).length, 5], secuencia: [sec, 4], verbos: [verbos, 5], negativa: [neg, 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        for (const o of oraciones(v)) {
            const s = sinInicio(o), [w1, w2] = s.split(/[\s,]+/);
            if (/^you$/.test(w1) && w2 && ES_VERBO.test(w2.replace(/s$/, ''))) return `Las instrucciones no llevan sujeto: «${w2.replace(/s$/, '')}…», no «you ${w2}…».`;
            if (w1 === 'to' && w2 && ES_VERBO.test(w2) && !s.includes(',') && !otroVerbo(s)) return `Empieza con el verbo, sin «to»: «${w2}…», no «to ${w2}…».`;
            if (/^(no|not)$/.test(w1) && w2 && ES_VERBO.test(w2)) return `Para prohibir usa Don't: «Don't ${w2}…», no «${w1} ${w2}…».`;
            if (/^(don't|dont|do)$/.test(w1) && (w2 === 'to' || (w1 === 'do' && s.split(/\s+/)[2] === 'to'))) return 'Después de Don\'t va el verbo sin «to»: «Don\'t close…».';
            if (w1 && !ES_VERBO.test(w1) && !ES_NOMBRE.test(w2)) {
                const base = w1.replace(/ies$/, 'y').replace(/(sh|ch|x)es$/, '$1').replace(/s$/, '');
                if (base !== w1 && ES_VERBO.test(base)) return `Usa el verbo en forma base: «${base}…», no «${w1}…».`;
                const ing = w1.replace(/ing$/, ''), ing2 = ing.replace(/(.)\1$/, '$1');
                if (/ing$/.test(w1) && !s.includes(',') && !/\b(is|are|takes?|helps?|can)\b/.test(s) && (ES_VERBO.test(ing) || ES_VERBO.test(ing2) || ES_VERBO.test(ing + 'e'))) return `Usa el verbo en forma base: «${ES_VERBO.test(ing) ? ing : ES_VERBO.test(ing2) ? ing2 : ing + 'e'}…», no «${w1}…».`;
            }
        }
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar(porRenglones($('[data-rutina]').value));
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: la tarea del documento (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { pasos: 'escribe al menos 5 pasos', secuencia: 'usa 4 palabras de secuencia (first, next, then, after that, finally)', verbos: 'usa 5 verbos de acción distintos (open, click, type…)', negativa: 'agrega una instrucción negativa (Don\'t close…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'tarea', 40, boton);
        retro('m3', true, nueva ? '¡Instrucciones listas! Cópialas y entrégalas por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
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
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Which sentence is a correct imperative instruction?', opciones: ['Open the file.', 'You open the file.', 'Opening the file.', 'You are opening the file.'], correcta: 0,
            bien: 'Correcto: verbo base y sin sujeto.', mal: 'El imperativo no lleva sujeto: Open the file.', objetivo: 'o1' },
        { pregunta: 'Which sentence is a negative instruction?', opciones: ['Don\'t refresh the page.', 'Click the button.', 'Enter your password.', 'Save the document.'], correcta: 0,
            bien: 'Correcto: Don\'t + verbo.', mal: 'Las instrucciones negativas empiezan con Don\'t o Do not.', objetivo: 'o1' },
        { pregunta: 'Which verb means «to send a file from your computer to a website»?', opciones: ['upload', 'download', 'type', 'print'], correcta: 0,
            bien: 'Correcto: upload = subir un archivo.', mal: 'Download baja el archivo a tu computador; para subirlo a internet se usa otro verbo.', objetivo: 'o1' },
        { pregunta: 'How do you write the ordinal number for «5» in words?', opciones: ['fifth', 'five', 'fiveth', 'fiveteenth'], correcta: 0,
            bien: 'Correcto: 5th = fifth.', mal: 'La forma escrita de 5th es fifth.', objetivo: 'o1' },
        { pregunta: 'You see the message «Invalid password». What should you do?', opciones: ['Enter the password again correctly', 'Close the app immediately', 'Restart the computer', 'Ignore the message'], correcta: 0,
            bien: 'Correcto: invalid = no válida, inténtalo de nuevo.', mal: 'Invalid password significa que la contraseña no es correcta.', objetivo: 'o1' },
        { pregunta: 'Which sequence word usually introduces the LAST step of a process?', opciones: ['Finally', 'First', 'Next', 'Then'], correcta: 0,
            bien: 'Correcto: finally = por último.', mal: 'El último paso empieza con finally.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.compOp !== undefined) return responderComprueba(b);
        if (b.dataset.verbo !== undefined) return oirVerbo(b);
        if (b.dataset.regla !== undefined) return verRegla(b);
        if (b.dataset.tipoImp !== undefined) return elegirTipoImp(b);
        if (b.dataset.imp !== undefined) return elegirImp(b);
        if (b.dataset.paso !== undefined) return tocarPaso(b);
        if (b.dataset.ord !== undefined) return elegirOrd(b);
        if (b.dataset.parte !== undefined) return verParte(b);
        if (b.dataset.mensaje !== undefined) return verMensaje(b);
        if (b.dataset.msg !== undefined) return elegirMsg(b);
        if (b.dataset.marca !== undefined) return marcarPalabra(b);
        if (b.dataset.final !== undefined) return elegirFinal(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { orden: comprobarOrden, tarea: comprobarTarea, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprueba(); pintarVerbos(); pintarImperativo(); pintarSecuencia(); pintarReunion(); pintarMensajes();
            pintarOrden();
            const p1 = paso1Hecho() || !!estado.misiones.m3;
            pintarTarea(p1);
            if (p1) retro('tarea', true, 'Paso 1 completo. Sigue con el paso 2: tus propias instrucciones.');
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya sigues instrucciones técnicas en inglés.' }
        }
    });
})();
