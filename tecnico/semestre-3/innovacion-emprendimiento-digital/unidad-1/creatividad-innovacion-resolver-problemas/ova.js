/* =========================================================
   OVA «Creatividad e innovación para resolver problemas» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-creatividad-innovacion-resolver-problemas-v1',
        xpMax: 150,
        descubrimientos: ["radar", "innovar", "mapa", "ruta", "reto"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"radar": {"items": [ ["", "¿Qué se repite?", "Filas, errores, mensajes repetidos o tareas duplicadas que aparecen una y otra vez."], ["", "¿Qué molesta?", "La demora, el desorden o la falta de información que la gente menciona sin que le preguntes."], ["", "¿Quién lo vive?", "Las personas que sufren la situación en su rutina: estudiantes, familias, tenderos, docentes."], ["", "¿Qué consecuencia aparece?", "Tiempo perdido, cupos perdidos, pedidos equivocados o personas que dejan de participar."] ], "desc": "radar", "nota": true, "pista": "Toca la nota"}, "mapa": {"items": [ ["search", "Problema visible", "Demora, desorden o falta de información que se puede observar en momentos concretos."], ["user", "Usuario afectado", "Persona que lo vive en su rutina y puede explicar cómo lo resuelve hoy."], ["message-circle", "Evidencia inicial", "Una entrevista, una observación o un comentario. Evita decidir por pura intuición."], ["lightbulb", "Idea posible", "Una solución web sencilla que mejora el proceso sin intentar resolverlo todo en la primera versión."] ], "desc": "mapa", "nota": false, "pista": null}}, "pasos": {"ruta": {"pasos": [{"t": "Observa", "x": "Elige un lugar cercano: el colegio, la casa, el barrio, un negocio o la comunidad. Registra quién participa, cuánto tarda, dónde se atasca y qué consecuencia aparece, sin saltar a la solución.<br><b>Ejemplo:</b> la fila para inscribirse a los clubes dura toda la hora del descanso y varios estudiantes se quedan sin cupo."}, {"t": "Pregunta", "x": "Conversa sin vender tu idea. Usa preguntas abiertas como «¿qué haces cuando pasa?» o «¿qué te cuesta más?».<br><b>Ejemplo:</b> «Cuéntame cómo te fue la última vez que intentaste inscribirte»."}, {"t": "Imagina", "x": "Propón varias soluciones: agenda, catálogo, formulario, directorio, plataforma o sistema de reservas. Haz una lluvia de ideas: en 5 minutos escribe todas las que puedas, sin criticar ninguna. Luego combina dos, simplifica una y descarta las que no resuelvan el problema.<br><b>Ejemplo:</b> un formulario más una lista de cupos en línea se combinan en un formulario con cupos visibles."}, {"t": "Selecciona", "x": "Compara las alternativas por utilidad, usuarios, viabilidad y valor para el entorno.<br><b>Ejemplo:</b> el formulario con cupos visibles es sencillo de construir y elimina la fila."}], "desc": "ruta"}}, "pestanas": {}, "retos": {"reto": {"q": "¿Qué señal indica que una idea puede convertirse en innovación digital?", "ops": [ ["Tiene un usuario claro, un problema frecuente y una mejora posible.", true, "¡Excelente! Hay base para diseñar una solución con sentido."], ["Usa la tecnología más nueva aunque nadie la necesite.", false, "La tecnología debe responder al problema, no a la moda."], ["Empieza por el logo antes de observar el entorno.", false, "La marca llega después. Primero se observa y se escucha."] ], "desc": "reto"}}, "alternar": {"innovar": {"estados": [ ["Inventar algo nuevo", "<span class=\"nota-adh n2\" style=\"display:block;max-width:640px;margin:auto\"><b>Inventar algo nuevo</b><br>Un aparato o una app que nunca existió. Es valioso, pero no es la única forma de innovar.</span>"], ["Mejorar un proceso", "<span class=\"nota-adh n4\" style=\"display:block;max-width:640px;margin:auto\"><b>Mejorar un proceso</b><br>Hacer que algo que ya existe sea más claro, rápido, accesible o útil. Ejemplo: pasar la inscripción a clubes de una fila a un formulario con cupos visibles.</span>"] ], "desc": "innovar"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Ya sabes qué registrar cuando observas un problema.", "preguntas": [{"q": "¿Cuál situación conviene registrar en la tabla de observación?", "ops": [ ["La fila de inscripción a clubes genera demoras y cupos perdidos.", "¡Bien! Tiene lugar, afectados y una dificultad que se puede observar."], ["El equipo quiere usar IA porque suena interesante.", "Eso es una tecnología, no un problema observado."], ["El colegio necesita una app de inscripciones.", "Eso ya es una solución. Primero registra la dificultad que observaste."] ]}, {"q": "¿Qué dato falta para entender mejor un problema?", "ops": [ ["A quién afecta y cómo lo resuelve hoy.", "¡Exacto! Sin usuario y sin solución actual no entiendes el problema."], ["Qué tecnología usaremos para resolverlo.", "La tecnología se elige después de saber a quién afecta y cómo lo resuelve hoy."], ["El nombre definitivo del producto.", "El nombre llega mucho después."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Escuchas antes de proponer.", "preguntas": [{"q": "Quieres hablar con una persona afectada. ¿Qué pregunta abre mejor la conversación?", "ops": [ ["Cuéntame cómo vives esta situación y qué se te dificulta.", "¡Bien! Es abierta y se centra en su experiencia."], ["¿Cierto que usarías mi app?", "Esa pregunta vende la idea y empuja a decir que sí."], ["¿Te gusta nuestra idea?", "Pide aprobación, no información sobre el problema."] ]}, {"q": "Después de tres entrevistas, dos personas mencionan la misma dificultad. ¿Qué haces?", "ops": [ ["La registras como un patrón para revisar la idea.", "¡Exacto! Un patrón es evidencia para ajustar la idea."], ["Esperas a que las tres personas digan lo mismo.", "No hace falta que todas coincidan: dos de tres ya es una señal para revisar."], ["Buscas a otras personas que sí apoyen la idea.", "Escoger solo respuestas favorables te deja sin evidencia."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Ya tienes criterios para elegir tu idea inicial.", "preguntas": [{"q": "¿Cuál criterio ayuda a seleccionar la mejor idea?", "ops": [ ["Puede desarrollarse de forma sencilla y aporta valor.", "¡Bien! Viabilidad y valor son criterios clave."], ["Tiene todas las funciones posibles.", "Más funciones significa más trabajo, no más valor."], ["Usa la tecnología más reciente.", "Lo nuevo no garantiza que resuelva el problema ni que puedas construirlo."] ]}, {"q": "¿Qué producto conviene preparar al terminar este tema?", "ops": [ ["Una ficha inicial del emprendimiento con problema, usuarios, solución y beneficio.", "¡Exacto! Esa ficha será la base de los siguientes temas."], ["Solo una lista de tecnologías.", "Una lista de tecnologías no explica el problema ni el usuario."], ["Un producto final completamente programado.", "Todavía es muy pronto: primero se define la idea."] ]}]}}};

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
       ops: [texto, ¿es correcta?, explicación] */
    const COMPRUEBA = {
        radar: { aviso: 'Toca las cuatro notas. Al final hay una pregunta que da el XP.',
            q: 'En una tienda de barrio en Montería los pedidos por chat se confunden casi todos los días y varios clientes reciben el producto equivocado. ¿Qué parte del radar responde «reciben el producto equivocado»?',
            ops: [
                ['¿Qué consecuencia aparece?', true, '¡Bien! Es el efecto que deja el problema: un pedido equivocado.'],
                ['¿Qué se repite?', false, 'Lo que se repite es la confusión de los pedidos, casi todos los días. Busca la nota que habla del efecto.'],
                ['¿Quién lo vive?', false, 'Lo viven los clientes y la tienda. La frase cuenta qué les pasa por culpa del problema.']] },
        innovar: { aviso: 'Mira las dos formas de innovar. Al final hay una pregunta que da el XP.',
            q: 'Una panadería de Lorica recibía encargos por teléfono. Ahora usa un formulario que confirma la fecha de entrega. ¿Qué tipo de innovación es?',
            ops: [
                ['Mejorar un proceso: los encargos ya existían y ahora se confirman mejor.', true, '¡Bien! Cambió la forma de hacer algo que ya se hacía y evita errores.'],
                ['Inventar algo nuevo, porque el formulario es digital.', false, 'Que sea digital no lo convierte en un invento: los formularios y los encargos ya existían.'],
                ['No es innovación, porque sigue vendiendo pan.', false, 'Innovar también es hacer más claro o rápido lo que ya existe.']] },
        mapa: { aviso: 'Toca los cuatro bloques. Al final hay una pregunta que da el XP.',
            q: '«Hablamos con cinco estudiantes y tres contaron que se quedaron sin cupo». ¿Qué pieza del mapa es?',
            ops: [
                ['Evidencia inicial', true, '¡Bien! Dice cuántas personas consultaron y qué respondieron.'],
                ['Problema visible', false, 'El problema es quedarse sin cupo. La frase muestra de dónde salió ese dato.'],
                ['Idea posible', false, 'Todavía no propone ninguna solución: solo cuenta lo que dijeron.']] },
        ruta: { aviso: 'Recorre los cuatro pasos. Al final hay una pregunta que da el XP.',
            q: 'Tu lluvia de ideas dejó ocho opciones para la fila de los clubes. ¿Qué haces antes de elegir una?',
            ops: [
                ['Combino, simplifico y descarto las que no resuelven el problema.', true, '¡Bien! Así llegas a «Selecciona» con pocas opciones y buenas.'],
                ['Construyo la primera que se escribió.', false, 'La primera idea no siempre es la mejor: falta compararla con las demás.'],
                ['Escribo más opciones hasta que todos estén de acuerdo.', false, 'La lluvia de ideas ya terminó. Ahora toca trabajar con las opciones que tienes.']] }
    };
    function pintarComprueba() {
        $$('[data-comprueba]').forEach(c => {
            const id = c.dataset.comprueba, p = COMPRUEBA[id];
            c.innerHTML = `<p class="nota-mini" data-comprueba-aviso aria-live="polite">${I('search')} ${p.aviso}</p><div class="reto-k" data-reto="comp-${id}" hidden></div>`;
            K.retos[`comp-${id}`] = { q: p.q, ops: p.ops, desc: id };
            pintarReto(`comp-${id}`, K.retos[`comp-${id}`]);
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
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });


    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "Innovar en este tema significa principalmente:", "opciones": ["Mejorar una situación real con una solución útil", "Inventar algo futurista siempre", "Usar la tecnología más nueva", "Cambiar colores sin revisar usuarios"], "correcta": 0, "bien": "Correcto: la innovación conecta necesidad, solución y valor.", "mal": "Recuerda que innovar no siempre es inventar; debe resolver mejor una necesidad.", "objetivo": "o1"}, {"pregunta": "Antes de escribir código, un buen desarrollador debe:", "opciones": ["Observar, escuchar y comprender el problema", "Elegir el logo final", "Construir todas las funciones", "Copiar una app conocida"], "correcta": 0, "bien": "Correcto: el código llega después de entender el contexto.", "mal": "Primero se observa el entorno y se escucha a posibles usuarios.", "objetivo": "o1"}, {"pregunta": "Tienes tres ideas para la fila de los clubes. ¿Qué estrategia creativa te ayuda a mejorarlas?", "opciones": ["Combinar, simplificar o descartar alternativas", "Quedarte con la primera idea sin compararla", "Agregar todas las funciones a la vez", "Esperar a que alguien más proponga"], "correcta": 0, "bien": "Correcto: después de imaginar, combinas, simplificas o descartas.", "mal": "Repasa el paso «Imagina» de la ruta de 4 pasos.", "objetivo": "o2"}, {"pregunta": "Una entrevista rápida debe servir para:", "opciones": ["Vender la idea", "Escuchar experiencias y necesidades", "Pedir datos innecesarios", "Convencer al usuario"], "correcta": 1, "bien": "Correcto: escuchar evita construir desde suposiciones.", "mal": "La entrevista debe explorar el problema, no imponer la solución.", "objetivo": "o3"}, {"pregunta": "Una lluvia de ideas útil debe generar:", "opciones": ["Una sola opción cerrada", "Varias alternativas digitales relacionadas con el problema", "Solo nombres de marca", "Funciones sin usuario"], "correcta": 1, "bien": "Correcto: primero se abren opciones y luego se evalúan.", "mal": "La creatividad necesita varias opciones conectadas con una necesidad real.", "objetivo": "o4"}, {"pregunta": "Para seleccionar una idea inicial conviene revisar:", "opciones": ["Utilidad, viabilidad, usuarios y valor", "Solo si se ve moderna", "Solo si usa IA", "Solo si tiene muchas pantallas"], "correcta": 0, "bien": "Correcto: esos criterios ayudan a elegir con fundamento.", "mal": "La mejor idea inicial no es la más llamativa, sino la más clara y viable.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya sabes observar, escuchar y elegir una idea con fundamento." } }
    });
})();
