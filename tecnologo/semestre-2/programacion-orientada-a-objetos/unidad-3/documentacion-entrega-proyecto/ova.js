/* =========================================================
   OVA Documentación y entrega del proyecto
   Familia Laboratorio de código (POO, unidad 3). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (1 y 3) y la evaluación. Aquí va solo lo propio:
   simulador de cupos, traza paso a paso, rompecabezas y reto.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-documentacion-entrega-v2',
        xpMax: 140,                                  // misiones 30+30+20 y 6 descubrimientos de 10
        descubrimientos: ['documentos', 'contrato', 'entrega', 'simulador', 'traza', 'tarjetas'],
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
        documentos: { p: 'Alguien quiere usar tu clase y necesita saber qué excepción lanza <code>reservar()</code>. ¿Dónde lo busca?',
          ops: ['En las evidencias', 'En el Javadoc', 'En un comentario dentro del método'], ok: 1,
          bien: 'El Javadoc describe el contrato para quien usa la API, sin leer el código por dentro.',
          mal: 'Busca el documento que explica qué garantiza la API a quien la usa.' },
        contrato: { p: '<code>cupos</code> vale 0 y se llama <code>reservar()</code>. ¿Qué promete el contrato?',
          ops: ['Lanza IllegalStateException y cupos sigue en 0', 'Devuelve -1', 'Devuelve 0 sin avisar'], ok: 0,
          bien: 'El rechazo es visible y el estado no cambia.',
          mal: 'Revisa la precondición: ¿qué pasa cuando no hay disponibilidad?' },
        entrega: { p: '¿Qué instrucción sirve en el equipo de otra persona?',
          ops: ['<code>javac C:\\Users\\Luis\\CuposProyecto.java</code>', 'Abrir el proyecto en mi IDE', 'Dentro de <code>java/</code>: <code>javac CuposProyecto.java</code>'], ok: 2,
          bien: 'Parte de la carpeta entregada y no depende de tu equipo.',
          mal: 'Descarta lo que solo existe en el equipo de quien escribió el proyecto.' },
        traza: { p: '¿Cuántos cupos quedan al final de cada escenario?',
          ops: ['0 en los dos', '0 en el primero y -1 en el segundo', '1 en el primero y 0 en el segundo'], ok: 0,
          bien: 'En el primero se consumió el único cupo; en el segundo el rechazo conservó el 0.',
          mal: 'Vuelve al último paso de cada escenario y mira cuánto vale disponibles.' },
        tarjetas: { p: 'Una tabla une el requisito «sin sobreventa», el método <code>reservar()</code>, el caso D4 y la salida observada. ¿Qué concepto aplica?',
          ops: ['Precondición', 'Trazabilidad', 'Poscondición'], ok: 1,
          bien: 'Cada requisito se puede seguir hasta su evidencia.',
          mal: 'Piensa en la palabra que habla de seguir el rastro entre las piezas.' }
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
    const DOCS = [
        { t: 'README · ¿cómo empiezo?', x: 'Responde cómo empezar: propósito, requisitos, comandos y resultados esperados.',
          c: '# CuposProyecto\njava 17\njavac CuposProyecto.java\njava CuposProyecto' },
        { t: 'Javadoc · el contrato', x: 'Explica el contrato de la API junto a la declaración; se convierte a documentación HTML.',
          c: '/**\n * @param capacidad …\n * @throws … si es negativa\n */' },
        { t: 'Comentarios de implementación', x: 'Explican decisiones locales: por qué se valida antes de descontar, no qué hace cada línea.',
          c: '// validar ANTES de\n// descontar evita\n// cupos negativos' },
        { t: 'Evidencias', x: 'Registran ejecuciones reales: comando, entorno y salida observada. Lo no ejecutado se marca pendiente.',
          c: 'D3 reservar(1)\nesperado: 0\nobservado: 0 ✓' }
    ];
    const verDoc = grupoTocable('doc', DOCS, 'documentos');

    const CONTRATO = [
        { t: 'Precondición', x: 'reservar exige disponibilidad: cupos > 0 antes de descontar.',
          c: 'if (cupos == 0)\n  throw new\n    IllegalStateException(…)' },
        { t: 'Efecto', x: 'Reduce un cupo. Un rechazo no modifica el estado: la invariante impide cupos negativos.',
          c: 'return --cupos;\n// disponibles: 1 → 0' },
        { t: 'Retorno y rechazo', x: 'Devuelve los cupos restantes (no la capacidad inicial). Sin cupos lanza IllegalStateException; el constructor rechaza capacidad negativa con IllegalArgumentException.',
          c: 'reservar() → 0\nreservar() → ¡Sin cupos!' },
        { t: 'Etiquetas Javadoc', x: '@param con el nombre real; @return en métodos que devuelven valor; @throws con la condición de rechazo. Un constructor no lleva @return.',
          c: '@param capacidad …\n@return cupos restantes\n@throws IllegalState…' }
    ];
    const verCon = grupoTocable('con', CONTRATO, 'contrato');

    const ENTREGA = [
        { t: 'Fuentes y versiones', x: 'Conserva fuentes, versiones, recursos y comandos. Declara Java 17 y las dependencias.',
          c: 'Java 17\njavac -encoding UTF-8\n  CuposProyecto.java' },
        { t: 'Comandos relativos', x: 'Las instrucciones parten de la carpeta entregada. Extrae en otra ubicación y compila sin depender del IDE.',
          c: 'cd java/\njavac CuposProyecto.java\njava CuposProyecto' },
        { t: 'Trazabilidad', x: 'Vincula requisito → método → caso → observado. Marca lo no ejecutado como pendiente: la evidencia documenta un experimento real.',
          c: 'requisito → reservar\n→ caso D3 → observado: 0' }
    ];
    const verEnt = grupoTocable('ent', ENTREGA, 'entrega');

    /* ---------- Simulador del control de cupos ---------- */
    let cupos = null, inic = false;
    const consola = () => $('[data-cupos-consola]');
    function lineaSim(html) {
        const d = document.createElement('div');
        d.innerHTML = html;
        consola().appendChild(d);
        consola().scrollTop = consola().scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }
    function cuposInit() {
        const n = parseInt($('[data-cupos-valor]').value, 10);
        if (Number.isNaN(n)) { lineaSim('&gt; capacidad: <b>valor no numérico</b>'); return; }
        if (n < 0) { lineaSim(`&gt; new CuposProyecto(${n}) → <b>IllegalArgumentException: Capacidad negativa</b>`); cupos = null; inic = false; return; }
        cupos = n; inic = true;
        lineaSim(`&gt; new CuposProyecto(${n}) → <b>disponibles = ${cupos}</b>`);
        if (inic) descubrir('simulador', $('[data-accion="cupos-init"]'));
    }
    function cuposRun() {
        if (!inic) { lineaSim('&gt; primero inicializa el control'); return; }
        if (cupos === 0) { lineaSim('&gt; reservar() → <b>IllegalStateException: Sin cupos</b> <span class="cm">(disponibles sigue en 0)</span>'); return; }
        lineaSim(`&gt; reservar() → <b>${--cupos}</b> <span class="cm">(cupos restantes)</span>`);
    }

    /* ---------- Traza paso a paso ---------- */
    const TRAZAS = [
        { nombre: 'Reserva disponible', pasos: [
            { t: 'Contrato', x: 'Capacidad inicial = 1; disponibles = 1. El estado es válido.', c: 'disponibles = 1' },
            { t: 'Precondición', x: 'disponibles > 0. La reserva puede continuar.', c: '1 > 0 ✓' },
            { t: 'Efecto', x: 'disponibles pasa de 1 a 0. Se consume exactamente un cupo.', c: 'return --cupos' },
            { t: 'Retorno', x: '0. El resultado expresa cupos restantes, no capacidad inicial.', c: '→ 0' }
        ]},
        { nombre: 'Agotamiento', pasos: [
            { t: 'Contrato', x: 'disponibles = 0. El control ya está agotado.', c: 'disponibles = 0' },
            { t: 'Precondición', x: 'No hay cupos. Se detecta antes de decrementar.', c: '0 > 0 ✗' },
            { t: 'Excepción', x: 'IllegalStateException: Sin cupos. El contrato explica la condición de rechazo.', c: 'throw new\n  IllegalStateException(…)' },
            { t: 'Evidencia', x: 'disponibles continúa en 0. Una prueba posterior verifica conservación del estado.', c: 'disponibles = 0' }
        ]}
    ];
    let esc = 0, paso = 0, vistosTraza = new Set();
    function pintarTraza() {
        const escActual = TRAZAS[esc], p = escActual.pasos[paso];
        const nodos = $('[data-traza-nodos]');
        nodos.innerHTML = escActual.pasos.map((s, k) =>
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
    function trazaEsc(e) { esc = +e.target.value; paso = 0; pintarTraza(); }
    document.addEventListener('change', e => { if (e.target.hasAttribute('data-traza-esc')) trazaEsc(e); });

    /* ---------- Tarjetas de recuperación activa ---------- */
    const vistosCards = new Set();
    function verCard(b) {
        b.classList.toggle('abierta');
        vistosCards.add(b.dataset.card);
        if (vistosCards.size === 6) abrirPregunta('tarjetas');
    }

    /* ---------- Misión 2: rompecabezas ---------- */
    const ORDEN = [
        'public int reservar() {',
        '    if (cupos == 0) {',
        '        throw new IllegalStateException("Sin cupos");',
        '    }',
        '    return --cupos;',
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
            retro('m2', true, nueva ? '¡Misión completada! La validación antecede al decremento, evitando negativos después del rechazo.' : '¡Orden perfecto! Ya habías completado esta misión.');
        } else {
            retro('m2', false, `${mal} línea(s) fuera de lugar. La validación debe preceder al retorno.`);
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
    document.addEventListener('change', e => { if (e.target.hasAttribute('data-reto')) pintarReto(); });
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
        { pregunta: '¿Qué comentario aporta más?',
          opciones: ['Explica por qué se valida antes de descontar', 'Dice que contador++ incrementa', 'Repite el nombre de la clase'],
          correcta: 0, bien: 'Correcto. Los motivos de decisión ayudan a mantener la regla.', mal: 'Los motivos de decisión ayudan a mantener la regla.', objetivo: 'o2' },
        { pregunta: '¿Qué entrada admite el constructor?',
          opciones: ['Capacidad negativa', 'Solo números mayores de diez', 'Capacidad cero'],
          correcta: 2, bien: 'Correcto. El ejemplo permite cero y rechaza valores negativos.', mal: 'El ejemplo permite cero y rechaza valores negativos.', objetivo: 'o1' },
        { pregunta: 'Reservar sin cupos debe…',
          opciones: ['Crear cupos nuevos', 'Lanzar IllegalStateException y conservar cero', 'Dejar -1'],
          correcta: 1, bien: 'Correcto. La invariante impide cupos negativos.', mal: 'La invariante impide cupos negativos.', objetivo: 'o1' },
        { pregunta: '¿Qué se actualiza primero si cambia el contrato?',
          opciones: ['La documentación fuente junto al código', 'Solo el HTML generado', 'Solo una captura'],
          correcta: 0, bien: 'Correcto. El HTML es derivado y se regenera desde el origen.', mal: 'El HTML es derivado y se regenera desde el origen.', objetivo: 'o3' },
        { pregunta: '¿Qué debe incluir un README reproducible?',
          opciones: ['Solo el nombre del autor', 'Solo abrir en mi IDE', 'Requisitos, comandos, resultados esperados y limitaciones'],
          correcta: 2, bien: 'Correcto. La entrega debe poder usarse sin instrucciones orales.', mal: 'La entrega debe poder usarse sin instrucciones orales.', objetivo: 'o4' },
        { pregunta: '¿Una API generada sin advertencias prueba el comportamiento?',
          opciones: ['Solo si el HTML tiene colores', 'No; el contrato requiere pruebas de significado', 'Sí, certifica todas las invariantes'],
          correcta: 1, bien: 'Correcto. La generación comprueba aspectos estructurales, no todas las promesas.', mal: 'La generación comprueba aspectos estructurales, no todas las promesas.', objetivo: 'o3' },
        { pregunta: '¿Qué límite debe respetar cancelarReserva?',
          opciones: ['No superar la capacidad inicial', 'Aumentar siempre sin límite', 'Permitir números negativos'],
          correcta: 0, bien: 'Correcto. La nueva operación mantiene la invariante de capacidad.', mal: 'La nueva operación mantiene la invariante de capacidad.', objetivo: 'o1' },
        { pregunta: 'Si tú pruebas en otra carpeta, ¿cómo lo reportas?',
          opciones: ['Revisión por otra persona', 'Validación de concurrencia', 'Autorrevisión en ubicación independiente'],
          correcta: 2, bien: 'Correcto. Describe el alcance real de la comprobación.', mal: 'Describe el alcance real de la comprobación.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.doc !== undefined) return verDoc(b);
        if (b.dataset.con !== undefined) return verCon(b);
        if (b.dataset.ent !== undefined) return verEnt(b);
        if (b.dataset.card !== undefined) return verCard(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alIniciar: () => { pintarPreguntas(); pintarPuzzle(); pintarTraza(); },
        acciones: {
            'cupos-init': cuposInit,
            'cupos-run': cuposRun,
            'traza-next': trazaNext,
            'traza-prev': trazaPrev,
            'puzzle-check': puzzleCheck,
            'puzzle-reset': puzzleReset
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Documentación y entrega dominadas.' }
        }
    });
})();
