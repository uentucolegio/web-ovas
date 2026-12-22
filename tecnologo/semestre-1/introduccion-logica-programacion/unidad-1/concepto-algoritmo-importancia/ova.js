/* =========================================================
   OVA Concepto de algoritmo y su importancia · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-concepto-algoritmo-importancia-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['ejecutar', 'eps', 'propiedades', 'estructuras'],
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

    /* =====================================================
       3.1 EJECUTAR EL ALGORITMO DEL PROMEDIO
       ===================================================== */
    let corriendo = false;
    function ejecutar(boton) {
        if (corriendo) return;
        const consola = $('[data-demo-consola]');
        consola.innerHTML = '';
        corriendo = true;
        const lineas = [
            '&gt; <span class="kw">Pedir</span> nota1 → 4.0',
            '&gt; <span class="kw">Pedir</span> nota2 → 3.5',
            '&gt; <span class="kw">Pedir</span> nota3 → 4.5',
            '  suma ← 4.0 + 3.5 + 4.5 = <b>12.0</b>',
            '  promedio ← 12.0 / 3 = <b>4.0</b>',
            '&gt; <span class="kw">Mostrar</span> promedio → <b>4.0</b>',
            '<span class="cm">-- Entrada: 3 notas · Proceso: suma y división · Salida: el promedio</span>'
        ];
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { corriendo = false; descubrir('ejecutar', boton); }
        }, MOVIMIENTO ? k * 500 : 0));
    }
    function ejecutarReiniciar() { $('[data-demo-consola]').innerHTML = ''; corriendo = false; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { eps: new Set(), propiedades: new Set(), estructuras: new Set() };
    const NOTAS = {
        eps: {
            e: '<b>Entrada:</b> nota1, nota2 y nota3. Son los datos que el algoritmo necesita; sin ellas no hay nada que calcular.',
            p: '<b>Proceso:</b> sumar las tres notas y dividir entre 3. Es la transformación de los datos.',
            s: '<b>Salida:</b> mostrar el promedio. Es el resultado que el algoritmo entrega.'
        },
        propiedades: {
            precision: '<b>Precisión:</b> cada paso tiene un significado claro. ✘ «haz el cálculo» · ✔ «suma nota1 + nota2 + nota3 y divide entre 3».',
            finitud: '<b>Finitud:</b> tiene un inicio y un final. Un algoritmo no puede quedarse ejecutándose sin terminar.',
            orden: '<b>Orden:</b> los pasos van en secuencia lógica. No puedes «mostrar el promedio» antes de calcularlo.',
            efectividad: '<b>Efectividad:</b> los pasos son realizables y concretos: acciones que sí se pueden ejecutar.',
            determinismo: '<b>Determinismo:</b> con la misma entrada produce la misma salida. Es clave para que el programa sea confiable.'
        },
        estructuras: {
            secuencial: '<b>Secuencial:</b> los pasos se ejecutan uno tras otro, sin saltos. Ej.: pedir datos → calcular → mostrar resultado.',
            condicional: '<b>Condicional:</b> decide entre caminos según una condición. Ej.: si compra ≥ 100.000 aplica descuento; si no, no aplica.',
            repetitiva: '<b>Repetitiva:</b> repite pasos hasta cumplir una condición. Ej.: repetir hasta que el usuario escriba «salir».'
        }
    };
    const NOTA_SEL = { eps: '[data-eps-nota]', propiedades: '[data-prop-nota]', estructuras: '[data-est-nota]' };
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
       MISIÓN 3: redactar el algoritmo con lista de control
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const t = $('[data-algo]').value, n = norm(t);
        const pasos = (t.match(/^\s*\d+[\.\)]\s+/gm) || []).length;
        const entrada = /\b(pedir|pide|pido|solicitar|solicita|leer|lee|leo|ingresar|ingresa|recibir|recibe|digitar|digita|teclear|teclea)\b/.test(n);
        const proceso = /\b(calcular|calcula|calculo|dividir|divide|divido|multiplicar|multiplica|sumar|suma|restar|resta|residuo|modulo)\b|\d\s*[\/*]|[\/*]\s*\d/.test(n);
        const salida = /\b(mostrar|muestra|muestro|imprimir|imprime|escribir|escribe|presentar|presenta|informar|informa|resultado)\b/.test(n) && /horas?/.test(n);
        return [
            { req: 'pasos', ok: pasos >= 8, em: `${Math.min(pasos, 8)}/8`, falta: 'numerar al menos 8 pasos (1., 2., 3.…)' },
            { req: 'entrada', ok: entrada, em: entrada ? 'sí' : '—', falta: 'pedir la entrada (los minutos) con un verbo como «pedir» o «leer»' },
            { req: 'proceso', ok: proceso, em: proceso ? 'sí' : '—', falta: 'describir el cálculo (dividir entre 60, residuo, etc.)' },
            { req: 'salida', ok: salida, em: salida ? 'sí' : '—', falta: 'mostrar la salida con horas y minutos («mostrar…»)' }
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
            retro('m3', true, nueva ? '¡Algoritmo completo! Entrada, proceso y salida bien definidos. Cópialo: es una de las dos evidencias del reto.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-concepto-algoritmo-importancia-algoritmo';
    function guardarAlgoritmo() {
        try { localStorage.setItem(CLAVE_TEXTO, $('[data-algo]').value); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarAlgoritmo() {
        try { $('[data-algo]').value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu algoritmo.');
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
            ? 'Pista: entrada = datos que pide · proceso = lo que hace · salida = lo que muestra.'
            : 'Pista: ¿tiene pasos claros, ordenados y un final? Intenta otra vez.';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       EVALUACIÓN: las 12 preguntas del original, con su
       retroalimentación y el objetivo que mide cada una.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un algoritmo se define como:', opciones: ['Un programa terminado listo para ejecutarse', 'Un conjunto de pasos ordenados y finitos para resolver un problema', 'Una lista de ideas sin necesidad de orden', 'Un lenguaje de programación'], correcta: 1,
            bien: 'Correcto. Un algoritmo es un conjunto de pasos ordenados y finitos para resolver un problema.',
            mal: 'Un algoritmo no es un programa ni un lenguaje; es una secuencia de pasos.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes afirmaciones describe mejor la precisión en un algoritmo?', opciones: ['El algoritmo puede repetirse muchas veces', 'Los pasos se entienden claramente, sin ambigüedad', 'El algoritmo siempre usa gráficos', 'El algoritmo se escribe en un lenguaje de programación'], correcta: 1,
            bien: 'Correcto. La precisión significa que los pasos se entienden claramente y no tienen ambigüedad.',
            mal: 'Precisión no es repetir ni usar gráficos; es que las instrucciones sean claras.', objetivo: 'o2' },
        { pregunta: '¿Qué significa que un algoritmo sea finito?', opciones: ['Que usa números', 'Que se escribe en pseudocódigo', 'Que tiene un inicio y un final, y termina en un número limitado de pasos', 'Que siempre tiene más de 10 pasos'], correcta: 2,
            bien: 'Correcto. «Finito» significa que el algoritmo termina en un número limitado de pasos.',
            mal: 'Finito no depende de usar números o pseudocódigo, sino de que termine.', objetivo: 'o2' },
        { pregunta: 'En la estructura E–P–S, la letra E representa:', opciones: ['Error', 'Entrada', 'Evaluación', 'Ejecución'], correcta: 1,
            bien: 'Correcto. «E» significa Entrada: los datos que se ingresan al algoritmo.',
            mal: 'En E–P–S, la «E» corresponde a Entrada, no a error ni ejecución.', objetivo: 'o1' },
        { pregunta: 'En la estructura E–P–S, el Proceso corresponde a:', opciones: ['Los datos que se solicitan', 'El resultado final que se muestra', 'Las operaciones o acciones que transforman los datos', 'El nombre del programa'], correcta: 2,
            bien: 'Correcto. El proceso son las operaciones que transforman la entrada para producir una salida.',
            mal: 'Entrada = datos, salida = resultado; el proceso es la transformación.', objetivo: 'o1' },
        { pregunta: '¿Cuál opción contiene un ejemplo de salida?', opciones: ['«nota1, nota2, nota3»', '«sumar y dividir entre 3»', '«promedio = 4.2»', '«ingresar datos»'], correcta: 2,
            bien: 'Correcto. «promedio = 4.2» es un resultado, por eso es una salida.',
            mal: 'La salida es el resultado final; las demás opciones son entradas o procesos.', objetivo: 'o1' },
        { pregunta: '¿Cuál enunciado presenta una instrucción ambigua?', opciones: ['«Calcular suma = A + B»', '«Leer dos números»', '«Hacerlo lo mejor posible»', '«Mostrar el resultado»'], correcta: 2,
            bien: 'Correcto. «Hacerlo lo mejor posible» es ambigua porque no indica qué hacer exactamente ni cómo medirlo.',
            mal: 'Una instrucción ambigua no es clara: no dice qué hacer ni cómo saber que se logró.', objetivo: 'o2' },
        { pregunta: '¿Qué relación es correcta?', opciones: ['Algoritmo = código en un lenguaje; Programa = pasos en español', 'Algoritmo = solución lógica; Programa = implementación en un lenguaje', 'Algoritmo = diagrama; Programa = tabla', 'Algoritmo y programa son lo mismo'], correcta: 1,
            bien: 'Correcto. Algoritmo = solución lógica; programa = implementación en un lenguaje.',
            mal: 'Algoritmo y programa no son lo mismo: el programa es el algoritmo codificado.', objetivo: 'o1' },
        { pregunta: 'Quieres un algoritmo en lenguaje natural para saber cuánto cuestan varias empanadas. ¿Cuál está bien redactado?', opciones: ['1. Muestra el total. 2. Pide la cantidad. 3. Pide el precio.', '1. Pide el precio y la cantidad. 2. Haz la cuenta como sepas. 3. Termina.', '1. Pide el precio y la cantidad. 2. Multiplica precio por cantidad. 3. Muestra el total.', '1. Multiplica precio por cantidad. 2. Muestra el total.'], correcta: 2,
          bien: 'Correcto. Pide los datos, dice exactamente qué calcular y muestra el resultado, en ese orden.',
          mal: 'Revisa que pida los datos, diga con precisión qué calcular y muestre el resultado, en orden.', objetivo: 'o3' },
        { pregunta: '¿Cuál es un ejemplo de estructura condicional?', opciones: ['«Pedir dos números, sumarlos y mostrar el resultado»', '«Sumar tres valores y dividir entre 3»', '«Si la compra es ≥ 100.000, aplicar descuento; si no, no»', '«Mostrar el promedio»'], correcta: 2,
            bien: 'Correcto. Es condicional porque usa una condición (si… entonces… si no…).',
            mal: 'Una condicional decide entre caminos según una condición.', objetivo: 'o3' },
        { pregunta: 'Un algoritmo es efectivo cuando:', opciones: ['Sus pasos son realizables y concretos', 'Tiene muchos pasos', 'Está escrito en C++', 'Se ejecuta solo una vez'], correcta: 0,
            bien: 'Correcto. Un algoritmo es efectivo si sus pasos son realizables, concretos y se pueden ejecutar.',
            mal: 'Efectivo no significa «muchos pasos» ni «estar en C++», sino que sea realizable.', objetivo: 'o2' },
        { pregunta: '¿Qué propiedad asegura que con la misma entrada se obtenga la misma salida?', opciones: ['Orden', 'Determinismo', 'Repetición', 'Ambigüedad'], correcta: 1,
            bien: 'Correcto. El determinismo asegura que con la misma entrada se obtiene la misma salida.',
            mal: 'Si hay ambigüedad o azar, la salida puede cambiar; eso rompe el determinismo.', objetivo: 'o2' }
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
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarAlgoritmo,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Piensas como un programador: primero el plan, luego el código.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
