/* =========================================================
   OVA Guía de estilos
   Familia Laboratorio de código (Diseño de Interfaces, unidad 2).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-2-2-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 140,                 // 3 misiones (30 + 40 + 30) + 4 descubrimientos × 10
        descubrimientos: ['elementos', 'colores', 'regla', 'iconos'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       3.1 Elementos de la guía (tocables)
       ===================================================== */
    const abiertosE = new Set();
    function tocarElem(boton) {
        boton.classList.add('abierto');
        abiertosE.add(+boton.dataset.e);
        if (MOVIMIENTO) registrar(gsap.from($('span', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosE.size === 5) descubrir('elementos', boton);
    }

    /* =====================================================
       3.2 Psicología del color (tocable)
       ===================================================== */
    const abiertosC = new Set();
    function tocarColor(boton) {
        boton.classList.add('abierto');
        abiertosC.add(+boton.dataset.c);
        if (MOVIMIENTO) registrar(gsap.from($('em', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosC.size === 3) descubrir('colores', boton);
    }

    /* =====================================================
       3.3 Regla 60-30-10 (segmentos tocables + panel)
       ===================================================== */
    const REGLA = [
        { txt: '<b>60% Dominante</b> — suele ser el fondo (blanco, gris claro o modo oscuro).' },
        { txt: '<b>30% Secundario</b> — da soporte y estructura (barras de navegación, tarjetas).' },
        { txt: '<b>10% De acento</b> — el llamativo para lo que queremos que el usuario toque (botones).' }
    ];
    const abiertosR = new Set();
    function tocarSeg(boton) {
        $$('.regla-barra .seg').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-regla-info]');
        panel.innerHTML = REGLA[+boton.dataset.r].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosR.add(+boton.dataset.r);
        if (abiertosR.size === 3) descubrir('regla', boton);
    }

    /* =====================================================
       3.6 Iconografía: comparador (tocable)
       ===================================================== */
    const abiertosI = new Set();
    function tocarIcono(boton) {
        boton.classList.add('visto');
        abiertosI.add(+boton.dataset.i);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosI.size === 2) descubrir('iconos', boton);
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: la función importa más que la estética.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal de una guía de estilo en un producto digital?',
            opciones: ['Decorar la interfaz con muchos colores', 'Definir reglas para mantener consistencia en el diseño', 'Hacer que cada diseñador aporte su propio estilo', 'Reducir el tiempo de programación únicamente'], correcta: 1,
            bien: 'Exacto. La guía de estilo asegura que todo el producto tenga coherencia visual y funcional, sin importar quién lo diseñe o desarrolle.',
            mal: 'B es la respuesta correcta. Justamente evita que cada uno haga algo diferente y asegura que el producto no sea solo una decoración, sino un sistema organizado.', objetivo: 'o1' },
        { pregunta: 'Según la regla 60-30-10, ¿qué representa el 10% del color en una interfaz?',
            opciones: ['El color de fondo', 'El color secundario', 'El color de acento', 'El color del texto principal'], correcta: 2,
            bien: 'Muy bien. El 10% se usa para destacar elementos importantes como botones de acción.',
            mal: 'C es la respuesta correcta (color de acento). El 60% es el dominante (fondo) y el 30% el secundario.', objetivo: 'o2' },
        { pregunta: '¿Por qué se recomienda usar tipografías Sans-serif en interfaces digitales?',
            opciones: ['Porque son más decorativas', 'Porque son más económicas', 'Porque son más legibles en pantalla', 'Porque ocupan menos espacio'], correcta: 2,
            bien: 'Correcto. Las fuentes Sans-serif son más limpias y fáciles de leer en pantallas digitales.',
            mal: 'C es la respuesta correcta. No se busca decoración, sino claridad y legibilidad en los píxeles de la pantalla.', objetivo: 'o3' },
        { pregunta: '¿Qué significa la jerarquía visual en el uso de tipografías?',
            opciones: ['Usar muchos colores en el texto', 'Organizar el contenido según importancia visual', 'Escribir todo en mayúsculas', 'Usar una sola fuente en todo el diseño'], correcta: 1,
            bien: 'Exacto. La jerarquía ayuda a que el usuario sepa qué leer primero, segundo y tercero.',
            mal: 'B es la respuesta correcta. La jerarquía se define por el peso y tamaño para organizar la información, no solo por colores o mayúsculas.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la regla principal al diseñar iconos en una app?',
            opciones: ['Que sean muy artísticos', 'Que tengan muchos colores', 'Que su función sea clara para el usuario', 'Que todos sean diferentes'], correcta: 2,
            bien: 'Perfecto. Lo más importante es que el usuario entienda el icono sin pensar demasiado.',
            mal: 'C es la respuesta correcta. El arte no debe sacrificar la claridad; la consistencia y la función son lo primordial.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.closest('[data-elementos]')) return tocarElem(b);
        if (b.closest('[data-colores]')) return tocarColor(b);
        if (b.classList.contains('seg')) return tocarSeg(b);
        if (b.closest('[data-iconos-tocar]')) return tocarIcono(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.muestra-fila', slide), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .4, stagger: .18, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas en sistemas de diseño, no en pantallas sueltas.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
