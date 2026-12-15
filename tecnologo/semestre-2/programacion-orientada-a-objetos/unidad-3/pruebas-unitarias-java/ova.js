/* =========================================================
   OVA Pruebas unitarias introductorias
   Familia Laboratorio de código (POO, unidad 3). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (1) y la evaluación. Aquí va solo lo propio:
   simulador de la suite, traza paso a paso, rompecabezas y reto.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-pruebas-unitarias-v1',
        xpMax: 140,                                  // misiones 30+30+20 y 6 descubrimientos de 10
        descubrimientos: ['experimento', 'fronteras', 'simulador', 'traza', 'tarjetas', 'suite'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, descubrir, completarMision, retro, registrar } = ova;

    /* Botones «lente» → ficha con código */
    function grupoTocable(prefijo, datos, descId) {
        const vistos = new Set();
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('visto');
            vistos.add(b.dataset[prefijo]);
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size} de ${datos.length} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const cod = $('[data-' + prefijo + '-codigo]');
            if (cod && d.c) cod.textContent = d.c;
            if (vistos.size === datos.length) descubrir(descId, b);
        };
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const EXPERIMENTO = [
        { t: 'El oráculo', x: 'Un esperado calculado desde el requisito permite juzgar la implementación sin repetirla. Escribe primero 3 → 7500.',
          c: 'esperado = 7500\n// del requisito, no\n// del método' },
        { t: 'AAA', x: 'Prepara los datos del caso, ejecuta una operación y verifica sus efectos. Varias aserciones pueden cubrir un mismo comportamiento.',
          c: 'preparar → actuar\n→ comprobar' },
        { t: 'Independencia', x: 'Cada experimento controla su estado inicial: prepara una cuenta nueva por caso. Compartir una lista mutable entre pruebas crea dependencias de orden.',
          c: 'new Cuenta()\n// por cada caso' }
    ];
    const verExp = grupoTocable('exp', EXPERIMENTO, 'experimento');

    const FRONTERAS = [
        { t: 'Valores límite', x: 'Prueba -1, 0, 1, 9, 10 y 11; agrega 3 como caso ordinario. Cambiar > 10 por >= 10 lo detecta el caso cantidad 10.',
          c: '-1 0 1 3 9 10 11' },
        { t: '@Test y aserciones', x: '@Test identifica el experimento; assertEquals compara enteros y assertThrows comprueba un rechazo compatible. Las aserciones JUnit no dependen de -ea.',
          c: '@Test\nassertEquals(25000, t)\nassertThrows(IAE.class,\n  () -> calcular(11))' },
        { t: 'Estado tras el fallo', x: 'Comprueba también el estado si hubo una operación fallida: un retiro inválido debe conservar el saldo.',
          c: 'assertThrows(…)\nassertEquals(saldo, s0)' },
        { t: 'Alcance y cobertura', x: 'Un fake en memoria aísla reglas pero no demuestra la integración real. Cobertura indica recorrido, no calidad del esperado; la suite escrita debe descubrirse y ejecutarse.',
          c: 'tests escritos: 5\ndescubiertos: 0 ⚠' }
    ];
    const verFro = grupoTocable('fro', FRONTERAS, 'fronteras');

    /* ---------- Simulador de la suite ---------- */
    const consola = () => $('[data-suite-consola]');
    let simCorrio = false;
    function lineaSim(html) {
        const d = document.createElement('div');
        d.innerHTML = html;
        consola().appendChild(d);
        consola().scrollTop = consola().scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }
    const CASOS = [
        ['-1', 'rechazo'], ['0', '0'], ['1', '2500'], ['3', '7500'],
        ['9', '22500'], ['10', '25000'], ['11', 'rechazo']
    ];
    function varianteCalc(v, c) {
        const cant = parseInt(c, 10);
        if (v === 'boundary' && cant >= 10) return null;
        if (cant < 0 || cant > 10) return null;
        return cant * (v === 'price' ? 2400 : 2500);
    }
    function suiteRun(boton) {
        const v = $('[data-suite-opcion]').value;
        const nombre = { ok: 'correcta', boundary: 'rechaza cantidad 10', price: 'cobra 2400 por unidad' }[v];
        consola().innerHTML = '';
        lineaSim(`&gt; suite con variante <b>${nombre}</b>`);
        let fallas = 0;
        CASOS.forEach(([entrada, esperado], k) => {
            setTimeout(() => {
                const obtenido = varianteCalc(v, entrada);
                const obs = obtenido === null ? 'rechazo' : String(obtenido);
                const ok = obs === esperado;
                if (!ok) fallas++;
                lineaSim(`&nbsp;&nbsp;cantidad ${entrada}: esperado ${esperado} · observado ${obs} → ${ok ? '<b>OK</b>' : '<b>FALLA</b>'}`);
                if (k === CASOS.length - 1) {
                    lineaSim(`&gt; resumen: ${7 - fallas} aprobadas · <b>${fallas} falla(s)</b>${fallas ? ' · mutante detectado' : ''}`);
                }
            }, MOVIMIENTO ? k * 120 : 0);
        });
        if (!simCorrio) { simCorrio = true; descubrir('simulador', boton); }
        descubrir('suite', boton);
    }

    /* ---------- Traza paso a paso ---------- */
    const TRAZAS = [
        { nombre: 'Caso normal', pasos: [
            { t: 'Preparar', x: 'cantidad = 3; esperado = 7500. El esperado procede del requisito, no del método.', c: 'esperado = 7500' },
            { t: 'Actuar', x: 'calcular(3) → 7500. Se invoca una sola operación principal.', c: 'calcular(3) = 7500' },
            { t: 'Comprobar', x: 'assertEquals(7500, 7500). La igualdad exacta aplica a centavos enteros.', c: '7500 == 7500 ✓' },
            { t: 'Evidencia', x: 'Caso aprobado. Este caso no prueba por sí solo los límites.', c: 'caso: OK' }
        ]},
        { nombre: 'Detectar el mutante', pasos: [
            { t: 'Preparar', x: 'cantidad = 10; esperado = 25000. Diez es un límite válido.', c: 'esperado = 25000' },
            { t: 'Mutación', x: 'Condición defectuosa: cantidad >= 10. Se cambia un operador, manteniendo el requisito.', c: '> 10 → >= 10' },
            { t: 'Actuar', x: 'calcular(10) lanza IllegalArgumentException. El resultado esperado no llega a producirse.', c: 'calcular(10) → ¡excepción!' },
            { t: 'Diagnóstico', x: 'Caso falla; mutante detectado. Se corrige el código y se repite la suite relacionada.', c: 'mutante detectado ✓' }
        ]}
    ];
    let esc = 0, paso = 0, vistosTraza = new Set();
    function pintarTraza() {
        const escActual = TRAZAS[esc], p = escActual.pasos[paso];
        $('[data-traza-nodos]').innerHTML = escActual.pasos.map((s, k) =>
            `<span class="paso-nodo${k === paso ? ' activo' : ''}${k < paso ? ' hecho' : ''}">${k + 1} · ${s.t}</span>`).join('');
        $('[data-traza-pos]').textContent = `Paso ${paso + 1} de ${escActual.pasos.length} · ${escActual.nombre}`;
        $('[data-traza-titulo]').textContent = p.t;
        $('[data-traza-texto]').textContent = p.x;
        $('[data-traza-codigo]').textContent = p.c;
        vistosTraza.add(esc + ':' + paso);
        if (vistosTraza.size === 8) descubrir('traza', $('[data-accion="traza-next"]'));
    }
    function trazaNext() { if (paso < TRAZAS[esc].pasos.length - 1) { paso++; pintarTraza(); } }
    function trazaPrev() { if (paso > 0) { paso--; pintarTraza(); } }
    document.addEventListener('change', e => {
        if (e.target.hasAttribute('data-traza-esc')) { esc = +e.target.value; paso = 0; pintarTraza(); }
        if (e.target.hasAttribute('data-reto')) pintarReto();
    });

    /* ---------- Tarjetas de recuperación activa ---------- */
    const vistosCards = new Set();
    function verCard(b) {
        b.classList.toggle('abierta');
        vistosCards.add(b.dataset.card);
        if (vistosCards.size === 6) descubrir('tarjetas', b);
    }

    /* ---------- Misión 2: rompecabezas ---------- */
    const ORDEN = [
        '@Test',
        'void aceptaLimiteSuperior() {',
        '    int cantidad = 10;',
        '    int total = PruebasTarifa.calcular(cantidad);',
        '    assertEquals(25000, total);',
        '}'
    ];
    let puzzle = [2, 0, 4, 1, 5, 3];
    function pintarPuzzle() {
        $('[data-puzzle]').innerHTML = puzzle.map((idx, k) =>
            `<li class="${puzzle[k] === k ? 'bien' : ''}"><code>${ORDEN[idx].replace(/</g, '&lt;')}</code><span class="pz-ops"><button type="button" data-pz-subir="${k}" ${k === 0 ? 'disabled' : ''} aria-label="Subir línea">↑</button><button type="button" data-pz-bajar="${k}" ${k === puzzle.length - 1 ? 'disabled' : ''} aria-label="Bajar línea">↓</button></span></li>`).join('');
    }
    function moverPuzzle(k, dir) {
        const j = k + dir;
        [puzzle[k], puzzle[j]] = [puzzle[j], puzzle[k]];
        pintarPuzzle();
    }
    function puzzleCheck(boton) {
        const mal = puzzle.filter((v, k) => v !== k).length;
        if (!mal) {
            const nueva = completarMision('m2', 'ensamblador', 30, boton);
            retro('m2', true, nueva ? '¡Misión completada! La preparación precede a la acción y la aserción comprueba el resultado.' : '¡Orden perfecto! Ya habías completado esta misión.');
        } else {
            retro('m2', false, `${mal} línea(s) fuera de lugar. Orden AAA: preparar → actuar → comprobar.`);
        }
    }
    function puzzleReset() {
        for (let i = puzzle.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [puzzle[i], puzzle[j]] = [puzzle[j], puzzle[i]];
        }
        pintarPuzzle();
    }

    /* ---------- Misión 3: reto de cuenta (autorreporte) ---------- */
    function pintarReto() {
        const n = $$('[data-reto]').filter(c => c.checked).length;
        $('[data-reto-cuenta]').textContent = `${n}/6 verificado`;
    }
    function retoFin(boton) {
        const n = $$('[data-reto]').filter(c => c.checked).length;
        if (n === 6) {
            const nueva = completarMision('m3', 'cazadora', 20, boton);
            retro('m3', true, nueva ? '¡Misión completada! El rechazo debe preservar el estado acordado.' : '¡Reto declarado! Ya habías completado esta misión.');
        } else {
            retro('m3', false, `Llevas ${n}/6 criterios verificados. Incluye retirada exacta y fondos insuficientes.`);
        }
    }
    document.addEventListener('click', e => {
        const sub = e.target.closest('[data-pz-subir]');
        if (sub) return moverPuzzle(+sub.dataset.pzSubir, -1);
        const baj = e.target.closest('[data-pz-bajar]');
        if (baj) return moverPuzzle(+baj.dataset.pzBajar, 1);
    });

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del original
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál prueba corresponde al cálculo unitario?',
          opciones: ['Tarifa en memoria con cantidad conocida', 'Pago real en Internet', 'Compra completa desde la interfaz'],
          correcta: 0, bien: 'Correcto. La frontera es una regla pequeña con dependencias controladas.', mal: 'La frontera es una regla pequeña con dependencias controladas.', objetivo: 'o2' },
        { pregunta: '¿Cuánto corresponde a 10 unidades?',
          opciones: ['22500 centavos', '2500 centavos', '25000 centavos'],
          correcta: 2, bien: 'Correcto. El contrato establece 2500 centavos por unidad, sin promociones.', mal: 'El contrato establece 2500 centavos por unidad, sin promociones.', objetivo: 'o1' },
        { pregunta: '¿Qué nombre comunica mejor una regla?',
          opciones: ['funciona', 'rechazaCantidadNegativa', 'test1'],
          correcta: 1, bien: 'Correcto. Un nombre orientado al comportamiento ayuda a interpretar fallos.', mal: 'Un nombre orientado al comportamiento ayuda a interpretar fallos.', objetivo: 'o1' },
        { pregunta: '¿Por qué imprimir un resultado no basta?',
          opciones: ['No compara automáticamente con un esperado', 'Java no puede imprimir enteros', 'Imprimir impide ejecutar pruebas'],
          correcta: 0, bien: 'Correcto. Una aserción debe detectar una discrepancia.', mal: 'Una aserción debe detectar una discrepancia.', objetivo: 'o1' },
        { pregunta: '¿Qué valor debe rechazarse?',
          opciones: ['10', '0', '11'],
          correcta: 2, bien: 'Correcto. El máximo admitido es diez inclusive.', mal: 'El máximo admitido es diez inclusive.', objetivo: 'o4' },
        { pregunta: '¿Qué depende de -ea?',
          opciones: ['Toda excepción', 'La sentencia assert del lenguaje Java', 'assertEquals de JUnit'],
          correcta: 1, bien: 'Correcto. Las aserciones de la biblioteca JUnit no necesitan esa opción.', mal: 'Las aserciones de la biblioteca JUnit no necesitan esa opción.', objetivo: 'o3' },
        { pregunta: 'Una retirada inválida lanza excepción pero reduce saldo. ¿La prueba está completa?',
          opciones: ['No, debe comprobar conservación del saldo', 'Sí, si usó assertThrows', 'Sí, si no hay mensajes'],
          correcta: 0, bien: 'Correcto. El rechazo debe preservar el estado acordado.', mal: 'El rechazo debe preservar el estado acordado.', objetivo: 'o4' },
        { pregunta: 'Cinco tests escritos y cero descubiertos significan…',
          opciones: ['Cinco tests aprobados', 'Cobertura completa', 'La suite todavía no se ha ejecutado correctamente'],
          correcta: 2, bien: 'Correcto. Revisa compilación, class-path y descubrimiento antes de afirmar éxito.', mal: 'Revisa compilación, class-path y descubrimiento antes de afirmar éxito.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.exp !== undefined) return verExp(b);
        if (b.dataset.fro !== undefined) return verFro(b);
        if (b.dataset.card !== undefined) return verCard(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alIniciar: () => { pintarPuzzle(); pintarTraza(); },
        acciones: {
            'suite-run': suiteRun,
            'traza-next': trazaNext,
            'traza-prev': trazaPrev,
            'puzzle-check': puzzleCheck,
            'puzzle-reset': puzzleReset,
            'reto-fin': retoFin
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Pruebas unitarias dominadas.' }
        }
    });
})();
