/* =========================================================
   OVA Técnicas de levantamiento de información · Familia Taller
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tecnicas-levantamiento-v1',
        xpMax: 90,
        descubrimientos: ['tecnicas', 'triangulo'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* El descubrimiento se gana al responder bien la pregunta de comprobación, no por
       tocar. La pregunta está en el HTML ([data-comprueba]): data-bien explica el acierto
       y data-pista ayuda a corregir cada opción errada. */
    function mostrarComprobacion(id) {
        const caja = $(`[data-comprueba="${id}"] > div`);
        if (!caja.hidden) return;
        caja.hidden = false;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
    }
    function responderComprobacion(b) {
        const zona = b.closest('[data-comprueba]'), caso = b.closest('.m3-caso'), r = $('.retro', zona);
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.opcion === caso.dataset.correcta;
        $$('button', caso).forEach(o => o.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = I(ok ? 'circle-check' : 'lightbulb') + ' ' + (ok ? '¡Correcto! ' + caso.dataset.bien : 'Todavía no. ' + b.dataset.pista);
        if (ok) { caso.classList.add('resuelto'); descubrir(zona.dataset.comprueba, b); }
    }

    /* Bloques tocables: las 4 técnicas */
    const vistos = { tecnicas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    /* Triangulación: revelar la regla (descubrimiento) */
    function verTriangulo(b) {
        const nota = $('[data-triangulo-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('triangulo');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [

        { pregunta: '¿Cuál es el propósito principal del levantamiento de información en el análisis de requerimientos?', opciones: ['Escribir directamente el código fuente del sistema en el servidor de producción', 'Configurar el diseño final de los colores e imágenes de la interfaz móvil', 'Comprender la situación actual, las necesidades de los usuarios y el contexto organizacional antes de proponer una solución tecnológica', 'Hacer contratos comerciales de compra de computadoras para la organización'], correcta: 2, bien: 'Antes de proponer, hay que comprender: situación, necesidades y contexto.', mal: 'El levantamiento viene antes de diseñar y de programar: es investigación.', objetivo: 'o1' },
        { pregunta: 'Si necesitas recolectar la opinión, frecuencia de uso y nivel de satisfacción de un grupo amplio de 350 estudiantes de forma rápida y cuantificable, la técnica recomendada es:', opciones: ['La encuesta', 'La entrevista abierta', 'La observación participante', 'La revisión documental'], correcta: 0, bien: 'Muchas personas + datos medibles + rapidez = encuesta.', mal: 'Piensa en escala: ¿350 entrevistas? Para grupos grandes y datos cuantificables hay otra técnica.', objetivo: 'o2' },
        { pregunta: 'El manual dice que el cajero digita facturas en el sistema, pero en la realidad anota códigos en un cuaderno porque la red falla. ¿Qué concepto se evidencia?', opciones: ['Que el cajero no sabe usar una computadora moderna', 'La discrepancia entre el proceso formal (documentos) y el proceso real (práctica observada)', 'Que los manuales son inútiles y deben borrarse', 'La necesidad de cambiar al cajero por una persona más calificada'], correcta: 1, bien: 'Lo escrito y lo que se hace no coinciden: ahí hay un problema real.', mal: 'No es culpa del cajero ni del manual: es la brecha entre lo formal y lo real.', objetivo: 'o1' },
        { pregunta: 'En una entrevista semiestructurada, el analista debe:', opciones: ['Seguir estrictamente una lista cerrada de preguntas sin modificar una sola palabra', 'Llevar preguntas base preparadas, pero con la flexibilidad de formular preguntas adicionales basadas en las respuestas', 'Dejar que el entrevistado hable libremente de cualquier tema personal sin guiar la conversación', 'Evitar tomar notas o registrar información para no molestar'], correcta: 1, bien: 'Guía preparada + flexibilidad para indagar = semiestructurada.', mal: '"Semi" = mitad estructura, mitad flexibilidad. Ni rígida ni libre del todo.', objetivo: 'o3' },
        { pregunta: '¿Por qué es valiosa la "triangulación de información" en el levantamiento?', opciones: ['Porque permite contrastar lo que dicen los usuarios con lo que realmente hacen y con las normas formales, mejorando la precisión', 'Porque obliga al analista a entrevistar exactamente a tres personas del mismo departamento', 'Porque ayuda a dividir el tiempo de desarrollo en tres fases idénticas', 'Porque descarta la ética del proceso al enfocarse en tres puntos fijos'], correcta: 0, bien: 'Tres miradas de la misma verdad: decir, hacer y norma.', mal: 'No es sobre el número 3: es contrastar fuentes distintas para verificar.', objetivo: 'o2' }
    ];

    function alClic(b) {
        if (b.closest('[data-comprueba]')) return responderComprobacion(b);
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'ver-triangulo': verTriangulo
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Tus fuentes ya triangulan solas! Trabajo de campo impecable.' }
        }
    });
})();
