/* =========================================================
   OVA Technical Vocabulary - Algorithms · Familia Idiomas
   (Inglés I, unidad 2). Migrado del formato anterior: vocabulario,
   actividades y evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-technical-vocabulary-algorithms-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                       // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['categorias', 'verbos', 'busqueda', 'estructuras', 'bigo'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para el vocabulario y los
       ejemplos (la lectura de la página la hace elens.js). */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) { if (boton) boton.title = 'Tu navegador no tiene voz en inglés'; return; }
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();
    // GSAP saca de su lugar los nodos de una lámina oculta al medirlos: solo se anima lo que se ve
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        categorias: { q: 'Los datos que un algoritmo recibe para empezar son su…', o: ['output', 'input', 'loop'], r: 1,
            bien: 'Input es la entrada; output, la salida.', mal: 'Vuelve a «Basic concepts» y busca la palabra que significa «entrada».' },
        verbos: { q: '¿Qué verbo usa el algoritmo para entregar el resultado?', o: ['Repeat', 'Input', 'Return'], r: 2,
            bien: 'Return the largest number: devuelve el resultado.', mal: 'Repeat repite pasos e input recibe datos. Mira el paso 7.' },
        bigo: { q: 'Si la lista crece mucho, ¿qué algoritmo se vuelve más lento?', o: ['Binary search: O(log n)', 'Linear search: O(n)', 'Bubble sort: O(n²)'], r: 2,
            bien: 'Con 8 elementos, O(n²) ya necesita 64 pasos; O(n), 8, y O(log n), 3.', mal: 'Compara los pasos con 8 elementos: ¿cuál llena toda la barra?' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (estado.descubrimientos[id] || caja.firstElementChild) return;
        caja.innerHTML = `<div class="fila-ej"><span>${c.q}</span><div>${mezclar(c.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div></div>`;
        animar(caja.firstElementChild, { y: 14 }, { y: 0, duration: .35, ease: 'power2.out' });
        if (ova.MOVIL && caja.getBoundingClientRect().bottom > innerHeight) caja.scrollIntoView({ block: 'nearest' });
    }
    function responderPregunta(boton) {
        const fila = boton.closest('.fila-ej'), id = boton.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.comp === c.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${c.bien}` : `${I('lightbulb')} ${c.mal}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       3.1 TU CAJA DE HERRAMIENTAS (los términos básicos de cada categoría del OVA anterior)
       ===================================================== */
    const CATEGORIAS = [
        { n: 'Basic concepts', ico: 'blocks', p: [['algorithm', 'algoritmo'], ['step', 'paso'], ['input', 'entrada'], ['output', 'salida'], ['process', 'proceso'], ['sequence', 'secuencia'], ['loop', 'bucle'], ['condition', 'condición']] },
        { n: 'Data structures', ico: 'database', p: [['data structure', 'estructura de datos'], ['array', 'arreglo'], ['list', 'lista'], ['stack', 'pila'], ['queue', 'cola'], ['tree', 'árbol'], ['node', 'nodo'], ['hash table', 'tabla hash']] },
        { n: 'Algorithm types', ico: 'shapes', p: [['sorting algorithm', 'algoritmo de ordenamiento'], ['searching algorithm', 'algoritmo de búsqueda'], ['recursion', 'recursión'], ['iteration', 'iteración'], ['divide and conquer', 'divide y vencerás'], ['brute force', 'fuerza bruta'], ['greedy algorithm', 'algoritmo voraz'], ['dynamic programming', 'programación dinámica']] },
        { n: 'Complexity', ico: 'chart-line', p: [['time complexity', 'complejidad temporal'], ['space complexity', 'complejidad espacial'], ['big O notation', 'notación O grande'], ['worst case', 'peor caso'], ['best case', 'mejor caso'], ['average case', 'caso promedio'], ['efficiency', 'eficiencia'], ['performance', 'rendimiento']] },
        { n: 'Search', ico: 'search', p: [['linear search', 'búsqueda lineal'], ['binary search', 'búsqueda binaria'], ['depth-first search', 'búsqueda en profundidad'], ['breadth-first search', 'búsqueda en anchura'], ['shortest path', 'camino más corto'], ['graph', 'grafo']] },
        { n: 'Sorting', ico: 'list-ordered', p: [['bubble sort', 'ordenamiento burbuja'], ['selection sort', 'ordenamiento por selección'], ['insertion sort', 'ordenamiento por inserción'], ['merge sort', 'ordenamiento por mezcla'], ['quick sort', 'ordenamiento rápido'], ['optimization', 'optimización']] }
    ];
    const cat = { i: 0, vistas: new Set([0]) };
    function pintarCategorias(animarlo) {
        $('[data-categorias]').innerHTML = CATEGORIAS.map((c, i) => `<button type="button" data-categoria="${i}" aria-pressed="${i === cat.i}">${I(c.ico)} ${c.n}</button>`).join('');
        $('[data-vocab]').innerHTML = CATEGORIAS[cat.i].p.map(([en, es]) => `<button type="button" class="palabra-vocab" data-oir="${en.replace('big O', 'big O')}"><span>${en}</span><small>${es}</small>${I('volume-2')}</button>`).join('');
        if (animarlo) animar('[data-vocab]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' });
    }
    function elegirCategoria(boton) {
        cat.i = +boton.dataset.categoria; cat.vistas.add(cat.i);
        pintarCategorias(true);
        if (cat.vistas.size >= 4) preguntar('categorias');
    }

    /* =====================================================
       3.2 LOS VERBOS DE UN ALGORITMO: find the largest number
       ===================================================== */
    const PASOS = [
        { v: 'Start', en: 'Start the algorithm.', es: 'Inicia el algoritmo.', ico: 'play' },
        { v: 'Input', en: 'Input a list of numbers.', es: 'Ingresa una lista de números.', ico: 'keyboard' },
        { v: 'Set', en: 'Set the first number as the largest.', es: 'Toma el primer número como el mayor.', ico: 'flag' },
        { v: 'Repeat', en: 'Repeat for each number in the list.', es: 'Repite para cada número de la lista.', ico: 'repeat' },
        { v: 'Compare', en: 'Compare the number with the largest.', es: 'Compara el número con el mayor.', ico: 'git-compare' },
        { v: 'Decide', en: 'Decide: if it is bigger, it is the new largest.', es: 'Decide: si es mayor, es el nuevo mayor.', ico: 'circle-help' },
        { v: 'Return', en: 'Return the largest number.', es: 'Devuelve el número mayor.', ico: 'arrow-right' },
        { v: 'Stop', en: 'Stop the algorithm.', es: 'Detén el algoritmo.', ico: 'circle-check' }
    ];
    const oidosPasos = new Set();
    function pintarPasos() {
        $('[data-pasos-tec]').innerHTML = PASOS.map((p, i) => `<li><button type="button" data-paso="${i}">${I(p.ico)}<span><b class="marca">${p.v}</b>${p.en.slice(p.v.length)}</span><small>${p.es}</small></button></li>`).join('');
    }
    function oirPaso(boton) {
        const i = +boton.dataset.paso;
        voz.hablar(PASOS[i].en, boton);
        boton.classList.add('oido'); oidosPasos.add(i);
        if (oidosPasos.size === PASOS.length) preguntar('verbos');
    }

    /* =====================================================
       3.3 LINEAR SEARCH VS. BINARY SEARCH
       ===================================================== */
    const LISTA = [3, 8, 15, 21, 27, 34, 42, 50];
    const OBJETIVO = 42;
    const busq = { vistas: new Set(), timers: [], texto: '' };
    function pintarArreglo() {
        $('[data-arreglo]').innerHTML = LISTA.map((n, i) => `<span class="celda" data-celda="${i}"><b>${n}</b><small>${i}</small></span>`).join('');
    }
    function recorrido(tipo) {
        if (tipo === 'lineal') return LISTA.slice(0, LISTA.indexOf(OBJETIVO) + 1).map((_, i) => i);
        const pasos = []; let lo = 0, hi = LISTA.length - 1;
        while (lo <= hi) { const mid = Math.floor((lo + hi) / 2); pasos.push(mid); if (LISTA[mid] === OBJETIVO) break; if (LISTA[mid] < OBJETIVO) lo = mid + 1; else hi = mid - 1; }
        return pasos;
    }
    function buscar(boton) {
        const tipo = boton.dataset.buscar, pasos = recorrido(tipo);
        busq.timers.forEach(clearTimeout); busq.timers = [];
        pintarArreglo();
        const fin = () => {
            $(`[data-celda="${pasos[pasos.length - 1]}"]`).classList.add('hallada');
            busq.texto = tipo === 'lineal'
                ? `Linear search checks each element one by one: ${pasos.length} steps.`
                : `Binary search checks the middle and discards half of the list: only ${pasos.length} steps.`;
            $('[data-busqueda-texto]').textContent = busq.texto;
            voz.hablar(busq.texto, null);
            busq.vistas.add(tipo);
            if (busq.vistas.size === 2) descubrir('busqueda', boton);
        };
        const paso = MOVIMIENTO ? 380 : 0;
        $('[data-busqueda-texto]').textContent = tipo === 'lineal' ? 'Linear search: checking…' : 'Binary search: checking the middle…';
        pasos.forEach((idx, k) => busq.timers.push(setTimeout(() => {
            $$('.celda.actual').forEach(c => { c.classList.remove('actual'); c.classList.add('revisada'); });
            if (tipo === 'binaria' && k > 0) {
                const anterior = pasos[k - 1];
                $$('.celda').forEach((c, i) => { if ((LISTA[anterior] < OBJETIVO && i <= anterior) || (LISTA[anterior] > OBJETIVO && i >= anterior)) c.classList.add('descartada'); });
            }
            $(`[data-celda="${idx}"]`).classList.add('actual');
            if (k === pasos.length - 1) fin();
        }, k * paso)));
    }

    /* =====================================================
       3.4 STACK VS. QUEUE
       ===================================================== */
    const ELEMENTOS = ['A', 'B', 'C', 'D', 'E'];
    const est = { stack: [], queue: [], sig: { stack: 0, queue: 0 }, sacados: new Set() };
    function pintarEstructuras() {
        ['stack', 'queue'].forEach(k => {
            $(`[data-elementos="${k}"]`).innerHTML = est[k].map(x => `<span class="elemento">${x}</span>`).join('') || '<em>vacía</em>';
        });
    }
    function meter(boton) {
        const k = boton.dataset.meter;
        if (est[k].length >= 4) { $('[data-estructura-texto]').textContent = 'Está llena: saca un elemento primero.'; return; }
        const x = ELEMENTOS[est.sig[k] % ELEMENTOS.length]; est.sig[k]++;
        est[k].push(x);
        pintarEstructuras();
        $('[data-estructura-texto]').textContent = k === 'stack' ? `push: ${x} entra arriba de la pila.` : `enqueue: ${x} entra al final de la cola.`;
        animar($(`[data-elementos="${k}"] .elemento:last-child`), { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2.5)' });
    }
    function sacar(boton) {
        const k = boton.dataset.sacar;
        if (!est[k].length) { $('[data-estructura-texto]').textContent = 'Está vacía: agrega elementos primero.'; return; }
        const x = k === 'stack' ? est[k].pop() : est[k].shift();
        pintarEstructuras();
        const texto = k === 'stack' ? `Stack: last in, first out. ${x} was the last in, so it leaves first.` : `Queue: first in, first out. ${x} was the first in, so it leaves first.`;
        $('[data-estructura-texto]').textContent = texto;
        voz.hablar(texto, null);
        est.sacados.add(k);
        if (est.sacados.size === 2) descubrir('estructuras', boton);
    }

    /* =====================================================
       3.5 BIG O NOTATION
       ===================================================== */
    const BIGO = [
        { o: 'O(1)', n: 'constant time', pasos: 1, f: 'Accessing an array element takes constant time: O(1).' },
        { o: 'O(log n)', n: 'logarithmic time', pasos: 3, f: 'Binary search has logarithmic time complexity: O(log n).' },
        { o: 'O(n)', n: 'linear time', pasos: 8, f: 'Linear search has linear time complexity: O(n).' },
        { o: 'O(n²)', n: 'quadratic time', pasos: 64, f: 'Bubble sort has quadratic time complexity: O(n squared).' }
    ];
    const bigo = { i: -1, vistas: new Set() };
    function pintarBigo() {
        $('[data-bigo]').innerHTML = BIGO.map((b, i) => `<button type="button" data-bigo-i="${i}" aria-pressed="${i === bigo.i}">${b.o} <small>${b.n}</small></button>`).join('');
        if (bigo.i < 0) return;
        const b = BIGO[bigo.i];
        $('[data-bigo-relleno]').style.width = `${Math.max(3, b.pasos / 64 * 100)}%`;
        $('[data-bigo-pasos]').textContent = `${b.pasos} ${b.pasos === 1 ? 'paso' : 'pasos'} con n = 8`;
        $('[data-bigo-texto]').textContent = b.f.replace('O(n squared)', 'O(n²)');
    }
    function elegirBigo(boton) {
        bigo.i = +boton.dataset.bigoI; bigo.vistas.add(bigo.i);
        pintarBigo();
        voz.hablar(BIGO[bigo.i].f, null);
        if (bigo.vistas.size === BIGO.length) preguntar('bigo');
    }

    /* =====================================================
       MISIÓN 1: unir inglés ↔ español (Empareja del OVA anterior)
       ===================================================== */
    const UNIR = [
        ['algorithm', 'algoritmo'], ['data structure', 'estructura de datos'], ['time complexity', 'complejidad temporal'], ['binary search', 'búsqueda binaria'],
        ['merge sort', 'ordenamiento por mezcla'], ['recursion', 'recursión'], ['optimization', 'optimización'], ['big O notation', 'notación O grande'],
        ['dynamic programming', 'programación dinámica'], ['hash table', 'tabla hash']
    ];
    const unir = { en: null };
    function pintarUnir() {
        const hecho = !!estado.misiones.m1;
        $('[data-unir-en]').innerHTML = UNIR.map(([en], i) => `<button type="button" data-unir-a="${i}"${hecho ? ' class="unido" disabled' : ''}>${en}</button>`).join('');
        $('[data-unir-es]').innerHTML = mezclar(UNIR.map((p, i) => i)).map(i => `<button type="button" data-unir-b="${i}"${hecho ? ' class="unido" disabled' : ''}>${UNIR[i][1]}</button>`).join('');
        if (hecho) retro('m1', true, 'Misión completada: las diez parejas están unidas.');
    }
    function tocarUnir(boton) {
        if (boton.dataset.unirA !== undefined) {
            unir.en = boton;
            $$('[data-unir-a]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
            voz.hablar(UNIR[+boton.dataset.unirA][0], null);
            return;
        }
        if (!unir.en) { retro('m1', false, 'Primero toca un término en inglés (columna izquierda).'); return; }
        const a = unir.en;
        if (a.dataset.unirA === boton.dataset.unirB) {
            [a, boton].forEach(b => { b.classList.add('unido'); b.disabled = true; b.removeAttribute('aria-pressed'); });
            animar(boton, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(3)' });
            unir.en = null;
            const n = $$('[data-unir-a].unido').length;
            if (n === UNIR.length) {
                const nueva = completarMision('m1', 'traductor', 30, boton);
                retro('m1', true, nueva ? '¡Diez parejas! Ya reconoces los términos clave de algoritmos.' : '¡Correcto! Ya habías completado esta misión.');
            } else retro('m1', true, `${n} de ${UNIR.length} parejas.`);
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            retro('m1', false, `«${UNIR[+a.dataset.unirA][0]}» no significa «${boton.textContent}». Intenta otra.`);
        }
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (las del OVA anterior que forman oraciones completas)
       ===================================================== */
    const ORDENAR = [
        ['An', 'algorithm', 'is', 'a', 'step-by-step', 'procedure', '.'],
        ['A', 'data', 'structure', 'organizes', 'information', 'efficiently', '.'],
        ['Binary', 'search', 'is', 'faster', 'than', 'linear', 'search', '.'],
        ['Big', 'O', 'notation', 'describes', 'time', 'complexity', '.']
    ];
    // Otro orden correcto: el adverbio también puede ir antes del verbo
    const TAMBIEN = { 1: ['A data structure efficiently organizes information .'] };
    const claveOrden = 'ova-technical-vocabulary-algorithms-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: explica un algoritmo.');
    }
    function moverFicha(f) {
        const caso = f.closest('[data-orden]');
        const destino = f.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(f);
        caso.classList.remove('bien', 'mal');
        animar(f, { scale: .6 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    }
    function comprobarOrden() {
        let bien = 0;
        $$('[data-orden]').forEach(caso => {
            const armada = $$('[data-armado] button', caso).map(b => b.textContent).join(' ');
            const i = +caso.dataset.orden, ok = armada === ORDENAR[i].join(' ') || (TAMBIEN[i] || []).includes(armada);
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            try { localStorage.setItem(claveOrden, '1'); } catch { /* sin almacenamiento */ }
            retro('ordenar', true, '¡Oraciones técnicas bien armadas! Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Empieza por el sujeto (An algorithm…, A data structure…) y termina con el punto.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: explica un algoritmo (reemplaza la grabación del OVA anterior)
       ===================================================== */
    const claveTexto = 'ova-technical-vocabulary-algorithms-texto';
    const TERMINOS = ['algorithm', 'data structure', 'step', 'input', 'output', 'loop', 'condition', 'sequence', 'array', 'list', 'stack', 'queue', 'tree', 'graph', 'node', 'hash table',
        'recursion', 'iteration', 'sorting', 'searching', 'divide and conquer', 'brute force', 'greedy', 'dynamic programming', 'time complexity', 'space complexity', 'big o',
        'worst case', 'best case', 'average case', 'efficiency', 'efficient', 'performance', 'linear search', 'binary search', 'shortest path', 'bubble sort', 'merge sort',
        'quick sort', 'insertion sort', 'selection sort', 'optimization', 'lifo', 'fifo', 'logarithmic', 'linear time', 'quadratic', 'constant time'];
    function terminosDe(v) { return TERMINOS.filter(t => new RegExp(`\\b${t.replace(/ /g, '[ -]')}s?\\b`).test(v)); }
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const usados = terminosDe(v);
        const r = { oraciones: [oraciones, 5], terminos: [usados.length, 5] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        $('[data-terminos-usados]').textContent = usados.length ? `Términos que reconozco: ${usados.join(', ')}.` : '';
        return r;
    }
    function errorTexto(v) {
        if (/\ba (algorithm|array|input|output|iteration|optimization|efficient)\b/.test(v)) return 'Antes de una vocal va «an»: an algorithm, an array, an input.';
        // La concordancia solo se revisa cuando el término abre la oración: «The stack and the queue are…» y «The elements of an array are…» son correctas
        const INICIO = '(?:^|[.!?:] ?)(?:(?:first|second|then|next|finally|also|for example),? )?(?:(?:an?|the) )?';
        const UNO = '(?:algorithm|data structure|stack|queue|array|function|program|(?:binary|linear) search|(?:merge|bubble|quick|insertion|selection) sort)';
        if (new RegExp(`${INICIO}${UNO} (?:solve|sort|search|compare|return|use|need|take|have|find|check|store|organize|describe|measure|follow|divide)\\b(?! (?:value|type|key|case|time|function|algorithm|method|operation|result|is|has|takes|of)s?\\b)`).test(v)) return 'Con un sujeto en singular el verbo lleva -s: An algorithm solves…, Binary search finds…';
        if (new RegExp(`${INICIO}(?:algorithm|data structure|stack|queue|array) are\\b`).test(v)) return 'Con un sujeto en singular se usa «is»: An algorithm is…';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las cuatro oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones completas', terminos: 'usa al menos 5 términos técnicos distintos (algorithm, binary search, time complexity…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'explicador', 40, boton);
        retro('m3', true, nueva ? '¡Explicación técnica lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: 9 preguntas del OVA anterior y una de escucha (opciones mezcladas)
       ===================================================== */
    // La pregunta con «oir» lleva un botón de audio: se agrega cada vez que el motor la muestra
    function ponerAudio() {
        const h = $('[data-quiz-tarjeta] h3'), q = h && QUIZ.find(x => x.oir && h.textContent.includes(x.pregunta));
        if (q && !$('.oir', h)) h.insertAdjacentHTML('beforeend', `<button type="button" class="oir" data-oir="${q.oir}" aria-label="Escuchar el término">${I('volume-2')}</button>`);
    }
    const QUIZ = [
        { pregunta: 'An _____ is a step-by-step procedure to solve a problem.', opciones: ['algorithm', 'array', 'function', 'variable'], correcta: 0,
            bien: 'Correcto: algorithm.', mal: 'Un algoritmo es un procedimiento paso a paso para resolver un problema.', objetivo: 'o1' },
        { pregunta: '_____ complexity measures how much time an algorithm takes.', opciones: ['Time', 'Space', 'Memory', 'Data'], correcta: 0,
            bien: 'Correcto: time complexity.', mal: 'La complejidad temporal (time complexity) mide cuánto tiempo toma un algoritmo.', objetivo: 'o1' },
        { pregunta: '_____ search is more efficient than linear search for sorted arrays.', opciones: ['Binary', 'Linear', 'Sequential', 'Random'], correcta: 0,
            bien: 'Correcto: binary search.', mal: 'La búsqueda binaria es más eficiente en listas ordenadas.', objetivo: 'o2' },
        { pregunta: '_____ sort has O(n log n) time complexity in the average case.', opciones: ['Merge', 'Bubble', 'Selection', 'Insertion'], correcta: 0,
            bien: 'Correcto: merge sort.', mal: 'Merge sort tiene complejidad O(n log n) en el caso promedio.', objetivo: 'o2' },
        { pregunta: 'Elige la definición correcta:', opciones: ['Recursion is when a function calls itself.', 'Recursion is when a loop repeats.', 'Recursion is when data is sorted.', 'Recursion is when an array is searched.'], correcta: 0,
            bien: 'Correcto: una función que se llama a sí misma.', mal: 'La recursión ocurre cuando una función se llama a sí misma.', objetivo: 'o3' },
        { pregunta: '_____ programming solves problems by breaking them into subproblems.', opciones: ['Dynamic', 'Static', 'Linear', 'Binary'], correcta: 0,
            bien: 'Correcto: dynamic programming.', mal: 'La programación dinámica divide el problema en subproblemas.', objetivo: 'o3' },
        { pregunta: '_____ notation describes the upper bound of an algorithm\'s time complexity.', opciones: ['Big O', 'Small o', 'Theta', 'Omega'], correcta: 0,
            bien: 'Correcto: Big O notation.', mal: 'La notación Big O describe el límite superior de la complejidad temporal.', objetivo: 'o5' },
        { pregunta: 'A _____ is a data structure that follows the LIFO principle.', opciones: ['stack', 'queue', 'tree', 'graph'], correcta: 0,
            bien: 'Correcto: stack (last in, first out).', mal: 'Recuerda la lámina «Stack vs. queue»: la pila es LIFO.', objetivo: 'o1' },
        { pregunta: 'Escucha el término (se pronuncia /kjuː/). ¿Cuál es?', oir: 'queue', opciones: ['queue', 'key', 'quick', 'quality'], correcta: 0,
            bien: 'Correcto: queue (cola) se pronuncia /kjuː/, igual que la letra Q en inglés.', mal: 'Vuelve a escucharlo: suena como el nombre de la letra Q en inglés.', objetivo: 'o4' },
        { pregunta: '¿Qué algoritmo tiene la mejor complejidad temporal para buscar?', opciones: ['Binary search O(log n)', 'Linear search O(n)', 'Bubble sort O(n²)', 'Selection sort O(n²)'], correcta: 0,
            bien: 'Correcto: O(log n) crece muy despacio.', mal: 'Recuerda la lámina «¿Cuánto tarda?»: O(log n) es la más rápida para buscar.', objetivo: 'o5' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.categoria !== undefined) return elegirCategoria(b);
        if (b.dataset.paso !== undefined) return oirPaso(b);
        if (b.dataset.buscar) return buscar(b);
        if (b.hasAttribute('data-oir-busqueda')) return busq.texto && voz.hablar(busq.texto, b);
        if (b.dataset.meter) return meter(b);
        if (b.dataset.sacar) return sacar(b);
        if (b.dataset.bigoI !== undefined) return elegirBigo(b);
        if (b.hasAttribute('data-oir-bigo')) return bigo.i >= 0 && voz.hablar(BIGO[bigo.i].f, b);
        if (b.dataset.unirA !== undefined || b.dataset.unirB !== undefined) return tocarUnir(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .06, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarCategorias(false); pintarPasos(); pintarArreglo(); est.stack = ['A', 'B']; est.queue = ['A', 'B']; est.sig = { stack: 2, queue: 2 }; pintarEstructuras();
            pintarBigo(); pintarUnir(); pintarOrdenar(); cargarTexto();
            ponerAudio(); new MutationObserver(ponerAudio).observe($('[data-quiz-tarjeta]'), { childList: true });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya hablas de algoritmos en inglés técnico.' }
        }
    });
})();
