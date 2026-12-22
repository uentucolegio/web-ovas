/* =========================================================
   OVA Requerimientos de software · Familia Taller
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-requerimientos-software-v1',
        xpMax: 120,
        descubrimientos: ['calidad', 'ambiguo'],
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

    /* Bloques tocables: las 6 características de calidad */
    const vistos = { calidad: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    /* Ambiguo→verificable: revelar la regla de la prueba (descubrimiento) */
    function verAmbiguo(b) {
        const nota = $('[data-ambiguo-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('ambiguo');
    }

    /* EVALUACIÓN: preguntas del OVA original, con la 2 cambiada y una más sobre la matriz */
    const QUIZ = [

        { pregunta: '¿Cuál es la característica principal de un requerimiento CLARO?', opciones: ['Es corto y conciso', 'No deja espacio a interpretaciones', 'Usa palabras técnicas', 'Fue escrito por el cliente'], correcta: 1, bien: 'Claro = una sola lectura posible para todos.', mal: 'No es cuestión de longitud ni de quién lo escribe: es de interpretación única.', objetivo: 'o2' },
        { pregunta: '¿Por qué los requerimientos son la base del desarrollo de un sistema?', opciones: ['Porque reemplazan las reuniones con los usuarios', 'Porque definen el lenguaje de programación que se usará', 'Porque el diseño, el código y las pruebas se derivan de ellos', 'Porque se escriben al final, cuando el sistema ya funciona'], correcta: 2, bien: 'Si el requerimiento está mal, el error pasa al diseño, al código y a las pruebas.', mal: 'Piensa en qué consulta el equipo antes de diseñar, programar y probar.', objetivo: 'o1' },
        { pregunta: '¿Qué tipo de requerimiento define QUÉ debe hacer el sistema?', opciones: ['Requerimiento funcional', 'Requerimiento no funcional', 'Requerimiento de rendimiento', 'Requerimiento de seguridad'], correcta: 0, bien: 'Funcional = qué hace. No funcional = qué tan bien lo hace.', mal: 'QUÉ hacer = funcional. Las cualidades (rapidez, seguridad) son no funcionales.', objetivo: 'o4' },
        { pregunta: '¿Cuál de estos es un ejemplo de requerimiento no funcional?', opciones: ['El sistema debe permitir registrar usuarios', 'El sistema debe generar reportes PDF', 'El sistema debe responder en menos de 2 segundos', 'El sistema debe permitir eliminar productos'], correcta: 2, bien: 'Un tiempo de respuesta es una cualidad: no funcional.', mal: 'Las acciones (registrar, generar, eliminar) son funcionales. Busca la cualidad medible.', objetivo: 'o4' },
        { pregunta: '¿Qué significa que un requerimiento sea VERIFICABLE?', opciones: ['Que fue escrito por un experto', 'Que puede probarse y confirmarse que funciona', 'Que es muy largo y detallado', 'Que fue aprobado por el cliente'], correcta: 1, bien: 'Verificable = existe una prueba que dice cumple / no cumple.', mal: 'Piensa en la prueba: si no se puede medir, no es verificable.', objetivo: 'o5' },
        { pregunta: '¿Cuál es el objetivo de la priorización de requerimientos?', opciones: ['Eliminar los requerimientos difíciles', 'Enfocar esfuerzos en lo más crítico y valioso', 'Hacer que todos los requerimientos sean iguales', 'Aumentar el tiempo del proyecto'], correcta: 1, bien: 'Priorizar = invertir primero donde más valor hay.', mal: 'No se trata de eliminar ni igualar: es ordenar por criticidad y valor.', objetivo: 'o3' },
        { pregunta: 'La gerencia necesita un reporte clave para el negocio, pero solo lo usará dentro de diez meses. Según la matriz de impacto y urgencia, ¿qué prioridad tiene hoy?', opciones: ['Alta', 'Media', 'Baja', 'Ninguna: se elimina de la lista'], correcta: 1, bien: 'Alto impacto y baja urgencia dan prioridad media: se planea sin frenar lo crítico.', mal: 'Ubica las dos variables: el impacto es alto, pero ¿qué tan pronto se necesita?', objetivo: 'o3' },
        { pregunta: '¿Qué tipo de requerimiento no funcional se relaciona con la protección de información?', opciones: ['Rendimiento', 'Usabilidad', 'Seguridad', 'Escalabilidad'], correcta: 2, bien: 'Protección de información = seguridad.', mal: 'Proteger datos contra accesos indebidos es el dominio de… ¿cuál cualidad?', objetivo: 'o4' },
        { pregunta: '¿Qué sucede cuando dos requerimientos son INCONSISTENTES?', opciones: ['Se complementan perfectamente', 'Se contradicen entre sí', 'No tienen relación'], correcta: 1, bien: 'Inconsistente = se contradicen; no pueden cumplirse ambos.', mal: 'Si A dice "varias sesiones" y B dice "una sesión", ¿qué relación hay?', objetivo: 'o2' }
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
            'ver-ambiguo': verAmbiguo
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Escribes requerimientos como un senior! Claros y verificables.' }
        }
    });
})();
