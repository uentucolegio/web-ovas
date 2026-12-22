/* =========================================================
   OVA Intervalos de confianza · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-intervalos-de-confianza-v1',
        xpMax: 160,   // misiones 30 + 40 + 30 y seis descubrimientos de 10
        descubrimientos: ['rango', 'anatomia', 'caza', 'media', 'proporcion', 'precision'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, completarMision, retro, estado, mezclar } = ova;
    const fmt = (n, d = 2) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';
    const Z = { 90: 1.645, 95: 1.96, 99: 2.576 };
    const Z_TXT = { 90: '1,645', 95: '1,96', 99: '2,576' };

    /* ---------- Comprobación breve ----------
       Al terminar de explorar una lámina aparece una pregunta en su [data-comprueba];
       el descubrimiento se gana al responderla bien. La primera opción es la correcta. */
    const PREGUNTAS = {
        anatomia: { pregunta: 'Un intervalo va de 40 a 50 s. ¿Cuál es su margen de error E?', opciones: ['5 s', '10 s', '45 s'], bien: 'El centro es 45 y de ahí a cada límite hay 5.', mal: 'E es la distancia del centro a un límite, no el ancho completo.' },
        media: { pregunta: 'Si n sube de 100 a 400 y lo demás no cambia, ¿qué pasa con E?', opciones: ['Se reduce a la mitad', 'Se reduce a la cuarta parte', 'Se duplica'], bien: 'Se divide entre √n: √400 = 20 es el doble de √100 = 10.', mal: 'En la fórmula se divide entre √n, no entre n.' },
        proporcion: { pregunta: 'El intervalo de satisfechos es (48 % ; 56 %). ¿Hay evidencia de que son más de la mitad?', opciones: ['No: incluye valores menores que 50 %', 'Sí: el centro es 52 %', 'Sí: el límite superior es 56 %'], bien: 'La proporción real podría ser 49 %, por ejemplo.', mal: 'Mira todo el rango, no solo un punto.' },
        precision: { pregunta: '¿Qué combinación estrecha siempre el intervalo?', opciones: ['Más datos y menos confianza', 'Más datos y más confianza', 'Menos datos y más confianza'], bien: 'Las dos cosas reducen E. Eso sí, con menos confianza el método falla más veces.', mal: 'Prueba cada cambio por separado y mira si la barra se acorta.' }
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
    const nivel = grupo => +$(`[data-conmutador="${grupo}"] [aria-pressed="true"]`).dataset.nivel;
    const pon = (clave, texto) => $$(`[data-o="${clave}"]`).forEach(e => { e.textContent = texto; });

    /* ---------- Del valor único al rango ---------- */
    function miniReto(b) {
        $$('[data-mini]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const t = $('[data-mini-texto]');
        if (b.dataset.mini === 'bien') {
            t.textContent = '¡Eso es! Los dos midieron bien: cada muestra trae datos distintos por azar. Es el error de muestreo, y un solo número no lo muestra. Por eso se da un rango.';
            descubrir('rango', b);
        } else t.textContent = 'No es eso. Ambos equipos midieron bien: la diferencia la pone el azar de elegir la muestra.';
    }

    /* ---------- Anatomía del intervalo ---------- */
    const valoresE = new Set();
    function dibujarAnatomia(E) {
        const s = $('[data-svg-anatomia]'), x = v => 40 + (v - 160) / 50 * 520, li = 185 - E, ls = 185 + E;
        s.innerHTML = '';
        s.append(svgEl('line', { x1: 30, y1: 150, x2: 570, y2: 150, class: 'linea tenue' }));
        [160, 170, 180, 190, 200, 210].forEach(v => s.append(svgEl('text', { x: x(v), y: 178, 'text-anchor': 'middle', class: 't-chica' }, v)));
        s.append(svgEl('rect', { x: x(li), y: 92, width: x(ls) - x(li), height: 16, rx: 8, fill: '#7dd3fc', opacity: .35 }));
        s.append(svgEl('line', { x1: x(li), y1: 100, x2: x(ls), y2: 100, class: 'linea', stroke: '#7dd3fc' }));
        [[li, 'inferior'], [ls, 'superior']].forEach(([v, n]) => {
            s.append(svgEl('line', { x1: x(v), y1: 80, x2: x(v), y2: 120, class: 'linea', stroke: '#f9a8d4' }));
            s.append(svgEl('text', { x: x(v), y: 138, 'text-anchor': 'middle', class: 't-rosa' }, fmt(v, 0)));
            s.append(svgEl('text', { x: x(v), y: 70, 'text-anchor': 'middle', class: 't-chica' }, n));
        });
        s.append(svgEl('circle', { cx: x(185), cy: 100, r: 8, class: 'punto amarillo' }));
        s.append(svgEl('text', { x: x(185), y: 40, 'text-anchor': 'middle', class: 't-amarilla' }, 'x̄ = 185'));
        s.append(svgEl('text', { x: (x(li) + x(185)) / 2, y: 128, 'text-anchor': 'middle', class: 't-celeste' }, '− E'));
        s.append(svgEl('text', { x: (x(ls) + x(185)) / 2, y: 128, 'text-anchor': 'middle', class: 't-celeste' }, '+ E'));
        pon('e', E); pon('e2', `${E} ms`); pon('li', `${li} ms`); pon('ls', `${ls} ms`);
    }
    function moverE(inp) {
        const E = +inp.value; dibujarAnatomia(E);
        valoresE.add(E);
        if (valoresE.size >= 3) preguntar('anatomia');
    }

    /* ---------- Cazador de intervalos ---------- */
    const CAZA = { mu: 185, ee: 40 / Math.sqrt(100), min: 160, max: 210 };
    let cazados = [], aciertos = 0, total = 0;
    const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
    const xCaza = v => 30 + (Math.min(CAZA.max, Math.max(CAZA.min, v)) - CAZA.min) / (CAZA.max - CAZA.min) * 540;
    function dibujarCaza() {
        const s = $('[data-svg-caza]'); s.innerHTML = '';
        [165, 175, 185, 195, 205].forEach(v => s.append(svgEl('text', { x: xCaza(v), y: 300, 'text-anchor': 'middle', class: 't-chica' }, v)));
        s.append(svgEl('line', { x1: xCaza(185), y1: 10, x2: xCaza(185), y2: 280, class: 'linea', stroke: '#fde047', 'stroke-dasharray': '6 6' }));
        cazados.forEach((c, i) => {
            const y = 270 - i * 13, color = c.acierta ? '#86efac' : '#f9a8d4';
            s.append(svgEl('line', { x1: xCaza(c.lo), y1: y, x2: xCaza(c.hi), y2: y, stroke: color, 'stroke-width': 4, 'stroke-linecap': 'round' }));
            s.append(svgEl('circle', { cx: xCaza(c.x), cy: y, r: 3, fill: color }));
        });
    }
    function cazar(b) {
        const n = nivel('nivel-caza'), x = CAZA.mu + normal() * CAZA.ee, E = Z[n] * CAZA.ee;
        const c = { x, lo: x - E, hi: x + E, acierta: x - E <= CAZA.mu && CAZA.mu <= x + E };
        cazados.push(c); if (cazados.length > 20) cazados.shift();
        total++; if (c.acierta) aciertos++;
        dibujarCaza();
        pon('aciertos', `${aciertos}/${total}`);
        const pct = Math.round(aciertos / total * 100);
        if (total >= 20) {
            pon('caza-texto', `${pct} % de tus intervalos atraparon a μ. Ese es el sentido del nivel de confianza: no es la probabilidad de UN intervalo, es el porcentaje de acierto del MÉTODO. Cada intervalo, por sí solo, contiene a μ o no lo contiene.`);
            descubrir('caza', b);
        } else pon('caza-texto', `Llevas ${total}. ${c.acierta ? 'Este atrapó a μ (verde).' : '¡Este falló! (rosa) No contiene a μ.'} Toma al menos 20.`);
    }
    function reiniciarCaza() { cazados = []; aciertos = 0; total = 0; dibujarCaza(); pon('aciertos', '0/0'); }

    /* ---------- Calculadoras ---------- */
    const nivelesMedia = new Set(), nivelesProp = new Set();
    function calcularMedia(b) {
        const x = leerNumero($('[data-m-x]').value), s = leerNumero($('[data-m-s]').value), n = leerNumero($('[data-m-n]').value), nv = nivel('nivel-media');
        if (x === null || s === null || n === null || s < 0 || n < 1) { pon('media-txt', 'Revisa los datos: x̄ y s deben ser números, s no negativo y n al menos 1.'); return; }
        const E = Z[nv] * s / Math.sqrt(n);
        pon('media-e', `E = ${Z_TXT[nv]} · ${fmt(s, 2).replace(',00', '')} / √${n} = ${fmt(E)}`);
        pon('media-ic', `(${fmt(x - E)} ; ${fmt(x + E)})`);
        pon('media-txt', `Con ${nv} % de confianza, la media real está en ese rango.${n < 30 ? ' Ojo: con n < 30 esta fórmula es solo una aproximación.' : ''}`);
        $('[data-o="media-ic"]').closest('.pizarra').querySelector('.tiza-titulo').textContent = `Tu muestra: n = ${n}, x̄ = ${fmt(x, 2).replace(',00', '')}, s = ${fmt(s, 2).replace(',00', '')}`;
        nivelesMedia.add(nv);
        if (nivelesMedia.size >= 2) preguntar('media');
    }
    function calcularProporcion(b) {
        const k = leerNumero($('[data-p-x]').value), n = leerNumero($('[data-p-n]').value), nv = nivel('nivel-prop');
        if (k === null || n === null || n < 1 || k < 0 || k > n) { pon('prop-txt', 'Revisa los datos: los elementos con la característica no pueden ser más que n.'); return; }
        const p = k / n, E = Z[nv] * Math.sqrt(p * (1 - p) / n);
        pon('prop-e', `p̂ = ${fmt(p, 3)} → E = ${Z_TXT[nv]} · √(${fmt(p, 3)} · ${fmt(1 - p, 3)} / ${n}) ≈ ${fmt(E, 3)}`);
        pon('prop-ic', `(${fmt(Math.max(0, p - E) * 100, 1)} % ; ${fmt(Math.min(1, p + E) * 100, 1)} %)`);
        pon('prop-txt', `Con ${nv} % de confianza, la proporción real está en ese rango.`);
        $('[data-o="prop-ic"]').closest('.pizarra').querySelector('.tiza-titulo').textContent = `Tu muestra: ${k} de ${n}`;
        nivelesProp.add(nv);
        if (nivelesProp.size >= 2) preguntar('proporcion');
    }

    /* ---------- ¿Qué lo hace preciso? ---------- */
    const TAMANOS = [30, 50, 100, 200, 500];
    const combos = new Set();
    function dibujarPrecision(origen) {
        const n = TAMANOS[+$('[data-prec-n]').value], nv = nivel('nivel-prec'), E = Z[nv] * 40 / Math.sqrt(n);
        const s = $('[data-svg-precision]'), x = v => 30 + (v - 160) / 50 * 540;
        s.innerHTML = '';
        s.append(svgEl('line', { x1: 20, y1: 110, x2: 580, y2: 110, class: 'linea tenue' }));
        [160, 170, 180, 190, 200, 210].forEach(v => s.append(svgEl('text', { x: x(v), y: 138, 'text-anchor': 'middle', class: 't-chica' }, v)));
        const barra = svgEl('rect', { x: x(185 - E), y: 50, width: x(185 + E) - x(185 - E), height: 30, rx: 15, fill: '#7dd3fc', opacity: .55 });
        s.append(barra, svgEl('line', { x1: x(185), y1: 40, x2: x(185), y2: 90, class: 'linea', stroke: '#fde047' }));
        gsap.from(barra, { attr: { x: x(185), width: 0 }, duration: .4 });
        pon('prec-n', n);
        pon('prec-ic', `E = ±${fmt(E)} ms → (${fmt(185 - E)} ; ${fmt(185 + E)})`);
        combos.add(`${n}-${nv}`);
        const ns = new Set([...combos].map(c => c.split('-')[0])), nvs = new Set([...combos].map(c => c.split('-')[1]));
        if (ns.size >= 3 && nvs.size >= 2 && origen) preguntar('precision');
    }

    /* =====================================================
       EVALUACIÓN: las siete preguntas del original y una
       nueva sobre los componentes (objetivo 3).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es un intervalo de confianza?', opciones: ['Un rango de valores, construido a partir de una muestra, donde se estima que está el parámetro con cierto nivel de confianza', 'Un único número que representa exactamente el parámetro poblacional', 'El error que comete siempre un encuestador', 'El tamaño mínimo que debe tener una muestra'], correcta: 0, bien: 'Correcto: un rango, no un solo número.', mal: 'Recuerda: estimación puntual ± margen de error.', objetivo: 'o1' },
        { pregunta: 'En un intervalo de confianza x̄ ± E, ¿qué representa E?', opciones: ['El margen de error', 'La media muestral', 'El tamaño de la muestra', 'El nivel de confianza'], correcta: 0, bien: 'Sí: lo que se suma y se resta al centro.', mal: 'x̄ es el centro; E es lo que se suma y se resta.', objetivo: 'o3' },
        { pregunta: 'En el intervalo (178 ; 192) ms, ¿cuál es la estimación puntual?', opciones: ['185 ms, el punto medio', '178 ms, el límite inferior', '14 ms, el ancho', '7 ms'], correcta: 0, bien: 'Correcto: (178 + 192) / 2 = 185, y E = 7.', mal: 'La estimación puntual es el centro del intervalo.', objetivo: 'o3' },
        { pregunta: 'Un intervalo del 95 % de confianza significa que…', opciones: ['Si repitiéramos el muestreo muchas veces, cerca del 95 % de los intervalos construidos así contendrían el verdadero parámetro', 'Hay 95 % de probabilidad de que el parámetro esté en ese intervalo específico', 'El 95 % de los datos de la muestra son correctos', 'El parámetro cambia el 95 % de las veces'], correcta: 0, bien: 'Sí: el 95 % es el acierto del método.', mal: 'Esa es la trampa: el parámetro es fijo; lo que acierta el 95 % es el método.', objetivo: 'o2' },
        { pregunta: 'Si aumentas el tamaño de la muestra (n), sin cambiar nada más, el intervalo se vuelve…', opciones: ['Más estrecho', 'Más ancho', 'Igual', 'Depende del color de la muestra'], correcta: 0, bien: 'Correcto: se divide entre √n.', mal: 'n está en el denominador del margen de error.', objetivo: 'o5' },
        { pregunta: 'Si pasas de un nivel de confianza del 95 % a uno del 99 %, el intervalo se vuelve…', opciones: ['Más ancho', 'Más estrecho', 'Exactamente igual', 'Desaparece'], correcta: 0, bien: 'Sí: z sube de 1,96 a 2,576.', mal: 'Para estar más seguros hay que abrir más el rango.', objetivo: 'o5' },
        { pregunta: 'Una muestra da x̄ = 100, s = 20, n = 100. Con z = 1,96 (95 %), ¿cuál es el intervalo aproximado?', opciones: ['(96,08 ; 103,92)', '(60,8 ; 139,2)', '(80 ; 120)', '(99 ; 101)'], correcta: 0, bien: 'Correcto: E = 1,96 · 20 / 10 = 3,92.', mal: 'Calcula E = 1,96 · 20 / √100 y súmalo y réstalo a 100.', objetivo: 'o4' },
        { pregunta: 'En una prueba A/B de dos versiones de una app, si los intervalos de confianza NO se solapan, esto sugiere que…', opciones: ['Hay evidencia de una diferencia real entre las versiones', 'Las dos versiones son idénticas', 'El experimento está mal hecho', 'Hay que subir la confianza al 100 %'], correcta: 0, bien: 'Sí: no comparten ningún valor posible.', mal: 'Si no comparten valores, es difícil que la diferencia sea solo azar.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.dataset.responde) return responder(b);
        if (b.dataset.mini) return miniReto(b);
        if (b.dataset.nivel) {
            const g = b.closest('[data-conmutador]');
            $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            if (g.dataset.conmutador === 'nivel-prec') dibujarPrecision(b);
            if (g.dataset.conmutador === 'nivel-caza') reiniciarCaza();
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { cazar, media: calcularMedia, proporcion: calcularProporcion, comprobar: comprobarRetos },
        alClic,
        alIniciar: () => {
            dibujarAnatomia(7); dibujarCaza(); dibujarPrecision(null);
            $('[data-e]').addEventListener('input', e => moverE(e.target));
            $('[data-prec-n]').addEventListener('input', e => dibujarPrecision(e.target));
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya construyes e interpretas intervalos de confianza.' }
        }
    });
})();
