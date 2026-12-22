/* =========================================================
   OVA «Operaciones con conjuntos y relaciones» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-operaciones-conjuntos-relaciones-v1',
        xpMax: 150,
        descubrimientos: ["operaciones", "cultivos", "complemento", "relacion", "multiplos"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {}, "pasos": {"multiplos": {"pasos": [{"t": "1 · Los conjuntos", "x": "Relaciona cada número de A con los números de B que son <b>sus múltiplos</b>.", "e": "A = {1, 2, 3, 4, 5}\nB = {2, 4, 6, 8, 10}", "c": "Los conjuntos"}, {"t": "2 · El 1 y el 2", "x": "Todo número es múltiplo de 1, y todos los de B son pares.", "e": "(1, 2) (1, 4) (1, 6) (1, 8) (1, 10)\n(2, 2) (2, 4) (2, 6) (2, 8) (2, 10)", "c": "El 1 y el 2"}, {"t": "3 · El 3", "x": "En B, solo el 6 es múltiplo de 3.", "e": "(3, 6)", "c": "El 3"}, {"t": "4 · El 4 y el 5", "x": "Del 4 son múltiplos el 4 y el 8; del 5, solo el 10.", "e": "(4, 4) (4, 8)\n(5, 10)", "c": "El 4 y el 5"}, {"t": "5 · Contar", "x": "La relación tiene 14 pares. El orden importa: (3, 6) está en R, pero (6, 3) no, porque 6 no está en A.", "e": "5 + 5 + 1 + 2 + 1 = 14 pares", "c": "Contar"}], "desc": "multiplos"}}, "pestanas": {}, "retos": {"operaciones": {"tras": true, "q": "Equipo = {Ana, Luis, Marta} y Asistieron = {Ana, Marta}. ¿Qué operación dice quién <b>faltó</b>?", "ops": [["Equipo − Asistieron = {Luis}", true, "¡Bien! La diferencia deja a quien está en el equipo y no asistió."], ["Equipo ∩ Asistieron = {Ana, Marta}", false, "La intersección da a quienes sí asistieron."], ["Equipo ∪ Asistieron = {Ana, Luis, Marta}", false, "La unión junta a todos, sin decir quién faltó."]], "desc": "operaciones"}, "multiplos": {"tras": true, "q": "Con la misma regla, A = {2, 3} y B = {4, 9}. ¿Cuál de estos pares pertenece a R?", "ops": [["(3, 9)", true, "¡Bien! 3 está en A, 9 está en B y 9 es múltiplo de 3."], ["(2, 9)", false, "9 no es múltiplo de 2."], ["(4, 2)", false, "El orden importa: primero va el número de A y después el de B."]], "desc": "multiplos"}, "complemento": {"q": "Otro navegador solo soporta Flexbox y Grid. ¿Cuál es <b>Soporte′</b>?", "ops": [ ["{WebP, AVIF}", true, "¡Bien! Son las características de U que este navegador no tiene."], ["{Flexbox, Grid}", false, "Ese es el conjunto Soporte. El complemento es lo que queda fuera de él."], ["{ } (vacío)", false, "Estaría vacío solo si el navegador lo soportara todo."] ], "desc": "complemento"}}, "alternar": {"ops": {"estados": [ ["Unión ∪", "<p class=\"panel-texto\">Agrupa todos los elementos de dos o más conjuntos, <b>sin repetir ninguno</b>. Sirve para combinar listas de características o permisos. Dos desarrolladores listan los lenguajes que dominan; la unión son todos los que conoce el equipo.</p><p class=\"formula\" style=\"font-size:19px\">Dev1 = {HTML, CSS} · Dev2 = {CSS, JavaScript}<br>Dev1 ∪ Dev2 = {HTML, CSS, JavaScript}</p>"], ["Intersección ∩", "<p class=\"panel-texto\">Encuentra los elementos que ambos conjuntos tienen <b>en común</b>. Dos equipos buscan qué framework de interfaz usan los dos para colaborar.</p><p class=\"formula\" style=\"font-size:19px\">EquipoA = {React, Vue} · EquipoB = {Angular, React}<br>EquipoA ∩ EquipoB = {React}</p>"], ["Diferencia −", "<p class=\"panel-texto\">Identifica los elementos que están en el primer conjunto pero <b>no en el segundo</b>. Ideal para validar: ¿qué clase CSS le falta a un componente?</p><p class=\"formula\" style=\"font-size:19px\">Requeridas = {card, shadow, rounded} · DelElemento = {card, rounded}<br>Requeridas − DelElemento = {shadow}</p>"], ["Complemento A′", "<p class=\"panel-texto\">Son los elementos que <b>no están</b> en el conjunto pero sí en el <b>conjunto universal U</b>. ¿Qué características de CSS no soporta un navegador?</p><p class=\"formula\" style=\"font-size:19px\">U = {Flexbox, Grid, WebP, AVIF} · Soporte = {Flexbox, Grid, WebP}<br>Soporte′ = {AVIF}</p>"] ], "desc": "operaciones"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Reconoces cada operación por su resultado.", "cats": [ ["u", "Unión"], ["i", "Intersección"], ["d", "Diferencia"], ["c", "Complemento"] ], "filas": [ ["Todas las funciones de los dos planes, sin repetir.", "u", "Básico ∪ Pro = {chat, correo, videollamada, nube}.", "Junta los dos planes."], ["Las funciones que tienen los dos planes.", "i", "Básico ∩ Pro = {chat, correo}.", "¿Están en ambos?"], ["Lo que tiene el Pro y no tiene el Básico.", "d", "Pro − Básico = {videollamada, nube}.", "Está en uno y no en el otro."], ["Las funciones de U que no incluye el Pro.", "c", "Pro′ = {soporte}.", "Se calcula respecto a U."], ["Lo que tiene el Básico y no tiene el Pro.", "d", "Básico − Pro = { }: el Básico no tiene nada que falte en el Pro.", "Está en uno y no en el otro."] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Cuentas sin repetir.", "retos": [{"q": "A = {1, 2, 3} y B = {3, 4, 5}. ¿Cuántos elementos tiene <b>A ∪ B</b>?", "r": ["5"], "pista": "El 3 se escribe una sola vez."}, {"q": "U = {1, 2, …, 10} y A = {1, 2, 3}. ¿Cuántos elementos tiene <b>A′</b>?", "r": ["7"], "pista": "Quita de los 10 elementos de U los 3 de A."}, {"q": "En la relación «b es múltiplo de a» con A = {1, 2, 3, 4, 5} y B = {2, 4, 6, 8, 10}, ¿cuántos pares tiene R?", "r": ["14"], "pista": "Cuenta los pares de cada número de A y súmalos."}], "explica": "5 · 7 · 14."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Usas conjuntos y relaciones para modelar.", "preguntas": [{"q": "Estudiantes = {Julián, Natalia, Sofía, Mateo} y Deportes = {fútbol, atletismo, ciclismo}. ¿Cuál es una relación «practica» escrita como pares ordenados?", "ops": [ ["{(Julián, fútbol), (Julián, ciclismo), (Natalia, atletismo)}", "¡Bien! Cada par es (estudiante, deporte), y Julián puede aparecer en más de uno."], ["{Julián, fútbol, ciclismo, Natalia}", "Eso es una lista de elementos: una relación se escribe con pares."], ["{(Julián, Natalia), (Sofía, Mateo)}", "Esos pares unen estudiantes con estudiantes: no dicen qué deporte practican."] ]}, {"q": "Admin = {leer, escribir, borrar} y Editor = {leer, escribir}. ¿Qué permisos tiene el Admin que no tiene el Editor?", "ops": [ ["Admin − Editor = {borrar}", "¡Bien! Es la diferencia: está en Admin y no en Editor."], ["Admin ∩ Editor = {leer, escribir}", "Esos son los permisos que comparten."], ["Admin ∪ Editor = {leer, escribir, borrar}", "La unión junta todos los permisos."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc da un descubrimiento al completarse.
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) explorado(desc, el);
        return vistos[id].size;
    };
    /* Al terminar de explorar aparece la pregunta de la lámina (K.retos con tras):
       el descubrimiento se gana al acertarla, no por abrir las partes. */
    function explorado(desc, el) {
        const r = K.retos[desc], c = r && $(`[data-reto="${desc}"]`);
        if (!c) return descubrir(desc, el);
        if (c.childElementCount) return;
        pintarReto(desc, r);
        animar(c, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .4 });
        if (ova.MOVIL) c.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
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
            if (m.tipo === 'numeros') c.innerHTML = `<div class="retos-pizarra">${m.retos.map((r, k) => `<label class="reto-tiza"><span class="reto-num">${k + 1}</span><span>${r.q}</span><input type="text" inputmode="decimal" autocomplete="off" data-num="${id}|${k}" aria-label="Respuesta del reto ${k + 1}"></label>`).join('')}</div>
                <div class="fila-centro"><button type="button" class="btn" data-num-comprobar="${id}">${I('check')} Comprobar</button></div>`;
        });
    }
    /* Respuestas escritas: acepta coma o punto decimal, espacios y paréntesis */
    const normal = v => String(v).trim().toLowerCase().replace(/\s+/g, '').replace(/[()]/g, '').replace(/−/g, '-');
    const comoNumero = v => { const t = normal(v).replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    function aceptada(valor, r) {
        return r.r.some(a => normal(a) === normal(valor) || (Number.isFinite(comoNumero(a)) && Math.abs(comoNumero(a) - comoNumero(valor)) < 1e-6));
    }
    function comprobarNumeros(b) {
        const id = b.dataset.numComprobar, m = K.misiones[id], grupo = $(`[data-mision="${id}"]`);
        const malos = [];
        $$('[data-num]', grupo).forEach(inp => {
            const k = +inp.dataset.num.split('|')[1], ok = aceptada(inp.value, m.retos[k]);
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (!ok) malos.push(k);
        });
        if (!malos.length) {
            $$('[data-num]', grupo).forEach(inp => { inp.disabled = true; });
            cerrarMision(id, b);
            if (m.explica) retro(id, true, `${m.fin} ${m.explica}`);
        } else retro(id, false, `${malos.length === 1 ? 'El reto ' + (malos[0] + 1) + ' no está bien' : 'Los retos ' + malos.map(k => k + 1).join(', ') + ' no están bien'}. ${m.retos[malos[0]].pista || ''}`);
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
        Object.entries(K.retos || {}).forEach(([id, r]) => { if (!r.tras) pintarReto(id, r); });
        Object.entries(K.alternar || {}).forEach(([id, a]) => pintarAlternar(id, a));
        Object.entries(K.codigo || {}).forEach(([id]) => reiniciarCodigo(id));
        Object.entries(K.check || {}).forEach(([id, c]) => pintarCheck(id, c));
        Object.entries(K.tabla || {}).forEach(([id, t]) => pintarTabla(id, t));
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
        if (b.dataset.numComprobar) { comprobarNumeros(b); return true; }
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });

    /* =====================================================
       PIZARRA VIVA: plano cartesiano dibujado con tiza (del piloto de funciones)
       ===================================================== */
    // Números con coma decimal, como se escriben en Colombia
    const numCo = (v, dec = 2) => (Number.isInteger(v) ? String(v) : (+v.toFixed(dec)).toString()).replace('.', ',').replace('-', '−');
    const NS = 'http://www.w3.org/2000/svg';
    let idPlano = 0;
    function svgEl(tag, attrs, padre) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
        if (padre) padre.appendChild(e);
        return e;
    }
    class Plano {
        constructor(svg, cfg) { this.svg = svg; this.W = 520; this.H = 380; this.m = { l: 50, r: 22, t: 22, b: 44 }; this.configurar(cfg); }
        sx(x) { const c = this.cfg; return this.m.l + (x - c.x0) / (c.x1 - c.x0) * (this.W - this.m.l - this.m.r); }
        sy(y) { const c = this.cfg; return this.H - this.m.b - (y - c.y0) / (c.y1 - c.y0) * (this.H - this.m.t - this.m.b); }
        configurar(cfg) {
            this.cfg = cfg;
            const svg = this.svg; svg.innerHTML = '';
            const c = cfg, id = 'recorte-' + (++idPlano);
            const defs = svgEl('defs', {}, svg);
            const cp = svgEl('clipPath', { id }, defs);
            svgEl('rect', { x: this.m.l, y: this.m.t - 4, width: this.W - this.m.l - this.m.r + 4, height: this.H - this.m.t - this.m.b + 4 }, cp);
            const fondo = svgEl('g', {}, svg);
            const fx = c.fx || numCo, fy = c.fy || numCo;
            for (let x = Math.ceil(c.x0 / c.dx) * c.dx; x <= c.x1 + 1e-9; x += c.dx) {
                svgEl('line', { x1: this.sx(x), x2: this.sx(x), y1: this.sy(c.y0), y2: this.sy(c.y1), class: 'cuadricula' }, fondo);
                if (Math.abs(x) > 1e-9 || c.x0 === 0) svgEl('text', { x: this.sx(x), y: this.sy(Math.max(c.y0, Math.min(0, c.y1))) + 22, 'text-anchor': 'middle', class: 'marca' }, fondo).textContent = fx(+x.toFixed(4));
            }
            for (let y = Math.ceil(c.y0 / c.dy) * c.dy; y <= c.y1 + 1e-9; y += c.dy) {
                svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1), y1: this.sy(y), y2: this.sy(y), class: 'cuadricula' }, fondo);
                if (Math.abs(y) > 1e-9) svgEl('text', { x: this.sx(Math.max(c.x0, Math.min(0, c.x1))) - 9, y: this.sy(y) + 6, 'text-anchor': 'end', class: 'marca' }, fondo).textContent = fy(+y.toFixed(4));
            }
            const ex = this.sy(c.y0 <= 0 && c.y1 >= 0 ? 0 : c.y0), ey = this.sx(c.x0 <= 0 && c.x1 >= 0 ? 0 : c.x0);
            svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1) + 8, y1: ex, y2: ex, class: 'eje' }, fondo);
            svgEl('line', { x1: ey, x2: ey, y1: this.sy(c.y0), y2: this.sy(c.y1) - 8, class: 'eje' }, fondo);
            svgEl('text', { x: this.sx(c.x1) + 4, y: ex - 10, 'text-anchor': 'end', class: 'eje-txt' }, fondo).textContent = c.ex || 'x';
            svgEl('text', { x: ey + 10, y: this.sy(c.y1) + 4, class: 'eje-txt' }, fondo).textContent = c.ey || 'y';
            this.gc = svgEl('g', { 'clip-path': `url(#${id})` }, svg);
            this.gp = svgEl('g', {}, svg);
        }
        /** Ruta de una función muestreada; corta el trazo donde no existe o se sale mucho. */
        ruta(fn, dom, n = 220) {
            const c = this.cfg, [a, b] = dom || [c.x0, c.x1], alto = c.y1 - c.y0;
            let d = '', dentro = false;
            for (let i = 0; i <= n; i++) {
                const x = a + (b - a) * i / n, y = fn(x);
                const ok = Number.isFinite(y) && y > c.y0 - alto && y < c.y1 + alto;
                if (!ok) { dentro = false; continue; }
                d += (dentro ? 'L' : 'M') + this.sx(x).toFixed(1) + ' ' + this.sy(y).toFixed(1);
                dentro = true;
            }
            return d;
        }
        curva(fn, clase, dom) { return svgEl('path', { d: this.ruta(fn, dom), class: 'curva ' + clase }, this.gc); }
        actualizar(path, fn, dom) { path.setAttribute('d', this.ruta(fn, dom)); }
        segmento(x1, y1, x2, y2, clase) { return svgEl('path', { d: `M${this.sx(x1)} ${this.sy(y1)}L${this.sx(x2)} ${this.sy(y2)}`, class: 'curva ' + clase }, this.gc); }
        punto(x, y, clase, r = 7) { return svgEl('circle', { cx: this.sx(x), cy: this.sy(y), r, class: 'punto ' + clase }, this.gp); }
        mover(p, x, y) { p.setAttribute('cx', this.sx(x)); p.setAttribute('cy', this.sy(y)); }
        rotulo(texto, x, y, clase, ancla = 'start') { const t = svgEl('text', { x: this.sx(x), y: this.sy(y), class: 'rotulo ' + clase, 'text-anchor': ancla }, this.gp); t.textContent = texto; return t; }
        moverRotulo(t, x, y, dx = 0, dy = 0) { t.setAttribute('x', this.sx(x) + dx); t.setAttribute('y', this.sy(y) + dy); }
    }
    /** Dibuja un trazo como si lo escribiera la tiza. */
    function dibujar(path, dur = 1.4, delay = 0) {
        const len = path.getTotalLength ? path.getTotalLength() : 0;
        if (!len || !MOVIMIENTO) return null;
        return gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
            strokeDashoffset: 0, duration: dur, delay, ease: 'power1.inOut',
            onComplete: () => { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; }
        });
    }
    /** Escribe un texto de izquierda a derecha, como a mano. */
    const aMano = (el, dur = .9, delay = 0) => MOVIMIENTO ? gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: dur, delay, ease: 'power1.inOut', clearProps: 'clipPath' }) : null;
    /** Portada: dibuja curvas [fn, clase, dominio, rótulo, x, y] en el plano de la portada. */
    function portadaCurvas(slide, cfg, curvas, puntos = []) {
        const p = new Plano($('[data-portada]', slide), cfg);
        curvas.forEach(([fn, cl, dom, txt, x, y], i) => {
            registrar(dibujar(p.curva(fn, cl, dom), 1.2, .3 + i * .9));
            if (txt) registrar(aMano(p.rotulo(txt, x, y, cl), .5, 1.1 + i * .9));
        });
        puntos.forEach(([x, y, cl, txt], i) => {
            const pt = p.punto(x, y, cl, 8);
            if (MOVIMIENTO) registrar(gsap.from(pt, { attr: { r: 0 }, duration: .4, delay: 1.2 + curvas.length * .9 + i * .2 }));
            if (txt) p.rotulo(txt, x + .2, y + .4, cl);
        });
        return p;
    }


    /* ---------- Diagrama de Venn de dos conjuntos sobre la pizarra ---------- */
    let vennN = 0;
    function crearVenn(svg, cfg) {
        const n = ++vennN, W = 520, H = 380, A = { x: 205, y: 200, r: 116 }, B = { x: 315, y: 200, r: 116 };
        svg.innerHTML = '';
        const defs = svgEl('defs', {}, svg);
        const clip = svgEl('clipPath', { id: `vc${n}` }, defs); svgEl('circle', { cx: A.x, cy: A.y, r: A.r }, clip);
        const mascara = (id, c) => { const m = svgEl('mask', { id }, defs); svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, m); svgEl('circle', { cx: c.x, cy: c.y, r: c.r, fill: '#000' }, m); };
        mascara(`vma${n}`, A); mascara(`vmb${n}`, B);
        const z = {};
        z.u = svgEl('rect', { x: 14, y: 26, width: W - 28, height: H - 40, rx: 14, class: 'zona-venn' }, svgEl('g', { mask: `url(#vmb${n})` }, svgEl('g', { mask: `url(#vma${n})` }, svg)));
        z.a = svgEl('circle', { cx: A.x, cy: A.y, r: A.r, class: 'zona-venn', mask: `url(#vmb${n})` }, svg);
        z.b = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'zona-venn', mask: `url(#vma${n})` }, svg);
        z.ab = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'zona-venn', 'clip-path': `url(#vc${n})` }, svg);
        svgEl('rect', { x: 14, y: 26, width: W - 28, height: H - 40, rx: 14, class: 'venn-borde' }, svg);
        const cA = svgEl('circle', { cx: A.x, cy: A.y, r: A.r, class: 'curva amarilla' }, svg);
        const cB = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'curva celeste' }, svg);
        const rot = (t, x, y, cl, ancla = 'middle') => { const e = svgEl('text', { x, y, class: cl, 'text-anchor': ancla }, svg); e.textContent = t; return e; };
        rot('U', 30, 56, 'rotulo tiza', 'start');
        rot(cfg.nA || 'A', A.x - 70, 72, 'rotulo amarilla'); rot(cfg.nB || 'B', B.x + 70, 72, 'rotulo celeste');
        const centros = { a: [A.x - 60, A.y], ab: [(A.x + B.x) / 2, A.y], b: [B.x + 60, B.y] };
        const textos = [];
        const escribir = (k, lista, clase) => {
            if (k === 'u') {
                const esq = [ [44, 352], [476, 352], [476, 56], [44, 200] ];
                lista.forEach((t, i) => textos.push(rot(t, esq[i % 4][0], esq[i % 4][1], clase)));
                return;
            }
            const [x, y] = centros[k], paso = clase === 'venn-num' ? 0 : 34, y0 = y - (lista.length - 1) * paso / 2 + 8;
            lista.forEach((t, i) => textos.push(rot(t, x, y0 + i * paso, clase)));
        };
        const ver = el => { textos.splice(0).forEach(t => t.remove()); ['a', 'ab', 'b', 'u'].forEach(k => el[k] && escribir(k, el[k], cfg.num ? 'venn-num' : 'venn-el')); };
        ver(cfg.el || {});
        return {
            z, cA, cB, ver,
            sombrear(lista) { Object.entries(z).forEach(([k, e]) => e.classList.toggle('on', lista.includes(k))); },
        };
    }

    function portadaPizarra(slide) {
        const v = crearVenn($('[data-portada]', slide), { el: { a: ['HTML'], ab: ['CSS'], b: ['JS'] }, nA: 'Dev1', nB: 'Dev2' });
        v.sombrear(['a', 'ab', 'b']);
        if (MOVIMIENTO) { registrar(dibujar(v.cA, 1)); registrar(dibujar(v.cB, 1, .6)); }
    }

    /* ---------- Operaciones con los cultivos ---------- */
    const OPS = {
        union: ['A ∪ B = {arroz, maíz, yuca, frijol, papa}', ['a', 'ab', 'b'], 'El maíz está en las dos fincas, pero en la unión se escribe <b>una sola vez</b>.'],
        inter: ['A ∩ B = {maíz}', ['ab'], 'El maíz es el único cultivo que siembran <b>las dos</b> fincas.'],
        amb: ['A − B = {arroz, yuca}', ['a'], 'Lo que siembra la finca A y <b>no</b> la B.'],
        bma: ['B − A = {frijol, papa}', ['b'], 'Lo que siembra la finca B y no la A. El orden cambia el resultado.'],
    };
    const opsVistas = new Set();
    let vCul;
    function verOp(k, el) {
        if (!vCul) vCul = crearVenn($('[data-venn="cultivos"]'), { el: { a: ['arroz', 'yuca'], ab: ['maíz'], b: ['frijol', 'papa'] } });
        const [res, zonas, txt] = OPS[k];
        vCul.sombrear(zonas);
        $$('[data-op]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op === k)));
        $('[data-op-res]').textContent = res; $('[data-op-txt]').innerHTML = txt;
        if (el) { opsVistas.add(k); if (opsVistas.size === 4) descubrir('cultivos', el); }
    }

    /* ---------- Relación «es experto en» ---------- */
    const DEVS = ['Ana', 'Luis', 'Marta'], LENS = ['Python', 'JavaScript', 'Java'];
    const rel = { dev: null, pares: [] };
    let gRel;
    function pintarRel(el) {
        const svg = $('[data-rel]');
        if (!gRel) {
            const rot = (t, x, y, cl, a) => { const e = svgEl('text', { x, y, class: 'rotulo ' + cl, 'text-anchor': a }, svg); e.textContent = t; };
            svgEl('ellipse', { cx: 110, cy: 205, rx: 90, ry: 150, class: 'curva amarilla' }, svg);
            svgEl('ellipse', { cx: 410, cy: 205, rx: 100, ry: 150, class: 'curva celeste' }, svg);
            rot('Desarrolladores', 110, 36, 'amarilla', 'middle'); rot('Lenguajes', 410, 36, 'celeste', 'middle');
            DEVS.forEach((d, i) => rot(d, 110, 125 + i * 85, 'tiza', 'middle'));
            LENS.forEach((l, i) => rot(l, 410, 125 + i * 85, 'tiza', 'middle'));
            gRel = svgEl('g', {}, svg);
        }
        gRel.innerHTML = '';
        rel.pares.forEach(([d, l]) => {
            const y1 = 117 + DEVS.indexOf(d) * 85, y2 = 117 + LENS.indexOf(l) * 85;
            const p = svgEl('path', { d: `M160 ${y1}L340 ${y2}`, class: 'curva rosa', 'marker-end': '' }, gRel);
            if (el) registrar(dibujar(p, .5));
            svgEl('circle', { cx: 340, cy: y2, r: 6, class: 'punto rosa' }, gRel);
        });
        $$('[data-dev]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dev === rel.dev)));
        $('[data-rel-res]').textContent = 'R = { ' + rel.pares.map(([d, l]) => `(${d}, ${l})`).join(', ') + ' }';
        if (el && rel.pares.length >= 3) descubrir('relacion', el);
    }
    function elegirLen(l, b) {
        if (!rel.dev) { $('[data-rel-res]').textContent = 'Primero elige un desarrollador.'; return; }
        if (!rel.pares.some(([d, x]) => d === rel.dev && x === l)) rel.pares.push([rel.dev, l]);
        rel.dev = null; pintarRel(b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál es la unión de A = {1, 2, 3} y B = {3, 4, 5}?", "opciones": ["{3}", "{1, 2, 3, 4, 5}", "{1, 2, 4, 5}"], "correcta": 1, "bien": "¡Correcto! Todos los elementos, sin repetir el 3.", "mal": "La unión junta todos los elementos sin repetir.", "objetivo": "o2"}, {"pregunta": "¿Cuál es la intersección de A = {maíz, arroz} y B = {arroz, yuca}?", "opciones": ["{maíz, arroz, yuca}", "{maíz, yuca}", "{arroz}"], "correcta": 2, "bien": "¡Correcto! El arroz es el único cultivo que está en los dos.", "mal": "Busca lo que tienen en común los dos conjuntos.", "objetivo": "o4"}, {"pregunta": "La operación que encuentra los elementos que están en A pero NO en B se llama:", "opciones": ["Unión", "Diferencia", "Complemento"], "correcta": 1, "bien": "¡Correcto! Es la diferencia A − B.", "mal": "Lo que está en A y no en B es la diferencia.", "objetivo": "o2"}, {"pregunta": "Si U = {Flexbox, Grid, WebP, AVIF} y un navegador soporta {Flexbox, Grid, WebP}, ¿cuál es el complemento del conjunto soportado?", "opciones": ["{AVIF}", "{Flexbox, Grid, WebP}", "{ } (vacío)"], "correcta": 0, "bien": "¡Correcto! AVIF es lo único de U que no soporta.", "mal": "El complemento es lo de U que no está en el conjunto.", "objetivo": "o2"}, {"pregunta": "En la relación R = {(Ana, JavaScript), (Luis, Python), (Marta, Java)}, ¿cómo se representa cada conexión?", "opciones": ["Como la unión de los dos conjuntos", "Como un par ordenado (desarrollador, lenguaje)", "Como la intersección de los dos conjuntos"], "correcta": 1, "bien": "¡Correcto! Cada conexión es un par ordenado.", "mal": "Una relación se escribe como un conjunto de pares ordenados.", "objetivo": "o3"}, {"pregunta": "Con A = {1, 2, 3, 4, 5}, B = {2, 4, 6, 8, 10} y la relación «b es múltiplo de a», ¿qué par NO pertenece a R?", "opciones": ["(2, 8)", "(3, 4)", "(5, 10)"], "correcta": 1, "bien": "¡Correcto! 4 no es múltiplo de 3.", "mal": "Revisa si el segundo número es múltiplo del primero.", "objetivo": "o3"}, {"pregunta": "Una tienda quiere los clientes que compraron en línea Y también en la tienda física. ¿Con qué operación lo modela?", "opciones": ["Intersección", "Unión", "Complemento"], "correcta": 0, "bien": "¡Correcto! Deben estar en los dos conjuntos.", "mal": "«Y también» exige pertenecer a ambos conjuntos.", "objetivo": "o1"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.op) return verOp(b.dataset.op, b);
        if (b.dataset.dev) { rel.dev = b.dataset.dev; return pintarRel(null); }
        if (b.dataset.len) return elegirLen(b.dataset.len, b);
        if (b.dataset.relEjemplo !== undefined) { rel.pares = [["Ana", "JavaScript"], ["Luis", "Python"], ["Marta", "Java"]]; rel.dev = null; return pintarRel(b); }
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); verOp("union", null); pintarRel(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya operas con conjuntos y relaciones." } }
    });
})();
