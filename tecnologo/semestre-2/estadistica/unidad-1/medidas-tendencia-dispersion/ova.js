/* =========================================================
   OVA Medidas de tendencia central y dispersión · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-medidas-tendencia-dispersion-v1',
        xpMax: 230,   // misiones 30 + 30 + 30 + 30 + 40 y siete descubrimientos de 10
        descubrimientos: ['atipico', 'mediana', 'forma', 'servidores', 'varianza', 'cv', 'hoja'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, mezclar, descubrir, completarMision, retro } = ova;
    const fmt = (n, d = 0) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- Preguntas de comprobación del contenido: [opción, ¿correcta?, retroalimentación] ---------- */
    const COMPRUEBA = {
        mediana: { q: 'Datos: 10, 12, 15, 20, 90, 14. ¿Cuál es la mediana?', ops: [['14,5', true, '¡Bien! Ordenados: 10, 12, 14, 15, 20, 90. Los dos centrales son 14 y 15, y su promedio es 14,5.'], ['17,5', false, 'Promediaste 15 y 20 sin ordenar. Primero ordena los datos.'], ['26,8', false, 'Esa es la media, arrastrada por el 90.']] },
        forma: { q: 'En una empresa, unos pocos salarios muy altos forman una cola a la derecha. ¿Qué esperas?', ops: [['La media queda por encima de la mediana', true, '¡Bien! Los salarios altos arrastran la media hacia la cola.'], ['La media queda por debajo de la mediana', false, 'La media se va hacia la cola, y aquí la cola está en los valores altos.'], ['La media y la mediana coinciden', false, 'Eso pasa cuando la distribución es simétrica.']] },
        servidores: { q: 'Un servidor C tiene x̄ = 130 ms y s = 12 ms. ¿Qué tan estable es?', ops: [['Menos que A y más que B', true, '¡Bien! Su s está entre 1,41 y 56,8 ms.'], ['Igual que A y B: la media es la misma', false, 'La media no mide la estabilidad. Compara las desviaciones.'], ['Más que A y que B', false, 'Para ser el más estable, su s tendría que ser menor que 1,41 ms.']] },
        varianza: { q: 'Datos: 2, 4, 6, con x̄ = 4. ¿Cuánto vale s?', ops: [['2', true, '¡Bien! Σ = 4 + 0 + 4 = 8; s² = 8 ÷ 2 = 4, y s = √4 = 2.'], ['4', false, 'Esa es la varianza. Falta sacar la raíz.'], ['1,63', false, 'Dividiste entre n = 3. En una muestra se divide entre n − 1 = 2.']] },
        hoja: { q: 'Tienes los datos de toda la población, no de una muestra. ¿Con qué función hallas la desviación estándar?', ops: [['DESVEST.P', true, '¡Bien! La .P es para la población: divide entre N.'], ['DESVEST.M', false, 'La .M es para una muestra: divide entre n − 1.'], ['VAR.P', false, 'Esa da la varianza, no la desviación estándar.']] }
    };

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    // Al terminar de explorar aparece la pregunta de la lámina ([data-comprueba]):
    // el descubrimiento se gana al acertarla, no por abrir las fichas.
    function explorado(id, b) {
        const c = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if (!c || !q) return descubrir(id, b);
        if (!c.hidden) return;
        c.hidden = false;
        c.innerHTML = `<p><b>${q.q}</b></p><div>${mezclar(q.ops.map((o, i) => [o[0], i])).map(([t, i]) => `<button type="button" data-comprueba-op="${i}">${t}</button>`).join('')}</div><p class="retro" aria-live="polite" hidden></p>`;
        gsap.fromTo(c, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4 });
        if (ova.MOVIL) c.scrollIntoView({ behavior: ova.MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
    }
    function responderComprueba(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba, [, ok, texto] = COMPRUEBA[id].ops[+b.dataset.compruebaOp];
        const r = $('.retro', c), botones = $$('button', c);
        botones.forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.hidden = false; r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.textContent = texto;
        if (!ok) return gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        c.classList.add('resuelto'); botones.forEach(x => { x.disabled = true; });
        descubrir(id, b);
    }
    function ver(b) {
        const g = b.closest('[data-explora]'); if (!g) return false;
        $$('[data-ver]', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-ficha]', g).forEach(f => { f.hidden = f.dataset.ficha !== b.dataset.ver; });
        const f = $(`[data-ficha="${b.dataset.ver}"]`, g);
        if (f) gsap.fromTo(f, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        b.classList.add('visto');
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) explorado(g.dataset.explora, b);
        return true;
    }
    function paso(b) {
        const g = $('[data-pasos]', b.closest('section'));
        const siguiente = $$('.paso', g).find(p => p.hidden); if (!siguiente) return;
        siguiente.hidden = false;
        gsap.fromTo(siguiente, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .4 });
        if (!$$('.paso', g).some(p => p.hidden)) { b.disabled = true; explorado(g.dataset.pasos, b); }
    }
    const leerNumero = s => { const t = String(s).trim().replace('%', '').replace(',', '.'); return t === '' || isNaN(+t) ? null : +t; };
    function comprobarRetos(b) {
        const g = $('[data-mision-retos]', b.closest('section')), id = g.dataset.misionRetos;
        const campos = $$('input[data-respuesta]', g);
        let bien = 0, pista = '';
        campos.forEach(inp => {
            const v = leerNumero(inp.value), ok = v !== null && Math.abs(v - +inp.dataset.respuesta) <= +(inp.dataset.tol || 0.01);
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (ok) bien++; else if (!pista) pista = inp.dataset.pista || '';
        });
        if (bien === campos.length) {
            const nueva = completarMision(id, g.dataset.insignia, +g.dataset.puntos, b);
            retro(id, true, nueva ? g.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, false, `${bien} de ${campos.length} correctas.${pista ? ' Pista: ' + pista : ''}`);
    }
    function svgEl(tag, attrs, texto) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
        if (texto !== undefined) e.textContent = texto;
        return e;
    }
    const media = a => a.reduce((x, y) => x + y, 0) / a.length;
    const mediana = a => { const o = [...a].sort((x, y) => x - y), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };

    /* ---------- La media y el dato atípico ---------- */
    const OCHO = [120, 135, 128, 142, 130, 125, 138, 122];
    function pintarAtipico(e) {
        const v = +$('[data-outlier]').value, datos = [...OCHO, v];
        const mu = media(datos), me = mediana(datos);
        $('[data-outlier-valor]').textContent = v; $('[data-novena]').textContent = v;
        $('[data-media]').textContent = fmt(mu, 1); $('[data-mediana]').textContent = fmt(me, 1);
        $('[data-outlier-texto]').textContent = Math.abs(mu - me) < 5
            ? `Con ${v} ms, la media y la mediana casi coinciden.`
            : `La media se movió ${fmt(mu - 130, 1)} ms y la mediana solo ${fmt(me - 130, 1)}: el dato atípico está distorsionando el promedio.`;
        if (e && v >= 500) descubrir('atipico', e.target);
    }

    /* ---------- La forma de los datos ---------- */
    const FORMAS = {
        simetrica: {
            fn: x => Math.exp(-((x - 300) ** 2) / (2 * 70 ** 2)),
            marcas: [ [300, 'Media = Mediana = Moda', 't-amarilla', 40] ],
            texto: 'En una distribución simétrica, la media, la mediana y la moda coinciden en el centro.'
        },
        sesgada: {
            fn: x => { const t = (x - 40) / 74.3; return t * Math.exp(1 - t); },
            marcas: [ [114, 'Moda', 't-verde', 40], [165, 'Mediana', 't-amarilla', 66], [189, 'Media', 't-rosa', 92] ],
            texto: 'Con una cola de valores altos (lo típico en latencias), la media se va hacia la cola: moda < mediana < media. Por eso, con datos así, se reporta la mediana.'
        },
        bimodal: {
            fn: x => Math.exp(-((x - 190) ** 2) / (2 * 45 ** 2)) + Math.exp(-((x - 410) ** 2) / (2 * 45 ** 2)),
            marcas: [ [190, 'Moda 1', 't-verde', 40], [410, 'Moda 2', 't-verde', 40], [300, 'Media = Mediana', 't-amarilla', 66] ],
            texto: 'Dos picos, dos modas. En latencias suele indicar dos comportamientos mezclados, por ejemplo peticiones con y sin caché. La media y la mediana quedan en el valle.'
        }
    };
    const formasVistas = new Set();
    function dibujarForma(tipo) {
        const s = $('[data-svg-forma]'), f = FORMAS[tipo]; s.innerHTML = '';
        s.append(svgEl('line', { x1: 30, y1: 250, x2: 570, y2: 250, class: 'linea' }));
        const pts = []; for (let x = 40; x <= 560; x += 4) pts.push(`${x},${(250 - f.fn(x) * 180).toFixed(1)}`);
        const curva = svgEl('polyline', { points: pts.join(' '), class: 'linea', stroke: '#7dd3fc', 'stroke-width': 3.5 });
        s.append(curva);
        f.marcas.forEach(([x, txt, clase, y]) => {
            s.append(svgEl('line', { x1: x, y1: 250, x2: x, y2: y + 6, class: 'linea tenue' }), svgEl('text', { x: x + 6, y, class: clase }, txt));
        });
        s.append(svgEl('text', { x: 560, y: 280, 'text-anchor': 'end', class: 't-chica' }, 'valores →'));
        const largo = curva.getTotalLength ? curva.getTotalLength() : 1200;
        gsap.fromTo(curva, { attr: { 'stroke-dasharray': largo, 'stroke-dashoffset': largo } }, { attr: { 'stroke-dashoffset': 0 }, duration: .9 });
        $('[data-forma-texto]').textContent = f.texto;
    }
    function cambiarForma(b) {
        $$('[data-conmutador="forma"] button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        dibujarForma(b.dataset.forma); formasVistas.add(b.dataset.forma);
        if (formasVistas.size === 3) explorado('forma', b);
    }

    /* ---------- Dos servidores ---------- */
    const A = [128, 130, 129, 131, 132, 130], B = [80, 195, 100, 170, 60, 175];
    const xMs = ms => 40 + (ms - 50) * 520 / 160;
    function dibujarServidores(conBandas) {
        const s = $('[data-svg-servidores]'); s.innerHTML = '';
        s.append(svgEl('line', { x1: 30, y1: 235, x2: 580, y2: 235, class: 'linea' }));
        for (let v = 60; v <= 200; v += 20) s.append(svgEl('text', { x: xMs(v), y: 260, 'text-anchor': 'middle', class: 't-chica' }, v));
        s.append(svgEl('line', { x1: xMs(130), y1: 40, x2: xMs(130), y2: 235, class: 'linea tenue' }), svgEl('text', { x: xMs(130) + 6, y: 36, class: 't-amarilla' }, 'x̄ = 130'));
        [[A, 90, 'verde', 'A'], [B, 180, 'rosa', 'B']].forEach(([datos, y, color, nombre]) => {
            if (conBandas) {
                const sd = Math.sqrt(datos.reduce((a, v) => a + (v - 130) ** 2, 0) / 5);
                const r = svgEl('rect', { x: xMs(130 - sd), y: y - 22, width: xMs(130 + sd) - xMs(130 - sd), height: 44, rx: 8, class: 'barra-tenue' });
                s.append(r); gsap.from(r, { attr: { x: xMs(130), width: 0 }, duration: .7 });
            }
            s.append(svgEl('text', { x: 12, y: y + 7, class: `t-${color}` }, nombre));
            const vistos = {};
            datos.forEach(v => { const k = vistos[v] = (vistos[v] || 0) + 1; s.append(svgEl('circle', { cx: xMs(v), cy: y - (k - 1) * 13, r: 6, class: `punto ${color}` })); });
        });
    }

    /* ---------- Coeficiente de variación ---------- */
    const zonasCv = new Set();
    function pintarCv(e) {
        const sd = +$('[data-cv-rango]').value, cv = sd / 130 * 100;
        $('[data-cv-valor]').textContent = sd; $('[data-cv-s]').textContent = sd; $('[data-cv]').textContent = `${fmt(cv, 1)} %`;
        const [zona, texto] = cv < 10 ? ['verde', 'Homogéneo'] : cv <= 30 ? ['ambar', 'Moderado'] : ['rojo', 'Heterogéneo'];
        const sem = $('[data-cv-semaforo]'); sem.className = `semaforo ${zona}`; sem.textContent = texto;
        if (e) { zonasCv.add(zona); if (zonasCv.size === 3) descubrir('cv', e.target); }
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del original y una nueva
       sobre hojas de cálculo (objetivo 5).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la fórmula de la media aritmética para datos simples?', opciones: ['La suma de los datos entre n', 'El dato central al ordenar', 'El valor más frecuente', 'El máximo menos el mínimo'], correcta: 0, bien: 'Correcto: x̄ = (x₁ + x₂ + … + xₙ) ÷ n.', mal: 'El dato central es la mediana y el más frecuente, la moda.', objetivo: 'o1' },
        { pregunta: '¿Por qué la mediana es una medida robusta ante valores atípicos?', opciones: ['Porque solo depende de la posición central, no del valor extremo', 'Porque usa todos los datos por igual', 'Porque siempre es igual a la media', 'Porque se calcula con la varianza'], correcta: 0, bien: 'Exacto: el pico de 900 ms no movió la mediana de 130 ms.', mal: 'Recuerda la novena petición: ¿qué medida no se movió?', objetivo: 'o3' },
        { pregunta: '¿Cuál es la única medida de tendencia central válida para variables cualitativas nominales?', opciones: ['La moda', 'La media', 'La mediana', 'La desviación estándar'], correcta: 0, bien: 'Sí: con categorías sin orden solo se puede contar.', mal: 'En una nominal no se puede sumar ni ordenar.', objetivo: 'o3' },
        { pregunta: 'Si n es par, la mediana se calcula como:', opciones: ['El promedio de los dos datos centrales', 'El dato en la posición (n + 1) ÷ 2', 'El valor más repetido', 'La suma de todos los datos entre n'], correcta: 0, bien: 'Correcto: con n par no hay un único dato central.', mal: 'La posición (n + 1) ÷ 2 sirve cuando n es impar.', objetivo: 'o1' },
        { pregunta: '¿Qué mide la varianza?', opciones: ['El promedio de los cuadrados de las desviaciones respecto a la media', 'El valor central de los datos', 'La diferencia entre el máximo y el mínimo', 'La proporción de datos por debajo de un valor'], correcta: 0, bien: 'Sí: s² = Σ(xᵢ − x̄)² ÷ (n − 1).', mal: 'Máximo menos mínimo es el rango.', objetivo: 'o2' },
        { pregunta: '¿Por qué se usa la desviación estándar en lugar de la varianza para interpretar resultados?', opciones: ['Porque recupera las unidades originales de la variable', 'Porque siempre es menor que la varianza', 'Porque no depende de la media', 'Porque es más fácil de calcular'], correcta: 0, bien: 'Correcto: la varianza queda en ms², la desviación en ms.', mal: 'Piensa en las unidades: ¿qué son los «ms²»?', objetivo: 'o2' },
        { pregunta: '¿Para qué sirve el coeficiente de variación (CV)?', opciones: ['Para comparar la variabilidad de conjuntos con unidades o magnitudes distintas', 'Para calcular la mediana de datos agrupados', 'Para encontrar la moda de una variable', 'Para calcular el rango de una muestra'], correcta: 0, bien: 'Exacto: no tiene unidades, así que compara cualquier par de conjuntos.', mal: 'El CV divide s entre x̄: ¿qué pasa con las unidades?', objetivo: 'o4' },
        { pregunta: 'Según la regla práctica, un CV superior al 30 % indica un conjunto de datos:', opciones: ['Heterogéneo', 'Muy homogéneo', 'Moderadamente variable', 'Sin variabilidad'], correcta: 0, bien: 'Sí: menos de 10 % es homogéneo; entre 10 y 30 %, moderado.', mal: 'Recuerda las tres zonas del semáforo.', objetivo: 'o4' },
        { pregunta: 'Dos servidores tienen la misma media de tiempos de respuesta, pero uno tiene mayor desviación estándar. ¿Qué significa?', opciones: ['El servidor con mayor desviación es menos predecible', 'El servidor con mayor desviación es más rápido en promedio', 'Ambos servidores son idénticos', 'El servidor con menor desviación tiene errores'], correcta: 0, bien: 'Correcto: como el servidor B, alterna respuestas muy rápidas y muy lentas.', mal: 'La media es la misma; la desviación habla de la estabilidad.', objetivo: 'o4' },
        { pregunta: 'En un reporte de rendimiento web con datos asimétricos y valores atípicos, ¿qué medida de tendencia central conviene reportar?', opciones: ['La mediana', 'La media aritmética', 'La moda', 'El rango'], correcta: 0, bien: 'Sí: por eso se habla de la latencia p50.', mal: 'Busca la medida que no se deja arrastrar por los picos.', objetivo: 'o3' },
        { pregunta: 'Tienes los tiempos de una muestra de peticiones en las celdas A1:A50. ¿Qué fórmula da su desviación estándar?', opciones: ['=DESVEST.M(A1:A50)', '=VAR.S(A1:A50)', '=PROMEDIO(A1:A50)', '=DESVEST.P(A1:A50)'], correcta: 0, bien: 'Correcto: la .M es para muestras (divide entre n − 1).', mal: 'VAR.S da la varianza, y la .P es para la población completa.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.dataset.compruebaOp) return responderComprueba(b);
        if (b.dataset.forma) return cambiarForma(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            paso,
            comprobar: comprobarRetos,
            servidores: b => {
                dibujarServidores(true);
                $('[data-servidores-texto]').innerHTML = '<b>A:</b> R = 4 ms, s ≈ 1,41 ms, CV ≈ 1,1 % (muy homogéneo).<br><b>B:</b> R = 135 ms, s ≈ 56,8 ms, CV ≈ 43,7 % (heterogéneo). A es mucho más predecible.';
                explorado('servidores', b);
            }
        },
        alClic,
        alIniciar: () => {
            pintarAtipico(); dibujarForma('simetrica'); formasVistas.add('simetrica'); dibujarServidores(false); pintarCv();
            $('[data-outlier]').addEventListener('input', pintarAtipico);
            $('[data-cv-rango]').addEventListener('input', pintarCv);
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes resumir datos y medir qué tan estables son.' }
        }
    });
})();
