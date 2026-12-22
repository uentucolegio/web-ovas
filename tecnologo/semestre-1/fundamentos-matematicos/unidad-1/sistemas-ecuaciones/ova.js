/* =========================================================
   OVA «Sistemas de ecuaciones en software» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-matematicos-sistemas-ecuaciones-v2',
        xpMax: 114, // 3 misiones de 30 + 3 descubrimientos de 8
        descubrimientos: ['d1', 'd2', 'd3'],
        xpDescubrimiento: 8,
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {
        pasos: {
            reduccion: {"pasos": [{"t": "1 · Plantear", "x": "Una ecuación cuenta los envíos y la otra compara las motos con las camionetas.", "e": "x + y = 10\nx − y = 2", "c": "Plantear"}, {"t": "2 · Sumar", "x": "Al sumar las dos ecuaciones, +y y −y se cancelan.", "e": "(x + y) + (x − y) = 10 + 2\n2x = 12   →   x = 6", "c": "Sumar"}, {"t": "3 · Hallar la otra", "x": "Reemplaza x = 6 en la primera ecuación.", "e": "6 + y = 10   →   y = 4", "c": "Hallar la otra"}, {"t": "4 · Verificar", "x": "Salen 6 pedidos en moto y 4 en camioneta. Comprueba en las dos.", "e": "6 + 4 = 10  ✓\n6 − 4 = 2   ✓", "c": "Verificar"}]},
            sustitucion: {"pasos": [{"t": "1 · Mirar", "x": "La y ya está sola en la primera ecuación.", "e": "y = 2x\n3x + y = 15", "c": "Mirar"}, {"t": "2 · Sustituir", "x": "En la otra ecuación, cambia la y por 2x. Queda una sola incógnita.", "e": "3x + 2x = 15", "c": "Sustituir"}, {"t": "3 · Resolver", "x": "Suma y divide.", "e": "5x = 15   →   x = 3", "c": "Resolver"}, {"t": "4 · Hallar la otra", "x": "Vuelve a la ecuación despejada.", "e": "y = 2 · 3 = 6", "c": "Hallar la otra"}, {"t": "5 · Verificar", "x": "Comprueba en las dos ecuaciones.", "e": "6 = 2 · 3       ✓\n3 · 3 + 6 = 15  ✓", "c": "Verificar"}]},
            igualacion: {"pasos": [{"t": "1 · Despejar la misma", "x": "Despeja y en las dos ecuaciones.", "e": "2x + y = 11   →   y = 11 − 2x\nx − y = 1     →   y = x − 1", "c": "Despejar la misma"}, {"t": "2 · Igualar", "x": "Las dos expresiones valen y: son iguales.", "e": "11 − 2x = x − 1", "c": "Igualar"}, {"t": "3 · Resolver", "x": "Lleva las x a un lado y los números al otro.", "e": "12 = 3x   →   x = 4", "c": "Resolver"}, {"t": "4 · Hallar la otra", "x": "Usa cualquiera de los dos despejes.", "e": "y = 4 − 1 = 3", "c": "Hallar la otra"}, {"t": "5 · Verificar", "x": "Comprueba en las dos ecuaciones.", "e": "2 · 4 + 3 = 11  ✓\n4 − 3 = 1       ✓", "c": "Verificar"}]},
            cramer: {"pasos": [{"t": "1 · Ordenar", "x": "Escribe el sistema como ax + by = e, cx + dy = f y anota los números.", "e": "2x + y = 7     a = 2   b = 1    e = 7\nx − y = 2      c = 1   d = −1   f = 2", "c": "Ordenar"}, {"t": "2 · Determinante", "x": "Multiplica en cruz los coeficientes y resta. Si da 0, Cramer no se puede usar.", "e": "det = a·d − b·c = 2·(−1) − 1·1 = −3", "c": "Determinante"}, {"t": "3 · Hallar x", "x": "Cambia la columna de x (a, c) por los resultados (e, f) y divide entre det.", "e": "x = (e·d − b·f) / det = (7·(−1) − 1·2) / (−3) = −9 / −3 = 3", "c": "Hallar x"}, {"t": "4 · Hallar y", "x": "Cambia la columna de y (b, d) por los resultados (e, f).", "e": "y = (a·f − e·c) / det = (2·2 − 7·1) / (−3) = −3 / −3 = 1", "c": "Hallar y"}, {"t": "5 · Verificar", "x": "Comprueba en las dos ecuaciones.", "e": "2·3 + 1 = 7  ✓\n3 − 1 = 2    ✓", "c": "Verificar"}]}
        },
        alternar: {
            d3: {"desc": "d3", "estados": [["El programa", "<pre class=\"pasos-cmd\"><code>double det = a * d - b * c;\nif (det != 0) {\n    double x = (e * d - b * f) / det;\n    double y = (a * f - e * c) / det;\n    System.out.println(\"x = \" + x + \", y = \" + y);\n} else {\n    System.out.println(\"No hay solución única\");\n}</code></pre>"], ["Si det no es 0", "<pre class=\"pasos-cmd\"><code>a = 2, b = 1, c = 1, d = -1, e = 7, f = 2\n\ndet = 2 * (-1) - 1 * 1  = -3\nx   = (7 * (-1) - 1 * 2) / -3 = 3\ny   = (2 * 2 - 7 * 1) / -3    = 1</code></pre><p>El programa entra en el <b>if</b> e imprime <b>x = 3.0, y = 1.0</b>.</p>"], ["Si det es 0", "<pre class=\"pasos-cmd\"><code>a = 1, b = 1, c = 1, d = 1, e = 4, f = 7\n\ndet = 1 * 1 - 1 * 1 = 0</code></pre><p>Las rectas x + y = 4 y x + y = 7 son paralelas. El programa va al <b>else</b> e imprime <b>No hay solución única</b>. Por eso el determinante se calcula primero.</p>"]]}
        },
        retos: {
            d1: {"q": "¿Cómo son las rectas <b>y = 2x + 1</b> · <b>y = 2x − 3</b>?", "ops": [["Paralelas: el sistema es incompatible", true, "¡Bien! Tienen la misma pendiente (2) y cortan el eje y en puntos distintos."], ["La misma recta: tiene infinitas soluciones", false, "Tienen la misma pendiente, pero cortan el eje y en 1 y en −3."], ["Se cortan: tiene una solución", false, "Para cortarse deben tener pendientes distintas."]], "desc": "d1", "largas": true},
            d2: {"q": "Si det = 0, ¿qué puedes afirmar con seguridad?", "ops": [["No hay una solución única", true, "¡Bien! Las rectas son paralelas o son la misma. Hay que mirar e y f para saber cuál."], ["Nunca hay solución", false, "Si las dos ecuaciones son la misma recta, hay infinitas."], ["La solución es (0, 0)", false, "El determinante no es la solución: solo dice si es única."]], "desc": "d2", "largas": true},
            d3: {"q": "¿Para qué sirve <b>if (det != 0)</b> en el programa?", "ops": [["Para no dividir entre 0", true, "¡Bien! Cramer divide entre det: si vale 0, no hay solución única."], ["Para que x e y sean positivos", false, "x e y pueden ser negativos sin problema."], ["Para saber si det es positivo", false, "!= significa «distinto de»: −3 también pasa."]], "desc": "d3"}
        },
        misiones: {
            m1: {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Cada condición quedó en su ecuación.", "preguntas": [{"q": "Una tienda de Sahagún vendió 12 artículos entre memorias ($30 mil) y cables ($10 mil), y recibió $240 mil. ¿Qué sistema lo representa?", "ops": [["x + y = 12 · 30x + 10y = 240", "¡Bien! Una cuenta los artículos y la otra el dinero."], ["x + y = 240 · 30x + 10y = 12", "Están cruzados: 12 son los artículos y 240 el dinero."], ["30x + 10y = 12 · x − y = 240", "La primera mezcla precios con cantidades."]]}, {"q": "Dos servidores atienden 100 peticiones. El primero (x) atiende el triple que el segundo (y). ¿Qué sistema lo representa?", "ops": [["x + y = 100 · x = 3y", "¡Bien! x es el mayor: vale 3 veces y."], ["x + y = 100 · y = 3x", "Así el segundo atendería el triple que el primero."], ["x − y = 100 · x = 3y", "Las 100 peticiones son el total: se suman."]]}]},
            m2: {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida!", "explica": "3y + y = 100, y = 25, x = 75 · det = 3·2 − 1·4 = 2 · 2x = 14, x = 7.", "retos": [{"q": "<b>Sustitución.</b> x + y = 100 · x = 3y. ¿Cuánto vale x?", "r": ["75", "x=75"], "pista": "Cambia la x por 3y: 3y + y = 100. Después calcula x."}, {"q": "<b>Determinante.</b> 3x + y = 5 · 4x + 2y = 6. ¿Cuánto vale det?", "r": ["2", "det=2"], "pista": "det = a·d − b·c, con a = 3, b = 1, c = 4 y d = 2."}, {"q": "<b>Reducción.</b> x + y = 9 · x − y = 5. ¿Cuánto vale x?", "r": ["7", "x=7"], "pista": "Suma las dos ecuaciones: la y se cancela."}]},
            m3: {"tipo": "clasifica", "xp": 30, "insignia": "m3", "fin": "¡Misión cumplida! Anticipas el tipo de solución antes de calcular.", "cats": [["det", "Una solución"], ["ind", "Infinitas"], ["inc", "Ninguna"]], "filas": [["x + 2y = 8 · x − y = 2", "det", "det = −3: se cortan en (4, 2). Compatible determinado.", "Calcula el determinante."], ["y = 3x + 2 · y = 3x − 1", "inc", "Misma pendiente y distinto corte: incompatible.", "Compara pendientes y cortes."], ["3x − y = 6 · 6x − 2y = 12", "ind", "La segunda es la primera por 2. Compatible indeterminado.", "Divide la segunda entre 2."], ["2x + y = 3 · 2x + y = 10", "inc", "2x + y no puede valer 3 y 10 a la vez.", "¿Puede la misma suma dar dos resultados?"], ["y = x · y = −2x", "det", "Se cortan en (0, 0).", "¿Tienen la misma pendiente?"]]}
        }
    };

    /* =====================================================
       COMPONENTES (configurados en K)
       pasos: recorrido paso a paso · alternar: comparar estados · retos: pregunta rápida
       Al completar un componente con desc aparece el reto de ese nombre;
       el descubrimiento se gana al responderlo bien.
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

    /* =====================================================
       MISIONES (XP e insignia solo cuando el OVA comprueba)
       preguntas: la primera opción es la correcta (se mezclan)
       clasifica: cada fila a su categoría · numeros: respuestas escritas
       ===================================================== */
    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`); if (!c) return;
            if (m.tipo === 'preguntas') c.innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.filas.map((f, k) => `<div class="fila-k" data-fila-k="${k}"><span>${f[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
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
    function pintarKit() {
        Object.entries(K.pasos).forEach(([id, p]) => pintarPasos(id, p));
        Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r));
        Object.entries(K.alternar).forEach(([id, a]) => pintarAlternar(id, a));
        pintarMisiones();
    }
    function clicKit(b) {
        if (b.dataset.paso) { const [id, i] = b.dataset.paso.split('|'); verPaso(id, +i, b); return true; }
        if (b.dataset.pasoMover) { const [id, d] = b.dataset.pasoMover.split('|'); const n = Math.max(0, Math.min(K.pasos[id].pasos.length - 1, pasoActual[id] + +d)); verPaso(id, n, b); return true; }
        if (b.dataset.retoOp) { responderReto(b); return true; }
        if (b.dataset.alt) { const [id, i] = b.dataset.alt.split('|'); verAlternar(id, +i, b); return true; }
        if (b.dataset.opMision !== undefined) { responderPregunta(b); return true; }
        if (b.dataset.cat) { elegirCategoria(b); return true; }
        if (b.dataset.numComprobar) { comprobarNumeros(b); return true; }
        return false;
    }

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

    /* Conclusión del reto para entregar: solo se guarda en este navegador, no suma XP */
    const CLAVE_CONCLUSION = 'ova-sistemas-ecuaciones-reflexion';
    function iniciarConclusion() { try { $('#reflexion').value = localStorage.getItem(CLAVE_CONCLUSION) || ''; } catch (e) { /* sin almacenamiento */ } }
    function guardarConclusion() {
        const t = $('#reflexion').value.trim();
        if (t) { try { localStorage.setItem(CLAVE_CONCLUSION, t); } catch (e) { /* sin almacenamiento */ } }
        retro('reflexion', Boolean(t), t ? 'Guardado en este navegador. Cópialo para entregarlo en el aula virtual.' : 'Escribe tu respuesta antes de guardar.');
    }

    /* Lee un número escrito con coma o punto; vacío o texto no valen */
    const leer = id => { const t = $('#' + id).value.trim().replace(/−/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    const FALTA = '<p class="retro mal">Escribe un número en cada campo.</p>';

    /* ---------- Los tres casos ---------- */
    const CASOS = {
        una: { f: 'x + y = 6 · x − y = 2', r: [x => 6 - x, x => x - 2], t: 'Comparten un solo punto, (4, 2): hay <b>una solución</b>. El sistema es <b>compatible determinado</b>.' },
        inf: { f: 'x + y = 6 · 2x + 2y = 12', r: [x => 6 - x, x => 6 - x], t: 'La segunda es la primera por 2: es la misma recta. Hay <b>infinitas soluciones</b>: <b>compatible indeterminado</b>.' },
        nin: { f: 'x + y = 6 · x + y = 3', r: [x => 6 - x, x => 3 - x], t: 'Tienen la misma pendiente y distinto corte: nunca se tocan. <b>No hay solución</b>: es <b>incompatible</b>.' }
    };
    const casosVistos = new Set(['una']);
    let pCasos;
    function verCaso(k, el) {
        const cfg = { x0: 0, x1: 7, y0: -2, y1: 7, dx: 1, dy: 1 };
        if (pCasos) pCasos.configurar(cfg); else pCasos = new Plano($('[data-plano="casos"]'), cfg);
        const c = CASOS[k];
        pCasos.curva(c.r[0], 'amarilla');
        const b = pCasos.curva(c.r[1], k === 'inf' ? 'rosa' : 'celeste');
        if (k === 'una') pCasos.punto(4, 2, 'rosa', 9);
        if (k === 'inf') b.style.strokeDasharray = '10 10';
        $$('[data-caso]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.caso === k)));
        $('[data-caso-formula]').textContent = c.f; $('[data-caso-texto]').innerHTML = c.t;
        casosVistos.add(k);
        if (el && casosVistos.size === 3) pedirComprobacion('d1');
    }

    /* ---------- Consola: resuelve con Cramer, clasifica y dibuja ---------- */
    const cfgConsola = { x0: -10, x1: 10, y0: -10, y1: 10, dx: 2, dy: 2 };
    const tipos = new Set();
    let pCon;
    function resolver(a, b, c, d, e, f) {
        if ((a === 0 && b === 0) || (c === 0 && d === 0)) return { tipo: 'norecta' };
        const det = a * d - b * c, cero = v => Math.abs(v) < 1e-9;
        if (!cero(det)) return { tipo: 'unica', det, x: (e * d - b * f) / det, y: (a * f - e * c) / det };
        return { tipo: cero(a * f - c * e) && cero(b * f - d * e) ? 'infinitas' : 'ninguna', det: 0 };
    }
    function dibujarRecta(a, b, e, clase, guion) {
        const p = b !== 0 ? pCon.curva(x => (e - a * x) / b, clase) : pCon.segmento(e / a, -10, e / a, 10, clase);
        if (guion) p.style.strokeDasharray = '10 10';
    }
    function calcular() {
        const [a, b, c, d, e, f] = ['s-a', 's-b', 's-c', 's-d', 's-e', 's-f'].map(leer), out = $('#lab-output');
        if ([a, b, c, d, e, f].some(Number.isNaN)) { out.innerHTML = FALTA; return; }
        const r = resolver(a, b, c, d, e, f), n = v => numCo(v, 3);
        pCon.configurar(cfgConsola);
        if (r.tipo === 'norecta') { out.innerHTML = '<p>Si los dos coeficientes de una ecuación son 0, no representa una recta. Cambia alguno.</p>'; return; }
        dibujarRecta(a, b, e, 'amarilla'); dibujarRecta(c, d, f, 'celeste', r.tipo === 'infinitas');
        if (r.tipo === 'unica') {
            const cabe = Math.abs(r.x) <= 10 && Math.abs(r.y) <= 10;
            if (cabe) pCon.punto(r.x, r.y, 'rosa', 8);
            const exacta = [r.x, r.y].every(v => Math.abs(v - +v.toFixed(3)) < 1e-9);
            out.innerHTML = `<p>det = ${n(r.det)} → <b>compatible determinado</b></p><p>x ${exacta ? '=' : '≈'} <b>${n(r.x)}</b>, y ${exacta ? '=' : '≈'} <b>${n(r.y)}</b></p>${cabe ? '' : '<p>El cruce queda por fuera del dibujo.</p>'}`;
        } else out.innerHTML = `<p>det = 0 → <b>${r.tipo === 'infinitas' ? 'compatible indeterminado' : 'incompatible'}</b></p><p>${r.tipo === 'infinitas' ? 'Es la misma recta: hay infinitas soluciones.' : 'Las rectas son paralelas: no hay solución.'}</p>`;
        tipos.add(r.tipo === 'unica');
        if (tipos.size === 2) pedirComprobacion('d2');
    }
    const clicPropio = b => { if (b.dataset.caso) verCaso(b.dataset.caso, b); };
    function iniciar() { verCaso('una', null); pCon = new Plano($('[data-plano="consola"]'), cfgConsola); }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        { pregunta: "Dos rectas con la misma pendiente y diferente intercepto forman un sistema:", opciones: ["Compatible determinado", "Incompatible", "Compatible indeterminado", "Con dos soluciones"], correcta: 1, bien: "Son paralelas distintas y no se cortan.", mal: "Piensa si esas dos rectas llegan a tocarse.", objetivo: "o1" },
        { pregunta: "Si las dos rectas de un sistema 2 × 2 son la misma recta, el sistema es:", opciones: ["Compatible determinado", "Incompatible", "Compatible indeterminado", "No lineal"], correcta: 2, bien: "Todos los puntos de la recta satisfacen ambas ecuaciones.", mal: "Una recta compartida representa infinitas soluciones.", objetivo: "o1" },
        { pregunta: "Si las rectas de un sistema se cortan en un solo punto, su clasificación es:", opciones: ["Compatible determinado", "Compatible indeterminado", "Incompatible", "No lineal"], correcta: 0, bien: "Un punto en común equivale a una solución única.", mal: "Cuenta los puntos comunes de las rectas.", objetivo: "o1" },
        { pregunta: "¿Cuál es la solución de x + y = 5 y x − y = 1?", opciones: ["(2, 3)", "(3, 2)", "(5, 1)", "(1, 4)"], correcta: 1, bien: "Al sumar las ecuaciones, 2x = 6, por lo que x = 3 e y = 2.", mal: "Suma las ecuaciones para eliminar y.", objetivo: "o2" },
        { pregunta: "El método de igualación comienza por:", opciones: ["Calcular el determinante del sistema", "Multiplicar una ecuación para cancelar una variable", "Despejar la misma variable en ambas ecuaciones", "Graficar las dos rectas"], correcta: 2, bien: "Luego se igualan las dos expresiones de la variable despejada.", mal: "La palabra igualación indica comparar dos expresiones de la misma incógnita.", objetivo: "o2" },
        { pregunta: "Si y = 3x y además x + y = 8, ¿qué ecuación queda al sustituir?", opciones: ["3x + y = 8", "x + 3 = 8", "x + 3x = 8", "x − 3x = 8"], correcta: 2, bien: "La y se cambia por 3x: 4x = 8, x = 2, y = 6.", mal: "Reemplaza la y por la expresión completa que la iguala.", objetivo: "o2" },
        { pregunta: "¿Qué condición es obligatoria para aplicar Cramer y hallar una solución única?", opciones: ["det(A) ≠ 0", "det(A) = 0", "det(A) > 0", "Que los términos independientes sean iguales"], correcta: 0, bien: "Un determinante distinto de 0 garantiza una única solución en un sistema cuadrado.", mal: "La regla de Cramer divide entre det(A).", objetivo: "o3" },
        { pregunta: "Según Cramer, ¿cómo se calcula x en ax + by = e, cx + dy = f?", opciones: ["x = (eb − df)/(ac − bd)", "x = (ad − bc)/(ed − bf)", "x = (af − ec)/(ad − bc)", "x = (ed − bf)/(ad − bc)"], correcta: 3, bien: "Se reemplaza la primera columna por los términos independientes y se divide entre det(A).", mal: "Forma el determinante de la matriz de x y divide entre ad − bc.", objetivo: "o3" },
        { pregunta: "En Java, ¿qué dato debe calcularse primero al programar Cramer?", opciones: ["La suma de los términos independientes", "El producto de las incógnitas", "La pendiente de cada recta", "El determinante de los coeficientes"], correcta: 3, bien: "El determinante decide si la división de Cramer es válida.", mal: "¿Entre qué número se divide para hallar x e y?", objetivo: "o3" }
    ];

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        acciones: { calcular: calcular, 'guardar-reflexion': guardarConclusion },
        alClic: b => { if (!clicKit(b)) clicPropio(b); },
        alIniciar: () => { pintarKit(); iniciarConclusion(); iniciar(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya clasificas, resuelves y programas sistemas 2 × 2.', medio: 'Vas bien: repasa las preguntas en las que fallaste.', bajo: 'Repasa el contenido y vuelve a intentarlo.' } }
    });
})();
