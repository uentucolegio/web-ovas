/* =========================================================
   OVA Consistencia visual, recorrido del usuario y puntos de
   dolor · Familia Laboratorio de código
   (Diseño de Interfaces, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/bucles-iterativos/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-consistencia-visual-recorrido-usuario-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                          // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['claves', 'pelicula', 'componentes', 'dolores'],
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
            if (MOVIMIENTO && $('p', boton)) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
            if (abiertos.size === total) descubrir(clave, boton);
        };
    }
    const tocarClave = tocables('p', 4, 'claves');
    const tocarPelicula = tocables('f', 3, 'pelicula');
    const tocarComponente = tocables('c', 5, 'componentes');
    const tocarDolor = tocables('d', 4, 'dolores');

    /* Las misiones por casos las resuelve el motor; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa en patrones repetidos, en las etapas del recorrido y en la frase típica de cada tipo de dolor.`;
    }

    /* =====================================================
       EVALUACIÓN: el original no traía preguntas; estas son
       propias del tema y cubren los tres objetivos.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Una app usa el mismo verde, la misma fuente y botones iguales en todas sus pantallas. ¿Qué concepto está aplicando?',
            opciones: ['Recorrido del usuario.', 'Consistencia visual.', 'Punto de dolor.', 'Retroalimentación.'], correcta: 1,
            bien: 'Consistencia visual: aplicar los mismos elementos gráficos en todos los puntos de contacto para generar reconocimiento y confianza.',
            mal: 'Piensa en lo que hace Netflix o WhatsApp: mismo color, misma forma, mismo lugar en todas partes.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estos es un componente principal de un mapa de recorrido del usuario según Nielsen Norman Group?',
            opciones: ['El presupuesto del proyecto.', 'El lenguaje de programación usado.', 'Acciones, mentalidades y emociones.', 'La paleta de colores corporativa.'], correcta: 2,
            bien: 'Los 5 componentes: persona, escenario + expectativas, fases del viaje, acciones/mentalidades/emociones y propiedad interna + oportunidades.',
            mal: 'El mapa registra qué hace, qué piensa y qué siente el usuario en cada fase.', objetivo: 'o1' },
        { pregunta: 'Un usuario dice: «Para cancelar la suscripción tuve que llamar por teléfono, esperar 20 minutos y llenar un formulario en papel». ¿Qué tipo de dolor describe?',
            opciones: ['Financiero.', 'De productividad.', 'De proceso.', 'Emocional.'], correcta: 2,
            bien: 'Dolor de proceso: los pasos son absurdos o infinitos.',
            mal: 'No pierde plata ni solo tiempo: el proceso en sí está mal diseñado.', objetivo: 'o2' },
        { pregunta: 'En el mapa de recorrido de una tienda detectas que «en el pago, el usuario abandona porque el envío aparece recién al final». ¿Qué acabas de encontrar?',
            opciones: ['Una fortaleza de marca.', 'Un punto de dolor.', 'Una fase del viaje.', 'Una guía de estilo.'], correcta: 1,
            bien: 'Es un punto de dolor: un obstáculo concreto que genera fricción y abandono — y una oportunidad de mejora.',
            mal: 'El usuario se frustra y abandona ahí: eso es exactamente lo que se busca al mapear el recorrido.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una mejora razonable para el punto de dolor «el usuario no encuentra el botón de ayuda»?',
            opciones: ['Quitar el botón: si no lo encuentran, no lo necesitan.', 'Hacer el botón más pequeño para que estorbe menos.', 'Hacer el botón visible y consistente en el mismo lugar de todas las pantallas.', 'Cambiar el logo de la empresa.'], correcta: 2,
            bien: 'Visibilidad + consistencia: la ayuda debe estar a la vista y en el mismo lugar siempre.',
            mal: 'El problema es que el botón no se ve: la mejora es hacerlo visible y predecible, no eliminarlo.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.closest('[data-claves]')) return tocarClave(b);
        if (b.closest('[data-pelicula]')) return tocarPelicula(b);
        if (b.closest('[data-componentes]')) return tocarComponente(b);
        if (b.closest('[data-dolores]')) return tocarDolor(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.etapa-mini', slide), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .4, stagger: .15, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        alClic,
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya lees las experiencias como un diseñador UX.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
