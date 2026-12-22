/* =========================================================
   OVA Evaluación del progreso en el aprendizaje · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u2-t3-v1',
        xpMax: 80,
        descubrimientos: ['herramientas', 'retro'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        herramientas: { pregunta: "Has cometido el mismo error en varios talleres y quieres ver cada cuánto se repite. ¿Qué herramienta te sirve más?", opciones: [
            { t: "Lista de verificación", r: "La lista marca lo que ya dominas, pero no muestra con qué frecuencia vuelve un error." },
            { t: "Rúbrica", r: "La rúbrica mide niveles de logro en un trabajo, no la repetición de un error entre varios." },
            { t: "Registro de errores", ok: true, r: "Al anotar cada error ves el patrón y puedes medir si disminuye." }
        ] },
        retro: { pregunta: "Tu docente comenta que tus consultas funcionan, pero no usas alias. ¿Qué haces con esa retroalimentación?", opciones: [
            { t: "Identificas el avance y la dificultad, y practicas alias en la próxima entrega", ok: true, r: "La retroalimentación sirve cuando cambia lo que haces después." },
            { t: "La guardas, porque el código ya funciona", r: "Funciona, pero dejarías intacta la dificultad que te señalaron." },
            { t: "Empiezas otra vez toda la actividad desde cero", r: "No hace falta: también te mostró un avance que puedes conservar." }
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
    const vistos = { herramientas: new Set(), retro: new Set() };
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
        { pregunta: "Un estudiante recibe retroalimentación sobre errores en su actividad, pero decide no revisarla antes de la siguiente entrega. ¿Cuál sería la acción más adecuada?", opciones: ["Continuar con la siguiente actividad para no retrasar el proceso.", "Revisar la retroalimentación y ajustar su desempeño antes de avanzar.", "Comparar su trabajo con el de otros compañeros para identificar diferencias."], correcta: 1, bien: "Revisar los comentarios antes de avanzar evita repetir los mismos errores.", mal: "Avanzar o compararse con otros deja sin usar la información que ya tiene sobre sus propios errores.", objetivo: 'o1' },
        { pregunta: "Al autoevaluar su trabajo con una rúbrica, un estudiante identifica que no cumple completamente con algunos criterios. ¿Qué debería hacer?", opciones: ["Entregar el trabajo tal como está, ya que cumple parcialmente.", "Ajustar su trabajo considerando los criterios antes de entregarlo.", "Esperar la retroalimentación del docente para realizar cambios."], correcta: 1, bien: "La rúbrica ya le mostró qué falta: puede corregirlo antes de entregar.", mal: "La rúbrica sirve antes de entregar: si ya sabes qué criterio falta, ajústalo sin esperar la nota.", objetivo: 'o1' },
        { pregunta: "Un estudiante identifica que mantiene la misma dificultad en varias actividades del curso. ¿Qué acción refleja mejor la evaluación del progreso?", opciones: ["Continuar con la misma estrategia hasta mejorar con la práctica.", "Reconocer la dificultad y modificar su estrategia de aprendizaje.", "Enfocarse en las actividades donde obtiene mejores resultados."], correcta: 1, bien: "Evaluar el progreso es detectar el patrón y cambiar lo que no funciona.", mal: "Si el error se repite, la estrategia actual no basta; y dedicarse a lo que ya sale bien no resuelve la dificultad.", objetivo: 'o1' },
        { pregunta: "La evaluación del progreso en el aprendizaje se centra únicamente en los resultados finales obtenidos por el estudiante.", opciones: ["Verdadero", "Falso"], correcta: 1, bien: "La evaluación del progreso mira el proceso completo, no solo el resultado final.", mal: "Piensa en el proceso: avances, estrategias y dificultades, no solo la nota final.", objetivo: 'o1' },
        { pregunta: "La retroalimentación permite identificar avances y dificultades, favoreciendo la mejora continua del aprendizaje.", opciones: ["Verdadero", "Falso"], correcta: 0, bien: "Exacto: la retroalimentación es insumo de la mejora continua.", mal: "La retroalimentación te dice qué haces bien y qué te falta: con esa información puedes ajustar y mejorar.", objetivo: 'o1' },
        { pregunta: "Tu meta es «crear formularios web que validen los datos». ¿Cuál es un indicador útil para medir tu avance?", opciones: ["Dedicar 15 horas al tema durante el mes.", "Terminar de leer el capítulo sobre formularios.", "Crear 5 formularios que rechacen datos inválidos sin mirar apuntes.", "Sentir más seguridad al hablar del tema."], correcta: 2, bien: "Es observable, medible y está ligado a la meta: muestra lo que ya puedes hacer.", mal: "Las horas, las lecturas y las sensaciones no prueban que sepas hacerlo; busca algo que se pueda observar, contar y que responda a la meta.", objetivo: 'o1' }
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
            'revelar-retro': b => revelarDesc('retro', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Mides tu progreso con criterio!" } }
    });
})();
