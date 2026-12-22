/* =========================================================
   OVA Sequencing Expressions for Technical Processes · Familia Idiomas
   (Inglés II, unidad 2). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-sequencing-expressions-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                              // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['conectar', 'linea', 'otras', 'procesos', 'coma'],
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

    /* =====================================================
       COMPROBACIÓN CORTA: aparece al terminar de explorar y el
       descubrimiento llega cuando el estudiante responde bien
       ===================================================== */
    const CHEQUEOS = {
        conectar: { p: 'First, open the browser. Then, type the address. ___, read the page. (último paso)', ops: ['First', 'Finally', 'Before that'], r: 1,
            si: 'Finally marca el último paso.', no: 'Es el último paso del proceso. ¿Qué palabra lo cierra?' },
        linea: { p: '¿Qué expresión significa «después de eso»?', ops: ['Finally', 'First', 'After that'], r: 2,
            si: 'After that = después de eso. Va en medio del proceso.', no: 'Busca la expresión que lleva «after» (después).' },
        procesos: { p: 'En «Router restart», ¿qué haces justo después de apagar el router?', ops: ['Wait 30 seconds.', 'Save the configuration.', 'Verify the connection.'], r: 0,
            si: 'Then, power off the router. Next, wait 30 seconds.', no: 'Vuelve al proceso «Router restart» y busca el paso que va con Next.' }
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
       3.1 CONECTAR: las cuatro instrucciones sueltas de la guía
       ===================================================== */
    const CONECTORES = ['First, ', 'Then, ', 'Next, ', 'Finally, '];
    let conectados = 0;
    function pintarConectar() {
        $$('[data-conectar] li').forEach((li, i) => {
            const b = $('.conector', li);
            b.textContent = i < conectados ? CONECTORES[i] : '';
            li.classList.toggle('conectado', i < conectados);
        });
        $('[data-accion="conectar"]').innerHTML = conectados >= 4 ? `${I('rotate-ccw')} Quitar conectores` : `${I('plus')} Agregar conector`;
    }
    function conectar(boton) {
        if (conectados >= 4) { conectados = 0; return pintarConectar(); }
        conectados++;
        pintarConectar();
        animar($$('[data-conectar] .conector')[conectados - 1], { scale: 1.8, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.5)' });
        if (conectados === 4) abrirChequeo('conectar');
    }

    /* =====================================================
       3.2 LÍNEA DE TIEMPO: First → Finally
       ===================================================== */
    const LINEA = [
        { e: 'First', es: 'Primero', ej: 'First, open the code editor.' },
        { e: 'Then', es: 'Luego', ej: 'Then, write the program.' },
        { e: 'Next', es: 'Después', ej: 'Next, run the code.' },
        { e: 'After that', es: 'Después de eso', ej: 'After that, check the output.' },
        { e: 'Finally', es: 'Finalmente', ej: 'Finally, fix the errors.' }
    ];
    const lin = { i: -1, vistas: new Set() };
    function pintarLinea() {
        $('[data-linea]').innerHTML = LINEA.map((l, i) => `<button type="button" data-paso-linea="${i}" aria-pressed="${i === lin.i}"><span>${i + 1}</span>${l.e}</button>`).join(`<i class="flecha">${I('arrow-right')}</i>`);
    }
    function elegirLinea(boton) {
        lin.i = +boton.dataset.pasoLinea; lin.vistas.add(lin.i);
        const l = LINEA[lin.i];
        pintarLinea();
        $('[data-linea-ejemplo]').textContent = l.ej;
        $('[data-linea-chip]').innerHTML = `<b>${l.e}</b> = ${l.es}. Paso ${lin.i + 1} de 5.`;
        animar('[data-linea-ejemplo]', { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2)' });
        voz.hablar(l.ej);
        if (lin.vistas.size === LINEA.length) abrirChequeo('linea');
    }

    /* =====================================================
       3.4 PROCESOS REALES (los dibujos del OVA anterior)
       ===================================================== */
    const PROCESOS = [
        { t: 'Router restart', p: ['First, save the configuration.', 'Then, power off the router.', 'Next, wait 30 seconds.', 'After that, power on the router.', 'Finally, verify the connection.'] },
        { t: 'Printer driver', p: ['First, download the driver.', 'Then, open the installer.', 'Next, connect the printer.', 'After that, restart the PC.', 'Finally, print a test page.'] },
        { t: 'Network cable', p: ['First, unplug the old cable from the switch.', 'Then, connect the new cable to the switch.', 'Next, connect it to the workstation.', 'Finally, run a ping test.'] }
    ];
    const proc = { i: 0, vistos: new Set() };
    function pintarProceso(marcar) {
        $('[data-procesos]').innerHTML = PROCESOS.map((p, i) => `<button type="button" data-proc="${i}" aria-pressed="${i === proc.i}">${p.t}</button>`).join('');
        $('[data-proceso]').innerHTML = PROCESOS[proc.i].p.map(l => {
            const [c, ...r] = l.split(', ');
            return `<span class="linea"><b class="conector">${c},</b> ${r.join(', ')}</span>`;
        }).join('');
        if (marcar) {
            proc.vistos.add(proc.i);
            animar('[data-proceso] .linea', { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .1 });
            if (proc.vistos.size === PROCESOS.length) abrirChequeo('procesos');
        }
        $('[data-procesos-cuenta]').textContent = `${proc.vistos.size} de ${PROCESOS.length} procesos explorados`;
    }

    /* =====================================================
       3.3 y 3.5 FILAS CON OPCIONES
       ===================================================== */
    const FILAS = {
        otras: {
            datos: [
                { t: 'Install the program. ___, read the requirements.', ops: ['Before that', 'In the end'], r: 0, exp: 'Before that: lo haces antes del paso anterior.' },
                { t: 'Save the file. ___, close the editor.', ops: ['Before that', 'Afterwards'], r: 1, exp: 'Afterwards: lo haces después.' },
                { t: 'The update downloads. ___, a progress bar shows the time.', ops: ['At the same time', 'Before that'], r: 0, exp: 'At the same time: las dos cosas pasan a la vez.' },
                { t: 'We tested three tools. ___, we chose the fastest one.', ops: ['At the same time', 'In the end'], r: 1, exp: 'In the end: el resultado final del proceso.' }
            ],
            fin: '¡Bien! Ya tienes más expresiones para ordenar tus procesos.',
            pista: '¿La acción va antes, después, al mismo tiempo o al final?'
        },
        coma: {
            datos: [
                { t: 'Then, open the program.', ops: ['Bien', 'Mal'], r: 0, exp: 'Expresión + coma + verbo + complemento.' },
                { t: 'Then open, the program.', ops: ['Bien', 'Mal'], r: 1, exp: 'La coma va justo después de «Then», no después del verbo.' },
                { t: 'First, install the software.', ops: ['Bien', 'Mal'], r: 0, exp: 'Correcta: First + coma + instrucción.' },
                { t: 'Finally check the output', ops: ['Bien', 'Mal'], r: 1, exp: 'Le faltan la coma después de «Finally» y el punto final.' }
            ],
            fin: '¡Exacto! Expresión, coma, verbo y complemento.',
            pista: 'Mira dónde está la coma: debe ir justo después de la expresión.'
        }
    };
    function pintarFilas(id) {
        const f = FILAS[id];
        $(`[data-${id}]`).innerHTML = f.datos.map((d, i) => `<div class="fila-ej" data-fila="${i}"><span>${d.t}</span><div>${
            d.ops.map((o, j) => `<button type="button" data-elige="${id}" data-op="${j}">${id === 'coma' ? I(j ? 'ban' : 'check') + ' ' : ''}${o}</button>`).join('')}</div></div>`).join('');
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
        const bien = $$(`[data-${id}] .fila-ej.bien`).length;
        if (bien === f.datos.length) { retro(id, true, f.fin); descubrir(id, boton); }
        else retro(id, ok, `${bien} de ${f.datos.length} bien.`);
    }

    /* =====================================================
       MISIÓN 1: organizar el proceso (Actividad 1 de la guía)
       ===================================================== */
    const PASOS = ['open the code editor.', 'write the code.', 'run the program.', 'check the output.', 'fix the errors.'];
    // Corregir y luego comprobar la salida también es un orden lógico
    const PASOS_ALT = ['open the code editor.', 'write the code.', 'run the program.', 'fix the errors.', 'check the output.'];
    const EXPR = ['First,', 'Then,', 'Next,', 'After that,', 'Finally,'];
    function pintarOrden(armado = []) {
        $('[data-armado]').innerHTML = armado.map(p => `<li><b class="conector"></b><button type="button" data-ficha>${p}</button></li>`).join('');
        $('[data-banco]').innerHTML = mezclar(PASOS.filter(p => !armado.includes(p))).map(p => `<button type="button" data-ficha>${p}</button>`).join('');
        rotular();
    }
    function rotular() { $$('[data-armado] li').forEach((li, i) => { $('.conector', li).textContent = EXPR[i]; }); }
    function moverFicha(ficha) {
        if (ficha.closest('[data-armado]')) { ficha.closest('li').remove(); $('[data-banco]').appendChild(ficha); }
        else { const li = document.createElement('li'); li.innerHTML = '<b class="conector"></b>'; li.appendChild(ficha); $('[data-armado]').appendChild(li); }
        rotular();
    }
    function revisarOrden(boton) {
        const orden = $$('[data-armado] [data-ficha]').map(b => b.textContent);
        const caso = $('[data-orden-caso]');
        caso.classList.remove('bien', 'mal');
        if (orden.length < PASOS.length) return retro('m1', false, `Te faltan ${PASOS.length - orden.length} pasos por colocar.`);
        const fallo = ref => orden.findIndex((p, k) => p !== ref[k]);
        const a = fallo(PASOS), b = fallo(PASOS_ALT), i = a < 0 || b < 0 ? -1 : Math.max(a, b);
        caso.classList.add(i < 0 ? 'bien' : 'mal');
        if (i < 0) {
            const nueva = completarMision('m1', 'orden', 30, boton);
            retro('m1', true, nueva ? `¡Orden lógico! ${orden.map((p, k) => `${EXPR[k]} ${p}`).join(' ')}` : '¡Orden correcto! Ya habías completado esta misión.');
        } else retro('m1', false, `Revisa el paso ${i + 1}: «${orden[i]}». ¿Qué tiene que pasar antes?`);
    }

    /* =====================================================
       MISIÓN 3: producción (Actividad 3 de la guía)
       ===================================================== */
    const claveTexto = 'ova-sequencing-expressions-texto-m3', claveTema = 'ova-sequencing-expressions-tema';
    // Las más largas van antes: «first of all» no se debe leer como «first»
    const EXPRESIONES = ['first of all', 'firstly', 'first', 'secondly', 'second', 'thirdly', 'third', 'then', 'next', 'after that', 'after this', 'finally', 'lastly', 'before that',
        'afterwards', 'afterward', 'later', 'meanwhile', 'at the same time', 'in the end', 'at the end'];
    // La línea sin numeración, viñeta ni «and» al inicio: «1. First, …», «- Then, …», «And finally, …»
    const sinNumero = l => l.replace(/^(?:(?:step|paso)\s*\d+\s*[.):-]?|\d+\s*[.):-]+|[-•*–]+)\s*/, '').replace(/^(?:and|so|now),? (?=[a-z])/, '');
    const inicio = l => /^(first|second|third|next) (step|thing|to|part)\b/.test(l) ? undefined : EXPRESIONES.find(e => l === e || l.startsWith(e + ' ') || l.startsWith(e + ','));
    const cierra = l => /^(finally|lastly|in the end|at the end)\b/.test(l);
    function medirM3(texto) {
        const ls = texto.split(/\n/).map(l => sinNumero(normalizar(l))).filter(l => l && !/^[.…_\s]+$/.test(l) && !/…|_{3,}/.test(l));
        const usadas = new Set(), conExpr = ls.filter(l => inicio(l));
        conExpr.forEach(l => usadas.add(inicio(l)));
        // Con «then» la coma es opcional
        const sinComa = conExpr.filter(l => inicio(l) !== 'then' && !l.startsWith(inicio(l) + ','));
        const conComa = conExpr.length - sinComa.length;
        const ultima = ls[ls.length - 1] || '';
        return [
            { req: 'lineas', n: ls.length, meta: null, ok: ls.length >= 6 && ls.length <= 8, txt: 'líneas (de 6 a 8)' },
            { req: 'expresiones', n: usadas.size, meta: 4, ok: usadas.size >= 4, txt: 'expresiones distintas al inicio de línea' },
            { req: 'coma', n: conComa, meta: null, etiqueta: `${conComa}/${conExpr.length}`, ok: conExpr.length > 0 && conComa === conExpr.length, txt: sinComa.length ? `la coma después de «${inicio(sinComa[0])}»` : 'coma después de cada expresión' },
            { req: 'cierre', n: +cierra(ultima), meta: 1, ok: cierra(ultima), txt: 'última línea con Finally' }
        ];
    }
    function pintarControl() {
        medirM3($('[data-texto="m3"]').value).forEach(c => {
            const li = $(`[data-control="m3"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || (c.meta ? `${Math.min(c.n, c.meta)}/${c.meta}` : String(c.n));
        });
    }
    function revisarTexto(boton) {
        const faltan = medirM3($('[data-texto="m3"]').value).filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'explicador', 40, boton);
            retro('m3', true, nueva ? '¡Proceso claro y ordenado! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. Empieza las líneas con «First, … Then, …».');
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m3"]'), tema = $('[data-tema][aria-pressed="true"]');
        const texto = (tema ? tema.textContent + '\n' : '') + area.value;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => area.select()); else area.select();
    }
    const PLANTILLA = ['First, …', 'Then, …', 'Next, …', 'After that, …', 'Finally, …'].join('\n');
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
        if (estado.misiones.m1) { pintarOrden(PASOS); $('[data-orden-caso]').classList.add('bien'); retro('m1', true, 'Misión completada: este es el orden lógico.'); }
    }
    document.addEventListener('input', e => { if (e.target.matches('[data-texto="m3"]')) guardarTexto(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía. Las 4, 6 y 10 llevan
       el paso anterior como contexto para que solo una opción sea válida.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la mejor opción para iniciar un proceso?', opciones: ['Then', 'Next', 'First', 'Finally'], correcta: 2,
            bien: 'Correcto: «First» abre el proceso.', mal: 'Piensa en la palabra que significa «primero».', objetivo: 'o2' },
        { pregunta: 'Elige la oración correctamente escrita:', opciones: ['Then, to open the program.', 'Then, open the program.', 'Then open, the program.', 'Then, open program.'], correcta: 1,
            bien: 'Correcto: expresión + coma + verbo + complemento + punto.', mal: 'Revisa dónde va la coma, el verbo sin «to» y el artículo «the».', objetivo: 'o2' },
        { pregunta: '¿Qué expresión se usa para finalizar un proceso?', opciones: ['Next', 'First', 'Finally', 'Then'], correcta: 2,
            bien: 'Correcto: «Finally» marca el último paso.', mal: 'Busca la palabra que significa «finalmente».', objetivo: 'o2' },
        { pregunta: 'First, open the code editor and write the program. ________, run the code.', opciones: ['First', 'Then', 'Before that', 'At the same time'], correcta: 1,
            bien: 'Correcto: «Then» indica el paso que sigue.', mal: 'Ya hubo un primer paso: necesitas una expresión que indique lo que viene después.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el orden correcto de un proceso?', opciones: ['Finally – First – Then – Next', 'First – Then – Next – Finally', 'Next – Finally – First – Then', 'Then – First – Finally – Next'], correcta: 1,
            bien: 'Correcto: First → Then → Next → Finally.', mal: 'El proceso empieza con First y termina con Finally.', objetivo: 'o2' },
        { pregunta: 'First, run the code. Then, read the messages. ________, check the output. (Es el último paso.)', opciones: ['First', 'Finally', 'Before that', 'Next'], correcta: 1,
            bien: 'Correcto: es el último paso, así que va «Finally».', mal: 'Fíjate en la pista: es el último paso del proceso.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes oraciones está mejor organizada?', opciones: ['Open the IDE. Then, run the code. First, write the program.', 'First, write the program. Then, open the IDE. Finally, run the code.', 'First, open the IDE. Then, write the program. Finally, run the code.', 'Write the program. Finally, open the IDE. Then, run the code.'], correcta: 2,
            bien: 'Correcto: abres el IDE, escribes el programa y al final lo ejecutas.', mal: 'Piensa en el orden real: ¿puedes escribir el programa antes de abrir el IDE?', objetivo: 'o3' },
        { pregunta: '¿Cuál es el propósito de las sequencing expressions?', opciones: ['Describir personas', 'Indicar el tiempo pasado', 'Organizar pasos en un proceso', 'Comparar objetos'], correcta: 2,
            bien: 'Correcto: organizan los pasos de un proceso.', mal: 'Recuerda para qué usaste First, Then y Finally en este OVA.', objetivo: 'o3' },
        { pregunta: 'First, install the program. ________, open the application.', opciones: ['Finally', 'Then', 'First', 'Before'], correcta: 1,
            bien: 'Correcto: después de instalar, «Then» introduce el siguiente paso.', mal: 'Ya está el primer paso: busca la expresión que significa «luego».', objetivo: 'o1' },
        { pregunta: 'First, run the program. ________, fix the errors. Finally, run it again.', opciones: ['Next', 'First', 'Finally', 'In the end'], correcta: 0,
            bien: 'Correcto: es un paso intermedio, entre First y Finally.', mal: 'El paso va en medio del proceso: no es el primero ni el último.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.chequeoOp !== undefined) return responderChequeo(b);
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.hasAttribute('data-oir-linea')) return lin.i >= 0 && voz.hablar(LINEA[lin.i].ej, b);
        if (b.hasAttribute('data-oir-proceso')) return voz.hablar(PROCESOS[proc.i].p.join(' '), b);
        if (b.dataset.pasoLinea !== undefined) return elegirLinea(b);
        if (b.dataset.proc !== undefined) { proc.i = +b.dataset.proc; return pintarProceso(true); }
        if (b.dataset.elige) return elegirFila(b);
        if (b.hasAttribute('data-ficha')) return estado.misiones.m1 ? null : moverFicha(b);
        if (b.dataset.tema) return elegirTema(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: {
            conectar,
            'revisar-orden': revisarOrden,
            'reiniciar-orden': () => { if (!estado.misiones.m1) { pintarOrden(); $('[data-orden-caso]').classList.remove('bien', 'mal'); retro('m1', true, ''); } },
            revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla
        },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarConectar(); pintarLinea(); pintarProceso(false); pintarFilas('otras'); pintarFilas('coma'); pintarOrden(); cargar();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya explicas procesos técnicos en orden y con claridad.' }
        }
    });
})();
