(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-algebra-lineal-algebra-lineal-desarrolladores-v2', // v2: las misiones y los descubrimientos ahora se comprueban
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
    const CLAVE_CONCLUSION = 'ova-algebra-lineal-desarrolladores-reflexion';

    const K = {
        retos: {
            d1: {"q": "u·v = 0, y ni u ni v son el vector nulo. ¿Qué ángulo forman?", "ops": [["90°", "¡Bien! Si u·v = 0, cos θ = 0 y el ángulo es de 90°."], ["0°", "Con 0° el coseno vale 1, y u·v sería positivo."], ["180°", "Con 180° el coseno vale −1, y u·v sería negativo."]]},
            d2: {"q": "Con u = (1, 0, 0) y w = (−1, 0, 0), ¿qué ángulo resulta?", "ops": [["180°", "¡Bien! u·w = −1 y las normas valen 1: cos θ = −1. Son opuestos."], ["0°", "Tienen la misma recta, pero sentidos contrarios. Pruébalo en el laboratorio."], ["90°", "Para 90° el producto escalar debería ser 0, y aquí es −1."]]},
            d3: {"q": "Dos turistas califican con números de 1 a 5. ¿Puede salir un ángulo mayor que 90°?", "ops": [["No, porque el producto escalar siempre es positivo", "¡Bien! Al multiplicar y sumar números positivos, u·v es positivo y el ángulo es menor que 90°."], ["Sí, si sus gustos son muy distintos", "Aunque sean distintos, todas las componentes son positivas. Mira el signo de u·v."], ["Sí, si uno califica todo con 1", "(1, 1, 1) también tiene componentes positivas. Mira el signo de u·v."]]}
        },
        misiones: {
            m1: {"tipo": "preguntas", "fin": "¡Misión cumplida! Representaste los gustos y elegiste la medida adecuada.", "preguntas": [{"q": "¿Qué vectores representan a Ana y a Beto?", "ops": [["u = (5, 3, 4) y v = (4, 2, 5)", "¡Bien! Cada persona es un vector y las dos usan el mismo orden: playa, río, gastronomía."], ["u = (5, 4), v = (3, 2) y w = (4, 5)", "Así cada vector es un lugar, no una persona."], ["u = (5, 3, 4) y v = (5, 2, 4)", "Las notas de Beto quedaron en otro orden: 4 es playa y 5 es gastronomía."]]}, {"q": "¿Qué cálculo mide qué tan parecidos son sus gustos?", "ops": [["El ángulo entre u y v", "¡Bien! Mientras más pequeño sea, más parecida es la dirección de los dos vectores."], ["El producto vectorial u × v", "Ese da una normal: sirve para superficies en 3D."], ["La suma u + v", "Sumar mezcla las notas, pero no las compara."]]}]},
            m2: {"tipo": "numeros", "fin": "¡Misión cumplida! u·v = 20 + 6 + 20 = 46; cos θ = 46/√(50·45) ≈ 0,97 y θ ≈ 14,1°; ‖n‖ = √(9 + 16) = 5.", "retos": [{"q": "¿Cuánto vale u·v?", "r": 46, "pista": "Multiplica 5·4, 3·2 y 4·5, y suma."}, {"q": "¿Cuántos grados mide el ángulo entre u y v? Escribe un decimal.", "r": 14.125, "tol": 0.13, "pista": "‖u‖ = √50 y ‖v‖ = √45. Divide 46 entre √50·√45 y aplica arcocoseno."}, {"q": "Otra parte de la aplicación dibuja en 3D. ¿Cuál es la norma de n = (0, 3, 4)?", "r": 5, "pista": "Suma los cuadrados y saca la raíz."}]},
            m3: {"tipo": "clasifica", "fin": "¡Misión cumplida! Aplicaste la regla y no solo la impresión.", "cats": [["si", "Recomendar lo mismo"], ["no", "Buscar algo distinto"]], "filas": [["Ana (5, 3, 4) y Beto (4, 2, 5), con ángulo de <b>14,1°</b>", "si", "14,1° es menor que 30°.", "Compara 14,1° con el límite de 30°."], ["(5, 1, 1) y (1, 1, 5), con <b>cos θ = 11/27</b>", "no", "11/27 ≈ 0,41 no supera 0,87: el ángulo es de unos 66°.", "Haz la división 11 ÷ 27 y compárala con 0,87."], ["<b>(4, 4, 2)</b> y <b>(2, 2, 1)</b>", "si", "El primero es el doble del segundo: forman 0°.", "¿Uno es múltiplo del otro? Entonces, ¿qué ángulo forman?"], ["(1, 0, 0) y (0, 0, 1), con <b>u·v = 0</b>", "no", "Son perpendiculares: 90°.", "Si el producto escalar es 0, el ángulo es de 90°."]]}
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
    function calcular() {
        const u = ['u1', 'u2', 'u3'].map(val), w = ['w1', 'w2', 'w3'].map(val), out = $('#lab-output');
        if ([...u, ...w].some(Number.isNaN)) { out.innerHTML = FALTA; return; }
        const punto = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], nu = Math.hypot(...u), nw = Math.hypot(...w);
        const cruz = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
        const angulo = nu && nw ? Math.acos(Math.min(1, Math.max(-1, punto / (nu * nw)))) * 180 / Math.PI : NaN;
        out.innerHTML = `<h3>Lectura geométrica</h3><p>u·w = <b>${f(punto)}</b> · ‖u‖ = ${f(nu)} · ‖w‖ = ${f(nw)}</p>`
            + (Number.isNaN(angulo) ? '<p>Uno de los vectores es nulo: no forma ángulo.</p>' : `<p>cos θ = (u·w)/(‖u‖‖w‖) = ${f(punto / (nu * nw))} → θ ≈ <b>${f(angulo)}°</b></p>`)
            + `<p>u×w = <b>(${cruz.map(f).join('; ')})</b>. Su norma, ${f(Math.hypot(...cruz))}, es el área del paralelogramo.</p>`;
        pedirComprobacion('d2');
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        {"pregunta": "Si el producto escalar de dos vectores de velocidad es negativo, ¿qué significa físicamente?", "opciones": ["Forman un ángulo obtuso y sus componentes se oponen parcialmente", "Son necesariamente perpendiculares", "Tienen la misma dirección", "Uno de los vectores es el vector cero"], "correcta": 0, "bien": "Correcto: un producto escalar negativo indica un ángulo mayor que 90°.", "mal": "Pista: el signo del producto escalar informa sobre el ángulo entre los vectores.", "objetivo": "o1"},
        {"pregunta": "¿Por qué el producto cruz es vital para los motores de iluminación 3D?", "opciones": ["Porque convierte cualquier vector en un escalar", "Porque devuelve la normal de una superficie y permite orientar la luz", "Porque elimina todas las coordenadas", "Porque reemplaza las matrices de transformación"], "correcta": 1, "bien": "La normal permite calcular cómo incide la luz sobre una superficie.", "mal": "Relaciona el producto cruz con un vector perpendicular al plano.", "objetivo": "o2"},
        {"pregunta": "¿Cuál es el producto escalar de u = (1, 2, 3) y v = (4, 0, −1)?", "opciones": ["1", "7", "4", "−1"], "correcta": 0, "bien": "1·4 + 2·0 + 3·(−1) = 1.", "mal": "Multiplica componentes correspondientes y luego suma: 4 + 0 − 3.", "objetivo": "o1"},
        {"pregunta": "Si el producto escalar de dos vectores es 0 y ambos son no nulos, ¿qué relación tienen?", "opciones": ["Son paralelos", "Son opuestos", "Tienen igual norma", "Son perpendiculares"], "correcta": 3, "bien": "El producto escalar cero caracteriza la ortogonalidad para vectores no nulos.", "mal": "Usa u·v = ||u||||v||cos(θ): ¿qué valor debe tomar cos(θ)?", "objetivo": "o1"},
        {"pregunta": "¿Qué tipo de resultado entrega el producto cruz u × v?", "opciones": ["Un número real", "Un vector perpendicular a ambos", "Una matriz diagonal", "Una proposición lógica"], "correcta": 1, "bien": "El producto cruz en R³ produce un vector normal a los dos vectores originales.", "mal": "No confundas producto punto (escalar) con producto cruz (vectorial).", "objetivo": "o2"},
        {"pregunta": "Para normalizar el vector n = (0, 0, 5), ¿cuál es el vector unitario correspondiente?", "opciones": ["(0, 0, 5)", "(1, 1, 1)", "(0, 0, 1)", "(5, 0, 0)"], "correcta": 2, "bien": "Se divide cada componente por ||n|| = 5; queda (0, 0, 1).", "mal": "Calcula primero la norma y divide todas las componentes por ella.", "objetivo": "o2"},
        {"pregunta": "En Java, ¿qué patrón calcula iterativamente el producto escalar de dos arreglos de igual longitud?", "opciones": ["Un ciclo que recorre solo la última posición", "sum = u[i] + v[i] solo para i=0", "u[i] / v[i] sin acumulador", "sum += u[i] * v[i] dentro de un ciclo"], "correcta": 3, "bien": "El acumulador suma los productos de cada par de componentes.", "mal": "El producto escalar necesita recorrer todas las posiciones y acumular.", "objetivo": "o3"},
        {"pregunta": "Un algoritmo calcula una normal con un producto cruz y luego la usa para iluminación. ¿Qué debe comprobar antes de dividir por su norma?", "opciones": ["Que la norma no sea cero", "Que todos los componentes sean enteros", "Que el vector tenga dos componentes", "Que el producto escalar sea negativo"], "correcta": 0, "bien": "Un vector nulo no puede normalizarse porque implicaría dividir entre cero.", "mal": "Revisa la condición matemática necesaria para obtener un vector unitario.", "objetivo": "o2"},
        {"pregunta": "¿Qué ángulo forman (1, 0, 0) y (1, 1, 0)?", "opciones": ["30°", "45°", "60°", "90°"], "correcta": 1, "bien": "u·v = 1 y las normas son 1 y √2: cos θ = 1/√2 y θ = 45°.", "mal": "Calcula cos θ = (u·v)/(‖u‖‖v‖) con u·v = 1.", "objetivo": "o1"},
        {"pregunta": "Con u = {2, 1, 3} y v = {1, 4, 2}, un ciclo hace suma += u[i] * v[i] desde suma = 0. ¿Cuánto vale suma al terminar?", "opciones": ["6", "13", "12", "36"], "correcta": 2, "bien": "suma pasa por 2, 6 y 12.", "mal": "Suma los tres productos: 2·1, 1·4 y 3·2.", "objetivo": "o3"}
    ];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular, comprobar, 'guardar-reflexion': guardarConclusion },
        alClic,
        alIniciar: () => { Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r)); pintarMisiones(); leerConclusion(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
