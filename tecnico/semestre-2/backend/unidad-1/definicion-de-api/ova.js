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
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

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
            salida.innerHTML = '<b>28 °C, nublado</b> — el servidor respondió. La app solo muestra el resultado.';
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
    function medirM3() {
        const papeles = sinTildes($('[data-msg="papeles"]').value).toLowerCase();
        const datos = sinTildes($('[data-msg="datos"]').value).toLowerCase();
        const tieneCliente = /cliente|app|aplicacion|navegador|usuario|movil|web|frontend/.test(papeles);
        const tieneServidor = /servidor|server|backend|api|sistema|base de datos/.test(papeles);
        const tienePeticion = /pide|pidi|solicit|consulta|envi|petici|requier|necesit/.test(datos);
        const tieneRespuesta = /recib|respon|devuel|muestra|resultado|marcador|obtiene|retorna|entreg/.test(datos);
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
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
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
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa quién pide el dato y quién lo tiene guardado.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Caso: Cafetería del campus (2 usuarios, 1 computador, sin acceso externo).',
            opciones: ['Arquitectura SOA', 'Arquitectura Monolítica', 'Arquitectura Cliente-Servidor', 'Ninguna'], correcta: 1,
            bien: '¡Excelente! Es ideal por su sencillez inicial y despliegue rápido cuando hay pocos usuarios y cambios poco frecuentes.',
            mal: 'Con tan pocos usuarios y un solo computador no hace falta separar: la opción más sencilla es la monolítica.', objetivo: 'o2' },
        { pregunta: 'Caso: Turnos para ventanilla (3 puntos de atención, mismo edificio, base de datos central).',
            opciones: ['Arquitectura Monolítica', 'Arquitectura SOA', 'Arquitectura Cliente-Servidor', 'Ninguna'], correcta: 2,
            bien: '¡Correcto! Varios puntos de atención consultando una base de datos central es el caso típico de cliente-servidor.',
            mal: 'Piensa en quién guarda los datos: tres clientes consultando un servidor central.', objetivo: 'o3' },
        { pregunta: 'Caso: Portal institucional (módulos de admisiones, biblioteca y bienestar que evolucionan a ritmos distintos).',
            opciones: ['Arquitectura Monolítica', 'Arquitectura Multicapa', 'Arquitectura Cliente-Servidor', 'Ninguna'], correcta: 1,
            bien: '¡Excelente! Al organizar el sistema por responsabilidades (presentación, negocio, datos), los cambios en una capa o módulo impactan menos a las otras.',
            mal: 'Cuando los módulos evolucionan a ritmos distintos conviene separar por capas de responsabilidad.', objetivo: 'o2' },
        { pregunta: 'Caso: Integración de sistemas legacy (unificar inventario antiguo, contabilidad y ventas con contratos claros).',
            opciones: ['Arquitectura Multicapa', 'Arquitectura Cliente-Servidor', 'Arquitectura SOA (Orientada a Servicios)', 'Ninguna'], correcta: 2,
            bien: 'C es correcta → ¡Excelente! SOA destaca por permitir que diferentes sistemas se integren mediante "contratos" o interfaces claras (APIs) sin duplicar información.',
            mal: 'Integrar sistemas distintos con contratos claros, sin duplicar datos, es el sello de SOA.', objetivo: 'o2' },
        { pregunta: 'Caso: El campus quiere que su app móvil y su portal web usen los mismos datos de notas sin duplicar la lógica de negocio. ¿Qué componente expone esa lógica como un contrato reutilizable entre sistemas?',
            opciones: ['Una hoja de cálculo compartida', 'Una API (Interfaz de Programación de Aplicaciones)', 'Un archivo HTML estático', 'Ninguna'], correcta: 1,
            bien: '¡Exacto! Una API expone la lógica y los datos como un contrato claro (endpoints) que distintos clientes (app móvil y portal web) consumen sin duplicar el negocio.',
            mal: 'Un contrato reutilizable que distintos clientes consumen sin duplicar la lógica: eso es una API.', objetivo: 'o1' }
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
