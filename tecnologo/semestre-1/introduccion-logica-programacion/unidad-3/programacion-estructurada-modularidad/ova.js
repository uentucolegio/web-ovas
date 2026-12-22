/* =========================================================
   OVA Modularidad y patrones algorítmicos · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 3). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-programacion-estructurada-modularidad-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['caracteristicas', 'proposito', 'patrones', 'demo-suma'],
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
       3.4 DEMO: CalcularSuma() con entrada simulada 3,7,2,8,5
       ===================================================== */
    let corriendo = false;
    function ejecutar(boton) {
        if (corriendo) return;
        const consola = $('[data-suma-consola]');
        consola.innerHTML = '';
        corriendo = true;
        const nums = [3, 7, 2, 8, 5];
        const lineas = ['<span class="kw">Llamar</span> CalcularSuma()', 'suma ← 0'];
        let suma = 0;
        nums.forEach((num, i) => {
            suma += num;
            lineas.push(`Vuelta ${i + 1}: <span class="kw">Leer</span> numero = ${num} → suma ← ${suma - num} + ${num} = <b>${suma}</b>`);
        });
        lineas.push('&gt; <span class="kw">Escribir</span> "La suma es:" <b>25</b>');
        lineas.push('<span class="cm">-- El módulo hace una sola tarea y puede reutilizarse</span>');
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { corriendo = false; descubrir('demo-suma', boton); }
        }, MOVIMIENTO ? k * 450 : 0));
    }
    function ejecutarReiniciar() { $('[data-suma-consola]').innerHTML = ''; corriendo = false; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { caracteristicas: new Set(), proposito: new Set(), patrones: new Set() };
    const NOTAS = {
        caracteristicas: {
            independencia: '<b>Independencia funcional:</b> cada módulo hace una tarea sin depender de la lógica interna de otros. Ej.: LeerDatos(), CalcularPromedio() y MostrarResultado() son independientes.',
            reutilizacion: '<b>Reutilización:</b> un módulo bien diseñado se aplica en distintos algoritmos sin reescribirse. Ej.: CalcularMaximo(lista) sirve para la mayor nota o el salario más alto.',
            legibilidad: '<b>Legibilidad:</b> el algoritmo se entiende por partes. Un menú de 60 líneas se vuelve MostrarMenu(), OpcionSumar(), OpcionRestar(), OpcionSalir().',
            mantenibilidad: '<b>Mantenibilidad:</b> los errores se encuentran y corrigen rápido: solo se revisa el módulo afectado, no todo el programa.',
            abstraccion: '<b>Abstracción:</b> importa «qué hace el módulo», no «cómo lo hace». OrdenarLista(lista) se usa sin conocer su algoritmo interno.'
        },
        proposito: {
            comprension: '<b>Facilitar la comprensión:</b> dividir en partes pequeñas reduce la complejidad. Ej.: inventario → AgregarProducto(), BuscarProducto(), EliminarProducto(), MostrarInventario().',
            verificacion: '<b>Optimizar verificación y pruebas:</b> los módulos se prueban individualmente antes de integrarlos. Ej.: prueba de escritorio solo a CalcularTotal().',
            colaborativo: '<b>Permitir trabajo colaborativo:</b> distintos programadores trabajan en paralelo. Ej.: uno hace MenuPrincipal() y otro BuscarProducto() sin interferir.',
            escalabilidad: '<b>Favorecer la escalabilidad:</b> agregar funciones es sencillo. Ej.: «Calcular Potencia» solo necesita un módulo nuevo OpcionPotencia().',
            repeticion: '<b>Reducir la repetición de código:</b> si varias partes validan un número, se crea una vez ValidarNumero(n) y cualquier módulo la usa.',
            topdown: '<b>Potenciar la abstracción algorítmica:</b> diseño top-down: primero LeerDatos(), ProcesarDatos(), GenerarInforme() a alto nivel; los detalles después.'
        }
    };
    const PATRONES = {
        acumulacion: '<span class="kw">SubProceso</span> CalcularSuma()\n    suma ← 0\n    <span class="kw">Para</span> i ← 1 <span class="kw">Hasta</span> 5 <span class="kw">Hacer</span>\n        <span class="kw">Leer</span> numero\n        suma ← suma + numero\n    <span class="kw">FinPara</span>\n    <span class="kw">Escribir</span> "La suma es:", suma\n<span class="kw">FinSubProceso</span>',
        contador: '<span class="kw">SubProceso</span> ContarAprobados()\n    contador ← 0\n    <span class="kw">Para</span> i ← 1 <span class="kw">Hasta</span> 5 <span class="kw">Hacer</span>\n        <span class="kw">Leer</span> nota\n        <span class="kw">Si</span> nota &gt;= 3 <span class="kw">Entonces</span>\n            contador ← contador + 1\n        <span class="kw">FinSi</span>\n    <span class="kw">FinPara</span>\n    <span class="kw">Escribir</span> "Aprobados:", contador\n<span class="kw">FinSubProceso</span>',
        maxmin: '<span class="kw">SubProceso</span> DeterminarMaxMin()\n    <span class="kw">Leer</span> num\n    max ← num\n    min ← num\n    <span class="kw">Para</span> i ← 2 <span class="kw">Hasta</span> 5 <span class="kw">Hacer</span>\n        <span class="kw">Leer</span> num\n        <span class="kw">Si</span> num &gt; max <span class="kw">Entonces</span>\n            max ← num\n        <span class="kw">FinSi</span>\n        <span class="kw">Si</span> num &lt; min <span class="kw">Entonces</span>\n            min ← num\n        <span class="kw">FinSi</span>\n    <span class="kw">FinPara</span>\n    <span class="kw">Escribir</span> "Máximo:", max\n    <span class="kw">Escribir</span> "Mínimo:", min\n<span class="kw">FinSubProceso</span>',
        busqueda: '<span class="kw">SubProceso</span> BuscarElemento(lista, buscado)\n    encontrado ← Falso\n    <span class="kw">Para</span> i ← 1 <span class="kw">Hasta</span> longitud(lista) <span class="kw">Hacer</span>\n        <span class="kw">Si</span> lista[i] = buscado <span class="kw">Entonces</span>\n            encontrado ← Verdadero\n        <span class="kw">FinSi</span>\n    <span class="kw">FinPara</span>\n    <span class="kw">Si</span> encontrado <span class="kw">Entonces</span>\n        <span class="kw">Escribir</span> "Elemento encontrado."\n    <span class="kw">SiNo</span>\n        <span class="kw">Escribir</span> "Elemento NO está en la lista."\n    <span class="kw">FinSi</span>\n<span class="kw">FinSubProceso</span>',
        menu: '<span class="kw">SubProceso</span> MostrarMenu()\n    <span class="kw">Escribir</span> "1. Calcular Suma"\n    <span class="kw">Escribir</span> "2. Determinar Máximo y Mínimo"\n    <span class="kw">Escribir</span> "3. Buscar un Elemento"\n    <span class="kw">Escribir</span> "4. Salir"\n<span class="kw">FinSubProceso</span>'
    };
    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        if (id === 'patrones') {
            const pre = $('[data-patron-codigo] code');
            if (pre) {
                pre.innerHTML = PATRONES[boton.dataset.pieza];
                if (MOVIMIENTO) gsap.fromTo(pre, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
            }
        } else {
            const nota = $({ caracteristicas: '[data-car-nota]', proposito: '[data-pro-nota]' }[id]);
            if (nota) {
                nota.innerHTML = NOTAS[id][boton.dataset.pieza];
                if (MOVIMIENTO) gsap.fromTo(nota, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
            }
        }
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id);
    }

    /* =====================================================
       COMPROBACIÓN BREVE: después de explorar una lámina aparece una pregunta
       en ella. El descubrimiento se gana al responder bien, no por tocar.
       COMPROBAR[id] = [{ p, ops: [[texto, pista]…], bien }]; la opción sin pista es la correcta.
       ===================================================== */
    const COMPROBAR = {
        caracteristicas: [
            { p: 'Corriges un error en <code>CalcularPromedio()</code> sin revisar los demás módulos. ¿Qué característica aprovechas?', ops: [['Reutilización', 'Reutilizar es usar el mismo módulo en otro algoritmo.'], ['Mantenibilidad'], ['Abstracción', 'Abstraer es usar un módulo sin conocer cómo funciona por dentro.']], bien: 'El error está localizado: solo revisas el módulo afectado.' }
        ],
        proposito: [
            { p: 'Ana programa <code>LeerVentas()</code> y Luis, <code>GenerarInforme()</code>, al mismo tiempo. ¿Qué propósito se cumple?', ops: [['Trabajo colaborativo'], ['Escalabilidad', 'Escalar es agregar funciones nuevas sin dañar las que ya sirven.'], ['Sin repetir código', 'Cada uno hace una tarea distinta: no se está evitando una copia.']], bien: 'Cada persona avanza en su módulo sin interferir con la otra.' }
        ],
        patrones: [
            { p: 'Hallar el precio más alto y el más bajo de la yuca en la semana.', ops: [['Contador', 'No se pregunta cuántas veces ocurre algo.'], ['Máximo–Mínimo'], ['Búsqueda', 'No hay un valor conocido que buscar.']], bien: 'Compara cada precio con el mayor y el menor encontrados.' },
            { p: 'Saber cuántos días la yuca costó más de $3.000 el kilo.', ops: [['Contador'], ['Acumulación', 'Acumular sería sumar los precios.'], ['Máximo–Mínimo', 'No se pide el precio más alto, sino cuántos días.']], bien: 'Suma 1 cada vez que se cumple la condición.' },
            { p: 'Sumar los kilos de yuca vendidos en la semana.', ops: [['Contador', 'Contar aumenta de uno en uno; aquí se suman kilos.'], ['Búsqueda', 'No hay un valor conocido que buscar.'], ['Acumulación']], bien: 'Cada día suma sus kilos al total.' }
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
       MISIÓN 3: menú modular de notas (de la actividad del original)
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const n = norm($('[data-algo]').value);
        const menu = /(menu|opcion|mostrarmenu)/.test(n) && /(leer|escribir|mostrar|opcion)/.test(n);
        const ciclo = /(mientras|repetir|hasta|while)/.test(n) && /(salir|0|6)/.test(n);
        const modulos = /(subproceso|funcion|llamar|\(\))/.test(n) && /(leernotas|calcularpromedio|determinarmaxmin|contaraprobados|buscarnota|max|promedio|buscar|aprobados)/.test(n);
        const estructura = /(proceso|subproceso|funcion|algoritmo)/.test(n) && /(finproceso|finsubproceso|finfuncion|fin proceso|fin)/.test(n);
        return [
            { req: 'menu', ok: menu, em: menu ? 'sí' : '—', falta: 'mostrar el menú y leer la opción («MostrarMenu()», «Leer opcion»)' },
            { req: 'ciclo', ok: ciclo, em: ciclo ? 'sí' : '—', falta: 'repetir hasta elegir salir («Repetir … Hasta Que opcion = 6»)' },
            { req: 'modulos', ok: modulos, em: modulos ? 'sí' : '—', falta: 'llamar módulos por tarea («LeerNotas()», «CalcularPromedio()», …)' },
            { req: 'estructura', ok: estructura, em: estructura ? 'sí' : '—', falta: 'la estructura Proceso/SubProceso con su cierre' }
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
            const nueva = completarMision('m3', 'arquitecto', 30, boton);
            retro('m3', true, nueva ? '¡Excelente! Menú repetitivo que delega cada tarea a su módulo: diseño modular correcto.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-modularidad-menu-notas';
    const CLAVE_REFLEXION = 'ova-modularidad-reflexion';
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
            ? 'Pista: acumulación suma valores · contador cuenta eventos · máximo–mínimo compara extremos · búsqueda usa una bandera · menú repite opciones.'
            : 'Pista: una tarea por módulo · reutilizar sin copiar · los errores se aíslan · importa el «qué», no el «cómo».';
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
        { pregunta: '¿Qué es la modularidad en un algoritmo?', opciones: ['Técnica para aumentar la velocidad del computador.', 'Técnica que divide un algoritmo en partes independientes.', 'Método para reducir el número de variables.', 'Proceso para convertir un pseudocódigo en código máquina.'], correcta: 1,
            bien: 'Correcto. La modularidad divide el algoritmo en partes independientes y coherentes.',
            mal: 'La modularidad divide el algoritmo en módulos independientes con una tarea específica.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la característica principal de un acumulador?', opciones: ['Disminuye su valor en cada iteración.', 'Mantiene siempre un valor fijo.', 'Se incrementa sumando valores progresivamente.', 'Actúa como condición de salida.'], correcta: 2,
            bien: 'Correcto. El acumulador suma valores progresivamente (suma ← suma + numero).',
            mal: 'El acumulador se incrementa sumando valores en cada iteración.', objetivo: 'o1' },
        { pregunta: '¿Qué condición corresponde al patrón máximo–mínimo?', opciones: ['valor = acumulador', 'valor > maximo', 'evento = contador', 'posicion ← posicion + 1'], correcta: 1,
            bien: 'Correcto. El patrón compara cada valor contra el máximo (y el mínimo) provisional.',
            mal: 'El patrón máximo–mínimo compara «valor > maximo» (y «valor < minimo»).', objetivo: 'o1' },
        { pregunta: '¿Qué elemento distingue a un contador?', opciones: ['Se inicializa en 100.', 'Cuenta eventos aumentando de uno en uno.', 'Reemplaza la búsqueda.', 'Solo se usa con valores negativos.'], correcta: 1,
            bien: 'Correcto. El contador aumenta de uno en uno cada vez que ocurre el evento.',
            mal: 'El contador cuenta eventos incrementando de uno en uno.', objetivo: 'o1' },
        { pregunta: '¿Qué significa que la búsqueda no encuentre un elemento?', opciones: ['El algoritmo falló.', 'Siempre debe encontrarse.', 'La variable bandera indica ausencia.', 'Se ejecutó un ciclo infinito.'], correcta: 2,
            bien: 'Correcto. La bandera queda en Falso y el módulo informa que el elemento no está.',
            mal: 'No encontrar es un resultado válido: la variable bandera queda indicando ausencia.', objetivo: 'o1' },
        { pregunta: 'En un menú, la opción de salida se implementa mediante:', opciones: ['Un ciclo infinito.', 'Una condición del tipo «opción = salir».', 'Un acumulador.', 'Un módulo de búsqueda.'], correcta: 1,
            bien: 'Correcto. El ciclo del menú repite hasta que la opción elegida sea salir.',
            mal: 'La salida se controla con una condición (ej.: Repetir … Hasta Que opcion = salir).', objetivo: 'o1' },
        { pregunta: 'Si el módulo de máximo–mínimo arroja valores incorrectos, ¿qué puede estar ocurriendo?', opciones: ['Falta de inicialización adecuada.', 'Exceso de módulos.', 'No existen ciclos en el algoritmo.', 'El menú está mal diseñado.'], correcta: 0,
            bien: 'Correcto. Max y min deben inicializarse con el primer valor antes del ciclo.',
            mal: 'La causa típica es mala inicialización: max y min deben arrancar con el primer valor.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes elementos es indispensable en un módulo?', opciones: ['Que sea el más extenso del algoritmo.', 'Tener una tarea específica y bien definida.', 'Generar múltiples salidas simultáneas.', 'Incluir al menos tres estructuras repetitivas.'], correcta: 1,
            bien: 'Correcto. La responsabilidad única: una tarea específica y bien definida.',
            mal: 'Lo indispensable es una tarea específica y bien definida (responsabilidad única).', objetivo: 'o1' },
        { pregunta: '¿Qué patrón se usa para identificar cuántos valores cumplen cierta condición?', opciones: ['Acumulación', 'Máximo–mínimo', 'Contador', 'Búsqueda lineal'], correcta: 2,
            bien: 'Correcto. Contar cuántos cumplen la condición es el patrón contador.',
            mal: 'Contar cuántos valores cumplen la condición corresponde al patrón contador.', objetivo: 'o1' },
        { pregunta: '¿Por qué la modularidad facilita la depuración del algoritmo?', opciones: ['Porque permite ejecutar todos los módulos al mismo tiempo.', 'Porque los errores se aíslan dentro de módulos específicos.', 'Porque elimina la necesidad de realizar pruebas.', 'Porque reduce automáticamente el número de variables.'], correcta: 1,
            bien: 'Correcto. El error queda aislado en el módulo afectado: solo se revisa ese bloque.',
            mal: 'La modularidad aísla los errores dentro de módulos específicos, facilitando encontrarlos.', objetivo: 'o1' }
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
            mensajes: { alto: '¡Excelente! Piensas en módulos: divides problemas y reutilizas patrones.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
