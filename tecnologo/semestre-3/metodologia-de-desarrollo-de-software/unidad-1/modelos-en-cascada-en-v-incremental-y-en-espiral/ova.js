/* =========================================================
   OVA Modelos en cascada, en V, incremental y en espiral
   Familia Sala de máquinas · comun/motor.js
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modelos-en-cascada-en-v-incremental-y-en-espiral-v1',
        xpMax: 180,
        descubrimientos: ['conceptos', 'cascada', 'modelo-v', 'incremental', 'espiral', 'comparador'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, estado, mezclar, registrar } = ova;

    /* ---------- Comprobación breve: el descubrimiento se gana al responder bien ---------- */
    const COMPRUEBA = {
        conceptos: {
            pregunta: 'El equipo ajusta por tercera vez la misma pantalla de búsqueda con la opinión de los pasajeros. ¿Qué concepto describe ese trabajo?',
            correcta: 'Iteración', otras: ['Incremento', 'Hito'],
            bien: 'Correcto: repite trabajo sobre el mismo alcance para mejorarlo. No agregó una capacidad nueva.',
            mal: 'Fíjate en si el equipo sumó una función nueva, tomó una decisión de avance o mejoró algo que ya existía.'
        },
        'modelo-v': {
            pregunta: 'Acabas de definir cómo se comunican el módulo de reservas y la base de datos. ¿Qué pruebas planeas en ese nivel?',
            correcta: 'De integración', otras: ['Unitarias', 'De aceptación'],
            bien: 'Correcto: la arquitectura y sus interfaces se comprueban con pruebas de integración entre módulos.',
            mal: 'Busca en la V qué nivel de la izquierda define interfaces y sigue la línea hacia la derecha.'
        },
        comparador: {
            pregunta: 'Una cooperativa de Sahagún quiere vender pronto en línea y puede priorizar funciones. ¿Qué modelo encaja mejor?',
            correcta: 'Incremental', otras: ['Cascada', 'Modelo en V'],
            bien: 'Correcto: el modelo incremental entrega primero las capacidades más útiles y luego suma las demás.',
            mal: 'Revisa en qué escenario la entrega temprana de valor es progresiva y no tardía.'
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

    /* ---------- 3.1 Seis conceptos clave ---------- */
    const CONCEPTOS = {
        fase: {
            ico: 'folder', capa: 'Estructura', nombre: 'Fase',
            texto: 'Agrupa trabajo con un propósito definido dentro del ciclo de vida. En la app de rutas urbanas, la fase de diseño define la arquitectura del mapa, las paradas y las consultas de horarios.'
        },
        hito: {
            ico: 'flag', capa: 'Punto de control', nombre: 'Hito',
            texto: 'Momento acordado para revisar evidencia y decidir si avanzar. Ejemplo: aprobar el contrato de datos de paraderos antes de iniciar la programación del backend.'
        },
        iteracion: {
            ico: 'repeat', capa: 'Refinamiento', nombre: 'Iteración',
            texto: 'Repite trabajo sobre un mismo alcance para mejorarlo con retroalimentación. Ejemplo: ajustar dos veces la pantalla de búsqueda de rutas tras probarla con pasajeros.'
        },
        incremento: {
            ico: 'package', capa: 'Crecimiento', nombre: 'Incremento',
            texto: 'Agrega una nueva capacidad integrada y verificable al producto. Ejemplo: sumar el módulo de alertas de desvío sobre la app que ya muestra recorridos.'
        },
        verificacion: {
            ico: 'check', capa: 'Conformidad técnica', nombre: 'Verificación',
            texto: 'Comprueba si el producto cumple con los requisitos y especificaciones acordados (¿construimos bien el producto?). Ejemplo: revisar que el tiempo estimado responda en menos de 2 segundos.'
        },
        validacion: {
            ico: 'shield-check', capa: 'Utilidad real', nombre: 'Validación',
            texto: 'Pregunta si el producto satisface la necesidad real del usuario en su contexto (¿construimos el producto correcto?). Ejemplo: comprobar con conductores y viajeros si la ruta sugerida evita transbordos innecesarios.'
        }
    };
    const conVistos = new Set(['fase']);

    function seleccionarConcepto(id, boton) {
        const d = CONCEPTOS[id];
        if (!d) return;
        conVistos.add(id);
        $$('[data-conceptos] button').forEach(b => {
            b.classList.toggle('activo', b.dataset.con === id);
            if (conVistos.has(b.dataset.con)) b.classList.add('visto');
        });
        $('[data-con-icono]').innerHTML = I(d.ico);
        $('[data-con-capa]').textContent = `${d.capa} · ${conVistos.size} de 6 inspeccionados`;
        $('[data-con-nombre]').textContent = d.nombre;
        $('[data-con-texto]').textContent = d.texto;
        if (conVistos.size === 6) comprobar('conceptos');
    }

    /* ---------- 3.2 Modelo en cascada ---------- */
    const FASES_CASC = [
        {
            etq: 'Fase 1 de 5 · Caso: sistema de recaudo con tarifa regulada',
            ico: 'clipboard-list',
            titulo: '1. Requisitos cerrados',
            texto: 'Las tarifas, exenciones y reportes contables están definidos por decreto. Se acuerda el alcance completo y se firma la especificación antes de diseñar.',
            nota: '<b>Cuándo conviene:</b> alcance estable, interfaces conocidas y necesidad de aprobaciones formales por hito.'
        },
        {
            etq: 'Fase 2 de 5 · Caso: sistema de recaudo con tarifa regulada',
            ico: 'blocks',
            titulo: '2. Diseño técnico',
            texto: 'Se diseña el esquema de base de datos, las pantallas y las reglas de conciliación bancaria, verificando todo en una revisión técnica formal.',
            nota: '<b>Producto clave:</b> arquitectura, modelo de datos y revisión técnica aprobada antes de codificar.'
        },
        {
            etq: 'Fase 3 de 5 · Caso: sistema de recaudo con tarifa regulada',
            ico: 'code-xml',
            titulo: '3. Construcción e integración',
            texto: 'El equipo programa los módulos de recaudo, liquidación y reportes según el diseño aprobado, aplicando revisiones de código.',
            nota: '<b>Limitación a vigilar:</b> el usuario aún no ve un producto integrado operando en su entorno.'
        },
        {
            etq: 'Fase 4 de 5 · Caso: sistema de recaudo con tarifa regulada',
            ico: 'shield-check',
            titulo: '4. Pruebas y conciliación',
            texto: 'Se contrastan los cálculos del sistema contra registros históricos y se documentan y corrigen los defectos encontrados.',
            nota: '<b>Evidencia:</b> resultados de pruebas ejecutadas y registro cerrado de defectos.'
        },
        {
            etq: 'Fase 5 de 5 · Caso: sistema de recaudo con tarifa regulada',
            ico: 'rocket',
            titulo: '5. Entrega y operación',
            texto: 'Se entrega el sistema con manuales, capacitación, acta de aceptación firmada y plan de mantenimiento controlado.',
            nota: '<b>Recuerda:</b> cascada real admite solicitudes de cambio controladas, pero un cambio tardío suele ser costoso.'
        }
    ];
    let cascIdx = 0;
    let cascCambioVisto = false;

    function pintarCascada(i, impacto = false) {
        cascIdx = i;
        const f = FASES_CASC[i];
        $$('[data-casc-pasos] li').forEach((li, idx) => {
            li.classList.toggle('actual', !impacto && idx === i);
            li.classList.toggle('hecho', !impacto && idx < i);
            li.classList.toggle('impacto', impacto && idx <= 3);
        });
        $('[data-casc-etq]').textContent = impacto ? 'Solicitud de cambio tardío en fase de Pruebas' : f.etq;
        $('[data-casc-icono]').innerHTML = I(impacto ? 'triangle-alert' : f.ico);
        $('[data-casc-titulo]').textContent = impacto ? 'Efecto dominó de un cambio tardío' : f.titulo;
        $('[data-casc-texto]').textContent = impacto
            ? 'Al agregar una nueva tarifa diferencial cuando ya se estaba probando, hay que reabrir requisitos, ajustar el esquema de datos, modificar consultas y repetir pruebas.'
            : f.texto;
        const notaEl = $('[data-casc-nota]');
        notaEl.classList.toggle('flujo-alerta', impacto);
        notaEl.innerHTML = impacto
            ? `${I('zap')} <b>Control formal:</b> se evalúa el impacto, se estima el esfuerzo y se aprueba el cambio antes de tocar los artefactos afectados.`
            : `${I('sparkles')} ${f.nota}`;
    }

    /* ---------- 3.3 Modelo en V ---------- */
    const NIVELES_V = {
        nec: {
            ico: 'users', par: 'Necesidades ↔ Aceptación',
            titulo: 'Pruebas de aceptación',
            texto: 'Desde que levantas la necesidad del usuario defines cómo comprobarás su utilidad real. Ejemplo: en turnos médicos, validar con pacientes que pueden reprogramar en menos de un minuto.',
            clave: 'Planificar pruebas temprano <b>no</b> significa ejecutarlas antes de programar; significa acordar evidencias verificables desde el inicio.'
        },
        req: {
            ico: 'clipboard-list', par: 'Requisitos ↔ Pruebas de sistema',
            titulo: 'Pruebas de sistema',
            texto: 'Cada requisito funcional y de calidad se asocia a un caso de prueba completo. Ejemplo: verificar que el sistema completo rechace citas duplicadas para el mismo consultorio.',
            clave: 'La trazabilidad conecta el requisito con su diseño, código y resultado de prueba.'
        },
        arq: {
            ico: 'blocks', par: 'Arquitectura ↔ Pruebas de integración',
            titulo: 'Pruebas de integración',
            texto: 'Comprueban la interacción entre módulos, servicios y base de datos. Ejemplo: validar que la reserva de turno actualice agenda y envíe confirmación sin desincronizarse.',
            clave: 'Detectan fallas en contratos de interfaz y transacciones entre componentes.'
        },
        comp: {
            ico: 'code-xml', par: 'Componentes ↔ Pruebas unitarias',
            titulo: 'Pruebas unitarias',
            texto: 'Verifican la lógica interna de cada componente aislado. Ejemplo: comprobar que la función de horarios acepte turnos consecutivos (08:00–09:00 y 09:00–10:00) y rechace cruces.',
            clave: 'El modelo en V aporta trazabilidad y rigor, pero no garantiza por sí solo ausencia total de defectos.'
        }
    };
    const vVistos = new Set(['nec']);

    function seleccionarV(id, origen) {
        const d = NIVELES_V[id];
        if (!d) return;
        vVistos.add(id);
        $$('[data-v]').forEach(g => {
            g.classList.toggle('activo', g.dataset.v === id);
            if (vVistos.has(g.dataset.v)) g.classList.add('visto');
        });
        $$('[data-v-par]').forEach(g => g.classList.toggle('activo', g.dataset.vPar === id));
        $$('[data-v-linea]').forEach(l => l.classList.toggle('activa', l.dataset.vLinea === id));
        $('[data-v-icono]').innerHTML = I(d.ico);
        $('[data-v-par-etq]').textContent = `${d.par} · ${vVistos.size} de 4 niveles`;
        $('[data-v-titulo]').textContent = d.titulo;
        $('[data-v-texto]').textContent = d.texto;
        $('[data-v-clave]').innerHTML = `${I('triangle-alert')} <b>Clave:</b> ${d.clave}`;
        if (vVistos.size === 4) comprobar('modelo-v');
    }

    /* ---------- 3.4 Modelo incremental ---------- */
    const INCREMENTOS = [
        {
            etq: 'Incremento 1 de 3 · Ciclo: Priorizar → Construir → Integrar → Demostrar',
            ico: 'package',
            titulo: 'Capacidad útil desde el inicio',
            texto: 'Cada incremento pasa por especificación, diseño, código y pruebas. No es dividir archivos sueltos: cada versión funciona integrada.',
            nota: '<b>Regla de oro:</b> si al sumar pedidos se rompe el inicio de sesión, el incremento <b>no</b> se acepta hasta pasar la prueba de regresión.'
        },
        {
            etq: 'Incremento 2 de 3 · Capacidad acumulada: Registro + pedidos',
            ico: 'shopping-cart',
            titulo: 'Retroalimentación sobre uso real',
            texto: 'Con el catálogo operando, los productores sugieren mostrar unidades por bulto. El Incremento 2 integra ese aprendizaje y añade reservas de compra.',
            nota: '<b>Atención:</b> gestionar dependencias entre incrementos evita que la arquitectura pierda coherencia.'
        },
        {
            etq: 'Incremento 3 de 3 · Capacidad acumulada: Registro + pedidos + reportes',
            ico: 'chart-column',
            titulo: 'Producto completo en capas verificadas',
            texto: 'El tercer incremento suma reportes de demanda por municipio. Un incremento puede estar verificado antes de autorizar su despliegue público.',
            nota: '<b>Siguiente paso:</b> ejecuta la <b>prueba de regresión</b> para confirmar que los 3 incrementos conviven sin fallos.'
        }
    ];
    let incIdx = 0;
    let incRegresionOk = false;

    /** Explica por qué el incremento 1 todavía no tiene regresión que ejecutar. */
    function avisarSinRegresion() {
        pintarIncremental(false);
        $('[data-inc-icono]').innerHTML = I('triangle-alert');
        $('[data-inc-titulo]').textContent = 'Aún no hay capacidades previas';
        $('[data-inc-texto]').textContent = 'La regresión comprueba que lo ya entregado sigue funcionando. Construye el incremento 2 y vuelve a ejecutarla.';
    }

    function pintarIncremental(regresion = false) {
        const d = INCREMENTOS[incIdx];
        $$('[data-inc-stack] .inc-bloque').forEach((el, idx) => {
            el.classList.toggle('listo', idx < incIdx);
            el.classList.toggle('actual', !regresion && idx === incIdx);
            el.classList.toggle('regresion', regresion && idx <= incIdx);
            const tag = $('.inc-tag', el);
            if (regresion && idx <= incIdx) tag.textContent = 'Verificado';
            else if (idx <= incIdx) tag.textContent = 'Listo';
            else tag.textContent = 'Pendiente';
        });
        $('[data-inc-etq]').textContent = regresion
            ? `Regresión completada · ${incIdx + 1} incrementos integrados sin fallos`
            : d.etq;
        $('[data-inc-icono]').innerHTML = I(regresion ? 'circle-check' : d.ico);
        $('[data-inc-titulo]').textContent = regresion ? 'Prueba de regresión superada' : d.titulo;
        $('[data-inc-texto]').textContent = regresion
            ? `Se repitieron las pruebas de ${incIdx === 1 ? 'registro y catálogo tras integrar los pedidos' : 'registro, catálogo y pedidos tras integrar los reportes'}: las funciones previas siguen intactas.`
            : d.texto;
        $('[data-inc-nota]').innerHTML = `${I('shield-check')} ${d.nota}`;
    }

    /* ---------- 3.5 Modelo en espiral ---------- */
    const CUADRANTES = {
        q1: {
            ico: 'target', capa: 'Cuadrante 1 de 4 · Caso: alertas de nivel del río Sinú',
            titulo: '1. Objetivos y alternativas',
            texto: 'Define qué se busca lograr en esta vuelta y qué opciones técnicas existen (sensores propios, API climática externa o carga manual) antes de escribir código definitivo.'
        },
        q2: {
            ico: 'triangle-alert', capa: 'Cuadrante 2 de 4 · Caso: alertas de nivel del río Sinú',
            titulo: '2. Análisis y reducción de riesgos',
            texto: 'Identifica las mayores incertidumbres (API incompatible, datos con ruido o baja conectividad rural), estima su exposición y diseña un experimento para mitigarlas.'
        },
        q3: {
            ico: 'flask-conical', capa: 'Cuadrante 3 de 4 · Caso: alertas de nivel del río Sinú',
            titulo: '3. Ingeniería y evaluación',
            texto: 'Ejecuta la actividad que exige el riesgo dominante: una prueba de concepto, un simulador de carga o un módulo real. No siempre consiste en hacer un prototipo visual.'
        },
        q4: {
            ico: 'compass', capa: 'Cuadrante 4 de 4 · Caso: alertas de nivel del río Sinú',
            titulo: '4. Revisión y plan siguiente',
            texto: 'Con mediciones reales en mano, el equipo decide si amplía el compromiso para el siguiente ciclo, ajusta la arquitectura o frena a tiempo una inversión inviable.'
        }
    };
    const espVistos = new Set(['q1']);
    let pocEjecutada = false;

    function seleccionarEspiral(id, origen) {
        const d = CUADRANTES[id];
        if (!d) return;
        espVistos.add(id);
        $$('[data-esp]').forEach(g => {
            g.classList.toggle('activo', g.dataset.esp === id);
            if (espVistos.has(g.dataset.esp)) g.classList.add('visto');
        });
        $('[data-esp-icono]').innerHTML = I(d.ico);
        $('[data-esp-capa]').textContent = `${d.capa} (${espVistos.size}/4)`;
        $('[data-esp-titulo]').textContent = d.titulo;
        $('[data-esp-texto]').textContent = d.texto;
        if (espVistos.size === 4 && pocEjecutada) descubrir('espiral', origen);
    }

    /* ---------- 3.6 Comparador integrador ---------- */
    const COMPARADOR = {
        cascada: {
            lista: [
                '<b>Modelo sugerido:</b> Cascada (secuencia controlada por hitos).',
                '<b>Requisitos:</b> Preferiblemente estables y cerrados desde el inicio.',
                '<b>Validación:</b> Por hitos formales y pruebas al cierre de construcción.',
                '<b>Riesgo dominante:</b> Reproceso costoso si aparece un cambio tardío.'
            ],
            m1: 'Alta', b1: '90%', m2: 'Tardía', b2: '25%', m3: 'Baja', b3: '30%',
            adapt: 'incorporar revisiones cortas de riesgo antes de congelar el diseño, sin confundir modelo de ciclo de vida con metodología completa.'
        },
        v: {
            lista: [
                '<b>Modelo sugerido:</b> Modelo en V (correspondencia requisitos–pruebas).',
                '<b>Requisitos:</b> Definidos, verificables y con alta trazabilidad.',
                '<b>Validación:</b> Plan temprano de pruebas unitarias, integración, sistema y aceptación.',
                '<b>Riesgo dominante:</b> Incumplimiento verificable o reproceso documental ante cambios.'
            ],
            m1: 'Alta', b1: '85%', m2: 'Tardía', b2: '30%', m3: 'Media', b3: '55%',
            adapt: 'combinar trazabilidad en V con entregas incrementales cuando el cliente necesita ver avances antes del cierre total.'
        },
        incremental: {
            lista: [
                '<b>Modelo sugerido:</b> Incremental (capacidades útiles acumulativas).',
                '<b>Requisitos:</b> Priorizables por capacidad y abiertos a retroalimentación.',
                '<b>Validación:</b> Por cada incremento más pruebas de regresión continuas.',
                '<b>Riesgo dominante:</b> Dependencias mal gestionadas y pérdida de coherencia arquitectónica.'
            ],
            m1: 'Media', b1: '55%', m2: 'Progresiva', b2: '90%', m3: 'Media', b3: '50%',
            adapt: 'acordar una arquitectura base sólida y criterios de aceptación verificables por cada entrega.'
        },
        espiral: {
            lista: [
                '<b>Modelo sugerido:</b> Espiral (ciclos crecientes guiados por riesgo).',
                '<b>Requisitos:</b> Inciertos, complejos o dependientes de integraciones externas.',
                '<b>Validación:</b> Según el riesgo dominante de cada vuelta (pruebas de concepto y mediciones).',
                '<b>Riesgo dominante:</b> Incertidumbre técnica o sobrecosto si se usa en proyectos simples.'
            ],
            m1: 'Baja', b1: '25%', m2: 'Variable', b2: '65%', m3: 'Alta', b3: '92%',
            adapt: 'usar ciclos cortos de espiral al inicio para despejar riesgos críticos y luego continuar con entregas incrementales.'
        }
    };
    const cmpVistos = new Set(['cascada']);

    function seleccionarComparador(id, boton) {
        const d = COMPARADOR[id];
        if (!d) return;
        cmpVistos.add(id);
        $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cmp === id)));
        $('[data-cmp-lista]').innerHTML = d.lista.map(item => `<li>${item}</li>`).join('');
        $('[data-cmp-m1]').textContent = d.m1; $('[data-cmp-b1]').style.width = d.b1;
        $('[data-cmp-m2]').textContent = d.m2; $('[data-cmp-b2]').style.width = d.b2;
        $('[data-cmp-m3]').textContent = d.m3; $('[data-cmp-b3]').style.width = d.b3;
        $('[data-cmp-adapt]').innerHTML = `${I('sparkles')} <b>Adaptación posible:</b> ${d.adapt}`;
        if (cmpVistos.size === 4) comprobar('comparador');
    }

    /* ---------- 5. Evaluación (6 preguntas · 2 por cada objetivo o1, o2, o3) ---------- */
    const QUIZ = [
        {
            pregunta: '¿Qué diferencia una iteración de un incremento dentro de un ciclo de vida de software?',
            opciones: [
                'La iteración refina un trabajo; el incremento agrega una capacidad integrada',
                'La iteración agrega una capacidad integrada; el incremento refina un trabajo',
                'La iteración es propia de la cascada; el incremento, del modelo en V',
                'La iteración ocurre antes de diseñar; el incremento, solo al entregar el producto'
            ],
            correcta: 0,
            bien: 'Correcto: iterar refina y mejora un resultado; incrementar suma nueva capacidad funcional integrada, y ambos pueden convivir.',
            mal: 'Recuerda los seis conceptos base: uno apunta a refinar en ciclos y el otro a sumar capacidad integrada.',
            objetivo: 'o1'
        },
        {
            pregunta: 'En el modelo en V, ¿qué significa planificar las pruebas desde las etapas iniciales de requisitos y diseño?',
            opciones: [
                'Definir casos de prueba por nivel y ejecutarlos al construir e integrar',
                'Diseñar los casos de prueba de todos los niveles al terminar la construcción',
                'Ejecutar las pruebas de sistema antes de escribir la primera línea de código',
                'Reemplazar la especificación de requisitos por una lista de pruebas'
            ],
            correcta: 0,
            bien: 'Exacto: el valor del modelo en V está en la trazabilidad y preparación temprana de evidencias de verificación y validación.',
            mal: 'Piensa en la correspondencia entre ambas ramas de la V: se planifica temprano, pero se ejecuta tras implementar.',
            objetivo: 'o1'
        },
        {
            pregunta: 'Un equipo construye un sistema en tres incrementos. Al integrar el segundo incremento, una función del primero deja de funcionar. ¿Qué concluyes?',
            opciones: [
                'No se acepta: falló la regresión y hay que corregir antes de aprobarlo',
                'Se acepta: en cada incremento solo se prueban las funciones nuevas',
                'Se acepta: el fallo se corrige en el tercer incremento, junto con lo demás',
                'No se acepta: hay que volver a la cascada y rehacer todo el sistema'
            ],
            correcta: 0,
            bien: 'Muy bien: en el modelo incremental cada entrega acumula capacidades integradas; las pruebas de regresión protegen lo ya verificado.',
            mal: 'Recuerda qué garantiza que agregar una nueva capacidad no rompa las capacidades previas.',
            objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál es el principio que distingue realmente al modelo en espiral frente a otros modelos?',
            opciones: [
                'Cada ciclo se planea según los riesgos dominantes y la evidencia obtenida',
                'Cada ciclo entrega un prototipo visual de la interfaz para el cliente',
                'Cada ciclo repite las fases de la cascada en el mismo orden y con el mismo plan',
                'Cada ciclo agrega una función nueva, sin volver a las decisiones anteriores'
            ],
            correcta: 0,
            bien: 'Correcto: la espiral es dirigida por riesgos; la actividad de ingeniería de cada ciclo depende del riesgo que se necesita despejar.',
            mal: 'Revisa los cuatro cuadrantes de la espiral: ¿qué guía la actividad de cada vuelta?',
            objetivo: 'o2'
        },
        {
            pregunta: 'Una universidad necesita integrar tres plataformas heredadas cuyas APIs, calidad de datos y tiempos de sincronización son desconocidos. ¿Qué modelo resulta más justificable al inicio?',
            opciones: [
                'Espiral, para reducir la incertidumbre técnica antes de comprometer todo',
                'Cascada, para congelar el diseño completo antes de probar las tres APIs',
                'Modelo en V, para trazar cada requisito aunque las APIs sigan sin conocerse',
                'Incremental, para entregar pantallas desde ya y conectar las APIs al final'
            ],
            correcta: 0,
            bien: 'Excelente criterio: cuando la incertidumbre técnica domina el proyecto, la espiral permite medir y reducir riesgos antes de invertir a gran escala.',
            mal: 'Analiza cuál es el riesgo dominante del caso: incertidumbre técnica sobre compatibilidad y calidad de datos.',
            objetivo: 'o3'
        },
        {
            pregunta: 'Un proyecto arrancó en cascada con alcance estable, pero una norma nueva obliga a entregar un módulo prioritario en 4 semanas con trazabilidad verificable. ¿Cuál es la mejor decisión de ingeniería?',
            opciones: [
                'Combinar entregas incrementales, trazabilidad tipo V y control del cambio',
                'Seguir en cascada, porque un modelo no puede mezclarse con otro a mitad de camino',
                'Entregar en 4 semanas sin trazas y completar la documentación después',
                'Reiniciar todo el proyecto en espiral, desde el primer análisis de riesgos'
            ],
            correcta: 0,
            bien: 'Sobresaliente: los modelos son marcos adaptables; combinar entregas incrementales con trazabilidad en V responde con evidencia al cambio de condiciones.',
            mal: 'Recuerda que los modelos no son camisas de fuerza y pueden combinarse cuando cambia el contexto.',
            objetivo: 'o3'
        }
    ];

    function alClic(b) {
        if (b.dataset.con) seleccionarConcepto(b.dataset.con, b);
        else if (b.dataset.cmp) seleccionarComparador(b.dataset.cmp, b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .14, ease: 'back.out(1.5)', delay: .25, clearProps: 'transform' }))
        },
        acciones: {
            'casc-sig': b => {
                const sig = (cascIdx + 1) % FASES_CASC.length;
                pintarCascada(sig, false);
                if (sig === FASES_CASC.length - 1 && cascCambioVisto) descubrir('cascada', b);
            },
            'casc-cambio': b => {
                cascCambioVisto = true;
                pintarCascada(3, true);
                descubrir('cascada', b);
            },
            'casc-reset': () => pintarCascada(0, false),
            'inc-sig': b => {
                incIdx = (incIdx + 1) % INCREMENTOS.length;
                pintarIncremental(false);
                if (incIdx === INCREMENTOS.length - 1 && incRegresionOk) descubrir('incremental', b);
            },
            'inc-reg': b => {
                if (incIdx === 0) return avisarSinRegresion();
                incRegresionOk = true;
                pintarIncremental(true);
                if (incIdx === INCREMENTOS.length - 1) descubrir('incremental', b);
            },
            'esp-poc': b => {
                pocEjecutada = !pocEjecutada;
                const card = $('[data-riesgo-card]');
                card.classList.toggle('mitigado', pocEjecutada);
                $('[data-riesgo-num]').textContent = pocEjecutada ? '0,2 × 20 h = 4 h (mitigado)' : '0,6 × 20 h = 12 h';
                $('[data-riesgo-barra]').style.width = pocEjecutada ? '25%' : '75%';
                if (pocEjecutada) descubrir('espiral', b);
            }
        },
        alClic,
        alIniciar: () => {
            $$('[data-casc-pasos] li').forEach(li => {
                li.style.cursor = 'pointer';
                li.addEventListener('click', () => {
                    const idx = Number(li.dataset.casc);
                    pintarCascada(idx, false);
                    if (idx === FASES_CASC.length - 1 && cascCambioVisto) descubrir('cascada', li);
                });
            });
            $$('[data-v]').forEach(g => {
                g.addEventListener('click', () => seleccionarV(g.dataset.v, g));
                g.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarV(g.dataset.v, g); }
                });
            });
            $$('[data-esp]').forEach(g => {
                g.addEventListener('click', () => seleccionarEspiral(g.dataset.esp, g));
                g.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); seleccionarEspiral(g.dataset.esp, g); }
                });
            });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: {
                alto: '¡Dominas los cuatro modelos de ciclo de vida! Ya puedes comparar, seleccionar y adaptar procesos con evidencia.',
                medio: 'Buen avance. Repasa los descubrimientos donde dudaste y vuelve a intentarlo.',
                bajo: 'Recorre de nuevo las estaciones interactivas y las misiones: te ayudarán a diferenciar cada modelo con claridad.'
            }
        }
    });
})();
