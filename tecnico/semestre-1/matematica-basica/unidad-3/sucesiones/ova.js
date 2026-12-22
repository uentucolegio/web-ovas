/* =========================================================
   OVA «Sucesiones matemáticas» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-sucesiones-v1',
        xpMax: 150,
        descubrimientos: ["notacion", "formas", "graficador", "formulas", "fibonacci"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"notacion": {"items": [ ["hash", "Términos: aₙ", "Cada valor de la lista: a₁, a₂, a₃, … Así se modela desde la latencia de cada despliegue hasta los hilos abiertos en un worker."], ["list-ordered", "Índice: n", "Indica la posición: 1.º deploy, 2.º sprint, n-ésimo cambio en producción. Siempre es un número natural."], ["sigma", "Término general", "La regla que genera todos los términos. Ejemplo: <b>aₙ = 2n</b> da los pares 2, 4, 6, …"] ], "desc": "notacion", "nota": false, "pista": null}, "limites": {"items": [ ["list-ordered", "Finita", "Tiene un último término. Ejemplo: las visitas de los 7 días de una semana."], ["repeat", "Infinita", "Sigue sin fin; se escribe con puntos suspensivos: <b>2, 4, 6, 8, …</b>"], ["ruler", "Acotada", "Todos sus términos quedan entre dos números fijos: <b>64, 32, 16, 8, …</b> está siempre entre 0 y 64."] ], "desc": "limites", "nota": false, "pista": null}}, "pasos": {"formulas": {"pasos": [{"t": "1 · Aritmética", "x": "Se suma una diferencia común d. Es el equivalente discreto de una recta: d funciona como la pendiente m en y = mx + b.", "e": "aₙ = a₁ + (n − 1)d", "c": "Aritmética"}, {"t": "2 · Una API", "x": "La API de una cooperativa ganadera de Córdoba procesa 10k peticiones (10 000) la primera semana, 15k la segunda, 20k la tercera… ¿Cuántas en la semana 12?", "e": "a₁ = 10 (en miles) · d = 5\na₁₂ = 10 + (12 − 1) · 5 = 65  →  65k", "c": "Una API"}, {"t": "3 · Geométrica", "x": "Se multiplica por una razón r. Si |r| &gt; 1, el tamaño de los términos crece; si |r| &lt; 1, tienden a 0; si r &lt; 0, alternan de signo.", "e": "aₙ = a₁ · rⁿ⁻¹", "c": "Geométrica"}, {"t": "4 · Microfrontends", "x": "Cada iteración duplica las tarjetas renderizadas: 2, 4, 8, 16, … ¿Cuántas en la sexta?", "e": "a₁ = 2 · r = 2\na₆ = 2 · 2⁵ = 64 tarjetas", "c": "Microfrontends"}, {"t": "5 · Desde cualquier término", "x": "Si conoces aₖ, no necesitas a₁: salta (n − k) veces.", "e": "aₙ = aₖ + (n − k)d\naₙ = aₖ · rⁿ⁻ᵏ", "c": "Desde cualquier término"}], "desc": "formulas"}}, "pestanas": {}, "retos": {"notacion": {"tras": true, "q": "En la sucesión 3, 6, 9, 12, …, ¿cuánto vale a₄ y qué indica el 4?", "ops": [["a₄ = 12; el 4 es la posición", true, "¡Bien! El índice dice el lugar y a₄ es el valor que está en ese lugar."], ["a₄ = 4; el 4 es el valor", false, "El 4 es el índice. Busca el cuarto valor de la lista."], ["a₄ = 12; el 4 es lo que se suma", false, "El valor es ese, pero aquí se suma 3. El 4 indica el lugar."]], "desc": "notacion"}, "formas": {"tras": true, "q": "¿Cuál de estas definiciones es <b>recursiva</b>?", "ops": [["a₁ = 5; aₙ = aₙ₋₁ + 3", true, "¡Bien! Cada término sale del anterior y hay una condición inicial."], ["aₙ = 3n + 2", false, "Da aₙ directamente a partir de n: es explícita."], ["aₙ = 5 · 2ⁿ", false, "Solo depende de n, no del término anterior: es explícita."]], "desc": "formas"}, "limites": {"tras": true, "q": "La sucesión 1, 2, 3, 4, … sigue sin fin. ¿Está acotada?", "ops": [["No: crece más que cualquier número", true, "¡Bien! Es infinita y no está acotada: ningún número queda por encima de todos sus términos."], ["Sí: empieza en 1", false, "El 1 es un tope por debajo, pero también hace falta uno por encima."], ["Sí: toda sucesión infinita lo está", false, "Son ideas distintas: 1, −1, 1, −1, … es infinita y acotada; esta crece sin tope."]]}, "formulas": {"tras": true, "q": "Con a₁ = 4 y d = 3, ¿cuánto vale a₁₀?", "ops": [["31", true, "¡Bien! a₁₀ = 4 + (10 − 1) · 3 = 31."], ["34", false, "De a₁ a a₁₀ hay 9 saltos, no 10."], ["30", false, "Eso es 10 · 3. Usa a₁ + (n − 1)d."]], "desc": "formulas"}, "fibonacci": {"tras": true, "q": "Si F₉ = 34 y F₁₀ = 55, ¿cuánto vale F₁₁?", "ops": [["89", true, "¡Bien! 34 + 55 = 89."], ["110", false, "Eso es duplicar 55. Se suman los dos anteriores."], ["21", false, "Restaste: ese es F₈. Para avanzar se suman los dos anteriores."]], "desc": "fibonacci"}}, "alternar": {"formas": {"estados": [ ["Explícita", "<p class=\"formula\">aₙ = 2n</p><ul class=\"lista-k\"><li>Da <b>aₙ directamente</b> como función de n.</li><li>Ideal para calcular posiciones lejanas sin recorrer la lista: a₁₀₀ = 200 al instante, como acceder a un elemento de un arreglo por su índice.</li></ul>"], ["Recursiva", "<p class=\"formula\">a₁ = 2 · aₙ = aₙ₋₁ + 2</p><ul class=\"lista-k\"><li>Define cada término <b>a partir de los anteriores</b>, con una condición inicial.</li><li>Útil cuando el comportamiento depende del historial. Para llegar a a₁₀₀ hay que pasar por los 99 anteriores.</li></ul>"] ], "desc": "formas"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Clasificas sucesiones por su comportamiento.", "cats": [ ["c", "Creciente"], ["d", "Decreciente"], ["k", "Constante"], ["a", "Alternante"] ], "filas": [ ["2, 4, 6, 8, … (números pares)", "c", "Cada término es mayor que el anterior.", "¿Sube o baja?"], ["5, 5, 5, 5, … (un cron que siempre dispara 5 workers)", "k", "Todos los términos son iguales.", "¿Cambia algo?"], ["1, −1, 1, −1, … (oscilación de un sensor)", "a", "El signo cambia en cada término.", "Mira los signos."], ["100, 90, 80, 70, … (tráfico que cae)", "d", "Cada término es menor: d = −10.", "¿Sube o baja?"], ["64, 32, 16, 8, … (r = 1/2)", "d", "Se divide entre 2: tiende a 0.", "¿Sube o baja?"] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Calculas términos con su fórmula.", "teclado": "text", "retos": [{"q": "El tiempo de respuesta crece 30 ms cada sprint: 120, 150, 180, … ¿Cuál es <b>a₁₀</b>?", "r": ["390", "390ms"], "pista": "a₁₀ = 120 + 9 · 30."}, {"q": "Unos pods se duplican cada iteración: 2, 4, 8, 16, … ¿Cuántos hay en la iteración <b>6</b>?", "r": ["64"], "pista": "a₆ = 2 · 2⁵."}, {"q": "Con a₁ = 5 y aₙ = 2aₙ₋₁ − 1, escribe los primeros cinco términos separados por comas.", "r": ["5,9,17,33,65"], "pista": "a₂ = 2 · 5 − 1 = 9. Sigue igual."}], "explica": "390 · 64 · 5, 9, 17, 33, 65."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Reconstruyes sucesiones a partir de pocos datos.", "preguntas": [{"q": "En una progresión aritmética, a₄ = 42 y a₉ = 87. ¿Cuál es el término general?", "ops": [ ["aₙ = 9n + 6", "¡Bien! d = (87 − 42)/5 = 9, a₁ = 42 − 3 · 9 = 15, y aₙ = 15 + (n − 1) · 9 = 9n + 6."], ["aₙ = 45n", "De a₄ a a₉ hay 5 saltos: d = 45/5 = 9, no 45."], ["aₙ = 9n", "Con aₙ = 9n, a₄ sería 36, no 42."] ]}, {"q": "En Fibonacci, si dos términos seguidos son 8 y 13, ¿cuál es el siguiente?", "ops": [ ["21", "¡Bien! 8 + 13 = 21."], ["26", "Eso es duplicar 13. La regla suma los dos anteriores."], ["18", "Fíjate en la regla: Fₙ = Fₙ₋₁ + Fₙ₋₂."] ]}]}}};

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
        const p = new Plano($('[data-portada]', slide), { x0: 0, x1: 8, y0: 0, y1: 24, dx: 1, dy: 4, ex: 'n', ey: 'aₙ' });
        [1, 1, 2, 3, 5, 8, 13, 21].forEach((v, i) => {
            const pt = p.punto(i + 1, v, 'amarilla', 7);
            if (MOVIMIENTO) registrar(gsap.from(pt, { attr: { r: 0 }, duration: .35, delay: .2 + i * .18 }));
        });
        registrar(aMano(p.rotulo('1, 1, 2, 3, 5, 8, 13, 21', 0.3, 21, 'rosa'), .6, 1.8));
    }

    /* ---------- Graficar y clasificar ---------- */
    const suc = { tipo: 'ari', a: 2, c: 1, vistos: new Set() };
    let pSuc;
    function claseSuc(t) {
        if (t.every(v => v === t[0])) return 'constante';
        if (t.slice(1).every((v, i) => v * t[i] < 0)) return 'alternante';
        if (t.slice(1).every((v, i) => v > t[i])) return 'creciente';
        if (t.slice(1).every((v, i) => v < t[i])) return 'decreciente';
        return 'ni creciente ni decreciente';
    }
    function pintarSuc(el) {
        const { tipo, a, c } = suc, geo = tipo === 'geo';
        const t = [...Array(8).keys()].map(k => geo ? a * c ** k : a + k * c);
        const lim = Math.max(8, ...t.map(Math.abs).slice(0, 8)) * 1.1;
        const cfg = { x0: 0, x1: 9, y0: -lim, y1: lim, dx: 1, dy: Math.max(2, Math.ceil(lim / 4)), ex: 'n', ey: 'aₙ' };
        if (!pSuc) pSuc = new Plano($('[data-plano="suc"]'), cfg); else pSuc.configurar(cfg);
        const clase = claseSuc(t);
        t.forEach((v, k) => pSuc.punto(k + 1, v, clase === 'alternante' ? 'rosa' : 'amarilla', 7));
        $$('[data-tipo-suc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tipoSuc === tipo)));
        $('[data-suc-nombre]').textContent = geo ? 'r: se multiplica' : 'd: se suma';
        $('[data-suc-out="a"]').textContent = a; $('[data-suc-out="c"]').textContent = c;
        const s = v => v < 0 ? '(−' + (-v) + ')' : v;
        $('[data-suc-formula]').innerHTML = geo ? `aₙ = ${s(a)} · ${s(c)}ⁿ⁻¹` : `aₙ = ${s(a)} + (n − 1) · ${s(c)}`;
        $('[data-suc-terminos]').textContent = t.slice(0, 6).map(v => v < 0 ? '−' + (-v) : v).join(', ') + ', …';
        $('[data-suc-clase]').innerHTML = `Es <b>${clase}</b>.`;
        if (el) { suc.vistos.add(clase); if (suc.vistos.size >= 2) descubrir('graficador', el); }
    }
    function tipoSuc(tp, b) {
        suc.tipo = tp; suc.a = tp === 'geo' ? 1 : 2; suc.c = 2;
        const rc = $('[data-suc="c"]'); rc.min = tp === 'geo' ? -2 : -3; rc.max = tp === 'geo' ? 2 : 3;
        $('[data-suc="a"]').value = suc.a; rc.value = suc.c;
        pintarSuc(b);
    }
    document.addEventListener('input', e => { if (e.target.dataset.suc) { suc[e.target.dataset.suc] = +e.target.value; pintarSuc(e.target); } });

    /* ---------- Fibonacci ---------- */
    let fib = [1, 1];
    function pintarFib(el) {
        $('[data-fib]').innerHTML = fib.map((v, i) => `<li>F${String(i + 1).split('').map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('')} = ${i < 2 ? v : `${fib[i - 2]} + ${fib[i - 1]} = ${v}`}</li>`).slice(-6).join('');
        $('[data-fib-res]').innerHTML = fib.length > 2 ? `F${fib.length} = ${fib[fib.length - 3]} + ${fib[fib.length - 2]} = <b>${fib[fib.length - 1]}</b>` : 'Las dos semillas valen 1.';
        if (el && fib.length >= 5) explorado('fibonacci', el);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Qué descripción coincide con el concepto formal de sucesión?", "opciones": ["Una función de ℕ hacia ℝ cuyos valores se escriben como aₙ.", "Una suma infinita sin orden.", "Una tabla sin relación entre índices y valores."], "correcta": 0, "bien": "¡Correcto! El índice es natural y cada valor se escribe aₙ.", "mal": "Una sucesión asigna a cada posición n un valor aₙ.", "objetivo": "o1"}, {"pregunta": "¿Qué distingue a la forma explícita de la recursiva?", "opciones": ["La forma explícita entrega aₙ directamente; la recursiva depende de términos previos.", "Ambas requieren calcular todos los términos anteriores.", "Solo la recursiva usa índices naturales."], "correcta": 0, "bien": "¡Correcto! Esa es la diferencia.", "mal": "Piensa en a₁₀₀: ¿cuál forma lo da sin pasar por los anteriores?", "objetivo": "o2"}, {"pregunta": "En una sucesión aritmética, la diferencia común d representa:", "opciones": ["El salto constante que se suma para pasar de aₙ₋₁ a aₙ.", "La multiplicación obligatoria para cada término.", "El promedio de todos los valores."], "correcta": 0, "bien": "¡Correcto! d = aₙ − aₙ₋₁.", "mal": "En una aritmética se suma siempre lo mismo.", "objetivo": "o4"}, {"pregunta": "¿Qué caracteriza a la sucesión de Fibonacci?", "opciones": ["Cada término se obtiene sumando los dos anteriores, con semillas F₁ = F₂ = 1.", "Multiplica cada término por 3.", "No requiere condiciones iniciales."], "correcta": 0, "bien": "¡Correcto! Es una sucesión recurrente.", "mal": "Fibonacci suma los dos términos anteriores.", "objetivo": "o5"}, {"pregunta": "¿Qué término general genera los números pares positivos 2, 4, 6, …?", "opciones": ["aₙ = n + 2", "aₙ = 2n", "aₙ = n²"], "correcta": 1, "bien": "¡Correcto! a₁ = 2, a₂ = 4, a₃ = 6.", "mal": "Prueba con n = 1, 2, 3 en cada fórmula.", "objetivo": "o1"}, {"pregunta": "La sucesión 3, −3, 3, −3, … es:", "opciones": ["Alternante", "Creciente", "Constante"], "correcta": 0, "bien": "¡Correcto! Cambia de signo en cada término (r = −1).", "mal": "Mira los signos de los términos.", "objetivo": "o3"}, {"pregunta": "La sucesión 64, 32, 16, 8, … (cada término es la mitad del anterior y sigue sin fin) es:", "opciones": ["Infinita y acotada", "Finita y acotada", "Infinita y no acotada"], "correcta": 0, "bien": "¡Correcto! No tiene último término y todos quedan entre 0 y 64.", "mal": "Pregúntate dos cosas: ¿tiene un último término?, ¿todos quedan entre dos números fijos?", "objetivo": "o3"}, {"pregunta": "La API de una cooperativa ganadera de Córdoba procesa 10k peticiones la primera semana y 5k más cada semana. ¿Cuántas procesa la semana 12?", "opciones": ["60k", "65k", "70k"], "correcta": 1, "bien": "¡Correcto! a₁₂ = 10 + 11 · 5 = 65.", "mal": "Usa aₙ = a₁ + (n − 1)d: son 11 saltos, no 12.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.tipoSuc) return tipoSuc(b.dataset.tipoSuc, b);
        if (b.dataset.fibSig !== undefined) { if (fib.length < 30) fib.push(fib[fib.length - 1] + fib[fib.length - 2]); return pintarFib(b); }
        if (b.dataset.fibReset !== undefined) { fib = [1, 1]; return pintarFib(null); }
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarSuc(null); pintarFib(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya defines, clasificas y calculas sucesiones." } }
    });
})();
