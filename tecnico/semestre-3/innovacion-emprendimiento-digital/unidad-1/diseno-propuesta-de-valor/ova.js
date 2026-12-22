/* =========================================================
   OVA «Diseño de la propuesta de valor» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diseno-propuesta-de-valor-v1',
        xpMax: 150,
        descubrimientos: ["ruta", "formula", "comparar", "preguntas", "reto"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"ruta": {"items": [ ["user", "¿Para quién?", "<b>Usuario:</b> segmento, contexto y situación de uso. No una categoría general."], ["triangle-alert", "¿Qué dificultad vive?", "<b>Problema:</b> una necesidad observada o expresada, no una suposición."], ["puzzle", "¿Qué herramienta digital?", "<b>Solución:</b> la función mínima que responde al problema principal."], ["star", "¿Qué mejora obtiene?", "<b>Beneficio:</b> ahorro de tiempo, menos errores, información más clara o mayor acceso."], ["git-compare", "¿Qué te hace diferente?", "<b>Diferencial:</b> la mejora frente a la forma en que el usuario resuelve hoy el problema."], ["refresh-cw", "¿Qué dijo un usuario?", "<b>Validación:</b> una evidencia breve para ajustar la propuesta."] ], "desc": "ruta", "nota": true, "pista": "Toca la nota"}, "comparar": {"items": [ ["", "Idea general", "«Haremos una página web». No explica el valor ni el usuario.", "n1"], ["", "Propuesta de valor", "«Agenda web para estudiantes que olvidan fechas y necesitan consultar tareas en un solo lugar»: usuario, necesidad, solución y beneficio en una frase verificable.", "n4"], ["", "Ajuste esperado", "Después de escuchar usuarios se mejora el lenguaje, las funciones o el beneficio. Si piden recordatorios, el MVP prioriza alertas antes que perfiles avanzados.", "n3"] ], "desc": "comparar", "nota": true, "pista": "Toca la nota"}, "preguntas": {"items": [ ["circle-help", "Existencia", "«¿Has vivido este problema?» Pide una situación reciente."], ["timer", "Frecuencia", "«¿Con qué frecuencia ocurre?» Distingue una molestia ocasional de una oportunidad real."], ["wrench", "Solución actual", "«¿Cómo lo resuelves hoy?» Revela sustitutos, hábitos y barreras para adoptar tu idea."], ["message-circle", "Mejora", "«¿Qué cambiarías o agregarías?» Convierte las sugerencias en mejoras pequeñas."] ], "desc": "preguntas", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {"reto": {"q": "¿Cuál frase está mejor construida como propuesta de valor?", "ops": [ ["Para estudiantes nuevos, una agenda web que centraliza fechas y evita perder entregas.", true, "¡Excelente! Tiene usuario, solución y beneficio."], ["Haremos una app increíble con muchas funciones.", false, "No dice para quién es ni qué problema resuelve."], ["Nuestro proyecto tendrá colores bonitos.", false, "La apariencia no es una propuesta de valor."] ], "desc": "reto"}}, "alternar": {}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Tu idea tiene base para avanzar.", "preguntas": [{"q": "¿Qué criterio debe estar claro antes de construir?", "ops": [ ["Usuario definido y problema específico.", "¡Bien! Sin eso no hay claridad ni utilidad."], ["El lenguaje de programación que se va a usar.", "La herramienta se elige después: primero, a quién le sirve y para qué."], ["Todas las funciones futuras.", "Planear todo de una vez reduce la viabilidad."] ]}, {"q": "Una idea viable para una primera versión puede ser:", "ops": [ ["Una página web, un formulario, un catálogo o un prototipo sencillo.", "¡Exacto! Es posible construirla con lo que tienes."], ["Un sistema completo con todo automatizado.", "Es demasiado para una primera versión."], ["Una promesa sin solución concreta.", "Sin solución concreta no hay nada que probar."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Ya redactas propuestas claras.", "preguntas": [{"q": "¿Cuál opción completa mejor la fórmula?", "ops": [ ["Para estudiantes que olvidan fechas, ofrecemos una agenda web que centraliza tareas y eventos.", "¡Bien! Usuario, problema, solución y beneficio."], ["Para todos, hacemos algo digital.", "Es demasiado general."], ["Una agenda web con calendario, alertas y chat.", "Cuenta funciones, pero no dice para quién es ni qué problema resuelve."] ]}, {"q": "El diferencial de una propuesta puede ser:", "ops": [ ["Una mejora frente a la forma actual de resolver el problema.", "¡Exacto! No siempre tiene que ser algo completamente nuevo."], ["Un tecnicismo difícil de entender.", "Si el usuario no lo entiende, no es un diferencial."], ["Pedir más datos al usuario.", "Eso agrega esfuerzo, no valor."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Sabes validar y ajustar tu propuesta.", "preguntas": [{"q": "¿Qué pregunta sirve para validar utilidad?", "ops": [ ["¿Qué tan útil te parece esta solución y qué mejorarías?", "¡Bien! Es abierta y busca mejoras."], ["¿Cierto que nuestra idea es perfecta?", "Busca aprobación, no aprendizaje."], ["¿Usarías esta solución si fuera gratis?", "Pide imaginar un caso. La respuesta no dice qué tan útil es ni qué mejorar."] ]}, {"q": "¿Qué producto conviene tener después de validar?", "ops": [ ["Una ficha con la propuesta inicial, los comentarios, el ajuste y la razón del cambio.", "¡Exacto! Muestra qué aprendiste y qué cambiaste."], ["Solo capturas de la conversación.", "Faltan el ajuste y su razón."], ["Una versión sin cambios, obligatoriamente.", "Validar sirve justamente para ajustar."] ]}]}}};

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
        ruta: { aviso: 'Toca las seis notas. Al final hay una pregunta que da el XP.',
            q: '«Hoy los estudiantes buscan las fechas en varios chats; con la agenda las ven todas juntas». ¿Qué pieza de la propuesta es?',
            ops: [
                ['Diferencial', true, '¡Bien! Compara la solución con la forma en que el usuario resuelve hoy el problema.'],
                ['Validación', false, 'La validación recoge lo que dijo un usuario. Aquí se compara el antes y el ahora.'],
                ['Problema', false, 'Menciona la dificultad, pero su foco es qué cambia frente a la forma actual.']] },
        comparar: { aviso: 'Toca las tres notas. Al final hay una pregunta que da el XP.',
            q: '¿Cuál de estas frases ya es una propuesta de valor y no una idea general?',
            ops: [
                ['«Para artesanos de Tuchín que venden por encargo, un catálogo web que muestra sus productos y recibe pedidos sin perder mensajes».', true, '¡Bien! Dice para quién es, qué ofrece y qué mejora.'],
                ['«Una tienda en línea para vender artesanías de la región».', false, 'Es una idea general: no dice quién la necesita ni qué mejora.'],
                ['«Un catálogo web con buscador, filtros, fotos y chat».', false, 'Es una lista de funciones: falta el usuario y el beneficio.']] },
        preguntas: { aviso: 'Toca las cuatro preguntas. Al final hay una comprobación que da el XP.',
            q: 'Quieres saber si el problema es ocasional o pasa a menudo. ¿Qué preguntas?',
            ops: [
                ['«¿Cuántas veces te pasó este mes?»', true, '¡Bien! Pregunta por la frecuencia y pide un dato concreto.'],
                ['«¿Cómo lo resuelves hoy?»', false, 'Es útil, pero muestra la solución actual, no cada cuánto ocurre.'],
                ['«¿Qué le agregarías a la agenda?»', false, 'Sirve para mejorar la idea. No dice cada cuánto aparece el problema.']] }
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


    /* Fórmula: cada hueco se llena con la pieza concreta */
    function elegirPieza(b) {
        const [h, ok] = b.dataset.pieza.split('|'), r = $('[data-retro-formula]');
        if (ok === '1') {
            const hueco = $(`[data-hueco="${h}"]`);
            hueco.textContent = b.textContent; hueco.classList.add('lleno');
            $$(`[data-pieza^="${h}|"]`).forEach(x => { x.disabled = true; x.classList.toggle('ok', x === b); });
            registrar(gsap.fromTo(hueco, { scale: 1.15 }, { scale: 1, duration: .4, ease: 'back.out(2)' }));
            const llenos = $$('.hueco-f.lleno').length;
            r.className = 'retro ok';
            r.textContent = llenos === 5 ? '¡Propuesta completa! Es concreta y se puede verificar.' : `¡Bien! Pieza ${llenos} de 5.`;
            if (llenos === 5) descubrir('formula', b);
        } else {
            b.classList.add('mal'); gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            r.className = 'retro mal'; r.textContent = 'Es demasiado general: elige la pieza que se pueda verificar.';
        }
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "Una propuesta de valor explica:", "opciones": ["El beneficio que una solución ofrece a usuarios concretos", "Solo el nombre del proyecto", "Todos los detalles técnicos", "La decoración visual"], "correcta": 0, "bien": "Correcto: conecta usuario, problema, solución y beneficio.", "mal": "La propuesta de valor debe explicar la utilidad para un usuario real.", "objetivo": "o3"}, {"pregunta": "La diferencia entre idea y propuesta de valor es que la propuesta:", "opciones": ["Siempre usa más tecnología", "Explica problema, usuario y beneficio", "No necesita validación", "Solo describe colores"], "correcta": 1, "bien": "Correcto: hace comprensible por qué la idea importa.", "mal": "Una propuesta de valor no es solo decir qué se construirá.", "objetivo": "o2"}, {"pregunta": "Un elemento básico de la propuesta de valor es:", "opciones": ["Lenguaje de programación", "Cantidad de pantallas", "Usuario principal", "Presupuesto de publicidad"], "correcta": 2, "bien": "Correcto: sin usuario definido no hay valor claro.", "mal": "Revisa los elementos: usuario, problema, solución, beneficio y diferencial.", "objetivo": "o2"}, {"pregunta": "Validar una propuesta antes de construir sirve para:", "opciones": ["Demostrar que nunca hay que cambiar", "Pedir todos los datos posibles", "Evitar preguntas", "Escuchar y mejorar la idea con posibles usuarios"], "correcta": 3, "bien": "Correcto: validar temprano ahorra esfuerzo y mejora la solución.", "mal": "Validar significa aprender de usuarios, no confirmar a toda costa.", "objetivo": "o5"}, {"pregunta": "Una pregunta útil para presentar y validar la propuesta es:", "opciones": ["¿Cierto que usarás mi app?", "¿Cómo resuelves actualmente este problema?", "¿Nos das datos innecesarios?", "¿Te gusta mi logo?"], "correcta": 1, "bien": "Correcto: ayuda a entender la solución actual y el contexto.", "mal": "Las preguntas deben ser abiertas y centradas en la experiencia real.", "objetivo": "o4"}, {"pregunta": "Antes de redactar la propuesta, ¿con qué criterios evalúas la idea seleccionada?", "opciones": ["Claridad, utilidad y viabilidad inicial", "Popularidad, precio y color", "Cantidad de pantallas y funciones", "Opinión del equipo solamente"], "correcta": 0, "bien": "Correcto: así sabes si la idea está lista para convertirse en propuesta.", "mal": "Repasa la Misión 1: usuario definido, problema específico y una primera versión posible.", "objetivo": "o1"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.pieza) return elegirPieza(b);
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya sabes construir y validar una propuesta de valor." } }
    });
})();
