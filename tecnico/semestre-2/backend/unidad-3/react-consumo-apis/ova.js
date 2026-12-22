/* =========================================================
   OVA Consumo de APIs desde React · Familia Laboratorio de
   código (Backend, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-react-consumo-apis-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                         // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['flujo', 'metodos', 'estados', 'codigos'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       3.1 Los cinco pasos del flujo (tocables)
       ===================================================== */
    const abiertosFl = new Set();
    function tocarPaso(boton) {
        boton.classList.add('abierto');
        abiertosFl.add(+boton.dataset.fl);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosFl.size === 5) preguntar('flujo');
    }

    /* =====================================================
       3.3 Los cuatro métodos HTTP (tocables)
       ===================================================== */
    const abiertosMt = new Set();
    function tocarMetodo(boton) {
        boton.classList.add('abierto');
        abiertosMt.add(+boton.dataset.mt);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosMt.size === 4) preguntar('metodos');
    }

    /* =====================================================
       3.4 Los tres estados (tocables)
       ===================================================== */
    const abiertosEs = new Set();
    function tocarEstado(boton) {
        boton.classList.add('abierto');
        abiertosEs.add(+boton.dataset.es);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosEs.size === 3) preguntar('estados');
    }

    /* =====================================================
       3.5 Familias de códigos de estado
       ===================================================== */
    const CODS = [
        { tit: '2xx — Éxito', txt: '<b>200 OK</b>: petición exitosa. <b>201 Created</b>: recurso creado. <b>204 No Content</b>: se eliminó exitosamente.' },
        { tit: '4xx — Error del cliente', txt: '<b>400 Bad Request</b>: enviaste datos incorrectos. <b>401 Unauthorized</b>: falta iniciar sesión. <b>404 Not Found</b>: el recurso no existe.' },
        { tit: '5xx — Error del servidor', txt: '<b>500 Internal Server Error</b>: el servidor tuvo un problema. <b>503 Service Unavailable</b>: el servidor está caído.' }
    ];
    const abiertosCod = new Set();
    function verCod(boton) {
        const c = CODS[+boton.dataset.cod];
        $$('.mar-tags [data-cod]').forEach(x => x.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-cod-panel]');
        panel.innerHTML = `<b>${c.tit}.</b> ${c.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosCod.add(+boton.dataset.cod);
        if (abiertosCod.size === CODS.length) preguntar('codigos');
    }

    /* =====================================================
       MISIÓN 3: diseño de la conexión full-stack
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const endpoints = sinTildes($('[data-msg="endpoints"]').value).toLowerCase();
        const estados = sinTildes($('[data-msg="estados"]').value).toLowerCase();
        const nEnd = (endpoints.match(/\//g) || []).length;
        const nEst = ['carg', 'error', 'exit'].filter(k => estados.includes(k)).length;
        return [
            { req: 'e1', ok: nEnd >= 2, em: nEnd ? `${Math.min(nEnd, 2)}/2` : '—', falta: 'nombrar al menos dos endpoints' },
            { req: 'e2', ok: /get/.test(endpoints) && /post/.test(endpoints), em: (/get/.test(endpoints) && /post/.test(endpoints)) ? 'sí' : '—', falta: 'incluir GET y POST' },
            { req: 's1', ok: nEst >= 3, em: nEst ? `${nEst}/3` : '—', falta: 'describir cargando, error y éxito' },
            { req: 's2', ok: !vacio(endpoints) && !vacio(estados), em: !vacio(endpoints) && !vacio(estados) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'fullstack', 40, boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya tienes el plano de tu app full-stack. Cópialo y conecta tu React con el backend.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-react-consumo-apis-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="endpoints"]').value, $('[data-msg="estados"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="endpoints"]').value = a || ''; $('[data-msg="estados"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu diseño.');
    }
    function copiarM3(boton) {
        const texto = `Endpoints: ${$('[data-msg="endpoints"]').value.trim()}\nEstados: ${$('[data-msg="estados"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="endpoints"]').select());
        else $('[data-msg="endpoints"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: la acción del usuario decide el método y el flujo siempre empieza mostrando «Cargando…».`;
    }

    /* =====================================================
       EVALUACIÓN: 9 preguntas del original y una sobre conectar React con el backend.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué función de JavaScript se usa para hacer peticiones HTTP a una API?',
            opciones: ['request()', 'fetch()', 'api()', 'http()'], correcta: 1,
            bien: 'fetch() es la función nativa de JavaScript para hacer peticiones HTTP a APIs.',
            mal: 'La función nativa para peticiones HTTP es fetch().', objetivo: 'o1' },
        { pregunta: 'Tu React corre en localhost:5173 y tu backend en localhost:3000. El navegador muestra un error de CORS. ¿Qué haces?',
            opciones: ['Cambio GET por POST en el fetch', 'Activo CORS en el backend con app.use(cors())', 'Quito el useEffect del componente', 'Uso .text() en lugar de .json()'], correcta: 1,
            bien: 'Son puertos distintos: el backend debe autorizar a tu React, y eso lo hace el middleware cors.',
            mal: 'El navegador bloquea la respuesta porque el backend no autorizó ese origen: el permiso se da en el backend.', objetivo: 'o5' },
        { pregunta: '¿Qué código de estado HTTP indica que la petición fue exitosa?',
            opciones: ['404', '500', '200', '401'], correcta: 2,
            bien: 'El código 200 OK indica que la petición fue exitosa y devolvió los datos.',
            mal: '200 es éxito; 404 no encontrado, 401 sin autorización y 500 error del servidor.', objetivo: 'o4' },
        { pregunta: '¿Cuál es el orden correcto del flujo de comunicación con una API?',
            opciones: ['Guardar datos → Hacer fetch → Mostrar cargando', 'Mostrar cargando → Hacer fetch → Procesar respuesta → Guardar datos', 'Hacer fetch → Mostrar cargando → Guardar datos', 'Procesar respuesta → Hacer fetch → Guardar datos'], correcta: 1,
            bien: 'Primero «Cargando…», luego la petición, procesas la respuesta y guardas en el estado.',
            mal: 'El flujo es: cargando → fetch → procesar → guardar → mostrar.', objetivo: 'o5' },
        { pregunta: '¿Qué estado debes mostrar mientras esperas la respuesta de una API?',
            opciones: ['Error', 'Éxito', 'Cargando', 'Ninguno'], correcta: 2,
            bien: 'Siempre muestra «Cargando…» para que el usuario sepa que la app espera datos.',
            mal: 'Mientras esperas la respuesta se muestra el estado de carga.', objetivo: 'o2' },
        { pregunta: '¿Qué método se usa en fetch() para convertir la respuesta a JSON?',
            opciones: ['toJSON()', '.json()', 'parse()', 'convert()'], correcta: 1,
            bien: '.json() convierte la respuesta de la API a un objeto JavaScript usable.',
            mal: 'La respuesta se convierte a objeto con respuesta.json().', objetivo: 'o1' },
        { pregunta: '¿Qué método HTTP se usa para crear un nuevo recurso en el servidor?',
            opciones: ['GET', 'POST', 'PUT', 'DELETE'], correcta: 1,
            bien: 'POST es el método usado para crear nuevos recursos en el servidor.',
            mal: 'Para crear se usa POST; GET lee, PUT actualiza y DELETE borra.', objetivo: 'o3' },
        { pregunta: '¿Qué propiedad debes verificar para saber si la respuesta fue exitosa?',
            opciones: ['respuesta.success', 'respuesta.ok', 'respuesta.url', 'respuesta.valid'], correcta: 1,
            bien: '.ok es true si el código está entre 200 y 299: indica éxito.',
            mal: 'La propiedad .ok resume la familia 2xx: true cuando hubo éxito.', objetivo: 'o2' },
        { pregunta: '¿Qué significa el código de estado HTTP 404?',
            opciones: ['Servidor caído', 'No encontrado', 'Falta iniciar sesión', 'Éxito'], correcta: 1,
            bien: '404 Not Found: el recurso que buscas no existe en el servidor.',
            mal: '404 significa «no encontrado»: la ruta o el recurso no existe.', objetivo: 'o4' },
        { pregunta: '¿Cuántos estados principales debes manejar al consumir una API?',
            opciones: ['1 (solo datos)', '2 (cargando y datos)', '3 (cargando, error, éxito)', '4 (cargando, error, éxito, vacío)'], correcta: 2,
            bien: 'Son tres: cargando (mientras esperas), error (si algo falla) y éxito (con los datos).',
            mal: 'Se manejan tres estados: cargando, error y éxito.', objetivo: 'o2' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        flujo: { p: 'ya hiciste <code>const res = await fetch(url)</code>. ¿Qué sigue para poder usar los datos?',
            o: ['<code>setDatos(res)</code>', '<code>await res.json()</code>', 'Repetir el <code>fetch</code>'], c: 1,
            bien: '<code>res.json()</code> convierte la respuesta en datos de JavaScript; después los guardas.',
            mal: '<code>res</code> todavía es la respuesta completa: primero hay que convertirla.' },
        metodos: { p: 'en tu app de tareas marcas una tarea como hecha. ¿Qué método usas?',
            o: ['<code>GET</code>', '<code>POST</code>', '<code>PATCH</code>'], c: 2,
            bien: 'Cambias un dato de algo que ya existe: <code>PATCH</code> lo actualiza.',
            mal: '<code>GET</code> lee y <code>POST</code> crea. La tarea ya existe: hay que modificarla.' },
        estados: { p: 'el backend está apagado y <code>fetch</code> falla. ¿Qué debe ver el usuario?',
            o: ['«Cargando…» sin fin', 'Una lista vacía', 'Un mensaje de error'], c: 2,
            bien: 'Así sabe que algo falló y que puede intentarlo otra vez.',
            mal: 'Eso le oculta el problema. ¿Qué estado explica que la petición falló?' },
        codigos: { p: 'el servidor responde <code>503</code>. ¿Dónde está el problema?',
            o: ['En tu petición', 'En el servidor', 'En ningún lado: es éxito'], c: 1,
            bien: 'Los códigos 5xx son errores del servidor: conviene avisar e intentar más tarde.',
            mal: 'Mira el primer número: 2 es éxito y 4 es tu petición. Este empieza por 5.' }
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
        if (b.dataset.fl !== undefined) return tocarPaso(b);
        if (b.dataset.mt !== undefined) return tocarMetodo(b);
        if (b.dataset.es !== undefined) return tocarEstado(b);
        if (b.dataset.cod !== undefined) return verCod(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya conectas frontend y backend como una app full-stack de verdad.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
