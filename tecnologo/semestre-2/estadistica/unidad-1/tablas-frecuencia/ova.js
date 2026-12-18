/* =========================================================
   OVA Tablas de frecuencia y visualización de datos · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tablas-frecuencia-v1',
        xpMax: 200,   // misiones 30 + 30 + 30 + 40 y siete descubrimientos de 10
        descubrimientos: ['tabla', 'cuando', 'sturges', 'sla', 'cualitativo', 'cuantitativo', 'engano'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, completarMision, retro } = ova;
    const fmt = (n, d = 0) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- Ayudas comunes de los OVAs de Estadística ---------- */
    // Explorar: los botones [data-ver] de un [data-explora] muestran su [data-ficha].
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
    // Pasos: el botón data-accion="paso" muestra el siguiente .paso del [data-pasos] de su lámina.
    function paso(b) {
        const g = $('[data-pasos]', b.closest('section'));
        const siguiente = $$('.paso', g).find(p => p.hidden); if (!siguiente) return;
        siguiente.hidden = false;
        gsap.fromTo(siguiente, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: .4 });
        if (!$$('.paso', g).some(p => p.hidden)) { b.disabled = true; descubrir(g.dataset.pasos, b); }
    }
    // Retos numéricos: inputs con data-respuesta (y data-tol) dentro de un [data-mision-retos].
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

    /* ---------- Tabla de los 40 errores ---------- */
    function calcularTabla(b) {
        const f = [18, 8, 8, 6, 40];
        $$('[data-tabla-errores] tr').slice(1).forEach((tr, i) => {
            const h = f[i] / 40;
            $('[data-h]', tr).textContent = fmt(h, 3);
            $('[data-p]', tr).textContent = fmt(h * 100, 1);
            $$('[data-h], [data-p]', tr).forEach(c => c.classList.add('nuevo'));
        });
        gsap.from($$('[data-tabla-errores] [data-h], [data-tabla-errores] [data-p]'), { opacity: 0, y: -8, stagger: .06, duration: .3 });
        $('[data-tabla-lectura]').innerHTML = 'Casi la mitad de los errores (<b>45 %</b>) son lógicos: conviene reforzar la revisión de la lógica de negocio antes que la sintaxis.';
        descubrir('tabla', b);
    }

    /* ---------- Límite del acuerdo de servicio ---------- */
    const H = [0.12, 0.30, 0.58, 0.78, 0.90, 0.96, 1.00];
    function pintarSla() {
        const i = +$('[data-sla]').value, L = 172 + 52 * i;
        $('[data-sla-valor]').textContent = L;
        $('[data-sla-texto]').textContent = `El ${fmt(H[i] * 100)} % de las peticiones respondió en menos de ${L} ms.`;
        $$('[data-tabla-sla] tr').slice(1).forEach((tr, k) => tr.classList.toggle('marcada', k <= i));
    }

    /* ---------- Barras o torta ---------- */
    const ERRORES = [['Lógico', 45, 'barra-a'], ['Sintaxis', 20, 'barra-b'], ['Ejecución', 20, 'barra-c'], ['Interfaz', 15, 'barra-d']];
    const vistos = { cualitativo: new Set(), cuantitativo: new Set() };
    function dibujarCualitativo(tipo) {
        const s = $('[data-svg-cualitativo]'); s.innerHTML = '';
        if (tipo === 'barras') {
            s.append(svgEl('line', { x1: 40, y1: 250, x2: 540, y2: 250, class: 'linea' }));
            ERRORES.forEach(([nombre, p, clase], i) => {
                const x = 70 + i * 120, h = p * 4;
                const r = svgEl('rect', { x, y: 250 - h, width: 80, height: h, rx: 4, class: clase });
                s.append(r, svgEl('text', { x: x + 40, y: 278, 'text-anchor': 'middle' }, nombre), svgEl('text', { x: x + 40, y: 240 - h, 'text-anchor': 'middle', class: 't-amarilla' }, `${p} %`));
                gsap.from(r, { attr: { y: 250, height: 0 }, duration: .6, delay: i * .08, ease: 'power2.out' });
            });
            $('[data-cualitativo-texto]').textContent = 'La altura de cada barra es su frecuencia. Van separadas porque las categorías no se tocan. Sirven para nominales y ordinales (estas, en su orden natural).';
        } else {
            let a0 = -Math.PI / 2;
            const cx = 190, cy = 150, r = 120;
            ERRORES.forEach(([nombre, p, clase], i) => {
                const a1 = a0 + p / 100 * 2 * Math.PI;
                const d = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${p > 50 ? 1 : 0} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
                const sector = svgEl('path', { d, class: clase, stroke: '#1f3d31', 'stroke-width': 3 });
                s.append(sector, svgEl('rect', { x: 350, y: 70 + i * 44, width: 22, height: 22, rx: 4, class: clase }),
                    svgEl('text', { x: 382, y: 89 + i * 44 }, `${nombre} · ${p * 3.6}°`));
                gsap.from(sector, { opacity: 0, scale: .6, transformOrigin: `${cx}px ${cy}px`, duration: .5, delay: i * .1 });
                a0 = a1;
            });
            $('[data-cualitativo-texto]').innerHTML = 'Cada sector mide <b>hᵢ × 360°</b>: Lógico ocupa 0,45 × 360° = 162°. Úsala solo con pocas categorías.';
        }
    }

    /* ---------- Histograma, polígono y ojiva ---------- */
    const FREC = [6, 9, 14, 10, 6, 3, 2];
    const xMs = ms => 80 + (ms - 120) * 480 / 364;
    const TEXTO_CUANT = {
        histograma: 'Barras <b>pegadas</b>, porque la variable es continua. La más alta, [224, 276), concentra el 28 % de las peticiones.',
        poligono: 'Une los puntos (<b>marca de clase, fᵢ</b>). Muestra la forma de la distribución y permite superponer dos distribuciones para compararlas.',
        ojiva: 'Une los puntos (<b>límite superior, Fᵢ</b>). Responde «¿cuántos datos hay por debajo de…?»: por debajo de 328 ms hay 39 de 50.'
    };
    function dibujarCuantitativo(tipo) {
        const s = $('[data-svg-cuantitativo]'); s.innerHTML = '';
        s.setAttribute('viewBox', '0 0 620 320');
        s.append(svgEl('line', { x1: 40, y1: 270, x2: 610, y2: 270, class: 'linea' }), svgEl('line', { x1: 40, y1: 30, x2: 40, y2: 270, class: 'linea' }));
        for (let k = 0; k < 8; k++) s.append(svgEl('text', { x: xMs(120 + 52 * k), y: 296, 'text-anchor': 'middle', class: 't-chica' }, 120 + 52 * k));
        s.append(svgEl('text', { x: 52, y: 40, class: 't-amarilla' }, tipo === 'ojiva' ? 'Fᵢ' : 'fᵢ'), svgEl('text', { x: 600, y: 316, 'text-anchor': 'end', class: 't-chica' }, 'ms'));
        if (tipo === 'histograma') {
            FREC.forEach((f, i) => {
                const r = svgEl('rect', { x: xMs(120 + 52 * i), y: 270 - f * 15, width: 52 * 480 / 364, height: f * 15, class: 'barra-a', stroke: '#1f3d31', 'stroke-width': 2 });
                s.append(r, svgEl('text', { x: xMs(146 + 52 * i), y: 262 - f * 15, 'text-anchor': 'middle', class: 't-amarilla' }, f));
                gsap.from(r, { attr: { y: 270, height: 0 }, duration: .5, delay: i * .06 });
            });
        } else {
            const pts = tipo === 'poligono'
                ? [[xMs(94), 270], ...FREC.map((f, i) => [xMs(146 + 52 * i), 270 - f * 15]), [xMs(510), 270]]
                : [[xMs(120), 270], ...FREC.map((f, i) => [xMs(172 + 52 * i), 270 - FREC.slice(0, i + 1).reduce((a, b) => a + b, 0) * 4.2])];
            const linea = svgEl('polyline', { points: pts.map(p => p.join(',')).join(' '), class: 'linea', stroke: tipo === 'poligono' ? '#fde047' : '#86efac', 'stroke-width': 3.5 });
            s.append(linea);
            pts.forEach(([x, y]) => s.append(svgEl('circle', { cx: x, cy: y, r: 5, class: 'punto amarilla' })));
            if (tipo === 'ojiva') s.append(svgEl('line', { x1: xMs(328), y1: 270, x2: xMs(328), y2: 270 - 39 * 4.2, class: 'linea tenue' }), svgEl('text', { x: xMs(328) - 12, y: 270 - 39 * 4.2 - 10, 'text-anchor': 'end', class: 't-verde' }, '39 de 50'));
            const largo = linea.getTotalLength ? linea.getTotalLength() : 1000;
            gsap.fromTo(linea, { attr: { 'stroke-dasharray': largo, 'stroke-dashoffset': largo } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1, ease: 'power1.inOut' });
        }
        $('[data-cuantitativo-texto]').innerHTML = TEXTO_CUANT[tipo];
    }
    function cambiarGrafico(b) {
        const g = b.closest('[data-conmutador]'), cual = g.dataset.conmutador;
        $$('button', g).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        (cual === 'cualitativo' ? dibujarCualitativo : dibujarCuantitativo)(b.dataset.grafico);
        vistos[cual].add(b.dataset.grafico);
        if (vistos[cual].size === $$('button', g).length) descubrir(cual, b);
    }

    /* ---------- El gráfico engañoso ---------- */
    let cortado = false;
    function dibujarEngano() {
        const s = $('[data-svg-engano]'); s.innerHTML = '';
        const min = cortado ? 5 : 0, escala = 200 / (10 - min);
        s.append(svgEl('line', { x1: 70, y1: 250, x2: 470, y2: 250, class: 'linea' }), svgEl('line', { x1: 70, y1: 40, x2: 70, y2: 250, class: 'linea' }));
        for (let v = min; v <= 10; v += cortado ? 1 : 2) s.append(svgEl('text', { x: 58, y: 256 - (v - min) * escala, 'text-anchor': 'end', class: 't-chica' }, v));
        [['Sintaxis', 8, 'barra-b'], ['Interfaz', 6, 'barra-d']].forEach(([n, v, c], i) => {
            const x = 140 + i * 180, h = (v - min) * escala;
            const r = svgEl('rect', { x, y: 250 - h, width: 110, height: h, rx: 4, class: c });
            s.append(r, svgEl('text', { x: x + 55, y: 278, 'text-anchor': 'middle' }, n), svgEl('text', { x: x + 55, y: 240 - h, 'text-anchor': 'middle', class: 't-amarilla' }, v));
            gsap.from(r, { attr: { y: 250, height: 0 }, duration: .5, delay: i * .1 });
        });
        if (cortado) s.append(svgEl('text', { x: 78, y: 34, class: 't-rosa' }, '¡el eje empieza en 5!'));
    }
    function alternarEngano(b) {
        cortado = !cortado;
        dibujarEngano();
        b.innerHTML = cortado ? `${ova.I('rotate-ccw')} Volver al eje desde cero` : `${ova.I('scale')} Cortar el eje en 5`;
        $('[data-engano-texto]').innerHTML = cortado
            ? '¡Ahora Sintaxis parece el <b>triple</b> que Interfaz! Los datos son los mismos (8 frente a 6): solo cambió el eje. Por eso es engañoso.'
            : 'Con el eje desde cero, la diferencia se ve como es: 8 frente a 6.';
        if (cortado) descubrir('engano', b);
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué representa la frecuencia relativa (hᵢ) de un valor?', opciones: ['La proporción del total que representa ese valor', 'El número de veces que aparece el valor', 'La suma de frecuencias hasta ese valor', 'El punto medio del intervalo'], correcta: 0, bien: 'Correcto: hᵢ = fᵢ ÷ n.', mal: 'El número de veces es fᵢ; la relativa lo divide entre el total.', objetivo: 'o1' },
        { pregunta: 'Si una clase tiene frecuencia absoluta acumulada F₃ = 39 con n = 50, ¿qué significa?', opciones: ['39 de los 50 datos son menores que el límite superior de esa clase', '39 datos tienen exactamente ese valor', 'El 39 % de los datos son mayores que ese valor', 'Hay 39 clases en la tabla'], correcta: 0, bien: 'Sí: la acumulada cuenta todos los datos hasta esa clase.', mal: 'Acumulada significa «hasta aquí», no «exactamente aquí».', objetivo: 'o5' },
        { pregunta: 'La regla de Sturges se usa para calcular:', opciones: ['El número de clases (k) al agrupar datos', 'La frecuencia relativa', 'La marca de clase', 'El rango de los datos'], correcta: 0, bien: 'Correcto: k = 1 + 3,322 · log₁₀(n).', mal: 'Recuerda el paso 2 del procedimiento de agrupación.', objetivo: 'o2' },
        { pregunta: '¿Por qué NO se incluyen frecuencias acumuladas en variables nominales?', opciones: ['Porque las categorías nominales no tienen un orden', 'Porque no tienen suficientes datos', 'Porque las frecuencias serían negativas', 'Porque el total no sumaría 100 %'], correcta: 0, bien: 'Exacto: acumular exige saber qué va antes y qué va después.', mal: 'Piensa en qué necesita una acumulada: ¿qué va primero?', objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia principal entre un gráfico de barras y un histograma?', opciones: ['Las barras del histograma van pegadas porque la variable es continua', 'El histograma usa colores diferentes', 'El gráfico de barras solo sirve para datos numéricos', 'No hay diferencia, son lo mismo'], correcta: 0, bien: 'Correcto: los intervalos de una variable continua se tocan.', mal: 'Fíjate en el espacio entre las barras de cada gráfico.', objetivo: 'o4' },
        { pregunta: 'Un gráfico circular (torta) es recomendable cuando:', opciones: ['Hay pocas categorías (5 o 6 como máximo) y se quiere mostrar la composición del total', 'Hay más de 15 categorías', 'La variable es cuantitativa continua', 'Se necesita mostrar frecuencias acumuladas'], correcta: 0, bien: 'Sí: con muchas categorías la torta se vuelve ilegible.', mal: 'Imagina una torta con 15 tajadas: ¿se entiende?', objetivo: 'o3' },
        { pregunta: 'La ojiva es un gráfico que se construye con:', opciones: ['El límite superior del intervalo y la frecuencia acumulada', 'Las marcas de clase y las frecuencias absolutas', 'Las categorías y sus frecuencias porcentuales', 'Solo los valores mínimo y máximo'], correcta: 0, bien: 'Correcto: por eso responde «¿cuántos datos hay por debajo de X?».', mal: 'Las marcas de clase con fᵢ forman el polígono, no la ojiva.', objetivo: 'o4' },
        { pregunta: '¿Qué práctica de visualización se considera engañosa?', opciones: ['Cortar el eje vertical para exagerar diferencias', 'Empezar el eje vertical en cero', 'Usar histograma para variables continuas', 'Etiquetar los ejes con sus unidades'], correcta: 0, bien: 'Exacto: 8 frente a 6 puede parecer el triple.', mal: 'Recuerda el ejemplo de Sintaxis e Interfaz.', objetivo: 'o5' },
        { pregunta: 'La consulta SQL «GROUP BY … COUNT(*)» construye esencialmente:', opciones: ['Una tabla de frecuencias', 'Un histograma automático', 'Una regla de Sturges', 'Un polígono de frecuencias'], correcta: 0, bien: 'Sí: agrupa por categoría y cuenta cuántas veces aparece.', mal: 'COUNT cuenta; GROUP BY separa por categoría.', objetivo: 'o1' },
        { pregunta: 'Para la variable «severidad del bug» (baja, media, alta, crítica), el gráfico más adecuado es:', opciones: ['Barras, respetando el orden natural de las categorías', 'Histograma', 'Ojiva', 'Polígono de frecuencias'], correcta: 0, bien: 'Correcto: es ordinal, así que barras separadas y en su orden.', mal: 'Es una variable cualitativa ordinal, no continua.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.grafico) return cambiarGrafico(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { tabla: calcularTabla, paso, comprobar: comprobarRetos, engano: alternarEngano },
        alClic,
        alIniciar: () => {
            dibujarCualitativo('barras'); vistos.cualitativo.add('barras');
            dibujarCuantitativo('histograma'); vistos.cuantitativo.add('histograma');
            dibujarEngano(); pintarSla();
            $('[data-sla]').addEventListener('input', e => { pintarSla(); descubrir('sla', e.target); });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes resumir datos y elegir el gráfico que no engaña.' }
        }
    });
})();
