/* =========================================================
   OVA Técnicas de oratoria y expresión oral · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión por casos
   (misión 1) y la evaluación. Aquí va solo lo propio de este OVA:
   los cinco descubrimientos del contenido, la misión 2 (ordenar el
   mini discurso) y la misión 3 (autoobservación).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tecnicas-oratoria-expresion-oral-v2',
        xpMax: 150,                                // misiones 30 + 40 + 30 y 5 descubrimientos de 10
        descubrimientos: ['procesos', 'metodos', 'componentes', 'estructura', 'audiencia'],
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
        'procesos': { p: 'Antes de hablar decides qué idea va primero y cuál es secundaria. ¿Qué proceso usas?',
          o: ['Cognitivo', 'Lingüístico', 'Social'], c: 0,
          bien: 'Correcto: ordenar y jerarquizar ideas es un proceso cognitivo.',
          mal: 'Pista: aún no eliges palabras ni interactúas con el público. Estás organizando ideas.' },
        'metodos': { p: 'Defiendes una optimización y agregas: «En la prueba, la página pasó de seis a dos segundos». ¿Qué parte de PEEL es?',
          o: ['Point: la idea principal', 'Example: la evidencia', 'Link: el enlace'], c: 1,
          bien: 'Correcto: es una evidencia concreta que apoya la idea.',
          mal: 'Pista: la frase no enuncia la postura ni la enlaza con otra. Muestra una prueba.' },
        'componentes': { p: 'Haces una pausa de dos segundos antes de decir el resultado. ¿Qué lenguaje usas?',
          o: ['Verbal', 'No verbal', 'Paraverbal'], c: 2,
          bien: 'Correcto: las pausas, el tono y el volumen son lenguaje paraverbal.',
          mal: 'Pista: no es lo que dices ni cómo te ves. Es cómo suena tu voz.' },
        'estructura': { p: '«En resumen, la app ahorra tiempo. Los invito a probarla hoy.» ¿Qué parte del discurso es?',
          o: ['Introducción', 'Desarrollo', 'Cierre'], c: 2,
          bien: 'Correcto: resume la idea central y deja una conclusión clara.',
          mal: 'Pista: fíjate en «En resumen» y en la invitación final.' },
        'audiencia': { p: '¿Cómo le explicas la app de domicilios a una comerciante del mercado?',
          o: ['«La app consume una API para registrar cada orden»', '«Tus clientes piden desde el celular y tú recibes el pedido al instante»', '«El servidor procesa las peticiones de forma asíncrona»'], c: 1,
          bien: 'Correcto: usa palabras cotidianas y muestra el beneficio.',
          mal: 'Pista: «API» y «asíncrona» sirven con el equipo técnico. Busca la frase que habla del beneficio.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta($('.usos-grid', lamina), COMPROBAR[id], b => descubrir(id, b));
    }


    /* =====================================================
       CONTENIDO · 3.1 Procesos que sostienen la oratoria
       ===================================================== */
    const PROCESOS = [
        { t: 'Procesos cognitivos', x: 'Organización de ideas, jerarquización de información y secuencia lógica.' },
        { t: 'Procesos lingüísticos', x: 'Selección del lenguaje, nivel técnico, claridad y precisión verbal.' },
        { t: 'Procesos sociales', x: 'Interacción con la audiencia, escucha, empatía y lectura del contexto.' }
    ];
    const procVistos = new Set();
    function verProceso(b) {
        const p = PROCESOS[+b.dataset.proc];
        $$('[data-proc]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-proc-capa]').textContent = `${procVistos.size + (procVistos.has(b.dataset.proc) ? 0 : 1)} de 3 procesos explorados`;
        $('[data-proc-titulo]').textContent = p.t;
        $('[data-proc-texto]').textContent = p.x;
        procVistos.add(b.dataset.proc);
        if (procVistos.size === PROCESOS.length) comprobar('procesos', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Métodos P.I.R.A.T.E. y PEEL
       ===================================================== */
    const METODOS = [
        { t: 'Método P.I.R.A.T.E.', capa: 'Método de organización del discurso',
          x: 'Sistema para organizar discursos. Úsalo en exposiciones, sustentaciones, demos o presentaciones de proyecto donde necesites fluidez y conexión con la audiencia.',
          items: ['P · Preparación: define propósito, ideas clave y evidencias.', 'I · Imagen: cuida postura, vestuario y presencia profesional.', 'R · Relación: conecta con la audiencia y entiende su nivel de conocimiento.', 'A · Argumentación: sustenta con razones, ejemplos y datos.', 'T · Tono: modula voz, ritmo y pausas según el momento.', 'E · Emoción: transmite convicción y energía sin perder naturalidad.'] },
        { t: 'Método PEEL', capa: 'Método para construir argumentos',
          x: 'Estrategia para producir argumentos claros y convincentes. Ideal para defender decisiones técnicas, justificar una arquitectura o explicar por qué una solución es conveniente.',
          items: ['P · Point: enuncia tu idea principal o postura.', 'E · Explain: explica por qué esa idea es válida o relevante.', 'E · Example: añade un caso, analogía o evidencia concreta.', 'L · Link: enlaza con la idea central o con el siguiente punto del discurso.'] }
    ];
    const metodosVistos = new Set();
    function verMetodo(b) {
        const m = METODOS[+b.dataset.metodo];
        $$('[data-metodo]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-metodo-capa]').textContent = m.capa;
        $('[data-metodo-titulo]').textContent = m.t;
        $('[data-metodo-texto]').textContent = m.x;
        $('[data-metodo-items]').innerHTML = m.items.map(i => `<li>${i}</li>`).join('');
        metodosVistos.add(b.dataset.metodo);
        if (metodosVistos.size === METODOS.length) comprobar('metodos', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Componentes de la expresión oral
       ===================================================== */
    const COMPONENTES = [
        { t: 'Lenguaje verbal', x: 'Es lo que dices: palabras, ideas, ejemplos y orden discursivo.',
          items: ['Evita ambigüedad.', 'Evita desorden.', 'Evita exceso de jerga técnica.'] },
        { t: 'Lenguaje paraverbal', x: 'Es cómo suena tu voz. Las pausas facilitan el procesamiento de la información.',
          items: ['Tono: controlado.', 'Volumen: audible.', 'Pausas: intencionales.'] },
        { t: 'Lenguaje no verbal', x: 'Es cómo te ves: postura, mirada, gestos y desplazamiento.',
          items: ['Refuerza o contradice el mensaje verbal.', 'Muestra seguridad o duda.', 'Ayuda a conectar con la audiencia.'] }
    ];
    const compVistos = new Set();
    function verComponente(b) {
        const c = COMPONENTES[+b.dataset.comp];
        $$('[data-comp]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-comp-capa]').textContent = `${compVistos.size + (compVistos.has(b.dataset.comp) ? 0 : 1)} de 3 componentes explorados`;
        $('[data-comp-titulo]').textContent = c.t;
        $('[data-comp-texto]').textContent = c.x;
        $('[data-comp-items]').innerHTML = c.items.map(i => `<li>${i}</li>`).join('');
        compVistos.add(b.dataset.comp);
        if (compVistos.size === COMPONENTES.length) comprobar('componentes', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Estructura del discurso oral
       ===================================================== */
    const PARTES = [
        { t: 'Introducción', x: 'Abre con propósito, contexto, pregunta o problema que capture la atención.' },
        { t: 'Desarrollo', x: 'Expone ideas principales, datos, argumentos y ejemplos con orden lógico.' },
        { t: 'Cierre', x: 'Resume la idea central, refuerza el valor del mensaje y deja una conclusión clara.' }
    ];
    const partesVistas = new Set();
    function verParte(b) {
        const p = PARTES[+b.dataset.parte];
        $$('[data-parte]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-parte-capa]').textContent = `${partesVistas.size + (partesVistas.has(b.dataset.parte) ? 0 : 1)} de 3 partes exploradas`;
        $('[data-parte-titulo]').textContent = p.t;
        $('[data-parte-texto]').textContent = p.x;
        partesVistas.add(b.dataset.parte);
        if (partesVistas.size === PARTES.length) comprobar('estructura', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Adaptación a la audiencia
       ===================================================== */
    const AUDIENCIAS = [
        { t: 'Audiencia técnica', x: 'Equipo de desarrollo, docentes o perfiles con base técnica.',
          items: ['Lenguaje: puede incluir términos especializados y precisión conceptual.', 'Ejemplos: casos de arquitectura, código, rendimiento o pruebas.', 'Enfoque: decisiones técnicas, causas, trade-offs y detalle de implementación.'] },
        { t: 'Audiencia no técnica', x: 'Clientes, usuarios finales o tomadores de decisión sin base técnica.',
          items: ['Lenguaje: debe simplificar vocabulario y evitar tecnicismos innecesarios.', 'Ejemplos: analogías cotidianas, beneficios del producto y experiencias de usuario.', 'Enfoque: problema, solución, valor, impacto y resultados esperados.'] }
    ];
    const audVistas = new Set();
    function verAudiencia(b) {
        const a = AUDIENCIAS[+b.dataset.aud];
        $$('[data-aud]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-aud-capa]').textContent = `${audVistas.size + (audVistas.has(b.dataset.aud) ? 0 : 1)} de 2 audiencias exploradas`;
        $('[data-aud-titulo]').textContent = a.t;
        $('[data-aud-texto]').textContent = a.x;
        $('[data-aud-items]').innerHTML = a.items.map(i => `<li>${i}</li>`).join('');
        audVistas.add(b.dataset.aud);
        if (audVistas.size === AUDIENCIAS.length) comprobar('audiencia', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: ordenar el mini discurso
       ===================================================== */
    const ORDEN = ['intro', 'client', 'server', 'response', 'close'];
    const NOMBRES = { intro: 'La idea general', client: 'El cliente pide', server: 'El servidor procesa la petición', response: 'La respuesta', close: 'El cierre' };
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
                completarMision('m2', 'orador', 40, b);
                retro('m2', true, '¡Misión completada! Idea general → cliente → servidor → respuesta → cierre: un mini discurso con orden y claridad.');
            } else retro('m2', true, `Vas bien: ${posicion} de ${ORDEN.length} partes ubicadas.`);
        } else {
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.classList.add('mal'); setTimeout(() => hueco.classList.remove('mal'), 700);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
            retro('m2', false, 'Esa parte no va ahí. Piensa el discurso: idea general, quién pide, quién procesa, qué responde y cierre.');
        }
    }
    function reiniciarSecuencia() {
        if (estado.misiones.m2) return retro('m2', true, 'Ya completaste esta misión: idea general → cliente → servidor → respuesta → cierre.');
        posicion = 0;
        $$('[data-paso]').forEach(x => x.classList.remove('usada'));
        $$('[data-hueco]').forEach(h => { h.textContent = '?'; h.classList.remove('lleno', 'mal'); });
        retro('m2', true, 'Lista limpia: intenta ordenar de nuevo.');
    }

    /* =====================================================
       ACTIVIDADES · Autoobservación (reflexión, sin XP).
       La misión 3 es por casos: la resuelve el motor.
       ===================================================== */
    function tocarCheck(b) {
        b.setAttribute('aria-pressed', String(b.classList.toggle('marcada')));
        const total = $$('[data-check]').length, marcadas = $$('[data-check].marcada').length;
        retro('auto', true, marcadas === total
            ? 'Marcaste los seis. Vuelve a ver la grabación y confirma cada uno.'
            : `Marcaste ${marcadas} de ${total}. Elige uno de los que faltan y vuelve a grabarte.`);
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas originales + 1 que cubre o5
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el principal propósito de la oratoria en el contexto profesional?',
          opciones: ['Hablar durante mucho tiempo', 'Memorizar discursos', 'Comunicar ideas de forma clara y efectiva', 'Usar palabras complejas'],
          correcta: 2, bien: '¡Correcto! La oratoria profesional busca transmitir ideas con claridad, coherencia y efectividad.', mal: 'Pista: no es cantidad ni memorización, es efectividad del mensaje.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes elementos pertenece al lenguaje paraverbal?',
          opciones: ['Postura corporal', 'Uso de ejemplos', 'Tono de voz', 'Estructura del discurso'],
          correcta: 2, bien: 'Exacto: el lenguaje paraverbal incluye tono, volumen, ritmo, pausas y pronunciación.', mal: 'Pista: la postura es no verbal; los ejemplos y la estructura son verbales.', objetivo: 'o3' },
        { pregunta: '¿Qué componente de la comunicación oral se relaciona con los gestos y la postura?',
          opciones: ['Lenguaje verbal', 'Lenguaje técnico', 'Lenguaje no verbal', 'Lenguaje escrito'],
          correcta: 2, bien: 'Correcto: postura, gestos y mirada forman parte del componente no verbal.', mal: 'Pista: es el componente de cómo te ves, no de lo que dices.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la estructura básica de un discurso oral efectivo?',
          opciones: ['Inicio – ejemplo – conclusión – pregunta', 'Introducción – desarrollo – cierre', 'Desarrollo – introducción – cierre', 'Idea – código – explicación'],
          correcta: 1, bien: 'Exacto: apertura clara, desarrollo ordenado y cierre sólido.', mal: 'Pista: es la estructura clásica de la retórica profesional.', objetivo: 'o2' },
        { pregunta: 'En un contexto de desarrollo de software, ¿cuál es una buena práctica de comunicación oral?',
          opciones: ['Usar siempre términos técnicos complejos', 'Hablar rápido para terminar antes', 'Adaptar el lenguaje según la audiencia', 'Leer directamente las diapositivas'],
          correcta: 2, bien: '¡Correcto! La audiencia determina el nivel de tecnicidad, los ejemplos y la profundidad.', mal: 'Pista: adaptar no es banalizar, es hacer comprensible lo importante.', objetivo: 'o4' },
        { pregunta: 'Al explicar código ante el equipo, ¿en qué conviene centrarse?',
          opciones: ['Leer el código línea por línea', 'En el razonamiento técnico, las decisiones y las advertencias principales', 'En los detalles de sintaxis', 'En el historial de commits'],
          correcta: 1, bien: 'Exacto: el razonamiento y las decisiones son lo que el equipo necesita escuchar.', mal: 'Pista: el código ya se puede leer; tu voz aporta el porqué de las decisiones.', objetivo: 'o5' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.proc !== undefined) return verProceso(b);
        if (b.dataset.metodo !== undefined) return verMetodo(b);
        if (b.dataset.comp !== undefined) return verComponente(b);
        if (b.dataset.parte !== undefined) return verParte(b);
        if (b.dataset.aud !== undefined) return verAudiencia(b);
        if (b.dataset.paso !== undefined) return tocarPaso(b);
        if (b.hasAttribute('data-check')) return tocarCheck(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'secuencia-reiniciar': reiniciarSecuencia },
        alClic,
        alIniciar: () => {
            if (estado.misiones.m2) {
                $$('[data-paso]').forEach(x => x.classList.add('usada'));
                $$('[data-hueco]').forEach((h, i) => { h.innerHTML = `<b>${NOMBRES[ORDEN[i]]}</b>`; h.classList.add('lleno'); });
            }
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tienes las técnicas para hablar como un profesional de software.' }
        }
    });
})();
