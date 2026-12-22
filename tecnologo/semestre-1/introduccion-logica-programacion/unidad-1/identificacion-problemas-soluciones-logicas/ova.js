/* =========================================================
   OVA Identificación de problemas y soluciones lógicas · Familia Laboratorio
   (Introducción a la Lógica de Programación, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-identificacion-problemas-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['piezas', 'requerimientos', 'pasos', 'demo-compra'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    function escribir(consola, html) {
        const d = document.createElement('div');
        d.innerHTML = html;
        consola.appendChild(d);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    /* =====================================================
       3.4 PRUEBA MENTAL: tienda virtual, compra = 250.000
       ===================================================== */
    let corriendo = false;
    function ejecutar(boton) {
        if (corriendo) return;
        const consola = $('[data-demo-consola]');
        consola.innerHTML = '';
        corriendo = true;
        const lineas = [
            '&gt; <span class="kw">Leer</span> compra → <b>250.000</b>',
            '&gt; <span class="kw">Validar</span> 250.000 &gt;= 0 → <b>válido</b>',
            '&gt; <span class="kw">Decidir</span> ¿250.000 &gt;= 200.000? → <b>sí</b>',
            '  descuento = 250.000 × 0.10 = <b>25.000</b>',
            '&gt; <span class="kw">Calcular</span> total = 250.000 - 25.000 = <b>225.000</b>',
            '&gt; <span class="kw">Mostrar</span> descuento = <b>25.000</b> · total = <b>225.000</b>',
            '<span class="cm">-- Caso B (150.000): no llega a 200.000 → descuento 0, total 150.000</span>'
        ];
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { corriendo = false; descubrir('demo-compra', boton); }
        }, MOVIMIENTO ? k * 500 : 0));
    }
    function ejecutarReiniciar() { $('[data-demo-consola]').innerHTML = ''; corriendo = false; }

    /* =====================================================
       BLOQUES TOCABLES
       ===================================================== */
    const vistos = { piezas: new Set(), requerimientos: new Set(), pasos: new Set() };
    const NOTAS = {
        piezas: {
            entrada: '<b>Entrada de datos:</b> aquí defines la información necesaria. Sin datos claros no hay solución confiable.',
            algoritmo: '<b>Algoritmo:</b> transforma la entrada en resultados mediante tres acciones: analizar el problema, identificar transformaciones y definir el método paso a paso.',
            salida: '<b>Salida:</b> resultado esperado; debe ser verificable, consistente y coherente con lo que pide el enunciado.',
            errores: '<b>Errores comunes:</b> programar sin comprender, omitir condiciones y asumir datos no definidos.',
            clave: '<b>Consideraciones clave:</b> incluye siempre restricciones (reglas, rangos, formatos) y casos posibles (escenarios alternativos).'
        },
        requerimientos: {
            r1: '<b>Requerimiento 1:</b> se requiere un dato inicial — la cantidad de horas.',
            r2: '<b>Requerimiento 2:</b> la transformación consiste en multiplicar por 60.',
            r3: '<b>Requerimiento 3:</b> el resultado esperado es el equivalente en minutos.'
        },
        pasos: {
            p1: '<b>1 · Comprender el enunciado:</b> ¿qué se pide exactamente? ¿qué significa «resolver» en este caso?',
            p2: '<b>2 · Identificar entradas y salidas:</b> ¿qué datos necesito? ¿qué resultado debo mostrar?',
            p3: '<b>3 · Determinar reglas y condiciones:</b> ¿hay decisiones? ¿existen casos especiales?',
            p4: '<b>4 · Dividir en sub-tareas:</b> si el problema es grande, se separa en partes pequeñas (leer → validar → decidir → calcular → mostrar).',
            p5: '<b>5 · Probar mentalmente:</b> usar valores sencillos para verificar que la idea funciona antes de escribir el algoritmo.'
        }
    };
    const NOTA_SEL = { piezas: '[data-piezas-nota]', requerimientos: '[data-req-nota]', pasos: '[data-pasos-nota]' };
    /* Pregunta de comprobación: aparece al terminar de explorar la lámina
       y el descubrimiento (con sus XP) llega al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        c.hidden = false;
        gsap.from(c, { y: 12, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]');
        if (!c) return false;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === c.dataset.correcta;
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-retro', c).innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? c.dataset.bien : c.dataset.mal}`;
        if (ok) { c.classList.add('resuelto'); descubrir(c.dataset.comprueba, b); }
        return true;
    }

    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        const nota = $(NOTA_SEL[id]);
        if (nota) {
            nota.innerHTML = NOTAS[id][boton.dataset.pieza];
            if (MOVIMIENTO) gsap.fromTo(nota, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
        }
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* =====================================================
       MISIÓN 3: análisis del problema con lista de control
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const t = $('[data-algo]').value, n = norm(t);
        const pide = /(calcular|valor final|pide|objetivo|resolver)/.test(n) && n.trim().length > 40;
        const dato = /(compra|dato|entrada)/.test(n);
        const resultado = /(descuento|total|resultado|salida|mostrar)/.test(n);
        const pasos = (n.match(/\b(leer|lee|leo|validar|valida|valido|calcular|calcula|calculo|decidir|decide|decido|mostrar|muestra|muestro)\b/g) || []).length >= 3;
        return [
            { req: 'pide', ok: pide, em: pide ? 'sí' : '—', falta: 'decir qué pide el problema («calcular el valor final…»)' },
            { req: 'dato', ok: dato, em: dato ? 'sí' : '—', falta: 'identificar el dato necesario (el valor de la compra)' },
            { req: 'resultado', ok: resultado, em: resultado ? 'sí' : '—', falta: 'identificar los resultados esperados (descuento y total a pagar)' },
            { req: 'pasos', ok: pasos, em: pasos ? 'sí' : '—', falta: 'proponer la secuencia de pasos (leer → validar → decidir → calcular → mostrar)' }
        ];
    }
    function pintarControl() {
        medirM3().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const res = medirM3();
        pintarControl();
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision('m3', 'solucionador', 30, boton);
            retro('m3', true, nueva ? '¡Análisis completo! Qué pide, qué datos, qué resultados y su secuencia de pasos. Úsalo como borrador del reto.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-identificacion-problemas-analisis';
    function guardarAlgoritmo() {
        try { localStorage.setItem(CLAVE_TEXTO, $('[data-algo]').value); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarAlgoritmo() {
        try { $('[data-algo]').value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu análisis.');
    }
    function copiarM3(boton) {
        const texto = $('[data-algo]').value.trim();
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-algo]').select());
        else $('[data-algo]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-algo')) guardarAlgoritmo(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        const pista = caso.closest('[data-mision-casos="m2"]')
            ? 'Pista: aplica la regla con ese valor: ¿llega a 200.000 o no? Intenta otra vez.'
            : 'Pista: separa lo que el cliente ingresa (dato), lo que el sistema muestra (resultado) y la comparación que decide (regla).';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original (sin
       retroalimentación propia; se redacta una breve).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el objetivo principal de analizar un enunciado antes de escribir un algoritmo?', opciones: ['Escribir código más rápido', 'Evitar errores de interpretación y definir una solución verificable', 'Elegir el lenguaje de programación', 'Dibujar primero el diagrama de flujo'], correcta: 1,
            bien: 'Correcto. Analizar primero evita errores de interpretación y permite definir una solución verificable.',
            mal: 'El análisis no busca velocidad ni elegir lenguaje: busca comprender el problema para resolverlo bien.', objetivo: 'o1' },
        { pregunta: 'En el problema: «Calcular el total a pagar aplicando 10 % de descuento si la compra ≥ $200.000», ¿cuál es la condición que genera una decisión?', opciones: ['Multiplicar el valor por 0.10', 'Calcular el total', 'Comparar si la compra es ≥ $200.000', 'Mostrar el resultado'], correcta: 2,
            bien: 'Correcto. La comparación con 200.000 es la condición que decide si hay descuento o no.',
            mal: 'Multiplicar, calcular o mostrar son acciones; la decisión nace de la comparación.', objetivo: 'o3' },
        { pregunta: 'En una solución lógica, una restricción es', opciones: ['El mensaje final que se muestra', 'Una regla que limita datos o condiciones válidas del problema', 'El conjunto de operaciones matemáticas', 'El orden en que se ejecuta el programa'], correcta: 1,
            bien: 'Correcto. Una restricción limita los datos o las condiciones válidas (reglas, rangos, formatos).',
            mal: 'Una restricción no es una salida ni una operación: es una regla que limita lo válido.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes ejemplos se resuelve típicamente de forma secuencial (sin decisiones)?', opciones: ['Determinar si un estudiante aprueba o reprueba', 'Aplicar descuento si supera un valor mínimo', 'Convertir horas a minutos', 'Verificar si una edad permite el ingreso'], correcta: 2,
            bien: 'Correcto. Convertir horas a minutos es un cálculo directo: no hay decisión de por medio.',
            mal: 'Los otros tres ejemplos tienen una condición (aprobar, mínimo, edad): necesitan decidir.', objetivo: 'o2' },
        { pregunta: '¿Qué significa «probar mentalmente» una solución?', opciones: ['Escribir el código en la cabeza', 'Ejecutar el algoritmo con datos de ejemplo para verificar que produce el resultado esperado', 'Memorizar los pasos del algoritmo', 'Cambiar el enunciado por uno más fácil'], correcta: 1,
            bien: 'Correcto. Probar mentalmente es recorrer la lógica con valores de ejemplo para verificar el resultado.',
            mal: 'No es memorizar ni cambiar el enunciado: es verificar la idea con datos concretos.', objetivo: 'o2' }
    ];

    function alClic(b) {
        if (responder(b)) return;
        if (b.closest('[data-pieza]')) return tocar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            ejecutar,
            'ejecutar-reiniciar': ejecutarReiniciar,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarAlgoritmo,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya analizas problemas antes de programar: ese es el primer paso del desarrollo.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
