/* =========================================================
   OVA Kanban, métricas de flujo y herramientas de gestión de proyectos
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-kanban-metricas-de-flujo-y-herramientas-v1',
        xpMax: 180,
        descubrimientos: ['tablero', 'metricas', 'cfd', 'little', 'herramientas', 'integracion'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- 3.1 Tablero Kanban y políticas ---------- */
    const COLS = {
        todo: {
            ico: 'clipboard-list',
            etq: 'Antes del punto de inicio',
            nombre: 'Por hacer (HU05, HU06)',
            texto: '<b>Política de transición:</b> historia comprendida, ordenada y disponible para iniciar. Todavía no ha cruzado el punto de inicio, por lo que <b>no</b> se cuenta como WIP.'
        },
        dev: {
            ico: 'code-xml',
            etq: 'Límite WIP 2/2 (lleno)',
            nombre: 'Desarrollo (HU03, HU04)',
            texto: '<b>Política de transición:</b> se inicia solo si existe capacidad y criterios claros, registrando fecha de inicio. Al estar en 2/2, no entra otra historia hasta liberar espacio.'
        },
        val: {
            ico: 'flask-conical',
            etq: 'Límite WIP 1/1 (lleno)',
            nombre: 'Validación (HU02)',
            texto: '<b>Política de transición:</b> código integrado y listo para comprobar criterios y pruebas. Como alcanzó su límite (1/1), el equipo ayuda a resolver esta etapa antes de iniciar algo nuevo.'
        },
        done: {
            ico: 'circle-check',
            etq: 'Después del punto de finalización',
            nombre: 'Hecho (HU01)',
            texto: '<b>Política de transición:</b> cumple la Definición de Hecho (DoD) acordada y registra su fecha de finalización para calcular tiempo de ciclo y rendimiento.'
        }
    };
    const colVistas = new Set(['todo']);

    function seleccionarCol(id, boton) {
        const d = COLS[id];
        if (!d) return;
        colVistas.add(id);
        $$('[data-cols] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.col === id);
            if (colVistas.has(b.dataset.col)) b.classList.add('visto');
        });
        $('[data-col-icono]').innerHTML = I(d.ico);
        $('[data-col-capa]').textContent = `Estado ${colVistas.size} de 4 · ${d.etq}`;
        $('[data-col-nombre]').textContent = d.nombre;
        $('[data-col-texto]').innerHTML = d.texto;
        if (colVistas.size === 4) descubrir('tablero', boton);
    }

    /* ---------- 3.2 Métricas de flujo (día 10) ---------- */
    const METRICAS = {
        wip: { ico: 'layers', titulo: 'WIP al día 10 = 2 elementos', texto: 'Cantidad de elementos iniciados sin finalizar en ese instante: HU04 y HU05. No confundir rendimiento (elementos/período) con velocidad de Scrum (puntos/Sprint).' },
        thr: { ico: 'trending-up', titulo: 'Rendimiento = 0,3 elementos/día', texto: 'Se finalizaron 3 elementos (HU01, HU02, HU03) en una ventana de 10 días: 3 ÷ 10 = 0,3 elementos por día.' },
        cyc: { ico: 'clock', titulo: 'Ciclo promedio = 3,67 días', texto: 'Solo con los terminados: (2 + 4 + 5) ÷ 3 = 3,67 días entre inicio y fin. Nunca mezcles la edad de los elementos abiertos en este promedio.' },
        lead: { ico: 'route', titulo: 'Lead time promedio = 5 días', texto: 'Desde recepción hasta fin para los 3 terminados: HU01 (3−0=3), HU02 (6−1=5), HU03 (9−2=7) → (3 + 5 + 7) ÷ 3 = 5 días.' },
        edad: { ico: 'triangle-alert', titulo: 'Edad: HU04 = 5 días · HU05 = 2 días', texto: 'Al día 10, HU04 (10−5=5 días) supera el ciclo promedio (3,67 días). No prueba un fallo por sí solo, pero justifica inspeccionar posibles bloqueos.' }
    };
    const metVistas = new Set(['wip']);

    function seleccionarMetrica(id, boton) {
        const d = METRICAS[id];
        if (!d) return;
        metVistas.add(id);
        $$('[data-met]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.met === id));
            if (metVistas.has(b.dataset.met)) b.classList.add('visto');
        });
        $('[data-met-icono]').innerHTML = I(d.ico);
        $('[data-met-titulo]').textContent = d.titulo;
        $('[data-met-texto]').textContent = d.texto;
        if (metVistas.size === 5) descubrir('metricas', boton);
    }

    /* ---------- 3.3 CFD días 1 a 5 ---------- */
    const CFD = {
        1: { p: 6, d: 2, v: 0, h: 0, alerta: false, titulo: 'Flujo recién iniciado', texto: 'Hay 6 elementos pendientes y 2 en Desarrollo. Avanza hasta el día 5 para observar qué etapa acumula trabajo mientras la entrega avanza lento.' },
        2: { p: 4, d: 2, v: 1, h: 1, alerta: false, titulo: 'Primer elemento entregado', texto: 'HU01 llega a Hecho y 1 elemento pasa a Validación. Desarrollo mantiene su límite de 2 elementos.' },
        3: { p: 2, d: 2, v: 3, h: 1, alerta: true, titulo: 'Alerta temprana en Validación', texto: 'Validación sube de 1 a 3 elementos mientras Hecho sigue en 1: la salida de Desarrollo supera la capacidad actual de validación.' },
        4: { p: 1, d: 1, v: 4, h: 2, alerta: true, titulo: 'Acumulación persistente (4 en Validación)', texto: 'La banda de Validación alcanza 4 elementos. El equipo debe revisar disponibilidad de ambiente, datos de prueba y revisores.' },
        5: { p: 0, d: 1, v: 4, h: 3, alerta: true, titulo: 'Cuello de botella confirmado', texto: 'Ya no quedan pendientes, pero Validación mantiene 4 elementos acumulados. El foco de mejora está en Validación, no en acelerar Desarrollo.' }
    };
    const diasVistos = new Set(['1']);

    function seleccionarDia(dia, boton) {
        const d = CFD[dia];
        if (!d) return;
        diasVistos.add(String(dia));
        $$('[data-dia]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.dia === String(dia)));
            if (diasVistos.has(b.dataset.dia)) b.classList.add('visto');
        });
        $('[data-cfd-p]').textContent = d.p;
        $('[data-cfd-d]').textContent = d.d;
        $('[data-cfd-v]').textContent = d.v;
        $('[data-cfd-h]').textContent = d.h;
        $('[data-cfd-bp]').style.width = `${(d.p / 8) * 100}%`;
        $('[data-cfd-bd]').style.width = `${(d.d / 8) * 100}%`;
        $('[data-cfd-bv]').style.width = `${(d.v / 8) * 100}%`;
        $('[data-cfd-bh]').style.width = `${(d.h / 8) * 100}%`;
        $('[data-cfd-vf]').classList.toggle('alerta', d.alerta);
        $('[data-cfd-etq]').textContent = `Día ${dia} de 5 · ${d.alerta ? 'Banda de Validación ensanchándose' : 'Flujo en marcha'}`;
        $('[data-cfd-icono]').innerHTML = I(d.alerta ? 'triangle-alert' : 'chart-column');
        $('[data-cfd-titulo]').textContent = d.titulo;
        $('[data-cfd-texto]').textContent = d.texto;
        if (diasVistos.has('5') || diasVistos.size >= 4) descubrir('cfd', boton);
    }

    /* ---------- 3.4 Experimento de mejora y Ley de Little ---------- */
    let vioTrampa = false;
    let vioExp = false;

    function simularLittle(modo, boton) {
        const esTrampa = modo === 'trampa';
        if (esTrampa) vioTrampa = true; else vioExp = true;

        ['[data-exp-f1]', '[data-exp-f2]', '[data-exp-f3]'].forEach(sel => {
            const el = $(sel);
            el.classList.toggle('alerta', esTrampa);
            el.classList.toggle('ahorro', !esTrampa);
        });

        $('[data-lit-etq]').textContent = esTrampa
            ? 'Atajo riesgoso · Falsa mejora del flujo'
            : 'Experimento acotado (2 semanas) · Mejora verificable';
        $('[data-lit-icono]').innerHTML = I(esTrampa ? 'triangle-alert' : 'shield-check');
        $('[data-lit-titulo]').textContent = esTrampa
            ? 'Bajar tiempos sin pruebas daña el valor'
            : 'Colaborar en pruebas y bajar WIP de Desarrollo';
        $('[data-lit-texto]').textContent = esTrampa
            ? 'Eliminar pruebas o dividir tarjetas artificialmente infla el rendimiento aparente, pero aumenta defectos y retrabajo. No es una mejora real.'
            : 'El equipo comparte pruebas, prepara datos reutilizables y baja temporalmente el WIP de Desarrollo. Durante 2 semanas mide ciclo, rendimiento, edad y defectos.';

        if (vioTrampa && vioExp) descubrir('little', boton);
    }

    /* ---------- 3.5 Herramientas digitales ---------- */
    const HERR = {
        trello: { ico: 'layout-grid', titulo: 'Trello', texto: 'Tableros, listas y tarjetas sencillos para representar estados y políticas explícitas. Si no tiene límites WIP nativos, documéntalos en el título de columna.' },
        jira: { ico: 'sliders-horizontal', titulo: 'Jira', texto: 'Ofrece Product Backlog, tableros Scrum y Kanban e informes de flujo (como CFD y tiempo de ciclo) según la configuración del proyecto.' },
        gh: { ico: 'code-xml', titulo: 'GitHub Projects', texto: 'Vincula directamente incidencias, pull requests y trabajo del proyecto con el repositorio de código y vistas de tablero.' },
        az: { ico: 'panels-top-left', titulo: 'Azure Boards', texto: 'Gestiona elementos de trabajo, tableros y seguimiento de requisitos con configuración explícita de columnas y límites de WIP.' }
    };
    const herVistas = new Set(['trello']);

    function seleccionarHerr(id, boton) {
        const d = HERR[id];
        if (!d) return;
        herVistas.add(id);
        $$('[data-her]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.her === id));
            if (herVistas.has(b.dataset.her)) b.classList.add('visto');
        });
        $('[data-her-icono]').innerHTML = I(d.ico);
        $('[data-her-titulo]').textContent = d.titulo;
        $('[data-her-texto]').textContent = d.texto;
        if (herVistas.size === 4) descubrir('herramientas', boton);
    }

    /* ---------- 3.6 Scrum vs. Kanban + Integración ---------- */
    const SK = {
        org: { s: 'Sprints de duración fija y objetivos claros de producto y Sprint.', k: 'Flujo de trabajo definido, visible y controlado con límites WIP.' },
        rol: { s: 'Product Owner, Scrum Master y Developers.', k: 'No prescribe esas tres responsabilidades; se adapta al equipo actual.' },
        seg: { s: 'Objetivo del Sprint, Sprint Backlog e Incremento verificable.', k: 'WIP, edad del elemento, tiempo de ciclo y rendimiento.' },
        mej: { s: 'Sprint Review (producto) y Sprint Retrospective (proceso).', k: 'Gestión activa de bloqueos y mejora continua del flujo con experimentos.' }
    };

    function seleccionarSK(id) {
        const d = SK[id];
        if (!d) return;
        $$('[data-sk]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sk === id)));
        $('[data-sk-s]').textContent = d.s;
        $('[data-sk-k]').textContent = d.k;
    }

    function responderCaso(op, boton) {
        const ok = op === 'comb';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Integración acertada!</b> Scrum estructura los Sprints de desarrollo mientras Kanban optimiza el flujo interno con límites WIP; luego, en soporte, el flujo continuo atiende solicitudes de distinta urgencia.`
            : `${I('triangle-alert')} <b>Revisa la relación:</b> Scrum y Kanban no son excluyentes; combinar prácticas de flujo dentro de Scrum mejora la visibilidad y las decisiones.`;
        if (ok) descubrir('integracion', boton);
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: 'En un tablero con Por hacer (2 tarjetas), Desarrollo (2 tarjetas, una bloqueada), Validación (1 tarjeta) y Hecho (1 tarjeta), ¿cuál es el WIP total?',
            opciones: [
                '3 elementos, porque solo cuentan las tarjetas iniciadas sin finalizar y el elemento bloqueado sigue contando como WIP',
                '2 elementos, porque el elemento bloqueado sale del conteo hasta que se resuelva',
                '5 elementos, porque Por hacer también forma parte del trabajo en curso',
                '6 elementos, porque se suman todas las tarjetas visibles en el tablero'
            ],
            correcta: 0,
            bien: 'Correcto: el WIP incluye todo elemento entre el punto de inicio y el de finalización, sin excluir los bloqueados.',
            mal: 'Recuerda qué columnas están entre inicio y fin y qué pasa con una tarjeta bloqueada.',
            objetivo: 'o1'
        },
        {
            pregunta: 'En el tablero de ejemplo (Desarrollo 2/2, Validación 1/1), ¿qué ocurriría si se aumenta el límite de Desarrollo a 5 mientras Validación sigue completando 1 elemento a la vez?',
            opciones: [
                'Aumentaría la acumulación en Validación y el tiempo de ciclo, sin mejorar la entrega final de valor',
                'Se duplicaría automáticamente la velocidad de Validación y entrega al usuario',
                'Desaparecerían los bloqueos porque habría más personas programando',
                'Se cumpliría mejor el sistema de tracción (pull)'
            ],
            correcta: 0,
            bien: 'Exacto: empujar más trabajo hacia un cuello de botella solo aumenta el inventario en espera y retrasa la entrega.',
            mal: 'Piensa en el sistema pull: si la salida de Validación es 1, ¿qué pasa si Desarrollo produce 5?',
            objetivo: 'o1'
        },
        {
            pregunta: 'Una solicitud se recibe el día 1, comienza a trabajarse el día 4 y se finaliza el día 9. ¿Cuál es su lead time y cuál su tiempo de ciclo?',
            opciones: [
                'Lead time = 8 días (desde recepción) y tiempo de ciclo = 5 días (desde inicio)',
                'Lead time = 5 días y tiempo de ciclo = 8 días',
                'Ambos valen 9 días porque es el día en que se cerró la tarjeta',
                'No pueden calcularse sin saber cuántos puntos de historia tenía'
            ],
            correcta: 0,
            bien: 'Muy bien: lead time mide desde la recepción (9 − 1 = 8) y tiempo de ciclo desde el inicio del trabajo (9 − 4 = 5).',
            mal: 'Compara el punto de partida de cada métrica: recepción (día 1) vs. inicio de trabajo (día 4).',
            objetivo: 'o2'
        },
        {
            pregunta: 'En el CFD de 5 días la banda de Validación crece de 0 a 4 elementos; además, un flujo estable tiene WIP promedio de 6 y rendimiento de 2 elementos/día. ¿Qué concluyes?',
            opciones: [
                'Validación muestra un cuello de botella que merece investigación, y la Ley de Little estima un ciclo promedio de 3 días bajo estabilidad',
                'El problema está en Pendientes porque llegó a cero en el día 5',
                'La Ley de Little garantiza un tiempo de ciclo exacto de 12 días para cada tarjeta nueva',
                'Conviene eliminar las pruebas de Validación para reducir la banda de inmediato'
            ],
            correcta: 0,
            bien: 'Correcto: el ensanchamiento persistente señala acumulación en Validación y la Ley de Little relaciona promedios (6 ÷ 2 = 3 días).',
            mal: 'Revisa el CFD (lámina 3.3) y la fórmula WIP ≈ rendimiento × ciclo (lámina 3.4).',
            objetivo: 'o2'
        },
        {
            pregunta: 'Al configurar un tablero digital para el proyecto académico y proponer un experimento de mejora, ¿qué práctica es correcta?',
            opciones: [
                'Usar datos simulados sin credenciales reales, definir un cambio acotado y evaluarlo con métricas sin sacrificar la calidad',
                'Guardar contraseñas reales de la base de datos en las tarjetas para que todo el equipo acceda rápido',
                'Dividir cada historia en cinco microtarjetas artificiales para inflar el rendimiento en el informe',
                'Dejar que la herramienta imponga sus columnas por defecto aunque no reflejen el flujo real'
            ],
            correcta: 0,
            bien: 'Excelente: proteges la seguridad, mantienes la calidad y evalúas experimentos honestos con evidencia.',
            mal: 'Recuerda las alertas de seguridad en herramientas (3.5) y de falsas mejoras del flujo (3.4).',
            objetivo: 'o3'
        },
        {
            pregunta: '¿Cómo se relacionan Scrum y Kanban en la plataforma de préstamo de equipos y su etapa posterior de soporte?',
            opciones: [
                'No son excluyentes: puede usarse Scrum con prácticas Kanban y límites WIP durante los Sprints, y flujo continuo en soporte de solicitudes urgentes',
                'Son opuestos incompatibles: si se usa Kanban se deben eliminar el Product Owner y las revisiones',
                'Kanban reemplaza por completo las historias de usuario y los criterios de aceptación',
                'Scrum solo sirve para soporte de urgencias y Kanban solo sirve para proyectos sin métricas'
            ],
            correcta: 0,
            bien: 'Sobresaliente: elegir y combinar prácticas según demanda, incertidumbre y coordinación demuestra dominio completo de la Unidad 2.',
            mal: 'Revisa la lámina de integración Scrum + Kanban (3.6): ¿son excluyentes o complementarios?',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.col) seleccionarCol(b.dataset.col, b);
        else if (b.dataset.met) seleccionarMetrica(b.dataset.met, b);
        else if (b.dataset.dia) seleccionarDia(b.dataset.dia, b);
        else if (b.dataset.her) seleccionarHerr(b.dataset.her, b);
        else if (b.dataset.sk) seleccionarSK(b.dataset.sk);
        else if (b.dataset.caso) responderCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'lit-trampa': b => simularLittle('trampa', b),
            'lit-exp': b => simularLittle('exp', b)
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente cierre de la Unidad 2! Dominas Kanban, métricas de flujo, herramientas e integración con Scrum.',
                medio: 'Muy buen avance. Repasa las láminas de métricas y CFD y vuelve a intentarlo para afianzar cada cálculo.',
                bajo: 'Recorre de nuevo el tablero interactivo, el ejercicio del día 10 y las misiones: te ayudarán a consolidar el tema.'
            }
        }
    });
})();
