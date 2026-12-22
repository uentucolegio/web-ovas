/* =========================================================
   OVA Presentaciones efectivas en público · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación. Aquí va
   solo lo propio de este OVA: los cinco descubrimientos del
   contenido y las dos misiones (estudio de pitch y ruta del pitch).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-presentaciones-efectivas-publico-v1',
        xpMax: 120,                                // misiones 40 + 30 y 5 descubrimientos de 10
        descubrimientos: ['rasgos', 'estructura', 'principios', 'fallas', 'escenarios'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, estado, MOVIL } = ova;

    /* =====================================================
       PREGUNTA BREVE: aparece al terminar de explorar una lámina;
       el XP llega al acertar, con pista y reintento si se falla
       ===================================================== */
    function pregunta(ancla, q, alAcertar) {
        const caja = document.createElement('div');
        caja.className = 'm3-caso comprueba';
        caja.setAttribute('role', 'group');
        caja.setAttribute('aria-label', 'Pregunta breve');
        caja.setAttribute('aria-live', 'polite');
        ancla.after(caja);
        caja.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div>${q.o.map(t => `<button type="button">${t}</button>`).join('')}</div><p class="retro"></p>`;
        const botones = $$('button', caja), r = $('.retro', caja);
        botones.forEach((b, i) => b.addEventListener('click', () => {
            if (caja.classList.contains('resuelto')) return;
            const ok = i === q.c;
            botones.forEach(x => x.classList.remove('mal'));
            b.classList.add(ok ? 'ok' : 'mal');
            r.className = 'retro ' + (ok ? 'ok' : 'mal');
            r.textContent = ok ? q.bien : q.mal;
            if (ok) { caja.classList.add('resuelto'); alAcertar(b); }
        }));
        if (MOVIL) caja.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
    const COMPROBAR = {
        'rasgos': { p: 'Al terminar, la audiencia sabe qué hacer: probar la app esta semana. ¿Qué rasgo lograste?',
          o: ['Secuencia lógica', 'Conexión con el público', 'Impacto final'], c: 2,
          bien: 'Correcto: la audiencia sale con una acción clara.',
          mal: 'Pista: fíjate en lo que la audiencia se lleva al final.' },
        'estructura': { p: '«¿Cuántas veces has esperado el bus sin saber si ya pasó?» ¿En qué fase usarías esta frase?',
          o: ['Introducción', 'Desarrollo', 'Cierre'], c: 0,
          bien: 'Correcto: es un gancho que despierta interés por el tema.',
          mal: 'Pista: la pregunta no explica la solución ni resume nada. Despierta interés.' },
        'principios': { p: 'Quitas tres datos curiosos que el cliente no necesita para decidir. ¿Qué principio aplicas?',
          o: ['Organización', 'Relevancia', 'Conexión'], c: 1,
          bien: 'Correcto: dejas solo lo que ayuda a entender el valor de la idea.',
          mal: 'Pista: no cambiaste el orden ni agregaste un ejemplo. Seleccionaste lo que hace falta.' },
        'fallas': { p: 'Una expositora se quedó sin tiempo y no alcanzó a cerrar. ¿Qué lo corrige?',
          o: ['Poner más texto en las diapositivas', 'Hablar más rápido', 'Ensayar la ruta y controlar el tiempo'], c: 2,
          bien: 'Correcto: fue falta de preparación, y ensayar con reloj la resuelve.',
          mal: 'Pista: más texto o más velocidad confunden al público. Piensa en qué hacer antes de presentar.' },
        'escenarios': { p: 'Cuentas qué quedó listo, qué falta y qué tiene bloqueado al equipo. ¿Qué escenario es?',
          o: ['Demo de proyecto', 'Resultados de desarrollo', 'Propuesta técnica'], c: 1,
          bien: 'Correcto: es una presentación de avances, con logros, pendientes y bloqueos.',
          mal: 'Pista: no muestras el producto ni recomiendas una opción. Informas en qué va el trabajo.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta($('.usos-grid', lamina), COMPROBAR[id], b => descubrir(id, b));
    }


    /* =====================================================
       CONTENIDO · 3.1 Rasgos de una presentación efectiva
       ===================================================== */
    const RASGOS = [
        { t: 'Mensaje claro', x: 'La audiencia reconoce rápidamente el tema y la idea principal.' },
        { t: 'Secuencia lógica', x: 'Cada parte se conecta con la siguiente sin saltos o desorden innecesario.' },
        { t: 'Conexión con el público', x: 'Se adapta el tono, los ejemplos y el nivel técnico a quienes escuchan.' },
        { t: 'Impacto final', x: 'La audiencia sale con una conclusión o una acción clara.' }
    ];
    const rasgosVistos = new Set();
    function verRasgo(b) {
        const r = RASGOS[+b.dataset.rasgo];
        $$('[data-rasgo]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-rasgo-capa]').textContent = `${rasgosVistos.size + (rasgosVistos.has(b.dataset.rasgo) ? 0 : 1)} de 4 rasgos explorados`;
        $('[data-rasgo-titulo]').textContent = r.t;
        $('[data-rasgo-texto]').textContent = r.x;
        rasgosVistos.add(b.dataset.rasgo);
        if (rasgosVistos.size === RASGOS.length) comprobar('rasgos', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Laboratorio de estructura
       ===================================================== */
    const FASES = [
        { t: 'Introducción: abre el tema y deja claro por qué importa',
          x: 'Debe responder qué vas a presentar y por qué vale la pena escucharlo. Pregúntate: ¿de qué voy a hablar? ¿Por qué es importante para esta audiencia?',
          items: ['Incluye un gancho inicial: pregunta, dato o situación concreta.', 'Presenta el objetivo de la exposición en una frase clara.', 'Muestra la ruta general de lo que vas a desarrollar.'] },
        { t: 'Desarrollo: explica la idea central con bloques fáciles de seguir',
          x: 'Aquí se construye el argumento principal. La regla clave es una idea principal por sección. Pregúntate: ¿cuál es la idea más importante de este bloque? ¿Qué ejemplo o evidencia ayuda a entenderla mejor?',
          items: ['Organiza el contenido en partes breves y conectadas.', 'Usa ejemplos, comparaciones o demos para aterrizar la explicación.', 'Introduce transiciones para que la audiencia no se pierda.'] },
        { t: 'Cierre: resume, refuerza el mensaje y deja una acción clara',
          x: 'El cierre no es un final abrupto: es el momento de consolidar el valor de la presentación. Pregúntate: ¿qué debe recordar la audiencia? ¿Qué decisión, acción o reflexión quiero provocar?',
          items: ['Resume los puntos clave sin repetir toda la exposición.', 'Refuerza la idea principal o el beneficio central.', 'Cierra con una invitación, conclusión o llamado a la acción.'] }
    ];
    const fasesVistas = new Set();
    function verFase(b) {
        const f = FASES[+b.dataset.fase];
        $$('[data-fase]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-fase-capa]').textContent = `${fasesVistas.size + (fasesVistas.has(b.dataset.fase) ? 0 : 1)} de 3 fases exploradas`;
        $('[data-fase-titulo]').textContent = f.t;
        $('[data-fase-texto]').textContent = f.x;
        $('[data-fase-items]').innerHTML = f.items.map(i => `<li>${i}</li>`).join('');
        fasesVistas.add(b.dataset.fase);
        if (fasesVistas.size === FASES.length) comprobar('estructura', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Principios de una exposición memorable
       ===================================================== */
    const PRINCIPIOS = [
        { t: 'Claridad', x: 'Evita sobrecargar la diapositiva y usa lenguaje simple para que el mensaje se procese con rapidez.' },
        { t: 'Relevancia', x: 'Selecciona aquello que la audiencia necesita para entender el valor de la idea, no todo lo que sabes.' },
        { t: 'Organización', x: 'Las ideas deben avanzar por bloques. Las transiciones claras reducen la confusión.' },
        { t: 'Conexión con la audiencia', x: 'Usa ejemplos, preguntas o microhistorias que hagan que el público se reconozca en lo que presentas.' }
    ];
    const prinVistos = new Set();
    function verPrincipio(b) {
        const p = PRINCIPIOS[+b.dataset.p];
        $$('[data-p]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-p-capa]').textContent = `${prinVistos.size + (prinVistos.has(b.dataset.p) ? 0 : 1)} de 4 principios explorados`;
        $('[data-p-titulo]').textContent = p.t;
        $('[data-p-texto]').textContent = p.x;
        prinVistos.add(b.dataset.p);
        if (prinVistos.size === PRINCIPIOS.length) comprobar('principios', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Detector de fallas
       ===================================================== */
    const FALLAS = [
        { t: 'Leer diapositivas', x: 'Cuando solo lees, tu voz deja de guiar a la audiencia. Corrige: usa las diapositivas como apoyo visual y explica con tus propias palabras.' },
        { t: 'Demasiado texto', x: 'El exceso de palabras compite con tu voz y dispersa la atención. Corrige: resume, usa ideas clave y convierte párrafos largos en una secuencia breve de conceptos.' },
        { t: 'Falta de preparación', x: 'Improvisar toda la exposición aumenta errores y reduce seguridad. Corrige: ensaya la ruta, controla el tiempo y define una frase de apertura y otra de cierre.' },
        { t: 'Desorden en las ideas', x: 'Si las ideas aparecen sin secuencia, el mensaje pierde fuerza. Corrige: organiza por bloques y avanza una idea principal por sección: problema, solución, prueba y cierre.' },
        { t: 'No conectar con el público', x: 'Hablar sin mirar a la audiencia o sin adaptar el lenguaje crea distancia. Corrige: observa reacciones, ajusta el tono y traduce lo técnico con ejemplos relevantes para ese contexto.' }
    ];
    const fallasVistas = new Set();
    function verFalla(b) {
        const f = FALLAS[+b.dataset.falla];
        $$('[data-falla]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-falla-capa]').textContent = `${fallasVistas.size + (fallasVistas.has(b.dataset.falla) ? 0 : 1)} de 5 fallas exploradas`;
        $('[data-falla-titulo]').textContent = f.t;
        $('[data-falla-texto]').textContent = f.x;
        fallasVistas.add(b.dataset.falla);
        if (fallasVistas.size === FALLAS.length) comprobar('fallas', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Escenarios reales de software
       ===================================================== */
    const ESCENARIOS = [
        { t: 'Demo de proyecto', capa: 'Contexto profesional · cliente, docente o equipo',
          x: 'En una demo debes mostrar el problema, la solución, cómo funciona y el beneficio que obtiene el usuario.',
          items: ['Presenta primero la necesidad o dolor del usuario.', 'Muestra el recorrido esencial de la solución sin distraerte con detalles secundarios.', 'Explica el beneficio en términos comprensibles: tiempo, eficiencia, experiencia o impacto.'] },
        { t: 'Propuesta técnica', capa: 'Contexto profesional · equipo técnico o tomadores de decisión',
          x: 'La propuesta técnica debe mostrar criterio: qué se recomienda, por qué conviene y qué riesgos reduce.',
          items: ['Define el objetivo de la propuesta en una frase.', 'Compara opciones sin saturar con detalles irrelevantes.', 'Explica costos, impacto o ventajas de implementación.'] },
        { t: 'Resultados de desarrollo', capa: 'Contexto de seguimiento · scrum master, docente o stakeholders',
          x: 'Cuando presentas avances, necesitas mostrar qué se completó, qué falta y qué implicaciones tiene.',
          items: ['Resume en qué punto del desarrollo se encuentra el proyecto.', 'Explica logros concretos en vez de hablar de forma ambigua.', 'Señala pendientes o bloqueos con claridad y propuesta de acción.'] },
        { t: 'Solución a problemas', capa: 'Contexto de solución · equipo, cliente o usuario afectado',
          x: 'Al exponer una solución, ordena la conversación desde la causa hasta la respuesta aplicada.',
          items: ['Describe el problema de manera concreta y medible.', 'Explica la solución sin perder foco en el impacto que tiene.', 'Aclara qué cambia después de implementar la respuesta.'] }
    ];
    const escVistos = new Set();
    function verEscenario(b) {
        const e = ESCENARIOS[+b.dataset.esc];
        $$('[data-esc]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-esc-capa]').textContent = e.capa;
        $('[data-esc-titulo]').textContent = e.t;
        $('[data-esc-texto]').textContent = e.x;
        $('[data-esc-items]').innerHTML = e.items.map(i => `<li>${i}</li>`).join('');
        escVistos.add(b.dataset.esc);
        if (escVistos.size === ESCENARIOS.length) comprobar('escenarios', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 1: estudio de pitch
       ===================================================== */
    const EJEMPLOS = {
        app: { problema: 'un grupo de pescadores del bajo Sinú vende su producto sin conocer el precio del día en los mercados cercanos',
               solucion: 'una app que reúne en una sola pantalla el precio que ofrece cada comprador',
               funcionamiento: 'cada comprador publica su precio en la mañana y el pescador los compara desde el celular',
               beneficio: 'el pescador decide a quién venderle con información clara y puede negociar mejor' },
        proyecto: { problema: 'el equipo necesita monitorear incidencias y tiempos de respuesta sin depender de hojas de cálculo',
                    solucion: 'un tablero web para registrar tickets, estados y responsables en tiempo real',
                    funcionamiento: 'cada incidencia entra con prioridad, se asigna a un responsable y queda visible en un flujo de seguimiento',
                    beneficio: 'mejora la trazabilidad del trabajo y permite tomar decisiones con información más clara' },
        idea: { problema: 'muchas personas desconocen el impacto de sus hábitos diarios en el consumo energético',
                solucion: 'una plataforma creativa que convierte datos de consumo en retos personalizados y comparativas sencillas',
                funcionamiento: 'la herramienta analiza hábitos, propone acciones concretas y muestra avances en un tablero amigable',
                beneficio: 'motiva cambios sostenibles y traduce datos complejos en decisiones fáciles de tomar' }
    };
    const CAMPOS = ['problema', 'solucion', 'funcionamiento', 'beneficio'];
    const FRASES = { problema: 'Hoy queremos resolver un problema concreto: X.',
                     solucion: 'Nuestra propuesta consiste en X.',
                     funcionamiento: 'Funciona así: X.',
                     beneficio: 'El beneficio principal es que X.' };

    /* Cada bloque cuenta si tiene 8 palabras o más y es del estudiante: ni repetido ni copiado del ejemplo */
    const MINIMO = 8;
    const palabrasDe = t => t.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    function revisarBloque(campo, texto) {
        const p = palabrasDe(texto);
        if (p.length < MINIMO) return { ok: false, aviso: `${p.length} de ${MINIMO} palabras` };
        if (new Set(p).size < 6) return { ok: false, aviso: 'repite palabras: desarrolla la idea' };
        const copia = Object.values(EJEMPLOS).some(e => {
            const suyas = new Set(palabrasDe(e[campo]));
            return p.filter(w => suyas.has(w)).length / p.length >= .7;
        });
        return copia ? { ok: false, aviso: 'es el ejemplo: escríbelo sobre tu proyecto' } : { ok: true, aviso: 'listo' };
    }

    function actualizarPitch() {
        const partes = [];
        let llenos = 0;
        for (const c of CAMPOS) {
            const v = $(`[data-pitch="${c}"]`).value.trim();
            if (v) partes.push(FRASES[c].replace('X', () => v));
            const r = revisarBloque(c, v), aviso = $(`[data-pitch-estado="${c}"]`);
            if (r.ok) llenos++;
            aviso.textContent = r.aviso;
            aviso.classList.toggle('ok', r.ok);
        }
        $('[data-pitch-vista]').textContent = partes.length
            ? partes.join(' ')
            : 'Empieza a escribir los cuatro bloques para que aparezca aquí un borrador de pitch listo para practicar.';
        const palabras = (partes.join(' ').match(/\S+/g) || []).length;
        const cont = $('[data-pitch-palabras]');
        cont.textContent = `${palabras} palabras`;
        cont.classList.toggle('alert', palabras > 120);
        if (!estado.misiones.m1) {
            if (llenos === CAMPOS.length) {
                completarMision('m1', 'pitcher', 40, $('[data-pitch="beneficio"]'));
                retro('m1', true, `¡Misión completada! Tu pitch tiene los cuatro bloques (${palabras} palabras). Practícalo en voz alta apuntando a un minuto.`);
            } else retro('m1', true, `${llenos} de 4 bloques listos. Escribe cada uno con tus palabras: ${MINIMO} o más.`);
        }
    }
    function cargarEjemplo() {
        const e = EJEMPLOS[$('[data-pitch-tema]').value];
        CAMPOS.forEach(c => { $(`[data-pitch="${c}"]`).value = e[c]; });
        actualizarPitch();
    }
    function limpiarPitch() {
        CAMPOS.forEach(c => { $(`[data-pitch="${c}"]`).value = ''; });
        actualizarPitch();
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: la ruta del pitch
       ===================================================== */
    const ORDEN = ['problema', 'solucion', 'funcionamiento', 'beneficio'];
    const NOMBRES = { problema: 'Problema', solucion: 'Solución', funcionamiento: 'Funcionamiento', beneficio: 'Beneficio' };
    let posicion = 0;
    function tocarPaso(b) {
        if (estado.misiones.m2) return;
        if (b.dataset.paso === ORDEN[posicion]) {
            b.classList.add('usada');
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.innerHTML = `<b>${NOMBRES[b.dataset.paso]}</b>`; hueco.classList.add('lleno');
            registrar(gsap.fromTo(hueco, { scale: .9, opacity: .4 }, { scale: 1, opacity: 1, duration: .35 }));
            posicion++;
            if (posicion === ORDEN.length) {
                completarMision('m2', 'narrador', 30, b);
                retro('m2', true, '¡Misión completada! Problema → solución → funcionamiento → beneficio: la ruta recomendada para presentar un proyecto.');
            } else retro('m2', true, `Vas bien: ${posicion} de ${ORDEN.length} bloques ubicados.`);
        } else {
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.classList.add('mal'); setTimeout(() => hueco.classList.remove('mal'), 700);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
            retro('m2', false, 'Ese bloque no va ahí. Piensa en la historia: primero la necesidad, luego la propuesta, después cómo funciona y al final lo que se gana.');
        }
    }
    function reiniciarSecuencia() {
        if (estado.misiones.m2) return retro('m2', true, 'Ya completaste esta misión: problema → solución → funcionamiento → beneficio.');
        posicion = 0;
        $$('[data-paso]').forEach(x => x.classList.remove('usada'));
        $$('[data-hueco]').forEach(h => { h.textContent = '?'; h.classList.remove('lleno', 'mal'); });
        retro('m2', true, 'Lista limpia: intenta ordenar de nuevo.');
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas originales + 1 que cubre o3
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es una característica fundamental de una presentación efectiva?',
          opciones: ['Uso de muchas diapositivas con texto', 'Transmitir un mensaje claro y estructurado', 'Hablar sin preparación previa', 'Utilizar únicamente lenguaje técnico'],
          correcta: 1, bien: '¡Correcto! Un mensaje claro y estructurado es la base.', mal: 'Pista: la efectividad está en el mensaje, no en la cantidad ni en la improvisación.', objetivo: 'o1' },
        { pregunta: '¿Qué debe incluir una buena introducción en una presentación?',
          opciones: ['Solo definiciones del tema', 'Una lista de conceptos técnicos', 'Un elemento que capte la atención del público', 'El desarrollo completo del tema'],
          correcta: 2, bien: 'Exacto: el gancho inicial prepara el terreno.', mal: 'Pista: la introducción abre el tema y deja claro por qué importa.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la mejor forma de organizar el contenido durante la presentación?',
          opciones: ['Presentar todas las ideas al mismo tiempo', 'Improvisar sin estructura', 'Seguir una secuencia lógica con ideas principales claras', 'Repetir constantemente la misma información'],
          correcta: 2, bien: '¡Bien! Una idea principal por sección, conectada con la siguiente.', mal: 'Pista: las ideas deben avanzar por bloques.', objetivo: 'o1' },
        { pregunta: 'Para explicar una idea técnica a un público general, lo mejor es…',
          opciones: ['Usar jerga especializada sin explicarla', 'Traducirla con ejemplos y lenguaje sencillo', 'Omitirla para no confundir', 'Leer la definición exacta del manual'],
          correcta: 1, bien: 'Exacto: traducir lo técnico con ejemplos relevantes conecta con la audiencia.', mal: 'Pista: el objetivo es que distintas audiencias entiendan la idea.', objetivo: 'o3' },
        { pregunta: '¿Cuál de las siguientes acciones afecta negativamente una presentación?',
          opciones: ['Usar ejemplos claros', 'Mantener contacto visual', 'Leer directamente las diapositivas', 'Explicar con tus propias palabras'],
          correcta: 2, bien: 'Correcto: leer la pantalla rompe la conexión con la audiencia.', mal: 'Pista: ejemplos, contacto visual y explicación propia son buenas prácticas.', objetivo: 'o4' },
        { pregunta: 'En una presentación de proyectos de software, ¿qué elemento es clave incluir?',
          opciones: ['Solo código detallado', 'Información extensa sin explicación', 'Problema, solución y beneficios del proyecto', 'Muchas animaciones sin contenido'],
          correcta: 2, bien: '¡Correcto! Problema, solución, funcionamiento y beneficio son la ruta del pitch.', mal: 'Pista: la audiencia quiere entender el valor, no el código interno.', objetivo: 'o5' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.rasgo !== undefined) return verRasgo(b);
        if (b.dataset.fase !== undefined) return verFase(b);
        if (b.dataset.p !== undefined) return verPrincipio(b);
        if (b.dataset.falla !== undefined) return verFalla(b);
        if (b.dataset.esc !== undefined) return verEscenario(b);
        if (b.dataset.paso !== undefined) return tocarPaso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'pitch-ejemplo': cargarEjemplo, 'pitch-limpiar': limpiarPitch, 'secuencia-reiniciar': reiniciarSecuencia },
        alClic,
        alIniciar: () => {
            CAMPOS.forEach(c => $(`[data-pitch="${c}"]`).addEventListener('input', actualizarPitch));
            if (estado.misiones.m2) {
                $$('[data-paso]').forEach(x => x.classList.add('usada'));
                $$('[data-hueco]').forEach((h, i) => { h.innerHTML = `<b>${NOMBRES[ORDEN[i]]}</b>`; h.classList.add('lleno'); });
            }
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya tienes la ruta para presentar proyectos que se entienden y se recuerdan.' }
        }
    });
})();
