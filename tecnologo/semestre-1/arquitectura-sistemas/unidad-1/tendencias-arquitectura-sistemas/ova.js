/* =========================================================
   OVA Tendencias en arquitectura de sistemas · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tendencias-arquitectura-sistemas-v1',
        xpMax: 80,
        descubrimientos: ['nubes', 'orilla', 'funciones'],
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
        nubes: { pregunta: 'Subes solo el código de tu página y el proveedor maneja el sistema operativo. ¿Qué modelo usas?', opciones: [
            { t: 'IaaS', ok: false, r: 'En IaaS alquilas la máquina virtual y el sistema operativo lo administras tú.' },
            { t: 'PaaS', ok: true, r: 'Tú pones el código y la plataforma se encarga del sistema operativo, los parches y el escalado.' },
            { t: 'SaaS', ok: false, r: 'En SaaS usas un programa ya terminado, como el correo. Aquí el código es tuyo.' }
        ] },
        orilla: { pregunta: '¿Cuál de estas tareas conviene procesar en el borde?', opciones: [
            { t: 'Enviar un boletín mensual', ok: false, r: 'Un boletín puede tardar unos minutos sin problema: no necesita respuesta inmediata.' },
            { t: 'Guardar el histórico de cinco años', ok: false, r: 'El histórico se guarda mejor en la nube, donde hay espacio y análisis central.' },
            { t: 'Frenar una máquina si detecta una mano', ok: true, r: 'La respuesta debe ser inmediata y no puede depender de Internet.' }
        ] },
        funciones: { pregunta: 'Durante un mes nadie sube archivos y tu función no se ejecuta. ¿Cuánto pagas por ejecuciones?', opciones: [
            { t: 'Nada', ok: true, r: 'Sin eventos no hay ejecuciones, y en serverless pagas por uso.' },
            { t: 'Lo mismo que cada mes', ok: false, r: 'Un cobro fijo es propio de un servidor siempre encendido.' },
            { t: 'El doble, por tenerla quieta', ok: false, r: 'No hay cobro por espera: se paga por ejecución o consumo.' }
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
       ESLABONES TOCABLES (cadena)
       Los 3 modelos de nube: marcar todos abre su pregunta.
       ===================================================== */
    const vistos = { nubes: new Set(), funciones: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* =====================================================
       TARJETAS VOLTEABLES (atajos)
       Las 4 piezas de serverless: voltear todas abre su pregunta.
       ===================================================== */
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
       EDGE: revelar cuándo conviene el borde (descubrimiento)
       ===================================================== */
    function verEdge(b) {
        const nota = $('[data-edge-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.parentElement.style.display = 'none';
        preguntar('orilla', true);
    }

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué describe mejor cloud computing?', opciones: ['Uso de recursos de TI bajo demanda a través de Internet', 'Procesamiento únicamente en dispositivos locales sin conexión', 'Un tipo de base de datos relacional', 'Un lenguaje de programación'], correcta: 0, bien: 'Cloud = recursos de TI por Internet, bajo demanda.', mal: 'Piensa en "alquilar" recursos por Internet en vez de comprarlos.', objetivo: 'o1' },
        { pregunta: '¿Cuál situación encaja mejor con edge computing?', opciones: ['Un sistema de reportes mensual que no requiere respuesta inmediata', 'Sensores que deben generar alertas locales cuando la red falla', 'Un correo electrónico corporativo (software listo para usar)', 'Un sistema donde todo debe procesarse en un único servidor central'], correcta: 1, bien: 'Alertas locales sin depender de Internet: caso típico de borde.', mal: 'Edge brilla cuando necesitas responder YA aunque la red falle.', objetivo: 'o1' },
        { pregunta: 'En serverless, normalmente el código se ejecuta cuando…', opciones: ['Un administrador reinicia manualmente el servidor', 'Ocurre un evento (por ejemplo, se sube un archivo o llega una solicitud)', 'El usuario instala un software en su computador', 'Se compra más hardware físico'], correcta: 1, bien: 'Serverless = código que corre disparado por eventos.', mal: 'El nombre lo dice: sin servidor esperando. ¿Qué dispara la ejecución?', objetivo: 'o1' },
        { pregunta: '¿Cuál es una ventaja típica de serverless?', opciones: ['Se debe administrar el sistema operativo y parches del servidor', 'Escala automáticamente y se paga por ejecución/uso', 'No depende de Internet', 'Obliga a usar una sola base de datos local'], correcta: 1, bien: 'Escala solo y pagas por uso: sus dos grandes ventajas.', mal: 'Las dos promesas de serverless: no administrar servidores y pagar por ejecución.', objetivo: 'o1' },
        { pregunta: '¿Cuál es una limitación típica de edge computing?', opciones: ['No se puede procesar datos cerca del usuario', 'Requiere administrar dispositivos distribuidos y seguridad en campo', 'No permite baja latencia', 'No se puede combinar con nube'], correcta: 1, bien: 'El precio del borde: mantener y proteger dispositivos regados por el territorio.', mal: 'Edge procesa cerca del usuario justamente. ¿Qué trabajo extra implica?', objetivo: 'o1' },
        { pregunta: 'Si un sistema tiene picos de tráfico muy marcados y el resto del tiempo casi no se usa, una opción frecuente es…', opciones: ['Serverless o cloud con autoescalado', 'Solo edge sin sincronización', 'Un monolito local sin acceso a Internet', 'Un servidor físico fijo sin posibilidad de crecimiento'], correcta: 0, bien: 'Picos impredecibles → capacidad que aparece y desaparece sola.', mal: 'Con picos marcados quieres pagar solo cuando hay demanda. ¿Qué opción lo permite?', objetivo: 'o2' },
        { pregunta: '¿Cuál combinación es coherente para IoT en zona rural?', opciones: ['Solo nube, aunque se caiga Internet, porque no importa', 'Edge para respuesta local + nube para almacenamiento y análisis', 'Solo serverless para activar riego sin sensores', 'SaaS para controlar sensores sin dispositivos'], correcta: 1, bien: 'Edge responde local sin conexión; la nube guarda y analiza cuando hay red.', mal: 'Si Internet se cae, la alerta no puede depender de la nube. ¿Qué combinas?', objetivo: 'o2' },
        { pregunta: '¿Qué significa "pago por uso" en cloud/serverless?', opciones: ['Pagar una sola vez y usar ilimitadamente', 'Pagar según consumo (recursos o ejecuciones), no solo por hardware comprado', 'Pagar únicamente por licencias de escritorio', 'Pagar solo cuando falla el sistema'], correcta: 1, bien: 'Pagas por lo que consumes: recursos usados o ejecuciones.', mal: 'Piensa en el recibo de servicios públicos: pagas por consumo, no por la red entera.', objetivo: 'o1' }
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
            'ver-edge': verEdge
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Dominas las tendencias! Sabes dónde corre cada sistema.' }
        }
    });
})();
