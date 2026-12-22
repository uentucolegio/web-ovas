/* =========================================================
   OVA Scrum: roles, eventos y artefactos
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-scrum-roles-eventos-y-artefactos-v1',
        xpMax: 180,
        descubrimientos: ['pilares', 'roles', 'eventos', 'artefactos', 'dod', 'cierre'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar, estado } = ova;

    /* ---------- 3.1 Pilares del empirismo ---------- */
    const PILARES = {
        trans: {
            ico: 'scan-search',
            etq: 'Base de la confianza',
            nombre: 'Transparencia',
            texto: 'El tablero y la calidad del incremento reflejan el estado real del trabajo, incluidos los bloqueos. Sin información confiable, cualquier inspección engaña al equipo.'
        },
        insp: {
            ico: 'search',
            etq: 'Verificación frecuente con evidencia',
            nombre: 'Inspección',
            texto: 'El equipo comprueba el avance respecto al objetivo del Sprint y examina los resultados con los usuarios para detectar desviaciones u oportunidades a tiempo.'
        },
        adap: {
            ico: 'sliders-horizontal',
            etq: 'Ajuste oportuno ante hallazgos',
            nombre: 'Adaptación',
            texto: 'Se ajustan prioridades, prácticas o el plan cuando la evidencia lo requiere. Una inspección sin adaptación posterior no genera mejora ni valor real.'
        }
    };
    const pilVistos = new Set(['trans']);

    function seleccionarPilar(id, boton) {
        const d = PILARES[id];
        if (!d) return;
        pilVistos.add(id);
        $$('[data-pilares] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pil === id);
            if (pilVistos.has(b.dataset.pil)) b.classList.add('visto');
        });
        $('[data-pil-icono]').innerHTML = I(d.ico);
        $('[data-pil-capa]').textContent = `Pilar ${pilVistos.size} de 3 · ${d.etq}`;
        $('[data-pil-nombre]').textContent = d.nombre;
        $('[data-pil-texto]').textContent = d.texto;
        if (pilVistos.size === 3) abrirComprueba('pilares');
    }

    /* ---------- 3.2 Scrum Team: responsabilidades ---------- */
    const ROLES = {
        po: {
            ico: 'target',
            etq: 'Una persona, no un comité',
            nombre: 'Product Owner (PO)',
            texto: 'Maximiza el valor del producto, comunica el objetivo del producto y responde por la gestión eficaz y el orden del Product Backlog.'
        },
        dev: {
            ico: 'code-xml',
            etq: 'Multifuncionales y autogestionados',
            nombre: 'Developers',
            texto: 'Crean un incremento utilizable en cada Sprint, elaboran y adaptan el Sprint Backlog y mantienen la calidad mediante la Definición de Hecho (DoD).'
        },
        sm: {
            ico: 'compass',
            etq: 'Facilitador, no jefe que asigna tareas',
            nombre: 'Scrum Master (SM)',
            texto: 'Establece Scrum y promueve la efectividad del equipo. Facilita el aprendizaje, la colaboración y la eliminación de impedimentos en la organización.'
        }
    };
    const rolesVistos = new Set(['po']);

    function seleccionarRol(id, boton) {
        const d = ROLES[id];
        if (!d) return;
        rolesVistos.add(id);
        $$('[data-roles] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.rol === id);
            if (rolesVistos.has(b.dataset.rol)) b.classList.add('visto');
        });
        $('[data-rol-icono]').innerHTML = I(d.ico);
        $('[data-rol-capa]').textContent = `Responsabilidad ${rolesVistos.size} de 3 · ${d.etq}`;
        $('[data-rol-nombre]').textContent = d.nombre;
        $('[data-rol-texto]').textContent = d.texto;
        if (rolesVistos.size === 3) abrirComprueba('roles');
    }

    /* ---------- 3.3 Los cuatro eventos del Sprint ---------- */
    const EVENTOS = {
        plan: {
            ico: 'route',
            dur: 'Máximo 8 horas (Sprint de 1 mes)',
            nombre: 'Sprint Planning',
            texto: 'Acuerda por qué el Sprint aporta valor, qué trabajo se puede seleccionar junto al Product Owner y cómo lo abordarán los Developers. Para Sprints más cortos, suele durar menos.'
        },
        daily: {
            ico: 'clock',
            dur: '15 minutos cada día laborable',
            nombre: 'Daily Scrum',
            texto: 'Los Developers inspeccionan el progreso hacia el objetivo del Sprint y ajustan su plan diario. <b>Error frecuente:</b> no es un informe de estado para un jefe.'
        },
        review: {
            ico: 'badge-check',
            dur: 'Máximo 4 horas (Sprint de 1 mes)',
            nombre: 'Sprint Review',
            texto: 'Sesión de trabajo con los interesados para inspeccionar el resultado del Sprint, discutir cambios del entorno y decidir adaptaciones futuras del Product Backlog.'
        },
        retro: {
            ico: 'refresh-cw',
            dur: 'Máximo 3 horas (Sprint de 1 mes)',
            nombre: 'Sprint Retrospective',
            texto: 'El Scrum Team examina cómo trabajó (interacciones, procesos, herramientas y calidad) y acuerda mejoras concretas y verificables para el siguiente Sprint.'
        }
    };
    const evVistos = new Set(['plan']);

    function seleccionarEvento(id, boton) {
        const d = EVENTOS[id];
        if (!d) return;
        evVistos.add(id);
        $$('[data-ev]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.ev === id));
            if (evVistos.has(b.dataset.ev)) b.classList.add('visto');
        });
        $('[data-ev-icono]').innerHTML = I(d.ico);
        $('[data-ev-capa]').textContent = `Evento ${evVistos.size} de 4 · ${d.dur}`;
        $('[data-ev-nombre]').textContent = d.nombre;
        $('[data-ev-texto]').innerHTML = d.texto;
        if (evVistos.size === 4) abrirComprueba('eventos');
    }

    /* ---------- 3.4 Artefactos y compromisos ---------- */
    const ARTEFACTOS = {
        pb: {
            ico: 'clipboard-list',
            comp: 'Compromiso: Objetivo del producto',
            nombre: 'Product Backlog',
            texto: 'Lista ordenada y emergente de capacidades necesarias. <b>Ejemplo en préstamo de equipos:</b> reducir trámites manuales con un servicio digital trazable de consulta, solicitud y devolución.'
        },
        sb: {
            ico: 'list-checks',
            comp: 'Compromiso: Objetivo del Sprint',
            nombre: 'Sprint Backlog',
            texto: 'Plan vivo de los Developers compuesto por el objetivo, los elementos elegidos y cómo entregarlos. <b>Ejemplo:</b> permitir consultar disponibilidad y registrar una solicitud.'
        },
        inc: {
            ico: 'blocks',
            comp: 'Compromiso: Definición de Hecho (DoD)',
            nombre: 'Incremento',
            texto: 'Paso concreto y utilizable que se integra con los anteriores y cumple la calidad exigida. <b>Ejemplo:</b> funcionalidad integrada y probada para consultar y solicitar equipos.'
        }
    };
    const artVistos = new Set(['pb']);

    function seleccionarArtefacto(id, boton) {
        const d = ARTEFACTOS[id];
        if (!d) return;
        artVistos.add(id);
        $$('[data-art] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.ar === id);
            if (artVistos.has(b.dataset.ar)) b.classList.add('visto');
        });
        $('[data-ar-icono]').innerHTML = I(d.ico);
        $('[data-ar-capa]').textContent = `Artefacto ${artVistos.size} de 3 · ${d.comp}`;
        $('[data-ar-nombre]').textContent = d.nombre;
        $('[data-ar-texto]').innerHTML = d.texto;
        if (artVistos.size === 3) abrirComprueba('artefactos');
    }

    /* ---------- 3.5 Simulador de Definición de Hecho (DoD) ---------- */
    let vioFallo = false;
    let vioOk = false;

    function simularDoD(modo, boton) {
        const esFallo = modo === 'fallo';
        if (esFallo) vioFallo = true; else vioOk = true;

        $$('[data-dod-fila]').forEach(f => {
            const esSeg = f.dataset.dodFila === 'seg';
            const fallaEsta = esFallo && esSeg;
            f.classList.toggle('alerta', fallaEsta);
            f.classList.toggle('ahorro', !fallaEsta);
            const badge = $('.exp-val', f);
            if (badge) badge.textContent = fallaEsta ? 'Incumplida ✗' : 'Verificada ✓';
        });

        $('[data-dod-etq]').textContent = esFallo
            ? 'Resultado · NO es Incremento (incumple la DoD)'
            : 'Resultado · Incremento utilizable y verificado';
        $('[data-dod-icono]').innerHTML = I(esFallo ? 'triangle-alert' : 'shield-check');
        $('[data-dod-titulo]').textContent = esFallo
            ? 'Sin permisos validados no está terminado'
            : 'Cumple la DoD: listo para inspeccionar o liberar';
        $('[data-dod-texto]').textContent = esFallo
            ? 'Aunque la pantalla permite solicitar equipos, no respetar los permisos definidos incumple la DoD. Ese elemento no entra al Incremento y vuelve al Product Backlog.'
            : 'Al verificar integración, pruebas, seguridad básica y documentación vigente, el trabajo se convierte en un Incremento utilizable que puede entregarse incluso antes de la Review.';

        if (vioFallo && vioOk) abrirComprueba('dod');
    }

    /* ---------- 3.6 Review vs. Retrospective + Caso integrador ---------- */
    const COMPARA = {
        preg: {
            rev: '¿Qué aprendimos del producto y qué conviene adaptar en el Product Backlog?',
            ret: '¿Cómo podemos trabajar mejor en calidad, herramientas e interacciones?'
        },
        part: {
            rev: 'Scrum Team junto con los interesados (stakeholders) relevantes.',
            ret: 'Exclusivamente el Scrum Team en un espacio seguro de mejora.'
        },
        res: {
            rev: 'Priorizar filtros por sede y validar reservas sin duplicados tras escuchar a usuarios.',
            ret: 'Automatizar una prueba y registrar bloqueos para atenderlos el mismo día laborable.'
        }
    };

    function seleccionarComp(id) {
        const d = COMPARA[id];
        if (!d) return;
        $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cmp === id)));
        $('[data-cmp-rev]').textContent = d.rev;
        $('[data-cmp-ret]').textContent = d.ret;
    }

    function responderCaso(op, boton) {
        const ok = op === 'adaptar';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Correcto!</b> La Sprint Review sirve para inspeccionar el producto y adaptar el Product Backlog con evidencia real de estudiantes y laboratorio.`
            : `${I('triangle-alert')} <b>Cuidado:</b> el Product Backlog es emergente, no un plan cerrado. Ignorar hallazgos de la revisión rompe el empirismo de Scrum.`;
        if (ok) descubrir('cierre', boton);
    }

    /* ---------- Comprobación breve: los XP llegan al responder bien, no al abrir tarjetas ---------- */
    const COMPRUEBA = {
        pilares: {
            p: 'En la revisión se vio que un filtro no sirve y el equipo cambia el orden del trabajo siguiente. ¿Qué pilar es ese cambio?',
            ops: [
                { t: 'Inspección', r: 'Inspeccionar fue descubrir el problema; cambiar el orden es el paso siguiente.' },
                { t: 'Transparencia', r: 'La transparencia permitió ver el estado real; aquí ya se está actuando.' },
                { t: 'Adaptación', r: 'Adaptar es ajustar las prioridades cuando la evidencia lo pide.', ok: true }
            ]
        },
        roles: {
            p: 'Un gerente quiere asignar tareas a cada programador. ¿Quién ayuda a la organización a entender cómo se trabaja en Scrum?',
            ops: [
                { t: 'Scrum Master', r: 'Establece Scrum y ayuda al equipo y a la organización a comprenderlo.', ok: true },
                { t: 'Product Owner', r: 'Responde por el valor del producto y el orden del Product Backlog, no por enseñar el marco.' },
                { t: 'Developers', r: 'Construyen el Incremento y organizan su propio trabajo; otra responsabilidad cuida el marco.' }
            ]
        },
        eventos: {
            p: 'El equipo acuerda automatizar una prueba que siempre olvida. ¿En qué evento se decide esa mejora de su forma de trabajar?',
            ops: [
                { t: 'Sprint Review', r: 'La Review inspecciona el producto con los interesados; aquí cambia la forma de trabajar.' },
                { t: 'Sprint Retrospective', r: 'La Retrospective revisa cómo trabajó el equipo y acuerda mejoras.', ok: true },
                { t: 'Daily Scrum', r: 'El Daily revisa el avance hacia el objetivo del Sprint y ajusta el plan del día.' }
            ]
        },
        artefactos: {
            p: '«Permitir consultar disponibilidad y registrar una solicitud» es la meta de este Sprint. ¿De qué artefacto es el compromiso?',
            ops: [
                { t: 'Sprint Backlog', r: 'Su compromiso es el objetivo del Sprint.', ok: true },
                { t: 'Product Backlog', r: 'Su compromiso es el objetivo del producto, que abarca más que un Sprint.' },
                { t: 'Incremento', r: 'Su compromiso es la Definición de Hecho, que fija la calidad.' }
            ]
        },
        dod: {
            p: 'Una función pasa las pruebas, pero su documentación está desactualizada y la DoD la exige. ¿Qué es?',
            ops: [
                { t: 'Un Incremento, porque funciona', r: 'Funcionar no basta: debe cumplir todas las condiciones de la DoD.' },
                { t: 'Un Incremento parcial', r: 'Scrum no define incrementos parciales: la DoD se cumple o no se cumple.' },
                { t: 'Trabajo sin terminar', r: 'Falta una condición de la DoD, así que todavía no es Incremento.', ok: true }
            ]
        }
    };

    function abrirComprueba(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if (caja.classList.contains('abierta')) return;
        caja.classList.add('abierta');
        caja.innerHTML = `<p>${I('circle-help')} <b>Comprueba:</b> ${q.p}</p>
            <div class="comprueba-ops">${q.ops.map((o, i) => `<button type="button" data-cq="${i}">${o.t}</button>`).join('')}</div>
            <p class="comprueba-retro"></p>`;
    }

    function responderComprueba(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.classList.contains('resuelta')) return;
        const o = COMPRUEBA[id].ops[boton.dataset.cq];
        $$('button', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(o.ok ? 'ok' : 'mal');
        $('.comprueba-retro', caja).innerHTML = o.ok
            ? `${I('circle-check')} <b>¡Correcto!</b> ${o.r}`
            : `${I('triangle-alert')} <b>Inténtalo otra vez.</b> ${o.r}`;
        if (o.ok) { caja.classList.add('resuelta'); descubrir(id, boton); }
    }

    function pintarLogradas() {
        $$('[data-comprueba]').forEach(c => {
            if (estado.descubrimientos[c.dataset.comprueba]) c.innerHTML = `<p>${I('circle-check')} Ya ganaste los 10 XP de esta lámina. Explora de nuevo para repasar la pregunta.</p>`;
        });
    }

    /* ---------- Misiones: el motor marca la opción; aquí se explica cada situación ---------- */
    function explicarCaso(e) {
        const b = e.target.closest('[data-mision-casos] [data-opcion]');
        if (!b || !(b.classList.contains('ok') || b.classList.contains('mal'))) return;
        const c = b.closest('.m3-caso'), ok = b.classList.contains('ok');
        if (c.dataset.explicado) return;
        if (ok) c.dataset.explicado = '1';
        const r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        r.innerHTML = `${ok ? c.dataset.porque : 'Pista: ' + c.dataset.pista} <b>${r.innerHTML}</b>`;
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: 'En un Scrum Team, ¿qué diferencia las responsabilidades del Product Owner y del Scrum Master?',
            opciones: [
                'El Product Owner maximiza el valor y ordena el Product Backlog; el Scrum Master facilita Scrum, remueve impedimentos y promueve la efectividad',
                'El Scrum Master asigna tareas individuales cada mañana y el Product Owner programa las pruebas unitarias',
                'Ambos forman un comité jerárquico que dirige a los Developers paso a paso',
                'El Product Owner solo participa en la retrospectiva y el Scrum Master decide las prioridades del negocio'
            ],
            correcta: 0,
            bien: 'Correcto: cada responsabilidad aporta un enfoque distinto dentro de un equipo autogestionado y sin jerarquías internas.',
            mal: 'Revisa las tres responsabilidades del Scrum Team: ¿quién responde por el valor del producto y quién por la efectividad del marco?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué papel cumplen los interesados (stakeholders) frente al Scrum Team?',
            opciones: [
                'Aportan información, validan necesidades y colaboran especialmente en la Sprint Review, sin ser una cuarta responsabilidad formal',
                'Son la cuarta responsabilidad formal del Scrum Team y votan en el Daily Scrum',
                'No deben ver el producto hasta que terminen todos los Sprints del año',
                'Se encargan de definir el Sprint Backlog diario de los Developers'
            ],
            correcta: 0,
            bien: 'Exacto: su retroalimentación es clave para adaptar el producto, pero el Scrum Team solo tiene tres responsabilidades.',
            mal: 'Recuerda la nota de la lámina del Scrum Team sobre los interesados y en qué evento colaboran más.',
            objetivo: 'o1'
        },
        {
            pregunta: 'Un equipo reporta todas sus tareas como «terminadas» en el tablero, pero al ejecutar el sistema falla en las pruebas básicas. ¿Qué pilar del empirismo se debilita primero?',
            opciones: [
                'La transparencia, porque el tablero no refleja el estado real del producto y distorsiona cualquier inspección posterior',
                'Ninguno, porque cumplir con mover tarjetas en el tablero garantiza el empirismo',
                'Solo el pensamiento Lean, ya que las pruebas son un desperdicio innecesario',
                'La duración fija del Sprint, porque habría que extenderlo hasta que pase todo'
            ],
            correcta: 0,
            bien: 'Muy bien: sin transparencia real no puede haber inspección confiable ni adaptación acertada.',
            mal: 'Piensa en cuál de los tres pilares exige que el estado del trabajo y la calidad sean visibles y reales.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál relación artefacto ↔ compromiso es correcta según la Guía Scrum 2020?',
            opciones: [
                'Product Backlog ↔ Objetivo del producto; Sprint Backlog ↔ Objetivo del Sprint; Incremento ↔ Definición de Hecho',
                'Product Backlog ↔ Definición de Hecho; Sprint Backlog ↔ Refinamiento; Incremento ↔ Daily Scrum',
                'Product Backlog ↔ Objetivo del Sprint; Sprint Backlog ↔ Velocidad; Incremento ↔ Acta de reunión',
                'Los artefactos no tienen compromisos asociados porque cada equipo decide si usarlos o no'
            ],
            correcta: 0,
            bien: 'Correcto: cada artefacto de Scrum contiene un compromiso específico que refuerza la transparencia y el foco.',
            mal: 'Repasa la lámina de artefactos y compromisos: cada uno de los tres tiene su propio compromiso.',
            objetivo: 'o2'
        },
        {
            pregunta: 'En el Sprint 1 de la plataforma de préstamo de equipos, la función de solicitud registra datos pero no valida los permisos exigidos por la DoD. ¿Qué debe hacerse?',
            opciones: [
                'No considerarla parte del Incremento terminado, transparentar el estado real y devolver el trabajo pendiente al Product Backlog',
                'Presentarla como Incremento terminado y prometer que los permisos se revisarán el próximo mes',
                'Eliminar el requisito de permisos de la DoD al final del Sprint para poder cerrarlo',
                'Ocultar el fallo en la Sprint Review para no preocupar a los interesados'
            ],
            correcta: 0,
            bien: 'Excelente criterio: la calidad no disminuye durante el Sprint y un elemento que incumple la DoD no es Incremento.',
            mal: 'Recuerda el simulador de la Definición de Hecho: ¿puede entrar al Incremento algo que incumple una condición de la DoD?',
            objetivo: 'o3'
        },
        {
            pregunta: '¿Cuál opción muestra una acción propia de la Sprint Retrospective y además verificable?',
            opciones: [
                'Acordar registrar los bloqueos en el tablero para atenderlos el mismo día y medir si bajó el tiempo de espera en el siguiente Sprint',
                'Mostrar el prototipo de préstamo a los estudiantes para descubrir si necesitan filtro por sede',
                'Escribir en el acta «vamos a comunicarnos mejor» sin responsables ni forma de comprobarlo',
                'Cambiar el objetivo del producto sin consultar al Product Owner'
            ],
            correcta: 0,
            bien: 'Sobresaliente: la retrospectiva mejora la forma de trabajo del equipo con acciones concretas cuyo efecto se puede observar.',
            mal: 'Distingue entre mejorar el proceso interno (Retrospective) e inspeccionar el producto con interesados (Review).',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.cq) responderComprueba(b);
        else if (b.dataset.pil) seleccionarPilar(b.dataset.pil, b);
        else if (b.dataset.rol) seleccionarRol(b.dataset.rol, b);
        else if (b.dataset.ev) seleccionarEvento(b.dataset.ev, b);
        else if (b.dataset.ar) seleccionarArtefacto(b.dataset.ar, b);
        else if (b.dataset.cmp) seleccionarComp(b.dataset.cmp);
        else if (b.dataset.caso) responderCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'dod-fallo': b => simularDoD('fallo', b),
            'dod-ok': b => simularDoD('ok', b)
        },
        alClic,
        alIniciar: pintarLogradas,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente dominio de Scrum! Ya manejas sus responsabilidades, eventos, artefactos y compromisos con criterio empírico.',
                medio: 'Muy buen avance. Repasa las láminas donde dudaste y vuelve a intentarlo para consolidar cada concepto.',
                bajo: 'Recorre de nuevo los pilares, roles, eventos y la DoD: las misiones te ayudarán a afianzar el marco.'
            }
        }
    });

    // Se registra después del motor: cuando corre, la opción ya está marcada como ok o mal
    document.addEventListener('click', explicarCaso);
})();
