/* =========================================================
   OVA Diagramas de flujo y pseudocódigo · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diagramas-flujo-pseudocodigo-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['embudo', 'simbolos', 'estilo', 'flujo'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { embudo: new Set(), simbolos: new Set(), estilo: new Set(), flujo: new Set() };
    const NOTAS = {
        embudo: {
            abstraccion: '<b>Abstracción de la lógica:</b> del pensamiento del programador se modelan las acciones que transforman datos de entrada en resultados (Joyanes Aguilar, 2021).',
            modelado: '<b>Modelado formal:</b> la lógica se expresa en un modelo preciso que no depende de un lenguaje de programación específico.',
            comunicacion: '<b>Comunicación de la lógica:</b> la representación es una etapa intermedia entre el análisis del problema y la codificación: comunica ideas al equipo.',
            documentacion: '<b>Documentación técnica:</b> queda como registro del sistema: facilita la documentación y el mantenimiento.',
            pensamiento: '<b>Pensamiento computacional:</b> el resultado es un algoritmo estandarizado que promueve el razonamiento estructurado. Dos formas de representarlo: gráfica (diagramas de flujo) y textual (pseudocódigo).'
        },
        simbolos: {
            terminal: '<b>Terminal (Inicio/Fin):</b> el óvalo marca el inicio o el fin del algoritmo.',
            proceso: '<b>Proceso:</b> el rectángulo representa una operación o cálculo (ej.: total ← precio × cantidad).',
            decision: '<b>Decisión:</b> el rombo indica una condición que puede ser verdadera o falsa; se rotula con «Sí» y «No».',
            es: '<b>Entrada/Salida:</b> el paralelogramo denota lectura o escritura de datos (Leer, Escribir).',
            conector: '<b>Conector:</b> el círculo pequeño indica la continuidad del flujo entre páginas o secciones.',
            linea: '<b>Línea de flujo:</b> la flecha indica la dirección de ejecución del algoritmo.'
        },
        estilo: {
            linea: '<b>Cada instrucción en una línea:</b> una acción por renglón, nada de amontonar sentencias.',
            sangria: '<b>Sangría para bloques anidados:</b> el contenido de Si, Mientras o Para se indenta para ver la jerarquía.',
            claves: '<b>Palabras clave con mayúscula inicial:</b> Si, Mientras, Para, FinProceso, Entonces, Sino…',
            comentarios: '<b>Comentarios precedidos por «//»:</b> explican el código sin ser instrucciones.',
            nombres: '<b>Variables en minúscula y significativas:</b> «edad», «promedio», «totalVentas» — nunca «x», «a1».'
        },
        flujo: {
            inicio: '<b>Inicio (terminal):</b> todo diagrama arranca con un único punto de entrada.',
            leer: '<b>Entrada «Digite su edad»:</b> el paralelogramo pide el dato al usuario.',
            edad: '<b>Proceso «Edad»:</b> el valor ingresado queda guardado en la variable edad.',
            decide: '<b>Decisión «¿Edad ≥ 18?»:</b> el rombo evalúa la condición: verdadero va por «Sí», falso por «No».',
            menor: '<b>Salida «No es mayor»:</b> rama del «No»: muestra que es menor de edad.',
            mayor: '<b>Salida «Es mayor de edad»:</b> rama del «Sí»: muestra el mensaje de mayoría.',
            fin: '<b>Fin (terminal):</b> ambas ramas se reúnen y el algoritmo termina en un único punto de salida.'
        }
    };
    const NOTA_SEL = { embudo: '[data-emb-nota]', simbolos: '[data-sim-nota]', estilo: '[data-estilo-nota]', flujo: '[data-flujo-nota]' };
    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        const nota = $(NOTA_SEL[id]);
        if (nota && NOTAS[id][boton.dataset.pieza]) {
            nota.innerHTML = NOTAS[id][boton.dataset.pieza];
            if (MOVIMIENTO) gsap.fromTo(nota, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
        }
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, boton);
    }

    /* =====================================================
       MISIÓN 3: pseudocódigo par o impar (de la actividad del original)
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const n = norm($('[data-algo]').value);
        const entrada = /(leer|pedir|solicitar|ingresar|digite)/.test(n) && /(num|n|numero)/.test(n);
        const condicion = /(si|if)/.test(n) && /(mod|%)/.test(n) && /2/.test(n) && /0/.test(n);
        const ramas = /(par)/.test(n) && /(impar)/.test(n) && /(escribir|mostrar|imprimir)/.test(n) && /(sino|else|finsi)/.test(n);
        const cierres = /(finsi|fin si)/.test(n) && /(finproceso|fin proceso|fin)/.test(n);
        return [
            { req: 'entrada', ok: entrada, em: entrada ? 'sí' : '—', falta: 'leer el número («Leer num»)' },
            { req: 'condicion', ok: condicion, em: condicion ? 'sí' : '—', falta: 'la decisión con mod («Si num mod 2 = 0 Entonces»)' },
            { req: 'ramas', ok: ramas, em: ramas ? 'sí' : '—', falta: 'ambas salidas con Sino («Es par» / «Es impar»)' },
            { req: 'cierres', ok: cierres, em: cierres ? 'sí' : '—', falta: 'los cierres («FinSi» y «FinProceso»)' }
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
            retro('m3', true, nueva ? '¡Correcto! Entrada, decisión con mod 2, ambas ramas y cierres: pseudocódigo bien formado.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-diagramas-flujo-par-impar';
    const CLAVE_REFLEXION = 'ova-diagramas-flujo-reflexion';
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
            ? 'Pista: óvalo = inicio/fin · rectángulo = proceso · rombo = decisión · paralelogramo = entrada/salida · círculo = conector.'
            : 'Pista: repasa las reglas de estilo — mayúscula inicial en palabras clave, FinSi, Leer, sangría y FinProceso.';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       AUTOEVALUACIÓN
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
       EVALUACIÓN: las 10 preguntas del cuestionario original.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué finalidad tiene un diagrama de flujo en el diseño de algoritmos?', opciones: ['Representar visualmente el flujo lógico de un proceso.', 'Traducir directamente el algoritmo a código.', 'Almacenar variables de entrada y salida.', 'Ejecutar instrucciones automáticamente.'], correcta: 0,
            bien: 'Correcto. Representa visualmente el flujo lógico de un proceso.',
            mal: 'El diagrama muestra el flujo lógico; no traduce a código ni ejecuta.', objetivo: 'o1' },
        { pregunta: '¿Qué norma define los símbolos de los diagramas de flujo?', opciones: ['ISO 9001', 'ANSI X3.5–1970 e ISO 5807:1985', 'IEEE 802.11', 'W3C HTML5'], correcta: 1,
            bien: 'Correcto. ANSI X3.5-1970 e ISO 5807:1985 definen los símbolos estandarizados.',
            mal: 'Las normas son ANSI X3.5-1970 e ISO 5807:1985.', objetivo: 'o1' },
        { pregunta: '¿Qué símbolo se usa para representar una decisión en un diagrama de flujo?', opciones: ['Óvalo', 'Rombo', 'Rectángulo', 'Paralelogramo'], correcta: 1,
            bien: 'Correcto. El rombo indica una condición verdadera o falsa.',
            mal: 'La decisión se representa con el rombo: el óvalo es terminal, el rectángulo proceso y el paralelogramo entrada/salida.', objetivo: 'o1' },
        { pregunta: 'En pseudocódigo, la palabra clave «FinSi» indica:', opciones: ['El fin del algoritmo', 'El fin de un bloque condicional', 'El inicio de un ciclo', 'La declaración de una variable'], correcta: 1,
            bien: 'Correcto. FinSi cierra el bloque condicional Si…Entonces…Sino.',
            mal: 'FinSi cierra el bloque condicional; el fin del algoritmo es FinProceso.', objetivo: 'o1' },
        { pregunta: 'Si un algoritmo no tiene un único punto de inicio, ¿qué problema genera?', opciones: ['Redundancia de código', 'Inconsistencia en el flujo', 'Mejora en la eficiencia', 'Ninguno'], correcta: 1,
            bien: 'Correcto. La buena práctica exige una sola entrada y una sola salida.',
            mal: 'Genera inconsistencia en el flujo: el estándar pide un único punto de entrada y salida.', objetivo: 'o1' },
        { pregunta: '¿Cuál instrucción está correctamente escrita en PSeInt?', opciones: ['si edad > 18 entonces', 'SI edad > 18', 'Si edad > 18 Entonces', 'Si edad mayor que 18'], correcta: 2,
            bien: 'Correcto. Mayúscula inicial en las palabras clave y el Entonces completo.',
            mal: 'La forma correcta es «Si edad > 18 Entonces»: mayúscula inicial en cada palabra clave.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante la indentación en pseudocódigo?', opciones: ['Mejora la velocidad del programa', 'Permite que el compilador entienda el código', 'Facilita la lectura y comprensión de estructuras anidadas', 'No tiene relevancia práctica'], correcta: 2,
            bien: 'Correcto. La sangría hace visible la jerarquía de los bloques anidados.',
            mal: 'La indentación facilita la lectura y comprensión de las estructuras anidadas.', objetivo: 'o1' },
        { pregunta: 'En PSeInt, ¿qué instrucción se usa para leer un dato ingresado por el usuario?', opciones: ['Ingresar', 'Escribir', 'Leer', 'Mostrar'], correcta: 2,
            bien: 'Correcto. «Leer» recibe el dato del usuario; «Escribir» muestra salidas.',
            mal: 'Se usa «Leer»: «Escribir» muestra mensajes, no recibe datos.', objetivo: 'o1' },
        { pregunta: '¿Qué ocurre si un pseudocódigo omite el «FinProceso»?', opciones: ['El programa se ejecuta igual.', 'Se genera un error lógico o de estructura.', 'Se ejecuta infinitamente.', 'El algoritmo ignora las últimas instrucciones.'], correcta: 1,
            bien: 'Correcto. FinProceso cierra el algoritmo; omitirlo rompe la estructura.',
            mal: 'Omitir FinProceso genera un error lógico o de estructura.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante aplicar estándares en la enseñanza de programación?', opciones: ['Porque garantizan uniformidad y claridad en la lógica algorítmica.', 'Porque sustituyen la práctica con lenguajes reales.', 'Porque reducen la necesidad de documentación.', 'Porque eliminan la depuración.'], correcta: 0,
            bien: 'Correcto. Los estándares garantizan uniformidad y claridad.',
            mal: 'Los estándares aportan uniformidad y claridad; no sustituyen la práctica ni eliminan la depuración.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.closest('[data-pieza]')) return tocar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarTextos,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Dominas los símbolos y las convenciones de la representación algorítmica.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
