/* =========================================================
   OVA Cultura DevOps y entrega continua
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-cultura-devops-y-entrega-continua-v1',
        xpMax: 180,
        descubrimientos: ['cultura', 'cicd', 'ambientes', 'estrategias', 'observabilidad', 'entrega'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar, estado } = ova;

    /* ---------- 3.1 Fundamentos culturales ---------- */
    const CULT = {
        col: { ico: 'users', etq: 'Desarrollo ↔ Producto/servicio ↔ Operación', nombre: 'Colaboración', texto: '<b>Manifestación observable:</b> definición compartida de entrega y soporte. En préstamo de equipos, una función no termina al fusionar: requiere pruebas, instrucciones de operación y criterios de recuperación.' },
        aut: { ico: 'cog', etq: 'Menos pasos manuales repetitivos', nombre: 'Automatización', texto: '<b>Manifestación observable:</b> procedimientos repetibles y revisados para compilar, probar y empaquetar cada cambio con consistencia.' },
        apr: { ico: 'refresh-cw', etq: 'Incidentes como insumo de mejora', nombre: 'Aprendizaje continuo', texto: '<b>Manifestación observable:</b> retrospectivas y análisis de incidentes con acciones preventivas verificables, sin buscar culpables.' },
        med: { ico: 'chart-line', etq: 'Decisiones guiadas por datos del servicio', nombre: 'Medición', texto: '<b>Manifestación observable:</b> evidencia objetiva de impacto en el servicio (fallos, recuperación y latencia) para detectar restricciones del sistema.' }
    };
    const cultVistas = new Set(['col']);

    function seleccionarCult(id, boton) {
        const d = CULT[id];
        if (!d) return;
        cultVistas.add(id);
        $$('[data-cult] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.cu === id);
            if (cultVistas.has(b.dataset.cu)) b.classList.add('visto');
        });
        $('[data-cu-icono]').innerHTML = I(d.ico);
        $('[data-cu-capa]').textContent = `Práctica ${cultVistas.size} de 4 · ${d.etq}`;
        $('[data-cu-nombre]').textContent = d.nombre;
        $('[data-cu-texto]').innerHTML = d.texto;
        if (cultVistas.size === 4) abrirComprueba('cultura');
    }

    /* ---------- 3.2 CI vs CD vs Despliegue continuo ---------- */
    const CICD = {
        ci: { ico: 'flask-conical', etq: 'Base del pipeline', nombre: 'Integración continua (CI)', texto: 'Combina cambios frecuentes con compilación y pruebas automáticas en cada rama o PR, asegurando que la rama principal se mantenga saludable.' },
        cd: { ico: 'package', etq: 'Autorización humana antes de producción', nombre: 'Entrega continua (CD)', texto: 'Prepara versiones comprobadas listas para liberar en cualquier momento; una persona o comité autoriza cuándo poner la versión a disposición de los usuarios.' },
        dep: { ico: 'rocket', etq: 'Sin aprobación manual por cada entrega', nombre: 'Despliegue continuo', texto: 'Automatiza la publicación directa a producción de todo cambio que satisfaga los controles automáticos de calidad, pruebas y seguridad.' }
    };
    const cdVistos = new Set(['ci']);

    function seleccionarCD(id, boton) {
        const d = CICD[id];
        if (!d) return;
        cdVistos.add(id);
        $$('[data-cicd] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.cd === id);
            if (cdVistos.has(b.dataset.cd)) b.classList.add('visto');
        });
        $('[data-cd-icono]').innerHTML = I(d.ico);
        $('[data-cd-capa]').textContent = `Práctica ${cdVistos.size} de 3 · ${d.etq}`;
        $('[data-cd-nombre]').textContent = d.nombre;
        $('[data-cd-texto]').textContent = d.texto;
        if (cdVistos.size === 3) abrirComprueba('cicd');
    }

    /* ---------- 3.3 Ambientes y artefacto único ---------- */
    const AMB = {
        dev: { ico: 'code-xml', etq: 'Experimentación y construcción', nombre: 'Desarrollo', texto: 'Espacio de cambios locales y generación del artefacto versionado (<code>v1.2</code> + hash del commit). Evitar reconstruir en cada ambiente elimina diferencias no controladas.' },
        test: { ico: 'flask-conical', etq: 'Validación funcional e integración', nombre: 'Pruebas', texto: 'Instala el artefacto <code>v1.2</code> con datos ficticios y verifica funcionalidad, integraciones y evidencia de CI antes de promoverlo.' },
        pre: { ico: 'badge-check', etq: 'Ensayo realista de instalación', nombre: 'Preproducción', texto: 'Entorno equivalente a producción para ensayar la instalación, comprobar criterios de aceptación y validar el plan de recuperación.' },
        prod: { ico: 'globe', etq: 'Servicio a usuarios reales', nombre: 'Producción', texto: 'Recibe el mismo artefacto <code>v1.2</code> solo cuando todos los controles y aprobaciones previas se cumplen, acompañado de observabilidad activa.' }
    };
    const ambVistos = new Set(['dev']);

    function seleccionarAmb(id, boton) {
        const d = AMB[id];
        if (!d) return;
        ambVistos.add(id);
        $$('[data-amb] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.am === id);
            if (ambVistos.has(b.dataset.am)) b.classList.add('visto');
        });
        $('[data-am-icono]').innerHTML = I(d.ico);
        $('[data-am-capa]').textContent = `Ambiente ${ambVistos.size} de 4 · ${d.etq}`;
        $('[data-am-nombre]').textContent = d.nombre;
        $('[data-am-texto]').innerHTML = d.texto;
        if (ambVistos.size === 4) abrirComprueba('ambientes');
    }

    /* ---------- 3.4 Estrategias de liberación ---------- */
    const EST = {
        dir: { ico: 'rocket', cond: 'Riesgo bajo y recuperación conocida', nombre: 'Liberación directa', texto: 'Sustituye la versión completa de una sola vez. Es adecuada para laboratorios o sistemas de bajo riesgo donde el plan de respaldo y recuperación es inmediato.' },
        bg: { ico: 'git-compare', cond: 'Dos ambientes equivalentes y compatibles', nombre: 'Blue-green', texto: 'Mantiene dos ambientes equivalentes (uno estable y otro con la versión nueva) y conmuta el tráfico tras verificar salud; facilita volver al ambiente previo.' },
        can: { ico: 'sliders-horizontal', cond: 'Segmentación de tráfico y señales fiables', nombre: 'Canary', texto: 'Expone la nueva versión primero a una fracción pequeña de usuarios o solicitudes, observa indicadores de error/latencia y decide si ampliar o detener.' },
        rec: { ico: 'rotate-ccw', cond: 'Compatibilidad de datos y plan probado', nombre: 'Recuperación', texto: 'Puede retornar a la versión previa (rollback), corregir hacia adelante o desactivar una funcionalidad. Exige respaldos probados y criterios de decisión previos.' }
    };
    const estVistas = new Set(['dir']);

    function seleccionarEst(id, boton) {
        const d = EST[id];
        if (!d) return;
        estVistas.add(id);
        $$('[data-est]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.est === id));
            if (estVistas.has(b.dataset.est)) b.classList.add('visto');
        });
        $('[data-est-icono]').innerHTML = I(d.ico);
        $('[data-est-capa]').textContent = `Estrategia ${estVistas.size} de 4 · Condición: ${d.cond}`;
        $('[data-est-nombre]').textContent = d.nombre;
        $('[data-est-texto]').textContent = d.texto;
        if (estVistas.size === 4) abrirComprueba('estrategias');
    }

    /* ---------- 3.5 Observabilidad ---------- */
    const OBS = {
        reg: { ico: 'scroll-text', titulo: 'Registros (Logs)', texto: 'Describen eventos puntuales del sistema para diagnosticar qué ocurrió. <b>Seguridad:</b> excluye siempre contraseñas, tokens y datos personales innecesarios.' },
        met: { ico: 'chart-line', titulo: 'Métricas', texto: 'Representan medidas agregadas en el tiempo (frecuencia, tasa de fallos, recuperación, latencia p95) para detectar restricciones del sistema, nunca para clasificar personas.' },
        trz: { ico: 'route', titulo: 'Trazas (Traces)', texto: 'Permiten seguir el recorrido completo de una solicitud a través de múltiples componentes (interfaz, servicio de préstamos y base de datos) para ubicar demoras o fallos.' }
    };
    const obsVistos = new Set(['reg']);

    function seleccionarObs(id, boton) {
        const d = OBS[id];
        if (!d) return;
        obsVistos.add(id);
        $$('[data-obs]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.obs === id));
            if (obsVistos.has(b.dataset.obs)) b.classList.add('visto');
        });
        $('[data-obs-icono]').innerHTML = I(d.ico);
        $('[data-obs-titulo]').textContent = d.titulo;
        $('[data-obs-texto]').innerHTML = d.texto;
        if (obsVistos.size === 3) abrirComprueba('observabilidad');
    }

    /* ---------- 3.6 Caso integrador: acta de liberación ---------- */
    function responderCaso(op, boton) {
        const ok = op === 'acta';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Entrega verificable!</b> Probar el paquete en un directorio limpio y documentar versión, commit, responsable e instrucciones de recuperación cierra el ciclo con trazabilidad.`
            : `${I('triangle-alert')} <b>Falta verificación:</b> sin probar el paquete fuera de la carpeta original ni registrar el commit, no hay evidencia de que sea instalable ni recuperable.`;
        if (ok) descubrir('entrega', boton);
    }

    /* ---------- Comprobación breve: los XP llegan al responder bien, no al abrir tarjetas ---------- */
    const COMPRUEBA = {
        cultura: {
            p: 'Tras un incidente, el equipo escribe las causas y acuerda dos controles nuevos. ¿Qué práctica se ve?',
            ops: [
                { t: 'Medición', r: 'Medir da los datos; aquí el equipo convierte el incidente en acciones.' },
                { t: 'Automatización', r: 'No dice que hayan automatizado un paso; analizaron causas y acordaron controles.' },
                { t: 'Aprendizaje continuo', r: 'El incidente se vuelve una mejora verificable, sin buscar culpables.', ok: true }
            ]
        },
        cicd: {
            p: 'Todo cambio que supera los controles llega solo a los usuarios, sin que nadie lo apruebe. ¿Qué práctica es?',
            ops: [
                { t: 'Despliegue continuo', r: 'La publicación es automática cuando los controles se cumplen.', ok: true },
                { t: 'Entrega continua', r: 'En la entrega continua una persona decide cuándo publicar.' },
                { t: 'Integración continua', r: 'La integración continua combina y prueba cambios; no publica a los usuarios.' }
            ]
        },
        ambientes: {
            p: '¿Qué debe instalarse en Producción?',
            ops: [
                { t: 'Un paquete recién compilado allí', r: 'Compilar de nuevo puede dar un resultado distinto del que se probó.' },
                { t: 'El mismo v1.2 ya probado', r: 'Así lo que reciben los usuarios es exactamente lo que se verificó.', ok: true },
                { t: 'La rama más reciente', r: 'La rama puede tener cambios que nadie ha probado todavía.' }
            ]
        },
        estrategias: {
            p: 'Tienes dos ambientes equivalentes y pasas el tráfico al nuevo cuando compruebas que está sano. ¿Qué estrategia es?',
            ops: [
                { t: 'Canary', r: 'Canary empieza con una fracción pequeña de usuarios, no con el cambio completo.' },
                { t: 'Directa', r: 'La directa reemplaza la versión sin mantener otro ambiente equivalente.' },
                { t: 'Blue-green', r: 'Los dos ambientes permiten conmutar y volver al anterior si algo falla.', ok: true }
            ]
        },
        observabilidad: {
            p: 'La latencia p95 pasó de 420 a 900 ms en una semana. ¿Qué tipo de señal lo muestra?',
            ops: [
                { t: 'Una métrica', r: 'Es una medida agregada en el tiempo. Para saber en qué parte se demora, revisa las trazas.', ok: true },
                { t: 'Un registro', r: 'Un registro describe un evento puntual, no la evolución de una semana.' },
                { t: 'Una traza', r: 'Una traza sigue una sola solicitud; el p95 resume muchas.' }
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
            pregunta: '¿Qué caracteriza realmente a DevOps dentro de un proyecto de software colaborativo?',
            opciones: [
                'Un enfoque de colaboración, responsabilidad compartida, automatización repetible, seguridad desde el inicio y aprendizaje sin buscar culpables',
                'Una herramienta específica que reemplaza a Git y a las pruebas unitarias',
                'Un cargo único encargado de arreglar en producción los errores que dejó desarrollo',
                'La obligación de desplegar cada commit a producción sin revisiones ni controles'
            ],
            correcta: 0,
            bien: 'Correcto: DevOps une prácticas culturales y técnicas para entregar valor confiable y aprender continuamente del servicio.',
            mal: 'Repasa las láminas «Qué es y qué no es DevOps» y «Fundamentos culturales y bucle DevOps».',
            objetivo: 'o1'
        },
        {
            pregunta: 'En la plataforma de préstamo de equipos, el código ya se fusionó en main. Desde el enfoque DevOps, ¿qué falta para considerarlo verdaderamente listo para operar?',
            opciones: [
                'Pruebas verificadas, instrucciones de operación, criterios de recuperación y observación del impacto tras entregar',
                'Nada más: fusionar la Pull Request cierra toda responsabilidad del equipo',
                'Omitir las instrucciones de soporte para entregar más rápido',
                'Esperar a que ocurra una queja de usuarios antes de definir cómo recuperar el servicio'
            ],
            correcta: 0,
            bien: 'Exacto: la responsabilidad compartida abarca construcción, pruebas, operación y mejora continua.',
            mal: 'Recuerda el ejemplo de la lámina «Fundamentos culturales y bucle DevOps» sobre cuándo una funcionalidad está terminada en DevOps.',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál es la diferencia central entre Entrega Continua (CD) y Despliegue Continuo?',
            opciones: [
                'En Entrega Continua la versión queda lista y una decisión humana autoriza pasar a producción; en Despliegue Continuo la publicación es automática tras cumplir los controles',
                'Entrega Continua solo existe en GitHub Actions y Despliegue Continuo solo existe en AWS',
                'Entrega Continua no ejecuta pruebas automáticas y Despliegue Continuo no usa control de versiones',
                'Son exactamente la misma práctica con dos nombres distintos'
            ],
            correcta: 0,
            bien: 'Muy bien: el punto de autorización hacia producción es lo que distingue ambas prácticas.',
            mal: 'Revisa la lámina «CI, entrega continua y despliegue continuo»: ¿dónde está el paso manual y dónde es automático?',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Por qué conviene construir una sola vez un artefacto versionado (ej. v1.2 con el hash del commit) y promoverlo por Pruebas, Preproducción y Producción?',
            opciones: [
                'Para evitar diferencias no controladas entre lo que se probó y lo que finalmente se despliega, manteniendo trazabilidad exacta',
                'Para compartir las mismas contraseñas de producción dentro del ambiente de pruebas',
                'Porque Git impide compilar código más de una vez al día',
                'Para evitar tener que ejecutar pruebas de instalación en preproducción'
            ],
            correcta: 0,
            bien: 'Correcto: promover el mismo artefacto verificado garantiza que el código desplegado coincide exactamente con el probado.',
            mal: 'Repasa la lámina «Promoción del mismo artefacto y ambientes».',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Qué diferencia a Blue-green de Canary, y qué precaución clave exige la recuperación cuando hubo cambios en la base de datos?',
            opciones: [
                'Blue-green alterna entre dos ambientes equivalentes y Canary expone a un grupo reducido; revertir código no revierte automáticamente migraciones de datos',
                'Canary apaga todo el servicio y Blue-green nunca requiere dos ambientes compatibles',
                'Revertir el código con Git restaura automáticamente cualquier migración de base de datos sin necesidad de respaldos',
                'Ambas estrategias eliminan la necesidad de observar indicadores durante la liberación'
            ],
            correcta: 0,
            bien: 'Excelente: la liberación gradual reduce el riesgo, y las migraciones de datos exigen compatibilidad y respaldos probados.',
            mal: 'Revisa la lámina «Estrategias de liberación y recuperación» y su advertencia sobre bases de datos.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Un equipo aumenta su frecuencia de despliegues (de 1 a 2,5 por semana), pero su tasa de fallos sube a 20 %. ¿Qué principio de observabilidad y uso de indicadores debe aplicar?',
            opciones: [
                'Revisar controles de calidad y recuperación con registros, métricas y trazas sin exponer secretos, usando los indicadores para mejorar el sistema y no para clasificar personas',
                'Guardar tokens y contraseñas en los logs para depurar más rápido',
                'Usar la tasa de fallos para calificar individualmente a cada desarrollador del equipo',
                'Dejar de medir fallos para que el tablero se vea más limpio'
            ],
            correcta: 0,
            bien: 'Sobresaliente: la observabilidad segura y ética fortalece el sistema sin comprometer privacidad ni la cultura de aprendizaje.',
            mal: 'Repasa la lámina «Observabilidad e indicadores operativos» sobre pilares de observabilidad, seguridad en logs y propósito de los indicadores.',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.cq) responderComprueba(b);
        else if (b.dataset.cu) seleccionarCult(b.dataset.cu, b);
        else if (b.dataset.cd) seleccionarCD(b.dataset.cd, b);
        else if (b.dataset.am) seleccionarAmb(b.dataset.am, b);
        else if (b.dataset.est) seleccionarEst(b.dataset.est, b);
        else if (b.dataset.obs) seleccionarObs(b.dataset.obs, b);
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
                alto: '¡Excelente dominio de DevOps y entrega continua! Conectas cultura, CI/CD, estrategias seguras y observabilidad.',
                medio: 'Muy buen avance. Repasa la promoción de artefactos y las estrategias de liberación para afianzar cada concepto.',
                bajo: 'Recorre de nuevo las diferencias entre CI/CD, las estrategias de recuperación y las misiones para consolidar el tema.'
            }
        }
    });

    // Se registra después del motor: cuando corre, la opción ya está marcada como ok o mal
    document.addEventListener('click', explicarCaso);
})();
