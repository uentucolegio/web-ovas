/* =========================================================
   OVA Principios SOLID introductorios
   Familia Laboratorio de código (POO, unidad 3). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (1 y 3) y la evaluación. Aquí va solo lo propio:
   simulador de políticas, traza paso a paso, rompecabezas y reto.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-principios-solid-v2',
        xpMax: 140,                                  // misiones 30+30+20 y 6 descubrimientos de 10
        descubrimientos: ['principios', 'contrato', 'refactor', 'simulador', 'traza', 'tarjetas'],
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
        principios: { p: 'El módulo de ventas solo envía avisos, pero su interfaz lo obliga a implementar también <code>imprimir()</code> y <code>guardarEnNube()</code>. ¿Qué principio se rompe?',
          ops: ['OCP', 'ISP', 'LSP'], ok: 1,
          bien: 'La interfaz debe pedir solo la capacidad que ese cliente usa.',
          mal: '¿Qué principio habla del tamaño de las interfaces?' },
        contrato: { p: '¿Cuánto da <code>DiezPorCiento</code> para un subtotal de 1005?',
          ops: ['904', '904,5', '905'], ok: 2,
          bien: '1005 / 10 trunca a 100, y 1005 - 100 = 905.',
          mal: 'Haz primero la división entera 1005 / 10 y después la resta.' },
        refactor: { p: '¿Qué orden conserva el comportamiento al refactorizar?',
          ops: ['Registrar lo esperado, cambiar y repetir la comprobación', 'Cambiar y registrar como esperado lo que salga', 'Cambiar a la vez el código y el resultado esperado'], ok: 0,
          bien: 'El esperado queda fijo antes del cambio y sirve para comparar.',
          mal: 'Si el esperado se escribe o se cambia después, ¿con qué comparas?' },
        traza: { p: 'En el escenario defectuoso, ¿quién detecta el total inválido?',
          ops: ['El compilador, por la firma', '<code>total()</code>, al comprobar el intervalo', 'La propia política'], ok: 1,
          bien: 'La firma era correcta; falló la promesa, y el consumidor la comprobó.',
          mal: 'Mira el último paso: ¿qué parte lanza IllegalStateException?' },
        tarjetas: { p: 'Agregas una política de descuento nueva sin editar <code>total()</code>. ¿Qué principio se nota más?',
          ops: ['OCP', 'ISP', 'SRP'], ok: 0,
          bien: 'Extendiste el programa sin reescribir al consumidor.',
          mal: 'Busca la tarjeta que habla de extender sin reescribir.' }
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
    const PRINCIPIOS = [
        { t: 'S · Responsabilidad única', x: 'Un pedido no debería cambiar porque se rediseña un correo. Separa cálculo, formato y entrega cuando esas decisiones evolucionan por motivos distintos.',
          c: 'Calculadora\nNotificador\nFormateador' },
        { t: 'O · Abierto/cerrado', x: 'El consumidor trabaja con Politica; una reducción fija se incorpora como implementación nueva. OCP protege una variación identificada, no prohíbe corregir código.',
          c: 'class ReduccionFija\n    implements Politica' },
        { t: 'L · Sustitución de Liskov', x: 'Las implementaciones comparten promesas: un subtotal no negativo produce un total entre cero y el subtotal. Rechazar cero rompe la promesa.',
          c: 'aplicar(0) → 0\n// no: exigir s > 0' },
        { t: 'I · Segregación de interfaces', x: 'Un cliente que imprime no necesita guardar en la nube: la interfaz responde al uso.',
          c: 'interface Notificador {\n  void enviar(String t);\n}' },
        { t: 'D · Inversión de dependencias', x: 'Inyectar Politica por constructor o parámetro hace que el cálculo dependa del contrato; inyectar una clase concreta no prueba DIP.',
          c: 'total(subtotal, politica)\n// politica: abstracción' }
    ];
    const verSol = grupoTocable('sol', PRINCIPIOS, 'principios');

    const CONTRATO = [
        { t: 'Intervalo 0..subtotal', x: 'Contrato: un subtotal no negativo produce un total entre cero y el subtotal. Un total de -200 lo viola aunque el método compile.',
          c: '0 <= total <= subtotal' },
        { t: 'Redondeo entero', x: 'El ejemplo representa dinero en pesos enteros: 999 / 10 trunca a 99 antes de restar. Otra política de redondeo sería un cambio del contrato.',
          c: '999 - 999/10\n= 999 - 99 = 900' },
        { t: 'Punto de ensamblaje', x: 'La selección de la variante se realiza al ensamblar el programa: el consumidor permanece estable y la configuración elige.',
          c: 'total(10000,\n  new DiezPorCiento())' },
        { t: 'Política defectuosa', x: 'Devuelve -1 con la misma firma: el consumidor detecta el total inválido y no lo devuelve como éxito.',
          c: 'aplicar(300) → -1\n→ IllegalStateException' }
    ];
    const verPol = grupoTocable('pol', CONTRATO, 'contrato');

    /* ---------- Simulador de políticas ---------- */
    const consola = () => $('[data-pol-consola]');
    let simCorrio = false;
    function lineaSim(html) {
        const d = document.createElement('div');
        d.innerHTML = html;
        consola().appendChild(d);
        consola().scrollTop = consola().scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }
    const POLITICAS = {
        none: { n: 'SinDescuento', f: s => s },
        ten: { n: 'DiezPorCiento', f: s => s - Math.trunc(s / 10) },
        fixed: { n: 'ReduccionFija', f: s => Math.max(0, s - 500) },
        bad: { n: 'Defectuosa', f: () => -1 }
    };
    function polRun(boton) {
        const s = parseInt($('[data-pol-valor]').value, 10);
        const p = POLITICAS[$('[data-pol-opcion]').value];
        if (Number.isNaN(s)) { lineaSim('&gt; subtotal: <b>valor no numérico</b>'); return; }
        if (s < 0) { lineaSim(`&gt; total(${s}, ${p.n}) → <b>IllegalArgumentException: Entrada invalida</b>`); return; }
        const v = p.f(s);
        if (v < 0 || v > s) {
            lineaSim(`&gt; total(${s}, ${p.n}) → aplicar → ${v} → <b>IllegalStateException: Contrato incumplido</b>`);
        } else {
            lineaSim(`&gt; total(${s}, ${p.n}) → <b>${v}</b> <span class="cm">(0 ≤ ${v} ≤ ${s} ✓)</span>`);
        }
        if (!simCorrio) { simCorrio = true; descubrir('simulador', boton); }
    }

    /* ---------- Traza paso a paso ---------- */
    const TRAZAS = [
        { nombre: 'Promoción válida', pasos: [
            { t: 'Cliente', x: 'subtotal = 10000; política = DiezPorCiento. El cliente aporta la variante, no la selecciona dentro del cálculo.', c: 'total(10000, diez)' },
            { t: 'Precondición', x: '10000 >= 0; política != null. Las entradas cumplen el contrato.', c: '10000 ≥ 0 ✓' },
            { t: 'Colaboración', x: 'aplicar(10000) → 9000. La interfaz permite usar una implementación sin consultar su tipo.', c: 'aplicar(10000) = 9000' },
            { t: 'Poscondición', x: '0 <= 9000 <= 10000. Se devuelven 9000 pesos.', c: '→ 9000' }
        ]},
        { nombre: 'Política defectuosa', pasos: [
            { t: 'Cliente', x: 'subtotal = 300; política defectuosa. La firma es compatible, pero falta comprobar el significado.', c: 'total(300, defectuosa)' },
            { t: 'Precondición', x: '300 >= 0; política != null. El argumento es válido.', c: '300 ≥ 0 ✓' },
            { t: 'Colaboración', x: 'aplicar(300) → -1. La implementación viola la poscondición.', c: 'aplicar(300) = -1' },
            { t: 'Rechazo', x: 'IllegalStateException. El consumidor detecta el total inválido y no lo devuelve como éxito.', c: '→ IllegalStateException' }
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
        'static int aplicarFijo(int subtotal) {',
        '    if (subtotal < 0) {',
        '        throw new IllegalArgumentException("Subtotal negativo");',
        '    }',
        '    return Math.max(0, subtotal - 500);',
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
            retro('m2', true, nueva ? '¡Misión completada! Primero se rechaza el argumento inválido; después se devuelve un total que nunca baja de cero.' : '¡Orden perfecto! Ya habías completado esta misión.');
        } else {
            retro('m2', false, `${mal} línea(s) fuera de lugar. El rechazo del negativo antecede al retorno.`);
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
       EVALUACIÓN: las 8 preguntas del original y una de abstracciones (o4)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué expresa SRP?',
          opciones: ['Una razón coherente para cambiar', 'Exactamente un método', 'Ausencia de colaboradores'],
          correcta: 0, bien: 'Correcto. La responsabilidad se identifica por motivos de cambio.', mal: 'La responsabilidad se identifica por motivos de cambio.', objetivo: 'o2' },
        { pregunta: 'Una promoción nueva exige editar todas las ventas. ¿Qué variación conviene aislar?',
          opciones: ['El nombre del archivo', 'Todos los valores enteros', 'La política de descuento'],
          correcta: 2, bien: 'Correcto. Un contrato para la política localiza la variación comercial.', mal: 'Un contrato para la política localiza la variación comercial.', objetivo: 'o1' },
        { pregunta: '¿Qué viola LSP si el contrato admite cero?',
          opciones: ['Usar otra clase concreta', 'Rechazar cero en una implementación', 'Devolver cero para cero'],
          correcta: 1, bien: 'Correcto. Una implementación no debe reforzar la precondición.', mal: 'Una implementación no debe reforzar la precondición.', objetivo: 'o2' },
        { pregunta: '¿Qué problema aborda ISP?',
          opciones: ['Clientes obligados a depender de operaciones innecesarias', 'Clases con nombres largos', 'Uso de constructores'],
          correcta: 0, bien: 'Correcto. Se separan capacidades según necesidades de sus consumidores.', mal: 'Se separan capacidades según necesidades de sus consumidores.', objetivo: 'o2' },
        { pregunta: '¿Inyectar una clase concreta garantiza DIP?',
          opciones: ['Sí, siempre', 'Solo si el campo es público', 'No, importa de qué abstracción depende la política'],
          correcta: 2, bien: 'Correcto. La técnica de inyección y el principio de dependencia son distintos.', mal: 'La técnica de inyección y el principio de dependencia son distintos.', objetivo: 'o2' },
        { pregunta: 'Una reducción fija de 500 aplicada a 300 debe devolver…',
          opciones: ['500', '0', '-200'],
          correcta: 1, bien: 'Correcto. El resultado no puede ser negativo ni superar el subtotal.', mal: 'El resultado no puede ser negativo ni superar el subtotal.', objetivo: 'o3' },
        { pregunta: '¿Qué hace el control posterior del ejemplo?',
          opciones: ['Detecta totales fuera del intervalo', 'Certifica todos los principios SOLID', 'Demuestra que el descuento es comercialmente correcto'],
          correcta: 0, bien: 'Correcto. Un control de rango no demuestra toda la semántica.', mal: 'Un control de rango no demuestra toda la semántica.', objetivo: 'o3' },
        { pregunta: '¿Qué evidencia aporta un notificador en memoria?',
          opciones: ['La entrega real del correo', 'La disponibilidad del servidor externo', 'El contenido y número de mensajes del servicio'],
          correcta: 2, bien: 'Correcto. El doble controla el experimento; la integración real se verifica aparte.', mal: 'El doble controla el experimento; la integración real se verifica aparte.', objetivo: 'o1' },
        { pregunta: '¿Cuándo se justifica crear una interfaz para calcular el IVA?',
          opciones: ['Cuando hay varias formas reales de calcularlo que cumplen el mismo contrato', 'Siempre, porque SOLID pide una interfaz por clase', 'Cuando la tarifa es una constante que usa una sola clase'],
          correcta: 0, bien: 'Correcto. La abstracción protege una variación real; sin ella solo añade archivos y pasos.', mal: 'Pregúntate qué cambio concreto facilitaría esa interfaz.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.sol !== undefined) return verSol(b);
        if (b.dataset.pol !== undefined) return verPol(b);
        if (b.dataset.card !== undefined) return verCard(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alIniciar: () => { pintarPreguntas(); pintarPuzzle(); pintarTraza(); },
        acciones: {
            'pol-run': polRun,
            'traza-next': trazaNext,
            'traza-prev': trazaPrev,
            'puzzle-check': puzzleCheck,
            'puzzle-reset': puzzleReset
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Los cinco principios dominados.' }
        }
    });
})();
