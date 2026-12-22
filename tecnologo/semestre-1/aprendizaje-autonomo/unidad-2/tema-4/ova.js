/* =========================================================
   OVA Autoevaluación y mejora continua · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t4-v1',
        xpMax: 80,
        descubrimientos: ['ciclo', 'mito'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        ciclo: { pregunta: "Llevas dos semanas con una técnica nueva y comparas tus resultados con los de antes. ¿En qué paso del ciclo estás?", opciones: [
            { t: "Analizar causas", r: "Analizar busca por qué falló algo; aquí compruebas si el cambio sirvió." },
            { t: "Dar seguimiento", ok: true, r: "Verificas si el cambio realmente mejoró el aprendizaje." },
            { t: "Ajustar estrategias", r: "El ajuste ya lo hiciste al empezar la técnica nueva; ahora mides su efecto." }
        ] },
        mito: { pregunta: "Acertaste un ejercicio, pero no sabes explicar cómo. ¿Qué te aporta evaluar el proceso?", opciones: [
            { t: "Nada, porque el resultado ya es correcto", r: "Un acierto casual puede no repetirse si no sabes cómo llegaste a él." },
            { t: "Confirmar la nota que obtuviste", r: "La nota ya la conoces; el proceso te dice qué aprendiste." },
            { t: "Entender qué hiciste bien para poder repetirlo", ok: true, r: "Al evaluar el proceso también aprendes de los aciertos." }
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
    const vistos = { ciclo: new Set(), mito: new Set() };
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
        { pregunta: "Un estudiante identifica que tuvo dificultades en una actividad académica, pero decide continuar con el siguiente tema sin analizar las causas de su bajo desempeño. Desde la perspectiva de la autoevaluación, ¿qué debería hacer el estudiante?", opciones: ["Continuar con el siguiente contenido para no retrasar su proceso de aprendizaje.", "Revisar la actividad realizada, identificar las causas de la dificultad y reflexionar sobre las estrategias utilizadas.", "Repetir la actividad varias veces hasta obtener un mejor resultado sin analizar el proceso."], correcta: 1, bien: "Saber qué falló y con qué estrategia permite corregir la causa, no solo el resultado.", mal: "Repetir o avanzar sin buscar la causa deja intacto el problema: primero identifica qué falló y con qué estrategia.", objetivo: 'o1' },
        { pregunta: "Un estudiante implementa una nueva estrategia de aprendizaje, pero no realiza seguimiento a su efectividad ni evalúa los resultados obtenidos. ¿Cuál sería la acción más adecuada en el marco del ciclo de mejora continua?", opciones: ["Continuar utilizando la estrategia hasta finalizar el curso para evaluar su impacto global.", "Evaluar periódicamente los resultados de la estrategia y realizar ajustes en función de su efectividad.", "Cambiar constantemente de estrategia sin evaluar los resultados obtenidos."], correcta: 1, bien: "El seguimiento periódico muestra a tiempo si la estrategia sirve o hay que ajustarla.", mal: "Esperar al final impide corregir a tiempo, y cambiar sin evaluar no dice qué funcionó: falta el seguimiento.", objetivo: 'o1' },
        { pregunta: "Un estudiante afirma que la autoevaluación consiste principalmente en verificar si obtuvo la respuesta correcta en una actividad, sin necesidad de analizar el proceso, las estrategias utilizadas ni las dificultades presentadas. Esta afirmación es:", opciones: ["Verdadera", "Falsa"], correcta: 1, bien: "La autoevaluación también analiza el proceso, las estrategias y las dificultades.", mal: "Ese es el mito más común: mirar solo la respuesta final no dice qué estrategia funcionó ni por qué.", objetivo: 'o1' },
        { pregunta: "Un estudiante que aplica la mejora continua en su aprendizaje analiza sus resultados, ajusta sus estrategias y realiza seguimiento a los cambios implementados para verificar su efectividad. Esta afirmación es:", opciones: ["Verdadera", "Falsa"], correcta: 0, bien: "Analizar, ajustar y dar seguimiento son pasos del ciclo de mejora continua.", mal: "Repasa el ciclo: revisar resultados, analizar causas, ajustar estrategias y dar seguimiento. La afirmación lo describe bien.", objetivo: 'o1' },
        { pregunta: "Obtuviste 4,5 en un ejercicio de programación, pero no sabes explicar cómo lo resolviste. ¿Qué haces desde la autoevaluación crítica?", opciones: ["Pasar al siguiente tema, porque la nota demuestra que lo dominas.", "Revisar el procedimiento, porque el acierto pudo ser casual.", "Repetir el mismo ejercicio para subir la nota a 5,0.", "Pedir a un compañero que te explique la respuesta y copiarla en tus apuntes."], correcta: 1, bien: "Si no puedes explicar el procedimiento, la nota sola no prueba que aprendiste.", mal: "Una buena nota no basta: la autoevaluación mira el proceso, y aquí no sabes qué hiciste para acertar.", objetivo: 'o1' },
        { pregunta: "Sacaste una nota baja en un taller de bases de datos. ¿Qué orden sigue el ciclo de mejora continua?", opciones: ["Ajustar la estrategia, revisar el resultado, dar seguimiento y analizar las causas.", "Analizar las causas, dar seguimiento, revisar el resultado y ajustar la estrategia.", "Revisar el resultado, ajustar la estrategia, analizar las causas y dar seguimiento.", "Revisar el resultado, analizar las causas, ajustar la estrategia y dar seguimiento."], correcta: 3, bien: "Primero miras qué pasó, luego por qué, después cambias algo y al final verificas si funcionó.", mal: "No puedes ajustar bien sin conocer antes la causa, ni dar seguimiento a un cambio que aún no has hecho.", objetivo: 'o1' }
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
            'revelar-mito': b => revelarDesc('mito', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Mejoras continuamente!" } }
    });
})();
