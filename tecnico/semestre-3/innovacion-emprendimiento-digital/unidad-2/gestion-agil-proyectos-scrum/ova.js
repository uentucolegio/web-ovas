/* =========================================================
   OVA «Gestión ágil de proyectos con Scrum» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-gestion-agil-proyectos-scrum-v1',
        xpMax: 150,
        descubrimientos: ["agil", "sprint", "roles", "dod", "eventos"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"roles": {"items": [ ["user", "Product Owner", "Ordena las historias por valor, riesgo y aprendizaje."], ["compass", "Scrum Master", "Facilita acuerdos, el tablero y la remoción de impedimentos para mantener el foco y la transparencia."], ["code-xml", "Desarrolladores", "Diseñan, implementan, prueban y documentan incrementos pequeños y demostrables."] ], "desc": "roles", "nota": true, "pista": "Toca la nota"}, "artefactos": {"items": [ ["refresh-cw", "Sprint", "Ciclo de duración fija, de un mes o menos. Cuando termina uno, empieza el siguiente."], ["list-ordered", "Product Backlog", "Lista ordenada de todo lo que falta para mejorar el producto. Lo primero es lo que más valor da."], ["clipboard-list", "Sprint Backlog", "Objetivo del sprint, historias elegidas y plan para terminarlas."], ["package", "Incremento", "Resultado que se puede usar y cumple la Definición de Terminado. <b>Ejemplo:</b> hacer un pedido desde el celular."] ], "desc": null, "nota": false, "pista": null}}, "pasos": {"eventos": {"pasos": [{"t": "Planificación del sprint", "x": "Se define el objetivo, las historias seleccionadas, un alcance realista y los criterios de aceptación. Dura máximo 8 horas en un sprint de un mes y menos si el sprint es más corto."}, {"t": "Scrum diario", "x": "Reunión de máximo 15 minutos: avance, próximos pasos e impedimentos. Si algo bloquea, se hace visible ese mismo día."}, {"t": "Revisión del sprint", "x": "Se demuestra el incremento funcionando, con evidencias, y se recogen comentarios. Dura máximo 4 horas en un sprint de un mes."}, {"t": "Retrospectiva del sprint", "x": "Los aprendizajes se convierten en acuerdos pequeños, con responsable y verificables. Dura máximo 3 horas en un sprint de un mes."}], "desc": "eventos"}}, "pestanas": {"agil": {"tabs": [ ["Valores ágiles", "<p>El Manifiesto Ágil (2001) propone valorar más:</p><ul><li><b>Individuos e interacciones</b> sobre procesos y herramientas.</li><li><b>Software funcionando</b> sobre documentación extensiva.</li><li><b>Colaboración con el cliente</b> sobre negociación de contratos.</li><li><b>Respuesta ante el cambio</b> sobre seguir un plan.</li></ul><p>Lo de la derecha también importa, pero lo de la izquierda importa más. Scrum es una forma de llevar estos valores a la práctica.</p>"], ["Historia de usuario", "<p>Se escribe desde la necesidad y el beneficio del usuario, no desde la tarea técnica:</p><p class=\"formula-h\"><b>Como</b> [usuario], <b>quiero</b> [acción], <b>para</b> [beneficio].</p><p><b>Ejemplo:</b> Como estudiante nuevo, quiero ver los clubes con cupos disponibles, para inscribirme sin hacer fila.</p>"], ["Criterios de aceptación", "<p>Dicen cuándo la historia está cumplida. Son verificables:</p><ul><li>La lista muestra solo los clubes con cupos disponibles.</li><li>Al inscribirse, el cupo baja en uno y aparece una confirmación.</li><li>La página se puede usar desde el celular.</li></ul><p>Si un criterio no se cumple, la historia no está terminada.</p>"] ], "desc": "agil"}}, "retos": {}, "alternar": {}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Tu backlog prioriza con criterio.", "preguntas": [{"q": "¿Qué elemento debe ir en un Product Backlog útil?", "ops": [ ["Historia, prioridad, valor, riesgo y esfuerzo.", "¡Bien! Con eso se puede ordenar y planificar."], ["Solo una lista de deseos.", "Sin prioridad ni esfuerzo no sirve para planificar."], ["Las tareas que cada persona hizo ayer.", "Eso se comenta en el Scrum diario. El backlog ordena lo que falta."] ]}, {"q": "La prioridad se decide por:", "ops": [ ["Valor para el usuario, riesgo, aprendizaje y dependencias.", "¡Exacto!"], ["El orden en que surgió la idea.", "Lo primero que se pensó no es lo más valioso."], ["Lo más fácil de programar.", "Lo fácil puede aportar poco valor."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Planificas sprints que sí se cumplen.", "preguntas": [{"q": "Un sprint debe cerrar con:", "ops": [ ["Un incremento demostrable y los criterios revisados.", "¡Bien! Eso es avance verificable."], ["Solo reuniones.", "Las reuniones no son un incremento."], ["Funciones sin prueba.", "Sin prueba no está terminado."] ]}, {"q": "Si el alcance no cabe en el tiempo:", "ops": [ ["Se reduce el alcance sin perder el valor principal.", "¡Exacto! Como en el planificador: si hay sobrecarga, se recorta."], ["Se promete de todos modos.", "Prometer lo que no cabe genera incumplimiento."], ["Se elimina la retroalimentación.", "Sin retroalimentación no se aprende."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Cierras cada sprint con aprendizajes y acuerdos.", "preguntas": [{"q": "Durante la revisión del sprint conviene:", "ops": [ ["Mostrar el MVP funcionando y verificar los criterios.", "¡Bien! La revisión se hace con el incremento real."], ["Leer una lista de tareas sin demo.", "Sin demostración no hay evidencia."], ["Contar cuántas horas trabajó cada persona.", "Las horas no muestran si el incremento funciona."] ]}, {"q": "Una retrospectiva útil termina con:", "ops": [ ["Acuerdos concretos con responsable y fecha.", "¡Exacto! «Mejorar la comunicación» necesita una acción visible."], ["Frases generales sin seguimiento.", "Sin acción no cambia nada."], ["Culpar a una persona.", "La retrospectiva mejora el proceso, no busca culpables."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc abre su comprobación al completarse (ver COMPRUEBA).
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) comprobar(desc, el);
        return vistos[id].size;
    };

    /* Comprobación de los descubrimientos: al terminar de explorar aparece una
       pregunta en la misma lámina y el XP llega al responderla bien.
       ops: [texto, ¿es correcta?, explicación] · filas: [caso, categoría, por qué sí, pista] */
    const COMPRUEBA = {
        agil: { aviso: 'Abre las tres pestañas. Al final hay una pregunta que da el XP.',
            q: 'Historia: «Como vecina de Montería, quiero recibir un aviso cuando mi pedido esté listo, para no esperar en la tienda». ¿Cuál es un criterio de aceptación?',
            ops: [
                ['El aviso llega al celular cuando el pedido cambia a «listo».', true, '¡Bien! Se puede comprobar: llega o no llega.'],
                ['La vecina no quiere esperar en la tienda.', false, 'Ese es el beneficio que busca. Un criterio dice qué se comprueba.'],
                ['El equipo conversa con la vecina antes de llenar formatos.', false, 'Eso es un valor ágil. El criterio describe lo que debe cumplir la historia.']] },
        roles: { aviso: 'Toca las tres notas. Al final hay una pregunta que da el XP.',
            q: 'El equipo lleva dos días sin acceso al servidor y el trabajo está detenido. ¿Quién responde por que se quite ese impedimento?',
            ops: [
                ['Scrum Master', true, '¡Bien! Ayuda a que se quiten los impedimentos para que el equipo avance.'],
                ['Product Owner', false, 'El Product Owner ordena el trabajo por valor.'],
                ['Desarrolladores', false, 'Los desarrolladores construyen el incremento y hacen visible el bloqueo. ¿Quién facilita que se resuelva?']] },
        dod: { aviso: '',
            q: '¿A qué acuerdo pertenece cada frase?',
            cats: [['t', 'Todo el incremento'], ['h', 'Una sola historia']],
            filas: [
                ['Cada historia cumple sus criterios de aceptación.', 't', '¡Bien! Se exige siempre, sin importar la historia.', '¿Se exige solo a una historia o a todas?'],
                ['El catálogo muestra solo productos disponibles.', 'h', '¡Bien! Solo aplica a la historia del catálogo.', 'Fíjate: habla de una función concreta, el catálogo.'],
                ['La interfaz se revisó en celular y en computador.', 't', '¡Bien! Vale para cualquier pantalla del MVP.', 'No nombra ninguna función: ¿sirve para todas?'],
                ['El pedido pasa a «listo» y llega un aviso.', 'h', '¡Bien! Es un criterio de la historia del estado del pedido.', 'Describe una función concreta del pedido.'],
                ['Hay evidencia de prueba o comentarios de compañeros.', 't', '¡Bien! Sin evidencia ningún incremento está terminado.', '¿Dejarías alguna historia sin prueba?'],
                ['El repositorio o prototipo tiene instrucciones básicas.', 't', '¡Bien! La documentación mínima acompaña todo el incremento.', 'Las instrucciones cubren todo el proyecto.']],
            fin: 'Ya tienes una Definición de Terminado con cuatro acuerdos: criterios, revisión, evidencia e instrucciones.' },
        eventos: { aviso: 'Recorre los cuatro eventos. Al final hay una pregunta que da el XP.',
            q: 'El equipo le muestra el pedido en línea funcionando a la dueña de la tienda y recoge sus comentarios. ¿Qué evento es?',
            ops: [
                ['Revisión del sprint', true, '¡Bien! Se muestra el incremento y se reciben comentarios.'],
                ['Retrospectiva del sprint', false, 'La retrospectiva mira cómo trabajó el equipo, no el producto.'],
                ['Scrum diario', false, 'El Scrum diario es del equipo: revisa el avance del día en máximo 15 minutos.']] }
    };
    function pintarComprueba() {
        $$('[data-comprueba]').forEach(c => {
            const id = c.dataset.comprueba, p = COMPRUEBA[id];
            c.innerHTML = `<p class="nota-mini" data-comprueba-aviso aria-live="polite">${I('search')} ${p.aviso}</p><div class="reto-k" data-reto="comp-${id}" hidden></div>`;
            const caja = $('.reto-k', c);
            if (!p.aviso) { $('[data-comprueba-aviso]', c).remove(); caja.hidden = false; }
            if (p.filas) caja.innerHTML = `<p class="reto-q">${p.q}</p><div class="misiones-k${p.dos ? ' dos' : ''}">${p.filas.map((f, i) => `<div class="fila-k" data-comp-fila="${i}"><span>${f[0]}</span><div>${p.cats.map(([v, n]) => `<button type="button" data-comp-cat="${id}|${v}">${n}</button>`).join('')}</div></div>`).join('')}</div><p class="retro" data-reto-retro="comp-${id}" aria-live="polite"></p>`;
            else { K.retos[`comp-${id}`] = { q: p.q, ops: p.ops, desc: id }; pintarReto(`comp-${id}`, K.retos[`comp-${id}`]); }
        });
    }
    function comprobar(id, el) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c) return descubrir(id, el);
        const caja = $('.reto-k', c);
        if (!caja.hidden) return;
        caja.hidden = false;
        $('[data-comprueba-aviso]', c).textContent = 'Ya exploraste esta lámina. Resuelve la comprobación para ganar el XP.';
        animar(caja, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
        if (document.body.classList.contains('modo-movil')) caja.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
    }
    function clasificarFila(b) {
        const [id, v] = b.dataset.compCat.split('|'), fila = b.closest('[data-comp-fila]'), filas = COMPRUEBA[id].filas, f = filas[+fila.dataset.compFila], ok = v === f[1];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const r = $(`[data-reto-retro="comp-${id}"]`);
        if (ok) { fila.classList.add('bien'); $$('button', fila).forEach(x => { x.disabled = true; }); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.fila-k.bien', b.closest('.reto-k')).length;
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = ok ? `${f[2]} <small>(${bien} de ${filas.length})</small>` : f[3];
        if (bien === filas.length) { r.innerHTML = `${f[2]} ${COMPRUEBA[id].fin}`; descubrir(id, b); }
    }

    function pintarRevela(id, r) {
        const c = $(`[data-revela="${id}"]`); if (!c) return;
        c.innerHTML = r.items.map((it, i) => `<button type="button" class="revela-item${r.nota ? ` nota-adh ${it[3] || 'n' + (i % 9 + 1)}` : ''}" data-revela-item="${id}|${i}" aria-expanded="false">
            ${it[0] ? `<span class="revela-ico">${I(it[0])}</span>` : ''}<b>${it[1]}</b><span class="revela-txt">${r.pista || 'Toca para ver'}</span></button>`).join('');
    }
    function abrirRevela(b) {
        const [id, i] = b.dataset.revelaItem.split('|'), r = K.revela[id], it = r.items[+i];
        $('.revela-txt', b).innerHTML = it[2];
        b.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        animar($('.revela-txt', b), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 });
        const n = marcar(id, +i, r.items.length, r.desc, b);
        const cuenta = $(`[data-revela-cuenta="${id}"]`);
        if (cuenta) cuenta.textContent = `${n}/${r.items.length}`;
    }

    function pintarPasos(id, p) {
        const c = $(`[data-pasos="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pasos-chips">${p.pasos.map((s, i) => `<button type="button" class="paso-chip" data-paso="${id}|${i}"><span>${i + 1}</span>${s.c || s.t}</button>`).join('')}</div>
            <div class="pasos-ficha" aria-live="polite"><span class="pasos-n" data-pasos-n="${id}"></span><b data-pasos-t="${id}"></b><p data-pasos-x="${id}"></p><div data-pasos-e="${id}"></div></div>
            <div class="botones"><button type="button" class="btn btn-suave" data-paso-mover="${id}|-1">${I('arrow-left-right')} Anterior</button><button type="button" class="btn" data-paso-mover="${id}|1">Siguiente ${I('arrow-right')}</button></div>`;
        verPaso(id, 0, null, true);
    }
    const pasoActual = {};
    function verPaso(id, i, el, inicial) {
        const p = K.pasos[id], s = p.pasos[i];
        pasoActual[id] = i;
        $$(`[data-paso^="${id}|"]`).forEach((b, k) => { b.classList.toggle('activo', k === i); b.classList.toggle('hecho', k < i); });
        $(`[data-pasos-n="${id}"]`).textContent = `Paso ${i + 1} de ${p.pasos.length}`;
        $(`[data-pasos-t="${id}"]`).innerHTML = s.t;
        $(`[data-pasos-x="${id}"]`).innerHTML = s.x || '';
        $(`[data-pasos-e="${id}"]`).innerHTML = s.e ? `<pre class="pasos-cmd"><code>${s.e}</code></pre>` : '';
        $$(`[data-paso-de="${id}"]`).forEach(f => { const n = +f.dataset.pasoN; f.classList.toggle('encendido', n <= i); f.classList.toggle('activo', n === i); });
        $$(`[data-paso-mover^="${id}|"]`).forEach(b => { b.disabled = (b.dataset.pasoMover.endsWith('|-1') && i === 0) || (b.dataset.pasoMover.endsWith('|1') && i === p.pasos.length - 1); });
        if (!inicial) { animar($(`[data-pasos="${id}"] .pasos-ficha`), { opacity: .3, x: 14 }, { opacity: 1, x: 0, duration: .3 }); marcar(id, i, p.pasos.length, p.desc, el); }
        else marcar(id, 0, p.pasos.length, null, el);
    }

    function pintarPestanas(id, p) {
        const c = $(`[data-pestanas="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pestanas-barra" role="tablist">${p.tabs.map((t, i) => `<button type="button" role="tab" class="pestana" data-pestana="${id}|${i}" aria-selected="false">${t[0]}</button>`).join('')}</div><div class="pestana-panel" data-pestana-panel="${id}" role="tabpanel"></div>`;
        verPestana(id, 0, null, true);
    }
    function verPestana(id, i, el, inicial) {
        const p = K.pestanas[id];
        $$(`[data-pestana^="${id}|"]`).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('vista', (vistos[id] && vistos[id].has(k)) || k === i); });
        const panel = $(`[data-pestana-panel="${id}"]`);
        panel.innerHTML = p.tabs[i][1];
        if (!inicial) animar(panel, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 });
        marcar(id, i, p.tabs.length, inicial ? null : p.desc, el);
    }

    function pintarReto(id, r) {
        const c = $(`[data-reto="${id}"]`); if (!c) return;
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
    }
    function responderReto(b) {
        const [id, i] = b.dataset.retoOp.split('|'), r = K.retos[id], o = r.ops[+i], ok = !!o[1];
        if (b.closest('[data-reto]').classList.contains('resuelto')) return;
        $$(`[data-reto-op^="${id}|"]`).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const rr = $(`[data-reto-retro="${id}"]`);
        rr.className = 'retro ' + (ok ? 'ok' : 'mal'); rr.innerHTML = o[2] || (ok ? '¡Correcto!' : 'Revisa y vuelve a intentarlo.');
        if (ok) { b.closest('[data-reto]').classList.add('resuelto'); $$(`[data-reto-op^="${id}|"]`).forEach(x => { x.disabled = true; }); if (r.desc) descubrir(r.desc, b); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    }

    function pintarAlternar(id, a) {
        const c = $(`[data-alternar="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="alternar-barra">${a.estados.map((e, i) => `<button type="button" class="alternar-btn" data-alt="${id}|${i}" aria-pressed="false">${e[0]}</button>`).join('')}</div><div class="alternar-panel" data-alt-panel="${id}" aria-live="polite"></div>`;
        verAlternar(id, 0, null, true);
    }
    function verAlternar(id, i, el, inicial) {
        const a = K.alternar[id];
        $$(`[data-alt^="${id}|"]`).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        const panel = $(`[data-alt-panel="${id}"]`);
        panel.innerHTML = a.estados[i][1];
        panel.className = 'alternar-panel ' + (a.estados[i][2] || '');
        if (!inicial) animar(panel, { opacity: 0, scale: .98 }, { opacity: 1, scale: 1, duration: .3 });
        marcar(id, i, a.estados.length, inicial ? null : a.desc, el);
    }

    const codPaso = {};
    function pasoCodigo(b) {
        const id = b.dataset.codigoPaso, c = K.codigo[id];
        let k = codPaso[id] || 0;
        if (k >= c.pasos.length) { reiniciarCodigo(id); k = 0; }
        const s = c.pasos[k], lineas = $$(`[data-codigo="${id}"] .linea`);
        lineas.forEach((l, n) => l.classList.toggle('activa', [].concat(s.l).includes(n)));
        const cons = $(`[data-consola="${id}"]`);
        if (cons && s.out !== undefined) { cons.insertAdjacentHTML('beforeend', `<div>${s.out}</div>`); cons.scrollTop = cons.scrollHeight; }
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = s.nota || '';
        codPaso[id] = k + 1;
        if (codPaso[id] >= c.pasos.length) { b.innerHTML = `${I('rotate-ccw')} Repetir`; if (c.desc) descubrir(c.desc, b); }
        else b.innerHTML = `${I('play')} Siguiente paso`;
    }
    function reiniciarCodigo(id) {
        codPaso[id] = 0;
        $$(`[data-codigo="${id}"] .linea`).forEach(l => l.classList.remove('activa'));
        const cons = $(`[data-consola="${id}"]`); if (cons) cons.innerHTML = '';
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = K.codigo[id].inicio || '';
    }

    function ejecutarTerminal(b) {
        const [id, i] = b.dataset.cmd.split('|'), t = K.terminal[id], [cmd, salida, nota] = t.cmds[+i];
        const cons = $(`[data-consola="${id}"]`);
        cons.insertAdjacentHTML('beforeend', `<div class="cmd-linea"><span class="prompt">${t.prompt || '$'}</span> ${cmd}</div>${salida ? `<div>${salida}</div>` : ''}`);
        cons.scrollTop = cons.scrollHeight;
        const n = $(`[data-terminal-nota="${id}"]`); if (n) n.innerHTML = nota || '';
        b.classList.add('usado');
        marcar(id, +i, t.min || t.cmds.length, t.desc, b);
    }

    function pintarCheck(id, c) {
        const el = $(`[data-check="${id}"]`); if (!el) return;
        el.innerHTML = c.items.map((it, i) => `<label class="check-item"><input type="checkbox" data-check-i="${id}|${i}"><span><b>${it[0]}</b>${it[1] ? `<small>${it[1]}</small>` : ''}</span></label>`).join('') + `<p class="check-cuenta" data-check-cuenta="${id}" aria-live="polite"></p>`;
        contarCheck(id, null);
    }
    function contarCheck(id, el) {
        const c = K.check[id], n = $$(`[data-check-i^="${id}|"]`).filter(x => x.checked).length, total = c.items.length;
        const msg = n === total ? c.msgs[2] : n >= Math.ceil(total / 2) ? c.msgs[1] : c.msgs[0];
        const out = $(`[data-check-cuenta="${id}"]`);
        out.innerHTML = `<b>${c.etiqueta || 'Cobertura'}: ${n}/${total}</b> ${msg}`;
        out.classList.toggle('completo', n === total);
        if (el && n === total && c.desc) descubrir(c.desc, el);
    }

    function pintarTabla(id, t) {
        const el = $(`[data-tabla="${id}"]`); if (!el) return;
        el.innerHTML = `<table class="tabla-k"><thead><tr>${t.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.filas.map((f, i) => `<tr data-fila-tabla="${id}|${i}" tabindex="0" role="button" aria-expanded="false">${f.map((c, k) => `<td${k === t.oculta ? ' class="oculta"' : ''}>${k === t.oculta ? `<span class="tabla-pista">${t.pista || 'Toca la fila'}</span><span class="tabla-dato">${c}</span>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    function abrirFila(tr) {
        const [id, i] = tr.dataset.filaTabla.split('|'), t = K.tabla[id];
        tr.classList.add('abierta'); tr.setAttribute('aria-expanded', 'true');
        marcar(id, +i, t.filas.length, t.desc, tr);
    }

    /* =====================================================
       MISIONES (XP e insignia solo cuando el OVA comprueba)
       preguntas: la primera opción es la correcta (se mezclan)
       clasifica: cada fila a su categoría · lineas: marcar las líneas pedidas
       ===================================================== */
    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`); if (!c) return;
            if (m.tipo === 'preguntas') c.innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.filas.map((f, k) => `<div class="fila-k" data-fila-k="${k}"><span>${f[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
            if (m.tipo === 'lineas') c.innerHTML = `<div class="lineas-k${m.log ? ' log' : ''}">${m.lineas.map((l, k) => `<button type="button" class="linea-k" data-linea-k="${k}" aria-pressed="false"><span class="ln">${k + 1}</span><code>${l}</code></button>`).join('')}</div>
                <div class="fila-centro"><span class="nota-mini" data-lineas-cuenta="${id}">Marcadas: 0</span><button type="button" class="btn" data-lineas-comprobar="${id}">${I('check')} Comprobar</button></div>`;
        });
    }
    function cerrarMision(id, el) {
        const m = K.misiones[id];
        const nueva = completarMision(id, m.insignia, m.xp, el);
        retro(id, true, nueva ? m.fin : '¡Correcto! Ya habías completado esta misión.');
    }
    function responderPregunta(b) {
        const caja = b.closest('[data-pregunta]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (caja.classList.contains('resuelta')) return;
        const p = m.preguntas[+caja.dataset.pregunta], i = +b.dataset.opMision, ok = i === 0;
        $$('.pregunta-op', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.explica', caja).innerHTML = p.ops[i][1] || '';
        if (ok) { caja.classList.add('resuelta'); $$('.pregunta-op', caja).forEach(x => { x.disabled = true; }); animar(caja, { scale: 1.03 }, { scale: 1, duration: .35 }); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.resuelta', grupo).length;
        if (bien === m.preguntas.length) cerrarMision(id, b);
        else retro(id, ok, `Aciertos: ${bien} de ${m.preguntas.length}`);
    }
    function elegirCategoria(b) {
        const fila = b.closest('[data-fila-k]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (fila.classList.contains('bien')) return;
        const f = m.filas[+fila.dataset.filaK], ok = b.dataset.cat === f[1];
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) $$('button', fila).forEach(x => { x.disabled = true; });
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.fila-k.bien', grupo).length;
        if (bien === m.filas.length) cerrarMision(id, b);
        else retro(id, ok, ok ? `${f[2] || '¡Bien!'} <small>(${bien} de ${m.filas.length})</small>` : (f[3] || m.pista || 'Revisa esa fila y vuelve a intentarlo.'));
    }
    function marcarLinea(b) {
        const id = b.closest('[data-mision]').dataset.mision;
        if (b.closest('[data-mision]').classList.contains('completa')) return;
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on)); b.classList.remove('mal', 'falta');
        $(`[data-lineas-cuenta="${id}"]`).textContent = `Marcadas: ${$$('.linea-k[aria-pressed="true"]', b.closest('[data-mision]')).length}`;
    }
    function comprobarLineas(b) {
        const id = b.dataset.lineasComprobar, m = K.misiones[id], grupo = $(`[data-mision="${id}"]`);
        const marcadas = $$('.linea-k', grupo).filter(x => x.getAttribute('aria-pressed') === 'true').map(x => +x.dataset.lineaK);
        const sobran = marcadas.filter(k => !m.correctas.includes(k)), faltan = m.correctas.filter(k => !marcadas.includes(k));
        $$('.linea-k', grupo).forEach(x => { const k = +x.dataset.lineaK; x.classList.toggle('mal', sobran.includes(k)); x.classList.toggle('ok', marcadas.includes(k) && m.correctas.includes(k)); });
        if (!sobran.length && !faltan.length) {
            grupo.classList.add('completa');
            $$('.linea-k', grupo).forEach(x => { x.disabled = true; });
            cerrarMision(id, b);
            if (m.explica) retro(id, true, `${m.fin} ${m.explica}`);
        } else if (sobran.length) retro(id, false, `La línea ${sobran[0] + 1} no corresponde: ${(m.porque && m.porque[sobran[0]]) || 'revísala otra vez.'}`);
        else retro(id, false, `Vas bien, pero ${faltan.length === 1 ? 'falta 1 línea' : `faltan ${faltan.length} líneas`}. ${m.pista || ''}`);
    }

    function pintarKit() {
        Object.entries(K.revela || {}).forEach(([id, r]) => pintarRevela(id, r));
        Object.entries(K.pasos || {}).forEach(([id, p]) => pintarPasos(id, p));
        Object.entries(K.pestanas || {}).forEach(([id, p]) => pintarPestanas(id, p));
        Object.entries(K.retos || {}).forEach(([id, r]) => pintarReto(id, r));
        Object.entries(K.alternar || {}).forEach(([id, a]) => pintarAlternar(id, a));
        Object.entries(K.codigo || {}).forEach(([id]) => reiniciarCodigo(id));
        Object.entries(K.check || {}).forEach(([id, c]) => pintarCheck(id, c));
        Object.entries(K.tabla || {}).forEach(([id, t]) => pintarTabla(id, t));
        pintarComprueba();
        pintarMisiones();
    }
    function clicKit(b) {
        if (b.dataset.revelaItem) { abrirRevela(b); return true; }
        if (b.dataset.paso) { const [id, i] = b.dataset.paso.split('|'); verPaso(id, +i, b); return true; }
        if (b.dataset.pasoMover) { const [id, d] = b.dataset.pasoMover.split('|'); const n = Math.max(0, Math.min(K.pasos[id].pasos.length - 1, pasoActual[id] + +d)); verPaso(id, n, b); return true; }
        if (b.dataset.pestana) { const [id, i] = b.dataset.pestana.split('|'); verPestana(id, +i, b); return true; }
        if (b.dataset.retoOp) { responderReto(b); return true; }
        if (b.dataset.alt) { const [id, i] = b.dataset.alt.split('|'); verAlternar(id, +i, b); return true; }
        if (b.dataset.codigoPaso) { pasoCodigo(b); return true; }
        if (b.dataset.cmd) { ejecutarTerminal(b); return true; }
        if (b.dataset.opMision !== undefined) { responderPregunta(b); return true; }
        if (b.dataset.cat) { elegirCategoria(b); return true; }
        if (b.dataset.lineaK !== undefined) { marcarLinea(b); return true; }
        if (b.dataset.lineasComprobar) { comprobarLineas(b); return true; }
        if (b.dataset.compCat) { clasificarFila(b); return true; }
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });


    /* Planificador de sprint (misma lógica del OVA original) */
    function leerSprint(el) {
        const cap = +$('[data-sprint-cap]').value;
        $('[data-sprint-cap-out]').textContent = cap;
        const sel = $$('[data-historia]').filter(c => c.checked), esfuerzo = sel.reduce((s, c) => s + +c.dataset.historia, 0);
        const barra = $('[data-sprint-barra]');
        barra.style.width = Math.min(100, esfuerzo / cap * 100) + '%';
        barra.classList.toggle('sobre', esfuerzo > cap);
        $('[data-sprint-esfuerzo]').textContent = `Esfuerzo seleccionado: ${esfuerzo} de ${cap} unidades.`;
        const d = $('[data-sprint-lectura]');
        if (!sel.length) { d.className = 'decision'; d.innerHTML = '<b>Lectura: backlog sin definir</b><p>Marca las historias que el equipo puede terminar en este sprint.</p>'; }
        else if (esfuerzo <= cap) { d.className = 'decision fuerte'; d.innerHTML = '<b>Lectura: sprint viable</b><p>El alcance cabe en la capacidad del equipo. Revisa que cada historia tenga criterios de aceptación.</p>'; if (el) descubrir('sprint', d); }
        else { d.className = 'decision debil'; d.innerHTML = '<b>Lectura: sobrecarga</b><p>Reduce el alcance o divide las historias grandes antes de iniciar.</p>'; }
    }
    document.addEventListener('input', e => { if (e.target.matches('[data-sprint-cap], [data-historia]')) leerSprint(e.target); });
    document.addEventListener('change', e => { if (e.target.matches('[data-historia]')) leerSprint(e.target); });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "Scrum en proyectos web ayuda a:", "opciones": ["Hacer visible el trabajo y entregar incrementos verificables", "Eliminar la retroalimentación", "Construir todo sin priorizar", "Evitar criterios de calidad"], "correcta": 0, "bien": "Correcto: Scrum organiza valor, avance y aprendizaje.", "mal": "Scrum busca transparencia, entrega frecuente y mejora.", "objetivo": "o1"}, {"pregunta": "¿Quién ordena el Product Backlog?", "opciones": ["Product Owner", "Scrum Master", "Desarrolladores", "Cliente"], "correcta": 0, "bien": "Correcto: el Product Owner responde por el orden del Product Backlog, según el valor.", "mal": "Repasa las responsabilidades: una persona ordena, otra facilita y otras construyen. El cliente opina, pero no ordena la lista.", "objetivo": "o1"}, {"pregunta": "Una historia de usuario debe escribirse desde:", "opciones": ["Solo la tarea técnica", "La necesidad y el beneficio del usuario", "El gusto del equipo", "El nombre de la librería"], "correcta": 1, "bien": "Correcto: usuario, acción y beneficio orientan el trabajo.", "mal": "La historia no es solo una tarea técnica; debe expresar valor: «Como…, quiero…, para…».", "objetivo": "o2"}, {"pregunta": "Los criterios de aceptación sirven para:", "opciones": ["Decorar la entrega", "Evitar pruebas", "Comprobar si la funcionalidad cumple lo acordado", "Cambiar el objetivo sin avisar"], "correcta": 2, "bien": "Correcto: hacen verificable la historia.", "mal": "Los criterios permiten revisar el incremento sin explicaciones largas.", "objetivo": "o4"}, {"pregunta": "Definición de Terminado significa:", "opciones": ["La lista de historias elegidas para el sprint", "La fecha límite de entrega del proyecto", "Un criterio que solo aplica a una historia", "Acuerdo mínimo para considerar terminado un incremento"], "correcta": 3, "bien": "Correcto: define la calidad mínima antes de entregar.", "mal": "La Definición de Terminado evita cerrar trabajo sin evidencia.", "objetivo": "o3"}, {"pregunta": "Una retrospectiva debe producir:", "opciones": ["Acuerdos concretos de mejora", "Felicitaciones generales sin acciones", "Culpar a una persona", "Tareas ocultas adicionales"], "correcta": 0, "bien": "Correcto: la mejora debe volverse acción.", "mal": "La retrospectiva sirve para mejorar la comunicación, la calidad y la colaboración.", "objetivo": "o6"}, {"pregunta": "En el Scrum diario, una desarrolladora dice que lleva dos días bloqueada esperando unos datos. ¿Qué hace el equipo?", "opciones": ["Lo registra como impedimento y decide quién lo resuelve", "Lo ignora hasta la revisión del sprint", "Agrega más historias al sprint", "Cambia el objetivo sin avisar"], "correcta": 0, "bien": "Correcto: la evidencia de avance sirve para detectar impedimentos y decidir a tiempo.", "mal": "El Scrum diario existe para hacer visibles los impedimentos.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); leerSprint(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya puedes organizar tu MVP en sprints con Scrum." } }
    });
})();
