/* =========================================================
   OVA Definición del problema, objetivos y alcance · Familia Taller
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-problema-objetivos-alcance-v1',
        xpMax: 120,
        descubrimientos: ['conceptos', 'arbol'],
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

    /* Bloques tocables: síntoma/problema/causa/consecuencia/oportunidad */
    const vistos = { conceptos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarComprobacion(id);
    }

    /* Árbol de problemas: revelar la moraleja (descubrimiento) */
    function verArbol(b) {
        const nota = $('[data-arbol-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        mostrarComprobacion('arbol');
    }

    /* EVALUACIÓN: las 5 preguntas del OVA original */
    const QUIZ = [

        { pregunta: 'Si una tienda nota que los clientes esperan demasiado en la fila de la caja registradora, esto representa:', opciones: ['Una causa de raíz del problema', 'Un síntoma visible de la situación', 'Un objetivo específico del sistema', 'Una restricción técnica obligatoria'], correcta: 1, bien: 'La fila es lo que se ve: una señal, no la raíz.', mal: 'Pregúntate: ¿eso se ve a simple vista o es el origen? Lo visible es síntoma.', objetivo: 'o1' },
        { pregunta: 'En el árbol de problemas, ¿en qué parte se ubican las causas principales del problema central?', opciones: ['En las hojas superiores', 'En las ramas laterales', 'En las raíces del árbol', 'En la copa del árbol'], correcta: 2, bien: 'Raíces = causas, tronco = problema, copa = consecuencias.', mal: 'Piensa el árbol al revés de la copa: lo que está debajo sostiene el problema.', objetivo: 'o1' },
        { pregunta: '¿Cuál opción describe mejor un objetivo general de un sistema?', opciones: ['Crear un formulario HTML con un botón azul para guardar clientes', 'Conectar un servidor Node.js local con una base de datos MySQL', 'Diseñar una solución tecnológica para optimizar la gestión de inventarios y reducir las pérdidas de alimentos', 'Instalar un módem de internet de fibra óptica en la sede principal'], correcta: 2, bien: 'El objetivo general habla de negocio, no de tecnología.', mal: 'Si suena a detalle técnico (botón, servidor, módem), no es un objetivo de negocio.', objetivo: 'o2' },
        { pregunta: 'Un cliente pide notificaciones SMS pero por presupuesto se aplazan a una etapa futura. Esto se define como:', opciones: ['Un proceso del alcance incluido', 'Una causa de origen técnico', 'Una exclusión del alcance inicial', 'Una consecuencia organizativa'], correcta: 2, bien: 'Queda fuera de esta versión: es una exclusión declarada.', mal: 'Se decidió conscientemente no hacerlo ahora: eso se documenta como exclusión.', objetivo: 'o3' },
        { pregunta: '¿Por qué es crucial declarar las exclusiones y restricciones en la fase de alcance inicial?', opciones: ['Para acelerar la codificación de bases de datos', 'Para alinear las expectativas de todos los involucrados y evitar la expansión descontrolada del proyecto (scope creep)', 'Para demostrarle al cliente que hay cosas imposibles de programar', 'Para reducir de forma obligatoria el número de programadores'], correcta: 1, bien: 'Alcance claro = expectativas alineadas = proyecto que sí termina.', mal: 'Sin exclusiones declaradas, cada "cosita más" crece el proyecto sin control.', objetivo: 'o3' }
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
            'ver-arbol': verArbol
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Del síntoma a la raíz sin despeinarte! Análisis de otro nivel.' }
        }
    });
})();
