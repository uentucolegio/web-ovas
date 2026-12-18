/* =========================================================
   OVA Comunicación técnica y documentos técnicos · Familia
   Taller de habilidades (Habilidades Comunicativas II, unidad 1).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u1-comunicacion-tecnica-v1',
        xpMax: 120,
        descubrimientos: ['estructura', 'tipos', 'doc'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { estructura: new Set(), tipos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* Botón que revela una nota y cuenta como descubrimiento */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        descubrir(id, b);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: 'Un estudiante redacta un documento técnico con el siguiente orden: 1. Desarrollo 2. Conclusión 3. Introducción 4. Portada. ¿Cuál es el principal problema del documento?',
            opciones: ['Falta lenguaje técnico.', 'El orden no sigue la estructura adecuada.', 'El contenido es muy corto.', 'No incluye imágenes.'], correcta: 1,
            bien: 'La estructura correcta es portada → introducción → desarrollo → conclusiones.',
            mal: 'El problema es el orden: la estructura es portada, introducción, desarrollo y conclusiones.', objetivo: 'o2' },
        { pregunta: 'Un estudiante escribe: «El botón guarda la información en internet.» ¿Cuál opción mejora la precisión técnica?',
            opciones: ['El botón hace que todo funcione bien.', 'El botón envía la información al servidor.', 'El botón es muy importante.', 'El botón conecta con la red.'], correcta: 1,
            bien: '«Envía la información al servidor» es preciso: dice exactamente lo que hace el botón.',
            mal: 'La precisión técnica usa el término exacto: el botón envía la información al servidor.', objetivo: 'o3' },
        { pregunta: 'Lee el siguiente fragmento: «El formulario tiene un botón. HTML es un lenguaje. Los datos se guardan.» ¿Cuál es el principal problema del texto?',
            opciones: ['No tiene conclusión.', 'Las ideas no están conectadas de forma lógica.', 'Es demasiado largo.', 'Usa lenguaje técnico avanzado.'], correcta: 1,
            bien: 'Las tres frases sueltas no se conectan: falta coherencia textual.',
            mal: 'El problema es la coherencia: las ideas sueltas no forman un texto lógico.', objetivo: 'o2' },
        { pregunta: 'Un manual de usuario tiene como objetivo principal:',
            opciones: ['Mostrar el código completo del programa.', 'Enseñar paso a paso cómo usar una aplicación.', 'Evaluar el rendimiento del servidor.', 'Explicar errores de programación avanzada.'], correcta: 1,
            bien: 'El manual enseña a usar la aplicación paso a paso, para quien no sabe programar.',
            mal: 'El manual guía al usuario paso a paso; no muestra código ni evalúa servidores.', objetivo: 'o1' },
        { pregunta: 'Si un equipo de desarrollo no documenta correctamente su proyecto, es más probable que:',
            opciones: ['El código sea más rápido.', 'El proyecto sea más creativo.', 'Se generen confusiones en el equipo.', 'Se reduzca el trabajo técnico.'], correcta: 2,
            bien: 'Sin documentación, el equipo se confunde: nadie entiende el proyecto sin el autor presente.',
            mal: 'La falta de documentación genera confusiones y malos entendidos en el equipo.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-doc': b => revelarDesc('doc', b)
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya escribes y estructuras documentos técnicos como un profesional!' } }
    });
})();
