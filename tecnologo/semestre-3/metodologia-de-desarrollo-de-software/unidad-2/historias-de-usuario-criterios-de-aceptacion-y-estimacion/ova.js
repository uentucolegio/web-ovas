/* =========================================================
   OVA Historias de usuario, criterios de aceptación y estimación
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-historias-de-usuario-criterios-de-aceptacion-y-estimacion-v1',
        xpMax: 180,
        descubrimientos: ['tresc', 'invest', 'division', 'criterios', 'poker', 'capacidad'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- 3.1 Las tres C ---------- */
    const TRESC = {
        card: {
            ico: 'sticky-note',
            etq: 'Actor + Capacidad + Valor',
            nombre: 'Tarjeta (Card)',
            texto: 'Conserva la intención breve sin imponer tecnología. <b>Ejemplo:</b> «Como <b>estudiante autorizado</b>, quiero <b>consultar equipos disponibles por sede y fecha</b>, para <b>evitar desplazamientos innecesarios</b>».'
        },
        conv: {
            ico: 'message-circle',
            etq: 'Diálogo para reducir supuestos',
            nombre: 'Conversación (Conversation)',
            texto: 'Aclara reglas, excepciones y restricciones con el usuario: qué se entiende por equipo disponible, qué ocurre si está en mantenimiento y cómo mostrar fechas sin inventario.'
        },
        conf: {
            ico: 'circle-check',
            etq: 'Evidencia comprobable del resultado',
            nombre: 'Confirmación (Confirmation)',
            texto: 'Define los criterios de aceptación que permiten comprobar objetivamente si la funcionalidad construida satisface lo acordado.'
        }
    };
    const c3Vistas = new Set(['card']);

    function seleccionarC3(id, boton) {
        const d = TRESC[id];
        if (!d) return;
        c3Vistas.add(id);
        $$('[data-tresc] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.c3 === id);
            if (c3Vistas.has(b.dataset.c3)) b.classList.add('visto');
        });
        $('[data-c3-icono]').innerHTML = I(d.ico);
        $('[data-c3-capa]').textContent = `C ${c3Vistas.size} de 3 · ${d.etq}`;
        $('[data-c3-nombre]').textContent = d.nombre;
        $('[data-c3-texto]').innerHTML = d.texto;
        if (c3Vistas.size === 3) descubrir('tresc', boton);
    }

    /* ---------- 3.2 Criterios INVEST ---------- */
    const INVEST = {
        i: { ico: 'blocks', etq: 'I – Independiente', nombre: 'Independiente', texto: 'Reduce dependencias innecesarias entre historias e identifica con claridad las que no se pueden eliminar para poder priorizar y entregar sin bloqueos.' },
        n: { ico: 'message-circle', etq: 'N – Negociable', nombre: 'Negociable', texto: 'No es un contrato cerrado de implementación: permite acordar detalles de diseño y reglas durante la conversación entre usuarios y equipo técnico.' },
        v: { ico: 'trending-up', etq: 'V – Valiosa', nombre: 'Valiosa', texto: 'Expresa un beneficio reconocible para el usuario o los interesados, evitando historias puramente internas sin conexión con el valor.' },
        e: { ico: 'scale', etq: 'E – Estimable', nombre: 'Estimable', texto: 'El equipo comprende el trabajo lo suficiente como para dimensionar su tamaño relativo o detectar qué necesita investigar antes.' },
        s: { ico: 'sliders-horizontal', etq: 'S – Pequeña (Small)', nombre: 'Pequeña (Small)', texto: 'Se divide para que pueda completarse y verificarse dentro de un intervalo razonable del Sprint sin quedarse a medias.' },
        t: { ico: 'badge-check', etq: 'T – Verificable (Testable)', nombre: 'Verificable (Testable)', texto: 'Permite definir condiciones observables y pruebas concretas para comprobar si el resultado cumple lo acordado.' }
    };
    const invVistos = new Set(['i']);

    function seleccionarInvest(id, boton) {
        const d = INVEST[id];
        if (!d) return;
        invVistos.add(id);
        $$('[data-invest] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.inv === id);
            if (invVistos.has(b.dataset.inv)) b.classList.add('visto');
        });
        $('[data-inv-icono]').innerHTML = I(d.ico);
        $('[data-inv-capa]').textContent = `Criterio ${invVistos.size} de 6 · ${d.etq}`;
        $('[data-inv-nombre]').textContent = d.nombre;
        $('[data-inv-texto]').textContent = d.texto;
        if (invVistos.size === 6) descubrir('invest', boton);
    }

    /* ---------- 3.3 División vertical vs. horizontal ---------- */
    let vioHoriz = false;

    function seleccionarDivision(tipo, boton) {
        const esVert = tipo === 'vert';
        if (!esVert) vioHoriz = true;
        $$('[data-div]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.div === tipo)));
        $('[data-div-cards]').innerHTML = esVert
            ? `<div class="plan-card ok"><b>Historia 1 · Consultar</b><p>Interfaz + datos + prueba. El estudiante consulta disponibilidad y elige un equipo.</p></div>
               <div class="plan-card ok"><b>Historia 2 · Solicitar</b><p>Interfaz + reglas + prueba. Permite solicitar un equipo disponible evitando solapamientos.</p></div>
               <div class="plan-card ok"><b>Historia 3 · Seguimiento</b><p>Interfaz + estado + prueba. Permite consultar el estado actual de una solicitud.</p></div>`
            : `<div class="plan-card alerta"><b>Capa 1 · Base de datos</b><p>Solo tablas y esquemas. Ningún usuario puede probar o usar todavía un préstamo.</p></div>
               <div class="plan-card alerta"><b>Capa 2 · Servicios / API</b><p>Endpoints aislados sin interfaz ni flujo completo verificable por estudiantes.</p></div>
               <div class="plan-card alerta"><b>Capa 3 · Interfaz visual</b><p>Pantallas conectadas al final; los errores de integración aparecen tarde.</p></div>`;
        $('[data-div-nota]').innerHTML = esVert
            ? `${I('sparkles')} <b>Historia vs. Tareas:</b> las tareas (crear endpoint, validar solapamiento, guardar y probar) describen el trabajo técnico necesario para producir la historia; no la reemplazan.`
            : `${I('triangle-alert')} <b>Límite del corte horizontal:</b> sirve para organizar tareas internas, pero ninguna capa aislada garantiza valor observable para el usuario.`;
        if (vioHoriz) descubrir('division', boton);
    }

    /* ---------- 3.4 Escenarios Dado-Cuando-Entonces ---------- */
    const ESCENARIOS = {
        val: {
            ico: 'circle-check',
            etq: 'Flujo normal',
            nombre: 'Solicitud válida',
            texto: '<b>Dado</b> un estudiante autorizado y un equipo disponible, <b>cuando</b> solicita el equipo para una fecha permitida, <b>entonces</b> se registra una solicitud pendiente y se muestra su identificador.'
        },
        ocup: {
            ico: 'ban',
            etq: 'Escenario alternativo (regla de negocio)',
            nombre: 'Equipo no disponible',
            texto: '<b>Dado</b> un equipo ya reservado para el horario elegido, <b>cuando</b> se intenta solicitarlo, <b>entonces</b> se rechaza la operación y no se crea una solicitud.'
        },
        fech: {
            ico: 'calendar-days',
            etq: 'Escenario de error',
            nombre: 'Fecha inválida',
            texto: '<b>Dada</b> una fecha pasada, <b>cuando</b> se envía el formulario, <b>entonces</b> se informa el error de manera clara y no se registra la solicitud.'
        }
    };
    const escVistos = new Set(['val']);

    function seleccionarEscenario(id, boton) {
        const d = ESCENARIOS[id];
        if (!d) return;
        escVistos.add(id);
        $$('[data-esc]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.esc === id));
            if (escVistos.has(b.dataset.esc)) b.classList.add('visto');
        });
        $('[data-esc-icono]').innerHTML = I(d.ico);
        $('[data-esc-capa]').textContent = `Escenario ${escVistos.size} de 3 · ${d.etq}`;
        $('[data-esc-nombre]').textContent = d.nombre;
        $('[data-esc-texto]').innerHTML = d.texto;
        if (escVistos.size === 3) descubrir('criterios', boton);
    }

    /* ---------- 3.5 Pasos de Planning Poker ---------- */
    const POKER = {
        p1: { ico: 'book-open', nombre: 'Comprender valor y criterios', texto: 'El Product Owner explica el valor esperado y los criterios de aceptación de la historia; el equipo aclara dudas técnicas o de negocio antes de estimar.' },
        p2: { ico: 'hand', nombre: 'Elegir en forma independiente', texto: 'Cada Developer elige su carta en silencio según esfuerzo, complejidad e incertidumbre, evitando sesgos por la opinión del primero que hable.' },
        p3: { ico: 'sparkles', nombre: 'Revelar simultáneamente', texto: 'Todos muestran sus estimaciones al mismo tiempo para hacer visibles las coincidencias y las discrepancias reales.' },
        p4: { ico: 'message-circle', nombre: 'Conversar diferencias y supuestos', texto: 'Quienes eligieron valores extremos explican sus supuestos, riesgos ocultos o dependencias, aclarando criterios que faltaban.' },
        p5: { ico: 'refresh-cw', nombre: 'Reestimar, dividir o investigar', texto: 'Tras conversar, se acuerda una estimación razonable. Si el número sigue siendo alto (como 13), suele indicar que conviene dividir o investigar la historia.' }
    };
    const pkVistos = new Set(['p1']);

    function seleccionarPoker(id, boton) {
        const d = POKER[id];
        if (!d) return;
        pkVistos.add(id);
        $$('[data-poker] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pk === id);
            if (pkVistos.has(b.dataset.pk)) b.classList.add('visto');
        });
        $('[data-pk-icono]').innerHTML = I(d.ico);
        $('[data-pk-capa]').textContent = `Paso ${pkVistos.size} de 5 · Dinámica colaborativa`;
        $('[data-pk-nombre]').textContent = d.nombre;
        $('[data-pk-texto]').textContent = d.texto;
        if (pkVistos.size === 5) descubrir('poker', boton);
    }

    /* ---------- 3.6 Simulador de capacidad del Sprint ---------- */
    function alternarHU(boton) {
        const activo = boton.getAttribute('aria-pressed') === 'true';
        boton.setAttribute('aria-pressed', String(!activo));

        const elegidas = $$('[data-hus] button[aria-pressed="true"]');
        const total = elegidas.reduce((acc, b) => acc + Number(b.dataset.pts), 0);
        const ids = elegidas.map(b => b.dataset.hu);

        $('[data-cap-etq]').textContent = `Selección actual: ${total} / 11 puntos promedio`;

        if (total === 0) {
            $('[data-cap-icono]').innerHTML = I('calculator');
            $('[data-cap-titulo]').textContent = 'Arma la selección inicial del Sprint';
            $('[data-cap-texto]').textContent = 'Toca las historias ordenadas por valor (MoSCoW, riesgo y dependencias) hasta ajustar una carga coherente con el promedio histórico de 11 puntos.';
        } else if (total > 11) {
            $('[data-cap-icono]').innerHTML = I('triangle-alert');
            $('[data-cap-titulo]').textContent = `Excede la capacidad promedio (${total} pts)`;
            $('[data-cap-texto]').textContent = 'Superar el promedio de 11 puntos eleva el riesgo de dejar historias incompletas sin cumplir la DoD. Quita o divide alguna historia.';
        } else if (ids.includes('hu1') && ids.includes('hu2') && ids.includes('hu3') && total === 11) {
            $('[data-cap-icono]').innerHTML = I('circle-check');
            $('[data-cap-titulo]').textContent = '¡Selección inicial coherente (11 puntos)!';
            $('[data-cap-texto]').textContent = 'HU01 (3) + HU02 (5) + HU03 (3) suman 11 puntos y sostienen un objetivo claro: consultar disponibilidad, solicitar equipo y seguir el estado.';
            descubrir('capacidad', boton);
        } else {
            $('[data-cap-icono]').innerHTML = I('sliders-horizontal');
            $('[data-cap-titulo]').textContent = `Dentro de capacidad (${total} de 11 pts)`;
            $('[data-cap-texto]').textContent = 'Vas bien dentro del límite. Revisa si respetas el orden de prioridad (HU01, HU02, HU03) para sostener un objetivo de Sprint coherente.';
            if (total >= 8 && ids.includes('hu1') && ids.includes('hu2')) descubrir('capacidad', boton);
        }
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: 'Según la técnica de las tres C y los criterios INVEST, ¿por qué conviene mejorar la historia «Como usuario quiero un sistema de préstamos moderno y seguro»?',
            opciones: [
                'Porque el actor es genérico, el alcance es demasiado amplio y el beneficio no es verificable; debe dividirse y aclararse mediante conversación',
                'Porque Scrum prohíbe mencionar la palabra seguridad en el Product Backlog',
                'Porque le falta especificar el lenguaje de programación y el motor de base de datos',
                'Porque toda historia de usuario debe ocupar al menos dos páginas de especificación formal'
            ],
            correcta: 0,
            bien: 'Correcto: una historia útil define un actor claro, un beneficio reconocible y un tamaño pequeño que pueda verificarse.',
            mal: 'Revisa los criterios INVEST y el ejercicio de análisis: ¿qué problemas tiene ese enunciado?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué ventaja ofrece la división vertical de una épica frente a la división horizontal por capas técnicas?',
            opciones: [
                'Cada historia atraviesa las capas necesarias y entrega una capacidad pequeña comprobable de extremo a extremo por el usuario',
                'Elimina la necesidad de construir bases de datos o realizar pruebas técnicas',
                'Permite entregar primero toda la base de datos en el Sprint 1 y las pantallas al final del proyecto',
                'Convierte cada historia en una sola tarea técnica aislada'
            ],
            correcta: 0,
            bien: 'Exacto: la división vertical habilita retroalimentación temprana con valor observable, mientras que una capa técnica aislada no resuelve la necesidad del usuario.',
            mal: 'Recuerda el comparador horizontal vs. vertical: ¿cuál permite comprobar valor real desde la primera historia?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de los siguientes enunciados corresponde a un criterio de aceptación observable y verificable?',
            opciones: [
                'Dado un equipo reservado en ese horario, cuando se intenta solicitarlo, entonces se rechaza la operación y no se crea una solicitud',
                'El módulo de préstamos funciona bien y resulta intuitivo para los estudiantes',
                'El equipo redactó un informe de avances y subió los cambios al repositorio',
                'La aplicación debe construirse con arquitectura moderna y escalable'
            ],
            correcta: 0,
            bien: 'Muy bien: Dado–Cuando–Entonces especifica contexto, acción y resultado comprobable para diseñar pruebas.',
            mal: 'Evita frases subjetivas como «funciona bien» o «es intuitivo»; busca un comportamiento comprobable.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Cómo se diferencian un criterio de aceptación, un caso de prueba y la Definición de Hecho (DoD)?',
            opciones: [
                'El criterio define qué debe ocurrir en una historia, el caso de prueba cómo comprobarlo y la DoD el estándar común de calidad del incremento',
                'Son tres nombres distintos para la misma lista de tareas técnicas del desarrollador',
                'La DoD solo aplica a la historia 1 y los criterios de aceptación solo aplican a la retrospectiva',
                'Si se cumplen los criterios de aceptación, ya no hace falta verificar la DoD'
            ],
            correcta: 0,
            bien: 'Correcto: los tres conceptos se complementan en la verificación, pero no se sustituyen entre sí.',
            mal: 'Repasa la cadena Criterio → Prueba → DoD en la lámina 3.4.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Qué representan los puntos de historia en Planning Poker y qué práctica incorrecta debe evitarse?',
            opciones: [
                'Representan tamaño relativo (esfuerzo, complejidad e incertidumbre); no deben usarse como productividad individual ni para comparar equipos',
                'Son una equivalencia exacta y universal en horas hombre para calificar el rendimiento de cada desarrollador',
                'Son un requisito obligatorio de la Guía Scrum 2020 que reemplaza el objetivo del Sprint',
                'Indican únicamente cuántas pantallas visuales tiene una historia'
            ],
            correcta: 0,
            bien: 'Excelente: los puntos ayudan a conversar supuestos y dimensionar relativamente, nunca a medir personas ni comparar escalas distintas.',
            mal: 'Recuerda la advertencia de la lámina de Planning Poker sobre puntos de historia y velocidad.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Un equipo promedia 11 puntos por Sprint (10, 12 y 11). Con HU01=3, HU02=5, HU03=3 y HU04=5, ¿qué decisión de planificación es más acertada?',
            opciones: [
                'Analizar HU01, HU02 y HU03 (11 puntos) como selección inicial coherente y reducir la expectativa si surge una ausencia o dependencia sin resolver',
                'Seleccionar las cuatro historias (16 puntos) porque el promedio histórico garantiza que se completarán',
                'Ordenar el backlog únicamente de la historia más pequeña a la más grande sin considerar el valor',
                'Imponer la selección sin consultar la capacidad real de los Developers'
            ],
            correcta: 0,
            bien: 'Sobresaliente: el promedio histórico sirve como guía inicial junto con el valor, el objetivo del Sprint y la capacidad real del equipo.',
            mal: 'Revisa el simulador de capacidad: ¿cuánto suman HU01+HU02+HU03 y qué pasa cuando hay ausencias?',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.c3) seleccionarC3(b.dataset.c3, b);
        else if (b.dataset.inv) seleccionarInvest(b.dataset.inv, b);
        else if (b.dataset.div) seleccionarDivision(b.dataset.div, b);
        else if (b.dataset.esc) seleccionarEscenario(b.dataset.esc, b);
        else if (b.dataset.pk) seleccionarPoker(b.dataset.pk, b);
        else if (b.dataset.hu) alternarHU(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente dominio del refinamiento ágil! Redactas historias valiosas, criterios verificables y estimas con criterio.',
                medio: 'Muy buen avance. Repasa las láminas donde dudaste y vuelve a intentarlo para afianzar cada técnica.',
                bajo: 'Recorre de nuevo las tres C, INVEST, Dado–Cuando–Entonces y el simulador de capacidad para consolidar el tema.'
            }
        }
    });
})();
