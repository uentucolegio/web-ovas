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
       TARJETAS VOLTEABLES (atajos)
       Tríada CIA + amenaza/vulnerabilidad/riesgo: voltear las
       6 tarjetas = descubrimiento.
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
        if (vistos[id].size === $$('[data-atajo]', grupo).length) descubrir(id, b);
    }

    /* =====================================================
       ESLABONES TOCABLES (cadena)
       Los 4 principios de security by design: marcar todos es
       un descubrimiento.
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
       401 vs 403: revelar la diferencia (descubrimiento)
       ===================================================== */
    function verAuth(b) {
        const nota = $('[data-auth-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        descubrir('flujo', b);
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
