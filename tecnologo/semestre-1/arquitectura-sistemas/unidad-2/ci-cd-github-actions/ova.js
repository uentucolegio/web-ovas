/* =========================================================
   OVA CI/CD con GitHub Actions · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ci-cd-github-actions-v1',
        xpMax: 90,
        descubrimientos: ['linea', 'palabras', 'entrega'],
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
        linea: { pregunta: 'Una prueba falla después de tu push. ¿En qué eslabón se detiene el cambio?', opciones: [
            { t: 'Push o PR', ok: false, r: 'El push ya ocurrió: fue el evento que arrancó el workflow.' },
            { t: 'Validaciones', ok: true, r: 'CI marca el cambio en rojo y no se genera el artefacto para publicar.' },
            { t: 'Ambiente', ok: false, r: 'Al ambiente solo llega un cambio que ya pasó las validaciones.' }
        ] },
        palabras: { pregunta: 'El workflow necesita la clave del servidor para desplegar. ¿Dónde la guardas?', opciones: [
            { t: 'En un artefacto', ok: false, r: 'El artefacto es un archivo que produce el pipeline y otras personas pueden descargarlo.' },
            { t: 'En un step del YAML', ok: false, r: 'El YAML está en el repositorio: cualquiera que lo lea vería la clave.' },
            { t: 'En un secret', ok: true, r: 'GitHub guarda el dato cifrado y el workflow lo usa sin escribirlo en el código.' }
        ] },
        entrega: { pregunta: 'Cada versión queda lista, pero una persona aprueba antes de publicarla en producción. ¿Qué práctica es?', opciones: [
            { t: 'Entrega continua', ok: true, r: 'La versión siempre está lista y la publicación espera una aprobación.' },
            { t: 'Despliegue continuo', ok: false, r: 'En el despliegue continuo nadie aprueba a mano: se publica al pasar las pruebas.' },
            { t: 'Integración continua', ok: false, r: 'La integración continua valida el cambio, pero no lo lleva a producción.' }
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
       Los 5 eslabones del pipeline: marcar todos abre la
       pregunta del descubrimiento.
       ===================================================== */
    const vistos = { linea: new Set(), palabras: new Set() };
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
       El vocabulario del pipeline: voltear todas abre su pregunta.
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
       CD: revelar la diferencia entre entrega y despliegue
       continuo (descubrimiento)
       ===================================================== */
    function verCd(b) {
        const nota = $('[data-cd-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.parentElement.style.display = 'none';
        preguntar('entrega', true);
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original + 1 sobre
       configurar el workflow (objetivo 4).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En una arquitectura basada en servicios, CI sirve principalmente para:', opciones: ['Ejecutar el servicio en producción sin permisos', 'Validar automáticamente cambios (pruebas/lint/build) cada vez que se integra código', 'Reemplazar el repositorio de GitHub por Docker', 'Guardar secrets en el código para desplegar más rápido'], correcta: 1, bien: 'CI = validar cada cambio integrado: tests, lint, build.', mal: 'La "I" es de integración: cada vez que entra código, se valida.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia más clara entre CI y CD?', opciones: ['CI crea contenedores; CD escribe APIs', 'CI valida y construye; CD entrega o despliega cambios de forma controlada', 'CI solo se usa en producción; CD solo en desarrollo', 'No hay diferencia, son lo mismo'], correcta: 1, bien: 'CI valida → CD entrega/despliega lo validado.', mal: 'Piensa en la línea: primero se valida (CI), luego se entrega (CD).', objetivo: 'o2' },
        { pregunta: 'En GitHub Actions, un "trigger" es:', opciones: ['El archivo Dockerfile del servicio', 'El evento que inicia el workflow (push, pull_request, manual)', 'El servidor donde corre la base de datos', 'El comando para detener un contenedor'], correcta: 1, bien: 'Trigger = el evento que dispara todo: push, pull_request…', mal: 'Trigger = gatillo: el evento que lo arranca.', objetivo: 'o3' },
        { pregunta: '¿Qué es un "runner" en GitHub Actions?', opciones: ['Un usuario que aprueba el PR', 'La máquina que ejecuta los jobs del workflow (por ejemplo, ubuntu-latest)', 'Un repositorio donde se guardan imágenes', 'Un endpoint de la API'], correcta: 1, bien: 'El runner es la máquina que corre los jobs.', mal: 'Es quien "corre" el trabajo: la máquina ejecutora.', objetivo: 'o3' },
        { pregunta: '¿Cuál de estas prácticas protege mejor un despliegue a producción?', opciones: ['Guardar credenciales en un archivo del repositorio', 'Ejecutar CD sin validaciones', 'Usar secrets y ambientes con aprobaciones (staging/prod)', 'Hacer todo manual sin revisar logs'], correcta: 2, bien: 'Secrets en GitHub + aprobaciones por ambiente = despliegue controlado.', mal: 'Producción se protege con credenciales bien guardadas y control de quién aprueba.', objetivo: 'o1' },
        { pregunta: 'En el workflow de una API en Node.js, ¿qué línea instala las dependencias?', opciones: ['uses: actions/checkout@v7', 'runs-on: ubuntu-latest', 'run: npm ci', 'on: push'], correcta: 2, bien: 'npm ci instala las dependencias exactas que registra package-lock.json.', mal: 'checkout descarga el código, runs-on elige la máquina y on define el evento. ¿Cuál ejecuta un comando de npm?', objetivo: 'o4' }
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
            'ver-cd': verCd
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Dominas el pipeline! Tu código viaja con validación propia.' }
        }
    });
})();
