/* =========================================================
   OVA Criterios de selección de modelos y gestión de riesgos
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-criterios-de-seleccion-de-modelos-y-gestion-de-riesgos-v1',
        xpMax: 180,
        descubrimientos: ['criterios', 'matriz', 'declaracion', 'matriz-5x5', 'exposicion', 'respuestas'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, estado, mezclar, registrar } = ova;

    /* ---------- Comprobación breve: el descubrimiento se gana al responder bien ---------- */
    const COMPRUEBA = {
        criterios: {
            pregunta: 'Si el sistema de citas de un hospital se cae, se pierden turnos de urgencias. ¿Qué criterio está en juego?',
            correcta: 'Criticidad y calidad esperada', otras: ['Entrega de valor', 'Participación de usuarios'],
            bien: 'Correcto: la pregunta clave es qué ocurre si el sistema falla. Aquí el daño es alto, así que se exigen requisitos y pruebas verificables.',
            mal: 'Piensa en qué describe el caso: ¿fechas, disponibilidad de los usuarios o el daño que causa una falla?'
        },
        declaracion: {
            pregunta: '«Sin respaldo verificado, un daño del servidor borraría las citas del día». ¿De qué categoría es este riesgo?',
            correcta: 'Operacional', otras: ['Organizacional', 'Seguridad y privacidad'],
            bien: 'Correcto: la causa está en la operación del servicio, que no tiene respaldo ni plan de recuperación.',
            mal: 'Mira la causa: ¿es una falla al operar el servicio, un acceso indebido o la poca disponibilidad de las personas?'
        },
        'matriz-5x5': {
            pregunta: 'Un riesgo tiene P = 3 e I = 4. ¿Qué nivel le corresponde?',
            correcta: 'Alto', otras: ['Medio', 'Crítico'],
            bien: 'Correcto: 3 × 4 = 12, y el nivel Alto va de 10 a 15.',
            mal: 'Multiplica P × I y busca el resultado en los rangos del inicio de la lámina.'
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

    /* ---------- 3.1 Seis criterios para caracterizar un proyecto ---------- */
    const CRITERIOS = {
        req: {
            ico: 'clipboard-list', preg: '¿Qué reglas están realmente acordadas?',
            nombre: 'Estabilidad de requisitos',
            texto: 'Distingue hechos verificables de supuestos. <b>Evidencia esperada:</b> historial de cambios previos y especificación aprobada por los responsables del trámite.'
        },
        tec: {
            ico: 'cpu', preg: '¿Existen interfaces o tecnologías desconocidas?',
            nombre: 'Incertidumbre técnica',
            texto: 'Mide cuánto desconoces sobre arquitectura, integraciones o rendimiento. <b>Evidencia esperada:</b> pruebas de concepto y documentación oficial de APIs.'
        },
        cal: {
            ico: 'shield-check', preg: '¿Qué ocurre si el sistema falla?',
            nombre: 'Criticidad y calidad esperada',
            texto: 'Evalúa el daño potencial de fallas en datos, seguridad o disponibilidad. <b>Evidencia esperada:</b> requisitos verificables de seguridad, trazabilidad y pruebas.'
        },
        val: {
            ico: 'trending-up', preg: '¿Se necesitan entregas parciales tempranas?',
            nombre: 'Entrega de valor',
            texto: 'Analiza si el producto puede dividirse en capacidades útiles integrables. <b>Evidencia esperada:</b> prioridades del negocio, fechas clave y dependencias.'
        },
        usr: {
            ico: 'users', preg: '¿Pueden los usuarios validar periódicamente?',
            nombre: 'Participación de usuarios',
            texto: 'Un proceso iterativo fracasa sin retroalimentación real. <b>Evidencia esperada:</b> agenda acordada y responsables designados de aceptación.'
        },
        gob: {
            ico: 'landmark', preg: '¿Qué aprobaciones y recursos existen?',
            nombre: 'Gobernanza y capacidad organizacional',
            texto: 'Combina personal, presupuesto y competencias con auditorías o contratos obligatorios. <b>Evidencia esperada:</b> inventario de equipo, políticas y criterios de salida.'
        }
    };
    const crVistos = new Set(['req']);

    function seleccionarCriterio(id, boton) {
        const d = CRITERIOS[id];
        if (!d) return;
        crVistos.add(id);
        $$('[data-criterios] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.cr === id);
            if (crVistos.has(b.dataset.cr)) b.classList.add('visto');
        });
        $('[data-cr-icono]').innerHTML = I(d.ico);
        $('[data-cr-capa]').textContent = `Criterio ${crVistos.size} de 6 · Pregunta: ${d.preg}`;
        $('[data-cr-nombre]').textContent = d.nombre;
        $('[data-cr-texto]').innerHTML = d.texto;
        if (crVistos.size === 6) comprobar('criterios');
    }

    /* ---------- 3.2 Matriz multicriterio y análisis de sensibilidad ---------- */
    // Calificaciones de 1 a 5 en Cambio, Integración, Valor temprano y Capacidad
    const CALIFICACIONES = {
        iter: 'Cambio 5 · Integración 3 · Valor 4 · Capacidad 5',
        rup: 'Cambio 4 · Integración 5 · Valor 4 · Capacidad 3',
        inc: 'Cambio 4 · Integración 3 · Valor 5 · Capacidad 4',
        esp: 'Cambio 4 · Integración 5 · Valor 3 · Capacidad 2',
        v: 'V: 2 · 3 · 1 · 3 | Cascada: 2 · 2 · 1 · 4 (mismo orden)'
    };
    let sensActiva = false;

    function alternarSensibilidad(boton) {
        sensActiva = !sensActiva;
        const datos = sensActiva
            ? [
                { id: 'rup', nombre: 'RUP adaptado', pts: '4,30 / 5', w: '86%', lider: true },
                { id: 'iter', nombre: 'Iterativo ligero', pts: '3,95 / 5', w: '79%', lider: false },
                { id: 'esp', nombre: 'Espiral', pts: '3,95 / 5', w: '79%', lider: false },
                { id: 'inc', nombre: 'Incremental', pts: '3,85 / 5', w: '77%', lider: false },
                { id: 'v', nombre: 'Modelo en V / Cascada', pts: '2,25 / 1,95', w: '45%', lider: false }
            ]
            : [
                { id: 'iter', nombre: 'Iterativo ligero', pts: '4,15 / 5', w: '83%', lider: true },
                { id: 'rup', nombre: 'RUP adaptado', pts: '4,10 / 5', w: '82%', lider: false },
                { id: 'inc', nombre: 'Incremental', pts: '3,95 / 5', w: '79%', lider: false },
                { id: 'esp', nombre: 'Espiral', pts: '3,65 / 5', w: '73%', lider: false },
                { id: 'v', nombre: 'Modelo en V / Cascada', pts: '2,25 / 2,15', w: '45%', lider: false }
            ];
        $('[data-mc-lista]').innerHTML = datos.map(d =>
            `<div class="mc-item${d.lider ? ' lider' : ''}"><div class="mc-top"><span>${d.nombre}</span><span class="mc-pts">${d.pts}</span></div><small class="mc-cal">${CALIFICACIONES[d.id]}</small><i class="barra-medidor${d.id === 'v' ? ' cap' : ''}"><i style="width:${d.w}"></i></i></div>`
        ).join('');
        $('[data-mc-pesos]').innerHTML = sensActiva
            ? '<span class="mc-chip">Cambio: 25 %</span><span class="mc-chip cambio">Integración: 40 % (+10)</span><span class="mc-chip">Valor temprano: 25 %</span><span class="mc-chip cambio">Capacidad: 10 % (−10)</span>'
            : '<span class="mc-chip">Cambio: 25 %</span><span class="mc-chip">Integración: 30 %</span><span class="mc-chip">Valor temprano: 25 %</span><span class="mc-chip">Capacidad: 20 %</span>';
        $('[data-mc-calculo]').innerHTML = sensActiva
            ? '<b>RUP:</b> 0,25 × 4 + 0,40 × 5 + 0,25 × 4 + 0,10 × 3 = 1,00 + 2,00 + 1,00 + 0,30 = <b>4,30</b>'
            : '<b>Iterativo:</b> 0,25 × 5 + 0,30 × 3 + 0,25 × 4 + 0,20 × 5 = 1,25 + 0,90 + 1,00 + 1,00 = <b>4,15</b>';
        $('[data-mc-etq]').textContent = sensActiva
            ? 'Sensibilidad aplicada · La elección cambió a RUP adaptado (4,30)'
            : 'Escenario base · Diferencia mínima de 0,05';
        $('[data-mc-icono]').innerHTML = I(sensActiva ? 'circle-check' : 'scale');
        $('[data-mc-titulo]').textContent = sensActiva
            ? 'La sensibilidad reveló el factor decisivo'
            : 'Empate técnico: no decidas a ciegas';
        $('[data-mc-texto]').textContent = sensActiva
            ? 'Al subir el peso de integración incierta a 40 % y bajar capacidad a 10 %, RUP sube a 4,30 e Iterativo baja a 3,95. Se propone prueba de integración temprana antes de construir.'
            : 'Iterativo ligero (4,15) supera a RUP (4,10) por apenas 0,05 puntos. Esa diferencia tan pequeña exige revisar supuestos y probar sensibilidad antes de concluir.';
        if (sensActiva) descubrir('matriz', boton);
    }

    /* ---------- 3.3 Categorías y declaración de riesgos ---------- */
    const CATEGORIAS = {
        tec: {
            nombre: 'Riesgo técnico',
            causa: 'API externa sin documentación vigente',
            evento: 'Incompatibilidad con el servicio de identidad',
            cons: 'Retraso de 2 semanas en la entrega'
        },
        proy: {
            nombre: 'Riesgo de proyecto',
            causa: 'Dependencia de un único proveedor clave',
            evento: 'Rotación de personal o demora en entregables',
            cons: 'Desvío de cronograma y costo adicional'
        },
        prod: {
            nombre: 'Riesgo de producto',
            causa: 'Ausencia de pruebas de carga y transacciones',
            evento: 'Rendimiento insuficiente o datos duplicados',
            cons: 'Rechazo del sistema por los usuarios'
        },
        seg: {
            nombre: 'Riesgo de seguridad y privacidad',
            causa: 'Controles de permisos incompletos',
            evento: 'Acceso indebido a datos personales',
            cons: 'Incumplimiento normativo y suspensión del servicio'
        },
        org: {
            nombre: 'Riesgo organizacional',
            causa: 'Falta de agenda formal con el área usuaria',
            evento: 'Usuarios sin disponibilidad para validar avances',
            cons: 'Requisitos mal interpretados y retrabajo'
        },
        ope: {
            nombre: 'Riesgo operacional',
            causa: 'Carencia de plan de respaldo y recuperación',
            evento: 'Fallo de servidor sin copia verificada',
            cons: 'Pérdida de registros y detención de la operación'
        }
    };
    const catVistas = new Set(['tec']);

    function seleccionarCategoria(id, boton) {
        const d = CATEGORIAS[id];
        if (!d) return;
        catVistas.add(id);
        $$('[data-cats] button').forEach(b => {
            b.classList.toggle('activa', b.dataset.cat === id);
            if (catVistas.has(b.dataset.cat)) b.classList.add('vista');
        });
        $('[data-cat-etq]').textContent = `Categoría ${catVistas.size} de 6 · ${d.nombre}`;
        $('[data-cat-causa]').textContent = d.causa;
        $('[data-cat-evento]').textContent = d.evento;
        $('[data-cat-cons]').textContent = d.cons;
        if (catVistas.size === 6) comprobar('declaracion');
    }

    /* ---------- 3.4 Matriz de riesgo 5x5 ---------- */
    function nivelRiesgo(r) {
        if (r >= 16) return { etq: 'Crítico', ico: 'triangle-alert', titulo: 'Riesgo crítico: acción inmediata', texto: 'Exige mitigación o escalamiento inmediato antes de comprometer construcción. Un impacto crítico (I=5) puede requerir escalamiento incluso con menor índice.' };
        if (r >= 10) return { etq: 'Alto', ico: 'zap', titulo: 'Riesgo alto: seguimiento prioritario', texto: 'Requiere responsable asignado, acción concreta, indicador verificable y monitoreo en cada iteración o hito.' };
        if (r >= 5) return { etq: 'Medio', ico: 'gauge', titulo: 'Riesgo medio: control planificado', texto: 'Se documenta en el registro con medidas preventivas proporcionadas y revisión periódica.' };
        return { etq: 'Bajo', ico: 'circle-check', titulo: 'Riesgo bajo: dentro de tolerancia', texto: 'Puede aceptarse informadamente manteniendo vigilancia básica por si cambia el contexto.' };
    }
    let m5Celdas = 0;

    function seleccionarCelda(p, i, boton, esControl = false) {
        const r = p * i;
        const n = nivelRiesgo(r);
        $$('[data-m5] .m5-celda').forEach(c => c.classList.toggle('activa', Number(c.dataset.p) === p && Number(c.dataset.i) === i));
        $('[data-m5-etq]').textContent = `Celda P${p} × I${i} = ${r} · Nivel ${n.etq}`;
        $('[data-m5-icono]').innerHTML = I(n.ico);
        $('[data-m5-titulo]').textContent = esControl ? 'Riesgo reducido: pasa de Crítico (20) a Alto (10)' : n.titulo;
        $('[data-m5-texto]').textContent = esControl
            ? 'Tras una prueba de concepto satisfactoria, la probabilidad bajó de 4 a 2 manteniendo impacto 5 (índice 10). El riesgo residual sigue bajo seguimiento.'
            : n.texto;
        m5Celdas += 1;
        if (esControl || m5Celdas >= 3) comprobar('matriz-5x5');
    }

    /* ---------- 3.5 Exposición monetaria esperada ---------- */
    let expCalculada = false;

    function calcularExposicion(boton) {
        expCalculada = !expCalculada;
        $('[data-exp-etq]').textContent = expCalculada
            ? 'Resultado cuantitativo · Reducción esperada neta: $1.200.000 COP'
            : 'Escenario sin activar análisis costo–beneficio';
        $('[data-exp-icono]').innerHTML = I(expCalculada ? 'circle-check' : 'calculator');
        $('[data-exp-titulo]').textContent = expCalculada
            ? 'Control favorable bajo los supuestos'
            : '¿Conviene invertir en la prueba?';
        $('[data-exp-texto]').textContent = expCalculada
            ? 'Sin control la exposición esperada es $3.200.000 COP. Invertir $800.000 COP en la prueba deja el costo esperado total en $2.000.000 COP: ahorra $1.200.000 COP esperados.'
            : 'Pulsa el botón para contrastar la exposición sin control frente al costo total con control y verificar la reducción esperada neta.';
        if (expCalculada) descubrir('exposicion', boton);
    }

    /* ---------- 3.6 Respuestas a riesgos y adaptación ---------- */
    const RESPUESTAS = {
        evitar: [
            '<b>Estrategia:</b> Evitar la amenaza eliminando su causa del alcance.',
            '<b>Aplicación:</b> Retirar una integración externa no indispensable de la primera versión.',
            '<b>Control preventivo vs. contingencia:</b> Previene antes del evento; la contingencia actúa si se dispara.',
            '<b>Riesgo residual / secundario:</b> Queda el riesgo residual; cambiar de proveedor puede crear un riesgo secundario.'
        ],
        mitigar: [
            '<b>Estrategia:</b> Mitigar reduciendo la probabilidad o el impacto del riesgo.',
            '<b>Aplicación:</b> Ejecutar prueba de concepto, automatizar pruebas y preparar respaldo verificado.',
            '<b>Evidencia:</b> El índice de riesgo se recalcula con mediciones reales tras aplicar el control.',
            '<b>Seguimiento:</b> Si el riesgo residual supera la tolerancia, se escala la decisión.'
        ],
        transferir: [
            '<b>Estrategia:</b> Transferir o compartir parte de la exposición con un tercero.',
            '<b>Aplicación:</b> Establecer acuerdos de nivel de servicio (SLA) y responsabilidades claras con proveedor.',
            '<b>Precaución:</b> Transferir <b>no</b> elimina toda la exposición ni exime a la organización del impacto ante usuarios.',
            '<b>Riesgo secundario:</b> Puede aumentar la dependencia técnica o contractual con ese tercero.'
        ],
        aceptar: [
            '<b>Estrategia:</b> Aceptar informadamente cuando el riesgo está dentro de la tolerancia.',
            '<b>Aplicación:</b> Documentar la autorización formal, el responsable y el plan de contingencia.',
            '<b>Disparador:</b> Definir qué señal concreta activará la contingencia si el escenario empeora.',
            '<b>Límite:</b> Nunca se aceptan a la ligera incumplimientos legales o brechas críticas de datos.'
        ]
    };
    const respVistas = new Set(['evitar']);
    let retrasoSimulado = false;

    function seleccionarRespuesta(id, boton) {
        const d = RESPUESTAS[id];
        if (!d) return;
        respVistas.add(id);
        $$('[data-resp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.resp === id)));
        $('[data-resp-lista]').innerHTML = d.map(item => `<li>${item}</li>`).join('');
        if (respVistas.size === 4 && retrasoSimulado) descubrir('respuestas', boton);
    }

    function simularRetraso(boton) {
        retrasoSimulado = !retrasoSimulado;
        $('[data-plan-etq]').textContent = retrasoSimulado
            ? 'Cambio simulado · Proveedor retrasa la API 3 semanas'
            : 'Seguimiento vivo · Plan adaptado (12 semanas)';
        $('[data-plan-icono]').innerHTML = I(retrasoSimulado ? 'zap' : 'route');
        $('[data-plan-titulo]').textContent = retrasoSimulado
            ? 'Adaptación controlada sin sacrificar seguridad'
            : 'Registro con propietario e indicador';
        $('[data-plan-texto]').textContent = retrasoSimulado
            ? 'Se revisa R1, se usa un adaptador simulado exclusivamente en pruebas y se reordena trabajo independiente. Nunca se libera autenticación sin verificación real.'
            : 'Cada riesgo priorizado define dueño, disparador y meta verificable (ej. 10/10 pruebas de autenticación en semana 2). Si supera la tolerancia, se escala.';
        if (retrasoSimulado) descubrir('respuestas', boton);
    }

    /* ---------- 5. Evaluación (8 preguntas · o1: 2, o2: 3, o3: 3) ---------- */
    const QUIZ = [
        {
            pregunta: 'Un trámite depende de una API sin documentación. ¿Qué criterio debes caracterizar primero y con qué evidencia?',
            opciones: [
                'Incertidumbre técnica, con una prueba de concepto',
                'Entrega de valor, con las fechas clave del negocio',
                'Participación de usuarios, con una agenda acordada',
                'Estabilidad de requisitos, con el historial de cambios'
            ],
            correcta: 0,
            bien: 'Correcto: una interfaz desconocida es incertidumbre técnica, y una prueba de concepto muestra si la integración es posible.',
            mal: 'Pregúntate qué es lo desconocido en el caso: ¿las reglas, las fechas, los usuarios o la tecnología?',
            objetivo: 'o1'
        },
        {
            pregunta: 'Una alcaldía exige que un comité apruebe cada entrega y solo cuenta con dos desarrolladores. ¿Qué criterio describe esta situación?',
            opciones: [
                'Gobernanza y capacidad organizacional',
                'Criticidad y calidad esperada',
                'Participación de los usuarios finales',
                'Estabilidad de los requisitos acordados'
            ],
            correcta: 0,
            bien: 'Correcto: las aprobaciones obligatorias y el personal disponible son condiciones de la organización que limitan qué modelo es viable.',
            mal: 'El caso habla de aprobaciones y de personal. ¿Qué criterio pregunta por los recursos y las autorizaciones?',
            objetivo: 'o1'
        },
        {
            pregunta: '¿Qué significa adaptar (tailoring) un modelo de ciclo de vida a una organización?',
            opciones: [
                'Ajustar roles, artefactos y revisiones sin quitar controles obligatorios',
                'Elegir el modelo con mayor puntaje y aplicarlo completo, sin cambios',
                'Quitar las revisiones de calidad que retrasan las entregas del proyecto',
                'Copiar el proceso completo que le funcionó a otra organización del mismo sector'
            ],
            correcta: 0,
            bien: 'Correcto: el tailoring busca proporcionalidad técnica manteniendo siempre las evidencias y controles imprescindibles.',
            mal: 'Recuerda el principio de selección y adaptación: ¿qué se puede ajustar y qué nunca se debe eliminar?',
            objetivo: 'o3'
        },
        {
            pregunta: '¿Qué diferencia un riesgo de una incidencia dentro de un proyecto de software?',
            opciones: [
                'El riesgo es un evento que podría ocurrir; la incidencia ya ocurrió',
                'El riesgo es de seguridad; la incidencia es un error de programación',
                'El riesgo lo causa un tercero; la incidencia la causa el propio equipo',
                'El riesgo tiene consecuencias graves; la incidencia solo tiene efectos leves'
            ],
            correcta: 0,
            bien: 'Exacto: el riesgo se anticipa y gestiona antes de ocurrir; la incidencia ya ocurrió y debe atenderse (aunque puede detonar nuevos riesgos).',
            mal: 'Piensa en el factor tiempo: uno es una posibilidad futura incierta y el otro ya sucedió.',
            objetivo: 'o2'
        },
        {
            pregunta: 'En una matriz multicriterio (escala 1 a 5), la alternativa A obtiene 4,15 y la B obtiene 4,10, pero B cumple mejor una integración crítica. ¿Qué debes concluir?',
            opciones: [
                'Probar la sensibilidad de los pesos y validar los supuestos antes de decidir',
                'Elegir A, porque su puntaje mayor indica más probabilidad de éxito',
                'Elegir B, porque una sola fortaleza pesa más que el puntaje ponderado',
                'Subir las calificaciones de A hasta que la diferencia con B sea más amplia y clara'
            ],
            correcta: 0,
            bien: 'Muy bien: la matriz transparenta criterios, pero diferencias estrechas exigen análisis de sensibilidad y juicio profesional.',
            mal: 'Recuerda qué representa el puntaje S y qué hacer cuando dos modelos quedan casi empatados.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál es el uso correcto y el límite principal de una matriz cualitativa de riesgo 5 × 5 (R = P × I)?',
            opciones: [
                'Ordena prioridades, pero no estima dinero ni probabilidades reales',
                'Calcula la pérdida en pesos, pero no indica qué riesgo atender primero',
                'Mide la probabilidad real, pero no tiene en cuenta el impacto del riesgo',
                'Descarta los riesgos con índice menor que 16, pero no los vuelve a revisar'
            ],
            correcta: 0,
            bien: 'Correcto: el producto de escalas ordinales ordena prioridades relativas; los costos reales requieren evaluación cuantitativa.',
            mal: 'Revisa la lámina de la matriz 5 × 5: ¿las escalas 1 a 5 son dinero o categorías ordinales?',
            objetivo: 'o2'
        },
        {
            pregunta: 'Un riesgo de fuga de datos personales tiene exposición monetaria esperada baja, pero viola una norma legal obligatoria. ¿Cómo debes decidir?',
            opciones: [
                'Aplicar los controles obligatorios, aunque la exposición en dinero sea baja',
                'Aceptar el riesgo, porque la exposición E = p × C quedó dentro de lo tolerable',
                'Transferirlo a un proveedor, que pasa a responder por todo ante la ley',
                'Reservar un presupuesto igual a E para pagar la posible sanción'
            ],
            correcta: 0,
            bien: 'Excelente criterio ético y técnico: la exposición esperada apoya el análisis, pero nunca anula restricciones legales ni de privacidad.',
            mal: 'Recuerda la advertencia sobre exposición monetaria cuando hay datos personales o cumplimiento normativo en juego.',
            objetivo: 'o3'
        },
        {
            pregunta: 'En un plan adaptado de 12 semanas, un proveedor retrasa 3 semanas una integración de autenticación crítica. ¿Qué acción demuestra una adaptación justificada?',
            opciones: [
                'Reordenar tareas, simular la API solo en pruebas y actualizar el registro',
                'Liberar con la API simulada y reemplazarla cuando el proveedor entregue',
                'Detener al equipo tres semanas y retomar el plan original sin modificarlo',
                'Quitar la autenticación de esta versión y no registrar el cambio, para cumplir la fecha'
            ],
            correcta: 0,
            bien: 'Sobresaliente: adaptar el proceso ante un cambio mantiene el avance en módulos independientes sin comprometer la verificación de seguridad.',
            mal: 'Revisa la simulación de retraso del proveedor: ¿se puede liberar autenticación sin prueba real?',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.cr) seleccionarCriterio(b.dataset.cr, b);
        else if (b.dataset.cat) seleccionarCategoria(b.dataset.cat, b);
        else if (b.dataset.p && b.dataset.i) seleccionarCelda(Number(b.dataset.p), Number(b.dataset.i), b, false);
        else if (b.dataset.resp) seleccionarRespuesta(b.dataset.resp, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'mc-sens': b => alternarSensibilidad(b),
            'm5-control': b => seleccionarCelda(2, 5, b, true),
            'exp-calc': b => calcularExposicion(b),
            'plan-retraso': b => simularRetraso(b)
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente cierre de la Unidad 1! Dominas los criterios de selección, matrices y gestión continua de riesgos.',
                medio: 'Muy buen avance. Repasa las estaciones donde dudaste y vuelve a intentarlo.',
                bajo: 'Recorre de nuevo las matrices interactivas y las misiones: te ayudarán a afianzar cada criterio.'
            }
        }
    });
})();
