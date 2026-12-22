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
       DESCUBRIMIENTOS: al terminar de explorar aparece una pregunta
       breve en la misma lámina; el XP llega al responderla bien.
       La primera opción es la correcta (se mezclan al mostrarlas).
       ===================================================== */
    const COMPRUEBA = {
        factores: { p: 'Una app de notas hace todo lo que promete, pero nadie encuentra cómo crear una nota. ¿Qué factor le falta?', ops: [
            ['Usabilidad', 'La app sirve, pero no es fácil de usar.'],
            ['Funcionalidad', 'La app sí hace lo que promete. El problema aparece al intentar usarla.'],
            ['Estética', 'No se dice que se vea mal. El problema aparece al intentar usarla.']] },
        principios: { p: 'Un botón grande y a la vista tiene un ícono raro, y nadie sabe qué hace. ¿Qué principio falla?', ops: [
            ['Claridad', 'El usuario no debería adivinar qué hace un botón.'],
            ['Visibilidad', 'El botón sí está a la vista. Lo que falta es que se entienda.'],
            ['Retroalimentación', 'La retroalimentación llega después de tocarlo. Aquí la duda es anterior.']] },
        uiux: { p: '«Pedí la cita en dos minutos y sin enredos; volvería a usarla». ¿De qué habla esta persona?', ops: [
            ['De la UX', 'Cuenta cómo se sintió con todo el proceso.'],
            ['De la UI', 'La UI es lo que se ve y se toca, como botones y colores. Esta persona cuenta cómo le fue.']] }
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
       3.1 FACTORES: funcionalidad, usabilidad y estética
       ===================================================== */
    const abiertosF = new Set();
    function tocarFactor(boton) {
        boton.classList.add('abierto');
        abiertosF.add(+boton.dataset.f);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosF.size === 3) preguntar('factores');
    }

    /* =====================================================
       3.3 PRINCIPIOS: cuatro principios tocables
       ===================================================== */
    const abiertosP = new Set();
    function tocarPrincipio(boton) {
        boton.classList.add('abierto');
        abiertosP.add(+boton.dataset.p);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosP.size === 4) preguntar('principios');
    }

    /* =====================================================
       3.4 REGLAS: relacionar cada ejemplo con su regla
       ===================================================== */
    // Cada ejemplo cumple una regla (r). La última no necesita pista: solo queda una.
    const EJEMPLOS = [
        { r: 3, t: 'El botón «Atrás» siempre devuelve a la pantalla anterior, en todas las secciones.', pista: 'fíjate en que el botón hace lo mismo siempre.' },
        { r: 1, t: 'Arriba se lee «Paso 2 de 4: datos de entrega».', pista: 'piensa en qué le informa ese texto a la persona.' },
        { r: 2, t: 'Si escribes mal el correo, un mensaje dice: «Falta el símbolo @».', pista: 'piensa en qué pasó antes de que saliera el mensaje.' },
        { r: 0, t: 'El botón dice «Pagar factura» y no «Ejecutar proceso 12».', pista: 'fíjate en las palabras del botón.' },
        { r: 4, t: 'Un formulario largo trae un botón de ayuda y un ejemplo de cómo llenar cada dato.', pista: 'busca la regla que falta por marcar.' }
    ];
    let ejemplo = 0;
    function pintarEjemplo() {
        $('[data-regla-ejemplo]').innerHTML = ejemplo < EJEMPLOS.length ? `<b>Ejemplo ${ejemplo + 1} de ${EJEMPLOS.length}:</b> ${EJEMPLOS[ejemplo].t}` : '<b>¡Listo!</b> Relacionaste las cinco reglas con su ejemplo.';
    }
    function marcarRegla(boton) {
        if (ejemplo >= EJEMPLOS.length || boton.classList.contains('marcada')) return;
        const e = EJEMPLOS[ejemplo], aviso = $('[data-regla-retro]');
        if (+boton.dataset.r !== e.r) {
            aviso.innerHTML = `${I('circle-help')} <b>Todavía no.</b> Pista: ${e.pista}`;
            return;
        }
        boton.classList.add('marcada');
        aviso.innerHTML = `${I('circle-check')} <b>Correcto.</b> Ese ejemplo cumple la regla «${boton.textContent.trim()}».`;
        ejemplo++;
        pintarEjemplo();
        if (ejemplo === EJEMPLOS.length) descubrir('reglas', boton);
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
        if (abiertosU.size === UIUX.length) preguntar('uiux');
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
       EVALUACIÓN: las preguntas del original, más una de principios y una de buenas prácticas.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es el diseño?',
            opciones: ['Es simplemente hacer que algo se vea bonito o elegante.', 'Es el acto de dibujar en papel o usar herramientas como Paint.', 'Es un proceso para resolver problemas y ayudar a que las cosas funcionen mejor para las personas.', 'Todas las respuestas anteriores son correctas.'], correcta: 2,
            bien: 'El diseño es un proceso de resolución de problemas.',
            mal: 'El arte hace preguntas; el diseño da respuestas útiles para otros.', objetivo: 'o1' },
        { pregunta: 'Un buen diseño equilibra tres factores. ¿Cuáles son?',
            opciones: ['Precio, rapidez y marca.', 'Funcionalidad, Usabilidad y Estética.', 'Color, brillo y tamaño de letra.', 'Ninguna de las anteriores.'], correcta: 1,
            bien: 'Debe servir para lo que fue creado (funcionalidad), ser fácil de usar (usabilidad) y ser agradable a la vista (estética).',
            mal: 'Piensa en qué le sirve a quien usa el producto: que funcione, que sea fácil de usar y que se vea bien.', objetivo: 'o1' },
        { pregunta: '¿Qué es el Diseño de Interfaces de Usuario (UI)?',
            opciones: ['Es el proceso de escribir el código Backend y gestionar las bases de datos para que una aplicación funcione sin errores en el servidor.', 'Es la creación de los elementos visuales e interactivos de un producto digital (botones, colores, tipografía) para que el usuario pueda navegar de forma intuitiva.', 'Se refiere al diseño de los componentes físicos de un dispositivo, como los circuitos internos, la batería y la carcasa de un teléfono.', 'Es una estrategia de ventas que consiste en analizar el comportamiento de compra del cliente para decidir el precio final de un producto.'], correcta: 1,
            bien: 'Es la creación de los elementos visuales e interactivos de un producto digital (botones, colores, tipografía) para que el usuario pueda navegar de forma intuitiva.',
            mal: 'El UI es lo que ves y tocas: la parte visual e interactiva del producto.', objetivo: 'o1' },
        { pregunta: '¿Cuándo decimos que una aplicación o sitio web tiene buena "Usabilidad"?',
            opciones: ['Cuando tiene colores muy brillantes y muchas imágenes bonitas.', 'Cuando es fácil de usar y el usuario puede hacer lo que necesita rápidamente y sin confundirse.', 'Cuando la aplicación es muy cara y difícil de descargar.', 'Cuando solo los expertos en computación pueden entender cómo funciona.'], correcta: 1,
            bien: 'Cuando es fácil de usar y el usuario puede hacer lo que necesita rápidamente y sin confundirse.',
            mal: 'La usabilidad mide qué tan fácil es aprender, realizar tareas y evitar errores.', objetivo: 'o1' },
        { pregunta: 'En un cajero automático que pide diez pasos seguidos y nunca indica en cuál vas, ¿qué regla de usabilidad se está rompiendo?',
            opciones: ['La interfaz debe ser fácil de entender.', 'El usuario debe saber dónde está.', 'Los errores deben prevenirse o explicarse.', 'La interfaz debe ayudar, no confundir.'], correcta: 1,
            bien: 'Sin un indicador de progreso («Paso 2 de 4») el usuario no sabe dónde está.',
            mal: 'Piensa en qué le falta a la persona para ubicarse dentro del proceso.', objetivo: 'o5' },
        { pregunta: '¿Cuál sería la diferencia entre UI y UX?',
            opciones: ['El UI es el precio del regalo y el UX es el tamaño de la caja.', 'No hay diferencia, ambas palabras significan exactamente lo mismo.', 'El UI es el nombre de la tienda y el UX es la factura de compra.', 'El UI es el envoltorio y el lazo que decoran el regalo, mientras que el UX es la alegría que siente la persona al abrirlo y usarlo.'], correcta: 3,
            bien: 'El UI es el envoltorio y el lazo que decoran el regalo, mientras que el UX es la alegría que siente la persona al abrirlo y usarlo.',
            mal: 'El UI es lo que ves y tocas; el UX es lo que sientes al usarlo.', objetivo: 'o3' },
        { pregunta: 'En una app de domicilios presionas «Pedir» y no aparece ningún mensaje ni indicador de carga. ¿Qué principio del diseño UI falla?',
            opciones: ['Simplicidad.', 'Retroalimentación.', 'Visibilidad.', 'Claridad.'], correcta: 1,
            bien: 'La interfaz debe responder a cada acción: un mensaje, un cambio de color o un indicador de carga.',
            mal: 'El botón se ve y se entiende. Lo que falta es una respuesta después de presionarlo.', objetivo: 'o2' },
        { pregunta: '¿Cuál de estas es una buena práctica en un formulario de registro?',
            opciones: ['Borrar todos los datos cuando hay un error.', 'Cambiar de lugar el botón «Continuar» en cada paso.', 'Decir junto al campo qué dato falta y cómo corregirlo.', 'Poner las instrucciones en letra muy pequeña para ahorrar espacio.'], correcta: 2,
            bien: 'Los errores deben explicarse donde ocurren, para que la persona pueda corregirlos sin empezar de nuevo.',
            mal: 'Piensa cuál opción ayuda a la persona a terminar el registro sin confundirse.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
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
        alIniciar: pintarEjemplo,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya miras las interfaces con ojos de diseñador.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
