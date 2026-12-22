/* =========================================================
   OVA Alta disponibilidad y resiliencia · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-alta-disponibilidad-resiliencia-v1',
        xpMax: 100,
        descubrimientos: ['conceptos', 'piezas', 'recuperacion'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* =====================================================
       COMPROBACIÓN DE LOS DESCUBRIMIENTOS
       Explorar no da XP: al terminar aparece una pregunta en
       [data-comprueba="id"] y el descubrimiento se gana al
       responderla bien. Se puede reintentar.
       ===================================================== */
    const COMPROBAR = {
        conceptos: { pregunta: 'Después de una caída, el servicio vuelve a la normalidad en cinco minutos. ¿Qué concepto describe esa recuperación rápida?', opciones: [
            { t: 'Alta disponibilidad', ok: false, r: 'La alta disponibilidad mira el tiempo total que el servicio está activo.' },
            { t: 'Tolerancia a fallos', ok: false, r: 'Con tolerancia a fallos el servicio no se habría caído: seguiría funcionando con una parte dañada.' },
            { t: 'Resiliencia', ok: true, r: 'Resiliencia es recuperarse rápido después de la falla.' }
        ] },
        piezas: { pregunta: 'Hay dos API detrás del balanceador y una sola base de datos sin réplica. ¿Cuál de estas piezas es un SPOF?', opciones: [
            { t: 'La API 1', ok: false, r: 'Si cae la API 1, la API 2 sigue atendiendo.' },
            { t: 'La base de datos', ok: true, r: 'Es única: si falla, las dos API se quedan sin datos.' },
            { t: 'El navegador de un usuario', ok: false, r: 'Si falla un navegador, solo se afecta esa persona.' }
        ] },
        recuperacion: { pregunta: 'Haces un backup cada 6 horas. ¿Cuántos datos puedes perder como máximo y qué objetivo lo mide?', opciones: [
            { t: 'Hasta 6 horas de datos: RPO', ok: true, r: 'El RPO mide los datos que puedes perder desde la última copia.' },
            { t: 'Hasta 6 horas de datos: RTO', ok: false, r: 'Las 6 horas están bien, pero el RTO mide cuánto tarda en volver el servicio.' },
            { t: 'Ninguno, porque hay backup', ok: false, r: 'Lo que se guardó después de la última copia no está en el backup.' }
        ] }
    };
    function preguntar(id, enfocar) {
        const zona = $(`[data-comprueba="${id}"]`), q = COMPROBAR[id];
        if (!zona || !q || zona.childElementCount) return;
        const pista = $('.pista', zona.closest('section'));
        if (pista) pista.style.display = 'none';
        zona.innerHTML = `<div class="m3-caso comprueba" role="group" aria-label="Pregunta de comprobación" tabindex="-1"><p><b>Comprueba:</b> ${q.pregunta}</p><div>`
            + q.opciones.map((o, i) => `<button type="button" data-respuesta="${i}">${o.t}</button>`).join('')
            + '</div><p class="retro" role="status"></p></div>';
        const caja = zona.firstElementChild;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'power2.out', clearProps: 'transform' });
        if (enfocar) caja.focus({ preventScroll: true });
    }
    function responder(b) {
        const caja = b.closest('.comprueba'), id = b.closest('[data-comprueba]').dataset.comprueba;
        if (caja.classList.contains('resuelto')) return;
        const o = COMPROBAR[id].opciones[+b.dataset.respuesta], r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.innerHTML = (o.ok ? I('circle-check') + ' Correcto. ' : 'Todavía no. ') + o.r;
        if (o.ok) { caja.classList.add('resuelto'); descubrir(id, b); }
    }

    /* =====================================================
       TARJETAS VOLTEABLES (atajos)
       Los 3 conceptos (HA, tolerancia, resiliencia): voltear
       todas abre la pregunta del descubrimiento.
       ===================================================== */
    const vistos = { conceptos: new Set(), piezas: new Set() };
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.add('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        const grupo = b.closest('[data-atajos]');
        if (!grupo) return;
        const id = grupo.dataset.atajos;
        vistos[id].add(b);
        if (vistos[id].size === $$('[data-atajo]', grupo).length) preguntar(id);
    }

    /* =====================================================
       ESLABONES TOCABLES (cadena)
       Las 4 piezas a evaluar como SPOF: marcar todas abre la
       pregunta del descubrimiento.
       ===================================================== */
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* =====================================================
       RTO/RPO: revelar los dos tiempos (descubrimiento)
       ===================================================== */
    function verRto(b) {
        const nota = $('[data-rto-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.parentElement.style.display = 'none';
        preguntar('recuperacion', true);
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original + 1 sobre
       la diferencia entre backup y DR (objetivo 4).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Alta disponibilidad (HA) se refiere principalmente a:', opciones: ['Que el sistema tenga muchos usuarios', 'Que el sistema esté disponible la mayor parte del tiempo', 'Que el sistema use contraseñas fuertes', 'Que el sistema sea más barato'], correcta: 1, bien: 'HA = maximizar el tiempo en que el servicio está disponible.', mal: 'La disponibilidad se mide en tiempo activo, no en usuarios ni costos.', objetivo: 'o1' },
        { pregunta: 'Un SPOF es:', opciones: ['Un componente opcional', 'Un componente que, si falla, tumba todo el servicio', 'Un tipo de backup', 'Una métrica de rendimiento'], correcta: 1, bien: 'Single Point Of Failure: si esa pieza cae, todo cae.', mal: 'SPOF = punto ÚNICO de falla: una sola pieza crítica sin respaldo.', objetivo: 'o2' },
        { pregunta: 'Failover significa:', opciones: ['Aumentar memoria del servidor', 'Cambiar a un componente de respaldo cuando el principal falla', 'Comprimir archivos para ahorrar espacio', 'Bloquear a los usuarios'], correcta: 1, bien: 'Failover = el respaldo asume automáticamente.', mal: 'Piensa en "cambiar al suplente": el respaldo ya estaba listo.', objetivo: 'o3' },
        { pregunta: 'RPO (Recovery Point Objective) indica:', opciones: ['Tiempo máximo para recuperar el servicio', 'Cantidad máxima de datos que se puede perder', 'Número de servidores necesarios', 'Tipo de autenticación'], correcta: 1, bien: 'RPO = cuánta información te puedes permitir perder (punto en el tiempo al que vuelves).', mal: 'RPO habla de datos, RTO de tiempo. ¿Cuál era cuál?', objetivo: 'o4' },
        { pregunta: '¿Cuál acción es clave para confiar en tus backups?', opciones: ['Hacer el backup una vez y nunca tocarlo', 'Guardar el backup en el mismo servidor', 'Probar restauraciones periódicamente', 'Desactivar el monitoreo'], correcta: 2, bien: 'Un backup solo sirve si se probó que restaura.', mal: '¿De qué sirve una copia que nunca se verificó? Los backups se prueban.', objetivo: 'o4' },
        { pregunta: 'Un incendio daña el centro de datos. Tienes copia de los datos en otro sitio, pero nadie sabe dónde ni cómo levantar el servicio. ¿Qué faltó?', opciones: ['Un backup de los datos', 'Un plan de disaster recovery (DR)', 'Una contraseña más fuerte', 'Más memoria en el servidor'], correcta: 1, bien: 'El backup guarda los datos; el plan de DR dice cómo y dónde levantar el servicio completo.', mal: 'La copia de los datos existe. Falta el plan para volver a poner en marcha el servicio.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.respuesta !== undefined) return responder(b);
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
            'ver-rto': verRto
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Diseñas para la falla! El sistema sobrevive contigo.' }
        }
    });
})();
