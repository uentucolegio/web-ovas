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
    const { $, $$, I, descubrir, estado, mezclar, registrar } = ova;

    /* ---------- Comprobación breve: el descubrimiento se gana al responder bien ---------- */
    const COMPRUEBA = {
        tresc: {
            pregunta: 'Los Developers le preguntan a la bibliotecaria qué pasa cuando un equipo está en mantenimiento. ¿Qué C aplica?',
            correcta: 'Conversación', otras: ['Tarjeta', 'Confirmación'],
            bien: 'Correcto: dialogar aclara las reglas y excepciones que la tarjeta no detalla.',
            mal: 'En el caso, ¿se escribe la intención, se aclara una regla o se comprueba un resultado?'
        },
        invest: {
            pregunta: '«Como estudiante, quiero que la plataforma sea agradable». ¿Qué letra incumple con más claridad?',
            correcta: 'T: Verificable', otras: ['I: Independiente', 'N: Negociable'],
            bien: 'Correcto: «agradable» no describe un resultado observable, así que no hay una prueba que lo confirme.',
            mal: 'Intenta escribir una prueba para «agradable». ¿Qué letra pide que esa prueba exista?'
        },
        division: {
            pregunta: 'La primera entrega será «todas las tablas de la base de datos». ¿Qué tipo de corte es y qué efecto tiene?',
            correcta: 'Horizontal: nadie puede usarla todavía', otras: ['Vertical: ya da valor al usuario', 'Horizontal: ya se puede solicitar un equipo'],
            bien: 'Correcto: es una sola capa técnica. Hasta que se unan las reglas y la interfaz, el usuario no puede probar nada.',
            mal: '¿La entrega atraviesa interfaz, reglas y datos, o se queda en una sola capa?'
        },
        criterios: {
            pregunta: 'En un criterio, ¿qué parte es «se muestra el identificador de la solicitud»?',
            correcta: 'Entonces: el resultado', otras: ['Dado: el contexto', 'Cuando: la acción'],
            bien: 'Correcto: es el resultado observable que se comprueba después de la acción.',
            mal: '¿La frase describe la situación inicial, lo que hace el usuario o lo que responde el sistema?'
        },
        poker: {
            pregunta: '¿Por qué todos revelan su carta al mismo tiempo?',
            correcta: 'Para no copiar la primera opinión', otras: ['Para acabar más rápido la reunión', 'Para elegir la carta más alta'],
            bien: 'Correcto: así se ven las diferencias reales y se conversa sobre los supuestos de cada persona.',
            mal: 'Recuerda qué sesgo se evita cuando cada persona elige en silencio.'
        }
    };

    /** Muestra la pregunta en [data-comprueba="id"] después de explorar la lámina. */
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if (!caja || caja.childElementCount || estado.descubrimientos[id]) return;
        caja.innerHTML = `<p><b>${I('circle-help')} Comprueba:</b> ${q.pregunta}</p><div></div><p class="retro"></p>`;
        const aviso = $('.retro', caja);
        mezclar([q.correcta, ...q.otras]).forEach(texto => {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = texto;
            b.addEventListener('click', () => {
                if (caja.classList.contains('resuelto')) return;
                const ok = texto === q.correcta;
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                b.classList.add(ok ? 'ok' : 'mal');
                caja.classList.toggle('resuelto', ok);
                aviso.className = 'retro ' + (ok ? 'ok' : 'mal');
                aviso.innerHTML = `${I(ok ? 'circle-check' : 'triangle-alert')} ${ok ? q.bien : q.mal}`;
                if (ok) descubrir(id, b);
            });
            $('div', caja).append(b);
        });
        caja.closest('section').classList.add('con-comprueba');
    }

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
        if (c3Vistas.size === 3) comprobar('tresc');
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
        if (invVistos.size === 6) comprobar('invest');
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
        if (vioHoriz) comprobar('division');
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
        if (escVistos.size === 3) comprobar('criterios');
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
        if (pkVistos.size === 5) comprobar('poker');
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
                'Porque el actor es genérico, el alcance es amplio y el beneficio no se verifica',
                'Porque le faltan las tareas técnicas que el equipo hará durante el Sprint',
                'Porque la seguridad no puede aparecer en una historia, solo en la Definición de Hecho',
                'Porque no indica los puntos de historia ni la prioridad en el backlog'
            ],
            correcta: 0,
            bien: 'Correcto: una historia útil define un actor claro, un beneficio reconocible y un tamaño pequeño que pueda verificarse.',
            mal: 'Revisa los criterios INVEST y el ejercicio de análisis: ¿qué problemas tiene ese enunciado?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué ventaja ofrece la división vertical de una épica frente a la división horizontal por capas técnicas?',
            opciones: [
                'Cada historia entrega algo pequeño que el usuario puede probar completo',
                'Cada historia corresponde a una capa, así que el trabajo se reparte mejor',
                'Cada historia se convierte en una tarea técnica que hace una sola persona',
                'La base de datos queda lista en el primer Sprint y las pantallas al final'
            ],
            correcta: 0,
            bien: 'Exacto: la división vertical habilita retroalimentación temprana con valor observable, mientras que una capa técnica aislada no resuelve la necesidad del usuario.',
            mal: 'Recuerda el comparador horizontal vs. vertical: ¿cuál permite comprobar valor real desde la primera historia?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de los siguientes enunciados corresponde a un criterio de aceptación observable y verificable?',
            opciones: [
                'Dado un equipo reservado en ese horario, cuando se solicita, entonces se rechaza',
                'Dado un estudiante, cuando usa la plataforma, entonces la experiencia es buena',
                'El equipo integró los cambios, actualizó el repositorio y redactó el informe de avance',
                'La aplicación tiene una arquitectura moderna, segura y fácil de escalar'
            ],
            correcta: 0,
            bien: 'Muy bien: Dado–Cuando–Entonces especifica contexto, acción y resultado comprobable para diseñar pruebas.',
            mal: 'Evita frases subjetivas como «funciona bien» o «es intuitivo»; busca un comportamiento comprobable.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Cómo se diferencian un criterio de aceptación, un caso de prueba y la Definición de Hecho (DoD)?',
            opciones: [
                'Criterio: qué debe ocurrir. Caso: cómo comprobarlo. DoD: calidad común',
                'Criterio: calidad común. Caso: qué debe ocurrir. DoD: cómo comprobarlo',
                'Criterio: tareas del equipo. Caso: datos reales. DoD: aprobación del cliente',
                'Los tres son la misma lista, escrita para públicos distintos'
            ],
            correcta: 0,
            bien: 'Correcto: los tres conceptos se complementan en la verificación, pero no se sustituyen entre sí.',
            mal: 'Repasa la cadena Criterio → Prueba → DoD en la lámina «Criterios observables, pruebas y DoD».',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Qué representan los puntos de historia en Planning Poker y qué no debe hacerse con ellos?',
            opciones: [
                'El tamaño relativo; no se usan para medir personas ni comparar equipos',
                'Las horas exactas; no se cambian después de la primera estimación',
                'El valor para el negocio; no se asignan a las historias más pequeñas',
                'La productividad de cada Developer; no se muestran al Product Owner ni al equipo'
            ],
            correcta: 0,
            bien: 'Excelente: los puntos ayudan a conversar supuestos y dimensionar relativamente, nunca a medir personas ni comparar escalas distintas.',
            mal: 'Recuerda la advertencia de la lámina de Planning Poker sobre puntos de historia y velocidad.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Un equipo promedia 11 puntos por Sprint (10, 12 y 11). En orden de prioridad, HU01 = 3, HU02 = 5, HU03 = 3 y HU04 = 5. ¿Qué selección inicial es más acertada?',
            opciones: [
                'HU01, HU02 y HU03, y bajar la expectativa si falta alguien del equipo',
                'HU01, HU02, HU03 y HU04, porque el promedio garantiza que se terminarán',
                'HU01, HU03 y HU04, porque también suman 11 y el orden no importa',
                'HU02 y HU04, porque conviene empezar siempre por las historias más grandes'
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
