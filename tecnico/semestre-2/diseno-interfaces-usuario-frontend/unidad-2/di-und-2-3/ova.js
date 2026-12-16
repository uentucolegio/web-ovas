/* =========================================================
   OVA Wireframes y prototipos
   Familia Laboratorio de código (Diseño de Interfaces, unidad 2).
   Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-di-und-2-3-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 140,                 // 3 misiones (30 + 40 + 30) + 4 descubrimientos × 10
        descubrimientos: ['funciones', 'niveles', 'comparacion', 'herramientas'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       Grupo tocable genérico: abre todas las fichas y descubre
       ===================================================== */
    function tocables(atributo, total, clave) {
        const abiertos = new Set();
        return boton => {
            boton.classList.add('abierto');
            abiertos.add(+boton.dataset[atributo]);
            if (MOVIMIENTO) {
                const p = $('p', boton);
                if (p) registrar(gsap.from(p, { opacity: 0, y: 8, duration: .35 }));
            }
            if (abiertos.size === total) descubrir(clave, boton);
        };
    }
    const tocarFuncion = tocables('f', 3, 'funciones');
    const tocarNivel = tocables('n', 3, 'niveles');
    const tocarHerr = tocables('h', 5, 'herramientas');

    /* =====================================================
       3.5 Wireframe vs Prototipo (panel comparativo)
       ===================================================== */
    const WP = [
        { txt: '<b>Wireframe</b> — imagen <b>estática, no interactiva</b>. Propósito: definir estructura y jerarquía. Nivel de detalle: bajo a medio. Se usa <b>al inicio</b> del proceso y se prueba con el equipo y el cliente.' },
        { txt: '<b>Prototipo</b> — <b>interactivo</b>: puedes hacer clic y navegar. Propósito: simular la experiencia del usuario. Nivel de detalle: bajo a muy alto. Se usa <b>después</b> de definir la estructura y se prueba con <b>usuarios reales</b>.' }
    ];
    const abiertosW = new Set();
    function verWP(boton) {
        $$('.mar-tags [data-wp]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-wp-panel]');
        panel.innerHTML = WP[+boton.dataset.wp].txt;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosW.add(+boton.dataset.wp);
        if (abiertosW.size === WP.length) descubrir('comparacion', boton);
    }

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: wireframe = plano estático; prototipo = simulación navegable.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la principal función de un wireframe?',
            opciones: ['Definir los colores y tipografías de una interfaz', 'Mostrar la estructura y organización de una interfaz', 'Programar la funcionalidad de una aplicación', 'Crear animaciones y transiciones'], correcta: 1,
            bien: '¡Muy bien! El wireframe se enfoca en la estructura, jerarquía y distribución de los elementos, no en el diseño visual final.',
            mal: 'El wireframe muestra estructura y organización; no colores, programación ni animaciones.', objetivo: 'o1' },
        { pregunta: '¿Por qué se dice que un wireframe es como el «esqueleto» de una interfaz?',
            opciones: ['Porque incluye todos los colores y estilos finales', 'Porque muestra cómo se verá el producto terminado', 'Porque representa la estructura básica sin detalles visuales', 'Porque permite interactuar con la interfaz'], correcta: 2,
            bien: '¡Exacto! Así como un esqueleto da forma al cuerpo, el wireframe muestra la base estructural sin incluir detalles visuales.',
            mal: 'Es «esqueleto» porque representa la estructura básica sin detalles visuales.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes NO es una función de los wireframes?',
            opciones: ['Pensar la estructura antes del diseño visual', 'Comunicar ideas entre el equipo', 'Probar y mejorar rápidamente', 'Programar la aplicación final'], correcta: 3,
            bien: '¡Correcto! Los wireframes no se utilizan para programar, sino para planificar, comunicar y validar ideas.',
            mal: 'Los wireframes sirven para planificar, comunicar y validar — no para programar la aplicación final.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la principal diferencia entre un wireframe y un prototipo?',
            opciones: ['El wireframe es interactivo y el prototipo no', 'El prototipo es estático y el wireframe interactivo', 'El wireframe muestra estructura y el prototipo permite interacción', 'No existe diferencia entre ellos'], correcta: 2,
            bien: '¡Muy bien! El wireframe define la estructura, mientras que el prototipo permite simular la experiencia del usuario mediante interacción.',
            mal: 'Es al contrario: el wireframe es estático y muestra estructura; el prototipo permite interacción.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una ventaja de los prototipos de baja fidelidad?',
            opciones: ['Son altamente realistas', 'Permiten impresionar a clientes fácilmente', 'Son rápidos de crear y fáciles de modificar', 'Incluyen animaciones avanzadas'], correcta: 2,
            bien: '¡Correcto! Los prototipos de baja fidelidad son ideales para explorar ideas rápidamente sin invertir mucho tiempo.',
            mal: 'La gran ventaja de la baja fidelidad es la rapidez: se crean y modifican en minutos.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.closest('[data-funciones]')) return tocarFuncion(b);
        if (b.closest('[data-niveles]')) return tocarNivel(b);
        if (b.dataset.wp !== undefined) return verWP(b);
        if (b.closest('[data-herramientas]')) return tocarHerr(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.wf-mini > *', slide), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .35, stagger: .12, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Piensas primero en la estructura y pruebas antes de programar: eso es diseñar.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
