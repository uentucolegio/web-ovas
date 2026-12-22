/* =========================================================
   OVA Estructura secuencial y condicional · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estructura-secuencial-condicional-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['secuencial', 'demo-iva', 'condicionales', 'practicas'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    // Escribe una línea en una consola y baja hasta el final
    function escribir(consola, html, clase = '') {
        const d = document.createElement('div');
        if (clase) d.className = clase;
        d.innerHTML = html;
        consola.appendChild(d);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    function demo(sel, lineas, desc, boton, ocupado) {
        const consola = $(sel);
        consola.innerHTML = '';
        ocupado.v = true;
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { ocupado.v = false; descubrir(desc, boton); }
        }, MOVIMIENTO ? k * 500 : 0));
    }

    /* =====================================================
       3.2 EJECUTAR CalcularTotalIVA (compra = 100.000)
       ===================================================== */
    const corriendo = { v: false };
    function ejecutar(boton) {
        if (corriendo.v) return;
        demo('[data-demo-consola]', [
            '&gt; <span class="kw">Escribir</span> "Ingrese el valor de la compra:"',
            '&gt; <span class="kw">Leer</span> compra → <b>100000</b>',
            '  iva &lt;- 100000 * 0.19 = <b>19000</b>',
            '  total &lt;- 100000 + 19000 = <b>119000</b>',
            '&gt; <span class="kw">Escribir</span> "IVA: ", iva → <b>IVA: 19000</b>',
            '&gt; <span class="kw">Escribir</span> "Total a pagar: ", total → <b>Total a pagar: 119000</b>',
            '<span class="cm">-- Sin decisiones: mismos pasos, mismo orden, siempre</span>'
        ], 'demo-iva', boton, corriendo);
    }
    function ejecutarReiniciar() { $('[data-demo-consola]').innerHTML = ''; corriendo.v = false; }

    /* =====================================================
       3.6 EJECUTAR ClasificarNota (nota = 4.5)
       ===================================================== */
    const corriendo2 = { v: false };
    function ejecutar2(boton) {
        if (corriendo2.v) return;
        demo('[data-demo-consola2]', [
            '&gt; <span class="kw">Escribir</span> "Ingrese la nota (0.0 a 5.0):"',
            '&gt; <span class="kw">Leer</span> nota → <b>4.5</b>',
            '  <span class="kw">Si</span> (4.5 &lt; 0 <span class="kw">O</span> 4.5 &gt; 5) → <b>Falso</b>',
            '  <span class="kw">Sino Si</span> (4.5 &gt;= 4.0) → <b>Verdadero</b>',
            '&gt; <span class="kw">Escribir</span> "Alto" → <b>Alto</b>',
            '  <span class="cm">-- El primer «Sino Si» que se cumple gana; el resto se salta</span>'
        ], 'demo-nota', boton, corriendo2);
    }
    function ejecutar2Reiniciar() { $('[data-demo-consola2]').innerHTML = ''; corriendo2.v = false; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { secuencial: new Set(), condicionales: new Set(), practicas: new Set() };
    const NOTAS = {
        secuencial: {
            orden: '<b>El orden importa:</b> cambiar el orden de los pasos puede cambiar el resultado. No puedes «mostrar el total» antes de calcularlo.',
            camino: '<b>Sin bifurcaciones:</b> siempre se sigue el mismo camino, sin saltos ni decisiones.',
            uso: '<b>Cálculos directos:</b> es ideal para conversiones, totales y procedimientos lineales (IVA, minutos a horas, promedios).'
        },
        condicionales: {
            simple: '<b>Si-Entonces:</b> una sola acción que ocurre si la condición se cumple.<br><code>Si (edad &gt;= 18) Entonces<br>&nbsp;&nbsp;Escribir "Eres mayor de edad"<br>FinSi</code>',
            doble: '<b>Si-Entonces-Sino:</b> dos caminos.<br><code>Si (numero % 2 = 0) Entonces<br>&nbsp;&nbsp;Escribir "El número es par"<br>Sino<br>&nbsp;&nbsp;Escribir "El número es impar"<br>FinSi</code>',
            multiple: '<b>Múltiple o anidada:</b> más de dos posibilidades, encadenando «Sino Si» o anidando un Si dentro de otro. La clave es mantener la lectura clara e indentada.'
        },
        practicas: {
            simple: '<b>Condiciones simples:</b> evita mezclar muchas comparaciones en una sola línea sin necesidad.',
            rangos: '<b>Revisa rangos:</b> define claramente si el límite es inclusivo (&gt;=, &lt;=) o exclusivo (&lt;, &gt;).',
            casos: '<b>Tres casos de prueba:</b> uno que cumpla la condición, otro que no la cumpla y un caso límite (el valor exacto del límite).'
        }
    };
    const NOTA_SEL = { secuencial: '[data-sec-nota]', condicionales: '[data-cond-nota]', practicas: '[data-prac-nota]' };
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
       MISIÓN 3: pseudocódigo del envío gratuito con lista de control
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const t = $('[data-algo]').value, n = norm(t);
        const entrada = /(leer|pedir|solicitar|ingresar|digitar|escribir.*compra)/.test(n);
        const si = /\bsi\b/.test(n) && /(150000|150\.000)/.test(n) && /(>=|mayor|igual)/.test(n);
        const sino = /\bsino\b/.test(n) && /12000|12\.000/.test(n);
        const finsi = /\bfinsi\b/.test(n) && /(escribir|mostrar|imprimir)/.test(n) && /total/.test(n);
        return [
            { req: 'entrada', ok: entrada, em: entrada ? 'sí' : '—', falta: 'pedir el valor de la compra («Leer compra»)' },
            { req: 'si', ok: si, em: si ? 'sí' : '—', falta: 'la condición «Si compra >= 150000 Entonces»' },
            { req: 'sino', ok: sino, em: sino ? 'sí' : '—', falta: 'el camino del «Sino» con envío = 12000' },
            { req: 'finsi', ok: finsi, em: finsi ? 'sí' : '—', falta: 'cerrar con «FinSi» y mostrar el total final' }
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
            const nueva = completarMision('m3', 'redactor', 30, boton);
            retro('m3', true, nueva ? '¡Pseudocódigo completo! Condición, Sino, FinSi y salida bien definidos. Cópialo: es el Problema 3 del taller.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-estructura-secuencial-condicional-algoritmo';
    function guardarAlgoritmo() {
        try { localStorage.setItem(CLAVE_TEXTO, $('[data-algo]').value); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarAlgoritmo() {
        try { $('[data-algo]').value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu pseudocódigo.');
    }
    function copiarM3(boton) {
        const texto = $('[data-algo]').value.trim();
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-algo]').select());
        else $('[data-algo]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-algo')) guardarAlgoritmo(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        const pista = caso.closest('[data-mision-casos="m2"]')
            ? 'Pista: sigue los pasos con esa entrada, como en una prueba de escritorio. Intenta otra vez.'
            : 'Pista: ¿hay una condición con dos caminos posibles, o un solo camino paso a paso?';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original, con su
       retroalimentación y el objetivo que mide cada una.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En una estructura secuencial, las instrucciones se ejecutan:', opciones: ['En orden', 'Al azar', 'Según una condición', 'Solo si hay un ciclo'], correcta: 0,
            bien: 'Correcto. En una estructura secuencial los pasos se ejecutan uno tras otro, en el orden escrito.',
            mal: 'Incorrecto. La secuencial no depende de condiciones ni ciclos; se ejecuta en orden.', objetivo: 'o1' },
        { pregunta: '¿Cuál operador representa «diferente de» en pseudocódigo tipo PSeInt?', opciones: ['!=', '<>', '~=', '><'], correcta: 1,
            bien: 'Correcto. En PSeInt, el operador <> significa «diferente de».',
            mal: 'Incorrecto. En PSeInt «diferente» se escribe <> (no !=).', objetivo: 'o2' },
        { pregunta: 'El envío cuesta 12.000, pero es gratis si la compra llega a 150.000 o más. ¿Qué pseudocódigo lo resuelve?', opciones: ['Si compra > 150000 Entonces envio <- 0 Sino envio <- 12000 FinSi', 'Si compra >= 150000 Entonces envio <- 12000 Sino envio <- 0 FinSi', 'Si compra >= 150000 Entonces envio <- 0 Sino envio <- 12000 FinSi', 'Si compra <= 150000 Entonces envio <- 0 FinSi'], correcta: 2,
          bien: 'Correcto. Con >= también entra el valor exacto de 150.000, y el Sino cobra los 12.000.',
          mal: 'Prueba cada opción con compra = 150.000 y con compra = 100.000.', objetivo: 'o2' },
        { pregunta: 'La estructura adecuada cuando hay dos caminos posibles es:', opciones: ['Para', 'Mientras', 'Si-Entonces-Sino', 'Según'], correcta: 2,
            bien: 'Correcto. Si-Entonces-Sino se usa cuando debes elegir entre dos alternativas: se cumple o no se cumple la condición.',
            mal: 'Incorrecto. «Para» y «Mientras» son ciclos, y «Según» es para varios casos.', objetivo: 'o1' },
        { pregunta: 'Si una condición es (x >= 10 Y x <= 20), el valor de x debe estar:', opciones: ['Fuera del rango', 'Entre 10 y 20', 'Solo mayor a 20', 'Solo menor a 10'], correcta: 1,
            bien: 'Correcto. La condición exige que x sea al menos 10 y como máximo 20 (incluye 10 y 20).',
            mal: 'Incorrecto. El operador Y obliga a cumplir ambas partes: x debe estar entre 10 y 20.', objetivo: 'o3' },
        { pregunta: 'Un error común en condicionales es:', opciones: ['Usar casos de prueba', 'Indentar', 'Validar entradas', 'Olvidar FinSi'], correcta: 3,
            bien: 'Correcto. Olvidar cerrar la estructura con FinSi es un error típico y causa fallos de sintaxis.',
            mal: 'Incorrecto. Probar casos, indentar y validar entradas son buenas prácticas. El error común es olvidar el cierre FinSi.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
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
            ejecutar2,
            'ejecutar2-reiniciar': ejecutar2Reiniciar,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarAlgoritmo,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya piensas en pasos ordenados y en decisiones: la base de cualquier programa.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
