/* =========================================================
   OVA Persuasión ética y comunicación asertiva · Familia Taller
   de habilidades (Habilidades Comunicativas II, unidad 3).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-persuasion-asertiva-v1',
        xpMax: 120,
        descubrimientos: ['pilares', 'tecnicas', 'habilidades'],
        iconoDescubrimientos: 'search',
        colores: ['#ddd6fe', '#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { pilares: new Set(), tecnicas: new Set(), habilidades: new Set() };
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
        { pregunta: '¿Cuál es la principal característica de la persuasión ética?',
            opciones: ['Obligar a otros a aceptar una idea', 'Influir respetando la libertad y decisión de las personas', 'Utilizar emociones para manipular', 'Evitar dar información completa'], correcta: 1,
            bien: 'La persuasión ética influye respetando la libertad y la decisión de las personas.',
            mal: 'La persuasión ética influye respetando la libertad y la decisión de las personas.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes acciones corresponde a comunicación asertiva?',
            opciones: ['Evitar expresar opiniones para no generar conflicto', 'Imponer ideas sin escuchar a los demás', 'Expresar ideas con claridad y respeto', 'Ignorar los puntos de vista de otros'], correcta: 2,
            bien: 'La comunicación asertiva expresa ideas con claridad y respeto.',
            mal: 'La comunicación asertiva expresa ideas con claridad y respeto.', objetivo: 'o2' },
        { pregunta: '¿Qué diferencia a la persuasión ética de la manipulación?',
            opciones: ['La persuasión utiliza datos', 'La manipulación es más rápida', 'La persuasión es transparente y la manipulación engañosa', 'No existe diferencia'], correcta: 2,
            bien: 'La persuasión es transparente; la manipulación oculta, exagera o engaña.',
            mal: 'La persuasión es transparente; la manipulación oculta, exagera o engaña.', objetivo: 'o3' },
        { pregunta: '¿Cuál es un ejemplo de comunicación asertiva en un equipo de trabajo?',
            opciones: ['«Tu trabajo está mal hecho»', '«No diré nada para evitar problemas»', '«He notado algunos errores, ¿podemos revisarlos juntos?»', '«Siempre haces todo mal»'], correcta: 2,
            bien: 'Señala el hecho sin atacar y propone una acción compartida.',
            mal: 'La asertividad señala el hecho sin atacar y propone una acción compartida.', objetivo: 'o4' },
        { pregunta: '¿Cuál es el propósito de la persuasión ética en contextos profesionales?',
            opciones: ['Ganar discusiones a toda costa', 'Imponer decisiones', 'Construir acuerdos basados en respeto y argumentos', 'Evitar cualquier tipo de comunicación'], correcta: 2,
            bien: 'La persuasión ética construye acuerdos basados en respeto y argumentos.',
            mal: 'La persuasión ética construye acuerdos basados en respeto y argumentos.', objetivo: 'o5' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya persuades y te comunicas con ética y asertividad!' } }
    });
})();
