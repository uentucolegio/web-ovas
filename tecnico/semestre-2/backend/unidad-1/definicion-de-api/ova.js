/* =========================================================
   OVA Definición de API · Familia Laboratorio de código
   (Backend, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-definicion-de-api-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                        // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['acciones', 'peticion', 'palabras', 'arquitecturas'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, completarMision, retro, registrar, estado } = ova;

    /* ---------- Preguntas que abren los descubrimientos de exploración ---------- */
    const PREGUNTAS = {
        acciones: { p: 'En tu perfil cambias tu número de celular. ¿Qué acción pide la app?',
            ops: [ ['Actualizar'], ['Enviar', 'Enviar crea información nueva; tu perfil ya existía.'], ['Consultar', 'Consultar solo trae información, no la cambia.']],
            bien: 'El dato ya existía: la app pide cambiarlo.' },
        palabras: { p: 'Una app de buses pregunta cuánto falta y el sistema contesta «5 minutos». ¿Qué es ese «5 minutos»?',
            ops: [ ['La respuesta'], ['La petición', 'La petición fue la pregunta de la app.'], ['El cliente', 'El cliente es quien pide: la app.']],
            bien: 'Es lo que el servidor devuelve después de la petición.' },
        arquitecturas: { p: 'Tres cajas de un supermercado consultan los precios en un mismo equipo central. ¿Qué arquitectura es?',
            ops: [ ['Cliente-Servidor'], ['Monolítica', 'En una monolítica todo va en un solo programa; aquí varios equipos le piden datos a otro.'], ['SOA', 'SOA une sistemas distintos con contratos; aquí todas las cajas usan el mismo.']],
            bien: 'Las cajas son los clientes y el equipo central, el servidor.' }
    };

    /* ---------- Comprobación tras explorar ----------
       Abrir o tocar no da XP: al explorarlo todo aparece una pregunta corta en la misma lámina
       y el descubrimiento se gana al responder bien. En el HTML va un
       <div class="comprueba" data-comprueba="id" aria-live="polite" hidden></div>.
       PREGUNTAS[id] = { p, ops: [[correcta], [otra, pista], …], bien } */
    const descubrir = (id, origen) => {
        const q = PREGUNTAS[id], caja = $(`[data-comprueba="${id}"]`);
        if (!q || !caja) return ova.descubrir(id, origen);
        if (ova.estado.descubrimientos[id] || !caja.hidden) return;
        caja.innerHTML = `<p><b>Compruébalo:</b> ${q.p}</p><div class="comprueba-ops"></div><p class="retro"></p>`;
        const r = $('.retro', caja);
        let listo = false;
        ova.mezclar(q.ops.map(([texto, pista]) => ({ texto, pista }))).forEach(o => {
            const b = document.createElement('button');
            b.type = 'button'; b.className = 'chip-btn'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                if (listo) return;
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                listo = !o.pista;
                b.classList.add(listo ? 'ok' : 'mal');
                r.className = 'retro ' + (listo ? 'ok' : 'mal');
                r.innerHTML = listo ? `¡Correcto! ${q.bien}` : `Todavía no. ${o.pista} Intenta otra vez.`;
                if (listo) { $$('button', caja).forEach(x => x.setAttribute('aria-disabled', 'true')); ova.descubrir(id, b); }
            });
            $('.comprueba-ops', caja).appendChild(b);
        });
        caja.hidden = false;
        gsap.fromTo(caja, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
        if (ova.MOVIL) caja.scrollIntoView({ block: 'nearest' });
    };

    /* =====================================================
       3.2 ACCIONES: cuatro fichas tocables
       ===================================================== */
    const abiertosA = new Set();
    function tocarAccion(boton) {
        boton.classList.add('abierto');
        abiertosA.add(+boton.dataset.a);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosA.size === 4) descubrir('acciones', boton);
    }

    /* =====================================================
       3.3 SIMULADOR: pedir el clima
       ===================================================== */
    function pedirClima(boton) {
        const salida = $('[data-clima-salida]');
        salida.innerHTML = '<em>Enviando petición…</em>';
        setTimeout(() => {
            salida.innerHTML = '<b>28 °C, nublado.</b> El servidor respondió. La app solo muestra el resultado.';
            if (MOVIMIENTO) registrar(gsap.from(salida, { opacity: 0, y: 8, duration: .35 }));
        }, 700);
        if (!pedirClima.hecho) { pedirClima.hecho = true; descubrir('peticion', boton); }
    }

    /* =====================================================
       3.4 PALABRAS: cliente, servidor, petición, respuesta
       ===================================================== */
    const PALABRAS = [
        { tit: 'Cliente', txt: '<b>El que pide.</b> Por ejemplo, el navegador o la app móvil: es quien inicia la conversación pidiendo datos o acciones.' },
        { tit: 'Servidor', txt: '<b>El que responde.</b> Tu Backend: recibe la petición, hace el trabajo (consultar, guardar, calcular) y devuelve el resultado.' },
        { tit: 'Petición', txt: '<b>El mensaje que envías para pedir algo.</b> Lleva la intención: qué dato quieres o qué acción quieres que ocurra.' },
        { tit: 'Respuesta', txt: '<b>Lo que recibes de vuelta.</b> Puede ser la información pedida, una confirmación o un aviso de que algo falló.' }
    ];
    const abiertasP = new Set();
    function verPalabra(boton) {
        const p = PALABRAS[+boton.dataset.palabra];
        $$('.mar-tags [data-palabra]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-palabra-panel]');
        panel.innerHTML = `<b>${p.tit}.</b> ${p.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertasP.add(+boton.dataset.palabra);
        if (abiertasP.size === PALABRAS.length) descubrir('palabras', boton);
    }

    /* =====================================================
       3.5 ARQUITECTURAS: cuatro fichas tocables
       ===================================================== */
    const abiertasQ = new Set();
    function tocarArquitectura(boton) {
        boton.classList.add('abierto');
        abiertasQ.add(+boton.dataset.q);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertasQ.size === 4) descubrir('arquitecturas', boton);
    }

    /* =====================================================
       MISIÓN 3: ejemplo propio con lista de control
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    const CLIENTE = /cliente|\bapps?\b|aplicacion|navegador|usuario|movil|celular|frontend|(pagina|sitio|portal) web|\bla web\b/;
    const SERVIDOR = /servidor|server|backend|\bapis?\b|sistema|base de datos/;
    const PETICION = /\bpid(o|e|es|en|a|as|an|io|ieron|iendo)\b|\bped(i|ir|imos|ido)\b|solicit|consult|\benvi(o|a|as|an|ar|amos)\b|petici|requier|necesit|\bquier|\bbusc|\bpregunt/;
    const RESPUESTA = /recib|respon|respuest|devuel|devolv|muestr|obtien|obten|retorn|regres|entreg|\blleg|\bmanda|\btrae|\bme da\b|\b(me|le) dice|contest|resultado (es|son)|marcador es/;
    const soloLetras = s => s.replace(/^ej\.?:?\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const esEjemplo = (k, t) => soloLetras(t) === soloLetras(sinTildes($(`[data-msg="${k}"]`).placeholder).toLowerCase());
    function medirM3() {
        const papeles = sinTildes($('[data-msg="papeles"]').value).toLowerCase();
        const datos = sinTildes($('[data-msg="datos"]').value).toLowerCase();
        // Copiar el ejemplo tal cual no cuenta: hay que escribir uno propio
        const copiaP = esEjemplo('papeles', papeles), copiaD = esEjemplo('datos', datos);
        const tieneCliente = !copiaP && CLIENTE.test(papeles);
        const tieneServidor = !copiaP && SERVIDOR.test(papeles);
        const tienePeticion = !copiaD && PETICION.test(datos);
        const tieneRespuesta = !copiaD && RESPUESTA.test(datos);
        return [
            { req: 'c1', ok: tieneCliente, em: tieneCliente ? 'sí' : '—', falta: 'nombrar al cliente (quién pide)' },
            { req: 'c2', ok: tieneServidor, em: tieneServidor ? 'sí' : '—', falta: 'nombrar al servidor (quién responde)' },
            { req: 'd1', ok: tienePeticion, em: tienePeticion ? 'sí' : '—', falta: 'indicar qué dato se pide' },
            { req: 'd2', ok: tieneRespuesta, em: tieneRespuesta ? 'sí' : '—', falta: 'indicar qué se recibe de vuelta' }
        ];
    }
    function pintarControl() {
        medirM3().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const res = medirM3();
        pintarControl();
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision('m3', 'redactor', 40, boton);
            retro('m3', true, nueva ? '¡Perfecto! Cliente, servidor, petición y respuesta: tu ejemplo ya cuenta una conversación de API completa. Copia tus textos y entrégalos.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            const copia = ['papeles', 'datos'].some(k => esEjemplo(k, sinTildes($(`[data-msg="${k}"]`).value).toLowerCase()));
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.' + (copia ? ' Escribe tu propio ejemplo: el de la muestra no cuenta.' : ''));
        }
    }
    const CLAVE_TEXTO = 'ova-definicion-de-api-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="papeles"]').value, $('[data-msg="datos"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="papeles"]').value = a || ''; $('[data-msg="datos"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tus textos.');
    }
    function copiarM3(boton) {
        const texto = `Cliente y servidor: ${$('[data-msg="papeles"]').value.trim()}\nPetición y respuesta: ${$('[data-msg="datos"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="papeles"]').select());
        else $('[data-msg="papeles"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: ${caso.closest('[data-mision-casos="m2"]') ? 'fíjate en cuántos equipos hay, dónde están los datos y qué cambia seguido' : 'piensa quién pide el dato y quién lo tiene guardado'}.`;
    }

    /* =====================================================
       EVALUACIÓN: seis preguntas; una sola de arquitecturas.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La app del clima envía GET /clima?ciudad=monteria. ¿Quién es el cliente y qué pide?',
            opciones: ['El cliente es la app y pide el clima de Montería', 'El cliente es el servidor y pide la ciudad', 'El cliente es Montería y pide una app', 'El cliente es la base de datos y pide el clima'], correcta: 0,
            bien: '¡Correcto! El cliente es quien inicia la conversación: la app pide el clima de una ciudad.',
            mal: 'Busca quién hace la pregunta: ese es el cliente.', objetivo: 'o3' },
        { pregunta: 'Después de esa petición llega { "temp": "28°C", "estado": "nublado" }. ¿Qué es y quién lo envía?',
            opciones: ['Otra petición, y la envía la app', 'La respuesta, y la envía el servidor', 'La respuesta, y la envía el usuario', 'El código de la app, y lo envía el navegador'], correcta: 1,
            bien: '¡Correcto! El servidor recibe la petición, busca el dato y devuelve la respuesta.',
            mal: 'La app preguntó primero. Piensa quién contesta y cómo se llama ese mensaje.', objetivo: 'o3' },
        { pregunta: 'En una red social publicas un comentario nuevo. ¿Qué le pide la app a la API?',
            opciones: ['Consultar un comentario', 'Eliminar un comentario', 'Enviar el comentario para guardarlo', 'Calcular el comentario en tu teléfono'], correcta: 2,
            bien: '¡Correcto! Es información nueva: la app la envía y el servidor la guarda.',
            mal: 'El comentario no existía antes: hay que guardarlo.', objetivo: 'o3' },
        { pregunta: 'Un colegio quiere que el sistema de matrículas le entregue datos al de la biblioteca. ¿Para qué sirve una API entre los dos?',
            opciones: ['Para que un sistema reemplace al otro', 'Para que se comuniquen con reglas claras, sin conocer cómo está hecho el otro por dentro', 'Para que las dos pantallas se vean iguales', 'Para que cada uno guarde su propia copia y no vuelvan a comunicarse'], correcta: 1,
            bien: '¡Correcto! La API es el acuerdo: dice qué se puede pedir y qué se recibe, como el pedido del restaurante.',
            mal: 'Recuerda el restaurante: pides de una forma clara y no entras a la cocina.', objetivo: 'o2' },
        { pregunta: 'Una empresa quiere unir su inventario antiguo, su contabilidad y sus ventas mediante contratos claros. ¿Qué arquitectura le conviene?',
            opciones: ['Monolítica', 'Multicapa', 'SOA (Orientada a Servicios)', 'Cliente-Servidor'], correcta: 2,
            bien: '¡Excelente! SOA destaca por permitir que diferentes sistemas se integren mediante «contratos» o interfaces claras (APIs) sin duplicar información.',
            mal: 'Integrar sistemas distintos con contratos claros, sin duplicar datos, es el sello de una de las cuatro arquitecturas.', objetivo: 'o2' },
        { pregunta: 'El campus quiere que su app móvil y su portal web usen los mismos datos de notas sin duplicar la lógica de negocio. ¿Qué componente expone esa lógica como un contrato reutilizable?',
            opciones: ['Una hoja de cálculo compartida', 'Una API (Interfaz de Programación de Aplicaciones)', 'Un archivo HTML estático', 'Una copia de la base de datos en cada app'], correcta: 1,
            bien: '¡Exacto! Una API expone la lógica y los datos como un contrato claro que distintos clientes (app móvil y portal web) usan sin duplicar el negocio.',
            mal: 'Busca algo que varios clientes puedan usar a la vez sin copiar la lógica ni los datos.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.a !== undefined) return tocarAccion(b);
        if (b.dataset.palabra !== undefined) return verPalabra(b);
        if (b.dataset.q !== undefined) return tocarArquitectura(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            clima: pedirClima,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya distingues quién pide, quién responde y cómo se organizan los sistemas.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
