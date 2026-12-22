/* =========================================================
   OVA Introducción a Node.js · Familia Laboratorio de código
   (Backend, unidad 2). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-introduccion-nodejs-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                        // 3 misiones (30 + 40 + 40) + 4 descubrimientos × 10
        descubrimientos: ['capacidades', 'popular', 'modulos', 'estructura'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       Fichas tocables (capacidades y razones de popularidad)
       ===================================================== */
    const abiertosCa = new Set(), abiertosR = new Set();
    function tocarFicha(boton, set, nombre, clave) {
        boton.classList.add('abierto');
        set.add(+boton.dataset[clave]);
        if (MOVIMIENTO) registrar(gsap.from($('p', boton), { opacity: 0, y: 8, duration: .35 }));
        if (set.size === 4) preguntar(nombre);
    }

    /* =====================================================
       3.4 MÓDULOS: tres tipos
       ===================================================== */
    const MODULOS = [
        { tit: 'Módulos nativos', txt: 'Vienen <b>incluidos con Node.js</b>: <code>fs</code> para archivos, <code>http</code> para servidores, <code>path</code> para rutas. No hay que instalar nada.' },
        { tit: 'Módulos de terceros', txt: 'Se <b>instalan con npm</b>: <code>express</code> para APIs, <code>mongoose</code> para MongoDB, <code>dotenv</code> para variables de entorno.' },
        { tit: 'Módulos propios', txt: 'Los que <b>tú creas</b> para organizar tu código: un archivo por responsabilidad que exporta lo que otros necesitan.' }
    ];
    const abiertosM = new Set();
    function verModulo(boton) {
        const m = MODULOS[+boton.dataset.modulo];
        $$('.mar-tags [data-modulo]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-modulo-panel]');
        panel.innerHTML = `<b>${m.tit}.</b> ${m.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosM.add(+boton.dataset.modulo);
        if (abiertosM.size === MODULOS.length) preguntar('modulos');
    }

    /* =====================================================
       3.6 CARPETAS: separación de responsabilidades
       ===================================================== */
    const CARPETAS = [
        { tit: 'routes/', txt: 'Define <b>qué endpoints existen</b> y qué método HTTP usan: <code>GET /tareas</code>, <code>POST /tareas</code>…' },
        { tit: 'controllers/', txt: 'Contiene <b>la lógica</b> de lo que hace cada endpoint: consultar la BD, calcular, preparar la respuesta.' },
        { tit: 'models/', txt: 'Define <b>la estructura de los datos</b>: qué campos tiene una tarea, un usuario, un producto.' },
        { tit: 'middlewares/', txt: '<b>Funciones intermedias</b> que se ejecutan antes del controlador: validaciones, autenticación…' }
    ];
    const abiertosCa2 = new Set();
    function verCarpeta(boton) {
        const c = CARPETAS[+boton.dataset.carpeta];
        $$('.mar-tags [data-carpeta]').forEach(b => b.classList.remove('activo'));
        boton.classList.add('activo');
        const panel = $('[data-carpeta-panel]');
        panel.innerHTML = `<b>${c.tit}</b> ${c.txt}`;
        if (MOVIMIENTO) registrar(gsap.from(panel, { opacity: 0, y: 8, duration: .3 }));
        abiertosCa2.add(+boton.dataset.carpeta);
        if (abiertosCa2.size === CARPETAS.length) preguntar('estructura');
    }

    /* =====================================================
       MISIÓN 3: diseñar las respuestas del servidor
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const vacio = t => !t || !t.trim();
    function medirM3() {
        const raiz = sinTildes($('[data-msg="raiz"]').value).toLowerCase();
        const tareas = sinTildes($('[data-msg="tareas"]').value).toLowerCase();
        const esJson = /\{.*\}|json/i.test(raiz);
        const hayMensaje = /mensaje|api|ok|funciona|hola/.test(raiz);
        const esLista = /\[.*\]|lista|arreglo|array|tareas/i.test(tareas);
        return [
            { req: 'a1', ok: esJson, em: esJson ? 'sí' : '—', falta: 'que la raíz devuelva un JSON' },
            { req: 'a2', ok: hayMensaje, em: hayMensaje ? 'sí' : '—', falta: 'que la respuesta traiga un mensaje' },
            { req: 't1', ok: esLista, em: esLista ? 'sí' : '—', falta: 'que /tareas devuelva una lista' },
            { req: 't2', ok: !vacio(raiz) && !vacio(tareas), em: !vacio(raiz) && !vacio(tareas) ? '2/2' : '—', falta: 'llenar los dos campos' }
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
            const nueva = completarMision('m3', 'disenador', 40, boton);
            retro('m3', true, nueva ? '¡Misión cumplida! Ya diseñaste las dos respuestas de tu primer servidor. Copia tu diseño y pruébalo en http://localhost:3000/.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-introduccion-nodejs-textos';
    function guardarTextos() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="raiz"]').value, $('[data-msg="tareas"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="raiz"]').value = a || ''; $('[data-msg="tareas"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu diseño.');
    }
    function copiarM3(boton) {
        const texto = `GET / : ${$('[data-msg="raiz"]').value.trim()}\nGET /tareas : ${$('[data-msg="tareas"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="raiz"]').select());
        else $('[data-msg="raiz"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarTextos(); });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} Pista: piensa en qué devuelve el endpoint y en la separación de responsabilidades.`;
    }

    /* =====================================================
       EVALUACIÓN: 7 preguntas del original y una sobre la estructura del proyecto.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es Node.js?',
            opciones: ['Un framework de JavaScript', 'Un entorno de ejecución de JavaScript fuera del navegador', 'Una base de datos', 'Un lenguaje de programación'], correcta: 1,
            bien: 'Correcto: Node.js es un entorno de ejecución que permite ejecutar JavaScript fuera del navegador.',
            mal: 'Incorrecto. Node.js es un entorno de ejecución, no un framework ni un lenguaje.', objetivo: 'o1' },
        { pregunta: '¿Qué motor de JavaScript utiliza Node.js?',
            opciones: ['SpiderMonkey', 'Chakra', 'V8 de Google Chrome', 'JavaScriptCore'], correcta: 2,
            bien: 'Correcto: Node.js utiliza el motor V8 de Google Chrome, el mismo que ejecuta JavaScript en el navegador.',
            mal: 'Incorrecto. Node.js utiliza el motor V8 de Google Chrome.', objetivo: 'o2' },
        { pregunta: '¿Qué significa que Node.js sea asíncrono y no bloqueante?',
            opciones: ['Que solo puede procesar una petición a la vez', 'Que puede manejar múltiples peticiones sin esperar a que cada una termine', 'Que no puede conectarse a bases de datos', 'Que solo funciona en servidores Linux'], correcta: 1,
            bien: 'Correcto: El modelo asíncrono y no bloqueante permite manejar múltiples peticiones simultáneamente.',
            mal: 'Incorrecto. El modelo asíncrono permite manejar múltiples peticiones sin bloquear el servidor.', objetivo: 'o3' },
        { pregunta: '¿Qué es npm?',
            opciones: ['Un editor de código', 'El gestor de paquetes de Node.js', 'Un framework para crear APIs', 'Una base de datos'], correcta: 1,
            bien: 'Correcto: npm (Node Package Manager) es el gestor de paquetes de Node.js.',
            mal: 'Incorrecto. npm es el gestor de paquetes de Node.js.', objetivo: 'o4' },
        { pregunta: '¿Cuál es el framework más popular para crear APIs en Node.js?',
            opciones: ['React', 'Angular', 'Express', 'Vue'], correcta: 2,
            bien: 'Correcto: Express es el framework más popular para crear APIs en Node.js.',
            mal: 'Incorrecto. Express es el framework más popular para crear APIs en Node.js.', objetivo: 'o5' },
        { pregunta: '¿Qué hace el comando npm init -y?',
            opciones: ['Instala todas las dependencias', 'Crea un archivo package.json con valores por defecto', 'Inicia el servidor', 'Desinstala Node.js'], correcta: 1,
            bien: 'Correcto: npm init -y crea un archivo package.json con valores por defecto.',
            mal: 'Incorrecto. npm init -y crea el archivo package.json con configuración por defecto.', objetivo: 'o4' },
        { pregunta: '¿Para qué sirve el archivo package.json?',
            opciones: ['Para escribir el código del servidor', 'Para guardar las contraseñas', 'Para gestionar las dependencias y scripts del proyecto', 'Para crear la base de datos'], correcta: 2,
            bien: 'Correcto: El archivo package.json gestiona las dependencias y scripts del proyecto.',
            mal: 'Incorrecto. El package.json gestiona dependencias y scripts del proyecto.', objetivo: 'o4' },
        { pregunta: 'Estás organizando tu API. ¿En qué carpeta va la lógica de lo que hace cada endpoint?',
            opciones: ['routes/', 'controllers/', 'models/', 'middlewares/'], correcta: 1,
            bien: 'Correcto: controllers/ contiene la lógica: consulta los datos y prepara la respuesta.',
            mal: 'routes/ solo define los endpoints, models/ describe los datos y middlewares/ corre antes del controlador.', objetivo: 'o5' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: el descubrimiento no llega por abrir,
       sino por responder bien la pregunta que aparece al final.
       ===================================================== */
    const COMPRUEBA = {
        capacidades: { p: '¿qué puede hacer un programa en Node.js que una página web no puede hacer por su cuenta?',
            o: ['Leer los archivos de una carpeta del servidor', 'Reaccionar al clic en un botón', 'Cambiar el color de un texto'], c: 0,
            bien: 'Node.js tiene acceso al sistema operativo; la página vive encerrada en el navegador.',
            mal: 'Eso ya lo hace JavaScript en el navegador. Piensa en algo que ocurre en el servidor.' },
        popular: { p: 'tu equipo ya programa el frontend en JavaScript. ¿Qué ventaja de Node.js aprovecha de inmediato?',
            o: ['No necesita una base de datos', 'Usa el mismo lenguaje en el backend', 'No tiene que manejar errores'], c: 1,
            bien: 'Con un solo lenguaje, el equipo puede trabajar en los dos lados.',
            mal: 'Eso no lo ofrece Node.js. Fíjate en lo que el equipo ya sabe.' },
        modulos: { p: 'vas a usar <code>fs</code> para leer un archivo. ¿Qué tienes que instalar?',
            o: ['<code>npm install fs</code>', 'Nada: viene con Node.js', '<code>npm install express</code>'], c: 1,
            bien: '<code>fs</code> es un módulo nativo: solo lo importas.',
            mal: 'npm instala módulos de terceros. ¿De qué tipo es <code>fs</code>?' },
        estructura: { p: '¿dónde va la función que revisa si iniciaste sesión, antes de mostrar tus tareas?',
            o: ['<code>models/</code>', '<code>routes/</code>', '<code>middlewares/</code>'], c: 2,
            bien: 'Se ejecuta antes del controlador: es una función intermedia.',
            mal: '<code>models/</code> describe los datos y <code>routes/</code> lista los endpoints. Busca lo que corre antes del controlador.' }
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
        if (b.dataset.ca !== undefined) return tocarFicha(b, abiertosCa, 'capacidades', 'ca');
        if (b.dataset.r !== undefined) return tocarFicha(b, abiertosR, 'popular', 'r');
        if (b.dataset.modulo !== undefined) return verModulo(b);
        if (b.dataset.carpeta !== undefined) return verCarpeta(b);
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
            mensajes: { alto: '¡Excelente! Ya entiendes cómo JavaScript conquistó el lado del servidor.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
