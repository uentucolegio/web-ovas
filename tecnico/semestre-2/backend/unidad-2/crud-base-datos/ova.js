/* =========================================================
   OVA CRUD + Base de Datos · Familia Laboratorio de código
   (Backend, unidad 2). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-crud-base-datos-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 160,                      // 3 misiones (30 + 40 + 40) + 5 descubrimientos × 10
        descubrimientos: ['crud', 'putpatch', 'bd', 'status', 'validacion'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       3.1 CRUD: cuatro fichas tocables
       ===================================================== */
    const abiertosC = new Set();
    function tocarCrud(boton) {
        boton.classList.add('abierto');
        abiertosC.add(+boton.dataset.op);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (abiertosC.size === 4) preguntar('crud');
    }

    /* =====================================================
       3.3 PUT vs PATCH
       ===================================================== */
    const PP = [
        { tit: 'PUT', txt: '<b>Reemplaza completamente el recurso.</b> Debes enviar todos los campos, aunque solo cambie uno: el que no envíes se pierde.' },
        { tit: 'PATCH', txt: '<b>Actualiza parcialmente.</b> Solo envías los campos que cambiarán; el resto queda igual.' }
    ];
    const abiertosPP = new Set();
    function verPP(boton) {
        const p = PP[+boton.dataset.pp];
        $$('.mar-tags [data-pp]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-pp-panel]');
        panel.innerHTML = `<b>${p.tit}.</b> ${p.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosPP.add(+boton.dataset.pp);
        if (abiertosPP.size === PP.length) preguntar('putpatch');
    }

    /* =====================================================
       3.4 SQL vs NoSQL
       ===================================================== */
    const BD = [
        { tit: 'SQL (relacionales)', txt: 'Ejemplos: <b>MySQL, PostgreSQL, SQLite</b>. Datos en <b>tablas con filas y columnas</b>, relaciones entre tablas y lenguaje SQL. Ideal para datos estructurados.' },
        { tit: 'NoSQL (no relacionales)', txt: 'Ejemplos: <b>MongoDB, Firebase, Redis</b>. Documentos, colecciones o clave-valor con estructura <b>flexible</b> (se parece a JSON). Ideal para escalar rápido.' }
    ];
    const abiertosBD = new Set();
    function verBD(boton) {
        const b = BD[+boton.dataset.bd];
        $$('.mar-tags [data-bd]').forEach(x => x.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-bd-panel]');
        panel.innerHTML = `<b>${b.tit}.</b> ${b.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosBD.add(+boton.dataset.bd);
        if (abiertosBD.size === BD.length) preguntar('bd');
    }

    /* =====================================================
       3.5 Familias de códigos de estado
       ===================================================== */
    const CODS = [
        { tit: '2xx — Éxito', txt: '<b>200 OK</b>: petición exitosa (GET, PUT, PATCH). <b>201 Created</b>: recurso creado (POST). <b>204 No Content</b>: éxito sin contenido (DELETE).' },
        { tit: '4xx — Error del cliente', txt: '<b>400 Bad Request</b>: datos inválidos o faltantes. <b>401 Unauthorized</b>: faltan credenciales. <b>404 Not Found</b>: el recurso no existe.' },
        { tit: '5xx — Error del servidor', txt: '<b>500 Internal Server Error</b>: algo se rompió del lado del Backend. La petición estaba bien, pero el servidor falló.' }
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
        if (abiertosCod.size === CODS.length) preguntar('status');
    }

    /* =====================================================
       MISIÓN 3: definir recurso y campos con lista de control
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    const CAMPO = /^[\s\-*•]*(?:\d+[.)]\s*)?[a-z_]\w*( \w+)*?\s*[\s(:-]\s*(string|text|texto|varchar|char|number|numero|int|integer|entero|decimal|float|double|real|bool|boolean|booleano|date|datetime|timestamp|fecha|array|arreglo|lista|object|objeto|json)\b/;
    function medirM3() {
        const rec = $('[data-msg="recurso"]').value.trim().toLowerCase();
        const campos = $('[data-msg="campos"]').value;
        const empieza = rec.startsWith('/');
        const plural = empieza && rec.length > 2 && (rec.endsWith('s') || rec.endsWith('es'));
        // Cada campo es una pareja «nombre (tipo)»; se separan con coma, punto y coma, «y» o en otra línea
        const nCampos = campos.split(/[,;\n]|\s+y\s+/i).filter(x => CAMPO.test(sinTildes(x))).length;
        return [
            { req: 'r1', ok: empieza, em: empieza ? 'sí' : '—', falta: 'que el recurso empiece por /' },
            { req: 'r2', ok: plural, em: plural ? 'sí' : 'revisa', falta: 'que el recurso esté en plural (ej. /compras)' },
            { req: 'c1', ok: nCampos >= 3, em: nCampos ? `${Math.min(nCampos, 3)}/3` : '—', falta: 'escribir al menos tres campos con su tipo' },
            { req: 'c2', ok: !vacio(rec) && !vacio(campos), em: !vacio(rec) && !vacio(campos) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'modelador', 40, boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya tienes el recurso y sus campos: la base de tu CRUD. Copia tu diseño y construye los endpoints.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-crud-base-datos-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="recurso"]').value, $('[data-msg="campos"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="recurso"]').value = a || ''; $('[data-msg="campos"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu diseño.');
    }
    function copiarM3(boton) {
        const texto = `Recurso: ${$('[data-msg="recurso"]').value.trim()}\nCampos: ${$('[data-msg="campos"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="recurso"]').select());
        else $('[data-msg="recurso"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: la ruta habla del recurso y el método habla de la acción.`;
    }

    /* =====================================================
       EVALUACIÓN: 9 preguntas del original y una sobre cómo validar.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué significa CRUD?',
            opciones: ['Create, Read, Update, Delete', 'Connect, Run, Upload, Download', 'Code, Review, Update, Deploy', 'Create, Remove, Upload, Debug'], correcta: 0,
            bien: 'CRUD = Create, Read, Update, Delete: las cuatro operaciones básicas con datos.',
            mal: 'Son las cuatro operaciones con datos: crear, leer, actualizar y borrar.', objetivo: 'o1' },
        { pregunta: '¿Qué método HTTP se usa para crear un nuevo recurso?',
            opciones: ['GET', 'POST', 'PUT', 'DELETE'], correcta: 1,
            bien: 'POST sobre la colección crea un recurso nuevo.',
            mal: 'GET lee, PUT/PATCH actualizan y DELETE borra; para crear se usa POST.', objetivo: 'o3' },
        { pregunta: '¿Qué código de estado HTTP indica que un recurso fue creado exitosamente?',
            opciones: ['200 OK', '201 Created', '204 No Content', '404 Not Found'], correcta: 1,
            bien: '201 Created confirma que el POST creó el recurso.',
            mal: '200 es éxito general y 204 es éxito sin contenido; la creación se anuncia con 201.', objetivo: 'o4' },
        { pregunta: '¿Cuál es la diferencia entre PUT y PATCH?',
            opciones: ['No hay diferencia', 'PUT reemplaza completamente el recurso, PATCH actualiza parcialmente', 'PATCH es más rápido que PUT', 'PUT solo funciona con bases de datos SQL'], correcta: 1,
            bien: 'PUT envía el recurso completo; PATCH solo los campos que cambian.',
            mal: 'PUT reemplaza todo el recurso; PATCH modifica solo lo que envías.', objetivo: 'o3' },
        { pregunta: '¿Por qué NO deberíamos guardar datos solo en memoria (variables)?',
            opciones: ['Es muy lento', 'Los datos se pierden al reiniciar el servidor', 'Consume mucha CPU', 'No permite usar JavaScript'], correcta: 1,
            bien: 'Al reiniciar el servidor se pierde todo lo que solo vivía en memoria.',
            mal: 'La memoria RAM del proceso se borra al reiniciar: por eso hace falta una base de datos.', objetivo: 'o2' },
        { pregunta: '¿Qué tipo de base de datos es MongoDB?',
            opciones: ['SQL (Relacional)', 'NoSQL (No relacional)', 'Blockchain', 'Cache'], correcta: 1,
            bien: 'MongoDB guarda documentos flexibles, no tablas con filas y columnas.',
            mal: 'MongoDB es la típica base de datos NoSQL de documentos.', objetivo: 'o2' },
        { pregunta: '¿Qué código de estado HTTP deberías devolver cuando un recurso no se encuentra?',
            opciones: ['200 OK', '400 Bad Request', '404 Not Found', '500 Internal Server Error'], correcta: 2,
            bien: '404 Not Found: la ruta existe, pero ese recurso concreto no.',
            mal: '400 es petición mal formada y 500 es fallo del servidor; recurso inexistente es 404.', objetivo: 'o4' },
        { pregunta: '¿Cuál es el propósito principal de las validaciones en una API?',
            opciones: ['Hacer el código más largo', 'Proteger la API de datos inválidos o maliciosos', 'Aumentar la velocidad', 'Reducir el uso de memoria'], correcta: 1,
            bien: 'Las validaciones protegen la API de información inválida o maliciosa desde el cliente.',
            mal: 'Validar es la barrera que evita que datos inválidos o maliciosos entren a la API.', objetivo: 'o5' },
        { pregunta: 'Alguien envía un titulo formado por cinco espacios. ¿Qué condición lo detecta para responder 400?',
            opciones: ['titulo === undefined', 'titulo.length < 3', 'titulo.trim().length < 3', 'typeof titulo !== "string"'], correcta: 2,
            bien: 'trim() quita los espacios: quedan 0 caracteres, menos de 3, y la API responde 400.',
            mal: 'Los cinco espacios son un texto de longitud 5: primero hay que quitarlos con trim() y luego medir.', objetivo: 'o5' },
        { pregunta: '¿Qué ventaja tiene usar una base de datos SQL como MySQL?',
            opciones: ['Es más rápida que NoSQL siempre', 'Permite relaciones estructuradas entre tablas', 'No necesita instalación', 'Solo funciona con Node.js'], correcta: 1,
            bien: 'Las bases SQL relacionan tablas entre sí con datos estructurados.',
            mal: 'La fuerza de SQL está en las tablas y sus relaciones, no en la velocidad.', objetivo: 'o2' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        crud: { p: 'en una app de domicilios revisas tus pedidos anteriores. ¿Qué operación es?',
            o: ['Create', 'Read', 'Update'], c: 1,
            bien: 'Solo consultas datos que ya existen: es Read.',
            mal: 'Revisar no agrega ni cambia nada. Busca la operación que solo consulta.' },
        putpatch: { p: 'la tarea 5 tiene <code>titulo</code> y <code>completada</code>. Envías <code>PUT /tareas/5</code> solo con <code>titulo</code>. ¿Qué pasa con <code>completada</code>?',
            o: ['Queda igual', 'Se pierde', 'Pasa a otra tarea'], c: 1,
            bien: 'PUT reemplaza el recurso completo por lo que envías. Para conservar lo demás se usa PATCH.',
            mal: 'PUT no mezcla los datos viejos con los nuevos: reemplaza todo el recurso.' },
        bd: { p: 'una tienda guarda clientes y pedidos, y cada pedido pertenece a un cliente. ¿Qué encaja mejor?',
            o: ['SQL, con tablas relacionadas', 'Una variable en memoria', 'Redis, con pares clave-valor'], c: 0,
            bien: 'Los datos son estructurados y están relacionados: ese es el fuerte de SQL.',
            mal: 'Los datos deben durar y relacionarse entre sí. ¿Qué tipo trabaja con tablas y relaciones?' },
        status: { p: 'llega un <code>POST /tareas</code> sin <code>titulo</code>. ¿Qué código respondes?',
            o: ['<code>201</code>', '<code>400</code>', '<code>500</code>'], c: 1,
            bien: 'Faltan datos en la petición: es un error del cliente, 400.',
            mal: 'No se creó nada y el servidor funciona bien: el error está en lo que envió el cliente.' }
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

    /* =====================================================
       3.7 VALIDACIÓN: completar la condición
       ===================================================== */
    const HUECOS = {
        tipo: { ok: 'string', pista: 'un título es texto; ¿cómo llama JavaScript a ese tipo?' },
        metodo: { ok: 'trim', pista: 'busca el método que quita los espacios de los extremos.' },
        largo: { ok: 'lt', pista: 'se rechaza cuando hay menos de 3 caracteres.' },
        codigo: { ok: '400', pista: 'los datos los envió mal el cliente: la familia es 4xx.' }
    };
    function validarHuecos(boton) {
        const malos = $$('[data-hueco]').filter(s => {
            const bien = s.value === HUECOS[s.dataset.hueco].ok;
            s.classList.toggle('ok', bien); s.classList.toggle('mal', !bien);
            s.setAttribute('aria-invalid', String(!bien));
            return !bien;
        });
        if (malos.length) return retro('validacion', false, `Llevas ${4 - malos.length} de 4. Pista: ${HUECOS[malos[0].dataset.hueco].pista}`);
        retro('validacion', true, 'Un número, «   » o «ab» reciben un 400 y no llegan a la base de datos.');
        descubrir('validacion', boton);
    }
    // Las flechas cambian la opción de la lista, no la lámina
    $$('[data-hueco]').forEach(s => s.addEventListener('keydown', e => e.stopPropagation()));

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
        if (b.dataset.op !== undefined) return tocarCrud(b);
        if (b.dataset.pp !== undefined) return verPP(b);
        if (b.dataset.bd !== undefined) return verBD(b);
        if (b.dataset.cod !== undefined) return verCod(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            validar: validarHuecos,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: () => { cargarTextos(); },
        quiz: {
            mezclarOpciones: true,
            preguntas: QUIZ,
            mensajes: { alto: '¡Excelente! Ya piensas en recursos, métodos, estados y validaciones como quien diseña una API.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
