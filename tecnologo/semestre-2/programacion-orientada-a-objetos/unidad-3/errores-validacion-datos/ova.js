/* =========================================================
   OVA Manejo de errores y validación de datos
   Familia Laboratorio de código (POO, unidad 3). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (1 y 3) y la evaluación. Aquí va solo lo propio:
   simulador de validación, traza paso a paso, rompecabezas y reto.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-errores-validacion-v2',
        xpMax: 140,                                  // misiones 30+30+20 y 6 descubrimientos de 10
        descubrimientos: ['etapas', 'excepciones', 'estado', 'simulador', 'traza', 'tarjetas'],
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
            if (vistos.size === datos.length) abrirPregunta(descId);
        };
    }

    /* ---------- Preguntas de comprobación ----------
       Al terminar de explorar una lámina aparece su pregunta; el
       descubrimiento se gana al acertar. Las que traen «practica» no dan XP. */
    const PREGUNTAS = {
        etapas: { p: 'Llega el texto <code>"150"</code>. ¿Qué puerta lo rechaza?',
          ops: ['Presencia', 'Conversión', 'Rango del dominio'], ok: 2,
          bien: 'Hay dato y se convierte en el entero 150, pero supera 120.',
          mal: 'Pasa el dato por cada puerta: ¿existe?, ¿se convierte en int?, ¿está entre 0 y 120?' },
        excepciones: { p: 'Un método puede fallar con <code>IOException</code> y deja que lo resuelva quien lo llama. ¿Qué escribe en su firma?',
          ops: ['<code>throws IOException</code>', '<code>throw IOException</code>', '<code>catch (IOException e)</code>'], ok: 0,
          bien: 'throws declara en la firma que el fallo puede propagarse.',
          mal: 'Una palabra lanza y otra declara. ¿Cuál va en la firma del método?' },
        estado: { p: 'Hay 2 registros. El código inserta a Luis, luego falla su edad y un <code>catch</code> atrapa el fallo. ¿Cuántos registros quedan?',
          ops: ['2: el catch deshace la inserción', '3: el catch no deshace la inserción', '0: la lista se vacía'], ok: 1,
          bien: 'Por eso se valida todo antes de insertar.',
          mal: 'Recuerda qué hace catch con lo que ya se cambió antes del fallo.' },
        traza: { p: '¿En qué paso se separan <code>" 18 "</code> y <code>"2147483648"</code>?',
          ops: ['En la presencia', 'En el dominio', 'En la conversión'], ok: 2,
          bien: 'Los dos textos existen, pero solo 18 cabe en int.',
          mal: 'Compara los dos escenarios paso a paso: ¿cuál es el primero con resultado distinto?' },
        tarjetas: { p: 'Traduces <code>NumberFormatException</code> a <code>IllegalArgumentException</code>. ¿Qué pasas junto al mensaje?',
          ops: ['La excepción original', 'El valor 0', 'Nada: el mensaje basta'], ok: 0,
          bien: 'Así el equipo técnico puede ver el origen del rechazo.',
          mal: 'Piensa en la tarjeta «Causa».' }
    };
    function pintarPreguntas() {
        $$('[data-comprueba]').forEach(c => {
            const q = PREGUNTAS[c.dataset.comprueba];
            c.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div>${q.ops.map((o, k) =>
                `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div><p class="retro" aria-live="polite"></p>`;
        });
    }
    function abrirPregunta(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c.hidden) return;
        c.hidden = false;
        if (MOVIMIENTO) gsap.from(c, { y: 12, opacity: 0, duration: .4 });
    }
    function responderPregunta(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba, q = PREGUNTAS[id];
        if (c.classList.contains('resuelto')) return;
        const ok = +b.dataset.comp === q.ok, r = $('.retro', c);
        $$('button', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = ok ? 'Correcto. ' + q.bien : 'Todavía no. ' + q.mal + ' Inténtalo otra vez.';
        if (!ok) return;
        c.classList.add('resuelto');
        if (!q.practica) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const ETAPAS = [
        { t: 'Presencia', x: '¿Hay dato? Comprueba null y vacío antes de llamar cualquier método de la cadena. La edad 0 es válida en el intervalo didáctico.',
          c: 'if (texto == null ||\n    texto.trim().isEmpty())\n  throw new\n    IllegalArgumentException(\n      "Edad requerida");' },
        { t: 'Conversión', x: '«abc» no es número y «2147483648» desborda int (máximo 2147483647): ambos fallan en Integer.parseInt con NumberFormatException. Normalizar espacios extremos no borra espacios internos.',
          c: 'Integer.parseInt("2147483648")\n→ NumberFormatException' },
        { t: 'Rango del dominio', x: '«-1» es un int representable pero incumple el intervalo de edad 0..120: el rechazo ocurre en el dominio, después de convertir.',
          c: 'if (edad < 0 || edad > 120)\n  throw new\n    IllegalArgumentException(\n      "Edad fuera de 0..120");' }
    ];
    const verEta = grupoTocable('eta', ETAPAS, 'etapas');

    const EXC = [
        { t: 'throw lanza', x: 'Interrumpe la operación con una excepción concreta.',
          c: 'throw new\n  IllegalArgumentException(…)' },
        { t: 'throws declara', x: 'Declara tipos que pueden propagarse; la declaración no ejecuta ni resuelve el fallo.',
          c: 'int leer() throws\n      IOException {…}' },
        { t: 'catch ordenado', x: 'NumberFormatException hereda de IllegalArgumentException: el subtipo específico debe anteceder al general.',
          c: 'catch (NumberFormatEx…)\ncatch (IllegalArgumentEx…)' },
        { t: 'Conservar la causa', x: 'Al traducir el fallo, la excepción con causa mantiene el origen técnico del rechazo. Un catch vacío lo borra todo.',
          c: 'throw new\n  IllegalArgumentException(\n    "Edad: entero representable"\n    + " requerido", causa);' }
    ];
    const verExc = grupoTocable('exc', EXC, 'excepciones');

    const ESTADO = [
        { t: 'Validar antes de insertar', x: 'Valida nombre y edad en variables locales; construye e inserta solo al terminar.',
          c: 'validar → construir\n→ insertar' },
        { t: 'catch no deshace', x: 'Si antes había dos registros y la entrada falla, después deben seguir existiendo dos. Un catch no revierte una inserción previa.',
          c: 'registros antes = 2\nregistros después = 2' },
        { t: 'try-with-resources', x: 'Para AutoCloseable cierra el recurso al salir del bloque; la consistencia del negocio se resuelve aparte. finally tampoco revierte negocios.',
          c: 'try (Lector l = …) {\n  leer(l);\n}' },
        { t: 'Error ≠ dato equivocado', x: 'No captures Error como si fuera un dato equivocado: indica un problema grave del entorno, no una entrada inválida.',
          c: 'catch (IllegalArgument…)\n// no catch (Error)' }
    ];
    const verEst = grupoTocable('est', ESTADO, 'estado');

    /* ---------- Simulador de validación ---------- */
    const consola = () => $('[data-edad-consola]');
    let simCorrio = false;
    function lineaSim(html) {
        const d = document.createElement('div');
        d.innerHTML = html;
        consola().appendChild(d);
        consola().scrollTop = consola().scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }
    function edadRun(boton) {
        const nulo = $('[data-edad-null]').checked;
        const texto = $('[data-edad-valor]').value;
        const visto = texto.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        if (nulo || texto.trim() === '') {
            lineaSim(`&gt; convertirEdad(${nulo ? 'null' : '"' + visto + '"'}) → <b>IllegalArgumentException: Edad requerida</b> <span class="cm">(presencia)</span>`);
        } else if (!/^[+-]?\d+$/.test(texto.trim())) {
            lineaSim(`&gt; convertirEdad("${visto}") → <b>IllegalArgumentException: Edad: entero representable requerido</b> <span class="cm">(conversión, causa: NumberFormatException)</span>`);
        } else {
            const n = BigInt(texto.trim());
            if (n > 2147483647n || n < -2147483648n) {
                lineaSim(`&gt; convertirEdad("${visto}") → <b>IllegalArgumentException: Edad: entero representable requerido</b> <span class="cm">(conversión: desborda int, causa: NumberFormatException)</span>`);
            } else if (n < 0n || n > 120n) {
                lineaSim(`&gt; convertirEdad("${visto}") → <b>IllegalArgumentException: Edad fuera de 0..120</b> <span class="cm">(rango)</span>`);
            } else {
                lineaSim(`&gt; convertirEdad("${visto}") → <b>OK ${n}</b> <span class="cm">(las tres puertas abiertas)</span>`);
            }
        }
        if (!simCorrio) { simCorrio = true; descubrir('simulador', boton); }
    }

    /* ---------- Traza paso a paso ---------- */
    const TRAZAS = [
        { nombre: 'Entrada corregida', pasos: [
            { t: 'Presencia', x: 'texto = " 18 ". La referencia existe y trim no queda vacío.', c: '" 18 " → "18"' },
            { t: 'Conversión', x: 'Integer.parseInt("18") → 18. El valor cabe en int.', c: 'parseInt("18") = 18' },
            { t: 'Dominio', x: '0 <= 18 <= 120. La regla de edad se cumple.', c: '0 ≤ 18 ≤ 120 ✓' },
            { t: 'Resultado', x: 'OK 18. Solo ahora puede incorporarse a un registro validado.', c: '→ OK 18' }
        ]},
        { nombre: 'Rechazo por desbordamiento', pasos: [
            { t: 'Presencia', x: 'texto = "2147483648". El dato existe y no está vacío.', c: '"2147483648"' },
            { t: 'Conversión', x: 'NumberFormatException: el número supera Integer.MAX_VALUE.', c: 'parseInt → ¡boom!' },
            { t: 'Propagación', x: 'IllegalArgumentException con causa. Se conserva el origen y se comunica el problema de conversión.', c: 'throw …(mensaje,\n        causa)' },
            { t: 'Estado', x: 'Registros antes = 2; después = 2. En validar-antes-de-insertar no hay inserción parcial.', c: 'registros: 2 → 2' }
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
        if (vistosTraza.size === 8) abrirPregunta('traza');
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
        if (vistosCards.size === 6) abrirPregunta('tarjetas');
    }

    /* ---------- Misión 2: rompecabezas ---------- */
    const ORDEN = [
        'static int validarEdad(int edad) {',
        '    if (edad < 0 || edad > 120) {',
        '        throw new IllegalArgumentException("Edad fuera de rango");',
        '    }',
        '    return edad;',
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
            retro('m2', true, nueva ? '¡Misión completada! El retorno sucede después de comprobar ambos extremos.' : '¡Orden perfecto! Ya habías completado esta misión.');
        } else {
            retro('m2', false, `${mal} línea(s) fuera de lugar. La comprobación de rango precede al retorno.`);
        }
    }
    function puzzleReset() {
        for (let i = puzzle.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [puzzle[i], puzzle[j]] = [puzzle[j], puzzle[i]];
        }
        pintarPuzzle();
    }

    /* ---------- Reto para entregar: autorrevisión, sin XP ---------- */
    function pintarReto() {
        const n = $$('[data-reto]').filter(c => c.checked).length;
        $('[data-reto-cuenta]').textContent = `${n} de 6 criterios revisados. Esta lista es para tu autorrevisión: no suma XP.`;
    }
    document.addEventListener('click', e => {
        const sub = e.target.closest('[data-pz-subir]');
        if (sub) return moverPuzzle(+sub.dataset.pzSubir, -1);
        const baj = e.target.closest('[data-pz-bajar]');
        if (baj) return moverPuzzle(+baj.dataset.pzBajar, 1);
    });

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del original y una de casos límite (o4)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué debes comprobar antes de llamar trim?',
          opciones: ['Que la referencia no sea null', 'Que la edad sea mayor de cero', 'Que haya un registro insertado'],
          correcta: 0, bien: 'Correcto. La presencia precede a las operaciones sobre la cadena.', mal: 'La presencia precede a las operaciones sobre la cadena.', objetivo: 'o2' },
        { pregunta: '¿Qué sucede con el texto 3.5?',
          opciones: ['Se redondea a 4', 'Se acepta como edad entera', 'No se convierte con Integer.parseInt'],
          correcta: 2, bien: 'Correcto. parseInt no acepta representación decimal fraccionaria.', mal: 'parseInt no acepta representación decimal fraccionaria.', objetivo: 'o2' },
        { pregunta: '¿Cuál es válida según el contrato de edad?',
          opciones: ['-1', '0', '121'],
          correcta: 1, bien: 'Correcto. El intervalo incluye ambos extremos: 0 y 120.', mal: 'El intervalo incluye ambos extremos: 0 y 120.', objetivo: 'o2' },
        { pregunta: '¿Qué hace throws?',
          opciones: ['Declara tipos que pueden propagarse', 'Captura automáticamente', 'Lanza una excepción en cada llamada'],
          correcta: 0, bien: 'Correcto. La declaración no ejecuta ni resuelve el fallo.', mal: 'La declaración no ejecuta ni resuelve el fallo.', objetivo: 'o3' },
        { pregunta: '¿Qué catch debe aparecer primero?',
          opciones: ['IllegalArgumentException antes de NumberFormatException', 'El orden siempre es irrelevante', 'NumberFormatException antes de IllegalArgumentException'],
          correcta: 2, bien: 'Correcto. El subtipo específico debe anteceder al general.', mal: 'El subtipo específico debe anteceder al general.', objetivo: 'o3' },
        { pregunta: '¿Por qué devolver cero tras un fallo de conversión es incorrecto aquí?',
          opciones: ['Siempre lanza Error', 'Confunde un fallo con una edad válida', 'Cero no cabe en int'],
          correcta: 1, bien: 'Correcto. Cero pertenece al dominio y no debe inventarse para ocultar errores.', mal: 'Cero pertenece al dominio y no debe inventarse para ocultar errores.', objetivo: 'o1' },
        { pregunta: '¿Qué significa que una excepción sea comprobada?',
          opciones: ['Debe capturarse o declararse cuando Java lo exige', 'Es más grave que toda RuntimeException', 'Nunca puede propagarse'],
          correcta: 0, bien: 'Correcto. La clasificación es una obligación del lenguaje, no una escala de gravedad.', mal: 'La clasificación es una obligación del lenguaje, no una escala de gravedad.', objetivo: 'o3' },
        { pregunta: 'Un registro se inserta y luego falla la validación. ¿Qué garantiza catch?',
          opciones: ['Revierte todos los cambios', 'Elimina el último registro', 'No garantiza revertir la inserción'],
          correcta: 2, bien: 'Correcto. Hay que diseñar el orden de cambios o una transacción explícita.', mal: 'Hay que diseñar el orden de cambios o una transacción explícita.', objetivo: 'o1' },
        { pregunta: '¿Qué conjunto de edades prueba mejor los límites de 0..120?',
          opciones: ['18, 35 y 60', '-1, 0, 120 y 121', '0, 1, 2 y 3'],
          correcta: 1, bien: 'Correcto. Incluye cada extremo válido y su vecino inválido: dos aceptaciones y dos rechazos.', mal: 'Busca cada extremo del intervalo y el valor que está justo afuera.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.eta !== undefined) return verEta(b);
        if (b.dataset.exc !== undefined) return verExc(b);
        if (b.dataset.est !== undefined) return verEst(b);
        if (b.dataset.card !== undefined) return verCard(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alIniciar: () => { pintarPreguntas(); pintarPuzzle(); pintarTraza(); },
        acciones: {
            'edad-run': edadRun,
            'traza-next': trazaNext,
            'traza-prev': trazaPrev,
            'puzzle-check': puzzleCheck,
            'puzzle-reset': puzzleReset
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Validación y manejo de errores dominados.' }
        }
    });
})();
