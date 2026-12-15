/* =========================================================
   OVA Bucles: ciclos FOR y WHILE · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 2). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bucles-ciclos-for-while-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['beneficios', 'demo-for', 'demo-while', 'errores'],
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
       3.3 SIMULADOR FOR: recorrido de 1 hasta N
       (del «Simulador FOR» del formato anterior)
       ===================================================== */
    function simularFor(boton) {
        const n = parseInt($('[data-for-n]').value, 10);
        const consola = $('[data-for-consola]');
        consola.innerHTML = '';
        if (!n || n < 1) {
            escribir(consola, 'Ingresa un número mayor que 0.', 'mal');
            return;
        }
        if (n > 30) {
            escribir(consola, 'Prueba con N ≤ 30 para ver la traza completa.', 'mal');
            return;
        }
        let suma = 0;
        const lineas = [];
        for (let i = 1; i <= n; i++) {
            suma += i;
            lineas.push(`Iteración ${i}: i = ${i}, suma = ${suma}`);
        }
        lineas.push(`<span class="cm">-- Fin: ${n} iteración(es) · suma acumulada = ${suma}</span>`);
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) descubrir('demo-for', boton);
        }, MOVIMIENTO ? k * 250 : 0));
    }
    function limpiarFor() { $('[data-for-n]').value = ''; $('[data-for-consola]').innerHTML = ''; }

    /* =====================================================
       3.4 SIMULADOR WHILE: lee números hasta encontrar 0
       (del «Simulador WHILE» del formato anterior)
       ===================================================== */
    function simularWhile(boton) {
        const crudo = $('[data-while-seq]').value || '';
        const consola = $('[data-while-consola]');
        consola.innerHTML = '';
        const nums = crudo.split(',').map(v => parseInt(v.trim(), 10)).filter(v => !isNaN(v));
        if (!nums.length) {
            escribir(consola, 'Ingresa una secuencia válida (ej.: 4, 7, 2, 0, 9).', 'mal');
            return;
        }
        const lineas = [];
        let i = 0, suma = 0;
        while (i < nums.length && nums[i] !== 0) {
            suma += nums[i];
            lineas.push(`Paso ${i + 1}: lee ${nums[i]}, suma = ${suma}`);
            i++;
        }
        if (!lineas.length) lineas.push('No hubo iteraciones: el primer valor ya era 0.');
        const paroPorCero = i < nums.length && nums[i] === 0;
        lineas.push(`<span class="cm">-- Fin de ciclo: ${paroPorCero ? 'se encontró 0' : 'se acabó la lista'} · suma = ${suma}</span>`);
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) descubrir('demo-while', boton);
        }, MOVIMIENTO ? k * 400 : 0));
    }
    function limpiarWhile() { $('[data-while-seq]').value = ''; $('[data-while-consola]').innerHTML = ''; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { beneficios: new Set(), errores: new Set() };
    const NOTAS = {
        beneficios: {
            automatizan: '<b>Automatizan tareas repetitivas:</b> la misma acción se repite manualmente → se define el ciclo y su condición → cada iteración ejecuta la tarea automáticamente.',
            reducen: '<b>Reducen código y mejoran eficiencia:</b> el bucle reutiliza una sola estructura en vez de instrucciones repetidas. Menos líneas, mayor eficiencia.',
            claridad: '<b>Mayor claridad lógica:</b> con entrada, condición de inicio y fin, y seguimiento iteración por iteración, la solución queda clara y lógica.'
        },
        errores: {
            control: '<b>Variable de control:</b> debes actualizarla en cada iteración (ej.: <code>i ← i + 1</code>). Si no cambia, la condición nunca se vuelve falsa.',
            condicion: '<b>Condición mal definida:</b> verifica los límites (<code>&lt;</code>, <code>≤</code>, <code>&gt;</code>) para no perder iteraciones ni pasarte.',
            acumulador: '<b>Acumulador sin iniciar:</b> inicializa antes del ciclo (ej.: <code>suma ← 0</code>, <code>contador ← 0</code>).',
            infinito: '<b>Bucle infinito:</b> asegura una salida real — condición alcanzable y actualización de estado. Es el error más frecuente cuando no se actualiza la variable de control.'
        }
    };
    const NOTA_SEL = { beneficios: '[data-ben-nota]', errores: '[data-err-nota]' };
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
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, boton);
    }

    /* =====================================================
       MISIÓN 3: pseudocódigo de la suma hasta 0 con lista de control
       (de la Actividad 3 del formato anterior)
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const n = norm($('[data-algo]').value);
        const acumulador = /(suma|acumul|total)/.test(n) && /0|←|=/.test(n);
        const ciclo = /(mientras|while|para|for |repetir|hasta)/.test(n);
        const condicion = n.includes('0') && /(≠|!=|<>|distint|diferent|hasta|mientras)/.test(n);
        const salida = /(mostrar|escribir|imprimir|presentar|informar)/.test(n) && /(suma|total)/.test(n);
        return [
            { req: 'acumulador', ok: acumulador, em: acumulador ? 'sí' : '—', falta: 'iniciar un acumulador (ej.: «suma ← 0»)' },
            { req: 'ciclo', ok: ciclo, em: ciclo ? 'sí' : '—', falta: 'usar un ciclo («mientras» o «while»)' },
            { req: 'condicion', ok: condicion, em: condicion ? 'sí' : '—', falta: 'la condición de parada con el 0 («mientras num ≠ 0»)' },
            { req: 'salida', ok: salida, em: salida ? 'sí' : '—', falta: 'mostrar la suma total al final («escribir suma»)' }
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
            retro('m3', true, nueva ? '¡Excelente! Acumulador, ciclo con condición 0 y salida: lógica de suma acumulada correcta.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-bucles-for-while-algoritmo';
    const CLAVE_REFLEXION = 'ova-bucles-for-while-reflexion';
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

    /* Misiones 1 y 2: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        const pista = caso.closest('[data-mision-casos="m1"]')
            ? 'Pista: ¿sabes de antemano cuántas veces se repite? Sí → FOR · depende de una condición → WHILE.'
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
       EVALUACIÓN: preguntas sobre ciclos FOR y WHILE,
       selección del ciclo correcto y errores comunes.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un ciclo o bucle es:', opciones: ['Una instrucción que se ejecuta una sola vez', 'Una estructura de control que repite un conjunto de instrucciones varias veces', 'Una variable que guarda números', 'Un tipo de dato especial'], correcta: 1,
            bien: 'Correcto. Un ciclo repite un conjunto de instrucciones varias veces.',
            mal: 'Un ciclo no es una variable ni se ejecuta una vez: repite instrucciones.', objetivo: 'o1' },
        { pregunta: 'La idea clave de un bucle es:', opciones: ['Escribir el mismo código muchas veces', '«Haz esto varias veces sin escribirlo repetidamente»', 'Eliminar la condición del algoritmo', 'Ejecutar solo el último paso'], correcta: 1,
            bien: 'Correcto. El bucle repite sin duplicar el código.',
            mal: 'El bucle existe precisamente para no escribir lo mismo varias veces.', objetivo: 'o1' },
        { pregunta: '¿Cuándo es mejor usar el ciclo FOR?', opciones: ['Cuando no sabes cuántas repeticiones habrá', 'Cuando conoces la cantidad de repeticiones (ej.: recorrer 10 elementos)', 'Solo cuando hay que validar contraseñas', 'Cuando el ciclo nunca debe terminar'], correcta: 1,
            bien: 'Correcto. FOR se usa cuando el número de repeticiones es conocido.',
            mal: 'Si no conoces la cantidad, la repetición depende de una condición: eso es WHILE.', objetivo: 'o2' },
        { pregunta: '¿Cuándo es mejor usar el ciclo WHILE?', opciones: ['Cuando repites hasta que una condición cambie (ej.: leer datos hasta ingresar 0)', 'Cuando hay exactamente 10 repeticiones', 'Cuando no hay condición de salida', 'Cuando quieres un contador automático'], correcta: 0,
            bien: 'Correcto. WHILE repite mientras la condición sea verdadera.',
            mal: 'WHILE se usa cuando la repetición depende de una condición, no de un número fijo.', objetivo: 'o2' },
        { pregunta: 'En el ciclo FOR, la variable de control:', opciones: ['Debes actualizarla a mano en cada vuelta', 'Está incluida en la estructura y se actualiza automáticamente', 'No existe', 'Solo sirve para el WHILE'], correcta: 1,
            bien: 'Correcto. En FOR el contador está incluido en la estructura.',
            mal: 'En WHILE la variable se controla externamente; en FOR viene incluida.', objetivo: 'o2' },
        { pregunta: '¿Qué imprime este ciclo? «Para i ← 1 hasta 5 hacer: Escribir i»', opciones: ['5', '1', '1, 2, 3, 4, 5', 'i, i, i, i, i'], correcta: 2,
            bien: 'Correcto. i toma cada valor de 1 a 5 y se escribe en cada vuelta.',
            mal: 'El Escribir está dentro del ciclo: imprime cada valor de i, no solo el último.', objetivo: 'o1' },
        { pregunta: '¿Qué causa un bucle infinito con más frecuencia?', opciones: ['No usar comentarios en el código', 'No actualizar la variable de control', 'Usar nombres largos de variables', 'Usar FOR en lugar de WHILE'], correcta: 1,
            bien: 'Correcto. Si la variable no se actualiza, la condición nunca se vuelve falsa.',
            mal: 'Los comentarios no afectan la ejecución; el problema es no actualizar la variable de control.', objetivo: 'o3' },
        { pregunta: '¿Qué hay que hacer con un acumulador antes del ciclo?', opciones: ['Borrarlo', 'Inicializarlo (ej.: suma ← 0)', 'Multiplicarlo por 2', 'Declararlo después del FinMientras'], correcta: 1,
            bien: 'Correcto. El acumulador se inicializa antes de entrar al ciclo.',
            mal: 'Sin inicializar, la primera vuelta suma sobre un valor desconocido.', objetivo: 'o3' },
        { pregunta: 'En «Mientras num ≠ 0 hacer…», el ciclo se detiene cuando:', opciones: ['num vale exactamente 0', 'se cumplen 10 vueltas', 'la variable i llega a 5', 'el programa termina solo'], correcta: 0,
            bien: 'Correcto. La condición «num ≠ 0» se vuelve falsa cuando num es 0.',
            mal: 'El ciclo WHILE termina cuando su condición se vuelve falsa: aquí, cuando num = 0.', objetivo: 'o1' },
        { pregunta: 'La prueba de escritorio (dry run) sirve para:', opciones: ['Escribir el código más rápido', 'Simular paso a paso las iteraciones y detectar errores de lógica antes de programar', 'Evitar escribir el algoritmo', 'Contar las líneas del programa'], correcta: 1,
            bien: 'Correcto. Simular 2 o 3 vueltas en papel ayuda a detectar errores antes de programar.',
            mal: 'El dry run no reemplaza el algoritmo: lo verifica simulando cada iteración.', objetivo: 'o3' }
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
            'simular-for': simularFor,
            'limpiar-for': limpiarFor,
            'simular-while': simularWhile,
            'limpiar-while': limpiarWhile,
            'revisar-m3': revisarM3,
            'copiar-m3': copiarM3
        },
        alClic,
        alIniciar: cargarTextos,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya piensas en ciclos: cantidad conocida → FOR, condición → WHILE.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
