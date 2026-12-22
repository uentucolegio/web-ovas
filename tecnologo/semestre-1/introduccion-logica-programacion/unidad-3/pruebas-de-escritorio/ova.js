/* =========================================================
   OVA Pruebas de escritorio · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-pruebas-de-escritorio-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['permite', 'errores', 'fases', 'ejemplo'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* =====================================================
       BLOQUES TOCABLES: al tocar todas las piezas aparece una pregunta; acertarla es el descubrimiento
       ===================================================== */
    const vistos = { permite: new Set(), errores: new Set(), fases: new Set(), ejemplo: new Set() };
    const NOTAS = {
        permite: {
            variables: '<b>Comprender el comportamiento de cada variable:</b> ves cómo cambia su valor instrucción a instrucción.',
            rutas: '<b>Verificar las rutas lógicas:</b> compruebas qué camino toma el flujo en cada condición y en cada ciclo.',
            temprano: '<b>Detectar errores antes de programar:</b> los fallos se encuentran en papel, no en ejecución.',
            congruencia: '<b>Congruencia entrada–proceso–salida:</b> verificas que la salida corresponde a lo que el algoritmo debía producir.',
            costos: '<b>Reducir costos:</b> depurar en diseño es mucho más barato que corregir fallos en etapas posteriores.'
        },
        errores: {
            condiciones: '<b>Condiciones incompletas:</b> casos que la decisión no cubre; la traza muestra caminos sin salida.',
            infinitos: '<b>Ciclos infinitos:</b> si la condición nunca se vuelve falsa, la tabla de traza crece sin terminar.',
            acumuladores: '<b>Acumuladores con valores erróneos:</b> la suma registrada paso a paso no coincide con lo esperado.',
            inicializacion: '<b>Falta de inicialización:</b> una variable sin valor inicial produce resultados impredecibles en la traza.',
            alcance: '<b>Errores de alcance o redefinición:</b> una variable se redefine por error o se usa donde no existe.',
            esperado: '<b>Diferencia entre lo esperado y lo real:</b> lo que el algoritmo hace de verdad frente a lo que se quiso hacer.'
        },
        fases: {
            variables: '<b>1 · Identificación de variables:</b> listar nombre, tipo de dato, rol dentro del algoritmo y valor inicial. Ninguna variable sin seguimiento.',
            traza: '<b>2 · Construcción de la tabla de traza:</b> sus columnas son: paso, instrucción evaluada, variables, condición (V/F), ruta, salida y observación.',
            casos: '<b>3 · Selección de casos de prueba:</b> caso normal (valores comunes), caso borde o límite (valores justo en el límite de una condición o pegados a él) y caso error (entradas inválidas).',
            ejecucion: '<b>4 · Ejecución paso a paso:</b> recorrer en orden estricto: evaluar condición, actualizar variables, registrar en la tabla y generar la salida. Aquí se detectan los errores por una unidad, llamados <i>off-by-one</i> (Joyanes, 2020).',
            analisis: '<b>5 · Análisis de resultados:</b> ¿coinciden con lo esperado?, ¿se cubrieron todos los escenarios? Si hay fallas, se corrige el pseudocódigo o el diagrama y se repite la prueba.'
        }
    };
    // Tablas de traza del ejemplo (del formato anterior)
    const TRAZAS = {
        normal: `<table><thead><tr><th>Paso</th><th>Instrucción</th><th>num</th><th>Condición</th><th>Salida</th><th>Observación</th></tr></thead>
            <tbody><tr><td>1</td><td>Leer num</td><td>5</td><td>—</td><td>—</td><td>Entrada válida</td></tr>
            <tr><td>2</td><td>num &gt; 0</td><td>5</td><td>V</td><td>"Positivo"</td><td>No continúa a otros casos</td></tr></tbody></table>`,
        borde: `<table><thead><tr><th>Paso</th><th>Instrucción</th><th>num</th><th>Condición</th><th>Salida</th></tr></thead>
            <tbody><tr><td>1</td><td>Leer num</td><td>0</td><td>—</td><td>—</td></tr>
            <tr><td>2</td><td>num &gt; 0</td><td>0</td><td>F</td><td>—</td></tr>
            <tr><td>3</td><td>num &lt; 0</td><td>0</td><td>F</td><td>—</td></tr>
            <tr><td>4</td><td>Escribir "Cero"</td><td>0</td><td>—</td><td>"Cero"</td></tr></tbody></table>`,
        error: `<table><thead><tr><th>Paso</th><th>Entrada</th><th>Resultado</th><th>Observación</th></tr></thead>
            <tbody><tr><td>1</td><td>"hola"</td><td>Error</td><td>No existe validación de tipo</td></tr></tbody></table>
            <p class="traza-nota">El algoritmo no valida el tipo de dato: la simulación deja ver que falta una validación de entrada.</p>`
    };
    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        if (id === 'ejemplo') {
            const panel = $('[data-traza-panel]');
            if (panel) {
                panel.innerHTML = TRAZAS[boton.dataset.pieza];
                if (MOVIMIENTO) gsap.fromTo(panel, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
            }
        } else {
            const nota = $({ permite: '[data-per-nota]', errores: '[data-err-nota]', fases: '[data-fase-nota]' }[id]);
            if (nota) {
                nota.innerHTML = NOTAS[id][boton.dataset.pieza];
                if (MOVIMIENTO) gsap.fromTo(nota, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
            }
        }
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }
    const PREGUNTAS = {
        permite: { p: 'La tabla muestra que, con num = 12, el flujo entró por el Sino y no por el Entonces. ¿Qué verificaste?', o: ['La ruta lógica', 'El costo de depuración', 'La velocidad del programa'], ok: 0,
            bien: 'Seguiste el camino que tomó el flujo en la condición: esa es la ruta lógica.', mal: 'Entonces y Sino son caminos. ¿Qué se comprueba al seguirlos?' },
        errores: { p: 'Si nota &gt; 3 escribe «Aprobó»; si nota &lt; 3 escribe «Reprobó». Con nota = 3 no escribe nada. ¿Qué error es?', o: ['Ciclo infinito', 'Condiciones incompletas', 'Variable sin inicializar'], ok: 1,
            bien: 'Ninguna de las dos condiciones cubre el valor 3: ese caso quedó sin salida.', mal: 'No hay ciclos y nota sí tiene valor. ¿Qué pasa con el 3 en las dos condiciones?' },
        fases: { p: 'Ya tienes la lista de variables y la tabla de traza vacía. ¿Qué haces ahora?', o: ['Analizar los resultados', 'Ejecutar paso a paso', 'Elegir los casos de prueba'], ok: 2,
            bien: 'Es la fase 3: sin valores de entrada no puedes ejecutar ni analizar.', mal: 'Para llenar la tabla necesitas algo antes: ¿con qué valores vas a probar?' },
        ejemplo: { p: 'Ahora con num = −4: ¿qué da num &gt; 0 y qué se escribe al final?', o: ['V · "Positivo"', 'F · "Negativo"', 'F · "Cero"'], ok: 1,
            bien: 'num &gt; 0 da F, luego num &lt; 0 da V y se escribe "Negativo".', mal: 'Evalúa primero num &gt; 0 y, si da F, evalúa num &lt; 0.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), q = PREGUNTAS[id];
        if (!caja || !caja.hidden || estado.descubrimientos[id]) return;
        caja.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div class="botones">${q.o.map((t, i) => `<button type="button" class="btn btn-suave" data-resp="${i}">${t}</button>`).join('')}</div><p class="retro"></p>`;
        caja.hidden = false;
    }
    function responder(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba, q = PREGUNTAS[id];
        const ok = +boton.dataset.resp === q.ok, r = $('.retro', caja);
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? q.bien : q.mal}`;
        if (!ok) return;
        $$('button', caja).forEach(b => { b.disabled = true; });
        descubrir(id, boton);
    }

    /* =====================================================
       MISIÓN 3: prueba de escritorio de VerificarMayor con num = 10
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const n = norm($('[data-algo]').value)
            .replace(/\b(v|verdadero)\s*[\/o]\s*(f|falso)\b/g, ' ')            // «V/F» no es una respuesta
            .replace(/\bno es (verdadero|verdadera|cierto)\b/g, 'falso').replace(/\bno es (falso|falsa)\b/g, 'verdadero');
        const variable = /\bnum\b/.test(n) && /\b10\b/.test(n);
        const lineas = n.split(/\n|;/).filter(l => /[a-z]/.test(l)).length;
        const pasos = (/paso\s*1\b/.test(n) && /paso\s*2\b/.test(n)) || lineas >= 2;
        // Con num = 10, num > 10 es Falso: no se acepta Verdadero
        const verdadera = /\b(verdader[oa]|true|v|si (se )?cumple)\b/.test(n);
        const falsa = /\b(fals[oa]|false|f|no (se )?cumple|no es mayor)\b/.test(n);
        const condicion = /(>|mayor (que|a))\s*10/.test(n) && falsa && !verdadera;
        const escribeMayor = /(escribir|escribe|mostrar|muestra|imprimir|imprime|salida|mensaje)[^\n.;]{0,25}(?<!no )\bes mayor/.test(n) || /mayor (o|u) igual/.test(n);
        const salida = /(escribir|escribe|mostrar|muestra|imprimir|imprime|salida|mensaje)/.test(n) && /menor (o|u) igual/.test(n) && !escribeMayor;
        return [
            { req: 'variable', ok: variable, em: variable ? 'sí' : '—', falta: 'identificar la variable («num = 10», «Leer num»)' },
            { req: 'pasos', ok: pasos, em: pasos ? 'sí' : '—', falta: 'registrar al menos dos pasos («Paso 1…», «Paso 2…»)' },
            { req: 'condicion', ok: condicion, em: condicion ? 'sí' : '—', falta: 'evaluar num > 10 con num = 10 y decir si da V o F (¿10 es mayor que 10?)' },
            { req: 'salida', ok: salida, em: salida ? 'sí' : '—', falta: 'escribir solo la salida que muestra el algoritmo con num = 10' }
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
            const nueva = completarMision('m3', 'verificador', 30, boton);
            retro('m3', true, nueva ? '¡Excelente! Variables, pasos, condición V/F y salida: tu traza sigue el procedimiento estándar.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-pruebas-escritorio-traza';
    const CLAVE_REFLEXION = 'ova-pruebas-escritorio-reflexion';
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
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes seguir editando y copiar tu traza.');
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
            ? 'Pista: normal = valor común · borde = justo en el límite o pegado a él · error = entrada inválida.'
            : 'Pista: en la traza se registra cada paso: instrucción, variables, condición V/F y salida.';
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
        { pregunta: '¿Cuál es el propósito principal de una prueba de escritorio?', opciones: ['Evaluar el rendimiento del programa en un computador.', 'Simular manualmente la ejecución de un algoritmo para verificar su lógica.', 'Convertir el pseudocódigo en un lenguaje de programación.', 'Crear interfaces gráficas para representar procesos.'], correcta: 1,
            bien: 'Correcto. Simula la ejecución a mano para verificar la lógica antes de programar.',
            mal: 'La prueba de escritorio simula la ejecución manualmente para verificar la lógica.', objetivo: 'o1' },
        { pregunta: '¿Cuál elemento es indispensable en una tabla de traza?', opciones: ['El nombre del programador.', 'La cantidad de líneas del algoritmo.', 'El estado de las variables en cada paso.', 'El tiempo estimado de ejecución.'], correcta: 2,
            bien: 'Correcto. La traza registra el estado de las variables paso a paso.',
            mal: 'Lo indispensable es registrar el estado de las variables en cada paso.', objetivo: 'o1' },
        { pregunta: 'Al evaluar la condición de un condicional, ¿qué debe hacerse?', opciones: ['Ignorar la condición y avanzar.', 'Registrar únicamente la salida final.', 'Determinar si es verdadera o falsa y seguir la ruta correspondiente.', 'Reiniciar el algoritmo desde el inicio.'], correcta: 2,
            bien: 'Correcto. Se evalúa V/F y se sigue la ruta que tome el flujo.',
            mal: 'Se determina si la condición es V o F y se registra la ruta correspondiente.', objetivo: 'o1' },
        { pregunta: '¿Qué tipo de caso verifica el comportamiento ante entradas extremas o límites?', opciones: ['Caso normal', 'Caso borde', 'Caso error', 'Caso aleatorio'], correcta: 1,
            bien: 'Correcto. El caso borde evalúa valores extremos o justo en el límite de la condición.',
            mal: 'Las entradas extremas o en el límite corresponden al caso borde.', objetivo: 'o1' },
        { pregunta: 'Si en la simulación un ciclo nunca deja de cumplirse, ¿qué problema se identifica?', opciones: ['Falta de variables de entrada', 'Un ciclo infinito debido a una condición mal formulada', 'Exceso de pasos en la tabla de traza', 'Una salida repetida correctamente'], correcta: 1,
            bien: 'Correcto. La prueba detectó un ciclo infinito: la condición está mal formulada.',
            mal: 'Un ciclo que nunca termina en la traza revela una condición mal formulada.', objetivo: 'o1' },
        { pregunta: '¿Cuál valor corresponde a un caso error para un algoritmo que solicita un número entero?', opciones: ['10', '0', '–5', '"hola"'], correcta: 3,
            bien: 'Correcto. «hola» no es un número: es una entrada inválida.',
            mal: 'El caso error usa entradas inválidas: «hola» no es un número entero.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante registrar la actualización de variables?', opciones: ['Para identificar cambios inesperados que alteren la lógica del algoritmo.', 'Para decorar la tabla de traza.', 'Porque es obligatorio en todos los lenguajes de programación.', 'Para reducir el número de pasos en la simulación.'], correcta: 0,
            bien: 'Correcto. Registrar cada cambio permite detectar alteraciones inesperadas de la lógica.',
            mal: 'Registrar las variables identifica cambios inesperados que alteran la lógica.', objetivo: 'o1' },
        { pregunta: '¿Qué debe hacerse cuando se ejecuta una estructura repetitiva en la traza?', opciones: ['Registrar solo el último valor del ciclo.', 'Simular cada iteración y actualizar las variables en cada paso.', 'Ignorar el ciclo y continuar con la siguiente instrucción.', 'Ejecutar manualmente solo la primera iteración.'], correcta: 1,
            bien: 'Correcto. Cada iteración se simula y las variables se actualizan paso a paso.',
            mal: 'Se simula cada iteración con la actualización de variables en cada paso.', objetivo: 'o1' },
        { pregunta: 'Si la traza es correcta en el caso normal pero incorrecta en el caso borde, ¿qué significa?', opciones: ['El algoritmo es completamente correcto.', 'El algoritmo solo funciona con datos promedios.', 'El algoritmo tiene un error lógico relacionado con los límites de entrada.', 'No se debe usar la prueba de escritorio.'], correcta: 2,
            bien: 'Correcto. Fallar en el borde revela un error lógico en los límites de entrada.',
            mal: 'Significa un error lógico en los límites: el algoritmo falla justo en el umbral.', objetivo: 'o1' },
        { pregunta: '¿Por qué las pruebas de escritorio son esenciales antes de programar?', opciones: ['Porque sustituyen la necesidad de usar un lenguaje de programación.', 'Porque permiten verificar la lógica del algoritmo y detectar errores tempranos.', 'Porque evitan el uso de estándares de representación.', 'Porque garantizan que el software no tendrá fallas en producción.'], correcta: 1,
            bien: 'Correcto. Verifican la lógica y detectan errores tempranos, antes de codificar.',
            mal: 'Son esenciales porque verifican la lógica y detectan errores tempranos.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.resp !== undefined) return responder(b);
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
            mensajes: { alto: '¡Excelente! Verificas algoritmos con trazas antes de escribir una línea de código.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
