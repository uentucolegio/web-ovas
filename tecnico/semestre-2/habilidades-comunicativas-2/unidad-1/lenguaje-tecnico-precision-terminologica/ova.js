/* =========================================================
   OVA Lenguaje técnico, precisión y coherencia · Familia
   Taller de habilidades (Habilidades Comunicativas II, unidad 1).
   Migrado del formato anterior.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u1-lenguaje-tecnico-v1',
        xpMax: 90,
        descubrimientos: ['lenguaje', 'precision', 'coherencia'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { lenguaje: new Set(), precision: new Set() };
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
        { pregunta: 'El lenguaje técnico en programación web se caracteriza por:',
            opciones: ['Utilizar palabras difíciles para demostrar conocimiento.', 'Emplear expresiones generales que todos puedan interpretar libremente.', 'Usar palabras y expresiones propias del área para que los desarrolladores se entiendan.', 'Evitar términos especializados para facilitar la lectura.'], correcta: 2,
            bien: 'El lenguaje técnico usa los términos propios del área para que todos se entiendan.',
            mal: 'No es escribir difícil: es usar las palabras propias del área para entenderse.', objetivo: 'o1' },
        { pregunta: 'La precisión terminológica implica:',
            opciones: ['Explicar con muchos ejemplos cada concepto técnico.', 'Usar el término correcto para cada elemento tecnológico.', 'Escribir textos largos y detallados.', 'Utilizar sinónimos para variar el vocabulario.'], correcta: 1,
            bien: 'Precisión es elegir el término exacto para cada elemento tecnológico.',
            mal: 'La precisión es usar el término correcto, no acumular ejemplos ni sinónimos.', objetivo: 'o2' },
        { pregunta: 'Según la tabla de uso correcto de términos, la expresión más adecuada es:',
            opciones: ['El programa guarda datos en internet.', 'La página envía información a internet.', 'La aplicación web envía datos al servidor.', 'El internet procesa la información.'], correcta: 2,
            bien: '«La aplicación web envía datos al servidor» usa los tres términos correctos.',
            mal: 'Recuerda: aplicación web (no programa), servidor (no internet).', objetivo: 'o2' },
        { pregunta: 'Un texto técnico coherente se caracteriza por:',
            opciones: ['Mezclar varios temas para ampliar la información.', 'Presentar ideas sin un orden específico.', 'Tener una idea principal clara y explicar los pasos en orden lógico.', 'Incluir muchos términos técnicos sin conexión entre ellos.'], correcta: 2,
            bien: 'Un texto coherente tiene una idea principal clara y pasos en orden lógico.',
            mal: 'La coherencia pide una idea principal clara y un orden lógico de pasos.', objetivo: 'o3' },
        { pregunta: 'Para lograr una comunicación técnica profesional es necesario combinar:',
            opciones: ['Lenguaje formal y textos extensos.', 'Lenguaje técnico, precisión terminológica y coherencia textual.', 'Creatividad literaria y opinión personal.', 'Explicaciones generales y ejemplos informales.'], correcta: 1,
            bien: 'La comunicación técnica profesional combina lenguaje, precisión y coherencia.',
            mal: 'Las tres piezas son: lenguaje técnico, precisión terminológica y coherencia.', objetivo: 'o4' }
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
            'revelar-coherencia': b => revelarDesc('coherencia', b)
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Escribes con precisión y coherencia técnica!' } }
    });
})();
