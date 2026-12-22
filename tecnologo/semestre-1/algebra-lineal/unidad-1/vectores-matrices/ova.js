(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-algebra-lineal-vectores-matrices-v2', // v2: las misiones y los descubrimientos ahora se comprueban
        xpMax: 114, // 3 misiones de 30 + 3 descubrimientos de 8
        descubrimientos: ['d1', 'd2', 'd3'],
        xpDescubrimiento: 8,
        iconoDescubrimientos: 'sparkles',
        textoInsignia: '¡Ruta completada!',
        colores: ['#22c55e', '#14b8a6', '#fde047', '#7dd3fc']
    });
    const { $, $$, mezclar, descubrir, completarMision, registrar } = ova;
    /* Dos respuestas muy seguidas dejaban el aviso casi invisible: se limpia la animación anterior */
    const retro = (id, ok, html) => {
        const r = $(`[data-retro="${id}"]`);
        gsap.killTweensOf(r); gsap.set(r, { clearProps: 'all' });
        ova.retro(id, ok, html);
    };
    const CLAVE_CONCLUSION = 'ova-vectores-matrices-reflexion';

    const K = {
        retos: {
            d1: {"q": "Una matriz tiene 4 filas y 3 columnas. ¿Cuál es su orden?", "ops": [["4×3", "¡Bien! Primero las filas y después las columnas."], ["3×4", "Ese orden tiene 3 filas y 4 columnas."], ["12", "12 es la cantidad de entradas, no el orden."]]},
            d2: {"q": "¿Hacia dónde apunta v = (−3, 4) y cuál es su norma?", "ops": [["Izquierda y arriba; norma 5", "¡Bien! −3 va a la izquierda, 4 sube, y √(9 + 16) = 5."], ["Derecha y arriba; norma 5", "La norma está bien, pero mira el signo de la primera componente."], ["Izquierda y arriba; norma 1", "La norma no es −3 + 4: usa los cuadrados y la raíz."]]},
            d3: {"q": "En una matriz M de notas, ¿cómo lees a₂₁ en Java?", "ops": [["M[1][0]", "¡Bien! Restas uno a cada índice: fila 1 y columna 0."], ["M[2][1]", "Ese es a₃₂. Java cuenta desde 0."], ["M[0][1]", "Ese es a₁₂: cambiaste la fila por la columna."]]}
        },
        misiones: {
            m1: {"tipo": "preguntas", "fin": "¡Misión cumplida! Organizaste los datos y leíste bien el orden.", "preguntas": [{"q": "Si cada fila es una sede y cada columna un día, ¿cuál es la matriz?", "ops": [["[[12,9,15],[8,14,10]]", "¡Bien! Dos sedes en dos filas, y tres días en tres columnas."], ["[[12,8],[9,14],[15,10]]", "Ahí las filas son los días y las columnas, las sedes."], ["[[12,9],[15,8],[14,10]]", "Se mezclaron las ventas de las dos sedes en una fila."]]}, {"q": "¿Cuál es el orden de esa matriz?", "ops": [["2×3", "¡Bien! 2 filas (sedes) por 3 columnas (días)."], ["3×2", "Primero se dicen las filas."], ["6", "6 es la cantidad de entradas."]]}]},
            m2: {"tipo": "numeros", "fin": "¡Misión cumplida! a₂₁ = 8, M[0][2] es a₁₃ = 15 y √(25 + 144) = 13.", "retos": [{"q": "¿Cuánto vale <b>a₂₁</b>?", "r": 8, "pista": "Fila 2 (sede Sur), columna 1 (lunes)."}, {"q": "En Java, ¿qué número guarda <b>M[0][2]</b>?", "r": 15, "pista": "Suma uno a cada índice: es la fila 1, columna 3."}, {"q": "Un repartidor va 5 cuadras al este y 12 al norte: <b>v = (5, 12)</b>. ¿Cuál es su norma?", "r": 13, "pista": "Calcula √(5² + 12²)."}]},
            m3: {"tipo": "clasifica", "fin": "¡Misión cumplida! La cantidad de índices depende de cómo se organizan los datos.", "cats": [["uno", "double[ ] · vector"], ["dos", "double[ ][ ] · matriz"]], "filas": [["La temperatura de Montería cada hora, durante <b>un día</b>", "uno", "Basta con la hora: un índice.", "¿Cuántos datos necesitas para ubicar un valor?"], ["La temperatura cada hora, en <b>cinco municipios</b>", "dos", "Necesitas municipio y hora: dos índices.", "Hay que decir el municipio y también la hora."], ["El brillo de los píxeles de una foto en grises", "dos", "Cada píxel se ubica con fila y columna.", "¿Cómo se ubica un punto en una imagen?"], ["La flecha geométrica (2, −1)", "uno", "Son dos componentes en una sola lista.", "Tiene dos números, pero ¿cuántos índices?"]]}
        }
    };

    /* Lee un número con coma o punto decimal; vacío o texto no valen */
    const num = v => { const t = String(v ?? '').trim().replace(/−/g, '-').replace(',', '.').replace(/\s*°$/, ''); return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN; };
    const val = id => num($('#' + id).value);
    /* Escribe un número con coma decimal y sin errores de redondeo */
    const f = x => (Math.abs(x) < 1e-9 ? 0 : Math.round(x * 10000) / 10000).toString().replace('-', '−').replace('.', ',');
    const FALTA = '<p>Escribe un número en cada campo. Puedes usar coma o punto decimal.</p>';

    /* =====================================================
       COMPROBACIONES Y MISIONES (configuradas en K)
       retos: pregunta breve de cada descubrimiento; aparece tras explorar
       misiones: preguntas (la primera opción es la correcta; se mezclan),
       numeros (respuestas escritas) y clasifica (cada fila a su categoría)
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const sacudir = b => gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });

    function pedirComprobacion(id) {
        const c = $(`[data-reto="${id}"]`); if (!c || !c.hidden) return false;
        c.hidden = false;
        animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
        return true;
    }
    /* Botón «Comprobar lo que aprendí»: muestra la pregunta y le pasa el foco */
    function comprobar(b) {
        const id = b.dataset.id;
        if (pedirComprobacion(id)) { b.hidden = true; $(`[data-reto="${id}"]`).focus({ preventScroll: true }); }
    }
    function pintarReto(id, r) {
        const c = $(`[data-reto="${id}"]`); if (!c) return;
        c.tabIndex = -1;
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
    }
    function responderReto(b) {
        const [id, i] = b.dataset.retoOp.split('|'), o = K.retos[id].ops[+i], ok = +i === 0;
        $$(`[data-reto-op^="${id}|"]`).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const r = $(`[data-reto-retro="${id}"]`);
        r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.innerHTML = o[1];
        if (!ok) return sacudir(b);
        $$(`[data-reto-op^="${id}|"]`).forEach(x => { x.disabled = true; });
        descubrir(id, b);
    }

    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`); if (!c) return;
            if (m.tipo === 'preguntas') c.innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.filas.map((f, k) => `<div class="fila-k" data-fila-k="${k}"><span>${f[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
            if (m.tipo === 'numeros') c.innerHTML = m.retos.map((r, k) => `<label class="reto-tiza"><span class="reto-num">${k + 1}</span><span>${r.q}</span><input type="text" inputmode="decimal" autocomplete="off" data-num="${k}" aria-label="Respuesta del reto ${k + 1}"></label>`).join('') + `<div><button type="button" class="btn" data-num-comprobar="${id}">Comprobar</button></div>`;
        });
    }
    function cerrarMision(id, el) {
        const m = K.misiones[id], nueva = completarMision(id, id, 30, el);
        retro(id, true, nueva ? m.fin : '¡Correcto! Ya habías completado esta misión.');
    }
    function comprobarNumeros(b) {
        const id = b.dataset.numComprobar, m = K.misiones[id], malos = [];
        $$('[data-num]', $(`[data-mision="${id}"]`)).forEach(inp => {
            const r = m.retos[+inp.dataset.num], v = num(inp.value), ok = Math.abs(v - r.r) <= (r.tol || 1e-6);
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (!ok) malos.push(+inp.dataset.num);
        });
        if (malos.length) return retro(id, false, `Revisa ${malos.length === 1 ? 'el reto' : 'los retos'} ${malos.map(k => k + 1).join(', ')}. ${m.retos[malos[0]].pista}`);
        cerrarMision(id, b);
    }
    function responderPregunta(b) {
        const caja = b.closest('[data-pregunta]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        const i = +b.dataset.opMision, ok = i === 0;
        $$('.pregunta-op', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.explica', caja).innerHTML = m.preguntas[+caja.dataset.pregunta].ops[i][1];
        if (!ok) sacudir(b);
        else { caja.classList.add('resuelta'); $$('.pregunta-op', caja).forEach(x => { x.disabled = true; }); }
        const bien = $$('.resuelta', grupo).length;
        if (bien === m.preguntas.length) cerrarMision(id, b);
        else retro(id, ok, `Aciertos: ${bien} de ${m.preguntas.length}`);
    }
    function elegirCategoria(b) {
        const fila = b.closest('[data-fila-k]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        const f = m.filas[+fila.dataset.filaK], ok = b.dataset.cat === f[1];
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal'); fila.classList.toggle('bien', ok);
        if (ok) $$('button', fila).forEach(x => { x.disabled = true; }); else sacudir(b);
        const bien = $$('.fila-k.bien', grupo).length;
        if (bien === m.filas.length) cerrarMision(id, b);
        else retro(id, ok, ok ? `${f[2]} <small>(${bien} de ${m.filas.length})</small>` : f[3]);
    }
    function alClic(b) {
        if (b.dataset.retoOp) responderReto(b);
        else if (b.dataset.opMision !== undefined) responderPregunta(b);
        else if (b.dataset.cat) elegirCategoria(b);
        else if (b.dataset.numComprobar) comprobarNumeros(b);
    }

    /* Conclusión del reto final: solo se guarda en este navegador, no suma XP */
    function leerConclusion() { try { $('#reflexion').value = localStorage.getItem(CLAVE_CONCLUSION) || ''; } catch { /* sin almacenamiento */ } }
    function guardarConclusion() {
        const t = $('#reflexion').value.trim();
        if (t) { try { localStorage.setItem(CLAVE_CONCLUSION, t); } catch { /* sin almacenamiento */ } }
        retro('reflexion', Boolean(t), t ? 'Conclusión guardada en este navegador.' : 'Escribe una conclusión antes de guardar.');
    }

    /* =====================================================
       LABORATORIO
       ===================================================== */
    /* Flecha de (0, 0) a (x, y) en un plano que se ajusta al tamaño del vector */
    function plano(x, y) {
        const max = Math.max(5, Math.ceil(Math.max(Math.abs(x), Math.abs(y)))), e = 100 / max, px = 120 + x * e, py = 120 - y * e, a = Math.atan2(120 - py, px - 120);
        const paso = Math.ceil(max / 5), marcas = [];
        for (let i = -Math.floor(max / paso) * paso; i <= max; i += paso) marcas.push(`<path d="M${120 + i * e} 14V226M14 ${120 - i * e}H226" stroke="#e2e8f0"/>`);
        const punta = g => `${px - 11 * Math.cos(a + g)} ${py + 11 * Math.sin(a + g)}`;
        return `<svg class="plano" viewBox="0 0 240 240" role="img" aria-label="Plano con una flecha desde el origen hasta (${f(x)}; ${f(y)})">${marcas.join('')}<path d="M10 120H230M120 10V230" stroke="#475569" stroke-width="2"/>
            ${x || y ? `<path d="M120 120L${px} ${py}" stroke="#166534" stroke-width="4"/><path d="M${px} ${py}L${punta(.45)}L${punta(-.45)}Z" fill="#166534" stroke="#166534"/>` : '<circle cx="120" cy="120" r="5" fill="#166534"/>'}
            <text x="222" y="114" font-size="13">x</text><text x="126" y="20" font-size="13">y</text><text x="14" y="236" font-size="12">Cada línea: ${paso}</text></svg>`;
    }
    const indice = n => '₀₁₂₃₄'[n];
    function calcular() {
        const x = val('v-x'), y = val('v-y'), m = +$('#filas').value, n = +$('#columnas').value, out = $('#lab-output');
        if (Number.isNaN(x) || Number.isNaN(y)) { out.innerHTML = FALTA; return; }
        const filas = Array.from({ length: m }, (_, i) => `<tr>${Array.from({ length: n }, (_, j) => `<td>a${indice(i + 1)}${indice(j + 1)}</td>`).join('')}</tr>`).join('');
        out.innerHTML = `<div class="fila-plano"><div>${plano(x, y)}</div><div><p>v = (${f(x)}; ${f(y)}) · dimensión 2</p><p>‖v‖ = √(${f(x * x)} + ${f(y * y)}) = <b>${f(Math.hypot(x, y))}</b></p>
            <table class="matrix" aria-label="Entradas de una matriz ${m} por ${n}"><tbody>${filas}</tbody></table><p>Orden <b>${m}×${n}</b>, con ${m * n} ${m * n === 1 ? 'entrada' : 'entradas'}. En Java la última es <b>M[${m - 1}][${n - 1}]</b>.</p></div></div>`;
        pedirComprobacion('d2');
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        {"pregunta": "Si m₃₂ representa una conexión en una matriz y Java usa índices desde cero, ¿cómo se consulta?", "opciones": ["M[2][1]", "M[3][2]", "M[3,2]", "M[4][1]"], "correcta": 0, "bien": "La posición matemática (3,2) corresponde a [2][1] en Java.", "mal": "Convierte cada índice matemático restando uno.", "objetivo": "o4"},
        {"pregunta": "double[] color = {255, 128, 0} representa matemáticamente:", "opciones": ["Una matriz 3×3", "Un vector de dimensión 3 en R³", "Una ecuación con tres incógnitas", "Un escalar"], "correcta": 1, "bien": "Un arreglo unidimensional con tres entradas es un vector de R³.", "mal": "Cuenta las componentes y observa que solo hay un índice.", "objetivo": "o1"},
        {"pregunta": "Una matriz B de orden 5×2 tiene:", "opciones": ["10 filas", "2 filas y 5 columnas", "5 filas y 2 columnas", "La misma cantidad de filas y columnas"], "correcta": 2, "bien": "En m×n, m indica filas y n indica columnas.", "mal": "Lee el orden de izquierda a derecha: filas × columnas.", "objetivo": "o1"},
        {"pregunta": "Con double[] v = {10.5, 20.0, -5.3}, ¿qué expresión devuelve la dimensión del vector en Java?", "opciones": ["v.size()", "v[3]", "v.length()", "v.length"], "correcta": 3, "bien": "Los arreglos de Java exponen su tamaño mediante la propiedad length.", "mal": "length es una propiedad; length() sería una llamada inexistente para arreglos.", "objetivo": "o4"},
        {"pregunta": "Un elemento aᵢⱼ de una matriz se ubica en:", "opciones": ["La fila j y columna i", "La fila i y columna j", "Siempre la diagonal principal", "La última fila"], "correcta": 1, "bien": "El primer subíndice identifica la fila y el segundo la columna.", "mal": "Conserva el orden i, j de la notación matricial.", "objetivo": "o1"},
        {"pregunta": "El vector (3,4) en R² termina en el punto:", "opciones": ["(4,3)", "(−3,−4)", "(3,4)", "(7,0)"], "correcta": 2, "bien": "Sus componentes son la coordenada x=3 y la coordenada y=4.", "mal": "La primera componente es la horizontal y la segunda la vertical.", "objetivo": "o3"},
        {"pregunta": "¿Qué representación distingue mejor un vector de una matriz en un programa?", "opciones": ["Una matriz siempre tiene una sola fila", "Dos variables booleanas", "Un texto frente a una imagen", "Un arreglo unidimensional frente a uno bidimensional"], "correcta": 3, "bien": "La cantidad de índices refleja la estructura que se está modelando.", "mal": "Relaciona la notación matemática con la cantidad de índices del arreglo.", "objetivo": "o2"},
        {"pregunta": "Para representar el vector geométrico (2,−1), ¿qué acción es adecuada?", "opciones": ["Dibujar una flecha desde el origen hasta (2,−1)", "Dibujar solo un punto en el eje y", "Usar una matriz 3×3 sin coordenadas", "Intercambiar sus componentes sin motivo"], "correcta": 0, "bien": "La flecha desde el origen muestra dirección y magnitud del vector.", "mal": "La representación debe conservar las dos componentes y su orientación.", "objetivo": "o3"}
    ];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular, comprobar, 'guardar-reflexion': guardarConclusion },
        alClic,
        alIniciar: () => { Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r)); pintarMisiones(); leerConclusion(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
