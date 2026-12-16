/* =========================================================
   OVA Habilidades de escucha activa · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   (misiones 1 y 2) y la evaluación. Aquí va solo lo propio de este
   OVA: los seis descubrimientos del contenido y la misión 3
   (constructor de paráfrasis).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-habilidades-escucha-activa-v1',
        xpMax: 160,                                // misiones 30 + 40 + 30 y 6 descubrimientos de 10
        descubrimientos: ['proceso', 'oir-escuchar', 'elementos', 'barreras', 'tecnicas', 'contextos'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Fábrica de descubrimiento: notas tocables → ficha */
    function descubrimiento(prefijo, datos, descId) {
        const vistos = new Set();
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('vista');
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size + (vistos.has(b.dataset[prefijo]) ? 0 : 1)} de ${datos.length} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const lista = $('[data-' + prefijo + '-items]');
            if (lista) lista.innerHTML = (d.items || []).map(i => `<li>${i}</li>`).join('');
            vistos.add(b.dataset[prefijo]);
            if (vistos.size === datos.length) descubrir(descId, b);
        };
    }

    /* =====================================================
       CONTENIDO · datos de cada lámina
       ===================================================== */
    const FASES = [
        { t: '1 · Atender', x: 'Suspender interrupciones internas y externas para concentrarse en el mensaje.' },
        { t: '2 · Interpretar', x: 'Identificar lo dicho, lo implícito y el sentido que tiene para quien habla.' },
        { t: '3 · Verificar', x: 'Parafrasear, resumir o aclarar para comprobar si la comprensión fue correcta.' },
        { t: '4 · Responder', x: 'Actuar, preguntar o proponer sin perder el foco del mensaje recibido.' }
    ];
    const verFase = descubrimiento('fase', FASES, 'proceso');

    const EJEMPLOS = [
        { t: 'Ejemplo 1 · el inventario', x: 'Oír: alguien menciona un problema en inventario. Escuchar: notar que también expresa urgencia por las ventas perdidas.' },
        { t: 'Ejemplo 2 · el sprint', x: 'Oír: un compañero dice que el sprint está pesado. Escuchar: identificar que necesita apoyo o redistribución de tareas.' }
    ];
    const verEj = descubrimiento('ej', EJEMPLOS, 'oir-escuchar');

    const ELEMENTOS = [
        { t: 'Disposición psicológica', x: 'Prepararse interiormente para escuchar, dejando a un lado prisa, defensividad o prejuicios.' },
        { t: 'Observación integral', x: 'Atender contenido, objetivos, tono, gestos y señales emocionales de quien habla.' },
        { t: 'Señales verbales', x: 'Usar expresiones breves como «ya veo», «entiendo», «continúa» o preguntas de aclaración.' },
        { t: 'Señales no verbales', x: 'Mantener contacto visual, postura receptiva, pausas oportunas y presencia real en la interacción.' }
    ];
    const verElem = descubrimiento('elem', ELEMENTOS, 'elementos');

    const BARRERAS = [
        { t: 'Distracción e interrupción', x: 'Perder atención a la mitad del mensaje o cortar la idea antes de que termine.',
          items: ['Distracción: revisar pantallas o pensar en otra cosa.', 'Interrupción: apresurarse a resolver sin escuchar completa la situación.', 'Antídoto: vuelve al mensaje con una pregunta breve y honesta; haz una síntesis antes de proponer.'] },
        { t: 'Juicio prematuro y soluciones anticipadas', x: 'Clasificar la idea como equivocada u ofrecer respuestas rápidas sin explorar la necesidad.',
          items: ['Juicio prematuro: decidir antes de comprender por qué la otra persona la plantea.', 'Soluciones anticipadas: responder sin explorar el contexto ni el impacto.', 'Antídoto: comprende la lógica de la otra persona antes de debatir o refutar.'] },
        { t: 'Invalidar emociones y contar tu historia', x: 'Minimizar lo que siente el otro o desplazar el foco hacia tu experiencia.',
          items: ['Invalidar: «eso no es nada» o «no exageres».', 'Contar tu historia: el otro necesita ser escuchado, no escucharte.', 'Antídoto: reconoce el punto de vista y las emociones antes de responder.'] },
        { t: 'Contraargumentar y síndrome del experto', x: 'Responder con oposición automática o creer que ya sabes la respuesta antes de terminar de escuchar.',
          items: ['Contraargumentar: oposición automática en vez de entender el mensaje completo.', 'Síndrome del experto: creer que ya conoces el problema.', 'Antídoto: no completes vacíos con suposiciones; aclara alcance, ejemplos y contexto.'] }
    ];
    const verBarr = descubrimiento('barr', BARRERAS, 'barreras');

    const TECNICAS = [
        { t: 'Mostrar empatía', x: 'Reconocer el punto de vista y las emociones del otro sin interrumpir ni invalidar.',
          items: ['Frase: «Entiendo que esta situación te preocupa porque está afectando tus ventas y el control del negocio».'] },
        { t: 'Parafrasear', x: 'Decir con tus propias palabras lo que entendiste para verificar el mensaje.',
          items: ['Frase: «Si te entendí bien, hoy no tienes visibilidad del inventario y eso te hace perder ventas».'] },
        { t: 'Refuerzo verbal', x: 'Transmitir interés y seguimiento con expresiones breves que animen a continuar.',
          items: ['Frases: «Ya veo, continúa por favor»; «Bien, eso nos ayuda a entender mejor el problema».'] },
        { t: 'Resumir y aclarar', x: 'Sintetizar lo principal y comprobar si la comprensión es correcta.',
          items: ['Frase: «Entonces, necesitas controlar existencias y consultar ventas por producto. ¿Es correcto?».'] }
    ];
    const verTec = descubrimiento('tec', TECNICAS, 'tecnicas');

    const CONTEXTOS = [
        { t: 'Levantamiento de requerimientos', x: 'Ayuda a identificar necesidades, problemas, restricciones y criterios de éxito del cliente. Preguntas útiles: alcance, frecuencia, usuarios y prioridad.' },
        { t: 'Reuniones de equipo', x: 'Facilita comprender bloqueos, prioridades y acuerdos sin asumir que todos entendieron igual.' },
        { t: 'Revisión de producto', x: 'Permite recoger retroalimentación útil sin ponerse a la defensiva ni desviar el foco.' },
        { t: 'Soporte y mejora continua', x: 'Ayuda a distinguir síntomas técnicos de problemas de uso o de experiencia del usuario.' }
    ];
    const verCtx = descubrimiento('ctx', CONTEXTOS, 'contextos');

    /* =====================================================
       ACTIVIDADES · Misión 3: constructor de paráfrasis
       ===================================================== */
    const PARAFRASIS = {
        emocion: {
            preocupacion: 'Noto que esto te preocupa porque afecta el control diario de tu negocio.',
            frustracion: 'Percibo frustración porque el problema ya te está haciendo perder tiempo y oportunidades.',
            urgencia: 'Veo que es urgente para ti resolverlo pronto para evitar más fallas operativas.'
        },
        necesidad: {
            inventario: 'Lo central ahora es saber con claridad qué productos tienes disponibles.',
            ventas: 'También necesitas identificar cuáles productos se venden más para tomar mejores decisiones.',
            alcance: 'Todavía estás definiendo qué tipo de sistema se ajusta mejor a tu necesidad.'
        },
        paso: {
            ejemplo: '¿Podrías contarme un caso reciente en el que no encontraste la información a tiempo?',
            prioridad: 'Si resolvemos primero una sola necesidad, ¿cuál te genera hoy más dificultad?',
            confirmacion: 'Entonces, hasta aquí entiendo que debemos priorizar visibilidad del inventario y claridad sobre la solución, ¿correcto?'
        }
    };
    function generarParafrasis() {
        const e = $('[data-par="emocion"]').value, n = $('[data-par="necesidad"]').value, p = $('[data-par="paso"]').value;
        if (!e || !n || !p) return retro('m3', false, 'Faltan datos: selecciona la emoción, la necesidad y el paso siguiente.');
        $('[data-par-vista]').innerHTML = `${PARAFRASIS.emocion[e]} ${PARAFRASIS.necesidad[n]}<br><br>${PARAFRASIS.paso[p]}`;
        registrar(gsap.fromTo('[data-par-vista]', { opacity: .3 }, { opacity: 1, duration: .4 }));
        if (!estado.misiones.m3) {
            completarMision('m3', 'espejo', 30, $('[data-par-vista]'));
            retro('m3', true, '¡Misión completada! Emoción reconocida + necesidad parafraseada + paso aclarado: eso es escuchar con intención.');
        }
    }
    function limpiarParafrasis() {
        $$('[data-par]').forEach(x => { x.value = ''; });
        $('[data-par-vista]').textContent = 'Elige las tres opciones y genera la respuesta para practicarla en tu próxima conversación.';
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas originales de la guía
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué caracteriza principalmente a la escucha activa?',
          opciones: ['Escuchar sin prestar atención', 'Comprender, interpretar y responder al mensaje', 'Hablar mientras el otro explica', 'Tomar notas sin entender'],
          correcta: 1, bien: '¡Correcto! Comprender, interpretar y responder con intención.', mal: 'Pista: va más allá de oír sonidos o permanecer en silencio.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes acciones demuestra escucha activa en una reunión de software?',
          opciones: ['Interrumpir para dar una solución rápida', 'Ignorar detalles técnicos', 'Hacer preguntas para aclarar el requerimiento', 'Asumir que ya se entendió todo'],
          correcta: 2, bien: 'Exacto: aclarar antes de responder es la marca de la escucha activa.', mal: 'Pista: interrumpir, ignorar y asumir son lo contrario.', objetivo: 'o4' },
        { pregunta: '¿Cuál es una barrera de la escucha activa?',
          opciones: ['Empatía', 'Atención', 'Distracción', 'Clarificación'],
          correcta: 2, bien: 'Correcto: la distracción sabotea el mensaje a mitad de camino.', mal: 'Pista: empatía, atención y aclaración facilitan; distracción bloquea.', objetivo: 'o2' },
        { pregunta: 'El parafraseo consiste en:',
          opciones: ['Repetir exactamente lo mismo', 'Cambiar de tema', 'Expresar con otras palabras lo que se entendió', 'Ignorar el mensaje'],
          correcta: 2, bien: 'Exacto: decirlo con tus propias palabras para verificar la comprensión.', mal: 'Pista: no es copiar literal, es verificar con tus palabras.', objetivo: 'o3' },
        { pregunta: 'En el desarrollo de software, una mala escucha puede generar:',
          opciones: ['Mejor rendimiento', 'Productos más rápidos', 'Errores en los requerimientos', 'Mayor claridad'],
          correcta: 2, bien: 'Correcto: errores de requerimientos, retrabajos y soluciones alejadas del problema real.', mal: 'Pista: la mala escucha cuesta retrabajo, no velocidad.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.fase !== undefined) return verFase(b);
        if (b.dataset.ej !== undefined) return verEj(b);
        if (b.dataset.elem !== undefined) return verElem(b);
        if (b.dataset.barr !== undefined) return verBarr(b);
        if (b.dataset.tec !== undefined) return verTec(b);
        if (b.dataset.ctx !== undefined) return verCtx(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'par-generar': generarParafrasis, 'par-limpiar': limpiarParafrasis },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya escuchas como quien levanta requerimientos sin retrabajo.' }
        }
    });
})();
