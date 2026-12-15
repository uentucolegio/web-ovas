/* =========================================================
   OVA Diseño y usabilidad · Familia Laboratorio de código
   (Diseño de Interfaces, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/bucles-iterativos/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-principios-diseno-usabilidad-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                 // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['factores', 'principios', 'reglas', 'uiux'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, retro, registrar } = ova;

    /* =====================================================
       3.1 FACTORES: funcionalidad, usabilidad y estética
       ===================================================== */
    const abiertosF = new Set();
    function tocarFactor(boton) {
        boton.classList.add('abierto');
        abiertosF.add(+boton.dataset.f);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosF.size === 3) descubrir('factores', boton);
    }

    /* =====================================================
       3.3 PRINCIPIOS: cuatro principios tocables
       ===================================================== */
    const abiertosP = new Set();
    function tocarPrincipio(boton) {
        boton.classList.add('abierto');
        abiertosP.add(+boton.dataset.p);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosP.size === 4) descubrir('principios', boton);
    }

    /* =====================================================
       3.4 REGLAS: cinco reglas de usabilidad
       ===================================================== */
    const marcadasR = new Set();
    function marcarRegla(boton) {
        boton.classList.add('marcada');
        marcadasR.add(+boton.dataset.r);
        if (marcadasR.size === 5) descubrir('reglas', boton);
    }

    /* =====================================================
       3.5 UI vs UX: comparador
       ===================================================== */
    const UIUX = [
        { txt: '<b>UI · Interfaz de Usuario.</b> La parte <b>visual e interactiva</b> del producto: botones, colores, tipografías, iconos, menús y pantallas. <b>Es lo que ves y tocas.</b>' },
        { txt: '<b>UX · Experiencia de Usuario.</b> Cómo se <b>siente</b> la persona antes, durante y después de usar el producto: ¿fue fácil?, ¿encontró lo que buscaba?, ¿se sintió frustrado o satisfecho?, ¿volvería? <b>Es lo que sientes cuando usas la interfaz.</b>' }
    ];
    const abiertosU = new Set();
    function verUiUx(boton) {
        $$('.mar-tags [data-uiux]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-uiux-panel]');
        panel.innerHTML = UIUX[+boton.dataset.uiux].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosU.add(+boton.dataset.uiux);
        if (abiertosU.size === UIUX.length) descubrir('uiux', boton);
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: recuerda los cuatro principios del UI, las reglas de usabilidad y la diferencia entre lo que se ve (UI) y lo que se siente (UX).`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es el diseño?',
            opciones: ['Es simplemente hacer que algo se vea bonito o elegante.', 'Es el acto de dibujar en papel o usar herramientas como Paint.', 'Es un proceso para resolver problemas y ayudar a que las cosas funcionen mejor para las personas.', 'Todas las respuestas anteriores son correctas.'], correcta: 2,
            bien: 'El diseño es un proceso de resolución de problemas.',
            mal: 'El arte hace preguntas; el diseño da respuestas útiles para otros.', objetivo: 'o1' },
        { pregunta: '¿Un buen diseño es equilibrado cuando tienes 3 factores, indique cuáles son?',
            opciones: ['Precio, rapidez y marca.', 'Funcionalidad, Usabilidad y Estética.', 'Color, brillo y tamaño de letra.', 'Ninguna de las anteriores.'], correcta: 1,
            bien: 'Usabilidad, Estética, Funcionalidad.',
            mal: 'Piensa en qué le sirve a quien usa el producto: que funcione, que sea fácil de usar y que se vea bien.', objetivo: 'o1' },
        { pregunta: '¿Qué es el Diseño de Interfaces de Usuario (UI)?',
            opciones: ['Es el proceso de escribir el código Backend y gestionar las bases de datos para que una aplicación funcione sin errores en el servidor.', 'Es la creación de los elementos visuales e interactivos de un producto digital (botones, colores, tipografía) para que el usuario pueda navegar de forma intuitiva.', 'Se refiere al diseño de los componentes físicos de un dispositivo, como los circuitos internos, la batería y la carcasa de un teléfono.', 'Es una estrategia de ventas que consiste en analizar el comportamiento de compra del cliente para decidir el precio final de un producto.'], correcta: 1,
            bien: 'Es la creación de los elementos visuales e interactivos de un producto digital (botones, colores, tipografía) para que el usuario pueda navegar de forma intuitiva.',
            mal: 'El UI es lo que ves y tocas: la parte visual e interactiva del producto.', objetivo: 'o2' },
        { pregunta: '¿Cuándo decimos que una aplicación o sitio web tiene buena "Usabilidad"?',
            opciones: ['Cuando tiene colores muy brillantes y muchas imágenes bonitas.', 'Cuando es fácil de usar y el usuario puede hacer lo que necesita rápidamente y sin confundirse.', 'Cuando la aplicación es muy cara y difícil de descargar.', 'Cuando solo los expertos en computación pueden entender cómo funciona.'], correcta: 1,
            bien: 'Cuando es fácil de usar y el usuario puede hacer lo que necesita rápidamente y sin confundirse.',
            mal: 'La usabilidad mide qué tan fácil es aprender, realizar tareas y evitar errores.', objetivo: 'o4' },
        { pregunta: 'En un cajero automático que pide diez pasos seguidos y nunca indica en cuál vas, ¿qué regla de usabilidad se está rompiendo?',
            opciones: ['La interfaz debe ser fácil de entender.', 'El usuario debe saber dónde está.', 'Los errores deben prevenirse o explicarse.', 'La interfaz debe ayudar, no confundir.'], correcta: 1,
            bien: 'Sin un indicador de progreso («Paso 2 de 4») el usuario no sabe dónde está.',
            mal: 'Piensa en qué le falta a la persona para ubicarse dentro del proceso.', objetivo: 'o5' },
        { pregunta: '¿Cuál sería la diferencia entre UI y UX?',
            opciones: ['El UI es el precio del regalo y el UX es el tamaño de la caja.', 'No hay diferencia, ambas palabras significan exactamente lo mismo.', 'El UI es el nombre de la tienda y el UX es la factura de compra.', 'El UI es el envoltorio y el lazo que decoran el regalo, mientras que el UX es la alegría que siente la persona al abrirlo y usarlo.'], correcta: 3,
            bien: 'El UI es el envoltorio y el lazo que decoran el regalo, mientras que el UX es la alegría que siente la persona al abrirlo y usarlo.',
            mal: 'El UI es lo que ves y tocas; el UX es lo que sientes al usarlo.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.f !== undefined) return tocarFactor(b);
        if (b.dataset.p !== undefined) return tocarPrincipio(b);
        if (b.dataset.r !== undefined) return marcarRegla(b);
        if (b.dataset.uiux !== undefined) return verUiUx(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.mini-ui > *', slide), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .4, stagger: .12, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya miras las interfaces con ojos de diseñador.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
