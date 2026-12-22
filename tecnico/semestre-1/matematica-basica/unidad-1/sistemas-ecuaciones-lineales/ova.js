/* =========================================================
   OVA «Sistemas de ecuaciones lineales» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-sistemas-ecuaciones-lineales-v1',
        xpMax: 150,
        descubrimientos: ["sistema", "grafico", "sustitucion", "igualacion", "soluciones"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {}, "pasos": {"sistema": {"pasos": [{"t": "1 · La idea", "x": "Un sistema es un conjunto de dos o más ecuaciones lineales que <b>comparten variables</b>. Resolverlo es encontrar los valores que hacen que <b>todas</b> se cumplan al mismo tiempo.", "c": "La idea"}, {"t": "2 · El caso", "x": "Un agricultor tiene <b>10 hectáreas</b> para sembrar maíz (x) y yuca (y). Una hectárea de maíz necesita 2 jornales y una de yuca 1 jornal, y solo tiene <b>16 jornales</b>.", "c": "El caso"}, {"t": "3 · Plantear", "x": "Cada condición es una ecuación, y las dos comparten x e y.", "e": "x +  y = 10   (hectáreas)\n2x + y = 16   (jornales)", "c": "Plantear"}, {"t": "4 · Resolver", "x": "Si a la segunda ecuación le restas la primera, la y desaparece. Este atajo se llama <b>método de reducción</b>.", "e": "(2x + y) − (x + y) = 16 − 10\nx = 6   →   6 + y = 10   →   y = 4", "c": "Resolver"}, {"t": "5 · Verificar", "x": "Debe sembrar 6 hectáreas de maíz y 4 de yuca: usa toda la tierra y todos los jornales.", "e": "6 + 4 = 10  ✓\n2 · 6 + 4 = 16  ✓", "c": "Verificar"}], "desc": "sistema"}, "sustitucion": {"pasos": [{"t": "1 · Despejar", "x": "Despeja una variable en una de las ecuaciones. En x + y = 6, la y queda sola restando x.", "e": "y = 6 − x", "c": "Despejar"}, {"t": "2 · Sustituir", "x": "Reemplaza esa expresión en la <b>otra</b> ecuación. Ahora solo queda una incógnita.", "e": "x − (6 − x) = 2", "c": "Sustituir"}, {"t": "3 · Resolver", "x": "Quita el paréntesis (cuidado con el signo) y despeja x.", "e": "x − 6 + x = 2  →  2x = 8  →  x = 4", "c": "Resolver"}, {"t": "4 · Hallar la otra", "x": "Con x = 4, vuelve al despeje del paso 1.", "e": "y = 6 − 4 = 2", "c": "Hallar la otra"}, {"t": "5 · Verificar", "x": "Comprueba en las dos ecuaciones originales: 4 gallinas y 2 patos.", "e": "4 + 2 = 6  ✓\n4 − 2 = 2  ✓", "c": "Verificar"}], "desc": "sustitucion"}, "igualacion": {"pasos": [{"t": "1 · Despejar dos veces", "x": "Despeja <b>la misma variable</b> en las dos ecuaciones.", "e": "x + y = 6  →  y = 6 − x\nx − y = 2  →  y = x − 2", "c": "Despejar dos veces"}, {"t": "2 · Igualar", "x": "Si las dos expresiones valen y, son iguales entre sí.", "e": "6 − x = x − 2", "c": "Igualar"}, {"t": "3 · Resolver", "x": "Pasa las x a un lado y los números al otro.", "e": "6 + 2 = x + x  →  8 = 2x  →  x = 4", "c": "Resolver"}, {"t": "4 · Hallar la otra", "x": "Reemplaza x = 4 en cualquiera de los despejes.", "e": "y = 4 − 2 = 2", "c": "Hallar la otra"}], "desc": "igualacion"}}, "pestanas": {}, "retos": {"sistema": {"q": "En la siembra, ¿sirve la pareja <b>(5, 5)</b>: 5 hectáreas de maíz y 5 de yuca?", "ops": [["No: cumple las hectáreas, pero no los jornales", true, "¡Bien! 5 + 5 = 10 ✓, pero 2 · 5 + 5 = 15, no 16. Tiene que cumplir las dos."], ["Sí: 5 + 5 = 10", false, "Falta revisar la segunda ecuación: 2 · 5 + 5 = 15."], ["No: no cumple ninguna", false, "Revisa la primera: 5 + 5 sí da 10."]], "desc": "sistema"}, "grafico": {"q": "¿Por qué <b>(5, 1)</b> no es la solución?", "ops": [["Está en x + y = 6, pero no en x − y = 2", true, "¡Bien! 5 + 1 = 6 ✓, pero 5 − 1 = 4. La solución está en las dos rectas."], ["No está en ninguna de las dos rectas", false, "Reemplaza en la primera: 5 + 1 = 6."], ["Sí es solución, porque 5 + 1 = 6", false, "Eso cumple una sola ecuación. Prueba la otra: 5 − 1."]], "desc": "grafico", "largas": true}, "sustitucion": {"q": "Si <b>y = 2x</b> y también <b>x + y = 12</b>, ¿qué queda al sustituir?", "ops": [["x + 2x = 12", true, "¡Bien! La y se cambia por 2x: 3x = 12, x = 4, y = 8."], ["2x + y = 12", false, "Debe quedar una sola incógnita: reemplaza la y."], ["x + 2 = 12", false, "y vale 2x, no 2."]], "desc": "sustitucion"}, "igualacion": {"q": "Si <b>y = 8 − x</b> y también <b>y = x + 2</b>, ¿cuánto vale x?", "ops": [["x = 3", true, "¡Bien! 8 − x = x + 2, luego 6 = 2x y x = 3."], ["x = 5", false, "Prueba: 8 − 5 = 3 y 5 + 2 = 7. No son iguales."], ["x = 10", false, "Prueba: 8 − 10 = −2 y 10 + 2 = 12. No son iguales."]], "desc": "igualacion"}, "soluciones": {"q": "¿Cuántas soluciones tiene <b>x + y = 4 · 3x + 3y = 12</b>?", "ops": [["Infinitas", true, "¡Bien! La segunda es la primera multiplicada por 3: es la misma recta."], ["Ninguna", false, "Divide la segunda entre 3 y compárala con la primera."], ["Una", false, "(3, 1) sirve, pero también (2, 2) y (4, 0)."]], "desc": "soluciones"}}, "alternar": {}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "numeros", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Resolviste los tres sistemas.", "retos": [{"q": "<b>x + y = 6 · x − y = 2.</b> Escribe x e y separados por coma (ejemplo: 3,2).", "r": ["4,2", "4;2", "x=4,y=2", "x=4;y=2"], "pista": "Suma las dos ecuaciones: 2x = 8."}, {"q": "<b>x + y = 10 · x − y = 2.</b> Por sustitución, ¿cuál es el valor de y?", "r": ["4"], "pista": "Despeja y = 10 − x y reemplázala en la segunda: x − (10 − x) = 2."}, {"q": "<b>x + y = 8 · x − y = 4.</b> ¿Cuál es el valor de x?", "r": ["6"], "pista": "Suma las dos ecuaciones: 2x = 12."}], "explica": "(4, 2) · y = 4 · x = 6."}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Anticipas las soluciones sin resolver.", "cats": [ ["una", "Una"], ["inf", "Infinitas"], ["nin", "Ninguna"] ], "filas": [ ["x + y = 5 · x − y = 1", "una", "Se cortan en (3, 2).", "¿Las rectas tienen la misma inclinación?"], ["x + y = 4 · x + y = 7", "nin", "Paralelas: x + y no puede valer 4 y 7 a la vez.", "¿Puede x + y valer dos cosas distintas?"], ["2x + 2y = 8 · x + y = 4", "inf", "La primera es la segunda multiplicada por 2: es la misma recta.", "Divide la primera entre 2."], ["y = 2x + 1 · y = 2x − 3", "nin", "Misma pendiente (2) y distinto corte: paralelas.", "Compara las pendientes y los cortes."], ["y = x · y = −x", "una", "Se cortan en el origen, (0, 0).", "¿Tienen la misma pendiente?"] ]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Planteas sistemas y eliges bien el método.", "preguntas": [{"q": "Una tienda vendió 12 dispositivos entre mouses ($20 mil) y teclados ($50 mil), y recibió $360 mil. ¿Qué sistema lo representa?", "ops": [ ["x + y = 12 · 20x + 50y = 360", "¡Bien! Una ecuación cuenta los dispositivos y la otra el dinero."], ["x + y = 360 · 20x + 50y = 12", "Están cruzados: 12 es la cantidad y 360 el dinero."], ["20x + 50y = 12 · x − y = 360", "La primera mezcla precios con cantidades."] ]}, {"q": "Para resolver y = 3x − 1 · 2x + y = 9, ¿qué método conviene más?", "ops": [ ["Sustitución: la y ya está despejada", "¡Bien! Reemplazas y en la segunda: 2x + 3x − 1 = 9, x = 2, y = 5."], ["Gráfico: es el único que sirve", "Todos sirven; aquí la sustitución es la más directa."], ["Ninguno: el sistema no tiene solución", "Las pendientes son distintas (3 y −2): hay una solución."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc abre, al completarse, el reto del mismo nombre:
       al responderlo bien se gana el descubrimiento.
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    /* El descubrimiento no se da por mirar: al terminar de explorar aparece una pregunta breve (K.retos) */
    function pedirComprobacion(id) {
        const c = $(`[data-reto="${id}"]`); if (!c || !c.hidden) return;
        c.hidden = false;
        animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
    }
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) pedirComprobacion(desc);
        return vistos[id].size;
    };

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
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops${r.largas ? ' largas' : ''}">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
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
        Object.entries(K.retos || {}).forEach(([id, r]) => pintarReto(id, r));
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


    function portadaPizarra(slide) {
        portadaCurvas(slide, { x0: 0, x1: 7, y0: -2, y1: 7, dx: 1, dy: 1 },
            [ [x => 6 - x, 'amarilla', [0, 7], 'x + y = 6', 0.3, 6.4], [x => x - 2, 'celeste', [0, 7], 'x − y = 2', 4.9, 3.6] ],
            [ [4, 2, 'rosa', '(4, 2)'] ]);
    }

    /* ---------- Método gráfico: el punto que está en las dos rectas ---------- */
    const graf = { x: 1, y: 1 };
    let pGraf;
    function pintarGraf(el) {
        if (!pGraf) {
            pGraf = new Plano($('[data-plano="graf"]'), { x0: 0, x1: 7, y0: -2, y1: 7, dx: 1, dy: 1, ex: 'gallinas', ey: 'patos' });
            graf.r1 = pGraf.curva(x => 6 - x, 'amarilla'); graf.r2 = pGraf.curva(x => x - 2, 'celeste');
            graf.p = pGraf.punto(graf.x, graf.y, 'rosa', 9);
        }
        const { x, y } = graf, a = x + y === 6, b = x - y === 2;
        pGraf.mover(graf.p, x, y);
        $('[data-graf-out="x"]').textContent = x; $('[data-graf-out="y"]').textContent = y;
        $('[data-graf-res]').innerHTML = `${x} + ${y} = ${x + y} ${a ? '✓' : '✗'} · ${x} − ${y} = ${x - y} ${b ? '✓' : '✗'}`;
        if (a && b && el) { $('[data-graf-res]').innerHTML += ' → <b>solución (4, 2)</b>'; pedirComprobacion('grafico'); }
    }
    function verCruce(b) {
        const t = { x: graf.x, y: graf.y };
        graf.x = 4; graf.y = 2; $('[data-graf="x"]').value = 4; $('[data-graf="y"]').value = 2;
        pintarGraf(b);
        if (MOVIMIENTO) registrar(gsap.to(t, { x: 4, y: 2, duration: .9, ease: 'power2.inOut', onUpdate: () => pGraf.mover(graf.p, t.x, t.y) }));
    }

    /* ---------- Una, infinitas o ninguna ---------- */
    const CASOS = {
        una: { f: ['x + y = 6', 'x − y = 2'], r: [x => 6 - x, x => x - 2], t: 'Las rectas <b>se cortan</b> en un punto: hay <b>una única solución</b>, (4, 2). El sistema es compatible determinado.' },
        infinitas: { f: ['x + y = 6', '2x + 2y = 12'], r: [x => 6 - x, x => 6 - x], t: 'La segunda es la primera multiplicada por 2: es <b>la misma recta</b>. Todos sus puntos sirven: <b>infinitas soluciones</b> (compatible indeterminado).' },
        ninguna: { f: ['x + y = 6', 'x + y = 3'], r: [x => 6 - x, x => 3 - x], t: 'Las rectas son <b>paralelas</b>: nunca se cruzan, así que <b>no hay solución</b> (incompatible). x + y no puede valer 6 y 3 a la vez.' },
    };
    const casosVistos = new Set();
    let pCasos;
    function verCaso(k, el) {
        if (!pCasos) pCasos = new Plano($('[data-plano="casos"]'), { x0: 0, x1: 7, y0: -2, y1: 7, dx: 1, dy: 1 });
        pCasos.configurar(pCasos.cfg);
        const c = CASOS[k];
        const a = pCasos.curva(c.r[0], 'amarilla'), b = pCasos.curva(c.r[1], k === 'infinitas' ? 'rosa' : 'celeste');
        if (k === 'infinitas') b.style.strokeDasharray = '10 10';
        if (k === 'una') pCasos.punto(4, 2, 'rosa', 9);
        if (el) { registrar(dibujar(a, .8)); registrar(dibujar(b, .8, .5)); }
        $$('[data-caso]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.caso === k)));
        $('[data-caso-formula]').innerHTML = `${c.f[0]} · ${c.f[1]}`;
        $('[data-caso-texto]').innerHTML = c.t;
        if (el) { casosVistos.add(k); if (casosVistos.size === 3) pedirComprobacion('soluciones'); }
    }

    document.addEventListener('input', e => {
        if (e.target.dataset.graf) { graf[e.target.dataset.graf] = +e.target.value; pintarGraf(e.target); }
    });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál es la solución del sistema x + y = 9, x − y = 3?", "opciones": ["x = 5, y = 4", "x = 6, y = 3", "x = 7, y = 2", "x = 3, y = 6"], "correcta": 1, "bien": "¡Correcto! 6 + 3 = 9 y 6 − 3 = 3: cumple las dos ecuaciones.", "mal": "Suma las dos ecuaciones: 2x = 12. Luego busca la y.", "objetivo": "o3"}, {"pregunta": "¿Qué indica que un sistema de ecuaciones lineales NO tiene solución?", "opciones": ["Las rectas se cruzan", "Las rectas son coincidentes", "Las rectas son paralelas", "Las rectas forman un ángulo recto"], "correcta": 2, "bien": "¡Bien! Si las rectas son paralelas, el sistema no tiene solución.", "mal": "Un sistema no tiene solución si las rectas son paralelas: nunca se cruzan.", "objetivo": "o1"}, {"pregunta": "¿Cuál es el primer paso del método de sustitución?", "opciones": ["Sumar las ecuaciones", "Despejar una variable en una ecuación", "Multiplicar ambas ecuaciones", "Igualar las variables"], "correcta": 1, "bien": "¡Exacto! El primer paso es despejar una variable en una ecuación.", "mal": "El primer paso es despejar una variable en una ecuación.", "objetivo": "o3"}, {"pregunta": "Si al resolver un sistema por el método gráfico las rectas coinciden, el sistema tiene:", "opciones": ["Una única solución", "Infinitas soluciones", "Ninguna solución", "Dos soluciones"], "correcta": 1, "bien": "¡Muy bien! Si las rectas coinciden, hay infinitas soluciones.", "mal": "Si las rectas coinciden, todos sus puntos son solución: hay infinitas.", "objetivo": "o3"}, {"pregunta": "Tienes y = 2x + 1 y 3x + y = 16. ¿Qué método conviene más y por qué?", "opciones": ["Igualación, porque las dos ecuaciones ya tienen la y despejada", "Sustitución, porque la y ya está despejada en una ecuación", "Gráfico, porque es el único que da el valor exacto", "Ninguno, porque las rectas son paralelas"], "correcta": 1, "bien": "¡Exacto! Reemplazas la y: 3x + 2x + 1 = 16, x = 3, y = 7.", "mal": "Fíjate en qué ecuación tiene una variable sola y compara las pendientes (2 y −3).", "objetivo": "o5"}, {"pregunta": "Don Pedro tiene 6 aves entre gallinas (x) y patos (y), y 2 gallinas más que patos. ¿Qué sistema lo representa?", "opciones": ["x + y = 6 y x − y = 2", "x + y = 2 y x − y = 6", "x · y = 6 y x + y = 2", "x − y = 6 y x + y = 2"], "correcta": 0, "bien": "¡Correcto! Una ecuación cuenta las aves y la otra compara gallinas con patos.", "mal": "El total de aves es x + y; «2 gallinas más que patos» es x − y = 2.", "objetivo": "o2"}, {"pregunta": "Una app reparte 50 pedidos entre dos tipos de repartidores con límites de tiempo distintos. ¿Por qué conviene un sistema de ecuaciones?", "opciones": ["Porque hay varias incógnitas que deben cumplir varias condiciones al mismo tiempo", "Porque así no hace falta verificar la respuesta", "Porque un sistema siempre tiene infinitas soluciones", "Porque elimina una de las condiciones"], "correcta": 0, "bien": "¡Exacto! Cada condición es una ecuación, y la solución debe cumplirlas todas a la vez.", "mal": "Un sistema reúne varias condiciones que comparten incógnitas.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.grafVer !== undefined) return verCruce(b);
        if (b.dataset.caso) return verCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarGraf(null); verCaso("una", null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya resuelves sistemas de ecuaciones lineales." } }
    });
})();
