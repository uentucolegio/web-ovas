/* =========================================================
   OVA Fundamentos de arquitectura de sistemas · Familia Sala
   El motor común (comun/motor.js) se encarga de la navegación,
   el modo celular, el progreso, las insignias, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-arquitectura-sistemas-v1',
        xpMax: 80,
        descubrimientos: ['conceptos', 'estilos', 'soa'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { MOVIL, $, $$, I, descubrir, registrar } = ova;

    // Preguntas de comprobación de los descubrimientos: la primera opción es la correcta (se mezclan al mostrarlas)
    const PREGUNTAS = {
        conceptos: { pregunta: 'Cambias el módulo de pagos y tienes que corregir también inventario, ventas y reportes. ¿Qué problema tiene el sistema?', opciones: ['Alto acoplamiento', 'Alta cohesión', 'Bajo acoplamiento'], bien: 'Los módulos dependen demasiado unos de otros. Con bajo acoplamiento, el cambio se queda en pagos.', mal: '¿Qué concepto mide cuánto depende un componente de otro?' },
        estilos: { pregunta: 'En un diagrama ves tres bloques apilados: pantallas, reglas y acceso a la base de datos. Cada uno habla solo con su vecino. ¿Qué arquitectura es?', opciones: ['Multicapa', 'Monolítica', 'SOA'], bien: 'Las capas apiladas de presentación, negocio y datos son la pista de la multicapa.', mal: 'Cuenta las cajas y mira cómo están colocadas: ¿una sola, apiladas o independientes?' },
        soa: { pregunta: 'Un cliente cambia su teléfono. Con el servicio de clientes compartido, ¿dónde se actualiza?', opciones: ['Una sola vez, en el servicio de clientes', 'En inventario, facturación y atención, por separado', 'Solo en el sistema de facturación'], bien: 'Todos los sistemas consultan el mismo servicio, así que el dato no se duplica.', mal: 'Mira el diagrama: ¿cuántos lugares guardan los datos del cliente?' }
    };

    // Comprobación breve: explorar no da XP. Al terminar de explorar aparece en la misma lámina
    // la pregunta PREGUNTAS[id]; responderla bien da el descubrimiento (se puede reintentar).
    function comprobar(id, origen) {
        const q = PREGUNTAS[id], lamina = origen && origen.closest('section');
        if (!q || !lamina || ova.estado.descubrimientos[id] || $(`[data-comprueba="${id}"]`)) return;
        const caja = document.createElement('div');
        caja.className = 'comprueba'; caja.dataset.comprueba = id;
        caja.innerHTML = `<button type="button" class="btn btn-alerta comprueba-abrir" aria-expanded="${MOVIL}" aria-controls="comprueba-${id}">${I('search')} Responde y gana 10 XP</button>
            <div class="comprueba-panel" id="comprueba-${id}" role="group" aria-label="Pregunta de comprobación"${MOVIL ? '' : ' hidden'}>
                <p class="comprueba-pregunta">${q.pregunta}</p>
                <div class="comprueba-opciones"></div>
                <p class="retro" aria-live="polite"></p>
            </div>
            <span class="comprueba-aviso" role="status"></span>`;
        const abrir = $('.comprueba-abrir', caja), panel = $('.comprueba-panel', caja), r = $('.retro', caja), ops = $('.comprueba-opciones', caja);
        abrir.addEventListener('click', () => { panel.hidden = !panel.hidden; abrir.setAttribute('aria-expanded', String(!panel.hidden)); });
        ova.mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 }))).forEach(o => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                $$('button', ops).forEach(x => x.classList.remove('mal'));
                b.classList.add(o.ok ? 'ok' : 'mal');
                r.className = 'retro ' + (o.ok ? 'ok' : 'mal'); r.innerHTML = o.ok ? q.bien : q.mal + ' Inténtalo de nuevo.';
                if (!o.ok) return;
                descubrir(id, b);
                const listo = document.createElement('button'); listo.type = 'button'; listo.className = 'btn'; listo.textContent = 'Listo';
                listo.addEventListener('click', () => caja.remove());
                $$('button', ops).forEach(x => { x.disabled = true; }); abrir.hidden = true;
                panel.appendChild(listo); listo.focus({ preventScroll: true });
            });
            ops.appendChild(b);
        });
        lamina.appendChild(caja);
        gsap.from(abrir, { scale: .7, duration: .5, ease: 'back.out(2.5)', clearProps: 'transform' });
        setTimeout(() => { $('.comprueba-aviso', caja).textContent = 'Ya puedes responder la pregunta de esta lámina para ganar 10 XP.'; }, 100);
    }

    /* =====================================================
       TARJETAS VOLTEABLES (atajos)
       Cuando se voltean todas las de un grupo aparece su
       pregunta: conceptos (5) o estilos (4).
       ===================================================== */
    const vistos = { conceptos: new Set(), estilos: new Set() };
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.add('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        const grupo = b.closest('[data-atajos]');
        if (!grupo) return;
        const id = grupo.dataset.atajos;
        vistos[id].add(b);
        if (vistos[id].size === $$('[data-atajo]', grupo).length) comprobar(id, b);
    }

    /* =====================================================
       SOA: revelar por qué conviene (y luego su pregunta)
       ===================================================== */
    function verSoa(b) {
        const nota = $('[data-soa-nota]');
        nota.hidden = false;
        gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        b.disabled = true;
        comprobar('soa', b);
    }

    /* =====================================================
       EVALUACIÓN: preguntas del OVA original + una de
       escenario para el objetivo 3 (identificar por caso).
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué define fundamentalmente la arquitectura de un sistema de información?', opciones: ['La elección del lenguaje de programación y el diseño de los colores', 'El proceso de instalación del software en los equipos', 'Las decisiones de alto nivel sobre cómo se organiza el software, se comunican sus partes y se gestionan los datos', 'El dibujo de cajas y flechas que se entrega al cliente'], correcta: 2, bien: 'La arquitectura son las decisiones de alto nivel: organización, comunicación y datos.', mal: 'Piensa en el "plano" del sistema, no en la tecnología concreta.', objetivo: 'o1' },
        { pregunta: 'En el diseño de componentes, ¿cuál es la combinación ideal para que un sistema sea fácil de cambiar y mantener?', opciones: ['Alto acoplamiento y baja cohesión', 'Bajo acoplamiento y alta cohesión', 'Alto acoplamiento y alta cohesión', 'Bajo acoplamiento y baja cohesión'], correcta: 1, bien: 'Menos dependencias entre partes + responsabilidades bien juntas = cambios más fáciles.', mal: 'Recuerda: quieres que cada pieza dependa poco de las demás y que haga una sola cosa.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la principal limitación de una arquitectura monolítica cuando el sistema necesita crecer significativamente?', opciones: ['No permite realizar pruebas ni depurar el código', 'Requiere una conexión a internet permanente', 'Escalar implica replicar toda la aplicación completa, aunque solo una parte necesite más recursos', 'Es imposible empaquetarla en una sola unidad'], correcta: 2, bien: 'Al ser una sola unidad, para escalar debes duplicarla entera.', mal: 'Piensa en qué pasa cuando solo UNA parte del monolito necesita más capacidad.', objetivo: 'o2' },
        { pregunta: 'En la arquitectura cliente-servidor, ¿cuál es la responsabilidad primordial del cliente?', opciones: ['Gestionar las reglas de negocio y el acceso a datos', 'Responder a las solicitudes del servidor central', 'Encargarse de la presentación, la interfaz y la interacción con el usuario', 'Centralizar la base de datos para todos los nodos'], correcta: 2, bien: 'El cliente pide y muestra; el servidor procesa y guarda.', mal: 'Pregúntate quién habla directamente con la persona usuaria.', objetivo: 'o2' },
        { pregunta: 'Un sistema académico valida que una nota esté entre 0.0 y 5.0 antes de guardarla. ¿En qué capa ocurre esa validación?', opciones: ['Capa de presentación', 'Capa de datos', 'Capa de negocio', 'Capa de persistencia'], correcta: 2, bien: 'Las reglas del negocio (rangos, permisos, cálculos) viven en la capa de negocio.', mal: 'La pantalla solo muestra y la base de datos solo guarda. ¿Dónde van las reglas?', objetivo: 'o2' },
        { pregunta: '¿Qué se entiende por "contrato" o "interfaz" dentro del paradigma SOA?', opciones: ['La forma acordada (como una API) para que los servicios se comuniquen entre sí', 'El documento legal que firman el proveedor y el cliente', 'El código fuente interno de cada módulo', 'La base de datos única compartida por los servicios'], correcta: 0, bien: 'En SOA los servicios se hablan por contratos definidos, como una API.', mal: 'No es un papel legal ni el código interno: es la forma acordada de comunicarse.', objetivo: 'o2' },
        { pregunta: 'Para una cafetería pequeña que solo usarán 2 personas en un computador, sin acceso externo, la arquitectura más adecuada es:', opciones: ['SOA, para futuras integraciones', 'Monolítica, por su sencillez inicial y despliegue rápido', 'Multicapa distribuida en la nube, para alta disponibilidad', 'Cliente-Servidor con múltiples servidores de respaldo'], correcta: 1, bien: 'Pocos usuarios, un solo equipo y sin integraciones: la simpleza gana.', mal: 'Piensa en el tamaño real del problema: ¿necesita varias piezas o una sola basta?', objetivo: 'o3' },
        { pregunta: '¿Cuál arquitectura permite que un servicio (como "pagos" o "notificaciones") sea consumido por diferentes sistemas sin duplicar información?', opciones: ['Monolítica', 'Cliente-Servidor', 'SOA (Orientada a Servicios)', 'Multicapa simple'], correcta: 2, bien: 'SOA expone servicios reutilizables con contratos para varios sistemas.', mal: 'Busca la arquitectura que se organiza alrededor de servicios compartidos.', objetivo: 'o2' },
        { pregunta: 'Una empresa ya tiene un inventario antiguo y un ERP, y quiere un nuevo sistema de ventas que consulte clientes y productos sin duplicar datos, con contratos claros. ¿Qué arquitectura conviene?', opciones: ['Monolítica, para desplegar más rápido', 'SOA, porque integra sistemas existentes por contratos de servicio', 'Cliente-Servidor de un solo servidor', 'Multicapa sin interfaces externas'], correcta: 1, bien: 'Integrar sistemas distintos sin duplicar datos es el caso típico de SOA.', mal: 'La pista clave: hay varios sistemas que deben hablarse con reglas claras.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        const atajo = b.closest('[data-atajo]');
        if (atajo) voltear(atajo);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        },
        acciones: {
            'ver-soa': verSoa
        },
        alClic,
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Dominas los fundamentos! Ya lees arquitecturas como un arquitecto.' }
        }
    });
})();
