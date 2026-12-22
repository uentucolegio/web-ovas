/* =========================================================
   OVA Trazabilidad hacia diseño y pruebas · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-trazabilidad-v1',
        xpMax: 120,
        descubrimientos: ['vinculos', 'vacios'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { vinculos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) abrirComprobacion(id);
    }

    /* Comprobación: el descubrimiento se gana al responder bien la pregunta que aparece tras explorar */
    function abrirComprobacion(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (!caja || !caja.hidden) return;
        caja.hidden = false;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]');
        if (caja.classList.contains('resuelto')) return;
        const ok = b.dataset.responde === 'si', r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = (ok ? '¡Correcto! ' : 'Todavía no. ') + b.dataset.porque + (ok ? '' : ' Inténtalo otra vez.');
        if (!ok) return;
        caja.classList.add('resuelto');
        descubrir(caja.dataset.comprueba, b);
    }

    function verVacios(b) {
        const nota = $('[data-vacios-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        abrirComprobacion('vacios');
    }

    /* EVALUACIÓN: las preguntas del OVA original y una sobre el impacto de un cambio (o5) */
    const QUIZ = [
        { pregunta: '¿Qué es la trazabilidad de requisitos?', opciones: ['Una lista de tareas sin orden ni evidencia', 'La capacidad de seguir un requisito desde su origen hasta su validación', 'Un documento que reemplaza el diseño'], correcta: 1, bien: 'Seguir el hilo del requisito de punta a punta.', mal: 'Trazabilidad = seguir el requisito de su origen a su validación.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve mirar la traza hacia atrás?', opciones: ['Ver si un requisito ya fue entregado al usuario', 'Identificar qué necesidad justificó una pantalla, componente o prueba', 'Comparar dos versiones del mismo sistema'], correcta: 1, bien: 'Hacia atrás responde: ¿qué necesidad justificó esto?', mal: 'La traza inversa conecta cada artefacto con su necesidad origen.', objetivo: 'o1' },
        { pregunta: '¿Qué relación expresa que un caso de prueba comprueba un criterio de aceptación?', opciones: ['Deriva de', 'Evidencia', 'Se apoya en'], correcta: 1, bien: 'La prueba evidencia el criterio.', mal: 'La relación prueba→criterio se llama "evidencia".', objetivo: 'o2' },
        { pregunta: '¿Por qué es útil una matriz de trazabilidad?', opciones: ['Porque reemplaza todo el análisis del proyecto', 'Porque permite detectar vacíos, inconsistencias y requisitos sin prueba', 'Porque elimina la necesidad de diseñar casos de uso'], correcta: 1, bien: 'La matriz revela vacíos de cobertura e inconsistencias.', mal: 'Su valor está en detectar vacíos e inconsistencias, no en reemplazar análisis.', objetivo: 'o4' },
        { pregunta: '¿Cuál criterio de aceptación es verificable y genera un buen caso de prueba?', opciones: ['El sistema será fácil de usar', 'El sistema mostrará la disponibilidad en menos de 3 segundos', 'La interfaz será agradable'], correcta: 1, bien: 'Medida + umbral = criterio comprobable.', mal: 'Solo el criterio con medida y umbral se puede probar objetivamente.', objetivo: 'o3' },
        { pregunta: 'El cliente pide cambiar REQ-07, vinculado a una pantalla y a CP-12. ¿Qué haces antes de aprobar el cambio?', opciones: ['Cambiar la pantalla y avisar al equipo cuando esté lista', 'Revisar en la matriz qué diseño y pruebas se afectan y estimar el impacto', 'Borrar CP-12, porque la prueba ya no sirve'], correcta: 1, bien: 'Primero se analiza el impacto con la matriz; con esa información se decide.', mal: 'Antes de tocar pantallas o pruebas hay que saber qué se afecta: eso lo dice la matriz.', objetivo: 'o5' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.dataset.responde) responder(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'ver-vacios': verVacios },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Trazabilidad de punta a punta!' } }
    });
})();
