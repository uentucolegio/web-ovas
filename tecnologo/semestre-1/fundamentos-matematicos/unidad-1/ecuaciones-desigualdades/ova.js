/* =========================================================
   OVA «Ecuaciones y desigualdades en software» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-matematicos-ecuaciones-desigualdades-v2',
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
            d1: {"desc": "d1", "pasos": [{"t": "1 · El caso", "x": "El sensor de un canal marca <b>8 cm</b> de agua y el nivel sube <b>3 cm por hora</b>. ¿En cuántas horas marcará <b>29 cm</b>?", "c": "El caso"}, {"t": "2 · Constantes y variable", "x": "8, 3 y 29 son datos fijos: <b>constantes</b>. Lo que no sabemos es el número de horas: la <b>variable</b> x.", "e": "x = horas que pasan", "c": "Constantes y variable"}, {"t": "3 · Modelo", "x": "Lo que sube es 3 por cada hora, más los 8 que ya había. Eso debe dar 29.", "e": "3x + 8 = 29", "c": "Modelo"}, {"t": "4 · Resolver", "x": "Resta 8 en los dos lados y luego divide entre 3.", "e": "3x = 29 − 8 = 21\nx = 21 ÷ 3 = 7", "c": "Resolver"}, {"t": "5 · Verificar", "x": "Marcará 29 cm a las 7 horas.", "e": "3 · 7 + 8 = 21 + 8 = 29  ✓", "c": "Verificar"}]},
            signo: {"pasos": [{"t": "1 · La regla", "x": "Un sistema avisa cuando <b>−2x &gt; 6</b>. ¿Con qué valores de x avisa?", "e": "−2x &gt; 6", "c": "La regla"}, {"t": "2 · Dividir entre −2", "x": "Para dejar sola la x, divide los dos lados entre −2. Como es negativo, &gt; pasa a ser &lt;.", "e": "−2x ÷ (−2)  &lt;  6 ÷ (−2)", "c": "Dividir entre −2"}, {"t": "3 · Solución", "x": "Sirven todos los números menores que −3.", "e": "x &lt; −3", "c": "Solución"}, {"t": "4 · Probar uno que cumple", "x": "Toma x = −4.", "e": "−2 · (−4) = 8   →   8 &gt; 6  ✓", "c": "Probar uno que cumple"}, {"t": "5 · Probar el extremo", "x": "Con x = −3 da justo 6, y 6 no es mayor que 6: el −3 queda por fuera.", "e": "−2 · (−3) = 6   →   6 &gt; 6  ✗", "c": "Probar el extremo"}]}
        },
        alternar: {
            intervalos: {"estados": [["x < −3", "<p class=\"formula\">(−∞, −3)</p><svg class=\"recta-svg\" viewBox=\"0 0 760 92\" role=\"img\" aria-label=\"Recta numérica con la solución marcada\"><path d=\"M16 40H744\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M60 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"60\" y=\"80\">−10</text><path d=\"M92 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M124 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"124\" y=\"80\">−8</text><path d=\"M156 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M188 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"188\" y=\"80\">−6</text><path d=\"M220 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M252 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"252\" y=\"80\">−4</text><path d=\"M284 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"284\" y=\"80\">−3</text><path d=\"M316 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"316\" y=\"80\">−2</text><path d=\"M348 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M380 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"380\" y=\"80\">0</text><path d=\"M412 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M444 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"444\" y=\"80\">2</text><path d=\"M476 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M508 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"508\" y=\"80\">4</text><path d=\"M540 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M572 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"572\" y=\"80\">6</text><path d=\"M604 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M636 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"636\" y=\"80\">8</text><path d=\"M668 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M700 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"700\" y=\"80\">10</text><path d=\"M24 40H284\" stroke=\"#fde047\" stroke-width=\"8\"/><path d=\"M10 40l18 -11v22z\" fill=\"#fde047\"/><circle cx=\"284\" cy=\"40\" r=\"10\" fill=\"#1f3d31\" stroke=\"#fde047\" stroke-width=\"4\"/></svg><p>Paréntesis y círculo vacío: el −3 <b>no</b> entra.</p>"], ["x ≥ 5", "<p class=\"formula\">[5, ∞)</p><svg class=\"recta-svg\" viewBox=\"0 0 760 92\" role=\"img\" aria-label=\"Recta numérica con la solución marcada\"><path d=\"M16 40H744\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M60 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"60\" y=\"80\">−10</text><path d=\"M92 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M124 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"124\" y=\"80\">−8</text><path d=\"M156 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M188 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"188\" y=\"80\">−6</text><path d=\"M220 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M252 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"252\" y=\"80\">−4</text><path d=\"M284 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M316 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"316\" y=\"80\">−2</text><path d=\"M348 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M380 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"380\" y=\"80\">0</text><path d=\"M412 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M444 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"444\" y=\"80\">2</text><path d=\"M476 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M508 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"508\" y=\"80\">4</text><path d=\"M540 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"540\" y=\"80\">5</text><path d=\"M572 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"572\" y=\"80\">6</text><path d=\"M604 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M636 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"636\" y=\"80\">8</text><path d=\"M668 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M700 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"700\" y=\"80\">10</text><path d=\"M540 40H736\" stroke=\"#fde047\" stroke-width=\"8\"/><path d=\"M750 40l-18 -11v22z\" fill=\"#fde047\"/><circle cx=\"540\" cy=\"40\" r=\"10\" fill=\"#fde047\" stroke=\"#fde047\" stroke-width=\"4\"/></svg><p>Corchete y círculo lleno: el 5 <b>sí</b> entra.</p>"], ["x ≤ 2", "<p class=\"formula\">(−∞, 2]</p><svg class=\"recta-svg\" viewBox=\"0 0 760 92\" role=\"img\" aria-label=\"Recta numérica con la solución marcada\"><path d=\"M16 40H744\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M60 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"60\" y=\"80\">−10</text><path d=\"M92 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M124 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"124\" y=\"80\">−8</text><path d=\"M156 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M188 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"188\" y=\"80\">−6</text><path d=\"M220 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M252 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"252\" y=\"80\">−4</text><path d=\"M284 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M316 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"316\" y=\"80\">−2</text><path d=\"M348 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M380 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"380\" y=\"80\">0</text><path d=\"M412 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M444 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"444\" y=\"80\">2</text><path d=\"M476 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M508 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"508\" y=\"80\">4</text><path d=\"M540 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M572 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"572\" y=\"80\">6</text><path d=\"M604 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M636 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"636\" y=\"80\">8</text><path d=\"M668 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M700 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"700\" y=\"80\">10</text><path d=\"M24 40H444\" stroke=\"#fde047\" stroke-width=\"8\"/><path d=\"M10 40l18 -11v22z\" fill=\"#fde047\"/><circle cx=\"444\" cy=\"40\" r=\"10\" fill=\"#fde047\" stroke=\"#fde047\" stroke-width=\"4\"/></svg><p>Todos los menores que 2 y también el 2.</p>"], ["−4 ≤ t < 6", "<p class=\"formula\">[−4, 6)</p><svg class=\"recta-svg\" viewBox=\"0 0 760 92\" role=\"img\" aria-label=\"Recta numérica con la solución marcada\"><path d=\"M16 40H744\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M60 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"60\" y=\"80\">−10</text><path d=\"M92 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M124 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"124\" y=\"80\">−8</text><path d=\"M156 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M188 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"188\" y=\"80\">−6</text><path d=\"M220 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M252 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"252\" y=\"80\">−4</text><path d=\"M284 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M316 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"316\" y=\"80\">−2</text><path d=\"M348 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M380 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"380\" y=\"80\">0</text><path d=\"M412 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M444 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"444\" y=\"80\">2</text><path d=\"M476 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M508 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"508\" y=\"80\">4</text><path d=\"M540 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M572 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"572\" y=\"80\">6</text><path d=\"M604 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M636 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"636\" y=\"80\">8</text><path d=\"M668 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><path d=\"M700 33V47\" stroke=\"#f1f5f2\" stroke-width=\"2\"/><text x=\"700\" y=\"80\">10</text><path d=\"M252 40H572\" stroke=\"#fde047\" stroke-width=\"8\"/><circle cx=\"252\" cy=\"40\" r=\"10\" fill=\"#fde047\" stroke=\"#fde047\" stroke-width=\"4\"/><circle cx=\"572\" cy=\"40\" r=\"10\" fill=\"#1f3d31\" stroke=\"#fde047\" stroke-width=\"4\"/></svg><p>Un rango con dos límites: el −4 entra y el 6 no.</p>"]]},
            d3: {"desc": "d3", "estados": [["Un límite", "<pre class=\"pasos-cmd\"><code>double humedad = 25;\nif (humedad &lt; 30) {\n    System.out.println(\"Regar\");\n}</code></pre><p>25 &lt; 30 es verdadero: imprime <b>Regar</b>. Con 30 no imprimiría nada, porque &lt; no incluye el límite.</p>"], ["Un rango", "<pre class=\"pasos-cmd\"><code>double t = 6;\nif (t &gt;= 2 &amp;&amp; t &lt;= 8) {\n    System.out.println(\"Vacuna bien conservada\");\n}</code></pre><p>El rango 2 ≤ t ≤ 8 se parte en dos condiciones unidas con <b>&amp;&amp;</b> (y): deben cumplirse las dos.</p>"], ["Un error común", "<pre class=\"pasos-cmd\"><code>int x = 5;\nif (x = 5) { }    // error: no compila\nif (x == 5) { }   // correcto: compara</code></pre><p>Un solo <b>=</b> guarda un valor; <b>==</b> compara. Java tampoco entiende 2 &lt;= t &lt;= 8 escrito de corrido.</p>"]]}
        },
        retos: {
            d1: {"q": "Un servidor tiene <b>12 GB</b> ocupados y recibe <b>4 GB por día</b>. ¿Qué modelo dice en cuántos días (x) llega a <b>60 GB</b>?", "ops": [["4x + 12 = 60", true, "¡Bien! 4 por cada día más los 12 que ya había. La solución es x = 12."], ["12x + 4 = 60", false, "Están cruzados: lo que se repite cada día son 4 GB."], ["4x − 12 = 60", false, "Los 12 GB ya estaban ocupados: se suman."]], "desc": "d1"},
            d2: {"q": "¿Por qué x = −3 <b>no</b> es solución de −2x &gt; 6?", "ops": [["Porque da 6, y 6 no es mayor que 6", true, "¡Bien! −2 · (−3) = 6. El extremo no entra cuando el signo es &gt;."], ["Porque da −6", false, "Negativo por negativo es positivo: −2 · (−3) = 6."], ["Porque es un número negativo", false, "−4 también es negativo y sí cumple: da 8."]], "desc": "d2"},
            d3: {"q": "¿Qué condición acepta solo edades de 18 a 60, con los dos extremos?", "ops": [["edad >= 18 && edad <= 60", true, "¡Bien! Las dos condiciones deben cumplirse a la vez."], ["edad > 18 && edad < 60", false, "Así quedan por fuera el 18 y el 60."], ["edad >= 18 || edad <= 60", false, "|| significa «o»: cualquier edad cumpliría al menos una."]], "desc": "d3"}
        },
        misiones: {
            m1: {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Separas bien los datos fijos de la incógnita.", "preguntas": [{"q": "Un bus sale de Montería con 15 pasajeros y en cada parada suben 4. ¿En cuántas paradas (x) lleva 35?", "ops": [["4x + 15 = 35", "¡Bien! 4 por cada parada más los 15 del comienzo."], ["15x + 4 = 35", "Están cruzados: 15 es el dato inicial, no lo que se repite."], ["4x = 35 + 15", "Los 15 ya iban en el bus: hacen parte de los 35."]]}, {"q": "La nube cuesta $20.000 fijos más $3.000 por GB (x). No puedes pasar de $50.000. ¿Qué lo representa?", "ops": [["3000x + 20000 ≤ 50000", "¡Bien! «No pasar de» permite gastar 50.000 o menos."], ["3000x + 20000 ≥ 50000", "Eso obliga a gastar 50.000 o más."], ["20000x + 3000 ≤ 50000", "El valor que se repite por cada GB es 3.000."]]}]},
            m2: {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida!", "explica": "4 · 5 + 15 = 35 · 3000 · 10 + 20000 = 50000 · −5 · (−4) = 20.", "retos": [{"q": "<b>El bus.</b> 4x + 15 = 35. ¿Cuánto vale x?", "r": ["5", "x=5"], "pista": "Resta 15 en los dos lados y divide entre 4."}, {"q": "<b>La nube.</b> 3000x + 20000 ≤ 50000. ¿Cuántos GB puedes usar como máximo?", "r": ["10", "x=10", "x≤10"], "pista": "Resta 20000 y divide entre 3000."}, {"q": "<b>El signo.</b> −5x ≥ 20. ¿Cuál es el mayor valor que puede tomar x?", "r": ["-4", "x=-4", "x≤-4"], "pista": "Al dividir entre −5 el signo se invierte: queda x ≤ …"}]},
            m3: {"tipo": "clasifica", "xp": 30, "insignia": "m3", "fin": "¡Misión cumplida! Revisas los límites con cuidado.", "cats": [["si", "Se cumple"], ["no", "No se cumple"]], "filas": [["if (humedad < 30) con humedad = <b>30</b>", "no", "30 no es menor que 30: no riega.", "¿El signo < incluye el límite?"], ["if (nota >= 3.0) con nota = <b>3.0</b>", "si", ">= incluye el límite: aprueba.", "Mira si el signo incluye el igual."], ["−2x > 6 con x = <b>−5</b>", "si", "−2 · (−5) = 10, y 10 > 6.", "Negativo por negativo da positivo."], ["−2x > 6 con x = <b>4</b>", "no", "−2 · 4 = −8, que no es mayor que 6.", "Reemplaza la x y calcula."], ["if (t >= 2 && t <= 8) con t = <b>9</b>", "no", "9 cumple la primera, pero no la segunda.", "Con && deben cumplirse las dos."]]}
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

    /* Conclusión del reto para entregar: solo se guarda en este navegador, no suma XP */
    const CLAVE_CONCLUSION = 'ova-ecuaciones-desigualdades-reflexion';
    function iniciarConclusion() { try { $('#reflexion').value = localStorage.getItem(CLAVE_CONCLUSION) || ''; } catch (e) { /* sin almacenamiento */ } }
    function guardarConclusion() {
        const t = $('#reflexion').value.trim();
        if (t) { try { localStorage.setItem(CLAVE_CONCLUSION, t); } catch (e) { /* sin almacenamiento */ } }
        retro('reflexion', Boolean(t), t ? 'Guardado en este navegador. Cópialo para entregarlo en el aula virtual.' : 'Escribe tu respuesta antes de guardar.');
    }

    /* Lee un número escrito con coma o punto; vacío o texto no valen */
    const leer = id => { const t = $('#' + id).value.trim().replace(/−/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    const FALTA = '<p class="retro mal">Escribe un número en cada campo.</p>';

    /* ---------- Validador: ax + b = c y prueba de −2x > 6 ---------- */
    const probados = new Set();
    function calcular() {
        const a = leer('eq-a'), b = leer('eq-b'), c = leer('eq-c'), x = leer('ineq'), out = $('#lab-output');
        if ([a, b, c, x].some(Number.isNaN)) { out.innerHTML = FALTA; return; }
        const n = v => numCo(v, 4), termino = v => (v < 0 ? `− ${n(-v)}` : `+ ${n(v)}`), par = v => (v < 0 ? `(${n(v)})` : n(v));
        let h = `<p><b>Ecuación:</b> ${n(a)}x ${termino(b)} = ${n(c)}</p>`;
        if (a === 0) h += b === c ? '<p>Con a = 0 la x desaparece y queda una igualdad verdadera: sirve cualquier x.</p>' : `<p>Con a = 0 la x desaparece y queda ${n(b)} = ${n(c)}, que es falso: no hay solución.</p>`;
        else {
            const s = (c - b) / a, exacta = Math.abs(+s.toFixed(4) - s) < 1e-12;
            h += `<p>x = (${n(c)} − ${par(b)}) ÷ ${par(a)} ${exacta ? '=' : '≈'} <b>${n(s)}</b></p>`;
        }
        const v = -2 * x, ok = v > 6;
        h += `<p style="margin-top:10px"><b>Desigualdad −2x &gt; 6</b> con x = ${n(x)}:</p><p>−2 · ${par(x)} = ${n(v)}. ¿${n(v)} &gt; 6? <b>${ok ? 'Sí ✓ cumple' : 'No ✗ no cumple'}</b></p>`;
        out.innerHTML = h;
        probados.add(ok);
        if (probados.size === 2) pedirComprobacion('d2');
    }
    const iniciar = () => {};

    const clicPropio = () => {};

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [
        { pregunta: "En el enunciado «un sensor inicia con 8 unidades y agrega x unidades», ¿qué representa x?", opciones: ["Una constante fija igual a 8", "La variable que modela la cantidad desconocida", "El total final de unidades", "La cantidad con la que inicia el sensor"], correcta: 1, bien: "x representa el valor que puede cambiar y que se quiere determinar.", mal: "Distingue la cantidad fija del dato desconocido.", objetivo: "o1" },
        { pregunta: "Un contador inicia en 5 y suma 3 por cada clic. ¿Con qué modelo sabes en cuántos clics llega a 20, y cuál es la solución?", opciones: ["3x + 5 = 20, x = 15", "3x + 5 = 20, x = 5", "5x + 3 = 20, x = 3,4", "3x − 5 = 20, x = 25"], correcta: 1, bien: "3 por cada clic más los 5 del comienzo: 3x = 15 y x = 5.", mal: "El 5 ya estaba y el 3 se repite. Después resta y divide.", objetivo: "o1" },
        { pregunta: "Para el modelo 5x − 15 ≥ 10, ¿cuál es el intervalo de solución?", opciones: ["[5, ∞)", "(−∞, 5]", "[−5, ∞)", "(−∞, −5]"], correcta: 0, bien: "5x ≥ 25 y, al dividir entre 5, x ≥ 5.", mal: "Suma 15 a ambos lados y divide entre el coeficiente positivo.", objetivo: "o2" },
        { pregunta: "Al resolver −2x > 8, ¿qué resultado es correcto?", opciones: ["x < 4", "x > −4", "x < −4", "x > 4"], correcta: 2, bien: "Al dividir entre −2 se invierte el signo: x < −4.", mal: "Recuerda invertir la desigualdad al dividir entre un número negativo.", objetivo: "o2" },
        { pregunta: "¿Cómo se escribe x ≤ 4 en notación de intervalos?", opciones: ["[−4, ∞)", "[4, ∞)", "(−∞, 4)", "(−∞, 4]"], correcta: 3, bien: "Incluye 4 con corchete y todos los valores menores hacia −∞.", mal: "El extremo 4 sí pertenece a la solución.", objetivo: "o2" },
        { pregunta: "¿Qué valor cumple la desigualdad x < −3?", opciones: ["4", "−3", "0", "−4"], correcta: 3, bien: "−4 es menor que −3: está a su izquierda en la recta.", mal: "Busca un número estrictamente menor que −3.", objetivo: "o2" },
        { pregunta: "En un rango de temperatura −2 ≤ t ≤ 8, ¿qué se modela?", opciones: ["Un intervalo cerrado, con ambos extremos incluidos", "Un intervalo abierto, sin los extremos", "Dos valores: −2 y 8", "Todos los números mayores que −2"], correcta: 0, bien: "Los dos signos ≤ incluyen −2 y 8: es [−2, 8].", mal: "Observa qué símbolo acompaña a cada extremo.", objetivo: "o2" },
        { pregunta: "En Java, ¿qué validación equivale a x ≥ 5?", opciones: ["if (x <= 5)", "if (x = 5)", "if (x >= 5)", "if (x > 5)"], correcta: 2, bien: "El operador >= incluye el límite 5.", mal: "Diferencia asignación (=) de comparación, y mira si el límite entra.", objetivo: "o3" },
        { pregunta: "El riego se activa con if (humedad < 30 && hora >= 18). ¿En qué caso se activa?", opciones: ["humedad = 30 y hora = 19", "humedad = 25 y hora = 18", "humedad = 25 y hora = 17", "humedad = 40 y hora = 20"], correcta: 1, bien: "25 < 30 y 18 >= 18: se cumplen las dos condiciones.", mal: "Con && deben cumplirse las dos. Revisa si cada límite entra o no.", objetivo: "o3" }
    ];

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        acciones: { calcular: calcular, 'guardar-reflexion': guardarConclusion },
        alClic: b => { if (!clicKit(b)) clicPropio(b); },
        alIniciar: () => { pintarKit(); iniciarConclusion(); iniciar(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya conviertes reglas en decisiones.', medio: 'Vas bien: repasa las preguntas en las que fallaste.', bajo: 'Repasa el contenido y vuelve a intentarlo.' } }
    });
})();
