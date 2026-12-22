/* =========================================================
   OVA Reflexión continua sobre el aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t2-v1',
        xpMax: 80,
        descubrimientos: ['herramientas', 'vida'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        herramientas: { pregunta: "Quieres saber si tu informe cumple cada criterio de la tarea antes de entregarlo. ¿Qué herramienta usas?", opciones: [
            { t: "Rúbrica de autoevaluación", ok: true, r: "Compara tu trabajo con criterios claros, uno por uno." },
            { t: "Diario reflexivo", r: "El diario recoge lo que pensaste y sentiste, pero no mide criterio por criterio." },
            { t: "Mapa mental reflexivo", r: "El mapa muestra relaciones entre conceptos, no si cumples los criterios." }
        ] },
        vida: { pregunta: "¿Cuál situación muestra reflexión continua fuera del estudio?", opciones: [
            { t: "Atender en el negocio familiar siempre de la misma forma", r: "Repetir sin revisar no es reflexionar." },
            { t: "Anotar qué salió mal en una venta y probar otra forma la próxima vez", ok: true, r: "Analizas la experiencia y cambias algo en la siguiente." },
            { t: "Contar las horas que trabajaste en la semana", r: "Contar horas no dice qué aprendiste ni qué cambiar." }
        ] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (!caja || caja.firstElementChild) return;
        caja.innerHTML = `<div class="m3-caso"><p><b>Responde para ganar el descubrimiento:</b> ${c.pregunta}</p><div>${c.opciones.map((o, n) => `<button type="button" data-resp="${n}">${o.t}</button>`).join('')}</div><p class="retro"></p></div>`;
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]'), id = caja.dataset.comprueba, caso = $('.m3-caso', caja), r = $('.retro', caja);
        if (caso.classList.contains('resuelto')) return;
        const o = COMPRUEBA[id].opciones[+b.dataset.resp];
        $$('[data-resp]', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.textContent = (o.ok ? '¡Correcto! ' : 'Inténtalo otra vez. ') + o.r;
        if (o.ok) { caso.classList.add('resuelto'); descubrir(id, b); }
    }

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece su pregunta */
    const vistos = { herramientas: new Set(), vida: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* Botones que revelan una nota y su pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        preguntar(id);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "¿Qué es la reflexión continua?", opciones: ["Un repaso general que se hace al final del curso.", "Un hábito de analizar constantemente pensamientos, emociones y aprendizajes.", "Una revisión que el docente hace del trabajo de cada estudiante.", "Una técnica para recordar mejor la información antes de un examen."], correcta: 1, bien: "Es un hábito permanente: analizas lo que piensas, sientes y aprendes para mejorar.", mal: "No se hace una sola vez ni la hace otra persona por ti: es un hábito tuyo que acompaña cada experiencia.", objetivo: 'o1' },
        { pregunta: "¿Cuál estrategia ayuda a reflexionar sobre experiencias escolares?", opciones: ["Hacer un resumen del tema al terminar.", "Resolver más ejercicios del mismo tipo.", "Releer los apuntes al día siguiente.", "Escribir en un diario reflexivo."], correcta: 3, bien: "El diario registra qué pensaste, sentiste y aprendiste en cada sesión.", mal: "Resumir, practicar y releer trabajan el tema; reflexionar es mirar cómo viviste la experiencia y qué aprendiste de ella.", objetivo: 'o1' },
        { pregunta: "¿Qué representa el color amarillo en la técnica del semáforo?", opciones: ["Lo comprendido completamente.", "Lo que no entendí en absoluto.", "Lo que necesito reforzar.", "Lo que todavía no he estudiado."], correcta: 2, bien: "Amarillo es lo entendido a medias: necesita repaso.", mal: "Verde es lo que dominas y rojo lo que no entiendes; lo que está a medias va en amarillo.", objetivo: 'o1' },
        { pregunta: "¿Qué herramienta permite evaluar el propio desempeño con criterios específicos?", opciones: ["Rúbricas de autoevaluación.", "Diario reflexivo.", "Mapas mentales reflexivos.", "Técnica del semáforo."], correcta: 0, bien: "La rúbrica trae criterios claros para medir fortalezas y debilidades.", mal: "El diario registra, el mapa conecta y el semáforo clasifica lo comprendido; los criterios específicos están en la rúbrica.", objetivo: 'o1' },
        { pregunta: "¿Qué estrategia organiza visualmente aprendizajes y sus conexiones?", opciones: ["Rúbricas de autoevaluación.", "Mapas mentales reflexivos.", "Diario reflexivo.", "Técnica del semáforo."], correcta: 1, bien: "El mapa mental muestra de un vistazo cómo se relacionan los conceptos.", mal: "Busca la que dibuja relaciones: el semáforo usa colores, pero solo clasifica cuánto comprendiste.", objetivo: 'o1' },
        { pregunta: "¿Qué fomenta la retroalimentación de compañeros o docentes?", opciones: ["Confirmar que el trabajo ya está terminado.", "Dejar de autoevaluarse, porque otra persona ya revisó.", "Descubrir errores y nuevas perspectivas.", "Comparar la nota propia con la de los demás."], correcta: 2, bien: "Otra persona ve puntos ciegos que tú no detectas.", mal: "La mirada externa completa tu reflexión, no la reemplaza ni la cierra: te muestra lo que no habías visto.", objetivo: 'o1' },
        { pregunta: "¿Qué significa metacognición en la reflexión continua?", opciones: ["Pensar sobre cómo pensamos y aprendemos.", "Aprender un tema con mayor profundidad.", "Recordar los datos más importantes de una clase.", "Aumentar las horas de estudio de la semana."], correcta: 0, bien: "La metacognición observa tu propia forma de aprender: qué funcionó, qué no y por qué.", mal: "Las otras opciones hablan del tema, la memoria o el tiempo; la metacognición mira tu propia manera de pensar y aprender.", objetivo: 'o1' },
        { pregunta: "¿Cómo influye la reflexión continua en la motivación?", opciones: ["La reduce, porque deja ver demasiados errores.", "No la cambia, porque solo sirve para mejorar notas.", "La aumenta solo si otra persona da un premio.", "La refuerza al mostrar avances."], correcta: 3, bien: "Ver avances reales alimenta las ganas de seguir.", mal: "Reflexionar también muestra lo que ya lograste, y ese avance motiva sin necesidad de premios.", objetivo: 'o1' },
        { pregunta: "¿Qué permite al estudiante desarrollar la reflexión continua?", opciones: ["Evitar los temas que le parecen difíciles.", "Identificar fortalezas y debilidades.", "Prescindir de la retroalimentación del docente.", "Avanzar más rápido por el contenido."], correcta: 1, bien: "Al analizar tu experiencia reconoces qué haces bien y qué debes mejorar.", mal: "No sirve para esquivar temas ni para ir más rápido: sirve para reconocer aciertos y dificultades.", objetivo: 'o1' },
        { pregunta: "¿Cuál es una ventaja clave de la reflexión continua en la vida cotidiana?", opciones: ["Recordar fechas y datos con más facilidad.", "Terminar las tareas en menos tiempo.", "Conectar aprendizajes con la vida diaria.", "Tomar decisiones sin consultar a nadie."], correcta: 2, bien: "Lo aprendido te sirve para decidir en el trabajo, los proyectos y la vida personal.", mal: "No se trata de memoria ni de velocidad: piensa en usar lo que aprendes de tus experiencias fuera del estudio.", objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.dataset.resp !== undefined) responder(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-vida': b => revelarDesc('vida', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Reflexionas como quien aprende de verdad!" } }
    });
})();
