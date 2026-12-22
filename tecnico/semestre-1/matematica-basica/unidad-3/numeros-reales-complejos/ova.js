/* =========================================================
   OVA «Propiedades de los números reales y complejos» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-numeros-reales-complejos-v1',
        xpMax: 150,
        descubrimientos: ["recta", "propiedades", "carrito", "plano", "operaciones"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"propiedades": {"items": [ ["refresh-cw", "Clausura", "Al sumar, restar, multiplicar o dividir (excepto entre cero) dos reales se obtiene otro real. <b>4 + 7 = 11</b>; √2 × 3 = 3√2."], ["arrow-left-right", "Conmutativa", "El orden no altera el resultado: a + b = b + a y a × b = b × a. <b>3 + 5 = 5 + 3</b>."], ["layers", "Asociativa", "Agrupar de otra forma no cambia la suma ni el producto. <b>(2 + 3) + 4 = 2 + (3 + 4) = 9</b>."], ["shuffle", "Distributiva", "a(b + c) = ab + ac. <b>2 × (3 + 4) = 2 × 3 + 2 × 4 = 14</b>."], ["target", "Elemento neutro", "El 0 no altera la suma y el 1 no altera el producto. <b>6 + 0 = 6</b>; 9 × 1 = 9."], ["rotate-ccw", "Elemento inverso", "Cada número tiene un opuesto (−a) y, si a ≠ 0, un recíproco (1/a). <b>4 + (−4) = 0</b>; 5 × (1/5) = 1."] ], "desc": "propiedades", "nota": false, "pista": null}}, "pasos": {"operaciones": {"pasos": [{"t": "1 · Suma", "x": "Se suman las partes reales por un lado y las imaginarias por otro.", "e": "(2 + 3i) + (4 − i)\n= (2 + 4) + (3i − i)\n= 6 + 2i", "c": "Suma"}, {"t": "2 · Multiplicar", "x": "Aplica la distributiva: cada término por cada término.", "e": "(1 + 2i)(3 − i)\n= 3 − i + 6i − 2i²", "c": "Multiplicar"}, {"t": "3 · Usar i² = −1", "x": "Reemplaza i² por −1 y agrupa.", "e": "= 3 + 5i − 2(−1)\n= 3 + 5i + 2 = 5 + 5i", "c": "Usar i² = −1"}, {"t": "4 · Conjugado", "x": "Cambia el signo de la parte imaginaria. Sirve para dividir.", "e": "4 + 3i  →  4 − 3i", "c": "Conjugado"}, {"t": "5 · Módulo", "x": "Es la distancia al origen en el plano complejo (teorema de Pitágoras).", "e": "|3 + 4i| = √(3² + 4²) = √25 = 5", "c": "Módulo"}], "desc": "operaciones"}}, "pestanas": {}, "retos": {"propiedades": {"tras": true, "q": "Para sumar 25 + 48 + 75 conviene hacer primero 25 + 75. ¿Qué propiedades lo permiten?", "ops": [["Conmutativa y asociativa", true, "¡Bien! Cambias el orden y agrupas distinto: (25 + 75) + 48 = 148."], ["Distributiva y clausura", false, "La distributiva reparte una multiplicación, y aquí solo hay sumas."], ["Elemento neutro e inverso", false, "Esas usan el 0, el 1, el opuesto o el recíproco, y aquí no aparecen."]], "desc": "propiedades"}, "operaciones": {"tras": true, "q": "¿Cuánto es (2 + i)(2 − i)?", "ops": [["5", true, "¡Bien! 4 − 2i + 2i − i² = 4 + 1 = 5. Un complejo por su conjugado da un real."], ["3", false, "Queda 4 − i². Como i² = −1, es 4 + 1."], ["4 − i", false, "Distribuye cada término por cada término y usa i² = −1."]], "desc": "operaciones"}, "carrito": {"q": "Una tienda en línea de Montería calcula el total de un carrito: hace <b>3 × (2000 + 500)</b> como <b>3 × 2000 + 3 × 500</b>. ¿Qué propiedad usa?", "ops": [ ["Conmutativa", false, "La conmutativa cambia el orden (a × b = b × a); aquí se reparte una multiplicación."], ["Distributiva", true, "¡Bien! Multiplica el 3 por cada término de la suma: 6000 + 1500 = 7500, igual que 3 × 2500."], ["Elemento neutro", false, "El neutro es sumar 0 o multiplicar por 1, y aquí no aparece."] ], "desc": "carrito"}}, "alternar": {}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Ubicas cada número en su conjunto.", "cats": [ ["n", "Natural"], ["z", "Entero"], ["q", "Racional"], ["i", "Irracional"], ["c", "Complejo"] ], "filas": [ ["√2", "i", "Decimal infinito que no se repite.", "¿Su decimal se repite?"], ["−5,5", "q", "Es −11/2: una fracción.", "¿Se puede escribir como fracción?"], ["4 + 3i", "c", "Tiene parte imaginaria (3i).", "¿Tiene parte imaginaria?"], ["−7", "z", "Negativo y sin decimales.", "¿Sirve para contar?"], ["25", "n", "Sirve para contar: 25 tareas pendientes.", "¿Sirve para contar?"] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Operas con números complejos.", "teclado": "text", "retos": [{"q": "(2 + 3i) + (4 − i)", "r": ["6+2i"], "pista": "Suma reales con reales e imaginarios con imaginarios."}, {"q": "(1 + 2i)(3 − i)", "r": ["5+5i"], "pista": "Distribuye y recuerda que i² = −1."}, {"q": "|3 + 4i|", "r": ["5"], "pista": "√(3² + 4²)"}], "explica": "6 + 2i · 5 + 5i · 5."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Aplicas las propiedades de los reales.", "preguntas": [{"q": "¿Qué propiedad garantiza que 4 + 7 siempre da un número real?", "ops": [ ["Clausura", "¡Bien! Operar dos reales da otro real."], ["Conmutativa", "La conmutativa habla del orden, no del tipo de resultado."], ["Elemento inverso", "El inverso es el número que anula a otro."] ]}, {"q": "¿Cuál es el inverso multiplicativo de 5?", "ops": [ ["1/5, porque 5 × (1/5) = 1", "¡Bien! El recíproco multiplicado da el neutro, 1."], ["−5, porque 5 + (−5) = 0", "Ese es el inverso aditivo (el opuesto)."], ["0, porque 5 × 0 = 0", "El resultado debe ser 1, el neutro de la multiplicación."] ]}]}}};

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
            if (m.tipo === 'numeros') c.innerHTML = `<div class="retos-pizarra">${m.retos.map((r, k) => `<label class="reto-tiza"><span class="reto-num">${k + 1}</span><span>${r.q}</span><input type="text" inputmode="${m.teclado || 'decimal'}" autocomplete="off" data-num="${id}|${k}" aria-label="Respuesta del reto ${k + 1}"></label>`).join('')}</div>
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


    function portadaPizarra(slide) {
        const p = portadaCurvas(slide, { x0: -1, x1: 5, y0: -1, y1: 5, dx: 1, dy: 1, ex: 'real', ey: 'imag' },
            [ [x => 4 * x / 3, 'amarilla', [0, 3], '|z| = 5', 0.5, 3.3] ], [ [3, 4, 'rosa', 'z = 3 + 4i'] ]);
        registrar(dibujar(p.segmento(3, 0, 3, 4, 'guia'), .6, 1.6));
    }

    /* ---------- Recta numérica y conjuntos ---------- */
    const NUMS = {
        '5': ['5', ['N', 'Z', 'Q', 'R'], 'Sirve para contar: 5 tareas pendientes. Es natural y, por eso, también entero, racional y real.'],
        '-7': ['−7', ['Z', 'Q', 'R'], 'Los enteros agregan el cero y los negativos: −7 °C. No es natural.'],
        '0.75': ['3/4', ['Q', 'R'], 'Es una fracción (0,75): 3/4 de batería. Racional, pero no entero.'],
        '-5.5': ['−5,5', ['Q', 'R'], 'Un decimal finito es racional: −5,5 = −11/2.'],
        '1.4142': ['√2', ['I', 'R'], '√2 = 1,41421356… es un decimal infinito que no se repite: irracional.'],
        '3.1416': ['π', ['I', 'R'], 'π = 3,14159265… tampoco se repite: es irracional, pero es real.'],
    };
    const CONJ = [ ['N', 'ℕ naturales'], ['Z', 'ℤ enteros'], ['Q', 'ℚ racionales'], ['I', 'irracionales'], ['R', 'ℝ reales'] ];
    const recta = { vistos: new Set() };
    function pintarRecta(k, el) {
        const svg = $('[data-recta]');
        if (!recta.g) {
            const sx = x => 40 + (x + 8) * 27.5;
            recta.sx = sx;
            svgEl('line', { x1: 24, x2: 500, y1: 200, y2: 200, class: 'eje' }, svg);
            for (let x = -8; x <= 8; x++) {
                svgEl('line', { x1: sx(x), x2: sx(x), y1: 192, y2: 208, class: 'eje' }, svg);
                if (x % 2 === 0) svgEl('text', { x: sx(x), y: 236, 'text-anchor': 'middle', class: 'marca' }, svg).textContent = x < 0 ? '−' + (-x) : x;
            }
            svgEl('text', { x: 260, y: 60, 'text-anchor': 'middle', class: 'rotulo amarilla' }, svg).textContent = 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ';
            recta.g = svgEl('g', {}, svg);
        }
        if (!k) return;
        recta.vistos.add(k);
        recta.g.innerHTML = '';
        recta.vistos.forEach(v => {
            const x = recta.sx(+v), actual = v === k;
            svgEl('circle', { cx: x, cy: 200, r: actual ? 9 : 6, class: 'punto ' + (actual ? 'rosa' : 'tiza') }, recta.g);
            if (actual) svgEl('text', { x, y: 160, 'text-anchor': 'middle', class: 'rotulo rosa' }, recta.g).textContent = NUMS[v][0];
        });
        const [, cs, txt] = NUMS[k];
        $('[data-conj]').innerHTML = CONJ.map(([c, n]) => `<span class="${cs.includes(c) ? 'si' : ''}">${cs.includes(c) ? '✓' : '✗'} ${n}</span>`).join('');
        $('[data-conj-txt]').innerHTML = txt;
        $$('[data-num-r]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.numR === k)));
        if (el && recta.vistos.size >= 4) descubrir('recta', el);
    }

    /* ---------- Plano complejo ---------- */
    const z = { a: 3, b: 4, movidos: new Set() };
    let pZ;
    function pintarZ(el) {
        if (!pZ) {
            pZ = new Plano($('[data-plano="z"]'), { x0: -6, x1: 6, y0: -6, y1: 6, dx: 2, dy: 2, ex: 'real', ey: 'imag' });
            z.vec = pZ.segmento(0, 0, z.a, z.b, 'amarilla'); z.conj = pZ.segmento(0, 0, z.a, -z.b, 'guia');
            z.pc = pZ.punto(z.a, -z.b, 'celeste', 6); z.p = pZ.punto(z.a, z.b, 'rosa', 8);
            z.rot = pZ.rotulo('', z.a, z.b, 'rosa'); z.rotc = pZ.rotulo('', z.a, -z.b, 'celeste');
        }
        const { a, b } = z, m = Math.hypot(a, b), f = (a, b) => `${a < 0 ? '−' + (-a) : a} ${b < 0 ? '−' : '+'} ${Math.abs(b)}i`;
        z.vec.setAttribute('d', `M${pZ.sx(0)} ${pZ.sy(0)}L${pZ.sx(a)} ${pZ.sy(b)}`);
        z.conj.setAttribute('d', `M${pZ.sx(0)} ${pZ.sy(0)}L${pZ.sx(a)} ${pZ.sy(-b)}`);
        pZ.mover(z.p, a, b); pZ.mover(z.pc, a, -b);
        z.rot.textContent = 'z'; pZ.moverRotulo(z.rot, a, b, 10, -12);
        z.rotc.textContent = b ? 'z̄' : ''; pZ.moverRotulo(z.rotc, a, -b, 10, 24);
        ['a', 'b'].forEach(k => { $(`[data-z-out="${k}"]`).textContent = z[k]; });
        $('[data-z-res]').innerHTML = `z = ${f(a, b)} · z̄ = ${f(a, -b)} · |z| = ${numCo(m, 2)}`;
        $('[data-z-txt]').innerHTML = b === 0 ? 'Con <b>b = 0</b>, z queda sobre el eje horizontal: <b>es un número real</b>.' : `La parte imaginaria es <b>${b}</b>, así que z no es real. El conjugado z̄ es su reflejo en el eje real.`;
        if (el) { z.movidos.add(el.dataset.z); if (z.movidos.size === 2) descubrir('plano', el); }
    }
    document.addEventListener('input', e => { if (e.target.dataset.z) { z[e.target.dataset.z] = +e.target.value; pintarZ(e.target); } });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "Un decimal infinito que no se repite pertenece a:", "opciones": ["Los números irracionales.", "Los números naturales.", "Los números primos."], "correcta": 0, "bien": "¡Correcto! Como √2 o π.", "mal": "Si el decimal es infinito y no se repite, no se puede escribir como fracción.", "objetivo": "o1"}, {"pregunta": "¿Qué propiedad explica que (2 + 5) + 3 = 2 + (5 + 3)?", "opciones": ["Clausura.", "Asociativa.", "Distributiva."], "correcta": 1, "bien": "¡Correcto! Cambia la forma de agrupar.", "mal": "Fíjate en los paréntesis: cambia la agrupación.", "objetivo": "o2"}, {"pregunta": "¿Cuál es el resultado de (1 + 2i)(3 − i)?", "opciones": ["5 + 5i", "3 + 2i", "5 − 5i"], "correcta": 0, "bien": "¡Correcto! 3 − i + 6i − 2i² = 5 + 5i.", "mal": "Distribuye y usa i² = −1.", "objetivo": "o4"}, {"pregunta": "El conjugado de −2 + 7i es:", "opciones": ["−2 − 7i", "2 + 7i", "7 − 2i"], "correcta": 0, "bien": "¡Correcto! Solo cambia el signo de la parte imaginaria.", "mal": "El conjugado cambia el signo de la parte imaginaria.", "objetivo": "o4"}, {"pregunta": "¿A qué conjunto numérico pertenece −7 (por ejemplo, una temperatura de −7 °C)?", "opciones": ["A los números naturales.", "A los números enteros.", "A los números irracionales."], "correcta": 1, "bien": "¡Correcto! Los enteros incluyen los negativos.", "mal": "Los naturales no incluyen negativos.", "objetivo": "o1"}, {"pregunta": "En el número complejo z = 3 − 2i, ¿cuál es la parte imaginaria?", "opciones": ["3", "−2", "−2i²"], "correcta": 1, "bien": "¡Correcto! En z = a + bi, b = −2.", "mal": "La parte imaginaria es el número que acompaña a i.", "objetivo": "o3"}, {"pregunta": "¿Cuál de estos números complejos es también un número real?", "opciones": ["7 + 0i", "0 + 7i", "7 + 7i"], "correcta": 0, "bien": "¡Correcto! Si b = 0, z queda sobre el eje real.", "mal": "Un complejo es real cuando su parte imaginaria es 0.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.numR) return pintarRecta(b.dataset.numR, b);
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarRecta(null, null); pintarRecta("5", null); pintarZ(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya dominas los números reales y complejos." } }
    });
})();
