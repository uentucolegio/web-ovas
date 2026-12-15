/* =========================================================
   OVA Introducción a las Fuentes de Información · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t1-v1',
        xpMax: 80,
        descubrimientos: ['tipos', 'autoridad'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Bloques tocables (fichas): marcar todas las piezas del grupo es un descubrimiento */
    const vistos = { tipos: new Set(), autoridad: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* Botones que revelan una nota y cuentan como descubrimiento */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        descubrir(id, b);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "¿Cuál de las siguientes opciones corresponde a una fuente primaria en el contexto tecnológico?", opciones: ["Un blog que resume varias herramientas de programación.", "La documentación oficial de un framework o lenguaje.", "Un portal que agrupa cursos de diferentes plataformas.", "Una enciclopedia técnica."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuál criterio de evaluación responde a la pregunta: “¿Quién es el autor o la institución detrás de la fuente?” ?", opciones: ["Relevancia", "Objetividad", "Autoridad", "Actualidad"], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "La actualidad de una fuente es importante porque en tecnología los contenidos pueden quedar obsoletos rápidamente.", opciones: ["Verdadero", "Falso"], correcta: 0, bien: "Exacto: en tecnología la fecha de la fuente es un criterio crítico.", mal: "Piensa en la velocidad del cambio tecnológico.", objetivo: 'o1' },
        { pregunta: "Un estudiante clasifica los elementos de una bibliografía según su distancia del conocimiento original: documentación oficial de una API, un libro de texto que la explica y una enciclopedia que resume varios libros. ¿Cómo se clasifican respectivamente?", opciones: ["Primaria, secundaria y terciaria", "Secundaria, primaria y terciaria", "Terciaria, secundaria y primaria", "Emergente, primaria y secundaria"], correcta: 0, bien: "La documentación oficial es primera mano; el libro la interpreta; la enciclopedia compila.", mal: "Recuerda la cadena: primera mano → interpretación → compilación.", objetivo: 'o1' },
        { pregunta: "Un foro técnico con una respuesta muy votada, pero sin verificación formal, corresponde a una fuente:", opciones: ["Primaria", "Secundaria", "Emergente", "Terciaria"], correcta: 2, bien: "Las comunidades y foros son fuentes emergentes: útiles pero requieren verificación.", mal: "La fuente emergente es reciente y comunitaria, sin validación formal.", objetivo: 'o1' }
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
            'revelar-autoridad': b => revelarDesc('autoridad', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Evalúas fuentes como un investigador!" } }
    });
})();
