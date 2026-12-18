/* =========================================================
   OVA Aplicaciones de la probabilidad en pruebas, errores y sistemas · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aplicaciones-probabilidad-v1',
        xpMax: 210,   // misiones 30 + 30 + 30 + 40 y ocho descubrimientos de 10
        descubrimientos: ['empirica', 'ley', 'modulos', 'pruebas', 'sistema', 'complemento', 'retencion', 'distribucion'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, completarMision, retro } = ova;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';
    const o = k => $(`[data-o="${k}"]`);

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    function ver(b) {
        const g = b.closest('[data-explora]'); if (!g) return false;
        $$('[data-ver]', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-ficha]', g).forEach(f => { f.hidden = f.dataset.ficha !== b.dataset.ver; });
        const f = $(`[data-ficha="${b.dataset.ver}"]`, g);
        if (f) gsap.fromTo(f, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        b.classList.add('visto');
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) descubrir(g.dataset.explora, b);
        return true;
    }
    function paso(b) {
        const g = $('[data-pasos]', b.closest('section'));
        const siguiente = $$('.paso', g).find(p => p.hidden); if (!siguiente) return;
        siguiente.hidden = false;
        gsap.fromTo(siguiente, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .4 });
        if (!$$('.paso', g).some(p => p.hidden)) { b.disabled = true; descubrir(g.dataset.pasos, b); }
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

    /* ---------- Ley de los grandes números (dado cargado, P(6) = 0,25) ---------- */
    const serie = []; let seises = 0;
    function dibujarLey() {
        const s = $('[data-svg-ley]'); s.innerHTML = '';
        const X0 = 50, X1 = 580, Y0 = 230, Y1 = 20, PMAX = 0.5, n = Math.max(serie.length, 60);
        const y = p => Y0 - p / PMAX * (Y0 - Y1);
        s.append(svgEl('line', { x1: X0, y1: Y0, x2: X1, y2: Y0, class: 'linea' }), svgEl('line', { x1: X0, y1: Y0, x2: X0, y2: Y1, class: 'linea' }));
        [0, .25, .5].forEach(p => s.append(svgEl('text', { x: X0 - 8, y: y(p) + 6, 'text-anchor': 'end', class: 't-chica' }, fmt(p))));
        s.append(svgEl('line', { x1: X0, y1: y(1 / 6), x2: X1, y2: y(1 / 6), class: 'linea tenue' }), svgEl('text', { x: X1, y: y(1 / 6) + 22, 'text-anchor': 'end', class: 't-celeste' }, 'teórica 1/6'));
        s.append(svgEl('text', { x: X1, y: Y0 + 30, 'text-anchor': 'end', class: 't-chica' }, `lanzamientos (${n})`));
        if (serie.length) {
            const paso = Math.max(1, Math.floor(serie.length / 300)), pts = [];
            for (let i = 0; i < serie.length; i += paso) pts.push(`${(X0 + (i + 1) / n * (X1 - X0)).toFixed(1)},${y(serie[i]).toFixed(1)}`);
            pts.push(`${(X0 + serie.length / n * (X1 - X0)).toFixed(1)},${y(serie[serie.length - 1]).toFixed(1)}`);
            s.append(svgEl('polyline', { points: pts.join(' '), class: 'linea', stroke: '#f9a8d4', 'stroke-width': 3 }));
        }
    }
    function lanzar(veces, b) {
        for (let i = 0; i < veces; i++) { if (Math.random() < .25) seises++; serie.push(seises / (serie.length + 1)); }
        const n = serie.length, p = seises / n;
        $('[data-ley-n]').textContent = n; $('[data-ley-p]').textContent = `${fmt(p * 100, 1)} %`;
        dibujarLey();
        if (n >= 600) {
            $('[data-ley-texto]').textContent = `Con ${n} lanzamientos la frecuencia se estabilizó cerca de ${fmt(p * 100, 1)} %, muy lejos del 16,7 % teórico: el dado está cargado. Los datos auditaron la teoría.`;
            descubrir('ley', b);
        } else $('[data-ley-texto]').textContent = `Con ${n} lanzamientos la frecuencia todavía salta. Sigue lanzando.`;
    }

    /* ---------- ¿Pasan las dos pruebas? ---------- */
    function pintarPruebas(e) {
        const a = +$('[data-p-seg]').value, b = +$('[data-p-ren]').value, p = a * b;
        o('seg').textContent = fmt(a); o('ren').textContent = fmt(b);
        o('ambas').textContent = `P(pasa ambas) = ${fmt(a)} × ${fmt(b)} = ${fmt(p, 3)}`;
        o('ambas-texto').textContent = `${fmt(p * 100, 1)} %: ${p < Math.min(a, b) ? 'menos que cualquiera de las dos por separado.' : 'igual a la menor, porque la otra nunca falla.'}`;
        if (e) descubrir('pruebas', e.target);
    }

    /* ---------- En serie o en paralelo ---------- */
    let modo = 'serie'; const modos = new Set(['serie']);
    function caja(s, x, y, t) {
        s.append(svgEl('rect', { x, y, width: 110, height: 50, rx: 10, class: 'barra-tenue' }), svgEl('text', { x: x + 55, y: y + 33, 'text-anchor': 'middle', class: 't-amarilla' }, t));
    }
    function pintarSistema() {
        const a = +$('[data-r-a]').value, b = +$('[data-r-b]').value, s = $('[data-svg-sistema]'); s.innerHTML = '';
        o('ra').textContent = fmt(a); o('rb').textContent = fmt(b);
        if (modo === 'serie') {
            [[30, 175], [285, 340], [450, 570]].forEach(([x1, x2]) => s.append(svgEl('line', { x1, y1: 110, x2, y2: 110, class: 'linea' })));
            caja(s, 175, 85, `A ${fmt(a)}`); caja(s, 340, 85, `B ${fmt(b)}`);
            const r = a * b;
            o('sistema').textContent = `R = ${fmt(a)} × ${fmt(b)} = ${fmt(r * 100, 1)} %`;
            o('sistema-texto').textContent = 'En serie, si falla uno, se cae todo: la confiabilidad total es menor que la del componente más débil.';
        } else {
            s.append(svgEl('polyline', { points: '30,110 120,110 120,60 245,60', class: 'linea' }), svgEl('polyline', { points: '120,110 120,160 245,160', class: 'linea' }));
            s.append(svgEl('polyline', { points: '355,60 480,60 480,110 570,110', class: 'linea' }), svgEl('polyline', { points: '355,160 480,160 480,110', class: 'linea' }));
            caja(s, 245, 35, `A ${fmt(a)}`); caja(s, 245, 135, `B ${fmt(b)}`);
            const r = 1 - (1 - a) * (1 - b);
            o('sistema').textContent = `R = 1 − ${fmt(1 - a)} × ${fmt(1 - b)} = ${fmt(r * 100, 2)} %`;
            o('sistema-texto').textContent = 'En paralelo, el sistema solo se cae si fallan los dos a la vez: el respaldo sube la confiabilidad por encima de la del mejor componente.';
        }
    }
    function cambiarSistema(b) {
        $$('[data-sistema]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        modo = b.dataset.sistema; modos.add(modo); pintarSistema();
        gsap.from($('[data-svg-sistema]').children, { opacity: 0, duration: .4, stagger: .03 });
        if (modos.size === 2) descubrir('sistema', b);
    }

    /* ---------- El truco del complemento ---------- */
    function pintarComplemento(e) {
        const n = +$('[data-n-micro]').value, ninguno = .99 ** n;
        o('n').textContent = n; o('exp').textContent = n;
        o('ninguno').textContent = fmt(ninguno, 3); o('alguno').textContent = `${fmt((1 - ninguno) * 100, 1)} %`;
        if (e && n >= 20) descubrir('complemento', e.target);
    }

    /* ---------- La suma de dos dados ---------- */
    const formas = s => { const c = []; for (let a = 1; a <= 6; a++) { const b = s - a; if (b >= 1 && b <= 6) c.push(`(${a}, ${b})`); } return c; };
    const sumasVistas = new Set();
    function armarBarras() {
        const cont = $('[data-barras-dados]');
        for (let s = 2; s <= 12; s++) {
            const k = formas(s).length, btn = document.createElement('button');
            btn.type = 'button'; btn.dataset.suma = s; btn.textContent = s; btn.setAttribute('aria-pressed', 'false');
            btn.setAttribute('aria-label', `Suma ${s}: ${k} de 36`);
            btn.style.height = `${k / 6 * 100}%`;
            cont.append(btn);
        }
    }
    function verSuma(b) {
        $$('[data-suma]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const s = +b.dataset.suma, c = formas(s);
        o('suma').textContent = `P(suma = ${s}) = ${c.length}/36 ≈ ${fmt(c.length / 36, 3)}`;
        o('combos').textContent = `${c.length === 1 ? 'Una sola forma' : c.length + ' formas'}: ${c.join(' ')}.${s === 7 ? ' Es la suma más probable.' : ''}`;
        sumasVistas.add(s);
        if (sumasVistas.size >= 3 && sumasVistas.has(7)) descubrir('distribucion', b);
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La probabilidad empírica se calcula como:', opciones: ['Las veces que ocurrió el evento entre el total de repeticiones', 'Casos favorables entre casos posibles', 'P(A) · P(B)', '1 menos la probabilidad teórica'], correcta: 0, bien: 'Correcto: nace de los datos.', mal: 'Favorables entre posibles es Laplace, la teórica.', objetivo: 'o1' },
        { pregunta: 'La ley de los grandes números establece que la probabilidad empírica:', opciones: ['Se acerca al valor real cuando aumenta el número de repeticiones', 'Siempre es igual a la teórica desde la primera repetición', 'Se aleja de la teórica cuantas más repeticiones hay', 'No tiene relación con la probabilidad teórica'], correcta: 0, bien: 'Sí: con 60 lanzamientos salta, con 600 se estabiliza.', mal: 'Recuerda la línea del dado cargado.', objetivo: 'o1' },
        { pregunta: 'Si un dado se lanza 600 veces y el 6 sale 150 veces, la probabilidad empírica de sacar 6 es:', opciones: ['150/600 = 0,25', '1/6 ≈ 0,167', '6/600 = 0,01', '600/150 = 4'], correcta: 0, bien: 'Correcto, y es muy distinta de 1/6: el dado está cargado.', mal: 'Veces que ocurrió entre total de lanzamientos.', objetivo: 'o1' },
        { pregunta: 'En un sistema con componentes en serie, la probabilidad de que el sistema completo funcione es:', opciones: ['El producto de las confiabilidades individuales', 'La suma de las confiabilidades individuales', 'El promedio de las confiabilidades', 'Siempre igual a 1'], correcta: 0, bien: 'Sí: todos deben funcionar a la vez.', mal: 'Sumar podría dar más de 1, lo que no es una probabilidad.', objetivo: 'o3' },
        { pregunta: 'En un sistema con respaldo (en paralelo), el sistema falla solo si:', opciones: ['Fallan todos los componentes a la vez', 'Falla cualquiera de los componentes', 'Falla el componente principal únicamente', 'Nunca puede fallar'], correcta: 0, bien: 'Correcto: para eso es el respaldo.', mal: 'Eso describe un sistema en serie.', objetivo: 'o3' },
        { pregunta: 'Usar el complemento para calcular «al menos un fallo» significa calcular:', opciones: ['1 − P(ningún fallo)', 'P(ningún fallo) directamente', 'P(fallo) + P(no fallo)', 'P(fallo) · P(no fallo)'], correcta: 0, bien: 'Sí: lo contrario de «al menos uno» es «ninguno».', mal: '¿Cuál es el evento opuesto a «al menos un fallo»?', objetivo: 'o3' },
        { pregunta: 'En la tabla de retención de un videojuego, P(siguió | completó tutorial) = 0,70 y P(siguió | no completó) = 0,20. Completar el tutorial y seguir jugando son eventos:', opciones: ['Dependientes', 'Independientes', 'Mutuamente excluyentes', 'Iguales'], correcta: 0, bien: 'Correcto: la condición cambia mucho la probabilidad.', mal: 'Si fueran independientes, las dos condicionales serían iguales.', objetivo: 'o4' },
        { pregunta: 'Al lanzar dos dados y sumar sus caras, el valor con mayor probabilidad de ocurrir es:', opciones: ['7', '2', '12', 'Todos son igual de probables'], correcta: 0, bien: 'Sí: 6 de las 36 parejas suman 7.', mal: 'Toca la barra más alta de la distribución.', objetivo: 'o5' },
        { pregunta: 'Una distribución de probabilidad es:', opciones: ['La asignación de probabilidad a todos los valores posibles de una variable, vista en conjunto', 'La probabilidad de un solo evento calculada una vez', 'Algo que solo aplica a monedas y dados', 'Un sinónimo de probabilidad condicional'], correcta: 0, bien: 'Correcto: como la «montaña» de las sumas de dos dados.', mal: 'Piensa en el gráfico de las sumas: muestra todos los valores a la vez.', objetivo: 'o5' },
        { pregunta: 'Si tres microservicios independientes funcionan cada uno con probabilidad 0,99, la probabilidad de que al menos uno falle es aproximadamente:', opciones: ['0,03', '0,01', '0,99', '0,97'], correcta: 0, bien: 'Correcto: 1 − 0,99³ ≈ 0,03.', mal: '0,97 es la probabilidad de que ninguno falle.', objetivo: 'o2' }
    ];

    function alClic(b) {
        if (b.dataset.sistema) return cambiarSistema(b);
        if (b.dataset.suma) return verSuma(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { paso, comprobar: comprobarRetos, lanzar60: b => lanzar(60, b), lanzar600: b => lanzar(600, b) },
        alClic,
        alIniciar: () => {
            dibujarLey(); pintarPruebas(); pintarSistema(); pintarComplemento(); armarBarras();
            $('[data-p-seg]').addEventListener('input', pintarPruebas);
            $('[data-p-ren]').addEventListener('input', pintarPruebas);
            $('[data-r-a]').addEventListener('input', pintarSistema);
            $('[data-r-b]').addEventListener('input', pintarSistema);
            $('[data-n-micro]').addEventListener('input', pintarComplemento);
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya usas la probabilidad para decidir con datos.' }
        }
    });
})();
