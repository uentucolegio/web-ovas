/* =========================================================
   OVA Proceso de software y sus actividades fundamentales
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proceso-de-software-y-sus-actividades-fundamentales-v1',
        xpMax: 180,
        descubrimientos: ['estructura', 'piezas', 'actividades', 'transversales', 'contexto', 'levantamiento'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, estado, mezclar, retro, registrar } = ova;

    /* ---------- Comprobación breve: el descubrimiento se gana al responder bien ---------- */
    const COMPRUEBA = {
        estructura: {
            pregunta: 'En la app de citas, ¿cuál de estos elementos es un producto de trabajo?',
            correcta: 'El mapa del proceso', otras: ['La norma de privacidad', 'La necesidad de la clínica'],
            bien: 'Correcto: el mapa es una evidencia que deja el trabajo. La norma y la necesidad son entradas del proceso.',
            mal: 'Un producto de trabajo es algo que el equipo elabora. ¿Cuáles de estos elementos ya existían antes de empezar?'
        },
        piezas: {
            pregunta: '«Probar el formulario de homologación con tres estudiantes el martes». ¿Qué pieza es?',
            correcta: 'Tarea', otras: ['Proceso', 'Producto de trabajo'],
            bien: 'Correcto: es una acción concreta que se le puede asignar a una persona.',
            mal: '¿Es todo el trabajo coordinado, un resultado que se guarda o una acción concreta?'
        },
        contexto: {
            pregunta: 'Un emprendimiento de Montería prueba una idea nueva con diez usuarios cada semana. ¿Qué proceso le conviene?',
            correcta: 'Ciclos cortos y validación frecuente', otras: ['Comité formal para cada cambio', 'Evidencias auditables en cada hito'],
            bien: 'Correcto: con alta incertidumbre, usuarios disponibles y poca regulación conviene aprender rápido.',
            mal: 'Compara con los dos escenarios: ¿se parece más al hospital regulado o a la app experimental?'
        },
        levantamiento: {
            pregunta: 'Los coordinadores dicen que el trámite tarda dos días y los estudiantes dicen que dos semanas. ¿Qué haces?',
            correcta: 'Contrastar con observación y registros', otras: ['Promediar las dos respuestas', 'Aceptar la versión de los coordinadores'],
            bien: 'Correcto: triangular es cruzar varias fuentes antes de convertir una opinión en requisito.',
            mal: 'Ninguna de las dos versiones está comprobada. ¿Cómo consigues otra evidencia?'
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

    /* ---------- 3.1 Estructura del proceso (recorrido paso a paso) ---------- */
    const PASOS_EST = [
        {
            etq: 'Paso 1 de 4 · Caso: app de citas en una clínica de Montería',
            ico: 'flag',
            titulo: 'Entradas y contexto',
            texto: 'La clínica pierde citas por llamadas sin responder y maneja datos de pacientes con normas de privacidad. Ese contexto define el rigor del proceso.',
            clave: 'El objetivo del proceso no es crear burocracia, sino hacer visible y controlable el trabajo.'
        },
        {
            etq: 'Paso 2 de 4 · Caso: app de citas en una clínica de Montería',
            ico: 'users',
            titulo: 'Personas, métodos y herramientas',
            texto: 'Analistas, desarrolladores, recepcionistas y médicos coordinan el trabajo apoyados en técnicas de entrevista, prototipos, control de versiones y pruebas.',
            clave: 'Las decisiones dependen tanto de la cultura y comunicación del equipo como de las herramientas.'
        },
        {
            etq: 'Paso 3 de 4 · Caso: app de citas en una clínica de Montería',
            ico: 'sliders-horizontal',
            titulo: 'Controles y gestión del cambio',
            texto: 'Antes de pasar a la siguiente etapa se revisan criterios de aceptación, seguridad de datos y se evalúa el impacto de cualquier cambio en las reglas de citas.',
            clave: 'El nivel de formalidad debe ser coherente con el riesgo, la criticidad y los stakeholders.'
        },
        {
            etq: 'Paso 4 de 4 · Caso: app de citas en una clínica de Montería',
            ico: 'package',
            titulo: 'Productos de trabajo y valor',
            texto: 'Se entregan evidencias verificables: mapa de proceso, historias de usuario, código probado y una app operando que podrá evolucionar con nuevas especialidades.',
            clave: 'Un proceso repetible y observable convierte una necesidad en software sostenible.'
        }
    ];
    let estIdx = 0;

    function pintarEstructura(i) {
        estIdx = i;
        const p = PASOS_EST[i];
        $$('[data-est-pasos] li').forEach((li, idx) => {
            li.classList.toggle('actual', idx === i);
            li.classList.toggle('hecho', idx < i);
        });
        $('[data-est-etq]').textContent = p.etq;
        $('[data-est-icono]').innerHTML = I(p.ico);
        $('[data-est-titulo]').textContent = p.titulo;
        $('[data-est-texto]').textContent = p.texto;
        $('[data-est-clave]').innerHTML = `${I('sparkles')} <b>Clave:</b> ${p.clave}`;
    }

    /* ---------- 3.2 Cinco piezas que no debes confundir ---------- */
    const PIEZAS = {
        proceso: {
            ico: 'cog', capa: 'Nivel macro', nombre: 'Proceso de software',
            texto: 'Conjunto coordinado de trabajo orientado a producir, entregar y evolucionar el sistema de homologación. Responde a <b>qué trabajo debe hacerse y cómo se gobierna</b>.'
        },
        actividad: {
            ico: 'layers', capa: 'Agrupación con objetivo', nombre: 'Actividad',
            texto: 'Conjunto de acciones con un fin específico dentro del proceso. Ejemplo: <b>validación de requisitos</b> con coordinadores académicos antes de diseñar.'
        },
        tarea: {
            ico: 'check', capa: 'Unidad ejecutable', nombre: 'Tarea',
            texto: 'Acción concreta y asignable a una persona. Ejemplo: <b>entrevistar al responsable del trámite</b> de homologación para conocer excepciones.'
        },
        producto: {
            ico: 'file-text', capa: 'Evidencia o resultado', nombre: 'Producto de trabajo',
            texto: 'Artefacto tangible que deja el trabajo realizado. Ejemplo: <b>mapa del proceso actual, historias de usuario, prototipo, código o casos de prueba</b>.'
        },
        ciclo: {
            ico: 'repeat', capa: 'Organización en el tiempo', nombre: 'Modelo de ciclo de vida',
            texto: 'Estructura que ordena y relaciona las actividades a lo largo del tiempo (cascada, incremental, espiral o iterativo). Responde a <b>cómo se organizan las etapas</b>.'
        }
    };
    const piezasVistas = new Set(['proceso']);

    function seleccionarPieza(id, boton) {
        const d = PIEZAS[id];
        if (!d) return;
        piezasVistas.add(id);
        $$('[data-piezas] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pieza === id);
            if (piezasVistas.has(b.dataset.pieza)) b.classList.add('visto');
        });
        $('[data-pz-icono]').innerHTML = I(d.ico);
        $('[data-pz-capa]').textContent = `${d.capa} · ${piezasVistas.size} de 5 inspeccionadas`;
        $('[data-pz-nombre]').textContent = d.nombre;
        $('[data-pz-texto]').innerHTML = d.texto;
        if (piezasVistas.size === 5) comprobar('piezas');
    }

    /* ---------- 3.3 Las cuatro actividades fundamentales ---------- */
    const ACTIVIDADES = {
        especificacion: {
            ico: 'clipboard-list',
            flujo: 'Contexto → Stakeholders → Requisitos → Criterios',
            titulo: '1. Especificación del software',
            texto: 'Acuerda qué problema se resuelve, bajo qué restricciones y con qué criterios de aceptación. Productos: mapa de procesos, historias de usuario, prototipos y reglas de negocio.',
            riesgo: 'construir rápido un sistema que no resuelve el problema real o ignora restricciones normativas.'
        },
        desarrollo: {
            ico: 'code-xml',
            flujo: 'Arquitectura y diseño ↔ Implementación ↔ Integración',
            titulo: '2. Desarrollo: diseño e implementación',
            texto: 'Transforma la especificación en una solución ejecutable. Una decisión de arquitectura o una integración puede obligar a revisar interfaces o requisitos.',
            riesgo: 'diseñar sin retroalimentación técnica y descubrir incompatibilidades cuando ya se escribió casi todo el código.'
        },
        validacion: {
            ico: 'shield-check',
            flujo: 'Unidad → Integración → Sistema → Aceptación',
            titulo: '3. Validación del software',
            texto: 'Obtiene evidencia desde etapas tempranas de que el producto cumple requisitos y resuelve la necesidad. Combina revisiones, prototipos, pruebas y aceptación.',
            riesgo: 'reducir la validación a «probar al final», cuando corregir un error de concepto cuesta mucho más.'
        },
        evolucion: {
            ico: 'refresh-cw',
            flujo: 'Uso → Cambio solicitado → Análisis de impacto → Prueba',
            titulo: '4. Evolución del software',
            texto: 'Gestiona correcciones, adaptaciones y mejoras durante la vida útil del producto. Cada cambio analiza impacto, conserva trazabilidad y vuelve a validar.',
            riesgo: 'aplicar parches sin control ni pruebas, rompiendo funciones que ya operaban bien.'
        }
    };
    const actVistas = new Set(['especificacion']);
    let retroActivada = false;

    function seleccionarActividad(id, origen) {
        const a = ACTIVIDADES[id];
        if (!a) return;
        actVistas.add(id);
        $$('[data-act]').forEach(g => {
            g.classList.toggle('activo', g.dataset.act === id);
            if (actVistas.has(g.dataset.act)) g.classList.add('visto');
        });
        $('[data-act-icono]').innerHTML = I(a.ico);
        $('[data-act-flujo]').textContent = a.flujo;
        $('[data-act-titulo]').textContent = a.titulo;
        $('[data-act-texto]').textContent = a.texto;
        $('[data-act-riesgo]').innerHTML = `${I('triangle-alert')} <b>Riesgo si se descuida:</b> ${a.riesgo}`;
        if (actVistas.size === 4 && retroActivada) descubrir('actividades', origen);
    }

    /* ---------- 3.4 Actividades transversales (interruptores) ---------- */
    const TRANS = {
        plan: { ico: 'calendar-days', nombre: 'Planificación y seguimiento', falla: 'El alcance crece sin control, no hay hitos claros ni responsables y las fechas se incumplen sin aviso.' },
        riesgos: { ico: 'triangle-alert', nombre: 'Gestión de riesgos', falla: 'Las incertidumbres técnicas, de seguridad o de tiempo explotan de sorpresa en plena entrega.' },
        config: { ico: 'git-compare', nombre: 'Gestión de configuración y cambios', falla: 'Se sobrescribe código, se pierde la trazabilidad entre requisitos y pruebas, y nadie sabe qué versión está en producción.' },
        calidad: { ico: 'shield-check', nombre: 'Aseguramiento de la calidad', falla: 'No existen criterios ni revisiones: los defectos llegan directo al usuario final.' },
        medicion: { ico: 'gauge', nombre: 'Medición y mejora', falla: 'El equipo repite los mismos errores en cada entrega porque no recopila datos de su desempeño.' },
        comunicacion: { ico: 'message-circle', nombre: 'Comunicación y coordinación', falla: 'Negocio, usuarios y equipo técnico asumen cosas distintas y construyen soluciones desconectadas.' }
    };
    const transProbadas = new Set();

    function alternarTransversal(btn) {
        const id = btn.dataset.tr;
        const d = TRANS[id];
        if (!d) return;
        const apagado = btn.classList.toggle('apagado');
        btn.setAttribute('aria-pressed', String(!apagado));
        $('.int-estado', btn).textContent = apagado ? 'OFF' : 'ON';
        if (apagado) transProbadas.add(id);

        const activas = $$('[data-trans] .interruptor:not(.apagado)').length;
        $('[data-tr-icono]').innerHTML = I(apagado ? 'triangle-alert' : d.ico);
        $('[data-tr-capa]').textContent = `Estado del tablero · ${activas}/6 activas`;
        if (apagado) {
            $('[data-tr-titulo]').textContent = `Sin ${d.nombre}`;
            $('[data-tr-texto]').textContent = d.falla;
        } else {
            $('[data-tr-titulo]').textContent = `${d.nombre} reactivada`;
            $('[data-tr-texto]').textContent = 'Vuelve a sostener las actividades fundamentales a lo largo del ciclo de vida.';
        }
        const est = $('[data-tr-estado]');
        est.classList.toggle('mal', activas < 6);
        est.innerHTML = activas === 6
            ? `${I('circle-check')} Proceso estable · Soportes activos`
            : `${I('triangle-alert')} Alerta: ${6 - activas} actividad(es) de soporte apagada(s)`;

        if (transProbadas.size >= 3) descubrir('transversales', btn);
    }

    /* ---------- 3.5 Contexto organizacional ---------- */
    const ESCENARIOS = {
        regulado: {
            dims: [
                '<b>Estrategia:</b> evitar errores clínicos y cumplir auditorías.',
                '<b>Stakeholders:</b> médicos, enfermería, auditoría y TI; agenda limitada.',
                '<b>Regulación:</b> estrictas normas de privacidad de historia clínica.',
                '<b>Tecnología:</b> integración obligatoria con sistemas legados.',
                '<b>Cultura:</b> aprobación formal por comités antes de pasar a producción.'
            ],
            m1: ['Alto', 90], m2: ['Baja', 25], m3: ['Crítica', 95],
            concl: 'requiere verificación formal, control de versiones estricto y evidencias auditables en cada hito.'
        },
        experimental: {
            dims: [
                '<b>Estrategia:</b> validar rápido una idea nueva en el mercado local.',
                '<b>Stakeholders:</b> fundadores y usuarios piloto con feedback semanal.',
                '<b>Regulación:</b> baja carga normativa inicial (datos básicos de cuenta).',
                '<b>Tecnología:</b> servicios en la nube flexibles y prototipos rápidos.',
                '<b>Cultura:</b> equipo pequeño, decisiones ágiles y aprendizaje continuo.'
            ],
            m1: ['Ligero', 30], m2: ['Alta', 85], m3: ['Moderada', 45],
            concl: 'favorece iteraciones cortas, entregas frecuentes y validación temprana con usuarios reales.'
        }
    };
    const escVistos = new Set(['regulado']);

    function seleccionarEscenario(id, btn) {
        const e = ESCENARIOS[id];
        if (!e) return;
        escVistos.add(id);
        $$('[data-esc]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.esc === id)));
        $('[data-esc-dims]').innerHTML = e.dims.map(t => `<li>${t}</li>`).join('');
        $('[data-ctx-m1]').textContent = e.m1[0]; $('[data-ctx-b1]').style.width = `${e.m1[1]}%`;
        $('[data-ctx-m2]').textContent = e.m2[0]; $('[data-ctx-b2]').style.width = `${e.m2[1]}%`;
        $('[data-ctx-m3]').textContent = e.m3[0]; $('[data-ctx-b3]').style.width = `${e.m3[1]}%`;
        $('[data-ctx-concl]').innerHTML = `${I('compass')} <b>Efecto en el proceso:</b> ${e.concl}`;
        if (escVistos.size === 2) comprobar('contexto');
    }

    /* ---------- 3.6 Levantamiento y triangulación ---------- */
    const TECNICAS = {
        entrevista: {
            ico: 'message-square', prod: 'Producto: guion, notas y hallazgos validados',
            titulo: 'Entrevista con coordinadores',
            texto: 'Permite profundizar en reglas y excepciones. <b>Hallazgo:</b> cada programa académico tiene fechas y criterios de evaluación distintos para las prácticas.'
        },
        observacion: {
            ico: 'search', prod: 'Producto: mapa AS-IS y evidencia de fricciones',
            titulo: 'Observación del flujo real',
            texto: 'Muestra tiempos, esperas y retrabajos reales. <b>Hallazgo:</b> las secretarias copian los mismos datos en tres hojas de cálculo distintas y los correos se pierden.'
        },
        taller: {
            ico: 'users', prod: 'Producto: acuerdos, mapa de actores y prioridades',
            titulo: 'Taller con tutores y estudiantes',
            texto: 'Alinea perspectivas y resuelve discrepancias. <b>Hallazgo:</b> tutores y estudiantes coinciden en priorizar alertas de fechas y cargue único de evidencias.'
        },
        documental: {
            ico: 'scroll-text', prod: 'Producto: restricciones, reglas de negocio y glosario',
            titulo: 'Análisis de formatos institucionales',
            texto: 'Revisa políticas, normas y registros vigentes. <b>Hallazgo:</b> existen actas oficiales de visita que deben conservar trazabilidad y firma de la empresa.'
        },
        encuesta: {
            ico: 'clipboard-list', prod: 'Producto: resultados cuantitativos y tendencias',
            titulo: 'Encuesta a estudiantes en práctica',
            texto: 'Amplía cobertura en grupos grandes. <b>Hallazgo:</b> el 78 % reporta demoras de más de una semana para confirmar la recepción de sus informes.'
        },
        sistemas: {
            ico: 'database', prod: 'Producto: inventario de sistemas y dependencias',
            titulo: 'Análisis de sistemas existentes',
            texto: 'Identifica integraciones y datos actuales. <b>Hallazgo:</b> el sistema académico institucional ya guarda los datos del estudiante y expone una consulta por código.'
        }
    };
    const tecUsadas = new Set(['entrevista']);

    function seleccionarTecnica(id, btn) {
        const t = TECNICAS[id];
        if (!t) return;
        tecUsadas.add(id);
        $$('[data-tecnicas] button').forEach(b => {
            b.classList.toggle('activa', b.dataset.tec === id);
            if (tecUsadas.has(b.dataset.tec)) b.classList.add('usada');
        });
        $('[data-tec-icono]').innerHTML = I(t.ico);
        $('[data-tec-prod]').textContent = t.prod;
        $('[data-tec-titulo]').textContent = t.titulo;
        $('[data-tec-texto]').innerHTML = t.texto;

        const tri = $('[data-triangulo]');
        if (tecUsadas.size >= 3) {
            tri.innerHTML = `${I('circle-check')} <b>¡Evidencia triangulada (${tecUsadas.size}/6 fuentes)!</b> Al cruzar fuentes confirmas duplicidad de datos, variaciones por programa y necesidad de trazabilidad antes de elegir un modelo.`;
            comprobar('levantamiento');
        } else {
            tri.innerHTML = `${I('route')} <b>Triangulación (${tecUsadas.size}/3 fuentes):</b> aplica al menos 3 técnicas para contrastar hallazgos y evitar requisitos basados en opiniones aisladas.`;
        }
    }

    /* =====================================================
       EVALUACIÓN: 6 preguntas nuevas (2 por cada objetivo)
       ===================================================== */
    const QUIZ = [
        {
            pregunta: 'En el proyecto de un sistema de homologación, «entrevistar al coordinador del trámite» y «mapa del proceso actual» corresponden respectivamente a:',
            opciones: ['Una tarea y un producto de trabajo', 'Un proceso y un modelo de ciclo de vida', 'Una actividad y un riesgo', 'Un modelo de ciclo de vida y una tarea'],
            correcta: 0,
            bien: 'Exacto: entrevistar es una tarea ejecutable y asignable; el mapa del proceso es el producto de trabajo (evidencia) que genera.',
            mal: 'Recuerda: la tarea es la acción concreta que ejecuta una persona, y el producto de trabajo es el resultado tangible.',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál es la diferencia fundamental entre un proceso de software y un modelo de ciclo de vida?',
            opciones: [
                'El proceso dice qué trabajo se hace; el ciclo de vida, cómo se ordena en el tiempo',
                'El proceso dice cómo se ordena el trabajo en el tiempo; el ciclo de vida, qué se hace',
                'El proceso es propio de lo ágil; el ciclo de vida, de los proyectos en cascada',
                'El proceso termina al programar; el ciclo de vida empieza cuando se prueba'
            ],
            correcta: 0,
            bien: 'Correcto: esta distinción te permitirá comparar luego cómo cascada, incremental, espiral o RUP organizan el mismo núcleo de actividades.',
            mal: 'Piensa en «qué trabajo se hace» frente a «cómo se ordenan y relacionan sus etapas en el tiempo».',
            objetivo: 'o1'
        },
        {
            pregunta: 'Durante el desarrollo de un módulo de pagos, el equipo descubre una restricción técnica que obliga a ajustar un requisito acordado. ¿Qué demuestra esta situación?',
            opciones: [
                'Que las actividades fundamentales se retroalimentan entre sí',
                'Que la especificación debió hacerse después de programar',
                'Que un requisito acordado no puede cambiar durante el desarrollo',
                'Que la evolución del software empezó antes de tiempo'
            ],
            correcta: 0,
            bien: 'Así es: en proyectos reales, especificación, desarrollo, validación y evolución se superponen y retroalimentan de forma continua.',
            mal: 'Revisa el ciclo de las cuatro actividades fundamentales: ¿son compartimentos aislados o se retroalimentan?',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Por qué la validación del software no debe reducirse a «probar al final» antes de entregar?',
            opciones: [
                'Porque validar desde el inicio detecta errores cuando corregirlos cuesta menos',
                'Porque al final del proyecto ya no es posible probar con los usuarios',
                'Porque las pruebas tempranas hacen innecesaria la prueba de aceptación',
                'Porque la validación revisa los documentos, y el código se verifica de otra manera'
            ],
            correcta: 0,
            bien: 'Correcto: definir criterios de aceptación verificables desde el inicio convierte la validación en un mecanismo proactivo de calidad.',
            mal: 'Piensa en cuánto cuesta descubrir un error en un prototipo frente a descubrirlo cuando el sistema ya está terminado.',
            objetivo: 'o2'
        },
        {
            pregunta: 'Dos áreas de la universidad describen de manera contradictoria cómo se aprueba una práctica empresarial. ¿Qué debes hacer primero?',
            opciones: [
                'Contrastar las dos versiones con observación, documentos y un taller',
                'Tomar la versión del área con mayor jerarquía y empezar a construir',
                'Programar un flujo para cada área y dejar que cada una use el suyo',
                'Elegir el modelo de ciclo de vida y resolver la contradicción más adelante'
            ],
            correcta: 0,
            bien: 'Excelente: el problema es de comprensión del contexto, no de programación; triangular evidencia evita requisitos basados en opiniones aisladas.',
            mal: 'Cuando dos fuentes se contradicen, recuerda la práctica esencial del levantamiento de información.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Un proyecto maneja datos regulados con alta criticidad y exigencia de auditoría, mientras otro es un prototipo experimental con alta incertidumbre. ¿Qué implica esto para el proceso?',
            opciones: [
                'El primero exige más control y trazas; el segundo, ciclos cortos',
                'El primero exige ciclos cortos; el segundo, más control y trazas',
                'Los dos exigen la misma formalidad, porque ambos producen software',
                'Los dos pueden omitir las actividades de soporte si el equipo es experto'
            ],
            correcta: 0,
            bien: 'Exacto: el contexto organizacional (regulación, criticidad, incertidumbre y disponibilidad de usuarios) condiciona la formalidad y la organización del proceso.',
            mal: 'Compara los dos escenarios de la lámina de contexto organizacional: ¿cómo cambian la formalidad y la trazabilidad?',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.pieza) seleccionarPieza(b.dataset.pieza, b);
        else if (b.dataset.tr) alternarTransversal(b);
        else if (b.dataset.esc) seleccionarEscenario(b.dataset.esc, b);
        else if (b.dataset.tec) seleccionarTecnica(b.dataset.tec, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'est-sig': b => {
                const sig = (estIdx + 1) % PASOS_EST.length;
                pintarEstructura(sig);
                if (sig === PASOS_EST.length - 1) comprobar('estructura');
            },
            'est-reiniciar': () => pintarEstructura(0),
            'ciclo-retro': b => {
                retroActivada = !retroActivada;
                $('[data-ciclo-wrap]').classList.toggle('ciclo-retro-activo', retroActivada);
                retro('ciclo', true, retroActivada
                    ? `${I('zap')} Retroalimentación activa: un hallazgo en pruebas o en uso puede ajustar requisitos o diseño.`
                    : `${I('repeat')} Flujo principal: toca las 4 estaciones para inspeccionarlas.`);
                if (actVistas.size === 4 && retroActivada) descubrir('actividades', b);
            }
        },
        alClic,
        alIniciar: () => {
            $$('[data-act]').forEach(g => {
                g.addEventListener('click', () => seleccionarActividad(g.dataset.act, g));
                g.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarActividad(g.dataset.act, g); }
                });
            });
            $$('[data-est-pasos] li').forEach(li => {
                li.style.cursor = 'pointer';
                li.addEventListener('click', () => {
                    const idx = Number(li.dataset.est);
                    pintarEstructura(idx);
                    if (idx === PASOS_EST.length - 1) comprobar('estructura');
                });
            });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Dominas el proceso de software! Ya tienes la base para comparar y justificar modelos de ciclo de vida.',
                medio: 'Vas muy bien. Repasa los descubrimientos del contenido donde dudaste y vuelve a intentarlo.',
                bajo: 'Recorre de nuevo las estaciones del contenido y las misiones: te ayudarán a conectar cada concepto.'
            }
        }
    });
})();
