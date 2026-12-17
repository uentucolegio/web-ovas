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
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { herramientas: new Set(), infografia: new Set(), datos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: 'Las infografías se utilizan para:',
            opciones: ['Reemplazar todo el texto en un documento', 'Presentar datos y explicaciones de forma visual', 'Aumentar la complejidad de la información', 'Crear videos interactivos'], correcta: 1,
            bien: 'Su función principal es presentar información y explicaciones de forma visual y sintetizada.',
            mal: 'Su función principal es presentar información y explicaciones de forma visual y sintetizada.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una herramienta común para crear infografías?',
            opciones: ['Microsoft Word', 'Google Slides', 'Canva', 'Notepad'], correcta: 2,
            bien: 'Canva es una de las herramientas más utilizadas para producir infografías y materiales visuales.',
            mal: 'Canva es una de las herramientas más utilizadas para producir infografías y materiales visuales.', objetivo: 'o5' },
        { pregunta: '¿Qué tipo de gráfico es útil para mostrar la proporción de usuarios que completaron un formulario?',
            opciones: ['Gráfico de barras', 'Diagrama de flujo', 'Gráfico circular (pie chart)', 'Mapa de calor'], correcta: 2,
            bien: 'El gráfico circular permite representar proporciones de un total.',
            mal: 'El gráfico circular permite representar proporciones de un total.', objetivo: 'o4' },
        { pregunta: '¿Qué principio de diseño se debe aplicar en presentaciones visuales?',
            opciones: ['Exceso de texto', 'Uso de colores contrastantes', 'Pocas imágenes siempre', 'No usar tipografía clara'], correcta: 1,
            bien: 'El contraste visual mejora la legibilidad y ayuda a resaltar información importante.',
            mal: 'El contraste visual mejora la legibilidad y ayuda a resaltar información importante.', objetivo: 'o2' },
        { pregunta: 'La visualización de datos técnicos busca:',
            opciones: ['Aumentar la complejidad del análisis', 'Hacer los datos más difíciles de entender', 'Representar datos de manera clara y comprensible', 'Eliminar el uso de gráficos'], correcta: 2,
            bien: 'La visualización busca hacer más comprensibles los datos mediante representaciones gráficas.',
            mal: 'La visualización busca hacer más comprensibles los datos mediante representaciones gráficas.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya comunicas visualmente como un diseñador de información!' } }
    });
})();
