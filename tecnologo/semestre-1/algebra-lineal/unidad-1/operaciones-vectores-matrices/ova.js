(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-algebra-lineal-operaciones-vectores-matrices-v2', // v2: las misiones y los descubrimientos ahora se comprueban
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
    const CLAVE_CONCLUSION = 'ova-operaciones-vectores-matrices-reflexion';

    const K = {
        retos: {
            d1: {"q": "A y B son de orden 2×3. ¿Qué puedes hacer con ellas?", "ops": [["Sumarlas, pero no calcular AB", "¡Bien! Tienen el mismo orden, pero las 3 columnas de A no coinciden con las 2 filas de B."], ["Calcular AB, pero no sumarlas", "Es al revés: para sumar basta que tengan el mismo orden."], ["Las dos cosas", "Para AB, las columnas de A (3) deben ser iguales a las filas de B (2)."]]},
            d2: {"q": "Con A = [[1,2],[3,4]] y B = [[2,0],[1,2]], ¿qué muestran A·B y B·A?", "ops": [["Son distintas: el orden importa", "¡Bien! A·B empieza en 4 y B·A empieza en 2."], ["Son iguales, porque las dos son 2×2", "El tamaño del resultado es igual, pero mira las entradas."], ["B·A no existe", "Sí existe: las dos son 2×2."]]},
            d3: {"q": "Todos los precios de la matriz P suben un 10 %. ¿Cómo obtienes los nuevos?", "ops": [["1,1 · P", "¡Bien! Cada precio conserva el 100 % y suma un 10 %."], ["0,1 · P", "Eso da solo el aumento, no el precio nuevo."], ["P · P", "Eso multiplica precios entre sí. Aquí todos cambian en la misma proporción."]]}
        },
        misiones: {
            m1: {"tipo": "preguntas", "fin": "¡Misión cumplida! La matriz y la operación tienen sentido con el caso.", "preguntas": [{"q": "Si cada fila es una sede y cada columna un producto (maíz, arroz), ¿cuál es la matriz?", "ops": [["[[20,15],[30,10]]", "¡Bien! La fila 1 es Centro y la fila 2 es Sur."], ["[[20,30],[15,10]]", "Ahí las filas son los productos, no las sedes."], ["[[15,20],[10,30]]", "Las columnas quedaron al revés: primero va el maíz."]]}, {"q": "V guarda las ventas con el mismo orden de filas y columnas. ¿Cómo sabes lo que queda?", "ops": [["I − V, porque las dos son 2×2", "¡Bien! Restas entrada con entrada."], ["V − I, porque las dos son 2×2", "El orden importa: a lo que había se le quita lo vendido."], ["I · V, porque las dos son 2×2", "El producto combina filas con columnas: no descuenta ventas."]]}]},
            m2: {"tipo": "numeros", "fin": "¡Misión cumplida! I − V = [[15,12],[18,6]], 2·I = [[40,30],[60,20]] y 5·90 + 3·120 = 810.", "retos": [{"q": "En <b>I − V</b>, ¿cuántos bultos de maíz quedan en Centro?", "r": 15, "pista": "Fila 1, columna 1: 20 − 5."}, {"q": "En <b>I − V</b>, ¿cuántos bultos de arroz quedan en Sur?", "r": 6, "pista": "Fila 2, columna 2 de cada matriz."}, {"q": "En <b>2·I</b>, ¿cuál es la entrada de maíz en Sur?", "r": 60, "pista": "Multiplica por 2 la entrada de la fila 2, columna 1."}, {"q": "El maíz vale 90 y el arroz 120 (miles de pesos). ¿Cuántos miles vendió Centro?", "r": 810, "pista": "Fila por columna: 5·90 + 3·120."}]},
            m3: {"tipo": "clasifica", "fin": "¡Misión cumplida! Revisas las dimensiones antes de operar.", "cats": [["si", "Se puede"], ["no", "No se puede"]], "filas": [["<b>A + B</b>, con A de 3×2 y B de 2×3", "no", "Tienen 6 entradas cada una, pero el orden es distinto.", "Para sumar, filas y columnas deben ser iguales."], ["<b>A · B</b>, con A de 3×2 y B de 2×4", "si", "2 = 2, y el resultado es de 3×4.", "Compara las columnas de A con las filas de B."], ["<b>B · A</b>, con A de 3×2 y B de 2×4", "no", "Las 4 columnas de B no coinciden con las 3 filas de A.", "Ahora B va primero: mira sus columnas."], ["<b>5 · A</b>, con A de 3×2", "si", "Un número multiplica a cualquier matriz.", "¿El escalar exige alguna dimensión?"]]}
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
    const mat = m => `<table class="matrix" aria-label="Matriz"><tbody>${m.map(r => `<tr>${r.map(v => `<td>${f(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const producto = (A, B) => A.map(fila => B[0].map((_, j) => fila.reduce((s, x, k) => s + x * B[k][j], 0)));
    function calcular() {
        const A = [['a11', 'a12'], ['a21', 'a22']].map(r => r.map(val)), B = [['b11', 'b12'], ['b21', 'b22']].map(r => r.map(val)), k = val('k'), out = $('#lab-output');
        if ([...A.flat(), ...B.flat(), k].some(Number.isNaN)) { out.innerHTML = FALTA; return; }
        const AB = producto(A, B), BA = producto(B, A), iguales = AB.flat().every((v, i) => Math.abs(v - BA.flat()[i]) < 1e-9);
        out.innerHTML = `<div class="fila-m"><div><h3>A·B</h3>${mat(AB)}</div><div><h3>B·A</h3>${mat(BA)}</div><div><h3>k·A</h3>${mat(A.map(r => r.map(v => k * v)))}</div></div>`
            + `<p>(A·B)₁₁ = ${f(A[0][0])}·${f(B[0][0])} + ${f(A[0][1])}·${f(B[1][0])} = <b>${f(AB[0][0])}</b></p><p>${iguales ? 'Con estos datos A·B y B·A coinciden, pero es un caso particular.' : 'A·B y B·A son distintas: el orden importa.'}</p>`;
        pedirComprobacion('d2');
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        {"pregunta": "Se desea sumar matrices M de orden 5×2 y N de orden 2×5. ¿Qué procedimiento es correcto?", "opciones": ["La suma no está definida porque las dimensiones no son idénticas", "Sumar elementos correspondientes", "Multiplicar M por N", "Trasponer N sin justificar"], "correcta": 0, "bien": "La suma de matrices exige igual número de filas y columnas.", "mal": "Compara las dos dimensiones antes de sumar.", "objetivo": "o1"},
        {"pregunta": "En visión artificial, una matriz de píxeles P se multiplica por la matriz identidad I compatible. ¿Qué efecto se espera?", "opciones": ["La imagen se vuelve la matriz nula", "La imagen permanece idéntica", "Se intercambian filas y columnas", "Se duplica cada píxel"], "correcta": 1, "bien": "P·I = P: la identidad es el elemento neutro de la multiplicación matricial.", "mal": "Recuerda la propiedad de la matriz identidad.", "objetivo": "o1"},
        {"pregunta": "Si A es 2×3 y B es 3×4, ¿qué orden tiene AB?", "opciones": ["3×3", "4×2", "2×4", "2×3"], "correcta": 2, "bien": "Las dimensiones internas 3 coinciden y las externas producen una matriz 2×4.", "mal": "En AB conserva las filas de A y las columnas de B.", "objetivo": "o1"},
        {"pregunta": "Si A = [[1,2],[3,4]] y k = 3, ¿cuál es kA?", "opciones": ["[[4,5],[6,7]]", "[[3,2],[3,4]]", "[[1,6],[3,12]]", "[[3,6],[9,12]]"], "correcta": 3, "bien": "Se multiplica cada entrada por 3.", "mal": "Aplica el escalar a las cuatro entradas, no solo a una fila.", "objetivo": "o2"},
        {"pregunta": "¿Por qué AB no siempre es igual a BA?", "opciones": ["Porque las matrices no pueden tener números negativos", "Porque la multiplicación matricial combina filas de la primera con columnas de la segunda", "Porque la suma siempre cambia el orden", "Porque toda matriz es singular"], "correcta": 1, "bien": "La regla fila por columna depende del orden y puede incluso hacer que uno de los productos no exista.", "mal": "Revisa la naturaleza no conmutativa del producto matricial.", "objetivo": "o3"},
        {"pregunta": "Si la matriz I es el inventario inicial de una tienda y V sus ventas, ¿qué representa I − V?", "opciones": ["La matriz identidad", "El producto de inventario y ventas", "El inventario actualizado", "El inventario duplicado"], "correcta": 2, "bien": "Restar las ventas del inventario inicial deja las existencias restantes.", "mal": "Relaciona la operación con el significado de cada matriz.", "objetivo": "o1"},
        {"pregunta": "En un multiplicador de matrices en Java, ¿qué variable suele acumular cada producto fila-columna?", "opciones": ["Una condición booleana sin recorrido", "El índice de la fila sin cambiar", "El nombre de la clase", "Una variable suma que inicia en cero"], "correcta": 3, "bien": "El acumulador reúne A[i][k]·B[k][j] para formar C[i][j].", "mal": "Busca el ciclo interno y el acumulador de la entrada resultante.", "objetivo": "o4"},
        {"pregunta": "¿Qué condición debe verificarse antes de calcular AB?", "opciones": ["Columnas de A = filas de B", "Filas de A = filas de B siempre", "A y B deben ser cuadradas", "Todos los elementos deben ser positivos"], "correcta": 0, "bien": "La compatibilidad depende de las dimensiones internas.", "mal": "Escribe A(m×n) y B(n×p): el producto queda m×p.", "objetivo": "o1"},
        {"pregunta": "Con A = [[1,0],[2,1]] y B = [[3,1],[0,2]], ¿cuál es la entrada de la fila 2 y columna 1 de AB?", "opciones": ["3", "4", "5", "6"], "correcta": 3, "bien": "Fila 2 de A por columna 1 de B: 2·3 + 1·0 = 6.", "mal": "Toma la fila (2, 1) de A y la columna (3, 0) de B.", "objetivo": "o3"},
        {"pregunta": "A es 2×3 y B es 3×4. ¿Cómo se crea en Java la matriz para guardar AB?", "opciones": ["new double[3][3]", "new double[2][4]", "new double[4][2]", "new double[2][3]"], "correcta": 1, "bien": "AB tiene las filas de A y las columnas de B: A.length y B[0].length.", "mal": "Piensa qué orden tiene AB: filas de A y columnas de B.", "objetivo": "o4"}
    ];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular, comprobar, 'guardar-reflexion': guardarConclusion },
        alClic,
        alIniciar: () => { Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r)); pintarMisiones(); leerConclusion(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
