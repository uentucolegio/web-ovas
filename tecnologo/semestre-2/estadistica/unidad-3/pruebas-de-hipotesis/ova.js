/* =========================================================
   OVA Pruebas de hipótesis · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-pruebas-de-hipotesis-v1',
        xpMax: 170,   // misiones 40 + 30 + 40 y seis descubrimientos de 10
        descubrimientos: ['juicio', 'hipotesis', 'semaforo', 'reto', 'pasos', 'errores'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, estado, mezclar } = ova;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';
    const pon = (clave, texto) => $$(`[data-o="${clave}"]`).forEach(e => { e.textContent = texto; });

    /* ---------- Comprobación breve ----------
       Al terminar de explorar una lámina aparece una pregunta en su [data-comprueba];
       el descubrimiento se gana al responderla bien. La primera opción es la correcta. */
    const PREGUNTAS = {
        semaforo: { pregunta: 'Con un valor p = 0,03, ¿qué decides?', opciones: ['Rechazar H0 si α = 0,05, pero no si α = 0,01', 'Rechazar H0 con los dos valores de α', 'No rechazar H0 con ninguno'], bien: '0,03 ≤ 0,05, pero 0,03 > 0,01. Por eso α se fija antes.', mal: 'Lleva p a 0,03 y cambia α: compara en cada caso.' },
        pasos: { pregunta: 'Si el valor p hubiera sido 0,09, ¿qué concluirías?', opciones: ['No hay evidencia suficiente de mejora', 'Está probado que no hubo mejora', 'La versión nueva es más rápida'], bien: '0,09 > 0,05: no se rechaza H0, y eso no prueba que H0 sea verdadera.', mal: 'Compara 0,09 con α = 0,05 y recuerda que «no culpable» no es «inocente».' },
        errores: { pregunta: 'H0: «el correo es legítimo». El filtro manda a spam un correo legítimo. ¿Qué error es?', opciones: ['Tipo I', 'Tipo II', 'Ninguno'], bien: 'Rechazó H0 siendo verdadera: un falso positivo.', mal: 'H0 era verdadera y el filtro la rechazó: busca esa celda en la tabla.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = PREGUNTAS[id];
        if (estado.descubrimientos[id] || caja.children.length) return;
        const opciones = mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 })));
        caja.innerHTML = `<div class="m3-caso"><p><b>Comprueba:</b> ${q.pregunta}</p><div>${opciones.map(op => `<button type="button" data-responde="${op.ok ? 'si' : 'no'}">${op.texto}</button>`).join('')}</div><p class="retro"></p></div>`;
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]'), id = caja.dataset.comprueba, q = PREGUNTAS[id], r = $('.retro', caja), ok = b.dataset.responde === 'si';
        if ($('.resuelto', caja)) return;
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? `¡Correcto! ${q.bien}` : `Todavía no. ${q.mal} Inténtalo otra vez.`;
        if (ok) { $('.m3-caso', caja).classList.add('resuelto'); descubrir(id, b); }
    }

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    function ver(b) {
        const g = b.closest('[data-explora]'); if (!g) return false;
        $$('[data-ver]', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-ficha]', g).forEach(f => { f.hidden = f.dataset.ficha !== b.dataset.ver; });
        const f = $(`[data-ficha="${b.dataset.ver}"]`, g);
        if (f) gsap.fromTo(f, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        b.classList.add('visto');
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) preguntar(g.dataset.explora);
        return true;
    }
    function paso(b) {
        const g = $('[data-pasos]', b.closest('section'));
        const siguiente = $$('.paso', g).find(p => p.hidden); if (!siguiente) return;
        siguiente.hidden = false;
        gsap.fromTo(siguiente, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .4 });
        if (!$$('.paso', g).some(p => p.hidden)) { b.disabled = true; preguntar(g.dataset.pasos); }
    }
    function svgEl(tag, attrs, texto) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
        if (texto !== undefined) e.textContent = texto;
        return e;
    }

    /* ---------- La lógica del juicio ---------- */
    function miniReto(b) {
        $$('[data-mini]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const t = $('[data-mini-texto]');
        if (b.dataset.mini === 'bien') {
            t.textContent = '¡Exacto! Otra muestra daría otro promedio. La prueba mide si 2,8 s es una diferencia difícil de explicar solo por azar.';
            descubrir('juicio', b);
        } else t.textContent = 'No: la prueba trabaja con los datos de una muestra. Lo que hace es medir si la diferencia pudo ser azar.';
    }

    /* ---------- Formula las hipótesis ---------- */
    function elegirHipotesis(b) {
        const caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.hip === caso.dataset.hipCorrecta;
        b.classList.add(ok ? 'ok' : 'mal');
        const t = $('[data-hip-texto]');
        if (ok) {
            caso.classList.add('resuelto');
            caso.style.borderLeftColor = 'var(--verde-600)';
            $$('button', caso).forEach(x => { x.disabled = true; });
        }
        const resueltos = $$('[data-practica-hip] .m3-caso.resuelto').length;
        if (resueltos === 2) { t.className = 'retro ok'; t.textContent = '¡Los dos bien! H0 lleva el «=» (no hay cambio) y H1 lo que se quiere demostrar: «>» en el caso 1 y «≠» en el caso 2.'; descubrir('hipotesis', b); }
        else { t.className = ok ? 'retro ok' : 'retro mal'; t.textContent = ok ? '¡Bien! Falta el otro caso.' : 'Ese no. Recuerda: H0 es la suposición por defecto y lleva el «=».'; }
    }

    /* ---------- α, el valor p y la regla de decisión ---------- */
    const vistos = new Set();
    let alfa = 0.05;
    const xP = v => 30 + v / 0.3 * 540;
    function dibujarSemaforo(origen) {
        const p = +$('[data-p]').value, rechaza = p <= alfa, s = $('[data-svg-semaforo]');
        s.innerHTML = '';
        s.append(svgEl('rect', { x: xP(0), y: 50, width: xP(alfa) - xP(0), height: 40, fill: '#fde047', opacity: .5 }));
        s.append(svgEl('rect', { x: xP(alfa), y: 50, width: xP(0.3) - xP(alfa), height: 40, fill: '#7dd3fc', opacity: .25 }));
        s.append(svgEl('text', { x: xP(0) + 4, y: 40, class: 't-amarilla' }, 'rechazar H0'));
        s.append(svgEl('text', { x: xP(0.3), y: 40, 'text-anchor': 'end', class: 't-celeste' }, 'no rechazar H0'));
        s.append(svgEl('line', { x1: xP(alfa), y1: 44, x2: xP(alfa), y2: 96, class: 'linea', stroke: '#fde047' }));
        [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].forEach(v => s.append(svgEl('text', { x: xP(v), y: 125, 'text-anchor': 'middle', class: 't-chica' }, fmt(v))));
        s.append(svgEl('polygon', { points: `${xP(p) - 9},148 ${xP(p) + 9},148 ${xP(p)},134`, fill: '#f9a8d4' }));
        s.append(svgEl('circle', { cx: xP(p), cy: 70, r: 9, fill: '#f9a8d4' }));
        pon('p', fmt(p, 3));
        pon('decision', rechaza ? `p = ${fmt(p, 3)} ≤ α = ${fmt(alfa)} → se rechaza H0` : `p = ${fmt(p, 3)} > α = ${fmt(alfa)} → no se rechaza H0`);
        pon('semaforo-texto', rechaza
            ? 'Resultado estadísticamente significativo: los datos serían muy raros si H0 fuera cierta.'
            : 'La evidencia no alcanza: el resultado pudo deberse al azar. Ojo: eso no prueba que H0 sea verdadera.');
        vistos.add(`${alfa}-${rechaza}`);
        const alfas = new Set([...vistos].map(v => v.split('-')[0])), decisiones = new Set([...vistos].map(v => v.split('-')[1]));
        if (origen && alfas.size === 2 && decisiones.size === 2) preguntar('semaforo');
    }

    /* ---------- ¿Rechazas o no rechazas? ---------- */
    let caso = null, aciertos = 0, total = 0;
    function generarCaso() {
        const a = Math.random() < .5 ? 0.05 : 0.01;
        // la mitad de las veces el valor p cae cerca de α, para que piense
        const p = Math.random() < .5 ? a * (0.3 + Math.random() * 1.6) : Math.random() * 0.25;
        caso = { p: Math.max(0.001, Math.round(p * 1000) / 1000), a };
        const c = $('[data-reto-caso]');
        c.textContent = `p = ${fmt(caso.p, 3)} · α = ${fmt(a)}`;
        c.dataset.p = caso.p; c.dataset.alfa = a;
        gsap.fromTo(c, { scale: .9, opacity: 0 }, { scale: 1, opacity: 1, duration: .3 });
        $$('[data-decision]').forEach(b => { b.disabled = false; });
        pon('reto-texto', '');
    }
    function decidir(b) {
        if (!caso) return;
        const rechaza = caso.p <= caso.a, ok = (b.dataset.decision === 'si') === rechaza;
        total++; if (ok) aciertos++;
        pon('reto-cuenta', `${aciertos}/${total}`);
        pon('reto-texto', `${ok ? '¡Bien!' : 'No.'} p = ${fmt(caso.p, 3)} ${rechaza ? '≤' : '>'} α = ${fmt(caso.a)} → ${rechaza ? 'se rechaza H0' : 'no se rechaza H0'}.`);
        $$('[data-decision]').forEach(x => { x.disabled = true; });
        caso = null;
        if (total >= 5 && aciertos >= 4) descubrir('reto', b);
    }

    /* =====================================================
       EVALUACIÓN: las siete preguntas del original y una
       nueva sobre los pasos (objetivo 4).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es una prueba de hipótesis?', opciones: ['Un procedimiento que usa los datos de una muestra para decidir entre dos afirmaciones opuestas sobre una población', 'Un método para calcular el promedio exacto de una población', 'Una encuesta de opinión sin base matemática', 'Un sinónimo de intervalo de confianza'], correcta: 0, bien: 'Correcto: decidir con datos, no con corazonadas.', mal: 'Recuerda el juicio: dos afirmaciones opuestas y los datos deciden.', objetivo: 'o1' },
        { pregunta: '¿Qué afirma la hipótesis nula (H0)?', opciones: ['Que no hay cambio, diferencia o efecto (la suposición por defecto)', 'Que definitivamente hay un cambio o efecto', 'El resultado que el investigador quiere demostrar', 'El tamaño de muestra necesario'], correcta: 0, bien: 'Sí: es la «inocente» del juicio.', mal: 'Lo que se quiere demostrar es H1.', objetivo: 'o2' },
        { pregunta: 'El nivel de significancia (α) representa…', opciones: ['El riesgo que aceptamos de rechazar H0 por error, fijado antes de la prueba', 'El promedio de la muestra', 'El tamaño mínimo de la muestra', 'La probabilidad de que H1 sea verdadera'], correcta: 0, bien: 'Correcto: casi siempre 0,05 o 0,01.', mal: 'α se fija antes y es el riesgo de un falso positivo.', objetivo: 'o3' },
        { pregunta: 'Un valor p muy pequeño es evidencia de que…', opciones: ['Los datos serían muy raros si H0 fuera cierta, lo que va en contra de H0', 'H0 es casi seguramente verdadera', 'La muestra fue mal tomada', 'Se debe aumentar el nivel de significancia'], correcta: 0, bien: 'Sí: «si p es pequeño, H0 se va».', mal: 'El valor p mide qué tan sorprendentes son los datos si H0 fuera cierta.', objetivo: 'o3' },
        { pregunta: 'Si el valor p = 0,02 y α = 0,05, la decisión correcta es…', opciones: ['Se rechaza H0', 'No se rechaza H0', 'La prueba no es válida', 'Hay que repetir el experimento'], correcta: 0, bien: 'Correcto: 0,02 ≤ 0,05.', mal: 'Compara: ¿p es menor o igual que α?', objetivo: 'o3' },
        { pregunta: '¿Cuál es el primer paso de una prueba de hipótesis?', opciones: ['Plantear H0 y H1 a partir de la afirmación que se quiere evaluar', 'Calcular el valor p', 'Interpretar la conclusión', 'Comparar p con α'], correcta: 0, bien: 'Sí: primero las hipótesis, luego α, los datos, p, la decisión y la conclusión.', mal: 'Antes de mirar los datos hay que saber qué se va a probar.', objetivo: 'o4' },
        { pregunta: 'Un error tipo I ocurre cuando…', opciones: ['Rechazamos H0 siendo verdadera (falso positivo)', 'No rechazamos H0 siendo falsa', 'El tamaño de muestra es muy pequeño', 'El valor p es exactamente igual a α'], correcta: 0, bien: 'Correcto: condenar a un inocente.', mal: 'No rechazar H0 siendo falsa es el error tipo II.', objetivo: 'o5' },
        { pregunta: 'En una prueba A/B, la diferencia en clics da p = 0,20 con α = 0,05. ¿Qué se concluye?', opciones: ['No se rechaza H0: no hay evidencia suficiente de que la diferencia sea real', 'Se rechaza H0: la diferencia es claramente significativa', 'Hay que declarar ganadora automáticamente a la versión B', 'El experimento fue un fracaso total'], correcta: 0, bien: 'Sí: 0,20 > 0,05, pudo ser azar.', mal: 'Compara p con α: 0,20 es mayor que 0,05.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.dataset.responde) return responder(b);
        if (b.dataset.mini) return miniReto(b);
        if (b.dataset.hip) return elegirHipotesis(b);
        if (b.dataset.decision) return decidir(b);
        if (b.dataset.alfa) {
            $$('[data-alfa]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            alfa = +b.dataset.alfa; return dibujarSemaforo(b);
        }
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { caso: generarCaso, paso },
        alClic,
        alIniciar: () => {
            dibujarSemaforo(null);
            $('[data-p]').addEventListener('input', e => dibujarSemaforo(e.target));
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya decides con datos y reconoces los riesgos de equivocarte.' }
        }
    });
})();
