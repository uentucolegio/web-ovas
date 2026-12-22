/* =========================================================
   OVA Estándares y métricas de calidad del software (ISO/IEC 25010)
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estandares-y-metricas-de-calidad-iso-25010-v1',
        xpMax: 180,
        descubrimientos: ['iso', 'perspectivas', 'riesgos', 'mantflex', 'metricas', 'auditoria'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar, estado } = ova;

    /* ---------- 3.1 Las 9 características ISO/IEC 25010:2023 ---------- */
    const ISO = {
        func: { ico: 'check', nombre: 'Adecuación funcional', texto: 'Evalúa si las funciones son completas, correctas y pertinentes frente a lo requerido. Se respalda con matriz de trazabilidad entre requisitos y pruebas.' },
        des: { ico: 'gauge', nombre: 'Eficiencia de desempeño', texto: 'Mide comportamiento temporal (ej. latencia p95), utilización de recursos y capacidad bajo condiciones de carga especificadas.' },
        comp: { ico: 'git-compare', nombre: 'Compatibilidad', texto: 'Abarca coexistencia e interoperabilidad: no es solo abrir en un navegador, sino intercambiar datos correctamente con otros componentes (ej. API de inventario).' },
        int: { ico: 'user-check', nombre: 'Capacidad de interacción (2023)', texto: 'Reemplaza la denominación «usabilidad» de 2011; evalúa facilidad de uso, aprendizaje, prevención de errores de interacción y accesibilidad.' },
        fiab: { ico: 'shield-check', nombre: 'Fiabilidad', texto: 'Analiza continuidad del funcionamiento, disponibilidad en un periodo acordado, tolerancia a fallos y capacidad de recuperación.' },
        sec: { ico: 'lock', nombre: 'Seguridad de la información (security)', texto: 'Protege información y recursos frente a accesos o modificaciones no autorizadas, exigiendo integridad y control por roles.' },
        mant: { ico: 'wrench', nombre: 'Mantenibilidad', texto: 'Examina con qué facilidad el software puede analizarse, modificarse y probarse sin romper módulos no relacionados.' },
        flex: { ico: 'sliders-horizontal', nombre: 'Flexibilidad (2023)', texto: 'Reemplaza «portabilidad» de 2011 e integra adaptabilidad, escalabilidad, instalación y reemplazo ante condiciones o entornos distintos.' },
        saf: { ico: 'triangle-alert', nombre: 'Seguridad frente a daños (safety · 2023)', texto: 'Nueva característica en 2023: evalúa riesgos para personas, bienes o entorno (ej. bloquear el préstamo de equipos marcados como peligrosos).' }
    };
    const isoVistas = new Set(['func']);

    function seleccionarISO(id, boton) {
        const d = ISO[id];
        if (!d) return;
        isoVistas.add(id);
        $$('[data-iso] button').forEach(b => {
            b.classList.toggle('activa', b.dataset.is === id);
            if (isoVistas.has(b.dataset.is)) b.classList.add('vista');
        });
        $('[data-is-icono]').innerHTML = I(d.ico);
        $('[data-is-capa]').textContent = `Característica ${isoVistas.size} de 9 · ISO/IEC 25010:2023`;
        $('[data-is-nombre]').textContent = d.nombre;
        $('[data-is-texto]').textContent = d.texto;
        if (isoVistas.size >= 5) abrirComprueba('iso');
    }

    /* ---------- 3.2 Tres perspectivas ---------- */
    const PERSP = {
        func: { ico: 'list-checks', etq: 'Trazabilidad requisito ↔ prueba', nombre: 'Adecuación funcional (18/20 = 90 %)', texto: 'Un 90 % de requisitos verificados <b>no</b> implica aprobación automática si los dos pendientes afectan disponibilidad de equipos o autorización. La criticidad prevalece sobre el promedio.' },
        des: { ico: 'gauge', etq: 'Carga, operación y umbral definidos', nombre: 'Eficiencia de desempeño (p95 ≤ 500 ms)', texto: 'Requiere especificar operación, ambiente y carga (ej. 30 usuarios concurrentes). La evidencia es el registro de prueba con el percentil 95 medido.' },
        comp: { ico: 'cable', etq: 'Coexistencia e interoperabilidad', nombre: 'Compatibilidad (API de inventario)', texto: 'Comprueba que el producto intercambia y utiliza información correctamente con otros componentes, documentando formatos, versiones y condiciones de integración.' }
    };
    const peVistas = new Set(['func']);

    function seleccionarPersp(id, boton) {
        const d = PERSP[id];
        if (!d) return;
        peVistas.add(id);
        $$('[data-persp] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pe === id);
            if (peVistas.has(b.dataset.pe)) b.classList.add('visto');
        });
        $('[data-pe-icono]').innerHTML = I(d.ico);
        $('[data-pe-capa]').textContent = `Perspectiva ${peVistas.size} de 3 · ${d.etq}`;
        $('[data-pe-nombre]').textContent = d.nombre;
        $('[data-pe-texto]').innerHTML = d.texto;
        if (peVistas.size === 3) abrirComprueba('perspectivas');
    }

    /* ---------- 3.3 Riesgos y controles ---------- */
    const RIES = {
        int: { ico: 'user-check', crit: 'Al menos 9 de 10 participantes completan una tarea', nombre: 'Capacidad de interacción', texto: 'Se evalúa mediante tareas guiadas, observación, tasa de errores de interacción y accesibilidad en el contexto real de estudiantes y personal de laboratorio de una institución de Montería, incluidas sus sedes con conexión limitada.' },
        fiab: { ico: 'refresh-cw', crit: 'Disponibilidad medida en periodo acordado', nombre: 'Fiabilidad', texto: 'Evalúa continuidad del servicio, tolerancia a fallos y recuperación comprobada para minimizar interrupciones.' },
        sec: { ico: 'lock', crit: 'Todas las rutas restringidas rechazan accesos no autorizados', nombre: 'Seguridad de la información (security)', texto: 'Protege los datos y operaciones contra accesos indebidos. Se verifica con cuentas ficticias de distintos roles.' },
        saf: { ico: 'triangle-alert', crit: 'Bloqueo de préstamos de equipos marcados como peligrosos', nombre: 'Seguridad frente a daños (safety)', texto: 'Reduce riesgos para personas, bienes o entorno. No es equivalente a security: previene daño físico cuando aplica al dominio.' }
    };
    const riVistos = new Set(['int']);

    function seleccionarRiesgo(id, boton) {
        const d = RIES[id];
        if (!d) return;
        riVistos.add(id);
        $$('[data-ries] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.ri === id);
            if (riVistos.has(b.dataset.ri)) b.classList.add('visto');
        });
        $('[data-ri-icono]').innerHTML = I(d.ico);
        $('[data-ri-capa]').textContent = `Riesgo ${riVistos.size} de 4 · Criterio: ${d.crit}`;
        $('[data-ri-nombre]').textContent = d.nombre;
        $('[data-ri-texto]').textContent = d.texto;
        if (riVistos.size === 4) abrirComprueba('riesgos');
    }

    /* ---------- 3.4 Mantenibilidad y flexibilidad ---------- */
    const MF = {
        ana: { ico: 'scan-search', nombre: 'Analizabilidad', texto: 'Facilidad para diagnosticar causas de fallos o evaluar el impacto de un cambio. <b>Evidencia posible:</b> tiempo para localizar una causa documentada.' },
        mod: { ico: 'wrench', nombre: 'Modificabilidad', texto: 'Capacidad de ajustar una regla (ej. máximo de días en un único componente) sin afectar módulos no relacionados, comprobando siempre integración.' },
        pru: { ico: 'flask-conical', nombre: 'Capacidad de prueba', texto: 'Facilidad para diseñar y ejecutar casos automatizados repetibles que verifiquen cada cambio y eviten regresiones.' },
        fle: { ico: 'sliders-horizontal', nombre: 'Flexibilidad', texto: 'Adaptación a entornos o condiciones distintas (instalación en ambiente limpio, reemplazo de dependencia o escalabilidad bajo carga).' }
    };
    const mfVistas = new Set(['ana']);

    function seleccionarMF(id, boton) {
        const d = MF[id];
        if (!d) return;
        mfVistas.add(id);
        $$('[data-mf]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.mf === id));
            if (mfVistas.has(b.dataset.mf)) b.classList.add('visto');
        });
        $('[data-mf-icono]').innerHTML = I(d.ico);
        $('[data-mf-capa]').textContent = `Propiedad ${mfVistas.size} de 4 · Componente modular → Cambio localizado → Regresión`;
        $('[data-mf-nombre]').textContent = d.nombre;
        $('[data-mf-texto]').innerHTML = d.texto;
        if (mfVistas.size === 4) abrirComprueba('mantflex');
    }

    /* ---------- 3.5 Métricas de calidad ---------- */
    const METS = {
        apr: { ico: 'circle-check', titulo: 'Tasa de aprobación = 92 %', texto: '46 casos exitosos de 50 ejecutados. Informa el resultado de las pruebas ejecutadas, pero debes revisar la criticidad de los 4 fallidos antes de decidir.' },
        cob: { ico: 'code-xml', titulo: 'Cobertura de líneas = 80 %', texto: '160 líneas ejecutadas de 200 instrumentadas. Informa qué código se recorrió bajo pruebas, no que las afirmaciones sean suficientes.' },
        den: { ico: 'triangle-alert', titulo: 'Densidad de defectos = 4 defectos/KLOC', texto: '12 defectos confirmados en 3 mil líneas de código (KLOC). Debe interpretarse junto con la severidad y la arquitectura.' },
        dis: { ico: 'clock', titulo: 'Disponibilidad ≈ 97,92 %', texto: '30 minutos caídos en 1.440 minutos observados: (1440 − 30) / 1440 × 100 ≈ 97,92 %. Siempre indica el periodo observado.' },
        p95: { ico: 'gauge', titulo: 'Latencia p95 = 620 ms (incumple ≤ 500 ms)', texto: 'Con 20 latencias ordenadas, el método de rango más próximo toma la posición 19 (620 ms). Al superar 500 ms se registra incumplimiento, método y muestra.' }
    };
    const mtVistas = new Set(['apr']);

    function seleccionarMT(id, boton) {
        const d = METS[id];
        if (!d) return;
        mtVistas.add(id);
        $$('[data-mt]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.mt === id));
            if (mtVistas.has(b.dataset.mt)) b.classList.add('visto');
        });
        $('[data-mt-icono]').innerHTML = I(d.ico);
        $('[data-mt-titulo]').textContent = d.titulo;
        $('[data-mt-texto]').textContent = d.texto;
        if (mtVistas.size === 5) abrirComprueba('metricas');
    }

    /* ---------- 3.6 Caso integrador: auditoría ---------- */
    function responderCaso(op, boton) {
        const ok = op === 'det';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Decisión de auditoría acertada!</b> Un fallo crítico de autorización prevalece sobre el promedio (90 %) y sobre una CI en verde. Se corrige y se verifica nuevamente.`
            : `${I('triangle-alert')} <b>Riesgo crítico:</b> nunca se libera con un acceso indebido verificado, aunque el promedio de métricas parezca favorable.`;
        if (ok) descubrir('auditoria', boton);
    }

    /* ---------- Comprobación breve: los XP llegan al responder bien, no al abrir tarjetas ---------- */
    const COMPRUEBA = {
        iso: {
            p: '¿Cuál característica se añadió en la edición 2023, en lugar de reemplazar el nombre de otra?',
            ops: [
                { t: 'Flexibilidad', r: 'Flexibilidad reemplaza a portabilidad, que ya estaba en 2011.' },
                { t: 'Capacidad de interacción', r: 'Capacidad de interacción reemplaza a usabilidad, que ya estaba en 2011.' },
                { t: 'Safety', r: 'Safety es la característica añadida; por eso el modelo pasó de 8 a 9.', ok: true }
            ]
        },
        perspectivas: {
            p: 'La plataforma hace lo pedido y responde en 300 ms, pero la API de inventario no entiende la fecha que recibe. ¿Qué característica falla?',
            ops: [
                { t: 'Compatibilidad', r: 'Falla el intercambio de datos con otro componente: la interoperabilidad.', ok: true },
                { t: 'Eficiencia de desempeño', r: 'Responder en 300 ms cumple la meta de p95 ≤ 500 ms.' },
                { t: 'Adecuación funcional', r: 'Las funciones hacen lo pedido; el problema aparece al comunicarse con otro sistema.' }
            ]
        },
        riesgos: {
            p: 'Un estudiante ve sin permiso los préstamos de otras personas. ¿Qué característica falla?',
            ops: [
                { t: 'Safety', r: 'Nadie corre peligro físico; lo expuesto es información.' },
                { t: 'Security', r: 'Se accedió a información sin autorización.', ok: true },
                { t: 'Fiabilidad', r: 'El servicio no se interrumpió; el problema es quién puede entrar.' }
            ]
        },
        mantflex: {
            p: 'Cambias el máximo de días en un solo componente y nada más se afecta. ¿Qué propiedad lo permite?',
            ops: [
                { t: 'Analizabilidad', r: 'Analizar ayuda a encontrar dónde cambiar; aquí el cambio ya se hizo.' },
                { t: 'Flexibilidad', r: 'La flexibilidad trata de adaptarse a otros entornos o cargas, no de cambiar una regla.' },
                { t: 'Modificabilidad', r: 'El cambio queda localizado y no rompe otros módulos.', ok: true }
            ]
        },
        metricas: {
            p: 'La cobertura de líneas es 80 %. ¿Qué puedes afirmar?',
            ops: [
                { t: 'Se ejecutó el 80 % de las líneas', r: 'La cobertura solo dice qué líneas medidas se recorrieron durante las pruebas.', ok: true },
                { t: 'El 80 % de las pruebas pasó', r: 'Eso lo dice la tasa de aprobación, que compara casos exitosos y ejecutados.' },
                { t: 'El 80 % no tiene defectos', r: 'Una línea ejecutada puede tener defectos si la prueba no los comprueba.' }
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
            pregunta: '¿Qué diferencia a ISO/IEC 25010:2023 de la edición 2011 y de ISO/IEC 25019:2023?',
            opciones: [
                'ISO/IEC 25010:2023 evalúa calidad del producto con 9 características (añade safety y renombra usabilidad y portabilidad), mientras ISO/IEC 25019:2023 aborda la calidad en uso',
                'ISO/IEC 25010:2023 mantiene exactamente las 8 características de 2011 y otorga una certificación automática',
                'ISO/IEC 25010:2023 impone umbrales universales obligatorios de 95 % para todos los proyectos de software',
                'ISO/IEC 25019:2023 reemplaza por completo a ISO/IEC 25010:2023'
            ],
            correcta: 0,
            bien: 'Correcto: la edición 2023 amplió el modelo a 9 características y separó la calidad en uso en ISO/IEC 25019:2023.',
            mal: 'Revisa las láminas «Familia SQuaRE: producto, proceso y calidad en uso» y «Las nueve características de ISO/IEC 25010:2023».',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Por qué security y safety no son equivalentes dentro de ISO/IEC 25010:2023?',
            opciones: [
                'Security protege información y recursos frente a accesos no autorizados, mientras safety considera riesgos de daño físico para personas, bienes o entorno',
                'Security solo aplica a hardware y safety solo aplica a contraseñas de usuarios',
                'Son dos nombres para la misma característica de pruebas de rendimiento',
                'Safety únicamente mide si una página abre en dos navegadores distintos'
            ],
            correcta: 0,
            bien: 'Exacto: un control de acceso reduce exposición de información (security), mientras bloquear el préstamo de equipos peligrosos previene daños (safety).',
            mal: 'Repasa la lámina «Interacción, fiabilidad, security y safety» sobre los 4 riesgos y la diferencia entre security y safety.',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál formulación expresa correctamente un requisito medible de eficiencia de desempeño?',
            opciones: [
                'El percentil 95 (p95) de latencia en consulta de disponibilidad debe ser ≤ 500 ms bajo 30 usuarios concurrentes en ambiente de pruebas definido',
                'La plataforma de préstamo debe ser rápida y moderna para todos los usuarios',
                'El equipo completará todas las tareas de programación antes del viernes',
                'El sistema abrirá correctamente en al menos un computador del laboratorio'
            ],
            correcta: 0,
            bien: 'Muy bien: especifica operación, carga, ambiente y umbral verificable mediante el percentil 95.',
            mal: 'Recuerda qué elementos necesita un requisito de desempeño para no quedar ambiguo.',
            objetivo: 'o2'
        },
        {
            pregunta: 'Con 46 casos exitosos de 50, 12 defectos en 3 KLOC y 30 minutos caídos en 1.440 minutos observados, ¿qué resultados se obtienen?',
            opciones: [
                'Tasa de aprobación = 92 %, densidad de defectos = 4 defectos/KLOC y disponibilidad ≈ 97,92 %',
                'Tasa de aprobación = 80 %, densidad = 36 defectos/KLOC y disponibilidad = 90 %',
                'Tasa de aprobación = 96 %, densidad = 0,25 defectos/KLOC y disponibilidad = 99,9 %',
                'No pueden calcularse sin una certificación ISO previa'
            ],
            correcta: 0,
            bien: 'Correcto: 46/50 = 92 %, 12/3 = 4/KLOC y (1440−30)/1440 ≈ 97,92 %.',
            mal: 'Revisa los cálculos de la lámina «Métricas de calidad: ejercicio resuelto».',
            objetivo: 'o2'
        },
        {
            pregunta: 'En la auditoría de la plataforma de préstamos, 18 de 20 requisitos (90 %) pasan y CI está en verde, pero falla el control de permisos por rol. ¿Qué decisión corresponde?',
            opciones: [
                'No liberar: la criticidad de un acceso indebido prevalece sobre el promedio del 90 % y sobre una CI exitosa; debe corregirse y verificarse de nuevo',
                'Liberar de inmediato porque 90 % es un promedio alto y CI está en verde',
                'Eliminar la prueba de permisos del plan de evaluación para subir al 100 %',
                'Aplazar la corrección de permisos hasta el próximo semestre'
            ],
            correcta: 0,
            bien: 'Excelente criterio de auditoría: CI es necesaria pero no suficiente, y un requisito crítico fallido detiene la liberación.',
            mal: 'Recuerda el caso integrador y los criterios de liberación en la lámina «Plan de evaluación y decisión de liberación».',
            objetivo: 'o3'
        },
        {
            pregunta: 'En una muestra de 20 latencias ordenadas, el percentil 95 (posición 19) resulta 620 ms frente al objetivo de ≤ 500 ms. ¿Qué acción cierra correctamente el bucle de mejora?',
            opciones: [
                'Registrar el incumplimiento con método y tamaño de muestra, investigar y optimizar la causa, y volver a medir bajo las mismas condiciones',
                'Cambiar el objetivo a 700 ms sin consultar a los interesados para reportar cumplimiento',
                'Descartar las mediciones más lentas de la muestra para bajar el promedio',
                'Dar por aprobada la eficiencia porque la instalación en ambiente limpio funcionó'
            ],
            correcta: 0,
            bien: 'Sobresaliente: la mejora basada en evidencia documenta el incumplimiento, corrige la causa y verifica nuevamente de forma reproducible.',
            mal: 'Revisa el bucle de evaluación y mejora en las láminas «Métricas de calidad: ejercicio resuelto» y «Plan de evaluación y decisión de liberación».',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.cq) responderComprueba(b);
        else if (b.dataset.is) seleccionarISO(b.dataset.is, b);
        else if (b.dataset.pe) seleccionarPersp(b.dataset.pe, b);
        else if (b.dataset.ri) seleccionarRiesgo(b.dataset.ri, b);
        else if (b.dataset.mf) seleccionarMF(b.dataset.mf, b);
        else if (b.dataset.mt) seleccionarMT(b.dataset.mt, b);
        else if (b.dataset.caso) responderCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        alClic,
        alIniciar: pintarLogradas,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente cierre de la Unidad 3 y de toda la materia! Aplicas ISO/IEC 25010:2023, métricas y auditoría con rigor profesional.',
                medio: 'Muy buen avance. Repasa las 9 características de 2023 y el laboratorio de métricas para consolidar cada concepto.',
                bajo: 'Recorre de nuevo la matriz ISO/IEC 25010:2023, el ejercicio resuelto y las misiones: te ayudarán a dominar el tema.'
            }
        }
    });

    // Se registra después del motor: cuando corre, la opción ya está marcada como ok o mal
    document.addEventListener('click', explicarCaso);
})();
