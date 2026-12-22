/* =========================================================
   OVA Comunicación visual y presentaciones efectivas · Familia
   Taller de habilidades (Habilidades Comunicativas II, unidad 2).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u2-comunicacion-visual-v1',
        xpMax: 120,
        descubrimientos: ['herramientas', 'infografia', 'datos'],
        iconoDescubrimientos: 'search',
        colores: ['#fbcfe8', '#ddd6fe', '#bae6fd', '#bbf7d0', '#fef08a', '#7c3aed']
    });
    const { $, $$, descubrir, retro, registrar, MOVIL } = ova;

    /* Pregunta de comprobación: aparece al terminar de explorar y el
       descubrimiento se gana al responderla bien */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        const pista = $('.pista', c.closest('section'));
        if (pista) pista.hidden = true;
        c.hidden = false;
        gsap.fromTo(c, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
        if (MOVIL) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba;
        if (c.classList.contains('resuelto')) return;
        const ok = b.dataset.resp === 'si';
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        c.classList.toggle('resuelto', ok);
        retro('p-' + id, ok, b.dataset.por);
        if (ok) descubrir(id, b);
    }

    /* Pista al fallar en las misiones por casos (el motor ya corrigió) */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] .m3-caso button.mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista;
        if (pista) retro(b.closest('[data-mision-casos]').dataset.misionCasos, false, pista);
    });

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece su pregunta */
    const vistos = { herramientas: new Set(), infografia: new Set(), datos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* EVALUACIÓN: las 5 preguntas del original y una más para el objetivo 1 */
    const QUIZ = [
        { pregunta: 'Las infografías se utilizan para:',
            opciones: ['Reemplazar todo el texto en un documento', 'Presentar datos y explicaciones de forma visual', 'Aumentar la complejidad de la información', 'Crear videos interactivos'], correcta: 1,
            bien: 'Su función principal es presentar información y explicaciones de forma visual y sintetizada.',
            mal: 'La infografía no reemplaza todo el texto ni complica la información: la resume de forma visual.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una herramienta común para crear infografías?',
            opciones: ['Microsoft Word', 'Google Slides', 'Canva', 'Notepad'], correcta: 2,
            bien: 'Canva es una de las herramientas más utilizadas para producir infografías y materiales visuales.',
            mal: 'Esa herramienta sirve para escribir o para hacer diapositivas. Busca la que trae plantillas de infografías.', objetivo: 'o5' },
        { pregunta: '¿Qué tipo de gráfico es útil para mostrar la proporción de usuarios que completaron un formulario?',
            opciones: ['Gráfico de barras', 'Diagrama de flujo', 'Gráfico circular (pie chart)', 'Mapa de calor'], correcta: 2,
            bien: 'El gráfico circular permite representar proporciones de un total.',
            mal: 'Barras compara cantidades, flujo muestra pasos y calor muestra zonas. Busca el que muestra partes de un total.', objetivo: 'o4' },
        { pregunta: '¿Qué principio de diseño se debe aplicar en presentaciones visuales?',
            opciones: ['Exceso de texto', 'Uso de colores contrastantes', 'Pocas imágenes siempre', 'No usar tipografía clara'], correcta: 1,
            bien: 'El contraste visual mejora la legibilidad y ayuda a resaltar información importante.',
            mal: 'Eso dificulta la lectura o es una regla que no siempre aplica. Piensa en qué separa el texto del fondo.', objetivo: 'o2' },
        { pregunta: 'La visualización de datos técnicos busca:',
            opciones: ['Aumentar la complejidad del análisis', 'Hacer los datos más difíciles de entender', 'Representar datos de manera clara y comprensible', 'Eliminar el uso de gráficos'], correcta: 2,
            bien: 'La visualización busca hacer más comprensibles los datos mediante representaciones gráficas.',
            mal: 'Visualizar no es complicar los datos ni quitar los gráficos. Piensa en qué gana quien los mira.', objetivo: 'o4' },
        { pregunta: '¿Por qué conviene apoyar con recursos visuales la explicación de un proyecto técnico?',
            opciones: ['Porque así no hace falta explicarlo', 'Porque ayudan a entender más rápido procesos e ideas complejas', 'Porque un proyecto con imágenes no necesita pruebas', 'Porque el público prefiere no escuchar'], correcta: 1,
            bien: 'Los recursos visuales reducen la carga de lectura y muestran con claridad datos, pasos y relaciones.',
            mal: 'Lo visual apoya tu explicación, pero no la reemplaza ni demuestra que el proyecto funciona.', objetivo: 'o1' }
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
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya comunicas visualmente como un diseñador de información!' } }
    });
})();
