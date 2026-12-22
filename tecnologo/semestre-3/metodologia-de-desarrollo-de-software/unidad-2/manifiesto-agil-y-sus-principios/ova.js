/* =========================================================
   OVA Manifiesto ágil y sus principios
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-manifiesto-agil-y-sus-principios-v1',
        xpMax: 180,
        descubrimientos: ['ciclo', 'valores', 'principios', 'planificacion', 'calidad', 'caso'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar, estado } = ova;

    /* ---------- 3.1 Ciclo de aprendizaje y conceptos clave ---------- */
    const CICLO = {
        iter: {
            ico: 'repeat',
            etq: 'Necesidad del usuario → Entrega pequeña',
            nombre: 'Iteración',
            texto: 'Permite revisar y mejorar una funcionalidad existente con base en lo aprendido. <b>Ejemplo práctico:</b> simplificar el formulario de registro tras observar dónde se confunden los usuarios.'
        },
        inc: {
            ico: 'blocks',
            etq: 'Entrega pequeña → Capacidad verificable',
            nombre: 'Incremento',
            texto: 'Incorpora una nueva capacidad usable que se acumula en el producto. <b>Ejemplo práctico:</b> permitir consultar solicitudes registradas y comprobar que devuelve datos reales.'
        },
        retro: {
            ico: 'message-circle',
            etq: 'Validación con usuarios → Ajuste del producto',
            nombre: 'Retroalimentación',
            texto: 'Recoge observaciones de usuarios y evidencias de pruebas para orientar las siguientes decisiones del equipo, reduciendo supuestos no verificados.'
        },
        val: {
            ico: 'trending-up',
            etq: 'Propósito central del desarrollo ágil',
            nombre: 'Valor',
            texto: 'Representa un beneficio concreto para el usuario o la organización, y <b>no</b> solo la cantidad de código escrito o informes entregados.'
        }
    };
    const cicloVistos = new Set(['iter']);

    function seleccionarCiclo(id, boton) {
        const d = CICLO[id];
        if (!d) return;
        cicloVistos.add(id);
        $$('[data-ciclo] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.ci === id);
            if (cicloVistos.has(b.dataset.ci)) b.classList.add('visto');
        });
        $('[data-ci-icono]').innerHTML = I(d.ico);
        $('[data-ci-capa]').textContent = `Concepto ${cicloVistos.size} de 4 · ${d.etq}`;
        $('[data-ci-nombre]').textContent = d.nombre;
        $('[data-ci-texto]').innerHTML = d.texto;
        if (cicloVistos.size === 4) abrirComprueba('ciclo');
    }

    /* ---------- 3.2 Los cuatro valores ágiles ---------- */
    const VALORES = {
        pers: {
            ico: 'users',
            ev: 'acuerdos compartidos, dudas resueltas y decisiones registradas',
            nombre: 'Personas, comunicación y herramientas',
            texto: 'Las plataformas ayudan, pero las ambigüedades se aclaran conversando. <b>Ejemplo:</b> en reservas de un laboratorio, dos desarrolladores acuerdan una charla breve con el encargado, definen la regla y actualizan las tareas.'
        },
        prod: {
            ico: 'code-xml',
            ev: 'una capacidad demostrable y resultados de prueba',
            nombre: 'Software útil y documentación necesaria',
            texto: 'La documentación apoya la operación y el mantenimiento, pero no reemplaza el funcionamiento real. <b>Ejemplo:</b> una tienda construye y prueba el registro de entradas manteniendo solo la documentación indispensable.'
        },
        cli: {
            ico: 'user-check',
            ev: 'retroalimentación del usuario, acuerdos y cambios trazables',
            nombre: 'Colaboración con clientes y usuarios',
            texto: 'Los acuerdos de alcance, costo y seguridad se respetan mientras se conversa para negociar ajustes con transparencia. El usuario aporta el negocio; el equipo, el criterio técnico.'
        },
        camb: {
            ico: 'sliders-horizontal',
            ev: 'plan de trabajo revisado con justificación del impacto',
            nombre: 'Adaptación frente al cambio',
            texto: 'Adaptar no es aceptar pedidos ilimitados. <b>Ejemplo:</b> en una clínica piden avisos de cancelación; el equipo evalúa privacidad, esfuerzo y beneficio antes de reordenar el trabajo.'
        }
    };
    const valoresVistos = new Set(['pers']);

    function seleccionarValor(id, boton) {
        const d = VALORES[id];
        if (!d) return;
        valoresVistos.add(id);
        $$('[data-valores] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.vl === id);
            if (valoresVistos.has(b.dataset.vl)) b.classList.add('visto');
        });
        $('[data-vl-icono]').innerHTML = I(d.ico);
        $('[data-vl-capa]').textContent = `Valor ${valoresVistos.size} de 4 · Evidencia observable: ${d.ev}`;
        $('[data-vl-nombre]').textContent = d.nombre;
        $('[data-vl-texto]').innerHTML = d.texto;
        if (valoresVistos.size === 4) abrirComprueba('valores');
    }

    /* ---------- 3.3 Los doce principios ---------- */
    const PRINCIPIOS = {
        b1: {
            items: [
                '<b>1. Entrega temprana y continua de valor:</b> prioriza lo esencial. La app de la biblioteca de una universidad de Montería consulta disponibilidad antes de añadir recomendaciones.',
                '<b>2. Apertura a requisitos cambiantes:</b> evalúa cambios por utilidad e impacto. Una nueva regla de préstamo se integra tras revisar funciones afectadas.',
                '<b>3. Entregas funcionales frecuentes:</b> ciclos cortos verificables. Cada dos semanas se demuestra una capacidad usable del inventario.',
                '<b>4. Cooperación cotidiana negocio–desarrollo:</b> contacto regular. El encargado de inventario resuelve dudas sobre devoluciones durante la construcción.'
            ],
            nota: '<b>Aplicación:</b> las entregas frecuentes solo producen aprendizaje si existe una oportunidad real de revisar su utilidad con usuarios o representantes.'
        },
        b2: {
            items: [
                '<b>5. Equipos motivados y apoyados:</b> da recursos y confianza. Los integrantes reparten tareas según competencias y piden apoyo cuando lo necesitan.',
                '<b>6. Comunicación directa y efectiva:</b> aclara rápido y registra lo acordado. Un equipo remoto usa videollamada para una regla compleja y documenta la decisión.',
                '<b>7. Progreso mediante software funcional:</b> mide avance con capacidades que operan. La función de reserva valida disponibilidad y registra correctamente.',
                '<b>8. Ritmo sostenible:</b> cuida salud y calidad. El equipo reduce el alcance de una entrega en vez de depender de horas extras continuas.'
            ],
            nota: '<b>Aplicación:</b> la autonomía requiere acuerdos sobre calidad, objetivos y responsabilidades; no significa ausencia de coordinación.'
        },
        b3: {
            items: [
                '<b>9. Excelencia técnica y diseño:</b> facilita cambios futuros. Se refactoriza una función duplicada y se ejecutan pruebas de regresión.',
                '<b>10. Simplicidad:</b> evita trabajo innecesario. Se aplaza un tablero avanzado que aún no tiene usuario ni decisión asociada.',
                '<b>11. Equipos autoorganizados:</b> el equipo decide cómo resolver el trabajo dentro de objetivos y restricciones, como elegir autenticación tras comparar opciones.',
                '<b>12. Reflexión y ajuste periódico:</b> mejora con hechos. Al detectar demoras en revisión de código, el equipo acuerda revisar cambios diariamente.'
            ],
            nota: '<b>Aplicación:</b> una mejora del proceso debe poder observarse: definir una acción, ejecutarla y comparar su resultado con la situación anterior.'
        }
    };
    const prVistos = new Set(['b1']);

    function seleccionarBloque(id, boton) {
        const d = PRINCIPIOS[id];
        if (!d) return;
        prVistos.add(id);
        $$('[data-pr]').forEach(b => {
            b.setAttribute('aria-pressed', String(b.dataset.pr === id));
            if (prVistos.has(b.dataset.pr)) b.classList.add('visto');
        });
        $('[data-pr-lista]').innerHTML = d.items.map(t => `<li>${t}</li>`).join('');
        $('[data-pr-nota]').innerHTML = `${I('sparkles')} ${d.nota}`;
        if (prVistos.size === 3) abrirComprueba('principios');
    }

    /* ---------- 3.4 Planificación adaptativa ---------- */
    const PLAN = {
        antes: {
            ico: 'list-ordered',
            etq: 'Antes de construir',
            preg: '¿Qué capacidad aporta más valor o reduce un riesgo importante?',
            texto: 'Ordenas el trabajo por impacto real y riesgo técnico, manteniendo restricciones esenciales de calidad, seguridad y presupuesto desde el inicio.'
        },
        durante: {
            ico: 'hammer',
            etq: 'Durante el desarrollo',
            preg: '¿Qué impedimentos o descubrimientos modifican el trabajo?',
            texto: 'Haces visibles los bloqueos o hallazgos técnicos apenas aparecen para resolverlos a tiempo sin ocultar problemas hasta el final.'
        },
        revisar: {
            ico: 'badge-check',
            etq: 'Al revisar la entrega',
            preg: '¿Qué evidencia demuestra que la capacidad es útil y funciona?',
            texto: 'Contrastas el incremento con los criterios acordados mediante pruebas y demostración directa con usuarios o representantes.'
        },
        ajustar: {
            ico: 'sliders-horizontal',
            etq: 'Al ajustar el plan',
            preg: '¿Qué mejora o cambio debe atenderse después y por qué?',
            texto: 'Decides con argumentos qué mantener, corregir o incorporar en el siguiente ciclo según la retroalimentación obtenida.'
        }
    };
    const planVistos = new Set(['antes']);

    function seleccionarPlan(id, boton) {
        const d = PLAN[id];
        if (!d) return;
        planVistos.add(id);
        $$('[data-plan] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.pl === id);
            if (planVistos.has(b.dataset.pl)) b.classList.add('visto');
        });
        $('[data-pl-icono]').innerHTML = I(d.ico);
        $('[data-pl-capa]').textContent = `Momento ${planVistos.size} de 4 · ${d.etq}`;
        $('[data-pl-nombre]').textContent = d.preg;
        $('[data-pl-texto]').textContent = d.texto;
        if (planVistos.size === 4) abrirComprueba('planificacion');
    }

    /* ---------- 3.5 Agilidad, calidad y deuda técnica ---------- */
    let vioAtajo = false;
    let vioPracticas = false;

    function simularCalidad(modo, boton) {
        const filas = $$('[data-cal-fila]');
        const esAtajo = modo === 'atajo';
        if (esAtajo) vioAtajo = true; else vioPracticas = true;

        filas.forEach(f => {
            f.classList.toggle('alerta', esAtajo);
            f.classList.toggle('ahorro', !esAtajo);
            const badge = $('.exp-val', f);
            if (badge) badge.textContent = esAtajo ? 'Omitida · Deuda ↑' : 'Activa · Evidencia ✓';
        });

        $('[data-cal-etq]').textContent = esAtajo
            ? 'Escenario de riesgo · Deuda técnica acumulada'
            : 'Escenario sostenible · Calidad con criterios verificables';
        $('[data-cal-icono]').innerHTML = I(esAtajo ? 'triangle-alert' : 'shield-check');
        $('[data-cal-titulo]').textContent = esAtajo
            ? 'Entrega rápida hoy, retrabajo mañana'
            : 'Equilibrio entre valor inmediato y sostenibilidad';
        $('[data-cal-texto]').textContent = esAtajo
            ? 'Al eliminar pruebas y revisiones crece la deuda técnica: aparecen fallos en inventario, errores sin manejo y costos altos al modificar el código.'
            : 'Con pruebas frecuentes, revisión entre pares, documentación útil y refactorización verificada, cada entrega cumple lo acordado y sigue siendo mantenible.';

        if (vioAtajo && vioPracticas) abrirComprueba('calidad');
    }

    /* ---------- 3.6 Predictivo vs. adaptativo + Caso integrador ---------- */
    const DIMENSIONES = {
        plan: {
            pred: 'Detalle temprano de alcance y secuencia antes de construir.',
            adap: 'Objetivos iniciales claros y detalle progresivo en cada entrega.'
        },
        camb: {
            pred: 'Evaluación formal frente a líneas base ya aprobadas.',
            adap: 'Repriorización frecuente con impacto visible y justificado.'
        },
        val: {
            pred: 'Revisiones y puntos de control planificados en hitos.',
            adap: 'Validación frecuente de incrementos funcionales.'
        },
        part: {
            pred: 'Intervención acordada del usuario en hitos puntuales.',
            adap: 'Colaboración recurrente con usuarios durante el desarrollo.'
        },
        adec: {
            pred: 'Necesidades estables o restricciones regulatorias fuertes.',
            adap: 'Necesidades inciertas y alta oportunidad de aprendizaje.'
        }
    };

    function seleccionarDim(id) {
        const d = DIMENSIONES[id];
        if (!d) return;
        $$('[data-dim]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dim === id)));
        $('[data-dim-pred]').textContent = d.pred;
        $('[data-dim-adap]').textContent = d.adap;
    }

    function responderCaso(op, boton) {
        const ok = op === 'regla';
        $$('[data-caso]').forEach(b => {
            b.classList.remove('ok', 'mal');
            if (b.dataset.caso === op) b.classList.add(ok ? 'ok' : 'mal');
        });
        $('[data-caso-retro]').innerHTML = ok
            ? `${I('circle-check')} <b>¡Decisión argumentada!</b> Se prioriza la consistencia de las reservas sobre las notificaciones, porque una reserva duplicada daña el proceso central. Luego se valida la entrega 3 (préstamo y devolución).`
            : `${I('triangle-alert')} <b>Revisa el impacto:</b> enviar avisos sin evitar horarios superpuestos permitiría confirmar dos reservas del mismo equipo. Prioriza primero la regla central.`;
        if (ok) descubrir('caso', boton);
    }

    /* ---------- Comprobación breve: los XP llegan al responder bien, no al abrir tarjetas ---------- */
    const COMPRUEBA = {
        ciclo: {
            p: 'El equipo mejora la búsqueda que ya existía después de ver a los usuarios usarla. ¿Qué concepto es?',
            ops: [
                { t: 'Incremento', r: 'El incremento añade una capacidad nueva; aquí se mejora una que ya existía.' },
                { t: 'Iteración', r: 'La iteración revisa y mejora algo existente con base en lo aprendido.', ok: true },
                { t: 'Valor', r: 'El valor es el beneficio que se obtiene; la pregunta describe la acción de mejorar.' }
            ]
        },
        valores: {
            p: 'Para aclarar una regla, dos programadores conversan con el encargado en vez de abrir otro formulario en la plataforma. ¿Qué valor priorizan?',
            ops: [
                { t: 'Software funcionando', r: 'Todavía no hay una función que mostrar: la decisión es sobre cómo se comunican.' },
                { t: 'Respuesta ante el cambio', r: 'Nadie pidió cambiar el plan; solo aclaran una duda.' },
                { t: 'Individuos e interacciones', r: 'Ponen la conversación por encima de la herramienta, sin eliminar la herramienta.', ok: true }
            ]
        },
        principios: {
            p: 'Cada dos viernes el equipo revisa cómo trabajó y acuerda un ajuste. ¿Qué principio aplica?',
            ops: [
                { t: '12. Reflexión y ajuste', r: 'El principio 12 pide revisar con regularidad la forma de trabajar y ajustarla.', ok: true },
                { t: '3. Entregas frecuentes', r: 'Ese principio trata de entregar software; aquí se revisa la forma de trabajar.' },
                { t: '5. Equipos motivados', r: 'Ese principio trata de dar recursos y confianza; busca el que habla de mejorar el proceso.' }
            ]
        },
        planificacion: {
            p: 'El equipo muestra la función a un docente y la compara con los criterios acordados. ¿En qué momento está?',
            ops: [
                { t: 'Priorizar', r: 'Priorizar ocurre antes de construir; aquí ya hay una función para mostrar.' },
                { t: 'Ajustar', r: 'El ajuste viene después, cuando ya se sabe qué mostró la revisión.' },
                { t: 'Comprobar', r: 'Al comprobar se contrasta el resultado con los criterios, con pruebas y demostración.', ok: true }
            ]
        },
        calidad: {
            p: '¿Cuál decisión reduce la deuda técnica?',
            ops: [
                { t: 'Probar solo si algo falla', r: 'Así los defectos se descubren tarde y corregirlos cuesta más.' },
                { t: 'Refactorizar y repetir las pruebas', r: 'Mejoras el código y compruebas que sigue haciendo lo mismo.', ok: true },
                { t: 'Escribir más informes', r: 'Un informe no corrige el código ni detecta defectos.' }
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
            pregunta: '¿Qué expresa realmente la estructura de los cuatro valores del Manifiesto ágil?',
            opciones: [
                'Preferencias para decidir cuando hay tensión, reconociendo que los elementos complementarios siguen teniendo valor',
                'La prohibición absoluta de escribir documentación, firmar contratos o elaborar planes',
                'Un método único paso a paso que todos los equipos deben seguir sin adaptaciones',
                'Una regla para programar a máxima velocidad omitiendo pruebas cuando hay prisa'
            ],
            correcta: 0,
            bien: 'Correcto: el Manifiesto plantea prioridades para orientar decisiones, no la eliminación de procesos, documentación o acuerdos.',
            mal: 'Recuerda lo que aclararon los autores en Snowbird: ¿priorizar lo de la izquierda significa borrar lo de la derecha?',
            objetivo: 'o1'
        },
        {
            pregunta: 'Un equipo usa un tablero digital y hace reuniones diarias, pero lleva un mes sin mostrar software útil ni recoger comentarios del usuario. ¿Demuestra agilidad?',
            opciones: [
                'No, porque usar herramientas o ceremonias sin entrega de valor ni aprendizaje con usuarios no refleja una mentalidad adaptativa',
                'Sí, porque tener un tablero digital garantiza automáticamente un proceso ágil',
                'Sí, siempre que los informes semanales de avance estén completos y bien redactados',
                'Solo si el equipo trabaja horas extras continuas para compensar la falta de entregas'
            ],
            correcta: 0,
            bien: 'Exacto: la agilidad se demuestra con entregas útiles, colaboración y adaptación basada en evidencia, no solo usando herramientas.',
            mal: 'Piensa en la diferencia clave entre usar un tablero y aplicar una mentalidad adaptativa centrada en el usuario.',
            objetivo: 'o1'
        },
        {
            pregunta: 'Al notar que el alcance de una entrega exigiría trasnochos constantes, el equipo acuerda ajustar el alcance en vez de imponer horas extras continuas. ¿Qué principio ágil aplica?',
            opciones: [
                'Ritmo sostenible (Principio 8)',
                'Simplicidad (Principio 10)',
                'Equipos autoorganizados (Principio 11)',
                'Apertura a requisitos cambiantes (Principio 2)'
            ],
            correcta: 0,
            bien: 'Muy bien: el principio de ritmo sostenible protege la salud del equipo y la calidad del producto a lo largo del proyecto.',
            mal: 'Revisa los principios 5 a 8: ¿cuál busca mantener una carga de trabajo constante sin sacrificar salud ni calidad?',
            objetivo: 'o2'
        },
        {
            pregunta: 'Un equipo detecta una función duplicada que dificulta cambios futuros, la refactoriza y ejecuta pruebas de regresión. ¿Con qué principio se relaciona directamente?',
            opciones: [
                'Excelencia técnica y buen diseño (Principio 9)',
                'Cooperación cotidiana entre negocio y desarrollo (Principio 4)',
                'Comunicación directa y efectiva (Principio 6)',
                'Entregas funcionales frecuentes (Principio 3)'
            ],
            correcta: 0,
            bien: 'Correcto: cuidar la arquitectura, la mantenibilidad y las pruebas reduce la deuda técnica y facilita responder a cambios.',
            mal: 'Piensa en los principios 9 a 12: ¿cuál habla de cuidar el diseño y la calidad técnica para mantener la agilidad?',
            objetivo: 'o2'
        },
        {
            pregunta: 'En la plataforma de préstamo de equipos, tras la primera demostración se descubre que dos docentes podrían reservar el mismo equipo en el mismo horario. ¿Cuál es el ajuste más coherente?',
            opciones: [
                'Priorizar la regla de no solapamiento de reservas y validarla con casos válidos e inválidos antes de añadir notificaciones',
                'Mantener el plan original de notificaciones porque el cambio surgió después de iniciar el proyecto',
                'Eliminar las pruebas de reserva para entregar las notificaciones y los horarios al mismo tiempo',
                'Esperar hasta el final de las cuatro semanas para validar si ocurren reservas duplicadas'
            ],
            correcta: 0,
            bien: 'Excelente criterio: se prioriza la consistencia del proceso central con evidencia verificable y se revisan las prioridades siguientes.',
            mal: 'Recuerda el caso integrador: ¿qué afecta más el funcionamiento central del préstamo de equipos?',
            objetivo: 'o3'
        },
        {
            pregunta: '¿Cuál de los siguientes es un criterio de aceptación verificable para el incremento «Registrar reserva de equipo»?',
            opciones: [
                'El sistema guarda la reserva cuando el horario está libre, rechaza horarios superpuestos y actualiza el estado del equipo',
                'El módulo de reservas funciona de manera intuitiva, moderna y agradable para todos los docentes',
                'El equipo entregó un diagrama completo de clases y un informe detallado del avance',
                'Los desarrolladores terminaron la programación dos días antes de la fecha prevista'
            ],
            correcta: 0,
            bien: 'Sobresaliente: un criterio verificable describe condiciones comprobables con casos de prueba válidos e inválidos.',
            mal: 'Busca la opción que permita comprobar objetivamente con pruebas si la capacidad funciona o falla.',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.cq) responderComprueba(b);
        else if (b.dataset.ci) seleccionarCiclo(b.dataset.ci, b);
        else if (b.dataset.vl) seleccionarValor(b.dataset.vl, b);
        else if (b.dataset.pr) seleccionarBloque(b.dataset.pr, b);
        else if (b.dataset.pl) seleccionarPlan(b.dataset.pl, b);
        else if (b.dataset.dim) seleccionarDim(b.dataset.dim);
        else if (b.dataset.caso) responderCaso(b.dataset.caso, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'cal-atajo': b => simularCalidad('atajo', b),
            'cal-ok': b => simularCalidad('ok', b)
        },
        alClic,
        alIniciar: pintarLogradas,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Excelente dominio del Manifiesto ágil! Estás listo para aplicar sus valores y principios en Scrum y Kanban.',
                medio: 'Muy buen avance. Repasa las láminas donde dudaste y vuelve a intentarlo para afianzar cada principio.',
                bajo: 'Recorre de nuevo los cuatro valores, los doce principios y las misiones: te ayudarán a consolidar el tema.'
            }
        }
    });

    // Se registra después del motor: cuando corre, la opción ya está marcada como ok o mal
    document.addEventListener('click', explicarCaso);
})();
