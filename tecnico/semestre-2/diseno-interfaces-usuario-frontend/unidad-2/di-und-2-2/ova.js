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
       DESCUBRIMIENTOS: al terminar de explorar aparece una pregunta
       breve en la misma lámina; el XP llega al responderla bien.
       La primera opción es la correcta (se mezclan al mostrarlas).
       ===================================================== */
    const COMPRUEBA = {
        elementos: { p: 'El botón «Comprar» debe verse gris cuando no hay unidades. ¿En qué parte de la guía se define?', ops: [
            ['Botones', 'Ahí se documentan sus estados: normal, activo y deshabilitado.'],
            ['Íconos', 'Los íconos son los símbolos. Aquí cambia el estado de un botón.'],
            ['Espaciados', 'Los espaciados son márgenes y separaciones. Aquí cambia el estado de un botón.']] },
        colores: { p: 'Una cooperativa de ahorro quiere que su app transmita confianza y calma. ¿Qué color dominante le propones?', ops: [
            ['Azul', 'Se asocia con confianza, seguridad y calma.'],
            ['Rojo', 'El rojo comunica energía, urgencia o error: lo contrario de la calma.'],
            ['Verde', 'El verde se asocia más con crecimiento y éxito. Busca el de la confianza.']] },
        regla: { p: '¿Cómo repartes los colores en la app de una tienda?', ops: [
            ['Fondo 60%, menú 30%, botón «Comprar» 10%', 'El acento ocupa poco, y por eso el botón resalta.'],
            ['Botón «Comprar» 60%, fondo 30%, menú 10%', 'Si el acento ocupa casi todo, el botón deja de resaltar.'],
            ['Menú 60%, botón «Comprar» 30%, fondo 10%', 'El color dominante suele ser el del fondo, no el del menú.']] },
        iconos: { p: 'Tu app usa íconos de línea fina. ¿Cuál agregas para «Favoritos»?', ops: [
            ['Una estrella de línea fina', 'Mantiene el mismo grosor y estilo que los demás.'],
            ['Una estrella dorada en 3D', 'Llama la atención, pero parece de otra app.'],
            ['La foto de una estrella', 'Tiene un nivel de detalle distinto al resto de la familia.']] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (caja.dataset.lista) return;
        caja.dataset.lista = 'si';
        const ops = ova.mezclar(COMPRUEBA[id].ops.map((o, n) => `<button type="button" class="btn btn-suave" data-resp="${n}">${o[0]}</button>`));
        caja.innerHTML = `<p class="comprueba-p">${COMPRUEBA[id].p}</p><div class="comprueba-ops">${ops.join('')}</div><p class="comprueba-r"></p>`;
    }
    function responder(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.dataset.lista === 'resuelta') return;
        const n = +boton.dataset.resp, bien = n === 0;
        $$('[data-resp]', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(bien ? 'ok' : 'mal');
        $('.comprueba-r', caja).innerHTML = `${I(bien ? 'circle-check' : 'circle-help')} <b>${bien ? 'Correcto.' : 'Todavía no.'}</b> ${COMPRUEBA[id].ops[n][1]}`;
        if (bien) { caja.dataset.lista = 'resuelta'; descubrir(id, boton); }
    }

    /* =====================================================
       3.1 Elementos de la guía (tocables)
       ===================================================== */
    const abiertosE = new Set();
    function tocarElem(boton) {
        boton.classList.add('abierto');
        abiertosE.add(+boton.dataset.e);
        if (MOVIMIENTO) registrar(gsap.from($('span', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosE.size === 5) preguntar('elementos');
    }

    /* =====================================================
       3.2 Psicología del color (tocable)
       ===================================================== */
    const abiertosC = new Set();
    function tocarColor(boton) {
        boton.classList.add('abierto');
        abiertosC.add(+boton.dataset.c);
        if (MOVIMIENTO) registrar(gsap.from($('em', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosC.size === 3) preguntar('colores');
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
        if (abiertosR.size === 3) preguntar('regla');
    }

    /* =====================================================
       3.6 Iconografía: comparador (tocable)
       ===================================================== */
    const abiertosI = new Set();
    function tocarIcono(boton) {
        boton.classList.add('visto');
        abiertosI.add(+boton.dataset.i);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 6, duration: .3 }));
        if (abiertosI.size === 2) preguntar('iconos');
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
       EVALUACIÓN: las 5 preguntas del original, una de contraste y un caso de mini guía.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal de una guía de estilo en un producto digital?',
            opciones: ['Decorar la interfaz con muchos colores', 'Definir reglas para mantener consistencia en el diseño', 'Hacer que cada diseñador aporte su propio estilo', 'Reducir el tiempo de programación únicamente'], correcta: 1,
            bien: 'Exacto. La guía de estilo asegura que todo el producto tenga coherencia visual y funcional, sin importar quién lo diseñe o desarrolle.',
            mal: 'La guía evita que cada persona diseñe a su manera: reúne reglas comunes para todo el producto.', objetivo: 'o1' },
        { pregunta: 'Según la regla 60-30-10, ¿qué representa el 10% del color en una interfaz?',
            opciones: ['El color de fondo', 'El color secundario', 'El color de acento', 'El color del texto principal'], correcta: 2,
            bien: 'Muy bien. El 10% se usa para destacar elementos importantes como botones de acción.',
            mal: 'El 60% es el dominante (fondo) y el 30% el secundario. El 10% queda para lo que debe llamar la atención, como los botones.', objetivo: 'o2' },
        { pregunta: '¿Por qué se recomienda usar tipografías Sans-serif en interfaces digitales?',
            opciones: ['Porque son más decorativas', 'Porque son más económicas', 'Porque son más legibles en pantalla', 'Porque ocupan menos espacio'], correcta: 2,
            bien: 'Correcto. Las fuentes Sans-serif son más limpias y fáciles de leer en pantallas digitales.',
            mal: 'No se busca decoración, sino que el texto se lea con claridad en la pantalla.', objetivo: 'o3' },
        { pregunta: '¿Qué significa la jerarquía visual en el uso de tipografías?',
            opciones: ['Usar muchos colores en el texto', 'Organizar el contenido según importancia visual', 'Escribir todo en mayúsculas', 'Usar una sola fuente en todo el diseño'], correcta: 1,
            bien: 'Exacto. La jerarquía ayuda a que el usuario sepa qué leer primero, segundo y tercero.',
            mal: 'La jerarquía se define por el peso y tamaño para organizar la información, no solo por colores o mayúsculas.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la regla principal al diseñar iconos en una app?',
            opciones: ['Que sean muy artísticos', 'Que tengan muchos colores', 'Que su función sea clara para el usuario', 'Que todos sean diferentes'], correcta: 2,
            bien: 'Perfecto. Lo más importante es que el usuario entienda el icono sin pensar demasiado.',
            mal: 'El arte no debe sacrificar la claridad; la consistencia y la función son lo primordial.', objetivo: 'o1' },
        { pregunta: 'Vas a poner un texto normal en gris #999999 sobre fondo blanco: el contraste es de 2.85:1. ¿Qué haces?',
            opciones: ['Lo dejo: el gris claro se ve elegante.', 'Oscurezco el gris hasta llegar al menos a 4.5:1.', 'Lo dejo: 2.85:1 alcanza para cualquier texto.', 'Cambio la fuente por una Serif.'], correcta: 1,
            bien: 'El texto normal necesita 4.5:1 como mínimo. El gris #767676, con 4.54:1, ya cumple.',
            mal: 'Compara 2.85:1 con el mínimo que pide el nivel AA para un texto normal.', objetivo: 'o2' },
        { pregunta: 'Una cafetería te pide su mini guía de estilo. ¿Cuál propuesta es la más coherente?',
            opciones: ['Crema 60%, café 30% y naranja 10% en los botones; una fuente Sans-serif con tres tamaños; íconos de una sola familia.', 'Crema, café y naranja en partes iguales; una fuente distinta en cada pantalla; íconos de una sola familia.', 'Naranja 60%, café 30% y crema 10%; tres fuentes decorativas; íconos en 3D mezclados con íconos planos.', 'Crema 60%, café 30% y naranja 10% en los botones; todo el texto del mismo tamaño; íconos con grosores distintos.'], correcta: 0,
            bien: 'Reparte bien el color, ordena la lectura con tamaños y usa íconos de la misma familia.',
            mal: 'Revisa cada propuesta con tres preguntas: ¿sigue la regla 60-30-10?, ¿tiene jerarquía el texto?, ¿los íconos se parecen entre sí?', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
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
