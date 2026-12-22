/* =========================================================
   OVA Muestreo y estimación puntual · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-muestreo-estimacion-v1',
        xpMax: 190,   // misiones 30 + 30 + 30 + 40 y seis descubrimientos de 10
        descubrimientos: ['ciclo', 'simbolos', 'metodos', 'cuando', 'sesgo', 'error'],
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { $, $$, descubrir, completarMision, retro, estado, mezclar } = ova;
    const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');
    const NS = 'http://www.w3.org/2000/svg';

    /* ---------- Comprobación breve ----------
       Al terminar de explorar una lámina aparece una pregunta en su [data-comprueba];
       el descubrimiento se gana al responderla bien. La primera opción es la correcta. */
    const PREGUNTAS = {
        ciclo: { pregunta: 'Encuestas a 200 estudiantes para conocer la opinión de los 9000 de su sede. ¿Cuál es la muestra?', opciones: ['Los 200 encuestados', 'Los 9000 estudiantes', 'La opinión promedio'], bien: 'La población son los 9000 y de ellos habla la conclusión.', mal: 'La muestra es la parte que sí se mide.' },
        simbolos: { pregunta: 'De 300 usuarios encuestados, el 62 % usa el modo oscuro. ¿Qué es ese 62 %?', opciones: ['p̂, un estadístico', 'P, un parámetro', 'x̄, una media'], bien: 'Se calculó con la muestra y sirve para estimar P.', mal: '¿Se calculó con la muestra o con toda la población? ¿Es un promedio o una proporción?' },
        metodos: { pregunta: '¿Qué método deja siempre cinco ciudades sin ningún elegido?', opciones: ['Por conglomerados', 'Estratificado', 'Sistemático'], bien: 'Se sortea una ciudad completa y las demás quedan fuera.', mal: 'Vuelve a tocar cada método y mira cómo se reparten los puntos amarillos.' },
        cuando: { pregunta: 'Una app tiene 80 % de usuarios gratuitos y 20 % de pago, con hábitos muy distintos. ¿Qué método conviene?', opciones: ['Estratificado', 'Aleatorio simple', 'Por conglomerados'], bien: 'Así la muestra respeta la proporción 80/20 de los dos grupos.', mal: 'Son grupos muy diferentes y quieres que ambos queden bien representados.' },
        sesgo: { pregunta: 'Una encuesta solo llega a quienes tienen la última versión de la app. ¿Se corrige con más respuestas?', opciones: ['No: los demás siguen por fuera', 'Sí: con más datos desaparece', 'Sí, si responden más de 1000'], bien: 'Es cobertura incompleta: hay que cambiar a quién se le pregunta.', mal: 'Pregúntate si las respuestas nuevas vendrían de los usuarios que faltan.' }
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
    const azar = n => Math.floor(Math.random() * n);

    /* ---------- El ciclo de la inferencia ---------- */
    function caja(x, titulo, simbolos, clase) {
        return [svgEl('rect', { x, y: 60, width: 160, height: 100, rx: 14, class: 'barra-tenue' }),
            svgEl('text', { x: x + 80, y: 100, 'text-anchor': 'middle', class: clase }, titulo),
            svgEl('text', { x: x + 80, y: 135, 'text-anchor': 'middle', class: 't-chica' }, simbolos)];
    }
    const flecha = (x1, x2, etiqueta) => [svgEl('line', { x1, y1: 110, x2: x2 - 10, y2: 110, class: 'linea' }),
        svgEl('polyline', { points: `${x2 - 20},100 ${x2 - 8},110 ${x2 - 20},120`, class: 'linea' }),
        svgEl('text', { x: (x1 + x2) / 2, y: 40, 'text-anchor': 'middle', class: 't-celeste' }, etiqueta)];
    const CICLO = [
        { piezas: () => [...flecha(180, 220, 'muestreo'), ...caja(220, 'Muestra', 'x̄, s, p̂', 't-celeste')], texto: 'Por muestreo se extrae una parte. De ella sí podemos calcular estadísticos.' },
        { piezas: () => [...flecha(380, 420, 'inferencia'), ...caja(420, 'Conclusión', 'estimación', 't-verde')], texto: 'Con los estadísticos inferimos: deducimos con fundamento lo que pasa en el todo.' },
        { piezas: () => [svgEl('path', { d: 'M 500 165 C 500 250, 100 250, 100 165', class: 'linea tenue' }), svgEl('text', { x: 300, y: 262, 'text-anchor': 'middle', class: 't-amarilla' }, 'la conclusión habla de toda la población')], texto: 'La conclusión vuelve a la población. Si la muestra está mal tomada, ningún cálculo posterior arregla el error.' }
    ];
    let etapaCiclo = 0;
    function iniciarCiclo() {
        const s = $('[data-svg-ciclo]'); s.innerHTML = '';
        caja(20, 'Población', 'μ, σ, P', 't-amarilla').forEach(e => s.append(e));
    }
    function avanzarCiclo(b) {
        const e = CICLO[etapaCiclo]; if (!e) return;
        const piezas = e.piezas(), s = $('[data-svg-ciclo]');
        piezas.forEach(p => s.append(p));
        gsap.from(piezas, { opacity: 0, duration: .5, stagger: .08 });
        $('[data-ciclo-texto]').textContent = e.texto;
        if (++etapaCiclo === CICLO.length) { b.disabled = true; preguntar('ciclo'); }
    }

    /* ---------- Cuatro métodos de muestreo ---------- */
    const CIUDADES = ['Montería', 'Lorica', 'Cereté', 'Sahagún', 'Montelíbano', 'Tierralta'];
    function armarRejilla() {
        const r = $('[data-rejilla-60]');
        CIUDADES.forEach(c => {
            const b = document.createElement('b'); b.textContent = c; r.append(b);
            for (let j = 0; j < 10; j++) { const s = document.createElement('span'); if (j >= 7) s.className = 'iphone'; r.append(s); }
        });
    }
    const METODOS = {
        simple: { elegir: () => { const s = new Set(); while (s.size < 10) s.add(azar(60)); return [...s]; }, texto: 'Aleatorio simple: los 10 salen al azar de los 60; cualquier grupo de 10 podía salir con la misma probabilidad. Como un sorteo.' },
        sistematico: { elegir: () => { const r = azar(6); return Array.from({ length: 10 }, (_, i) => r + 6 * i); }, texto: 'Sistemático: 60 ÷ 10 = 6, así que se toma uno de cada 6, empezando en un punto al azar. Ideal para logs.' },
        estratificado: { elegir: () => { const and = [], ios = []; for (let i = 0; i < 60; i++) (i % 10 >= 7 ? ios : and).push(i); const tomar = (l, k) => l.sort(() => Math.random() - .5).slice(0, k); return [...tomar(and, 7), ...tomar(ios, 3)]; }, texto: 'Estratificado: 7 de Android y 3 de iPhone, la misma proporción 70/30 de la población.' },
        conglomerados: { elegir: () => { const c = azar(6); return Array.from({ length: 10 }, (_, i) => c * 10 + i); }, texto: 'Por conglomerados: se sortea una ciudad completa y se estudia a todos sus usuarios. Barato si la población está dispersa.' }
    };
    const metodosVistos = new Set();
    function muestrear(b) {
        $$('[data-metodo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        const m = METODOS[b.dataset.metodo], elegidos = new Set(m.elegir()), puntos = $$('[data-rejilla-60] span');
        puntos.forEach((p, i) => p.classList.toggle('elegido', elegidos.has(i)));
        gsap.from(puntos.filter((_, i) => elegidos.has(i)), { scale: 0, duration: .35, stagger: .04 });
        $('[data-metodo-texto]').textContent = m.texto;
        metodosVistos.add(b.dataset.metodo);
        if (metodosVistos.size === 4) preguntar('metodos');
    }

    /* ---------- Error de muestreo ---------- */
    const medias = [];
    const xMs = v => 40 + (v - 170) / 60 * 520;
    function dibujarRecta() {
        const s = $('[data-svg-muestras]'); s.innerHTML = '';
        s.append(svgEl('line', { x1: 30, y1: 170, x2: 570, y2: 170, class: 'linea' }));
        [170, 185, 200, 215, 230].forEach(v => s.append(svgEl('text', { x: xMs(v), y: 200, 'text-anchor': 'middle', class: 't-chica' }, v)));
        s.append(svgEl('line', { x1: xMs(200), y1: 30, x2: xMs(200), y2: 170, class: 'linea', stroke: '#86efac' }), svgEl('text', { x: xMs(200) + 8, y: 40, class: 't-verde' }, 'μ = 200 ms'));
        const pila = {};
        medias.forEach((m, i) => {
            const k = Math.round(m), h = pila[k] = (pila[k] || 0) + 1;
            s.append(svgEl('circle', { cx: xMs(m), cy: 160 - (h - 1) * 13, r: 6, class: `punto ${i === medias.length - 1 ? 'rosa' : 'celeste'}` }));
        });
    }
    function tomarMuestra(b) {
        // x̄ de 40 peticiones con σ ≈ 38 ms: su error estándar es 38 / √40 ≈ 6 ms
        const z = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
        const m = Math.min(229, Math.max(171, 200 + 6 * z));
        medias.push(m); dibujarRecta();
        $('[data-muestras-n]').textContent = medias.length; $('[data-muestras-x]').textContent = `${fmt(m)} ms`;
        if (medias.length >= 5) {
            $('[data-muestras-texto]').textContent = 'Ninguna muestra acierta exactamente 200 ms, pero todas caen cerca: es el error de muestreo. Un solo número no dice qué tan confiable es; para eso existen los intervalos de confianza, el tema siguiente.';
            descubrir('error', b);
        } else $('[data-muestras-texto]').textContent = `Esta muestra estima μ en ${fmt(m)} ms. Toma otra y compara.`;
    }

    /* =====================================================
       EVALUACIÓN: las diez preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La inferencia estadística consiste en:', opciones: ['Obtener conclusiones sobre una población a partir de una muestra', 'Calcular probabilidades con la regla de Laplace', 'Construir tablas de frecuencia', 'Diseñar experimentos deterministas'], correcta: 0, bien: 'Correcto: de la parte al todo.', mal: 'Recuerda el ciclo: población → muestra → conclusión.', objetivo: 'o1' },
        { pregunta: 'En la inferencia estadística, un parámetro (como μ) es:', opciones: ['Un valor de la población, casi siempre desconocido', 'Un valor calculado con los datos de la muestra', 'Siempre igual al estadístico', 'Un tipo de muestreo'], correcta: 0, bien: 'Sí: es lo que queremos estimar.', mal: 'Lo que se calcula con la muestra es el estadístico.', objetivo: 'o1' },
        { pregunta: 'Si se numeran todos los elementos y se sortean directamente, de modo que cualquier grupo de tamaño n puede salir con la misma probabilidad, el muestreo es:', opciones: ['Aleatorio simple', 'Sistemático', 'Estratificado', 'Por conglomerados'], correcta: 0, bien: 'Correcto: como un sorteo.', mal: 'Piensa en sacar nombres de un sombrero.', objetivo: 'o2' },
        { pregunta: 'Cuando la población se divide en grupos homogéneos y se toma una muestra proporcional de cada uno, el muestreo es:', opciones: ['Estratificado', 'Aleatorio simple', 'Sistemático', 'Por conglomerados'], correcta: 0, bien: 'Sí, como respetar el 70/30 de Android y iPhone.', mal: 'En conglomerados se toman grupos completos, no una parte de cada uno.', objetivo: 'o2' },
        { pregunta: 'Elegir 3 ciudades al azar de las 8 donde opera una app y estudiar a todos sus usuarios es un ejemplo de muestreo:', opciones: ['Por conglomerados', 'Aleatorio simple', 'Sistemático', 'Estratificado'], correcta: 0, bien: 'Correcto: grupos completos elegidos al azar.', mal: '¿Se estudia a todos los usuarios de cada ciudad elegida?', objetivo: 'o2' },
        { pregunta: 'Una muestra tiene sesgo cuando:', opciones: ['No representa correctamente a la población', 'Es muy grande', 'Se toma de forma aleatoria', 'Incluye a toda la población'], correcta: 0, bien: 'Sí, y el tamaño no lo corrige.', mal: 'El tamaño no es el problema: lo es a quién se elige.', objetivo: 'o3' },
        { pregunta: 'Cuando solo responden una encuesta los usuarios más motivados (muy satisfechos o muy molestos), el error se llama:', opciones: ['Sesgo de autoselección', 'Muestra por conveniencia', 'Cobertura incompleta', 'Muestreo sistemático'], correcta: 0, bien: 'Correcto: ellos mismos se eligen.', mal: '¿Quién decide quién entra en la muestra?', objetivo: 'o3' },
        { pregunta: 'La estimación puntual consiste en:', opciones: ['Usar un único valor de la muestra como mejor aproximación del parámetro', 'Dar un rango de valores probables para el parámetro', 'Calcular la probabilidad de un evento', 'Diseñar un experimento aleatorio'], correcta: 0, bien: 'Sí: la «mejor apuesta». El rango es el intervalo de confianza.', mal: 'Dar un rango es el tema siguiente.', objetivo: 'o4' },
        { pregunta: 'Si en una muestra de 500 usuarios, 430 dicen estar satisfechos, la estimación puntual de la proporción poblacional es:', opciones: ['430/500 = 0,86', '500/430', '430 usuarios', '0,5'], correcta: 0, bien: 'Correcto: p̂ = 0,86.', mal: 'p̂ es una proporción: favorables entre el tamaño de la muestra.', objetivo: 'o5' },
        { pregunta: 'El hecho de que distintas muestras de la misma población den estimaciones puntuales ligeramente diferentes se conoce como:', opciones: ['Error de muestreo', 'Sesgo de muestreo', 'Muestreo sistemático', 'Parámetro poblacional'], correcta: 0, bien: 'Sí: es natural y no es un sesgo.', mal: 'El sesgo es un error de selección; esto pasa aun con muestras bien tomadas.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.responde) return responder(b);
        if (b.dataset.metodo) return muestrear(b);
        if (b.dataset.ver) ver(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.fromTo($$('.pizarra', slide), { rotation: -3, opacity: 0, scale: .9 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: { ciclo: avanzarCiclo, muestra: tomarMuestra, comprobar: comprobarRetos },
        alClic,
        alIniciar: () => { iniciarCiclo(); armarRejilla(); dibujarRecta(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes tomar buenas muestras y estimar con ellas.' }
        }
    });
})();
