(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-algebra-lineal-matrices-inversas-determinantes-v2', // v2: las misiones y los descubrimientos ahora se comprueban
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
    const CLAVE_CONCLUSION = 'ova-matrices-inversas-determinantes-reflexion';

    const K = {
        retos: {
            d1: {"q": "A = [[2,4],[1,2]]. ¿Tiene inversa?", "ops": [["No, porque det(A) = 0", "¡Bien! 2·2 − 4·1 = 0: A es singular."], ["Sí, porque es cuadrada", "Ser cuadrada no basta: calcula ad − bc."], ["Sí, porque det(A) = 8", "8 sale de sumar. La fórmula resta: 2·2 − 4·1."]]},
            d2: {"q": "Con las filas (1, 2, 3), (4, 5, 6) y (7, 8, 9), ¿qué pasa?", "ops": [["El determinante es 0: es singular", "¡Bien! 1·(−3) − 2·(−6) + 3·(−3) = −3 + 12 − 9 = 0. No tiene inversa."], ["El determinante es 0: es invertible", "El valor está bien, pero con 0 no hay inversa."], ["El determinante no es 0: es invertible", "Escríbela en el laboratorio y revisa los signos + − +."]]},
            d3: {"q": "Un taller plantea x + y = 4 y 2x + 2y = 8. ¿Qué concluyes?", "ops": [["Hay infinitas soluciones", "¡Bien! det = 0 y la segunda ecuación es el doble de la primera."], ["No hay solución", "det = 0, pero las ecuaciones no se contradicen: 8 es el doble de 4."], ["Hay una sola solución", "El determinante es 1·2 − 1·2 = 0: no puede haber una sola."]]}
        },
        misiones: {
            m1: {"tipo": "preguntas", "fin": "¡Misión cumplida! El caso ya es una ecuación matricial.", "preguntas": [{"q": "Si las filas son las máquinas y las columnas, hamacas y mochilas, ¿cuál es A?", "ops": [["[[2,1],[1,1]]", "¡Bien! Máquina 1: 2 y 1 horas. Máquina 2: 1 y 1."], ["[[2,1],[7,4]]", "7 y 4 son las horas disponibles: van en B."], ["[[1,2],[1,1]]", "En la máquina 1, la hamaca gasta 2 horas y la mochila 1."]]}, {"q": "¿Qué debes revisar antes de usar X = A⁻¹B?", "ops": [["Que det(A) no sea cero", "¡Bien! Sin inversa, la fórmula no existe."], ["Que B no tenga ceros", "B puede tener ceros. Lo que importa es que exista A⁻¹."], ["Que det(A) sea positivo", "Puede ser negativo: basta con que no sea cero."]]}]},
            m2: {"tipo": "numeros", "fin": "¡Misión cumplida! X = [[1,−1],[−1,2]]·[7, 4] = [3, 1]. Comprueba: 2·3 + 1 = 7 y 3 + 1 = 4.", "retos": [{"q": "¿Cuánto vale <b>det(A)</b>?", "r": 1, "pista": "2·1 − 1·1."}, {"q": "¿Cuántas <b>hamacas</b> puede hacer?", "r": 3, "pista": "Primera fila de A⁻¹ por B: 1·7 − 1·4."}, {"q": "¿Cuántas <b>mochilas</b> puede hacer?", "r": 1, "pista": "Segunda fila de A⁻¹ por B: −1·7 + 2·4."}, {"q": "Otra matriz: ¿cuánto vale el determinante de [[1,0,2],[0,3,1],[1,1,1]]?", "r": -4, "pista": "1·(3·1 − 1·1) − 0 + 2·(0·1 − 3·1)."}]},
            m3: {"tipo": "clasifica", "fin": "¡Misión cumplida! El determinante avisa y las ecuaciones confirman.", "cats": [["una", "Una"], ["inf", "Infinitas"], ["nin", "Ninguna"]], "filas": [["3x + 2y = 8 &nbsp;y&nbsp; x + 4y = 6", "una", "det = 3·4 − 2·1 = 10, distinto de cero.", "Calcula 3·4 − 2·1."], ["x + 3y = 2 &nbsp;y&nbsp; 3x + 9y = 6", "inf", "det = 0 y la segunda es el triple de la primera.", "det = 0. ¿6 también es el triple de 2?"], ["x − y = 1 &nbsp;y&nbsp; 2x − 2y = 5", "nin", "det = 0 y se contradicen: el doble de 1 es 2, no 5.", "det = 0. Multiplica la primera por 2 y compara."], ["AX = B con <b>det(A) = −8</b>", "una", "Es negativo, pero no es cero: hay inversa.", "¿El determinante es cero?"]]}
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
    function calcular() {
        const [a, b, e, c, d, g, h, i, j] = ['a11', 'a12', 'a13', 'a21', 'a22', 'a23', 'a31', 'a32', 'a33'].map(val), out = $('#lab-output');
        if ([a, b, c, d, e, g, h, i, j].some(Number.isNaN)) { out.innerHTML = FALTA; return; }
        const t1 = a * (d * j - g * i), t2 = -b * (c * j - g * h), t3 = e * (c * i - d * h), det3 = t1 + t2 + t3, det2 = a * d - b * c, par = v => (v < 0 ? `(${f(v)})` : f(v));
        out.innerHTML = `<h3>Matriz 3×3</h3><p>det(A) = ${f(t1)} + ${par(t2)} + ${par(t3)} = <b>${f(det3)}</b> → ${Math.abs(det3) > 1e-9 ? 'es invertible.' : 'es singular: no tiene inversa.'}</p>
            <h3>Esquina 2×2: [[${f(a)}; ${f(b)}], [${f(c)}; ${f(d)}]]</h3><p>det = ${f(a)}·${par(d)} − ${par(b)}·${par(c)} = <b>${f(det2)}</b></p>`
            + (Math.abs(det2) > 1e-9 ? `<p>Su inversa es:</p>${mat([[d / det2, -b / det2], [-c / det2, a / det2]])}` : '<p>Esta parte no tiene inversa porque su determinante es cero.</p>');
        pedirComprobacion('d2');
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        {"pregunta": "¿Qué indica det(A) ≠ 0 para una matriz cuadrada?", "opciones": ["Que A es invertible", "Que A es necesariamente diagonal", "Que A no tiene entradas negativas", "Que A es rectangular"], "correcta": 0, "bien": "Un determinante distinto de cero garantiza la existencia de la inversa.", "mal": "Relaciona invertibilidad con el valor cero o no cero del determinante.", "objetivo": "o1"},
        {"pregunta": "Para A=[[2,1],[3,4]], ¿cuál es det(A)?", "opciones": ["11", "5", "−5", "8"], "correcta": 1, "bien": "det(A)=2·4−1·3=5.", "mal": "Usa ad−bc para una matriz 2×2.", "objetivo": "o2"},
        {"pregunta": "Al calcular un determinante 3×3 por cofactores, ¿qué se hace?", "opciones": ["Multiplicar solo la diagonal principal", "Sumar todas las entradas sin signos", "Expandir por una fila o columna con signos alternados", "Dividir cada entrada por tres"], "correcta": 2, "bien": "La expansión por cofactores combina entradas, menores y signos alternados.", "mal": "No confundas la regla de Sarrus con una suma directa.", "objetivo": "o2"},
        {"pregunta": "Si A=[[a,b],[c,d]] y det(A)=ad−bc≠0, ¿qué matriz es A⁻¹?", "opciones": ["(ad−bc)[[d,−b],[−c,a]]", "[[a,b],[c,d]]/2", "[[d,b],[c,a]]", "(1/(ad−bc))[[d,−b],[−c,a]]"], "correcta": 3, "bien": "La fórmula intercambia a,d, cambia signos de b,c y divide por el determinante.", "mal": "Revisa cada paso de la fórmula de la inversa 2×2.", "objetivo": "o3"},
        {"pregunta": "En AX=B, cuando A es invertible, ¿cómo se obtiene X?", "opciones": ["X=AB⁻¹ siempre", "X=A⁻¹B", "X=A+B", "X=B−A"], "correcta": 1, "bien": "Multiplicar a la izquierda por A⁻¹ produce A⁻¹AX=A⁻¹B y queda X=A⁻¹B.", "mal": "Despeja X multiplicando por la inversa en el lado correcto.", "objetivo": "o4"},
        {"pregunta": "Una matriz con det(A)=0 se interpreta como:", "opciones": ["Invertible con dos inversas", "Ortogonal necesariamente", "Singular; no tiene inversa y sus restricciones son dependientes", "Una matriz identidad"], "correcta": 2, "bien": "El determinante cero implica singularidad y pérdida de invertibilidad.", "mal": "El caso cero es justamente la excepción para aplicar la fórmula de la inversa.", "objetivo": "o5"},
        {"pregunta": "¿Qué comprobación confirma una inversa calculada?", "opciones": ["A·A⁻¹=A", "A+A⁻¹=0 siempre", "det(A)=0", "A·A⁻¹=I"], "correcta": 3, "bien": "El producto de una matriz invertible por su inversa es la identidad.", "mal": "Busca la propiedad que define a la matriz inversa.", "objetivo": "o3"},
        {"pregunta": "Si det(A)=0 en un modelo AX=B, ¿qué afirmación es segura?", "opciones": ["No puede usarse X=A⁻¹B; hay que analizar compatibilidad por otro método", "Siempre hay solución única", "B debe ser la matriz identidad", "La solución se obtiene dividiendo por cero"], "correcta": 0, "bien": "La fórmula con A⁻¹ no está disponible; el sistema requiere otro análisis.", "mal": "Primero decide si existe la inversa antes de despejar con ella.", "objetivo": "o5"}
    ];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular, comprobar, 'guardar-reflexion': guardarConclusion },
        alClic,
        alIniciar: () => { Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r)); pintarMisiones(); leerConclusion(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
