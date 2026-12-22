/* =========================================================
   OVA Seguridad en arquitecturas · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-seguridad-arquitecturas-v1',
        xpMax: 120,
        descubrimientos: ['conceptos', 'diseno', 'flujo'],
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
        conceptos: { pregunta: 'Alguien sin permiso cambia una nota de 2,0 a 4,5. ¿Qué parte de la tríada se rompió?', opciones: [
            { t: 'Confidencialidad', ok: false, r: 'La confidencialidad se rompe cuando alguien ve lo que no debe. Aquí el dato fue alterado.' },
            { t: 'Integridad', ok: true, r: 'El dato fue alterado sin autorización.' },
            { t: 'Disponibilidad', ok: false, r: 'El sistema siguió funcionando: el problema es que el dato ya no es confiable.' }
        ] },
        diseno: { pregunta: 'En una ferretería, el cajero puede registrar ventas, pero no borrar productos. ¿Qué principio aplicaste?', opciones: [
            { t: 'Defensa en profundidad', ok: false, r: 'Eso es tener varias capas de control. Aquí limitaste lo que puede hacer un rol.' },
            { t: 'Validar toda entrada', ok: false, r: 'Validar es revisar los datos que llegan. Aquí decidiste los permisos de un rol.' },
            { t: 'Mínimo privilegio', ok: true, r: 'El cajero tiene solo los permisos que necesita para su trabajo.' }
        ] },
        flujo: { pregunta: 'Tu token venció y pides ver tu perfil. ¿Qué código responde la API?', opciones: [
            { t: '401', ok: true, r: 'El token ya no sirve, así que la API no puede comprobar quién eres.' },
            { t: '403', ok: false, r: 'El 403 aparece cuando la API sabe quién eres, pero tu rol no tiene permiso.' },
            { t: '200', ok: false, r: 'El 200 indica éxito, y sin un token válido no hay acceso al perfil.' }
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
       Tríada CIA + amenaza/vulnerabilidad/riesgo: voltear las
       6 tarjetas abre la pregunta del descubrimiento.
       ===================================================== */
    const vistos = { conceptos: new Set(), diseno: new Set() };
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
       Los 4 principios de security by design: marcar todos
       abre la pregunta del descubrimiento.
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
       401 vs 403: revelar la diferencia (descubrimiento)
       ===================================================== */
    function verAuth(b) {
        const nota = $('[data-auth-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.parentElement.style.display = 'none';
        preguntar('flujo', true);
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál frase describe mejor la autenticación?', opciones: ['Decidir qué permisos tiene un usuario', 'Comprobar quién es el usuario', 'Guardar datos en la base de datos', 'Aumentar la velocidad del sistema'], correcta: 1, bien: 'Autenticar = verificar la identidad. Los permisos son autorización.', mal: 'Piensa en la puerta: primero se comprueba quién eres, luego qué puedes hacer.', objetivo: 'o3' },
        { pregunta: 'Security by design significa:', opciones: ['Probar seguridad solo al final', 'Pensar seguridad desde el inicio del diseño', 'Usar cualquier librería sin revisar', 'Quitar logs para que nadie vea errores'], correcta: 1, bien: 'La seguridad es una decisión de arquitectura, no un parche final.', mal: '"By design" = desde el diseño. Si se piensa al final, ya es tarde.', objetivo: 'o2' },
        { pregunta: 'La confidencialidad busca principalmente:', opciones: ['Evitar caídas del sistema', 'Evitar modificaciones no autorizadas', 'Evitar que datos sean vistos por quien no debe', 'Hacer más rápido el endpoint'], correcta: 2, bien: 'C de CIA: solo quien tiene permiso ve la información.', mal: 'Recuerda la tríada: confidencialidad es sobre QUIÉN VE los datos.', objetivo: 'o1' },
        { pregunta: 'El principio de mínimo privilegio indica que:', opciones: ['Todos deben tener acceso completo', 'Cada rol tiene solo los permisos necesarios', 'Los tokens no deben expirar', 'Los logs deben incluir contraseñas'], correcta: 1, bien: 'Lo mínimo necesario para trabajar, ni un permiso más.', mal: 'Si un rol solo consulta, ¿necesita permiso de borrar? Piénsalo.', objetivo: 'o2' },
        { pregunta: '¿Qué medida protege datos "en tránsito" entre cliente y API?', opciones: ['HTTPS/TLS', 'Backups', 'DELETE', 'Un volumen'], correcta: 0, bien: 'TLS cifra el canal: en tránsito nadie lee los datos.', mal: 'La pregunta habla de la red, del camino entre cliente y servidor.', objetivo: 'o1' }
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
            'ver-auth': verAuth
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Seguridad diseñada desde la primera línea! El sistema confía en ti.' }
        }
    });
})();
