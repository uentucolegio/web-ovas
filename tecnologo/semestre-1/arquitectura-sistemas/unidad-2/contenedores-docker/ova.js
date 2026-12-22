/* =========================================================
   OVA Contenedores (Docker) · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-contenedores-docker-v1',
        xpMax: 100,
        descubrimientos: ['viaje', 'palabras', 'comandos'],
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
        viaje: { pregunta: 'La API escucha en el 3000 y la ejecutaste con <code>-p 8080:3000</code>. ¿Qué dirección abre el cliente?', opciones: [
            { t: 'localhost:3000', ok: false, r: 'El 3000 es el puerto interno del contenedor. El cliente entra por el puerto del host.' },
            { t: 'localhost:8080', ok: true, r: 'El cliente entra por el 8080 del host y Docker lleva la petición al 3000 del contenedor.' },
            { t: 'localhost:3080', ok: false, r: 'Ese puerto no existe aquí: el orden es host:contenedor, es decir, 8080:3000.' }
        ] },
        palabras: { pregunta: 'Borras el contenedor de la base de datos y los datos siguen ahí. ¿Qué habías usado?', opciones: [
            { t: 'Un volumen', ok: true, r: 'El volumen vive fuera del contenedor y conserva los datos.' },
            { t: 'Un registro', ok: false, r: 'El registro guarda imágenes para compartirlas, no los datos de tu aplicación.' },
            { t: 'Un puerto publicado', ok: false, r: 'El puerto deja entrar peticiones; no guarda información.' }
        ] },
        comandos: { pregunta: 'Quieres ver qué puertos publica un contenedor en marcha. ¿Qué comando usas?', opciones: [
            { t: 'docker logs', ok: false, r: 'docker logs muestra lo que imprimió la aplicación, no los puertos.' },
            { t: 'docker build', ok: false, r: 'docker build construye la imagen a partir del Dockerfile.' },
            { t: 'docker ps', ok: true, r: 'La columna PORTS muestra el mapeo, por ejemplo 0.0.0.0:8080->3000/tcp.' }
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
       Los 4 eslabones del viaje HTTP: marcar todos abre la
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
       El vocabulario Docker: voltear todas abre su pregunta.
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
       TERMINAL SIMULADA: ciclo de vida de un contenedor.
       Cada clic escribe el siguiente comando con su salida;
       al terminar la secuencia aparece la pregunta del
       descubrimiento.
       ===================================================== */
    const PASOS = [
        { cmd: 'docker build -t mi-api:v1 .', out: 'Imagen construida: mi-api:v1 (la receta del Dockerfile, empaquetada)' },
        { cmd: 'docker run -d -p 8080:3000 --name api mi-api:v1', out: 'Contenedor "api" andando: puerto 8080 del host → 3000 del contenedor' },
        { cmd: 'docker ps', out: 'CONTAINER ID   IMAGE       PORTS                   NAMES\na1b2c3d4       mi-api:v1   0.0.0.0:8080->3000/tcp  api' },
        { cmd: 'docker logs api', out: 'API escuchando en el puerto 3000 ✓' },
        { cmd: 'docker stop api', out: 'api — el servicio se detuvo, el contenedor sigue existiendo' },
        { cmd: 'docker rm api', out: 'api — contenedor eliminado. Ciclo de vida completo ✔' }
    ];
    let paso = 0;
    function pasoTerminal(b) {
        const cuerpo = $('[data-terminal-cuerpo]');
        if (!cuerpo || paso >= PASOS.length) return;
        const p = PASOS[paso++];
        cuerpo.insertAdjacentHTML('beforeend', `\n<span class="prompt">$ </span>${p.cmd}\n<span class="salida">${p.out}</span>`);
        cuerpo.scrollTop = cuerpo.scrollHeight;
        const ultima = cuerpo.lastElementChild;
        if (ultima) gsap.fromTo(ultima, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 });
        if (paso >= PASOS.length) {
            b.style.display = 'none';
            preguntar('comandos', true);
        }
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original + 1 del
       recorrido de la petición (objetivo 3, interpretar).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En una arquitectura basada en servicios, ¿cuál es el rol principal de Docker?', opciones: ['Diseñar la lógica de negocio de la API', 'Empaquetar y ejecutar servicios (como una API) de forma consistente en distintos entornos', 'Reemplazar el sistema operativo del servidor', 'Eliminar la necesidad de redes y puertos en el despliegue'], correcta: 1, bien: 'Docker es la capa de despliegue: mismo paquete, mismo comportamiento.', mal: 'Docker no escribe la lógica: empaqueta y ejecuta el servicio igual en todas partes.', objetivo: 'o1' },
        { pregunta: '¿Qué es un Dockerfile?', opciones: ['Un reporte de estadísticas de consumo del contenedor', 'Un registro donde se guardan imágenes en Internet', 'Un archivo con instrucciones para construir una imagen de una aplicación', 'Un comando para detener contenedores automáticamente'], correcta: 2, bien: 'El Dockerfile es la receta que construye la imagen.', mal: 'Es un archivo con la receta de construcción, no un comando ni un reporte.', objetivo: 'o2' },
        { pregunta: '¿Cuál afirmación describe mejor la diferencia entre imagen y contenedor?', opciones: ['La imagen es el proceso en ejecución; el contenedor es la plantilla', 'La imagen es la plantilla; el contenedor es la instancia en ejecución', 'La imagen solo existe en la nube; el contenedor solo existe en Linux', 'No hay diferencia; son sinónimos'], correcta: 1, bien: 'Imagen = plantilla; contenedor = la plantilla andando.', mal: 'Piensa en plano de casa vs. casa habitada: ¿cuál es cuál?', objetivo: 'o2' },
        { pregunta: '¿Cuál es el propósito principal de un volumen en Docker?', opciones: ['Acelerar la descarga de imágenes', 'Guardar datos de forma persistente fuera del contenedor', 'Cambiar el sistema operativo del host', 'Publicar puertos automáticamente'], correcta: 1, bien: 'El volumen guarda los datos que deben sobrevivir al contenedor.', mal: 'El contenedor es desechable; ¿dónde van los datos que importan?', objetivo: 'o2' },
        { pregunta: '¿Qué hace -p 8080:3000 en docker run?', opciones: ['Cambia el nombre del contenedor a 8080', 'Publica el puerto 3000 del contenedor en el 8080 del host', 'Crea un volumen llamado 8080', 'Limita el uso de CPU al 30%'], correcta: 1, bien: '-p host:contenedor → el 8080 del host apunta al 3000 del contenedor.', mal: 'El orden es host:contenedor — primero el puerto que ves tú.', objetivo: 'o4' },
        { pregunta: 'Un cliente pide http://localhost:8080/productos y la API responde. ¿Cómo viajó la petición?', opciones: ['Cliente → puerto 8080 del host → puerto 3000 del contenedor → API', 'Cliente → contenedor directo sin pasar por el host', 'Cliente → Dockerfile → imagen → API', 'Cliente → volumen → API'], correcta: 0, bien: 'El host publica 8080 hacia el 3000 del contenedor: por ahí entra la petición.', mal: 'Recuerda la publicación de puertos: ¿por dónde entra la petición al contenedor?', objetivo: 'o3' }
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
            'paso-terminal': pasoTerminal
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Manejas el ciclo de vida completo! Docker ya no es magia.' }
        }
    });
})();
