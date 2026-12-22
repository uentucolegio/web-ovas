/* =========================================================
   OVA API REST · Familia Laboratorio de código
   (Backend, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-api-rest-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,               // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['vocabulario', 'metodos', 'codigos', 'respuesta'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       3.2 VOCABULARIO: recurso, ruta, endpoint
       ===================================================== */
    const VOCAB = [
        { tit: 'Recurso', txt: 'Una <b>«cosa» del mundo real</b> dentro de tu app: usuarios, productos o tareas. Es lo que la API deja consultar o modificar.' },
        { tit: 'Ruta', txt: 'La <b>dirección</b> por la que se llega al recurso, por ejemplo <code>/tareas</code>. Con un identificador hablas de uno concreto: <code>/tareas/5</code>.' },
        { tit: 'Endpoint', txt: 'Aparece cuando combinas una <b>ruta con una intención</b> (un método). <code>GET /tareas</code> pide la lista; <code>POST /tareas</code> crea una tarea: dos endpoints distintos.' }
    ];
    const abiertosV = new Set();
    function verVocab(boton) {
        const v = VOCAB[+boton.dataset.vocab];
        $$('.mar-tags [data-vocab]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-vocab-panel]');
        panel.innerHTML = `<b>${v.tit}.</b> ${v.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosV.add(+boton.dataset.vocab);
        if (abiertosV.size === VOCAB.length) preguntar('vocabulario');
    }

    /* =====================================================
       3.3 MÉTODOS: cuatro fichas tocables
       ===================================================== */
    const abiertosM = new Set();
    function tocarMetodo(boton) {
        boton.classList.add('abierto');
        abiertosM.add(+boton.dataset.m);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosM.size === 4) preguntar('metodos');
    }

    /* =====================================================
       3.4 ESTADOS: seis códigos tocables
       ===================================================== */
    const ESTADOS = [
        { cod: '200', txt: '<b>Todo salió bien.</b> La petición se resolvió y la respuesta trae lo que pediste.' },
        { cod: '201', txt: '<b>Se creó algo.</b> Suele aparecer cuando un POST creó el recurso correctamente.' },
        { cod: '400', txt: '<b>El problema está en lo que enviaste.</b> La petición está mal formada: falta un campo, el JSON está roto…' },
        { cod: '401', txt: '<b>Falta identificarte.</b> Debes iniciar sesión o enviar credenciales válidas. Si ya te identificaste pero no tienes permiso, el código es 403.' },
        { cod: '404', txt: '<b>No existe.</b> Esa ruta o ese recurso no está en el servidor.' },
        { cod: '500', txt: '<b>Falló el servidor.</b> La petición estaba bien, pero algo se rompió del lado del Backend.' }
    ];
    const abiertosE = new Set();
    function verEstado(boton) {
        const s = ESTADOS[+boton.dataset.estado];
        $$('.mar-tags [data-estado]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-estado-panel]');
        panel.innerHTML = `<b>${s.cod}.</b> ${s.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosE.add(+boton.dataset.estado);
        if (abiertosE.size === ESTADOS.length) preguntar('codigos');
    }

    /* =====================================================
       3.5 RESPUESTA: enviar la petición
       ===================================================== */
    function enviarPeticion(boton) {
        const resp = $('[data-respuesta]');
        resp.hidden = false;
        if (MOVIMIENTO) registrar(gsap.from(resp, { opacity: 0, y: 10, duration: .4 }));
        if (!enviarPeticion.hecho) { enviarPeticion.hecho = true; descubrir('respuesta', boton); }
    }

    /* =====================================================
       MISIÓN 3: leer una petición real en Network
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const url = sinTildes($('[data-msg="url"]').value).toLowerCase();
        const status = sinTildes($('[data-msg="status"]').value).toLowerCase();
        const hayUrl = /https?:|www\.|\/[a-z]/.test(url);
        const hayMetodo = /\b(get|post|put|patch|delete|head|options)\b/.test(url);
        const hayStatus = /\b\d{3}\b/.test(status);
        return [
            { req: 'u1', ok: hayUrl, em: hayUrl ? 'sí' : '—', falta: 'anotar la URL de la petición' },
            { req: 'u2', ok: hayMetodo, em: hayMetodo ? 'sí' : '—', falta: 'anotar el método (GET, POST…)' },
            { req: 's1', ok: hayStatus, em: hayStatus ? 'sí' : '—', falta: 'anotar el código de estado (200, 404…)' },
            { req: 's2', ok: !vacio(url) && !vacio(status), em: !vacio(url) && !vacio(status) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'observador', 40, boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya puedes espiar cualquier página en Network y leer qué pide y qué le responden. Copia tus datos y entrégalos.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-api-rest-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="url"]').value, $('[data-msg="status"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="url"]').value = a || ''; $('[data-msg="status"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tus datos.');
    }
    function copiarM3(boton) {
        const texto = `URL y método: ${$('[data-msg="url"]').value.trim()}\nCódigo de estado: ${$('[data-msg="status"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="url"]').select());
        else $('[data-msg="url"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa en la intención (traer, crear, borrar) y en quién falló (cliente o servidor).`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué representa un recurso dentro del diseño de una API REST?',
            opciones: ['Un método HTTP, como GET o POST.', 'Una «cosa» del mundo real dentro de la app, como usuarios, productos o tareas, a la que se llega por una ruta como /tareas.', 'Un código de estado, como 200 o 404.', 'Ninguna'], correcta: 1,
            bien: 'El recurso es la «cosa» (usuarios, productos, tareas) a la que se llega por una ruta.',
            mal: 'Recurso = una «cosa» del mundo real dentro de la app; la ruta es cómo se llega a ella.', objetivo: 'o1' },
        { pregunta: 'Si necesitas crear una tarea nueva en un sistema, ¿cuál es la combinación correcta de método HTTP y endpoint?',
            opciones: ['Método GET en la ruta /tareas.', 'Método POST en la ruta /tareas.', 'Método DELETE en la ruta /tareas/5.', 'Ninguna'], correcta: 1,
            bien: 'Crear es POST sobre la colección: POST /tareas.',
            mal: 'GET pide, DELETE borra; para crear algo nuevo se usa POST sobre la colección.', objetivo: 'o3' },
        { pregunta: 'Un estudiante intenta acceder a una información, pero el servidor responde con un código 404. ¿Qué significa esto?',
            opciones: ['Que la petición fue exitosa y todo salió bien.', 'Que hubo un error interno y el servidor se cayó.', 'Que no existe esa ruta o el recurso solicitado.', 'Ninguna'], correcta: 2,
            bien: '404 = no existe esa ruta o ese recurso.',
            mal: '404 no es un fallo del servidor (eso sería 500): significa «no encontrado».', objetivo: 'o4' },
        { pregunta: '¿Cuál es la función del código de estado 201 en una respuesta de API REST?',
            opciones: ['Indicar que falta identificarse ante el servidor.', 'Confirmar que se ha creado un recurso correctamente.', 'Señalar que el formato del JSON enviado es incorrecto.', 'Ninguna'], correcta: 1,
            bien: '201 = Created: el recurso quedó creado.',
            mal: 'No haberse identificado sería 401 y un JSON mal formado sería 400; 201 confirma una creación.', objetivo: 'o4' },
        { pregunta: 'Estás analizando una petición y ves el endpoint GET /libros/12. ¿Cuál es la intención de esta consulta?',
            opciones: ['Listar todos los libros disponibles en la biblioteca.', 'Borrar el libro que tiene el identificador número 12.', 'Ver la información de un libro específico identificado con el ID 12.', 'Ninguna'], correcta: 2,
            bien: 'GET con identificador en la ruta: pide ese libro en concreto.',
            mal: 'El método es GET (pedir) y la ruta lleva un id: se pide un solo libro.', objetivo: 'o2' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        vocabulario: { p: '¿cuál de estas opciones es un endpoint completo?',
            o: ['<code>/tareas</code>', '<code>GET /tareas</code>', '<code>tareas</code>'], c: 1,
            bien: 'Un endpoint junta la intención (<code>GET</code>) con la ruta (<code>/tareas</code>).',
            mal: 'Ahí falta la intención: un endpoint también dice con qué método se pide la ruta.' },
        metodos: { p: 'solo quieres corregir el título de una tarea que ya existe. ¿Qué método usas?',
            o: ['<code>POST</code>', '<code>PATCH</code>', '<code>GET</code>'], c: 1,
            bien: '<code>PATCH</code> cambia solo los campos que envías.',
            mal: '<code>POST</code> crea y <code>GET</code> solo consulta. Busca el que actualiza una parte.' },
        codigos: { p: 'ya iniciaste sesión y pides una tarea que alguien borró. ¿Qué código llega?',
            o: ['<code>401</code>', '<code>500</code>', '<code>404</code>'], c: 2,
            bien: 'La tarea ya no existe en el servidor: <code>404</code>.',
            mal: '<code>401</code> es que falta identificarte y <code>500</code> que falló el servidor. Aquí el recurso no está.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = COMPRUEBA[id];
        if ($('.comprueba', caja)) return;
        caja.innerHTML = `<div class="m3-caso comprueba"><p>${I('circle-help')} <b>Comprueba:</b> ${q.p}</p>
            <div>${q.o.map((t, i) => `<button type="button" data-resp="${i}">${t}</button>`).join('')}</div><p class="explica"></p></div>`;
        if (MOVIMIENTO) registrar(gsap.from(caja.firstChild, { opacity: 0, y: 10, duration: .35 }));
    }
    function responder(boton) {
        const caso = boton.closest('.comprueba'), id = boton.closest('[data-comprueba]').dataset.comprueba, q = COMPRUEBA[id];
        if (caso.classList.contains('resuelto')) return;
        const ok = +boton.dataset.resp === q.c;
        $$('button', caso).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        $('.explica', caso).innerHTML = ok ? `${I('circle-check')} ${q.bien}` : `${I('circle-help')} ${q.mal} Inténtalo de nuevo.`;
        if (ok) descubrir(id, boton);
    }

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.dataset.vocab !== undefined) return verVocab(b);
        if (b.dataset.m !== undefined) return tocarMetodo(b);
        if (b.dataset.estado !== undefined) return verEstado(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            enviar: enviarPeticion,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya lees peticiones, endpoints y códigos de estado como quien lee un mapa.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
