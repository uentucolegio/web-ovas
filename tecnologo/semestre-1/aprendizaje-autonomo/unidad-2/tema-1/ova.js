/* =========================================================
   OVA Introducción al Pensamiento Crítico · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t1-v1',
        xpMax: 80,
        descubrimientos: ['componentes', 'sesgos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        componentes: { pregunta: "Lees las pruebas de rendimiento de dos librerías y concluyes que la segunda soporta más usuarios. ¿Qué componente usaste?", opciones: [
            { t: "Síntesis", r: "La síntesis une conocimientos distintos en algo nuevo; aquí sacaste una conclusión de unos datos." },
            { t: "Inferencia", ok: true, r: "Sacaste una conclusión lógica a partir de la evidencia disponible." },
            { t: "Humildad epistémica", r: "Esa actitud reconoce lo que no sabes; aquí concluiste algo con datos." }
        ] },
        sesgos: { pregunta: "¿Qué pregunta te ayuda más a detectar un sesgo implícito?", opciones: [
            { t: "¿Cuántas visitas tiene este tutorial?", r: "La popularidad no muestra qué interés tiene el autor." },
            { t: "¿Está bien redactado?", r: "Un texto puede estar bien escrito y aun así favorecer a alguien." },
            { t: "¿A quién le conviene que yo crea esto?", ok: true, r: "Preguntar quién se beneficia saca a la luz intereses que el texto no declara." }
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
    const vistos = { componentes: new Set(), sesgos: new Set() };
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
        { pregunta: "Un estudiante de programación encuentra tres tutoriales diferentes para implementar una base de datos. En lugar de seguir el primero, decide comparar la eficiencia y seguridad de cada método. ¿Qué componente cognitivo está aplicando principalmente?", opciones: ["Evaluación de argumentos", "Inferencia", "Humildad epistémica", "Síntesis"], correcta: 0, bien: "Analizar la solidez y eficiencia de diferentes propuestas es parte de la evaluación de argumentos.", mal: "Inferir es sacar una conclusión de la evidencia y sintetizar es crear algo nuevo; aquí se compara la solidez de varias propuestas.", objetivo: 'o1' },
        { pregunta: "Al leer un artículo técnico, un desarrollador nota que el autor trabaja para la empresa que vende la herramienta recomendada. ¿Qué habilidad de pensamiento crítico está aplicando al notar esto?", opciones: ["Identificar sesgos implícitos", "Formular preguntas generativas", "Escritura reflexiva", "Análisis comparativo"], correcta: 0, bien: "Reconocer intereses ocultos permite leer una recomendación con criterio.", mal: "Fíjate en quién escribe: el autor gana si tú eliges esa herramienta. Notar ese interés no es preguntar ni comparar, es detectar un sesgo.", objetivo: 'o1' },
        { pregunta: "Un estudiante reconoce que no entiende cómo funciona un algoritmo de cifrado y decide buscar documentación base antes de intentar implementarlo. ¿Qué componente actitudinal demuestra?", opciones: ["Humildad epistémica", "Escepticismo constructivo", "Responsabilidad intelectual", "Autoconciencia"], correcta: 0, bien: "Reconocer lo que todavía no sabes es el primer paso para aprenderlo bien.", mal: "El escepticismo examina ideas ajenas y la autoconciencia nota supuestos y emociones; aquí se reconoce un límite del propio saber.", objetivo: 'o1' },
        { pregunta: "Tras fallar en una entrega, un alumno analiza sus hábitos de estudio y decide cambiar su técnica de toma de notas. ¿Qué proceso metacognitivo está realizando?", opciones: ["Autorregulación", "Monitoreo", "Síntesis", "Curiosidad intelectual"], correcta: 0, bien: "Ajustar las estrategias en función de los resultados es la esencia de la autorregulación.", mal: "Monitorear es observar cómo va el proceso; este estudiante ya dio el paso siguiente: cambiar de técnica.", objetivo: 'o1' },
        { pregunta: "Un programador revisa su propio código de hace seis meses y detecta errores de lógica que antes no veía. Según Paul y Elder, esto es el arte de:", opciones: ["Pensar sobre el propio pensamiento", "Acumular datos", "Escepticismo irracional", "Aprendizaje pasivo"], correcta: 0, bien: "La metacognición mejora el pensamiento al revisar cómo se razonó antes.", mal: "No está juntando datos ni recibiendo información de forma pasiva: vuelve sobre su propio razonamiento para mejorarlo.", objetivo: 'o1' },
        { pregunta: "Antes de usar una librería de código abierto, un estudiante investiga quién la mantiene y cuándo fue su última actualización. Esta acción es un ejemplo de:", opciones: ["Evaluar recursos de aprendizaje", "Identificar tesis", "Pensamiento superficial", "Inferencia"], correcta: 0, bien: "Revisar quién mantiene un recurso y qué tan actual es permite juzgar su calidad.", mal: "Todavía no saca una conclusión ni busca la idea central de un texto: revisa la calidad de un recurso antes de usarlo.", objetivo: 'o1' },
        { pregunta: "Al enfrentar un error de sistema, el estudiante se pregunta: '¿Qué supuestos estoy dando por sentados en mi configuración?' ¿Qué estrategia está utilizando?", opciones: ["Preguntas generativas", "Análisis de casos", "Lectura crítica", "Debate estructurado"], correcta: 0, bien: "Preguntar por los supuestos abre causas del error que no habías considerado.", mal: "No analiza un caso ajeno ni debate con otros: se hace una pregunta que cuestiona lo que da por sentado.", objetivo: 'o1' },
        { pregunta: "Un estudiante integra conceptos de lógica matemática con estructuras de control en Python para crear un script original. ¿Qué componente cognitivo destaca aquí?", opciones: ["Síntesis", "Comprensión", "Escepticismo", "Monitoreo"], correcta: 0, bien: "La síntesis permite unir diversas fuentes o saberes para generar algo nuevo.", mal: "Comprender es entender cada tema por separado; aquí se unen dos saberes para crear un script original.", objetivo: 'o1' },
        { pregunta: "Un alumno mantiene su postura crítica ante una nueva tecnología de moda, evaluándola con rigor pero sin rechazarla de entrada. ¿Cómo se define esta actitud?", opciones: ["Escepticismo constructivo", "Humildad epistémica", "Responsabilidad intelectual", "Autoconciencia"], correcta: 0, bien: "Evaluar con rigor, sin rechazar de entrada, es ser escéptico de forma constructiva.", mal: "La humildad reconoce lo que no sabes y la responsabilidad responde por lo que afirmas; aquí se examina algo nuevo sin rechazarlo.", objetivo: 'o1' },
        { pregunta: "Un estudiante decide aprender un nuevo lenguaje de programación por su cuenta, definiendo sus propios tiempos y metas. El pensamiento crítico actúa aquí como:", opciones: ["Pilar del aprendizaje autónomo", "Simple acumulación de datos", "Proceso no intencional", "Habilidad aislada"], correcta: 0, bien: "Sin pensamiento crítico no podrías evaluar tus metas ni corregir el rumbo.", mal: "Quien fija sus metas y tiempos necesita juzgar si avanza: por eso el pensamiento crítico sostiene la autonomía y no va aparte.", objetivo: 'o1' }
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
            'revelar-sesgos': b => revelarDesc('sesgos', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Piensas críticamente sobre tu aprendizaje!" } }
    });
})();
