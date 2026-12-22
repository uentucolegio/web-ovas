/* =========================================================
   OVA Brief, requerimientos y público objetivo
   Familia Laboratorio de código (Diseño de Interfaces, unidad 2).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-2-1-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                 // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['brief', 'reqs', 'preguntas', 'persona'],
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
        brief: { p: '«La app mostrará el menú, recibirá pedidos y avisará cuando estén listos». ¿A qué fila del brief pertenece?', ops: [
            ['¿Qué funcionalidades tiene?', 'Mostrar, recibir y avisar son funciones de la app.'],
            ['¿Para quién?', 'La frase no dice qué personas la usarán, sino qué hará la app.'],
            ['¿Qué problema soluciona?', 'La frase no cuenta la dificultad del usuario, sino qué hará la app.']] },
        reqs: { p: '«La app debe funcionar bien con poca señal de internet». ¿Qué tipo de requerimiento es?', ops: [
            ['No funcional', 'Describe cómo debe comportarse la app, no una acción.'],
            ['Funcional', 'Un requerimiento funcional es una acción, como «pagar» o «registrarse». Aquí se pide una cualidad.']] },
        preguntas: { p: 'Un cliente te dice: «Quiero una app llamativa». ¿Qué respondes primero?', ops: [
            ['«¿Qué apps te parecen llamativas y por qué?»', 'Con ejemplos concretos entiendes qué significa «llamativa» para ese cliente.'],
            ['«Listo, le pongo colores fuertes»', 'Estás asumiendo. «Llamativa» puede significar otra cosa para el cliente.'],
            ['«Mejor que sea sencilla»', 'Estás cambiando su idea sin saber qué necesita. Primero pregunta.']] },
        persona: { p: '¿Qué dato de Daniel justifica agregar recordatorios a la app?', ops: [
            ['Olvida fechas de entrega', 'El problema del User Persona dice qué debe resolver el diseño.'],
            ['Tiene 17 años', 'La edad orienta el estilo, pero no explica por qué necesita recordatorios.'],
            ['Le gusta el gaming', 'Sus intereses orientan el tono, pero no explican por qué necesita recordatorios.']] }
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
       Grupo tocable genérico: abre todas las fichas y descubre
       ===================================================== */
    function tocables(atributo, total, clave) {
        const abiertos = new Set();
        return boton => {
            boton.classList.add('abierto');
            abiertos.add(+boton.dataset[atributo]);
            if (MOVIMIENTO) {
                const p = $('p', boton) || $('.dice-pregunta', boton) || $('span:last-child', boton);
                if (p) registrar(gsap.from(p, { opacity: 0, y: 8, duration: .35 }));
            }
            if (abiertos.size === total) preguntar(clave);
        };
    }
    const tocarBrief = tocables('b', 4, 'brief');
    const tocarDice = tocables('d', 6, 'preguntas');
    const tocarDato = tocables('d', 6, 'persona');

    /* =====================================================
       3.2 REQUERIMIENTOS: funcional vs no funcional
       ===================================================== */
    const REQS = [
        { txt: '<b>Requerimientos funcionales:</b> las <b>acciones concretas</b> que la app puede realizar.<br><br><span class="req-chips"><i>Registro de usuarios</i><i>Inicio de sesión</i><i>Carrito de compras</i><i>Chat entre usuarios</i></span><br><b>Ejemplo (app de comida):</b> ver menú · hacer pedidos · pagar en línea.' },
        { txt: '<b>Requerimientos no funcionales:</b> describen la <b>calidad y comportamiento</b> del sistema.<br><br><span class="req-chips"><i>Rápido (&lt;2s)</i><i>Seguro (datos cifrados)</i><i>Fácil de usar</i><i>Compatible con celular</i></span><br><b>Ejemplo (app de comida):</b> fácil de usar · funciona en celular · carga rápida.' }
    ];
    const abiertosR = new Set();
    function verReq(boton) {
        $$('.mar-tags [data-req]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-req-panel]');
        panel.innerHTML = REQS[+boton.dataset.req].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosR.add(+boton.dataset.req);
        if (abiertosR.size === REQS.length) preguntar('reqs');
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: acción = funcional, cualidad = no funcional; primario = quien usa la app en su día a día.`;
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un cliente te contacta para desarrollar una plataforma web educativa. ¿Qué deberías hacer ANTES de empezar a programar la primera línea de código?',
            opciones: ['Diseñar el logotipo y elegir colores atractivos para impresionar rápido.', 'Construir un Brief para entender claramente qué necesita y por qué lo necesita.', 'Crear inmediatamente un prototipo funcional para avanzar rápido y ahorrar tiempo.', 'Programar las funcionalidades estándar que toda web tiene (como el login).'], correcta: 1,
            bien: 'El brief es el punto de partida: sin él estarías conduciendo sin destino.',
            mal: 'Antes de diseñar hay que entender el qué, por qué, para qué y para quién: eso es el brief.', objetivo: 'o1' },
        { pregunta: 'Imagina una aplicación de transporte tipo Uber. Identifica cuál de las siguientes opciones describe un «Requerimiento No Funcional».',
            opciones: ['El usuario primario (pasajero) debe poder pagar el viaje con tarjeta de crédito.', 'El conductor debe ver el destino en un mapa interactivo antes de arrancar.', 'La aplicación debe ser rápida y cargar los mapas en menos de 2 segundos.', 'Debe existir un gran botón rojo en la pantalla para cancelar el viaje en cualquier momento.'], correcta: 2,
            bien: 'Ser rápida y cargar en menos de 2 segundos es una cualidad del sistema: no funcional.',
            mal: 'Las otras tres son acciones que el sistema hace; la rapidez describe cómo debe ser.', objetivo: 'o2' },
        { pregunta: 'Durante una reunión, un cliente emocionado te dice: «¡Quiero que mi página web sea como Netflix, pero para vender zapatos!». ¿Cuál es tu mejor respuesta desde el enfoque de diseño e interpretación de necesidades?',
            opciones: ['«¿Quieres que mantengamos el mismo color rojo y fondo negro de Netflix para tu marca de zapatos?»', '«¡Perfecto! Copiaré el diseño estructural exacto de Netflix cambiando solo las portadas de series por fotos de zapatos.»', '«¿Qué es lo que más te gusta de Netflix? ¿Buscas un diseño de catálogo expansivo o un sistema muy inteligente de recomendaciones?»', '«Eso no tiene sentido. Netflix está diseñado para videos y streaming, no para vender productos físicos como zapatos.»'], correcta: 2,
            bien: 'Diseñar es hacer buenas preguntas: nunca asumas, siempre pregunta qué necesita realmente.',
            mal: 'Un buen diseñador traduce lo que el cliente dice en lo que realmente necesita, con preguntas.', objetivo: 'o3' },
        { pregunta: 'Estás diseñando una aplicación móvil para que adultos mayores lleven el control de sus medicinas diarias. ¿Por qué NO deberías basar el diseño únicamente en lo que a ti (como joven) te parece fácil e intuitivo?',
            opciones: ['Porque los lineamientos dicen que el diseño de interfaces modernas es estrictamente para jóvenes y startups.', 'Porque la regla de oro en el diseño UX es «tú no eres el usuario». Lo que para ti es obvio, para otro puede ser complejo.', 'Porque estadísticamente a los adultos mayores no les importa el diseño visual, solo gastar lo menos posible.', 'Porque por ley, todas las herramientas médicas deben ser aburridas, usar colores grises y texto pequeño.'], correcta: 1,
            bien: '«Tú no eres el usuario»: se diseña para alguien específico, no para todos ni para uno mismo.',
            mal: 'Recuerda la regla de oro del UX: diseñas para un público objetivo específico.', objetivo: 'o4' },
        { pregunta: 'Pensando en una plataforma de domicilios (como Rappi). ¿Quién representa al «Usuario Secundario» en esta dinámica?',
            opciones: ['El cliente ansioso que solicita la comida de su restaurante favorito.', 'El equipo de programadores, diseñadores y QA que mantienen viva la app.', 'El repartidor (motorizado/ciclista). Cuentan con necesidades de navegación y aceptación de viajes diferentes.', 'El dueño y los inversionistas de la compañía.'], correcta: 2,
            bien: 'El repartidor usa una versión adaptada de la app: navegación y aceptación de viajes.',
            mal: 'El cliente es el usuario primario; el secundario es quien también usa la app pero con otras necesidades.', objetivo: 'o5' },
        { pregunta: '¿Para qué sirve exactamente crear y aplicar la herramienta de diseño llamada «User Persona» en la concepción de tu proyecto?',
            opciones: ['Para buscar en redes sociales a una persona con esos intereses y enviarle publicidad agresiva y directa.', 'Para humanizar al segmento y tomar decisiones pensando en problemas, frustraciones y metas reales de una representación tangible.', 'Para darle más páginas al documento del Brief y justificarle al cliente que el equipo está trabajando e investigando mucho.', 'Para decorar las diapositivas del proyecto final con unas caras sonrientes y nombres creativos simplemente porque se ve moderno.'], correcta: 1,
            bien: 'El User Persona humaniza al segmento: decisiones centradas en problemas y metas reales.',
            mal: 'El User Persona evita diseñar para fantasmas: representa al usuario ideal con datos reales.', objetivo: 'o6' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.closest('[data-brief]')) return tocarBrief(b);
        if (b.dataset.req !== undefined) return verReq(b);
        if (b.closest('[data-dices]')) return tocarDice(b);
        if (b.closest('[data-persona]')) return tocarDato(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.brief-mini-fila', slide), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .4, stagger: .18, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas como un diseñador UX antes de escribir una línea de código.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
