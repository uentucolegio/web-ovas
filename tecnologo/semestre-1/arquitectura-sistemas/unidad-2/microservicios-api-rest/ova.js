/* =========================================================
   OVA Microservicios y API REST · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-microservicios-api-rest-v1',
        xpMax: 100,
        descubrimientos: ['viaje', 'palabras', 'patron'],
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
        viaje: { pregunta: 'Alguien pide −5 unidades de un producto. ¿Qué eslabón debe rechazarlo siempre, aunque el cliente no lo revise?', opciones: [
            { t: 'Endpoint', ok: false, r: 'El endpoint es la ruta donde llega la petición. La regla se aplica después.' },
            { t: 'Lógica del servicio', ok: true, r: 'El microservicio valida los datos y aplica las reglas antes de guardar.' },
            { t: 'Cliente', ok: false, r: 'El cliente puede ayudar, pero otra aplicación podría llamar a la API sin esa revisión.' }
        ] },
        palabras: { pregunta: 'Quieres cambiar solo el precio de un producto. ¿Qué método usas?', opciones: [
            { t: 'GET', ok: false, r: 'GET solo consulta: no cambia nada.' },
            { t: 'POST', ok: false, r: 'POST se usa para crear. El producto ya existe.' },
            { t: 'PATCH', ok: true, r: 'PATCH ajusta una parte del recurso sin reemplazarlo completo.' }
        ] },
        patron: { pregunta: '¿Qué petición sigue el patrón para borrar el producto 7?', opciones: [
            { t: '<code>DELETE /v1/productos/7</code>', ok: true, r: 'El recurso está en la URL y la intención, en el método.' },
            { t: '<code>GET /v1/borrarProducto/7</code>', ok: false, r: 'La acción quedó en la URL y GET no debe modificar datos.' },
            { t: '<code>POST /v1/productos/7/eliminar</code>', ok: false, r: 'La URL debe nombrar el recurso. La acción la dice el método.' }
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
       Los 4 eslabones del viaje REST: marcar todos abre la
       pregunta del descubrimiento.
       ===================================================== */
    const vistos = { viaje: new Set(), palabras: new Set() };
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
       El vocabulario REST: voltear todas abre su pregunta.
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
       DISEÑO: revelar el patrón que se repite (descubrimiento)
       ===================================================== */
    function verPatron(b) {
        const nota = $('[data-patron-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.parentElement.style.display = 'none';
        preguntar('patron', true);
    }

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del OVA original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En una arquitectura de microservicios, ¿qué significa "microservicio"?', opciones: ['Una aplicación completa en un solo servidor', 'Un servicio pequeño con responsabilidad clara que expone una API', 'Una base de datos compartida', 'Un archivo Dockerfile'], correcta: 1, bien: 'Pequeño, responsabilidad clara y con API propia.', mal: 'Piensa en dividir el sistema en piezas pequeñas con una tarea clara.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el objetivo principal de una API REST?', opciones: ['Dibujar diagramas', 'Permitir comunicación entre cliente y servicio usando HTTP', 'Reemplazar la base de datos', 'Eliminar el uso de JSON'], correcta: 1, bien: 'La API REST es el contrato de comunicación por HTTP.', mal: 'La API es la forma en que cliente y servicio se hablan.', objetivo: 'o1' },
        { pregunta: '¿Qué representa un endpoint?', opciones: ['El computador del usuario', 'La ruta URL para acceder a un recurso', 'El lenguaje de programación', 'El sistema operativo'], correcta: 1, bien: 'El endpoint es la ruta del recurso: /v1/productos.', mal: 'Es la dirección donde "vive" el recurso en la URL.', objetivo: 'o2' },
        { pregunta: 'Si quieres consultar la lista de productos, ¿qué método es el más apropiado?', opciones: ['POST', 'GET', 'DELETE', 'PATCH'], correcta: 1, bien: 'Consultar sin modificar → GET.', mal: 'Consultar no cambia nada: piensa en el verbo "obtener".', objetivo: 'o2' },
        { pregunta: '¿Qué código de estado es más común cuando un recurso no existe?', opciones: ['201', '404', '200', '500'], correcta: 1, bien: '404 = recurso no encontrado.', mal: '200 es éxito y 500 es error del servidor. ¿Cuál dice "no está"?', objetivo: 'o2' },
        { pregunta: '¿Qué describe un Dockerfile?', opciones: ['Cómo construir una imagen para ejecutar el servicio', 'Cómo detener contenedores automáticamente', 'Cómo medir CPU', 'Cómo cambiar el navegador'], correcta: 0, bien: 'El Dockerfile es la receta para construir la imagen.', mal: 'Es la receta de construcción de la imagen del servicio.', objetivo: 'o3' },
        { pregunta: 'En REST, ¿qué significa "stateless"?', opciones: ['Que el servidor no responde', 'Que cada petición trae lo necesario y no depende de peticiones anteriores', 'Que solo funciona con GET', 'Que siempre devuelve 500'], correcta: 1, bien: 'Stateless = cada petición es autosuficiente.', mal: '"Sin estado": el servidor no recuerda peticiones anteriores.', objetivo: 'o2' },
        { pregunta: '¿Qué ventaja típica ofrecen los microservicios frente al monolito?', opciones: ['Más simple en coordinación siempre', 'Despliegue independiente por servicio', 'Obliga a una sola base de datos', 'Elimina la necesidad de probar'], correcta: 1, bien: 'Cada servicio se despliega solo: publicas lo que cambió.', mal: 'La gracia es poder desplegar cada pieza por separado.', objetivo: 'o1' },
        { pregunta: '¿Cuál comando se usa para ejecutar un contenedor a partir de una imagen?', opciones: ['docker build', 'docker run', 'docker ps', 'docker logs'], correcta: 1, bien: 'docker run lanza el contenedor desde la imagen.', mal: 'build construye, run ejecuta, ps lista, logs muestra.', objetivo: 'o3' },
        { pregunta: 'En el ejemplo, ¿para qué sirve -p 8080:8000?', opciones: ['Para borrar la imagen', 'Para publicar el puerto del contenedor en el host', 'Para crear un volumen', 'Para cambiar el código'], correcta: 1, bien: '-p host:contenedor publica el puerto hacia afuera.', mal: 'El puerto del contenedor es privado hasta que lo publicas en el host.', objetivo: 'o3' }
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
            'ver-patron': verPatron
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Dominas REST! Diseñas endpoints con el vocabulario correcto.' }
        }
    });
})();
