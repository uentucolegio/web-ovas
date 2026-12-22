/* =========================================================
   OVA Consumo de APIs · Familia Laboratorio de código
   (Backend, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-consumo-de-apis-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                      // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['apis', 'componentes', 'rutina', 'fetch'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       Fichas tocables genéricas (herramientas y componentes)
       ===================================================== */
    const abiertos = { h: new Set(), c: new Set() };
    function tocarFicha(boton, set, nombre, total) {
        boton.classList.add('abierto');
        set.add(+boton.dataset[set === abiertos.h ? 'h' : 'c']);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (set.size === total) preguntar(nombre);
    }

    /* =====================================================
       3.4 RUTINA: los cuatro pasos de revisión
       ===================================================== */
    const RUTINA = [
        { tit: '1 · La URL', txt: '<b>¿Está bien escrita?</b> Una letra mal puesta en la ruta produce un 404. Revisa también el dominio y el recurso.' },
        { tit: '2 · El método', txt: '<b>¿Es el correcto?</b> Si quieres consultar y enviaste POST, la API puede responder 404 o 405. La intención debe coincidir con la ruta.' },
        { tit: '3 · Los headers', txt: '<b>¿La API exige alguno?</b> Por ejemplo <code>Content-Type: application/json</code> cuando envías datos, o un token de autenticación.' },
        { tit: '4 · El código de estado', txt: '<b>La pista más rápida.</b> 4xx suele ser un problema de tu petición; 5xx es un problema del servidor. Lee el número antes de tocar el código.' }
    ];
    const abiertosR = new Set();
    function verRutina(boton) {
        const r = RUTINA[+boton.dataset.rutina];
        $$('.mar-tags [data-rutina]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-rutina-panel]');
        panel.innerHTML = `<b>${r.tit}</b> ${r.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosR.add(+boton.dataset.rutina);
        if (abiertosR.size === RUTINA.length) preguntar('rutina');
    }

    /* =====================================================
       3.5 SIMULADOR: cargar tareas
       ===================================================== */
    function cargarTareas(boton) {
        const salida = $('[data-salida]');
        salida.hidden = false;
        salida.querySelector('code').textContent = '[\n  { "id": 1, "titulo": "Estudiar" },\n  { "id": 2, "titulo": "Leer" },\n  { "id": 3, "titulo": "Practicar fetch" }\n]';
        if (MOVIMIENTO) registrar(gsap.from(salida, { opacity: 0, y: 10, duration: .4 }));
        if (!cargarTareas.hecho) { cargarTareas.hecho = true; descubrir('fetch', boton); }
    }

    /* =====================================================
       MISIÓN 3: diseñar qué mostrar de una API pública
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const api = sinTildes($('[data-msg="api"]').value).toLowerCase();
        const campos = sinTildes($('[data-msg="campos"]').value).toLowerCase();
        // Dominio (o localhost) seguido de una ruta: https://fakestoreapi.com solo no es un endpoint
        const esEndpoint = /(^|[\s/])(localhost|[\w-]+(\.[\w-]+)+)(:\d+)?\/\w+/.test(api);
        const nCampos = $('[data-msg="campos"]').value.split(/[,;\n]|\s+y\s+/i).filter(x => /[a-zñáéíóú]/i.test(x)).length;
        return [
            { req: 'a1', ok: !vacio(api), em: !vacio(api) ? 'sí' : '—', falta: 'escribir la API que vas a consumir' },
            { req: 'a2', ok: esEndpoint, em: esEndpoint ? 'sí' : 'revisa', falta: 'que la URL apunte a un endpoint (con dominio y ruta)' },
            { req: 'c1', ok: nCampos >= 2, em: nCampos ? `${Math.min(nCampos, 2)}/2` : '—', falta: 'listar al menos dos campos, separados por comas' },
            { req: 'c2', ok: !vacio(api) && !vacio(campos), em: !vacio(api) && !vacio(campos) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'constructor', 40, boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya tienes el diseño: qué API, qué endpoint y qué campos mostrar. Copia tu plan y construye la interfaz con HTML, CSS y JavaScript separados.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-consumo-de-apis-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="api"]').value, $('[data-msg="campos"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="api"]').value = a || ''; $('[data-msg="campos"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu plan.');
    }
    function copiarM3(boton) {
        const texto = `API a consumir: ${$('[data-msg="api"]').value.trim()}\nCampos a mostrar: ${$('[data-msg="campos"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="api"]').select());
        else $('[data-msg="api"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa en la rutina de revisión: URL, método, headers y código de estado.`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original y una sobre límites de espera.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué significa técnicamente consumir una API en el desarrollo web?',
            opciones: ['Escribir el código de la base de datos desde cero.', 'Hacer una petición a un endpoint y recibir una respuesta del servidor.', 'Instalar un programa de diseño gráfico en el computador.', 'Ninguna de las anteriores'], correcta: 1,
            bien: 'Consumir una API es como una conversación corta: envías una petición y recibes datos para usarlos en tu app.',
            mal: 'Consumir = hacer una petición a un endpoint y recibir una respuesta.', objetivo: 'o2' },
        { pregunta: '¿Por qué el formato JSON es fundamental al trabajar con APIs modernas?',
            opciones: ['Porque es un formato de video de alta resolución.', 'Porque es el formato en que la mayoría de APIs devuelven información y es muy similar a los objetos de JavaScript.', 'Porque sirve para proteger el código de virus.', 'Ninguna de las anteriores'], correcta: 1,
            bien: 'Si entiendes JSON, tienes gran parte del camino hecho, ya que los recursos suelen venir con campos como id o nombre en estructuras de arreglos u objetos.',
            mal: 'JSON es el formato estándar de respuesta de las APIs y se parece a los objetos de JavaScript.', objetivo: 'o1' },
        { pregunta: 'Al usar fetch en JavaScript, ¿cuál es el propósito de verificar la propiedad res.ok?',
            opciones: ['Convertir los datos automáticamente a HTML.', 'Revisar si la respuesta del servidor fue correcta antes de procesar los datos.', 'Cambiar el color de fondo de la página web.', 'Ninguna de las anteriores'], correcta: 1,
            bien: 'fetch no lanza error con un 404 o un 500: por eso se revisa res.ok antes de usar res.json().',
            mal: 'res.ok te dice si la respuesta fue correcta antes de procesarla.', objetivo: 'o3' },
        { pregunta: 'Si una petición falla, ¿cuál es la rutina de revisión recomendada para encontrar el error?',
            opciones: ['Reiniciar el computador y borrar todo el código.', 'Verificar la URL, el método, los headers y el código de estado devuelto.', 'Cambiar de API pública inmediatamente.', 'Ninguna de las anteriores'], correcta: 1,
            bien: 'El código de estado suele ser la pista más rápida para detectar si el problema está en la solicitud del cliente o en el servidor.',
            mal: 'La rutina es: URL bien escrita, método correcto, headers exigidos y código de estado devuelto.', objetivo: 'o3' },
        { pregunta: 'En el ejemplo resuelto, ¿qué hace la línea const data = await res.json();?',
            opciones: ['Envía datos nuevos al servidor.', 'Convierte el cuerpo de la respuesta, que viene en JSON, en un objeto o arreglo de JavaScript.', 'Muestra un mensaje de error si la URL está mal escrita.', 'Ninguna de las anteriores'], correcta: 1,
            bien: 'res.json() lee el cuerpo de la respuesta y lo convierte en datos de JavaScript que luego puedes mostrar o transformar.',
            mal: 'res.json() convierte la respuesta JSON en un objeto o arreglo de JavaScript.', objetivo: 'o2' },
        { pregunta: 'La API a veces tarda más de un minuto en responder. ¿Qué agregas a tu fetch para que la app no espere sin fin?',
            opciones: ['Una segunda llamada a res.json().', 'Un límite con signal: AbortSignal.timeout(5000) y un mensaje en el catch.', 'El header Content-Type: application/json.', 'El método POST en lugar de GET.'], correcta: 1,
            bien: 'A los 5 segundos fetch cancela la petición y el catch puede avisarle al usuario.',
            mal: 'Ni el método ni los headers ponen un tiempo máximo: eso lo hace la opción signal con AbortSignal.timeout.', objetivo: 'o3' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        apis: { p: 'quieres enviar una petición sin escribir código. ¿Qué abres?',
            o: ['JSONPlaceholder', 'Postman', 'Fake Store API'], c: 1,
            bien: 'Postman envía la petición por ti; las otras dos son APIs que la responden.',
            mal: 'Esa es una API: recibe peticiones y responde datos. Busca la herramienta que las envía.' },
        componentes: { p: 'vas a enviar datos en JSON. ¿Qué pieza le avisa al servidor que el contenido es JSON?',
            o: ['La URL', 'El método', 'El header <code>Content-Type</code>'], c: 2,
            bien: '<code>Content-Type: application/json</code> indica el tipo de contenido que envías.',
            mal: 'La URL dice a dónde va y el método dice la intención. Falta la pieza que lleva datos extra.' },
        rutina: { p: 'la API respondió <code>500</code>. ¿Dónde está el problema, según el código?',
            o: ['En la URL que escribiste', 'En el servidor', 'En que falta iniciar sesión'], c: 1,
            bien: 'Los códigos 5xx avisan que falló el servidor.',
            mal: 'Los problemas de tu petición llegan como 4xx. Este código empieza por 5.' }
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
        if (b.dataset.h !== undefined) return tocarFicha(b, abiertos.h, 'apis', 4);
        if (b.dataset.c !== undefined) return tocarFicha(b, abiertos.c, 'componentes', 4);
        if (b.dataset.rutina !== undefined) return verRutina(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            tareas: cargarTareas,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya consumes APIs controlando la petición, la respuesta y los errores.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
