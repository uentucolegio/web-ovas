/* =========================================================
   OVA Prototipos de baja fidelidad · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-prototipos-v1',
        xpMax: 90,
        descubrimientos: ['wireframe', 'mago'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { wireframe: new Set() };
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

    function verMago(b) {
        const nota = $('[data-mago-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        abrirComprobacion('mago');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original y una sobre flujos (o3) */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito fundamental de construir un prototipo de baja fidelidad?', opciones: ['Hacer visibles las ideas a bajo costo para probarlas e iterarlas rápidamente', 'Demostrar que el código backend es rápido', 'Evaluar la paleta de colores definitiva'], correcta: 0, bien: 'Barato, rápido, para aprender: ese es el propósito.', mal: 'El propósito es aprender rápido y barato, no estética ni rendimiento.', objetivo: 'o1' },
        { pregunta: 'Un equipo pasa tres días en sombras CSS y animaciones 3D para su primera prueba. ¿Por qué es un error?', opciones: ['Violaron el principio de fidelidad mínima necesaria, distrayendo al usuario hacia la estética', 'El software 3D siempre funciona más lento', 'Los prototipos deben hacerse obligatoriamente en Word'], correcta: 0, bien: 'Fidelidad mínima: solo lo necesario para responder la pregunta.', mal: 'El error es exceso de fidelidad que encarece cambios y distrae.', objetivo: 'o1' },
        { pregunta: 'En un wireframe a mano, un cuadro con una "X" de esquina a esquina representa…', opciones: ['Un espacio reservado (placeholder) para una imagen o documento', 'Un botón de cerrar ventana', 'Una casilla de verificación'], correcta: 0, bien: 'La X es el placeholder clásico de imagen.', mal: 'Es el placeholder de imagen/documento, no un botón ni casilla.', objetivo: 'o2' },
        { pregunta: 'Requerimiento: "El paciente agenda una cita y recibe la confirmación". ¿Qué flujo de pantallas lo cubre completo?', opciones: ['Elegir fecha → Confirmar datos → Mensaje de cita confirmada', 'Iniciar sesión → Elegir fecha → Confirmar datos', 'Elegir fecha → Mensaje de cita confirmada → Confirmar datos'], correcta: 0, bien: 'El flujo termina en la pantalla que cumple el criterio: la confirmación, después de confirmar los datos.', mal: 'Revisa que el flujo llegue hasta la confirmación y que los datos se confirmen antes.', objetivo: 'o3' },
        { pregunta: 'En la prueba en papel el alumno pregunta "¿al presionar este botón se enviará mi solicitud?". ¿Cómo actúa el facilitador?', opciones: ['Observa en silencio y responde "¿Qué esperarías que ocurra al presionarlo?"', 'Le explica detalladamente el código del servidor', 'Presiona el botón por el usuario'], correcta: 0, bien: 'El facilitador devuelve la pregunta y observa la expectativa.', mal: 'Nunca explica ni opera por el usuario: devuelve la pregunta.', objetivo: 'o4' },
        { pregunta: 'Un observador anota "el usuario es muy descuidado y no lee nada". ¿Por qué es incorrecta la anotación?', opciones: ['Confundió una interpretación/conclusión subjetiva con un hecho observable objetivo', 'Debió usar palabras más amables', 'Los hallazgos solo se registran si el usuario aprueba el sistema'], correcta: 0, bien: 'Se registran hechos observables, no juicios sobre la persona.', mal: 'Es una interpretación subjetiva: solo los hechos observables cuentan.', objetivo: 'o4' }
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
        acciones: { 'ver-mago': verMago },
        alClic,
        quiz: {
            mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Prototipas como un profesional de UX!' } }
    });
})();
