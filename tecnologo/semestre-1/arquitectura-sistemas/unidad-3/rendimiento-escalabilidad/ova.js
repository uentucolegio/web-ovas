/* =========================================================
   OVA Rendimiento y escalabilidad · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-rendimiento-escalabilidad-v1',
        xpMax: 90,
        descubrimientos: ['puntos', 'metricas', 'simula'],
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
        puntos: { pregunta: 'La API responde en 100 ms, pero una persona con señal débil espera 6 segundos. ¿Dónde está el cuello de botella?', opciones: [
            { t: 'Base de datos', ok: false, r: 'Si la consulta fuera lenta, la API también tardaría en responder.' },
            { t: 'API / servicio', ok: false, r: 'La API respondió en 100 ms: la demora ocurre después.' },
            { t: 'Cliente', ok: true, r: 'La demora está en la conexión de esa persona, no en el servidor.' }
        ] },
        metricas: { pregunta: 'De 1000 respuestas, 50 llegan con error 500. ¿Qué métrica lo muestra y cuál es su valor?', opciones: [
            { t: 'Tasa de error: 5 %', ok: true, r: '50 de 1000 son 5 de cada 100.' },
            { t: 'Tasa de error: 50 %', ok: false, r: 'La métrica es correcta, pero 50 de 1000 no es la mitad. Divide 50 entre 1000.' },
            { t: 'Tiempo de respuesta: 50 ms', ok: false, r: 'El tiempo de respuesta mide cuánto se espera, no cuántas respuestas fallan.' }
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
       Los 4 puntos de medición: marcar todos abre la
       pregunta del descubrimiento.
       ===================================================== */
    const vistos = { puntos: new Set(), metricas: new Set() };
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
       Las 4 métricas: voltear todas abre su pregunta.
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
       SIMULADOR DE CARGA
       Cada instancia aguanta 200 usuarios bien y 400 al límite.
       Cuando el estudiante mantiene el sistema estable con 500
       usuarios o más, es un descubrimiento.
       ===================================================== */
    let sim = { usuarios: 100, instancias: 1 };
    function pintarSim() {
        $('[data-sim-usuarios]').textContent = sim.usuarios;
        $('[data-sim-instancias]').textContent = sim.instancias;
        const porInstancia = sim.usuarios / sim.instancias;
        const el = $('[data-sim-estado]');
        if (porInstancia <= 200) { el.textContent = 'Estable'; el.className = 'sim-ok'; }
        else if (porInstancia <= 400) { el.textContent = 'Degradado (lento)'; el.className = 'sim-medio'; }
        else { el.textContent = 'Caído (errores 5xx)'; el.className = 'sim-mal'; }
        const nota = $('[data-sim-nota]');
        if (sim.usuarios >= 500 && porInstancia <= 200) {
            nota.innerHTML = '<b>¡Logrado!</b> Con ' + sim.instancias + ' instancias repartiendo la carga, ' + sim.usuarios + ' usuarios quedan estables: eso es escalado horizontal.';
            descubrir('simula', el);
        } else if (porInstancia > 400) {
            nota.innerHTML = 'El servicio colapsó: cada instancia recibe más de 400 usuarios. <b>Agrega otra instancia</b> para repartir la carga.';
        } else if (porInstancia > 200) {
            nota.innerHTML = 'Se degrada: cada instancia atiende ' + Math.round(porInstancia) + ' usuarios y trabaja bien hasta 200. ¿Qué pasa si agregas otra?';
        } else {
            nota.innerHTML = 'Estable con ' + sim.usuarios + ' usuarios. Sigue subiendo la carga hasta 500.';
        }
    }
    function simUsuarios() { sim.usuarios += 100; pintarSim(); }
    function simInstancia() { sim.instancias += 1; pintarSim(); }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál opción describe mejor el "tiempo de respuesta"?', opciones: ['Cantidad de usuarios conectados', 'Tiempo que tarda una petición en recibir respuesta', 'Porcentaje de memoria usada', 'Número de servidores disponibles'], correcta: 1, bien: 'Es cuánto tarda en responder cada petición.', mal: 'Piensa en lo que siente el usuario: cuánto espera.', objetivo: 'o2' },
        { pregunta: 'Si la tasa de error (5xx) aumenta cuando hay muchos usuarios, una causa probable es:', opciones: ['El sistema tiene demasiados backups', 'Saturación del servidor o fallas de configuración', 'Los usuarios tienen mala conexión siempre', 'El endpoint está bien pero el cliente no'], correcta: 1, bien: 'Errores bajo carga = saturación o configuración que no aguanta.', mal: 'Errores que crecen con la carga apuntan al servidor saturado.', objetivo: 'o2' },
        { pregunta: 'Escalado horizontal significa:', opciones: ['Aumentar CPU/RAM a un solo servidor', 'Poner el sistema en modo mantenimiento', 'Agregar más instancias y repartir la carga', 'Cambiar de lenguaje de programación'], correcta: 2, bien: 'Horizontal = más instancias repartiendo el trabajo.', mal: '"Hacia afuera": más copias del servicio, no una más grande.', objetivo: 'o4' },
        { pregunta: '¿En cuál componente suele aparecer un cuello de botella si hay consultas lentas?', opciones: ['Cliente', 'Base de datos', 'Balanceador', 'Navegador'], correcta: 1, bien: 'Las consultas lentas casi siempre nacen en la base de datos.', mal: 'Las consultas las ejecuta la base de datos: ahí se acumula la demora.', objetivo: 'o3' },
        { pregunta: '¿Para qué sirven las métricas en arquitectura?', opciones: ['Para decorar dashboards', 'Para decidir mejoras con datos y no con suposiciones', 'Para reemplazar pruebas', 'Para evitar documentar'], correcta: 1, bien: 'Métricas = decidir con datos observados.', mal: 'La regla era: primero mide, luego decide.', objetivo: 'o1' }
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
            'sim-usuarios': simUsuarios,
            'sim-instancia': simInstancia
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Mides y escalas como un ingeniero! Nada de adivinar.' }
        }
    });
})();
