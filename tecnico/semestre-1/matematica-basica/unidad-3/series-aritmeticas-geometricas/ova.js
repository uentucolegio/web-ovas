/* =========================================================
   OVA «Series aritméticas y geométricas» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-series-aritmeticas-geometricas-v1',
        xpMax: 150,
        descubrimientos: ["tipos", "barras", "aritmetica", "geometrica", "trafico"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {}, "pasos": {"aritmetica": {"pasos": [{"t": "1 · La fórmula", "x": "Para sumar los primeros n términos:", "e": "Sₙ = n(a₁ + aₙ) / 2\nSₙ: suma · a₁: primer término\naₙ: último término · n: cantidad", "c": "La fórmula"}, {"t": "2 · Por qué funciona", "x": "Si emparejas el primero con el último, el segundo con el penúltimo…, todos los pares suman lo mismo.", "e": "120 + 270 = 390\n170 + 220 = 390", "c": "Por qué funciona"}, {"t": "3 · Identificar", "x": "Cuatro sprints de tráfico: 120, 170, 220, 270.", "e": "a₁ = 120 · aₙ = 270 · n = 4", "c": "Identificar"}, {"t": "4 · Reemplazar", "x": "Se cuantifican las visitas del release completo sin sumar a mano.", "e": "S₄ = 4(120 + 270) / 2\n   = 4 · 390 / 2 = 780 usuarios", "c": "Reemplazar"}], "desc": "aritmetica"}, "geometrica": {"pasos": [{"t": "1 · La fórmula", "x": "Para una razón r distinta de 1:", "e": "Sₙ = a₁(1 − rⁿ) / (1 − r)", "c": "La fórmula"}, {"t": "2 · Identificar", "x": "En cada ciclo, un componente agrega el doble de tarjetas nuevas que en el anterior: 2, 4, 8, 16. Queremos el total tras cuatro ciclos.", "e": "a₁ = 2 · r = 2 · n = 4", "c": "Identificar"}, {"t": "3 · Reemplazar", "x": "Cuidado con los signos: numerador y denominador son negativos.", "e": "S₄ = 2(1 − 2⁴) / (1 − 2)\n   = 2(−15) / (−1) = 30 tarjetas", "c": "Reemplazar"}, {"t": "4 · Comprobar", "x": "El resultado coincide con la suma directa.", "e": "2 + 4 + 8 + 16 = 30  ✓", "c": "Comprobar"}], "desc": "geometrica"}}, "pestanas": {}, "retos": {"tipos": {"tras": true, "q": "¿Cómo crece 5, 15, 45, 135, …?", "ops": [["Geométrica, con r = 3", true, "¡Bien! Cada término es el anterior por 3."], ["Aritmética, con d = 10", false, "5 + 10 = 15, pero 15 + 10 = 25, no 45."], ["Geométrica, con r = 10", false, "5 · 10 = 50. Divide un término entre el anterior: 15 ÷ 5."]], "desc": "tipos"}, "aritmetica": {"tras": true, "q": "Usa la fórmula: ¿cuánto suma 3 + 5 + 7 + 9 + 11?", "ops": [["35", true, "¡Bien! S₅ = 5(3 + 11)/2 = 70/2 = 35."], ["70", false, "Falta dividir entre 2."], ["14", false, "Esa es a₁ + aₙ. Falta multiplicar por n y dividir entre 2."]], "desc": "aritmetica"}, "geometrica": {"tras": true, "q": "Usa la fórmula: ¿cuánto suma 3 + 6 + 12 + 24?", "ops": [["45", true, "¡Bien! S₄ = 3(1 − 2⁴)/(1 − 2) = 3(−15)/(−1) = 45."], ["24", false, "Ese es el último término, no la suma."], ["48", false, "Ese sería el término siguiente. Usa a₁ = 3, r = 2 y n = 4."]], "desc": "geometrica"}, "trafico": {"q": "La página de una feria ganadera de Montería recibe <b>200, 240, 280 y 320</b> usuarios en sus primeras cuatro horas. ¿Cuántos usuarios acumula?", "ops": [ ["520", false, "Esa es solo la suma del primero y el último. Falta multiplicar por n y dividir entre 2."], ["1 040", true, "¡Bien! S₄ = 4(200 + 320)/2 = 1 040. Es aritmética con d = 40."], ["1 280", false, "Sería 4 · 320, como si todas las horas tuvieran el tráfico de la última."] ], "desc": "trafico"}}, "alternar": {"tipos": {"estados": [ ["Aritmética: se suma", "<p class=\"formula\">120, 170, 220, 270, …</p><ul class=\"lista-k\"><li>Un micrositio suma visitantes cada sprint: <b>de 50 en 50</b>.</li><li>La diferencia entre términos consecutivos es constante: <b>d = 50</b> (también se llama razón o diferencia común).</li><li>Modela crecimientos lineales: producción, ahorros periódicos, consumos constantes.</li></ul>"], ["Geométrica: se multiplica", "<p class=\"formula\">2, 4, 8, 16, …</p><ul class=\"lista-k\"><li>En cada ciclo, un componente agrega el <b>doble</b> de tarjetas nuevas que en el anterior.</li><li>Cada término es el anterior multiplicado por una cantidad fija: <b>r = 2</b> (la razón o factor común).</li><li>Modela crecimientos exponenciales: usuarios virales, nodos que se duplican, efectos que escalan cada frame.</li></ul>"] ], "desc": "tipos"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Distingues sumar de multiplicar.", "cats": [ ["a", "Aritmética"], ["g", "Geométrica"] ], "filas": [ ["5, 10, 15, 20, … (peticiones por iteración)", "a", "Se suma 5: d = 5.", "¿Se suma o se multiplica?"], ["1, 3, 9, 27, … (partículas por frame)", "g", "Se multiplica por 3: r = 3.", "¿Se suma o se multiplica?"], ["7, 11, 15, … (issues del backlog)", "a", "Se suma 4: d = 4.", "¿Cuánto cambia cada vez?"], ["1, 2, 4, 8, … (clics nuevos por segundo)", "g", "Se multiplica por 2: r = 2.", "¿Se suma o se multiplica?"], ["100, 50, 25, … (caché que se reduce a la mitad)", "g", "Se multiplica por 1/2: r = 1/2.", "Reducir a la mitad es multiplicar."] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Sumas series aritméticas con la fórmula.", "retos": [{"q": "Un script agrega 5 peticiones más por iteración: 5, 10, 15, 20, … ¿Cuál es la suma de los primeros <b>10</b> términos?", "r": ["275"], "pista": "a₁₀ = 50, así que S₁₀ = 10(5 + 50)/2."}, {"q": "El backlog crece 4 por sprint: 7, 11, 15, … ¿Cuál es el término <b>a₁₂</b>?", "r": ["51"], "pista": "a₁₂ = 7 + 11 · 4."}, {"q": "Con la misma serie, ¿cuánto vale <b>S₁₂</b>?", "r": ["348"], "pista": "S₁₂ = 12(7 + 51)/2."}], "explica": "275 · 51 · 348."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Sumas crecimientos multiplicativos.", "preguntas": [{"q": "En cada frame, una animación lanza el triple de partículas nuevas que en el anterior: 1, 3, 9, 27, … ¿Cuántas lanza en total en 5 frames?", "ops": [ ["121", "¡Bien! 1(1 − 3⁵)/(1 − 3) = (1 − 243)/(−2) = 121."], ["81", "Ese es el quinto término, no la suma."], ["243", "Ese es 3⁵. Falta aplicar la fórmula completa."] ]}, {"q": "Cada segundo, un botón recibe el doble de clics nuevos que en el anterior: 1, 2, 4, 8, … ¿Cuántos clics suma en 5 segundos?", "ops": [ ["31", "¡Bien! 1 + 2 + 4 + 8 + 16 = 31, o (1 − 2⁵)/(1 − 2) = 31."], ["16", "Esos son los clics del quinto segundo, no el total."], ["32", "Es 2⁵. Al aplicar la fórmula queda 2⁵ − 1."] ]}]}}};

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
        const p = new Plano($('[data-portada]', slide), { x0: 0, x1: 6, y0: 0, y1: 36, dx: 1, dy: 6, ex: 'n', ey: 'Sₙ' });
        [2, 4, 8, 16].forEach((v, i) => {
            const r = svgEl('rect', { x: p.sx(i + 1) - 18, width: 36, y: p.sy(v), height: p.sy(0) - p.sy(v), class: 'barra-ser' }, p.gc);
            if (MOVIMIENTO) registrar(gsap.from(r, { attr: { y: p.sy(0), height: 0 }, duration: .5, delay: .2 + i * .25 }));
        });
        registrar(aMano(p.rotulo('2 + 4 + 8 + 16 = 30', 0.3, 31, 'amarilla'), .6, 1.4));
    }

    /* ---------- Barras acumuladas ---------- */
    const ser = { modo: 'ari', a: 120, d: 50, r: 2, n: 4, vistos: new Set() };
    let pSer;
    const sup = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸' };
    const fmt = v => Math.round(v).toLocaleString('es-CO');
    function pintarSer(el) {
        const { modo, a, d, r, n } = ser, geo = modo === 'geo';
        const t = [...Array(n).keys()].map(k => geo ? a * r ** k : a + k * d), S = t.reduce((x, y) => x + y, 0);
        const ymax = Math.max(...t) * 1.15, paso = Math.pow(10, Math.floor(Math.log10(ymax))) / (ymax / Math.pow(10, Math.floor(Math.log10(ymax))) > 5 ? 0.5 : 1) / 2;
        const cfg = { x0: 0, x1: 9, y0: 0, y1: ymax, dx: 1, dy: paso, ex: 'n', ey: 'aₙ' };
        if (!pSer) pSer = new Plano($('[data-plano="ser"]'), cfg); else pSer.configurar(cfg);
        t.forEach((v, k) => {
            svgEl('rect', { x: pSer.sx(k + 1) - 16, width: 32, y: pSer.sy(v), height: pSer.sy(0) - pSer.sy(v), class: 'barra-ser' }, pSer.gc);
        });
        $$('[data-solo]').forEach(l => { l.style.display = l.dataset.solo === modo ? '' : 'none'; });
        ['a', 'd', 'r', 'n'].forEach(k => { $(`[data-ser-out="${k}"]`).textContent = ser[k]; });
        $$('[data-modo-ser]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modoSer === modo)));
        const lista = n <= 5 ? t.map(fmt).join(' + ') : `${t.slice(0, 3).map(fmt).join(' + ')} + … + ${fmt(t[n - 1])}`;
        $('[data-ser-terminos]').innerHTML = `${lista} = <b>${fmt(S)}</b>`;
        $('[data-ser-res]').innerHTML = geo
            ? `S${n === 8 ? '₈' : ['', '', '₂', '₃', '₄', '₅', '₆', '₇'][n]} = ${a}(1 − ${r}${sup[n]})/(1 − ${r}) = ${fmt(S)}`
            : `S${n === 8 ? '₈' : ['', '', '₂', '₃', '₄', '₅', '₆', '₇'][n]} = ${n}(${a} + ${fmt(t[n - 1])})/2 = ${fmt(S)}`;
        if (el) { ser.vistos.add(modo); if (ser.vistos.size === 2) descubrir('barras', el); }
    }
    function modoSer(m, b) {
        ser.modo = m;
        if (m === 'geo') { ser.a = 2; ser.r = 2; } else { ser.a = 120; ser.d = 50; }
        ser.n = 4;
        ['a', 'd', 'r', 'n'].forEach(k => { $(`[data-ser="${k}"]`).value = ser[k]; });
        $('[data-ser="a"]').max = m === 'geo' ? 5 : 200;
        pintarSer(b);
    }
    document.addEventListener('input', e => { if (e.target.dataset.ser) { ser[e.target.dataset.ser] = +e.target.value; pintarSer(null); } });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Qué describe mejor el término serie?", "opciones": ["La suma ordenada de los términos de una sucesión.", "Una lista de números aleatorios.", "Un número que depende del tiempo."], "correcta": 0, "bien": "¡Correcto! Una serie suma los términos de una sucesión.", "mal": "La sucesión es la lista; la serie es su suma.", "objetivo": "o1"}, {"pregunta": "En una serie aritmética, la razón o diferencia común corresponde a:", "opciones": ["La diferencia constante entre términos consecutivos.", "El producto entre el primer y el último término.", "El promedio de los n términos."], "correcta": 0, "bien": "¡Correcto! Es lo que se suma para pasar de un término al siguiente.", "mal": "Fíjate en lo que cambia de un término al siguiente.", "objetivo": "o1"}, {"pregunta": "¿Qué fórmula utilizas para sumar una serie geométrica con r ≠ 1?", "opciones": ["Sₙ = a₁(1 − rⁿ)/(1 − r)", "Sₙ = n(a₁ + aₙ)/2", "Sₙ = a₁ · r · n"], "correcta": 0, "bien": "¡Correcto! Es la fórmula de la serie geométrica.", "mal": "La fórmula con n(a₁ + aₙ)/2 es la de la serie aritmética.", "objetivo": "o3"}, {"pregunta": "En el ejemplo del componente que en cada ciclo agrega el doble de tarjetas nuevas, la razón r representa:", "opciones": ["El factor por el que se multiplica el número de tarjetas nuevas en cada ciclo.", "El total de tarjetas renderizadas al final.", "El promedio de tarjetas por ciclo."], "correcta": 0, "bien": "¡Correcto! r = 2 porque se duplican.", "mal": "La razón es el factor que multiplica a cada término.", "objetivo": "o3"}, {"pregunta": "Un micrositio recibe 120, 170, 220 y 270 visitas en 4 sprints. Usando Sₙ = n(a₁ + aₙ)/2, ¿cuántas visitas acumula?", "opciones": ["390 visitas.", "1 560 visitas.", "780 visitas."], "correcta": 2, "bien": "¡Correcto! 4(120 + 270)/2 = 780.", "mal": "Reemplaza n = 4, a₁ = 120 y aₙ = 270, y no olvides dividir entre 2.", "objetivo": "o2"}, {"pregunta": "Una campaña recibe 2 registros nuevos la primera hora y cada hora recibe el doble que la anterior: 2, 4, 8, 16, 32. ¿Cuántos registros nuevos suma en total?", "opciones": ["62", "32", "64"], "correcta": 0, "bien": "¡Correcto! 2(1 − 2⁵)/(1 − 2) = 62.", "mal": "Aplica Sₙ = a₁(1 − rⁿ)/(1 − r) con a₁ = 2, r = 2 y n = 5.", "objetivo": "o3"}, {"pregunta": "La página de una feria ganadera de Montería recibe 200, 240, 280 y 320 usuarios en sus primeras horas. ¿Qué representa la serie 200 + 240 + 280 + 320?", "opciones": ["El tráfico total acumulado", "El tráfico de la última hora", "El promedio de visitas"], "correcta": 0, "bien": "¡Correcto! La serie acumula el tráfico: 1 040 usuarios.", "mal": "Sumar los términos da el total acumulado.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.modoSer) return modoSer(b.dataset.modoSer, b);
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarSer(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya sumas series aritméticas y geométricas." } }
    });
})();
