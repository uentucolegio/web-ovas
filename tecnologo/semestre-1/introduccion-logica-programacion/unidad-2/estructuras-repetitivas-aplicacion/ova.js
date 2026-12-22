/* =========================================================
   OVA Estructuras repetitivas y su aplicación · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 2). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estructuras-repetitivas-aplicacion-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['importancia', 'traza', 'elige', 'aplicaciones'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    // Escribe una línea en una consola y baja hasta el final
    function escribir(consola, html, clase = '') {
        const d = document.createElement('div');
        if (clase) d.className = clase;
        d.innerHTML = html;
        consola.appendChild(d);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    /* =====================================================
       3.3 TRAZA DEL WHILE: pedir la clave hasta que sea correcta (entrada simulada)
       ===================================================== */
    let corriendo = false;
    function ejecutar(boton) {
        if (corriendo) return;
        const consola = $('[data-traza-consola]');
        consola.innerHTML = '';
        corriendo = true;
        const lineas = [];
        const entradas = ['0000', '4321', '1234'];
        lineas.push(`<span class="kw">Leer</span> clave = ${entradas[0]}`);
        for (let i = 1; i < entradas.length; i++) lineas.push(`Vuelta ${i}: ${entradas[i - 1]} ≠ 1234 → «Intente de nuevo» · <span class="kw">Leer</span> clave = ${entradas[i]}`);
        lineas.push('<span class="cm">-- 1234 ≠ 1234 es falso: FinMientras</span>');
        lineas.push('&gt; Bienvenido');
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { corriendo = false; descubrir('traza', boton); }
        }, MOVIMIENTO ? k * 600 : 0));
    }
    function ejecutarReiniciar() { $('[data-traza-consola]').innerHTML = ''; corriendo = false; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { importancia: new Set(), aplicaciones: new Set() };
    const NOTAS = {
        importancia: {
            automatizar: '<b>Automatizar tareas repetitivas:</b> una acción se ejecuta muchas veces sin reescribir instrucciones.',
            errores: '<b>Reducir errores humanos:</b> al repetir con estructura controlada se disminuyen fallos del trabajo manual.',
            optimizar: '<b>Optimizar el código:</b> un ciclo bien diseñado reduce líneas y mejora la legibilidad del algoritmo.',
            volumenes: '<b>Procesar grandes volúmenes:</b> facilita recorrer listas extensas de datos de forma ordenada y eficiente.',
            complejos: '<b>Resolver problemas complejos:</b> ayuda a modelar soluciones reales con lógica iterativa y control de flujo.'
        },
        aplicaciones: {
            datos: '<b>Procesamiento de datos:</b> recorrer listas de usuarios, ventas o sensores para contar, buscar o calcular. Ej.: promedio y aprobados del curso.',
            validacion: '<b>Validación de datos:</b> repetir una solicitud hasta cumplir una condición válida. Ej.: un correo con formato correcto.',
            automatizacion: '<b>Automatización:</b> reportes, transacciones y tareas periódicas ejecutadas solas, con menos errores y más productividad.',
            interaccion: '<b>Interacción con el usuario:</b> un menú se mantiene activo hasta que el usuario selecciona «Salir».',
            juegos: '<b>Videojuegos, IA, web y móvil:</b> el game loop actualiza pantalla y lógica en tiempo real; en IA los ciclos entrenan modelos iteración a iteración.'
        }
    };
    const NOTA_SEL = { importancia: '[data-imp-nota]', aplicaciones: '[data-apl-nota]' };
    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        const nota = $(NOTA_SEL[id]);
        if (nota) {
            nota.innerHTML = NOTAS[id][boton.dataset.pieza];
            if (MOVIMIENTO) gsap.fromTo(nota, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
        }
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id);
    }

    /* =====================================================
       COMPROBACIÓN BREVE: después de explorar una lámina aparece una pregunta
       en ella. El descubrimiento se gana al responder bien, no por tocar.
       COMPROBAR[id] = [{ p, ops: [[texto, pista]…], bien }]; la opción sin pista es la correcta.
       ===================================================== */
    const COMPROBAR = {
        importancia: [
            { p: 'Un programa saluda a 500 usuarios con un ciclo Para y un solo Escribir. ¿Qué se logró?', ops: [['Que el computador escriba un solo saludo', 'El ciclo repite el Escribir: salen 500 saludos.'], ['Un código más corto y fácil de leer'], ['Que el ciclo no necesite un límite', 'El Para necesita el límite: hasta 500.']], bien: 'Una sola instrucción dentro del ciclo reemplaza 500 líneas: eso es optimizar el código.' }
        ],
        aplicaciones: [
            { p: 'Una finca de Planeta Rica registra la temperatura del galpón cada hora sin que nadie lo ordene.', ops: [['Validación de datos', '¿El sistema rechaza un dato mal escrito?'], ['Automatización'], ['Interacción', '¿Hay alguien eligiendo opciones en un menú?']], bien: 'La tarea se repite sola cada cierto tiempo.' },
            { p: 'Un formulario vuelve a pedir el celular hasta que tenga 10 dígitos.', ops: [['Validación de datos'], ['Procesamiento de datos', '¿Está recorriendo una lista para calcular algo?'], ['Automatización', 'Aquí la repetición depende de lo que escribe la persona.']], bien: 'Repite la solicitud hasta que el dato cumple la condición.' },
            { p: 'Una cooperativa recorre la lista de bultos recibidos para sacar el peso total.', ops: [['Interacción', '¿Hay un menú que espera a la persona?'], ['Validación de datos', '¿Se está rechazando un dato incorrecto?'], ['Procesamiento de datos']], bien: 'Recorre una lista para calcular un resultado.' }
        ]
    };
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), lista = COMPROBAR[id];
        if (!caja || !caja.hidden) return;
        const mostrar = (k, enfocar) => {
            const q = lista[k];
            let resuelta = false;
            caja.innerHTML = `<p><b>${I('circle-help')} Comprueba${lista.length > 1 ? ` (${k + 1} de ${lista.length})` : ''}:</b> ${q.p}</p><div class="comprueba-ops"></div><p class="comprueba-r"></p>`;
            const ops = $('.comprueba-ops', caja), r = $('.comprueba-r', caja);
            q.ops.forEach(([texto, pista]) => {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'btn btn-suave'; b.innerHTML = texto;
                b.addEventListener('click', () => {
                    if (resuelta) return;
                    $$('.btn', ops).forEach(x => x.classList.remove('mal'));
                    resuelta = !pista;
                    b.classList.add(pista ? 'mal' : 'ok');
                    r.className = 'comprueba-r ' + (pista ? 'mal' : 'ok');
                    r.innerHTML = pista ? `${I('lightbulb')} ${pista} Intenta otra vez.` : `${I('circle-check')} ${q.bien}`;
                    if (pista) return;
                    if (k === lista.length - 1) { descubrir(id, b); return; }
                    const sig = document.createElement('button');
                    sig.type = 'button'; sig.className = 'btn'; sig.textContent = 'Siguiente →';
                    sig.addEventListener('click', () => mostrar(k + 1, true));
                    ops.appendChild(sig);
                });
                ops.appendChild(b);
            });
            if (enfocar) $('.btn', ops).focus();
        };
        caja.hidden = false;
        mostrar(0, false);
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }

    /* =====================================================
       3.4 DECIDE EL TIPO DE REPETICIÓN (widget del original):
       acertar los 4 casos es un descubrimiento.
       ===================================================== */
    const elegidos = new Set();
    function elegir(boton) {
        const caso = boton.closest('[data-correcta]');
        if (!caso || caso.classList.contains('resuelto')) return;
        const nota = $('[data-elige-nota]', caso);
        const ok = boton.dataset.ciclo === caso.dataset.correcta;
        if (ok) {
            caso.classList.add('resuelto');
            elegidos.add(caso);
            if (nota) nota.innerHTML = `${I('circle-check')} Correcto.`;
            if (elegidos.size === $$('[data-elige] [data-correcta]').length) descubrir('elige', boton);
        } else {
            if (nota) nota.innerHTML = `${I('circle-help')} Pista: ¿sabes de antemano cuántas veces se repite? Sí → FOR · depende de una condición → WHILE.`;
            if (MOVIMIENTO) gsap.fromTo(caso, { x: -5 }, { x: 0, duration: .3 });
        }
    }

    /* =====================================================
       MISIÓN 3: pseudocódigo de la tabla de multiplicar
       (de la Actividad 2 del formato anterior)
       ===================================================== */
    /* Lee el pseudocódigo línea por línea: sin comentarios, tildes ni mayúsculas, y con un solo
       signo para cada operación (← asigna, # es «distinto de», - es el menos, * multiplica). */
    const lineasDe = t => t.replace(/≠|!==?|<>/g, ' # ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/[−–]/g, '-').replace(/×/g, '*').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/<-|:=/g, '←').replace(/==/g, '=').replace(/[“”«»]/g, '"')
        .replace(/\b(?:distint[oa]|diferente)\s+(?:de|a|que)\b/g, ' # ').replace(/\bfin[ _-]+(?=(?:si|para|mientras|proceso|algoritmo)\b)/g, 'fin')
        .replace(/\b(hacer|entonces)\b/g, '$1\n').replace(/^([ \t]*sino)\b/gm, '$1\n')
        .split(/[\n;]/).map(l => l.replace(/\/\/.*/, '').replace(/^\s*\d+[.)]\s+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const LEER = /^(?:leer|pedir|solicitar|ingresar|recibir|digitar|input)\b|[←=] ?(?:leer|input)\b/;
    const ESCRIBIR = /^(?:escribir|mostrar|imprimir|presentar|informar|print)\b/;
    const sinTextos = l => l.replace(/"[^"]*"|'[^']*'/g, ' ');
    function medirM3() {
        const L = lineasDe($('[data-algo]').value);
        const i = L.findIndex(l => /^(?:para|for)\b/.test(l));
        const f = L.findIndex((l, k) => k > i && /^(?:finpara|end ?for|siguiente|next)\b/.test(l));
        const kLeer = L.findIndex(l => LEER.test(l));
        const nombres = kLeer < 0 ? [] : (sinTextos(L[kLeer]).match(/[a-z_]\w*/g) || []).filter(p => !/^(leer|pedir|solicitar|ingresar|recibir|digitar|input|el|la|un|una|al|del|de|usuario)$/.test(p));
        const entrada = nombres.length > 0 && (i < 0 || kLeer < i);
        const ciclo = i >= 0 && f > i;
        const v = i >= 0 ? (L[i].match(/^(?:para|for) ?\(?(?:cada )?(\w+)/) || [])[1] : null;
        const limite = i >= 0 && /(?:[←=]|\bdesde|\bde) ?1\b(?!\.).*\b10\b(?!\.)/.test(L[i]) && !/\bpaso ?(?!1\b)\S/.test(L[i]);
        const cuerpo = ciclo ? L.slice(i + 1, f) : [];
        const porI = l => nombres.some(n => new RegExp(`\\b${n} ?(?:\\*| x | por ) ?${v}\\b|\\b${v} ?(?:\\*| x | por ) ?${n}\\b`).test(sinTextos(l)));
        const kProd = v ? cuerpo.findIndex(porI) : -1;
        const guarda = kProd >= 0 ? (cuerpo[kProd].match(/^(\w+) ?[←=]/) || [])[1] : null;
        const salida = kProd >= 0 && (ESCRIBIR.test(cuerpo[kProd]) || (!!guarda && cuerpo.slice(kProd + 1).some(l => ESCRIBIR.test(l) && new RegExp(`\\b${guarda}\\b`).test(sinTextos(l)))));
        return [
            { req: 'entrada', ok: entrada, em: entrada ? 'sí' : '—', falta: 'leer el número antes del ciclo («Leer n»)' },
            { req: 'ciclo', ok: ciclo, em: ciclo ? 'sí' : '—', falta: 'usar un ciclo Para y cerrarlo con «FinPara»' },
            { req: 'limite', ok: limite, em: limite ? 'sí' : '—', falta: 'recorrer del 1 al 10 en la línea del ciclo («Para i ← 1 hasta 10 hacer»)' },
            { req: 'salida', ok: salida, em: salida ? 'sí' : '—', falta: 'escribir cada producto dentro del ciclo («Escribir n × i»)' }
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
            const nueva = completarMision('m3', 'redactor', 30, boton);
            retro('m3', true, nueva ? '¡Correcto! Entrada, ciclo controlado de 1 a 10 y producto en cada vuelta: la tabla completa.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-estructuras-repetitivas-tabla';
    const CLAVE_REFLEXION = 'ova-estructuras-repetitivas-reflexion';
    function guardarTextos() {
        try {
            localStorage.setItem(CLAVE_TEXTO, $('[data-algo]').value);
            localStorage.setItem(CLAVE_REFLEXION, $('[data-algo-reflexion]').value);
        } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarTextos() {
        try {
            $('[data-algo]').value = localStorage.getItem(CLAVE_TEXTO) || '';
            $('[data-algo-reflexion]').value = localStorage.getItem(CLAVE_REFLEXION) || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu pseudocódigo.');
    }
    function copiarM3(boton) {
        const texto = $('[data-algo]').value.trim();
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-algo]').select());
        else $('[data-algo]').select();
    }
    document.addEventListener('input', e => {
        if (e.target.hasAttribute('data-algo') || e.target.hasAttribute('data-algo-reflexion')) guardarTextos();
    });

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        const pista = caso.closest('[data-mision-casos="m1"]')
            ? 'Pista: pregunta qué repite el ciclo — ¿recorre datos, valida una entrada, automatiza o mantiene una interacción?'
            : 'Pista: haz la prueba de escritorio — valor inicial, condición, salida de cada vuelta.';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       AUTOEVALUACIÓN: los 4 criterios del formato anterior
       ===================================================== */
    function autoeval() {
        const marcados = $$('[data-autoq]').filter(c => c.checked).length;
        const nivel = $('[data-auto-nivel]');
        if (!nivel) return;
        const texto = marcados >= 4 ? 'Avanzado' : marcados >= 2 ? 'Intermedio' : 'Inicial';
        nivel.textContent = `Nivel: ${texto} · ${marcados}/4 criterios`;
    }
    document.addEventListener('change', e => { if (e.target.hasAttribute('data-autoq')) autoeval(); });

    /* =====================================================
       EVALUACIÓN: preguntas sobre estructuras repetitivas
       y su aplicación en el desarrollo de software.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Las estructuras repetitivas son:', opciones: ['Instrucciones que se ejecutan una sola vez', 'Bloques de instrucciones que se ejecutan varias veces dentro de un algoritmo', 'Variables para guardar datos', 'Programas completos'], correcta: 1,
            bien: 'Correcto. Son bloques que se ejecutan varias veces: un número determinado de veces o hasta cumplir una condición.',
            mal: 'No son variables ni programas completos: repiten instrucciones dentro del algoritmo.', objetivo: 'o1' },
        { pregunta: 'La repetición controlada (FOR) se utiliza cuando:', opciones: ['La repetición depende de una condición', 'Se conoce el número de repeticiones', 'Nunca se sabe cuándo terminar', 'Solo en videojuegos'], correcta: 1,
            bien: 'Correcto. FOR se usa cuando se conoce el número de repeticiones.',
            mal: 'Cuando la repetición depende de una condición se usa la repetición condicionada (WHILE).', objetivo: 'o1' },
        { pregunta: 'La repetición condicionada (WHILE) se utiliza cuando:', opciones: ['Se conoce exactamente el número de vueltas', 'La repetición depende de una condición', 'No hay condición de salida', 'Solo para contar del 1 al 10'], correcta: 1,
            bien: 'Correcto. WHILE repite mientras la condición se mantenga verdadera.',
            mal: 'Si conoces el número exacto de repeticiones, corresponde a la repetición controlada (FOR).', objetivo: 'o1' },
        { pregunta: 'Un ciclo que recorre la lista de estudiantes para calcular el promedio del curso es un ejemplo de:', opciones: ['Validación de datos', 'Procesamiento de datos', 'Interacción con el usuario', 'Game loop'], correcta: 1,
            bien: 'Correcto. Recorrer datos para calcular resultados es procesamiento de datos.',
            mal: 'No valida una entrada ni mantiene una interacción: procesa una lista de datos.', objetivo: 'o1' },
        { pregunta: 'Un sistema que solicita un correo hasta que el formato sea correcto usa ciclos para:', opciones: ['Procesar datos', 'Validar datos', 'Generar reportes', 'Controlar el game loop'], correcta: 1,
            bien: 'Correcto. Repite la solicitud hasta cumplir una condición válida: eso es validación.',
            mal: 'El ciclo no procesa una lista ni genera reportes: valida el dato de entrada.', objetivo: 'o1' },
        { pregunta: 'Un menú que se muestra hasta que el usuario selecciona «Salir» es un ejemplo de:', opciones: ['Interacción con el usuario', 'Validación de datos', 'Procesamiento de datos', 'Conteo'], correcta: 0,
            bien: 'Correcto. El ciclo mantiene el sistema activo mientras el usuario interactúa.',
            mal: 'El ciclo no valida un dato ni procesa una lista: mantiene la interacción con el usuario.', objetivo: 'o1' },
        { pregunta: 'El «game loop» de un videojuego es:', opciones: ['Un ciclo que se ejecuta una vez al iniciar', 'Un ciclo continuo que actualiza pantalla, acciones y lógica en tiempo real', 'Una variable de configuración', 'Un menú de opciones'], correcta: 1,
            bien: 'Correcto. El game loop repite la actualización del juego en cada iteración.',
            mal: 'El game loop no es una variable ni corre una vez: es un ciclo continuo en tiempo real.', objetivo: 'o1' },
        { pregunta: '¿Qué imprime «Para i ← 1 hasta 10 hacer: Escribir i · FinPara»?', opciones: ['10', '1', '1, 2, 3, …, 10', 'i, i, i, …, i'], correcta: 2,
            bien: 'Correcto. i toma cada valor de 1 a 10 y se escribe en cada vuelta.',
            mal: 'El Escribir está dentro del ciclo: imprime cada valor de i.', objetivo: 'o1' },
        { pregunta: 'Una ventaja de usar ciclos es que:', opciones: ['Duplican el código para mayor seguridad', 'Reducen errores humanos y optimizan el código', 'Eliminan la necesidad de condiciones', 'Hacen el algoritmo más largo'], correcta: 1,
            bien: 'Correcto. Repetir con estructura controlada reduce fallos y líneas de código.',
            mal: 'Los ciclos hacen justo lo contrario: menos duplicación y menos errores.', objetivo: 'o1' },
        { pregunta: 'En «i ← 1 · Mientras i ≤ 10: Escribir i · i ← i + 1», ¿qué hace que el ciclo termine?', opciones: ['El Escribir agota la memoria', 'La actualización i ← i + 1 hace que la condición llegue a ser falsa', 'El FinMientras la rompe siempre en la vuelta 5', 'Nada: es infinito'], correcta: 1,
            bien: 'Correcto. i sube en cada vuelta hasta superar 10 y la condición se vuelve falsa.',
            mal: 'El ciclo sí termina porque i se actualiza: llega a 11 y ya no cumple i ≤ 10.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.closest('[data-pieza]')) return tocar(b);
        if (b.closest('[data-ciclo]')) return elegir(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            ejecutar,
            'ejecutar-reiniciar': ejecutarReiniciar,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarTextos,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya aplicas las estructuras repetitivas a problemas reales de software.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
