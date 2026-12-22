/* =========================================================
   OVA Proceso Unificado (RUP) y modelos iterativos
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proceso-unificado-rup-y-modelos-iterativos-v1',
        xpMax: 180,
        descubrimientos: ['principios', 'fases', 'disciplinas', 'iterativo', 'planificacion', 'comparador'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, estado, mezclar, registrar } = ova;

    /* ---------- Comprobación breve: el descubrimiento se gana al responder bien ---------- */
    const COMPRUEBA = {
        principios: {
            pregunta: 'El equipo prueba primero si el sistema externo responde a tiempo, porque es la mayor incertidumbre. ¿Qué principio aplica?',
            correcta: 'Guiado por riesgos', otras: ['Dirigido por casos de uso', 'Adaptable al contexto'],
            bien: 'Correcto: atiende temprano la incertidumbre de mayor impacto y decide con el resultado del experimento.',
            mal: '¿Qué motivó el orden del trabajo: un flujo del usuario, el tamaño del equipo o una incertidumbre?'
        },
        disciplinas: {
            pregunta: 'El equipo hace un piloto, capacita al personal y entrega el sistema. ¿Qué disciplina domina?',
            correcta: 'Despliegue', otras: ['Análisis y diseño', 'Configuración y cambios'],
            bien: 'Correcto: el piloto, la capacitación y la entrega son trabajo de Despliegue, que se concentra en Transición.',
            mal: 'Busca la disciplina cuya curva llega al máximo en Transición.'
        },
        iterativo: {
            pregunta: 'El equipo repite trabajo sin haber acordado qué quiere lograr. ¿Qué paso del bucle omitió?',
            correcta: 'Planificar', otras: ['Evaluar y ajustar', 'Construir y probar'],
            bien: 'Correcto: sin un objetivo medible y criterios de cierre, repetir produce retrabajo y no aprendizaje.',
            mal: '¿En qué paso se acuerdan el objetivo y los criterios de cierre?'
        },
        comparador: {
            pregunta: 'Un equipo de tres personas quiere trabajar con las cuatro fases de UP y pocos documentos. ¿Qué opción le conviene?',
            correcta: 'OpenUP', otras: ['Cascada', 'Espiral'],
            bien: 'Correcto: OpenUP conserva las cuatro fases de la familia UP con menos artefactos.',
            mal: 'Busca el perfil que mantiene Inicio, Elaboración, Construcción y Transición con formalidad ligera.'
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

    /* ---------- 3.1 Los cinco principios de RUP ---------- */
    const PRINCIPIOS = {
        casos: {
            ico: 'users', capa: 'Evidencia: caso de uso revisado con el usuario',
            nombre: 'Dirigido por casos de uso',
            texto: 'Define actores, objetivos, flujos normales y excepciones antes de programar pantallas. En la clínica, el caso «Reprogramar cita» guía el diseño, las pruebas y la validación con pacientes.'
        },
        arq: {
            ico: 'blocks', capa: 'Evidencia: arquitectura ejecutable y pruebas de integración',
            nombre: 'Centrado en la arquitectura',
            texto: 'Establece componentes, interfaces y restricciones críticas desde temprano. En la clínica, valida con código ejecutable la conexión segura con la historia clínica antes de construir todos los módulos.'
        },
        iter: {
            ico: 'repeat', capa: 'Evidencia: versión evaluada y registro de retroalimentación',
            nombre: 'Iterativo e incremental',
            texto: 'Refina soluciones en ciclos cortos y agrega capacidades integradas. Primero opera consulta de agenda, luego se refina la velocidad y después se suma recordatorio por mensajería.'
        },
        riesgo: {
            ico: 'triangle-alert', capa: 'Evidencia: experimento, resultado y decisión',
            nombre: 'Guiado por riesgos',
            texto: 'Atiende temprano las incertidumbres de alto impacto: por ejemplo, probar concurrencia cuando dos pacientes intentan tomar el mismo turno médico al mismo segundo.'
        },
        adapt: {
            ico: 'sliders-horizontal', capa: 'Evidencia: justificación del proceso y acuerdos del equipo',
            nombre: 'Adaptable al contexto',
            texto: 'Selecciona solo los roles, artefactos y revisiones proporcionales al tamaño y criticidad del proyecto. Una matriz breve de trazabilidad vale más que un manual extenso sin uso.'
        }
    };
    const prVistos = new Set(['casos']);

    function seleccionarPrincipio(id, boton) {
        const d = PRINCIPIOS[id];
        if (!d) return;
        prVistos.add(id);
        $$('[data-principios] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pr === id);
            if (prVistos.has(b.dataset.pr)) b.classList.add('visto');
        });
        $('[data-pr-icono]').innerHTML = I(d.ico);
        $('[data-pr-capa]').textContent = `${prVistos.size} de 5 inspeccionados · ${d.capa}`;
        $('[data-pr-nombre]').textContent = d.nombre;
        $('[data-pr-texto]').textContent = d.texto;
        if (prVistos.size === 5) comprobar('principios');
    }

    /* ---------- 3.2 Fases e hitos de RUP ---------- */
    const FASES = [
        {
            etq: 'Fase 1 de 4 · Hito LCO (Lifecycle Objectives)',
            ico: 'flag',
            titulo: '¿Existe acuerdo sobre alcance, valor y riesgos?',
            texto: 'No busca documentar hasta el último botón: delimita qué problema se resuelve, qué queda fuera y si vale la pena avanzar a Elaboración.',
            nota: '<b>Productos clave:</b> visión, alcance, caso de negocio proporcional, lista de riesgos y plan preliminar.'
        },
        {
            etq: 'Fase 2 de 4 · Hito LCA (Lifecycle Architecture)',
            ico: 'blocks',
            titulo: '¿Se demostró una arquitectura viable y sin riesgos críticos abiertos?',
            texto: 'Construye una base ejecutable para comprobar decisiones de autenticación, integración, concurrencia y seguridad. La arquitectura se valida con evidencia, no solo diagramas.',
            nota: '<b>Productos clave:</b> arquitectura base, esqueleto ejecutable, riesgos actualizados y plan revisado.'
        },
        {
            etq: 'Fase 3 de 4 · Hito IOC (Initial Operational Capability)',
            ico: 'code-xml',
            titulo: '¿El producto integrado está listo para pasar a Transición?',
            texto: 'Sobre la arquitectura validada se implementan las capacidades restantes mediante iteraciones evaluables con pruebas unitarias, integración y regresión.',
            nota: '<b>Productos clave:</b> versiones integradas, código probado, documentación operativa preliminar y registro de defectos.'
        },
        {
            etq: 'Fase 4 de 4 · Hito PR (Product Release)',
            ico: 'rocket',
            titulo: '¿El producto cumple los criterios de entrega y puede operar?',
            texto: 'Ejecuta piloto con usuarios reales, corrige defectos críticos, capacita al personal y verifica la operación antes de liberar formalmente.',
            nota: '<b>Productos clave:</b> versión liberada, manuales, acta de aceptación y plan de soporte.'
        }
    ];
    let faseIdx = 0;
    let rechazoVisto = false;

    function pintarFase(i, rechazo = false) {
        faseIdx = i;
        const f = FASES[i];
        $$('[data-fase-pasos] li').forEach((li, idx) => {
            li.classList.toggle('actual', !rechazo && idx === i);
            li.classList.toggle('hecho', !rechazo && idx < i);
            li.classList.toggle('rechazo', rechazo && idx === i);
        });
        $('[data-fase-etq]').textContent = rechazo ? `Hito no superado en ${f.etq.split('·')[1].trim()}` : f.etq;
        $('[data-fase-icono]').innerHTML = I(rechazo ? 'triangle-alert' : f.ico);
        $('[data-fase-titulo]').textContent = rechazo ? 'Un hito NO es una aprobación automática' : f.titulo;
        $('[data-fase-texto]').textContent = rechazo
            ? 'Si la evidencia no satisface los criterios de salida (por ejemplo, falla la integración en Elaboración), el equipo replantea el alcance, ejecuta otra iteración o detiene el proyecto.'
            : f.texto;
        const notaEl = $('[data-fase-nota]');
        notaEl.classList.toggle('flujo-alerta', rechazo);
        notaEl.innerHTML = rechazo
            ? `${I('zap')} <b>Decisión de ingeniería:</b> RUP no fija un número rígido de iteraciones; la evidencia manda si se avanza o se repite.`
            : `${I('sparkles')} ${f.nota}`;
    }

    /* ---------- 3.3 Disciplinas, roles y artefactos ---------- */
    const DISCIPLINAS = {
        req: {
            ico: 'clipboard-list', tipo: 'Disciplina de ingeniería', titulo: 'Negocio y requisitos',
            texto: 'Tiene su mayor pico entre Inicio y Elaboración, pero sigue viva en Construcción cuando surgen aclaraciones. <b>Rol:</b> analista. <b>Evidencias:</b> mapa de proceso, visión y casos de uso.',
            curva: 'M16 195 C60 60, 110 55, 160 80 C220 110, 290 155, 390 175 C440 185, 480 188, 504 195 Z'
        },
        dis: {
            ico: 'blocks', tipo: 'Disciplina de ingeniería', titulo: 'Análisis y diseño',
            texto: 'Crece con fuerza en Elaboración para estabilizar la arquitectura y continúa en Construcción al detallar componentes. <b>Rol:</b> arquitecto. <b>Evidencias:</b> modelo de componentes y decisiones técnicas.',
            curva: 'M16 195 C80 180, 145 48, 210 50 C275 52, 330 130, 410 178 C455 188, 485 191, 504 195 Z'
        },
        imp: {
            ico: 'code-xml', tipo: 'Disciplina de ingeniería', titulo: 'Implementación y pruebas',
            texto: 'Tiene poca actividad en Inicio, crece en Elaboración (prototipo ejecutable) y alcanza su máximo en Construcción con integración y regresión. <b>Roles:</b> desarrollador y evaluador. <b>Evidencias:</b> código, pruebas y defectos.',
            curva: 'M16 195 C100 188, 170 135, 235 90 C295 45, 360 46, 425 130 C460 170, 485 185, 504 195 Z'
        },
        desp: {
            ico: 'rocket', tipo: 'Disciplina de ingeniería', titulo: 'Despliegue',
            texto: 'Tiene muy poca actividad al inicio, crece al cierre de Construcción y se concentra en Transición con el piloto, la capacitación y la entrega. <b>Rol:</b> responsable de liberación. <b>Evidencias:</b> plan y registro de entrega.',
            curva: 'M16 195 C160 192, 290 186, 360 155 C415 110, 450 48, 485 75 C495 95, 500 150, 504 195 Z'
        },
        conf: {
            ico: 'git-compare', tipo: 'Disciplina de apoyo', titulo: 'Configuración y cambios',
            texto: 'Acompaña todo el ciclo manteniendo líneas base (baselines), control de versiones y aprobación de cambios. <b>Rol:</b> responsable de configuración. <b>Evidencias:</b> versiones y cambios aprobados.',
            curva: 'M16 195 C60 145, 160 132, 260 125 C360 122, 440 135, 504 195 Z'
        },
        proy: {
            ico: 'sliders-horizontal', tipo: 'Disciplina de apoyo', titulo: 'Proyecto y entorno',
            texto: 'Sostiene la planificación de iteraciones, gestión de riesgos y herramientas del equipo de inicio a fin. <b>Rol:</b> líder y soporte técnico. <b>Evidencias:</b> plan, registro de riesgos y entorno.',
            curva: 'M16 195 C60 130, 150 138, 260 135 C370 132, 450 128, 504 195 Z'
        }
    };
    const discVistas = new Set(['req']);

    function seleccionarDisciplina(id, boton) {
        const d = DISCIPLINAS[id];
        if (!d) return;
        discVistas.add(id);
        $$('[data-discs] button').forEach(b => {
            b.classList.toggle('activa', b.dataset.disc === id);
            if (discVistas.has(b.dataset.disc)) b.classList.add('vista');
        });
        $('[data-disc-curva]').setAttribute('d', d.curva);
        $('[data-disc-icono]').innerHTML = I(d.ico);
        $('[data-disc-tipo]').textContent = `${d.tipo} · ${discVistas.size} de 6 inspeccionadas`;
        $('[data-disc-titulo]').textContent = d.titulo;
        $('[data-disc-texto]').innerHTML = d.texto;
        if (discVistas.size === 6) comprobar('disciplinas');
    }

    /* ---------- 3.4 Bucle iterativo ---------- */
    const BUCLE = {
        plan: {
            ico: 'calendar-days', capa: 'Paso 1 de 4 · Cierre basado en evidencia',
            titulo: '1. Planificar la iteración',
            texto: 'Acuerda un objetivo medible, criterios de cierre y riesgos prioritarios. Repetir trabajo sin un objetivo medible produce retrabajo, no aprendizaje.'
        },
        dis: {
            ico: 'blocks', capa: 'Paso 2 de 4 · Refinamiento técnico',
            titulo: '2. Especificar y diseñar',
            texto: 'Detalla los casos de uso y componentes necesarios para esta iteración concreta, sin intentar cerrar por adelantado requisitos aún inciertos.'
        },
        cons: {
            ico: 'code-xml', capa: 'Paso 3 de 4 · Evidencia ejecutable',
            titulo: '3. Construir y probar',
            texto: 'Implementa, integra con lo anterior y ejecuta pruebas funcionales y de regresión para obtener una versión evaluable (interna o externa).'
        },
        eval: {
            ico: 'shield-check', capa: 'Paso 4 de 4 · Decisión con datos',
            titulo: '4. Evaluar y ajustar',
            texto: 'Contrasta los resultados frente a los criterios de cierre y recoge retroalimentación real que modifica las prioridades de la siguiente iteración.'
        }
    };
    const TERMINOS = {
        iter: '<b>Iteración:</b> refinar una solución a partir de evidencia (por ejemplo, mejorar el tiempo de respuesta de una búsqueda sin agregar módulos nuevos).',
        inc: '<b>Incremento:</b> ampliar la capacidad del producto mediante partes integradas y verificadas (puede requerir más de una iteración).',
        proto: '<b>Prototipo:</b> versión o interfaz enfocada en validar una hipótesis o facilidad de uso; puede ser descartable.',
        ver: '<b>Versión integrada:</b> ejecutable que reúne las capacidades acumuladas y supera las pruebas acordadas (no obliga a despliegue público en cada ciclo).'
    };
    const bucleVistos = new Set(['plan']);

    function seleccionarBucle(id, origen) {
        const d = BUCLE[id];
        if (!d) return;
        bucleVistos.add(id);
        $$('[data-bucle]').forEach(g => {
            g.classList.toggle('activo', g.dataset.bucle === id);
            if (bucleVistos.has(g.dataset.bucle)) g.classList.add('visto');
        });
        $('[data-bucle-icono]').innerHTML = I(d.ico);
        $('[data-bucle-capa]').textContent = `${d.capa} (${bucleVistos.size}/4)`;
        $('[data-bucle-titulo]').textContent = d.titulo;
        $('[data-bucle-texto]').textContent = d.texto;
        if (bucleVistos.size === 4) comprobar('iterativo');
    }

    function seleccionarTermino(id) {
        if (!TERMINOS[id]) return;
        $$('[data-term]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.term === id)));
        $('[data-term-texto]').innerHTML = `${I('repeat')} ${TERMINOS[id]}`;
    }

    /* ---------- 3.5 Planificación con capacidad real ---------- */
    let capAjustada = false;

    function alternarCapacidad(boton) {
        capAjustada = !capAjustada;
        const fila = $('[data-cap-carga]');
        fila.classList.toggle('sobrecarga', !capAjustada);
        fila.classList.toggle('ajustado', capAjustada);
        $('[data-cap-num]').textContent = capAjustada ? '23 / 24 h' : '27 / 24 h';
        $('span:first-child', fila).innerHTML = capAjustada
            ? `${I('circle-check')} <b>Funcionalidades:</b> T1 (10 h) + T2 (8 h) + T3a (5 h) · T3b pasa a sig.`
            : `${I('code-xml')} <b>Funcionalidades:</b> T1 (10 h) + T2 (8 h) + T3 (9 h)`;
        $('[data-cap-etq]').textContent = capAjustada
            ? 'Estado equilibrado · Capacidad respetada (39 / 40 h)'
            : 'Estado actual · Sobrecarga de +3 horas';
        $('[data-cap-icono]').innerHTML = I(capAjustada ? 'circle-check' : 'triangle-alert');
        $('[data-cap-titulo]').textContent = capAjustada ? 'Plan realista y verificable' : 'Compromiso irrealista';
        $('[data-cap-texto]').textContent = capAjustada
            ? 'Al dividir T3 y posponer la parte menos urgente, el equipo protege las 8 h de pruebas y las contingencias. Las desviaciones se registran para mejorar futuras estimaciones.'
            : 'Tras reservar 16 h para pruebas, coordinación y contingencias, solo quedan 24 h útiles. Comprometer 27 h suele terminar sacrificando pruebas o calidad.';
        if (capAjustada) descubrir('planificacion', boton);
    }

    /* ---------- 3.6 Comparador integrador ---------- */
    const COMPARADOR = {
        rup: {
            lista: [
                '<b>Rasgo distintivo:</b> Fases con hitos, iteraciones y foco explícito en arquitectura ejecutable.',
                '<b>Cuándo brilla:</b> Requisitos parciales con integraciones inciertas y necesidad de trazabilidad.',
                '<b>Precaución:</b> Sobrecarga documental si el equipo copia todos los artefactos sin adaptarlos.',
                '<b>Aclaración:</b> RUP no es Scrum; estructura el ciclo de vida por fases y disciplinas.'
            ],
            m1: 'Alto', b1: '90%', m2: 'Frecuente', b2: '85%', m3: 'Configurable', b3: '75%',
            nota: 'iterativo no significa automáticamente ágil; todo depende de cómo se gestione la colaboración, los cambios y el control de calidad.'
        },
        openup: {
            lista: [
                '<b>Rasgo distintivo:</b> Variante ligera de la familia UP con las mismas 4 fases y menos artefactos.',
                '<b>Cuándo brilla:</b> Equipos pequeños que buscan refinamiento frecuente sin formalidad pesada.',
                '<b>Precaución:</b> Exige disciplina de coordinación, integración y control de calidad.',
                '<b>Aclaración:</b> Ideal cuando la integración crítica ya está clara o el proyecto es de escala acotada.'
            ],
            m1: 'Medio-alto', b1: '75%', m2: 'Alta', b2: '90%', m3: 'Ligero', b3: '45%',
            nota: 'OpenUP conserva las cuatro fases de RUP (Inicio, Elaboración, Construcción y Transición) con un enfoque más liviano.'
        },
        cascada: {
            lista: [
                '<b>Rasgo distintivo:</b> Secuencia por etapas y, en V, correspondencia directa entre requisitos y pruebas.',
                '<b>Cuándo brilla:</b> Requisitos muy estables, interfaces conocidas y auditorías formales.',
                '<b>Precaución:</b> Alto costo de reproceso y actualización de trazas cuando cambian requisitos tardíos.',
                '<b>Comparación:</b> Retrasa la validación en software ejecutable frente a un ciclo iterativo.'
            ],
            m1: 'Tardío', b1: '40%', m2: 'Baja', b2: '25%', m3: 'Alto', b3: '90%',
            nota: 'si el alcance está cerrado y no hay incertidumbre técnica, la simplicidad secuencial puede ser más eficiente que RUP.'
        },
        espiral: {
            lista: [
                '<b>Rasgo distintivo:</b> Ciclos crecientes completamente guiados por análisis y reducción de riesgos.',
                '<b>Cuándo brilla:</b> Proyectos de muy alta incertidumbre técnica donde cada vuelta decide si continuar.',
                '<b>Precaución:</b> Alto costo de análisis y gestión de riesgos si se aplica a proyectos sencillos.',
                '<b>Comparación:</b> RUP adopta su gestión temprana de riesgos, pero la organiza en 4 fases con hitos definidos.'
            ],
            m1: 'Muy alto', b1: '92%', m2: 'Por ciclo', b2: '75%', m3: 'Alto', b3: '85%',
            nota: 'la elección siempre debe justificarse con evidencia del proyecto y proporcionalidad del esfuerzo.'
        }
    };
    const cmpVistos = new Set(['rup']);

    function seleccionarComparador(id, boton) {
        const d = COMPARADOR[id];
        if (!d) return;
        cmpVistos.add(id);
        $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cmp === id)));
        $('[data-cmp-lista]').innerHTML = d.lista.map(item => `<li>${item}</li>`).join('');
        $('[data-cmp-m1]').textContent = d.m1; $('[data-cmp-b1]').style.width = d.b1;
        $('[data-cmp-m2]').textContent = d.m2; $('[data-cmp-b2]').style.width = d.b2;
        $('[data-cmp-m3]').textContent = d.m3; $('[data-cmp-b3]').style.width = d.b3;
        $('[data-cmp-nota]').innerHTML = `${I('sparkles')} <b>Recuerda:</b> ${d.nota}`;
        if (cmpVistos.size === 4) comprobar('comparador');
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: '¿Por qué es incorrecto afirmar que en RUP «en Inicio se documenta todo y solo en Construcción se programa»?',
            opciones: [
                'Porque las disciplinas actúan en todas las fases, con distinta intensidad',
                'Porque las nueve disciplinas se ejecutan una tras otra dentro de cada fase',
                'Porque en Inicio solo se planifica y los requisitos se escriben en Transición',
                'Porque en Construcción ya no se programa: solo se integran y prueban módulos'
            ],
            correcta: 0,
            bien: 'Correcto: en RUP el tiempo se organiza en fases e iteraciones, mientras las disciplinas varían en esfuerzo a lo largo de todo el ciclo.',
            mal: 'Revisa el gráfico de disciplinas: ¿desaparecen al cambiar de fase o cambia su intensidad?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué pregunta de decisión evalúa específicamente el hito LCA (Lifecycle Architecture) al cerrar la fase de Elaboración?',
            opciones: [
                '¿Hay una arquitectura ejecutable viable y los riesgos críticos bajo control?',
                '¿Hay acuerdo sobre el alcance, el valor y los riesgos iniciales del proyecto?',
                '¿El producto integrado está listo para pasar a manos de los usuarios piloto?',
                '¿El producto cumple los criterios de entrega y ya puede operar?'
            ],
            correcta: 0,
            bien: 'Exacto: el hito LCA exige evidencia real (arquitectura ejecutable y riesgos críticos controlados) antes de escalar a Construcción.',
            mal: 'Recuerda los 4 hitos de RUP: LCO (Inicio), LCA (Elaboración), IOC (Construcción) y PR (Transición).',
            objetivo: 'o1'
        },
        {
            pregunta: 'En un sistema de reservas de laboratorio, ¿cómo se relacionan casos de uso, arquitectura y riesgos durante Elaboración?',
            opciones: [
                'Un caso de uso clave guía la arquitectura, que se prueba pronto con concurrencia',
                'Los casos de uso se escriben al final, cuando la arquitectura ya está probada',
                'La arquitectura se dibuja en Elaboración y la concurrencia se prueba en Transición',
                'Los riesgos se cierran al documentarlos, antes de ejecutar código'
            ],
            correcta: 0,
            bien: 'Muy bien: RUP conecta casos de uso prioritarios con arquitectura ejecutable y pruebas tempranas para despejar riesgos antes de construir el resto.',
            mal: 'Piensa en el ejemplo de concurrencia: ¿cómo se comprueba si la arquitectura realmente evita reservas duplicadas?',
            objetivo: 'o2'
        },
        {
            pregunta: 'Al comparar RUP, OpenUP y Scrum, ¿cuál afirmación es técnicamente precisa?',
            opciones: [
                'OpenUP es una variante ligera de UP, y ser iterativo no implica ser ágil',
                'OpenUP reemplaza las cuatro fases de UP por Sprints de duración fija',
                'RUP y Scrum comparten roles y eventos, pero cambian los nombres',
                'Todo proceso iterativo es ágil, aunque conserve fases, hitos y documentos formales'
            ],
            correcta: 0,
            bien: 'Correcto: RUP estructura fases y disciplinas, OpenUP lo aligera, y Scrum es un marco específico con sus propios roles y eventos.',
            mal: 'Revisa el comparador integrador: recuerda la distinción entre familia UP, iterativo y agilidad.',
            objetivo: 'o2'
        },
        {
            pregunta: 'Un equipo tiene 40 horas-persona para una iteración; reserva 8 h para integración/pruebas, 4 h para coordinación y 4 h para contingencias. Sus tareas funcionales suman 27 h. ¿Qué debe hacer?',
            opciones: [
                'Dividir o aplazar trabajo hasta caber en 24 h, sin tocar las pruebas',
                'Comprometer las 27 h y tomar las 3 h que faltan de la reserva de pruebas',
                'Comprometer las 27 h, porque el equipo dispone de 40 h en la iteración',
                'Quitar la coordinación y las contingencias para ganar 8 h más de desarrollo'
            ],
            correcta: 0,
            bien: 'Excelente gestión: planificar con capacidad real protege la calidad y evita convertir la iteración en deuda técnica.',
            mal: 'Resta las reservas (8 + 4 + 4 = 16 h) a las 40 h totales: ¿cuántas horas reales quedan para funcionalidades?',
            objetivo: 'o3'
        },
        {
            pregunta: 'Una cooperativa de Planeta Rica con un equipo pequeño necesita un sistema con requisitos parciales y una integración incierta. ¿Cuál adaptación de RUP es más justificable?',
            opciones: [
                'Enfocarse en Elaboración para validar la integración, con pocos artefactos',
                'Usar todos los artefactos y roles de RUP para no perder control del proyecto',
                'Empezar por Construcción y probar la integración cuando todo esté terminado',
                'Quitar los criterios de cierre de cada iteración para avanzar más rápido'
            ],
            correcta: 0,
            bien: 'Sobresaliente: adaptar RUP significa mantener la evidencia necesaria (arquitectura, trazabilidad y pruebas) de forma proporcional al contexto.',
            mal: 'Piensa en el principio de adaptación: ¿qué se conserva y qué se recorta para un equipo pequeño con integración incierta?',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.pr) seleccionarPrincipio(b.dataset.pr, b);
        else if (b.dataset.disc) seleccionarDisciplina(b.dataset.disc, b);
        else if (b.dataset.term) seleccionarTermino(b.dataset.term);
        else if (b.dataset.cmp) seleccionarComparador(b.dataset.cmp, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'fase-sig': b => {
                const sig = (faseIdx + 1) % FASES.length;
                pintarFase(sig, false);
                if (sig === FASES.length - 1 && rechazoVisto) descubrir('fases', b);
            },
            'fase-rechazo': b => {
                rechazoVisto = true;
                pintarFase(1, true);
                descubrir('fases', b);
            },
            'fase-reset': () => pintarFase(0, false),
            'cap-ajustar': b => alternarCapacidad(b)
        },
        alClic,
        alIniciar: () => {
            $$('[data-fase-pasos] li').forEach(li => {
                li.style.cursor = 'pointer';
                li.addEventListener('click', () => {
                    const idx = Number(li.dataset.fase);
                    pintarFase(idx, false);
                    if (idx === FASES.length - 1 && rechazoVisto) descubrir('fases', li);
                });
            });
            $$('[data-bucle]').forEach(g => {
                g.addEventListener('click', () => seleccionarBucle(g.dataset.bucle, g));
                g.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarBucle(g.dataset.bucle, g); }
                });
            });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Dominas RUP y los modelos iterativos! Ya puedes diseñar y justificar planes iterativos adaptados a contextos reales.',
                medio: 'Buen avance. Repasa las estaciones donde dudaste y vuelve a intentarlo.',
                bajo: 'Recorre de nuevo las fases, disciplinas y misiones: te ayudarán a conectar cada concepto de RUP.'
            }
        }
    });
})();
