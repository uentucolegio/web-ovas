/* =========================================================
   OVA «Funciones para el desarrollo de software» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-matematicos-funciones-v2',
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
            vertice: {"pasos": [{"t": "1 · La función", "x": "Una app gana <b>f(x)</b> cientos de clics al mostrar x productos por fila.", "e": "f(x) = −x² + 8x", "c": "La función"}, {"t": "2 · Los coeficientes", "x": "Compara con ax² + bx + c. Como a es negativo, la parábola abre hacia abajo y tiene un <b>máximo</b>.", "e": "a = −1     b = 8     c = 0", "c": "Los coeficientes"}, {"t": "3 · La x del vértice", "x": "Usa la fórmula del vértice.", "e": "x = −b / (2a) = −8 / (2 · (−1)) = −8 / (−2) = 4", "c": "La x del vértice"}, {"t": "4 · El valor máximo", "x": "Reemplaza x = 4 en la función.", "e": "f(4) = −(4²) + 8 · 4 = −16 + 32 = 16", "c": "El valor máximo"}, {"t": "5 · Interpretar", "x": "Conviene mostrar 4 productos por fila: así llega a 16 cientos, es decir, 1.600 clics.", "e": "f(3) = 15   f(4) = 16   f(5) = 15  ✓", "c": "Interpretar"}]}
        },
        alternar: {
            senal: {"estados": [["Amplitud original", "<p class=\"formula\">1 · 10 · 100 · 1.000</p><p>El último valor es 1.000 veces el primero. En una gráfica, los sonidos suaves casi no se verían.</p>"], ["Después de log₁₀", "<p class=\"formula\">0 · 1 · 2 · 3</p><p>log₁₀ pregunta: ¿a qué exponente elevo 10? Por ejemplo, 10² = 100, así que log₁₀(100) = 2.</p><p>Ahora todos caben entre 0 y 3: el rango quedó <b>comprimido</b>, y cada vez que la amplitud se multiplica por 10 la escala sube 1.</p>"]]},
            d3: {"desc": "d3", "estados": [["Potencia", "<pre class=\"pasos-cmd\"><code>double r = Math.pow(2, 10);\nSystem.out.println(r);   // 1024.0</code></pre><p>Math.pow(base, exponente) devuelve un <b>double</b>: por eso imprime 1024.0.</p>"], ["Raíz cuadrada", "<pre class=\"pasos-cmd\"><code>double r = Math.sqrt(49);\nSystem.out.println(r);   // 7.0</code></pre><p>Math.sqrt(x) da la raíz cuadrada. Con un número negativo devuelve <b>NaN</b> (no es un número).</p>"], ["Logaritmo", "<pre class=\"pasos-cmd\"><code>double r = Math.log(8) / Math.log(2);\nSystem.out.println(r);   // log₂(8), es decir, 3</code></pre><p>Math.log es el logaritmo <b>natural</b>. Para la base 2 se divide entre Math.log(2). Para la base 10 existe Math.log10.</p>"]]}
        },
        retos: {
            d1: {"q": "Para <b>g(x) = −2x² + 12x</b>, ¿en qué x está el máximo?", "ops": [["x = 3", true, "¡Bien! x = −12 / (2 · (−2)) = 3, y g(3) = 18."], ["x = 6", false, "g(6) = −72 + 72 = 0. Usa −b / (2a)."], ["x = −3", false, "Revisa los signos: −12 dividido entre −4 es positivo."]], "desc": "d1"},
            d2: {"q": "¿Qué pasa con <b>log₂(x)</b> cuando x = 0?", "ops": [["No existe", true, "¡Bien! Ninguna potencia de 2 da 0. El dominio es x &gt; 0."], ["Vale 0", false, "log₂(1) es 0, porque 2⁰ = 1."], ["Vale 1", false, "log₂(2) es 1, porque 2¹ = 2."]], "desc": "d2"},
            d3: {"q": "¿Qué expresión de Java calcula <b>log₂(32)</b>?", "ops": [["Math.log(32) / Math.log(2)", true, "¡Bien! Da 5, porque 2⁵ = 32."], ["Math.log(32, 2)", false, "Math.log recibe un solo número: así no compila."], ["Math.log(32)", false, "Eso es el logaritmo natural, cerca de 3,47."]], "desc": "d3"}
        },
        misiones: {
            m1: {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Reconoces la función detrás de cada caso.", "cats": [["cua", "Cuadrática"], ["exp", "Exponencial"], ["log", "Logarítmica"]], "filas": [["Los registros de una cooperativa se <b>duplican</b> cada mes.", "exp", "Se multiplica por 2 cada vez.", "¿Suma o multiplica siempre por lo mismo?"], ["Un programa recorre una tabla de n filas y n columnas.", "cua", "n · n = n².", "Cuenta las celdas: filas por columnas."], ["Buscar en una lista ordenada <b>descartando la mitad</b> cada vez.", "log", "Es búsqueda binaria: log₂ n pasos.", "¿Cuántas veces puedes partir en dos?"], ["Cada hora a la batería le queda el <b>90 %</b> de la carga que tenía.", "exp", "Se multiplica por 0,9 cada hora: decrece.", "Se multiplica siempre por el mismo número."], ["El área de una pantalla cuadrada según su lado.", "cua", "Área = lado².", "Piensa en la fórmula del área."]]},
            m2: {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida!", "explica": "100 · 2³ = 800 · −10 / (−2) = 5 · 2⁶ = 64.", "retos": [{"q": "<b>Registros.</b> Empiezan en 100 y se duplican cada mes: 100 · 2ˣ. ¿Cuántos hay a los 3 meses?", "r": ["800"], "pista": "Primero 2³ y luego multiplica por 100."}, {"q": "<b>Diseño.</b> f(x) = −x² + 10x. ¿En qué x está el máximo?", "r": ["5", "x=5"], "pista": "Usa −b / (2a) con a = −1 y b = 10."}, {"q": "<b>Búsqueda binaria.</b> Hay 64 datos ordenados. ¿Cuántas veces divides a la mitad hasta dejar uno?", "r": ["6"], "pista": "¿2 elevado a cuánto da 64?"}]},
            m3: {"tipo": "preguntas", "xp": 30, "insignia": "m3", "fin": "¡Misión cumplida! Decides con la función y no a ojo.", "preguntas": [{"q": "Una entidad tiene 1.000.000 de cédulas ordenadas. ¿Cómo conviene buscar una?", "ops": [["Búsqueda binaria: unos 20 pasos", "¡Bien! 2²⁰ = 1.048.576, así que bastan unos 20 pasos."], ["Una por una: siempre termina antes", "Puede necesitar hasta 1.000.000 de pasos."], ["Comparando todas con todas", "Eso es n²: un billón de comparaciones."]]}, {"q": "La ganancia por mostrar x anuncios es f(x) = −x² + 10x. Alguien propone 10 anuncios. ¿Qué respondes?", "ops": [["No: con 10 la ganancia es 0; conviene mostrar 5", "¡Bien! f(10) = −100 + 100 = 0 y f(5) = −25 + 50 = 25."], ["Sí: más anuncios siempre dan más", "Calcula f(10): −100 + 100."], ["No: conviene mostrar 1", "f(1) = 9, menos que f(5) = 25."]]}]}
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
    const CLAVE_CONCLUSION = 'ova-funciones-reflexion';
    function iniciarConclusion() { try { $('#reflexion').value = localStorage.getItem(CLAVE_CONCLUSION) || ''; } catch (e) { /* sin almacenamiento */ } }
    function guardarConclusion() {
        const t = $('#reflexion').value.trim();
        if (t) { try { localStorage.setItem(CLAVE_CONCLUSION, t); } catch (e) { /* sin almacenamiento */ } }
        retro('reflexion', Boolean(t), t ? 'Guardado en este navegador. Cópialo para entregarlo en el aula virtual.' : 'Escribe tu respuesta antes de guardar.');
    }

    /* Lee un número escrito con coma o punto; vacío o texto no valen */
    const leer = id => { const t = $('#' + id).value.trim().replace(/−/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    const FALTA = '<p class="retro mal">Escribe un número en cada campo.</p>';

    /* ---------- Vértice: f(x) = −x² + 8x ---------- */
    const vert = { x: 1, vistos: new Set() };
    let pVert;
    function pintarVert(el) {
        const x = vert.x, y = -x * x + 8 * x;
        if (!pVert) {
            pVert = new Plano($('[data-plano="vert"]'), { x0: 0, x1: 8, y0: 0, y1: 18, dx: 1, dy: 2, ex: 'productos', ey: 'clics (cientos)' });
            pVert.curva(t => -t * t + 8 * t, 'amarilla');
            vert.p = pVert.punto(x, y, 'rosa', 9);
        }
        pVert.mover(vert.p, x, y);
        $('[data-vert-out]').textContent = x;
        $('[data-vert-res]').innerHTML = `f(${x}) = −${x * x} + ${8 * x} = ${y}${y === 16 ? ' → <b>máximo</b>' : ''}`;
        if (el) { vert.vistos.add(x); if (vert.vistos.size >= 3 && vert.vistos.has(4)) pedirComprobacion('d1'); }
    }

    /* ---------- Exponencial: 100 · 2ˣ y 100 · 0,8ˣ ---------- */
    const EXPO = {
        crece: { b: 2, f: '100 · 2ˣ', y1: 6400, dy: 800, eje: 'Meses (x)', ey: 'registros', t: 'Una app tiene <b>100 registros</b> y se duplican cada mes.' },
        baja: { b: .8, f: '100 · 0,8ˣ', y1: 100, dy: 20, eje: 'Metros (x)', ey: 'señal (%)', t: 'Una señal pierde el <b>20 %</b> en cada metro: queda el 80 %, es decir, se multiplica por 0,8.' }
    };
    const expo = { modo: 'crece', x: 0 };
    let pExpo;
    function verExpo(modo) {
        const m = EXPO[expo.modo = modo], cfg = { x0: 0, x1: 6, y0: 0, y1: m.y1, dx: 1, dy: m.dy, ex: 'x', ey: m.ey };
        if (pExpo) pExpo.configurar(cfg); else pExpo = new Plano($('[data-plano="expo"]'), cfg);
        pExpo.curva(t => 100 * m.b ** t, modo === 'crece' ? 'rosa' : 'celeste');
        expo.p = pExpo.punto(0, 100, modo === 'crece' ? 'rosa' : 'celeste', 9);
        $$('[data-expo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.expo === modo)));
        $('[data-expo-formula]').textContent = 'f(x) = ' + m.f; $('[data-expo-texto]').innerHTML = m.t; $('[data-expo-eje]').textContent = m.eje;
        pintarExpo();
    }
    function pintarExpo() {
        const m = EXPO[expo.modo], x = expo.x, y = 100 * m.b ** x;
        pExpo.mover(expo.p, x, y);
        $('[data-expo-out]').textContent = x;
        const v = Math.abs(y - +y.toFixed(1)) < 1e-9 ? '= ' : '≈ ';
        $('[data-expo-res]').innerHTML = `f(${x}) ${v}${numCo(y, 1)}${x ? ` · antes: ${numCo(100 * m.b ** (x - 1), 1)}` : ''}`;
    }

    /* ---------- Pasos de un algoritmo ---------- */
    function pintarBarras(k) {
        const n = 2 ** k, miles = v => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
        $('[data-n-out]').textContent = n;
        $('[data-barras]').innerHTML = [['Búsqueda binaria', 'log₂ n', k], ['Recorrer la lista', 'n', n], ['Dos ciclos anidados', 'n²', n * n]]
            .map(([t, f, v]) => `<div class="barra-k"><span>${t} (${f})</span><b>${miles(v)} pasos</b></div>`).join('');
    }

    /* ---------- Explorador de tres funciones ---------- */
    const TRES = [[x => x * x - 2 * x + 3, 'amarilla'], [x => 2 ** x, 'rosa'], [x => (x > 0 ? Math.log2(x) : NaN), 'celeste']];
    const usados = new Set();
    let pExplora, puntosX;
    function calcular() {
        const x = leer('fx'), out = $('#lab-output');
        if (Number.isNaN(x) || x < -2 || x > 6) { out.innerHTML = '<p class="retro mal">Escribe un número entre −2 y 6.</p>'; return; }
        const [p, e, l] = TRES.map(([f]) => f(x)), n = v => (Math.abs(v - +v.toFixed(3)) < 1e-9 ? '= ' : '≈ ') + `<b>${numCo(v, 3)}</b>`;
        out.innerHTML = `<p>Cuadrática: x² − 2x + 3 ${n(p)}</p><p>Exponencial: 2ˣ ${n(e)}</p><p>Logarítmica: log₂(x) ${Number.isNaN(l) ? '<b>no existe</b>, porque x debe ser mayor que 0' : n(l)}</p>`;
        [p, e, l].forEach((y, i) => { const ver = Number.isFinite(y) && y <= 20 && y >= -4; puntosX[i].style.display = ver ? '' : 'none'; if (ver) pExplora.mover(puntosX[i], x, y); });
        usados.add(x);
        if (usados.size >= 3 && usados.has(0)) pedirComprobacion('d2');
    }

    document.addEventListener('input', e => {
        const t = e.target;
        if (t.matches('[data-vert]')) { vert.x = +t.value; pintarVert(t); }
        if (t.matches('[data-expo-x]')) { expo.x = +t.value; pintarExpo(); }
        if (t.matches('[data-pasos-n-k]')) pintarBarras(+t.value);
    });
    const clicPropio = b => { if (b.dataset.expo) verExpo(b.dataset.expo); };
    function iniciar() {
        pintarVert(null); verExpo('crece'); pintarBarras(3);
        pExplora = new Plano($('[data-plano="explora"]'), { x0: -2, x1: 6, y0: -4, y1: 20, dx: 1, dy: 4 });
        TRES.forEach(([f, c]) => pExplora.curva(f, c));
        puntosX = TRES.map(([, c]) => { const p = pExplora.punto(0, 0, c, 8); p.style.display = 'none'; return p; });
        pExplora.rotulo('x² − 2x + 3', 4.6, 18.4, 'amarilla', 'end'); pExplora.rotulo('2ˣ', 4.05, 12.2, 'rosa', 'end'); pExplora.rotulo('log₂ x', 4.9, 3.6, 'celeste');
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        { pregunta: "Dos ciclos for anidados para recorrer una matriz n × n suelen modelarse con:", opciones: ["Una función cuadrática, O(n²)", "Una función constante, O(1)", "Una función logarítmica, O(log n)", "Una función lineal, O(n)"], correcta: 0, bien: "Cada una de las n filas recorre n columnas: n · n.", mal: "Cuenta cuántas veces se ejecuta el ciclo interno.", objetivo: "o1" },
        { pregunta: "Para optimizar una interfaz con f(x) = −x² + 6x, ¿en qué x se alcanza el máximo?", opciones: ["x = 3", "x = −3", "x = 6", "x = 0"], correcta: 0, bien: "El vértice está en x = −b/(2a) = −6/(−2) = 3.", mal: "Usa la coordenada x del vértice de una parábola.", objetivo: "o1" },
        { pregunta: "La función f(x) = 100(0,8)ˣ representa una señal que:", opciones: ["Crece en forma lineal", "Disminuye, porque la base está entre 0 y 1", "Baja 0,8 unidades en cada paso", "Es constante en 100"], correcta: 1, bien: "Una potencia con base entre 0 y 1 decrece al aumentar x.", mal: "Observa la base de la función exponencial.", objetivo: "o2" },
        { pregunta: "Hay 1 archivo y la cantidad se duplica cada hora. ¿Cuántos archivos hay después de 10 horas?", opciones: ["10", "1024", "100", "20"], correcta: 1, bien: "El crecimiento es exponencial: 1 · 2¹⁰ = 1024.", mal: "Una duplicación repetida se modela con potencias de 2.", objetivo: "o2" },
        { pregunta: "¿Cuál es la principal ventaja de una complejidad logarítmica?", opciones: ["El número de pasos no depende de los datos", "Duplica el trabajo con cada dato nuevo", "Crece lentamente al aumentar los datos", "Siempre termina en un solo paso"], correcta: 2, bien: "Dividir el problema una y otra vez reduce mucho los pasos necesarios.", mal: "Compara el crecimiento de log n con n y n².", objetivo: "o3" },
        { pregunta: "La búsqueda binaria, que divide el problema a la mitad en cada paso, tiene complejidad:", opciones: ["O(1)", "O(n²)", "O(2ⁿ)", "O(log n)"], correcta: 3, bien: "El número de pasos es proporcional a log₂ n.", mal: "Relaciona dividir por dos con un crecimiento logarítmico.", objetivo: "o3" },
        { pregunta: "Una señal con amplitudes 1, 10, 100 y 1000 pasa por log₁₀. ¿Qué valores quedan?", opciones: ["1, 2, 3 y 4", "10, 20, 30 y 40", "0, 1, 2 y 3", "0, 9, 99 y 999"], correcta: 2, bien: "10⁰ = 1, 10¹ = 10, 10² = 100 y 10³ = 1000: el rango queda comprimido entre 0 y 3.", mal: "Busca el exponente al que debes elevar 10 en cada caso.", objetivo: "o3" },
        { pregunta: "En Java, ¿qué método calcula la raíz cuadrada de x?", opciones: ["Math.pow(x, 2)", "Math.root(x)", "Math.square(x)", "Math.sqrt(x)"], correcta: 3, bien: "La clase Math ofrece sqrt para la raíz cuadrada.", mal: "Viene del inglés «square root».", objetivo: "o4" },
        { pregunta: "¿Qué imprime System.out.println(Math.pow(2, 5));?", opciones: ["10.0", "32.0", "25.0", "7.0"], correcta: 1, bien: "2⁵ = 32, y pow devuelve un double, por eso sale 32.0.", mal: "El primer dato es la base y el segundo el exponente.", objetivo: "o4" }
    ];

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        acciones: { calcular: calcular, 'guardar-reflexion': guardarConclusion },
        alClic: b => { if (!clicKit(b)) clicPropio(b); },
        alIniciar: () => { pintarKit(); iniciarConclusion(); iniciar(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya usas funciones para tomar decisiones de software.', medio: 'Vas bien: repasa las preguntas en las que fallaste.', bajo: 'Repasa el contenido y vuelve a intentarlo.' } }
    });
})();
