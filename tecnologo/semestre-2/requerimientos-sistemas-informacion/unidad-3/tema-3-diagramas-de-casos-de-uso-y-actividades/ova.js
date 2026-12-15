/* =========================================================
   OVA Diagramas de casos de uso y actividades · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diagramas-uml-v1',
        xpMax: 90,
        descubrimientos: ['notacion', 'simbolos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { notacion: new Set(), simbolos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [
        { pregunta: '¿Cuál es la pregunta central que responde un Diagrama de Casos de Uso?', opciones: ['¿Quién interactúa con el sistema y qué objetivos funcionales busca alcanzar?', '¿En qué servidor se almacenan los registros?', '¿Cuál es el diseño visual de los botones?'], correcta: 0, bien: 'Casos de uso = quién + qué meta funcional.', mal: 'Responde quién interactúa y qué objetivo busca, no infraestructura ni diseño.', objetivo: 'o1' },
        { pregunta: 'Según las reglas de nomenclatura UML, ¿cuál es un nombre correcto para un caso de uso?', opciones: ['Registrar solicitud de préstamo', 'Módulo de Usuarios', 'Botón Guardar'], correcta: 0, bien: 'Verbo + objeto en el lenguaje del actor.', mal: 'Solo "Registrar solicitud de préstamo" es verbo + objeto con meta del actor.', objetivo: 'o2' },
        { pregunta: '"Validar contraseña" debe ejecutarse OBLIGATORIAMENTE cada vez que el estudiante hace "Iniciar sesión". ¿Qué relación se dibuja?', opciones: ['Relación «include»', 'Relación «extend»', 'Relación de herencia'], correcta: 0, bien: 'Obligatorio siempre = «include».', mal: 'Lo obligatorio es «include»; lo opcional sería «extend».', objetivo: 'o2' },
        { pregunta: 'En un diagrama de actividades, ¿cuál es el propósito de los carriles de responsabilidad (swimlanes)?', opciones: ['Separar y agrupar las acciones según el rol, persona o sistema que las ejecuta', 'Dividir las pantallas del prototipo en papel', 'Mostrar el costo de cada función'], correcta: 0, bien: 'Cada carril agrupa las acciones de un responsable.', mal: 'Los carriles agrupan acciones por responsable (rol, persona, sistema).', objetivo: 'o3' },
        { pregunta: 'Un estudiante dibuja la tabla "Usuarios_DB" como un monigote actor fuera del sistema. ¿Por qué es error?', opciones: ['Las bases de datos internas son parte de la estructura del sistema, no actores externos', 'Los actores solo pueden dibujarse como círculos', 'Los diagramas UML no permiten bases de datos'], correcta: 0, bien: 'Un actor es externo al sistema; la BD interna no lo es.', mal: 'Lo interno del sistema nunca es actor: los actores están fuera.', objetivo: 'o1' },
        { pregunta: 'Al convertir un requerimiento con flujos alternos en un diagrama de actividades, esos flujos se representan como:', opciones: ['Nodos de decisión con ramas', 'Carriles adicionales', 'Actores secundarios'], correcta: 0, bien: 'Los flujos alternos son decisiones que bifurcan el flujo.', mal: 'Las alternativas de un flujo se modelan con nodos de decisión.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Lees y dibujas UML con criterio!' } }
    });
})();
