/* =========================================================
   OVA Principios de sistemas reactivos · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-principios-sistemas-reactivos-v1',
        xpMax: 100,
        descubrimientos: ['principios', 'proteccion', 'flujos'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       TARJETAS VOLTEABLES (atajos)
       Los cuatro principios del Manifiesto Reactivo: cuando se
       voltean todas, es un descubrimiento.
       ===================================================== */
    const vistos = { principios: new Set(), proteccion: new Set() };
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.add('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        const grupo = b.closest('[data-atajos]');
        if (!grupo) return;
        const id = grupo.dataset.atajos;
        vistos[id].add(b);
        if (vistos[id].size === $$('[data-atajo]', grupo).length) descubrir(id, b);
    }

    /* =====================================================
       ESLABONES TOCABLES (cadena)
       Las 4 decisiones de protección: marcar todas suma el
       descubrimiento "proteccion".
       ===================================================== */
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* =====================================================
       FLUJOS: revelar qué cambia acoplado vs desacoplado
       (descubrimiento)
       ===================================================== */
    function verFlujos(b) {
        const nota = $('[data-flujos-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        descubrir('flujos', b);
    }

    /* =====================================================
       EVALUACIÓN: preguntas del OVA original + dos de decisión
       de diseño para el objetivo 2 (proponer).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un sistema es responsivo cuando…', opciones: ['solo funciona si no hay fallas', 'mantiene tiempos de respuesta consistentes y respuestas controladas', 'divide todo en microservicios', 'usa siempre base de datos local'], correcta: 1, bien: 'Responsivo = tiempos de respuesta consistentes, pase lo que pase detrás.', mal: 'Responsivo habla de responder de forma predecible, no de que "nunca falle".', objetivo: 'o1' },
        { pregunta: 'La resiliencia busca principalmente:', opciones: ['aumentar el número de pantallas del sistema', 'evitar que un fallo en un componente derrumbe todo el sistema', 'eliminar el uso de redes', 'evitar cualquier tipo de cola'], correcta: 1, bien: 'Resiliencia = aislar el fallo: lo local no escala a todo el sistema.', mal: 'Piensa en qué pasa cuando UNA pieza se rompe: la resiliencia contiene ese daño.', objetivo: 'o1' },
        { pregunta: 'La elasticidad se asocia con:', opciones: ['capacidad de ajustar recursos según la carga', 'usar únicamente arquitectura monolítica', 'prohibir el escalado automático', 'eliminar dependencias externas'], correcta: 0, bien: 'Elástico = ajustar recursos a la demanda: más en el pico, menos en la calma.', mal: 'Recuerda la analogía del resorte: se estira y se encoge según la carga.', objetivo: 'o1' },
        { pregunta: 'En un sistema orientado a mensajes, lo clave es:', opciones: ['que todo sea síncrono para asegurar orden', 'comunicación con eventos/mensajes para desacoplar componentes', 'que no existan consumidores', 'que el productor conozca a todos los consumidores'], correcta: 1, bien: 'Los mensajes/eventos desacoplan: el que produce no espera al que consume.', mal: 'El punto es que las partes no se bloqueen entre sí: ¿qué lo logra?', objetivo: 'o1' },
        { pregunta: '¿Qué situación se beneficia más del desacoplamiento por eventos?', opciones: ['un sistema sin picos y sin integraciones', 'un flujo con dependencia externa inestable y picos de solicitudes', 'un sistema que no cambia nunca', 'un sistema que funciona sin red'], correcta: 1, bien: 'La cola absorbe los picos y amortigua la dependencia inestable.', mal: 'El desacoplamiento brilla cuando hay picos y dependencias poco confiables.', objetivo: 'o1' },
        { pregunta: 'El servicio externo de pagos falla de forma intermitente. ¿Qué decisión de diseño lo aísla mejor?', opciones: ['Reintentar la llamada infinitamente hasta que responda', 'Límite de espera y mecanismo de protección: dejar de insistir cuando falla repetidamente', 'Llamar al servicio de pagos desde más componentes a la vez', 'Eliminar el servicio de pagos del sistema'], correcta: 1, bien: 'Timeout + protección: si no responde o falla seguido, se deja de insistir y se responde de forma controlada.', mal: 'Insistir sin límite agota recursos y propaga la falla. ¿Qué mecanismos cortan eso?', objetivo: 'o2' },
        { pregunta: 'Un trabajo que NO necesita resolverse en tiempo real (enviar el correo de confirmación) se diseña mejor como…', opciones: ['llamada síncrona dentro de la petición del usuario', 'proceso asíncrono por cola/eventos en segundo plano', 'tarea manual del administrador', 'parte del código de la interfaz'], correcta: 1, bien: 'Desacoplarlo por eventos libera la respuesta al usuario y absorbe carga.', mal: 'Si no necesita resolverse YA, ¿por qué bloquear al usuario esperándolo?', objetivo: 'o2' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        const atajo = b.closest('[data-atajo]');
        if (atajo) voltear(atajo);
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        },
        acciones: {
            'ver-flujos': verFlujos
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Piensas como diseñador reactivo! El sistema sobrevive bajo tu criterio.' }
        }
    });
})();
