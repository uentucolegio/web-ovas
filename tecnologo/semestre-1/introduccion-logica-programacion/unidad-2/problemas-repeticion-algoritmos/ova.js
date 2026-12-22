/* =========================================================
   OVA Problemas de repetición en algoritmos · Familia Laboratorio de código
   (Introducción a la Lógica de Programación, unidad 2). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-problemas-repeticion-algoritmos-v1',
        xpMax: 130,                                  // 3 misiones (30+30+30) + 4 descubrimientos × 10
        descubrimientos: ['caracteristicas', 'tipos', 'demo-suma', 'estrategia'],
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
       3.3 EJEMPLO GUIADO: suma de 1 a 5 con acumulador
       ===================================================== */
    let corriendo = false;
    function ejecutar(boton) {
        if (corriendo) return;
        const consola = $('[data-suma-consola]');
        consola.innerHTML = '';
        corriendo = true;
        const lineas = ['suma ← 0'];
        let suma = 0;
        for (let i = 1; i <= 5; i++) {
            suma += i;
            lineas.push(`Vuelta ${i}: i = ${i} → suma ← ${suma - i} + ${i} = <b>${suma}</b>`);
        }
        lineas.push('&gt; <span class="kw">Escribir</span> suma → <b>15</b>');
        lineas.push('<span class="cm">-- Acumulación: sumar valores uno a uno con un acumulador</span>');
        lineas.forEach((l, k) => setTimeout(() => {
            escribir(consola, l);
            if (k === lineas.length - 1) { corriendo = false; descubrir('demo-suma', boton); }
        }, MOVIMIENTO ? k * 450 : 0));
    }
    function ejecutarReiniciar() { $('[data-suma-consola]').innerHTML = ''; corriendo = false; }

    /* =====================================================
       BLOQUES TOCABLES: marcar todas las piezas del grupo es un descubrimiento
       ===================================================== */
    const vistos = { caracteristicas: new Set(), tipos: new Set(), estrategia: new Set() };
    const NOTAS = {
        caracteristicas: {
            iteraciones: '<b>Involucran iteraciones:</b> se ejecuta una acción varias veces para alcanzar un resultado.',
            limite: '<b>Requieren condición o límite:</b> debe existir una condición clara de salida para evitar bucles infinitos.',
            variables: '<b>Usan variables de control:</b> contadores, acumuladores y variables de condición.',
            automatizan: '<b>Automatizan procesos:</b> permiten ejecutar tareas repetitivas de forma automática y eficiente.',
            meta: '<b>Buscan cumplir un objetivo:</b> la repetición continúa hasta lograr el resultado del problema.'
        },
        estrategia: {
            s1: '<b>1 · Comprender el problema:</b> qué se desea lograr, qué datos se necesitan y qué resultado se espera.',
            s2: '<b>2 · Identificar qué se repite:</b> qué instrucción se ejecutará varias veces.',
            s3: '<b>3 · Definir tipo de repetición:</b> FOR si conoces la cantidad; WHILE si depende de condición.',
            s4: '<b>4 · Definir variables de control:</b> contador, acumulador y variable de condición.',
            s5: '<b>5 · Diseñar el algoritmo:</b> inicializar, definir el ciclo, ejecutar instrucciones y actualizar variables.',
            s6: '<b>6 · Verificar condición de salida:</b> asegurar que el ciclo termine correctamente.',
            s7: '<b>7 · Probar con prueba de escritorio:</b> simular paso a paso para detectar errores.',
            s8: '<b>8 · Identificar errores comunes:</b> mala inicialización, condición incorrecta, falta de actualización, bucle infinito.'
        }
    };
    // Ejemplos en pseudocódigo de cada tipo (de las tarjetas del formato anterior)
    const EJEMPLOS = {
        conteo: 'contador ← 0\n<span class="kw">Para</span> i ← 1 <span class="kw">hasta</span> 5 <span class="kw">hacer</span>\n    <span class="kw">Leer</span> nota\n    <span class="kw">Si</span> nota ≥ 3 <span class="kw">Entonces</span> contador ← contador + 1 <span class="kw">FinSi</span>\n<span class="kw">FinPara</span>\n<span class="kw">Escribir</span> contador',
        acumulacion: 'suma ← 0\n<span class="kw">Para</span> i ← 1 <span class="kw">hasta</span> 5 <span class="kw">hacer</span>\n    suma ← suma + i\n<span class="kw">FinPara</span>\n<span class="kw">Escribir</span> suma',
        promedio: 'suma ← 0\n<span class="kw">Para</span> i ← 1 <span class="kw">hasta</span> 5 <span class="kw">hacer</span>\n    <span class="kw">Leer</span> num\n    suma ← suma + num\n<span class="kw">FinPara</span>\npromedio ← suma / 5\n<span class="kw">Escribir</span> promedio',
        validacion: '<span class="kw">Leer</span> edad\n<span class="kw">Mientras</span> edad &lt; 0 <span class="kw">hacer</span>\n    <span class="kw">Escribir</span> "Ingrese edad válida:"\n    <span class="kw">Leer</span> edad\n<span class="kw">FinMientras</span>',
        indefinida: 'opcion ← 1\n<span class="kw">Mientras</span> opcion ≠ 0 <span class="kw">hacer</span>\n    <span class="kw">Mostrar</span> menu\n    <span class="kw">Leer</span> opcion\n<span class="kw">FinMientras</span>'
    };
    function tocar(boton) {
        const grupo = boton.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        boton.classList.add('visto');
        vistos[id].add(boton.dataset.pieza);
        if (id === 'tipos') {
            const pre = $('[data-tipo-codigo] code');
            if (pre) {
                pre.innerHTML = EJEMPLOS[boton.dataset.pieza];
                if (MOVIMIENTO) gsap.fromTo(pre, { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .35 });
            }
        } else {
            const nota = $({ caracteristicas: '[data-car-nota]', estrategia: '[data-est-nota]' }[id]);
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
            { p: 'Un ciclo que suma las ventas del día nunca se detiene. ¿Qué característica le falta?', ops: [['Automatizar un proceso', 'Sí automatiza: repite solo. El problema es que no para.'], ['Una condición o límite claro'], ['Una acción que se repita', 'La acción se repite, y de más.']], bien: 'Sin una condición de salida, el ciclo es infinito.' }
        ],
        tipos: [
            { p: 'Saber cuántos días de un mes llovió en Montería. ¿Qué tipo es?', ops: [['Conteo'], ['Acumulación', 'Acumular sería sumar los milímetros de lluvia de cada día.'], ['Validación', 'No se está corrigiendo un dato mal ingresado.']], bien: 'Suma 1 cada vez que un día fue lluvioso.' },
            { p: 'Un juego pregunta «¿otra partida?» y sigue hasta que el jugador responde que no. ¿Qué tipo es?', ops: [['Conteo', 'No interesa cuántas partidas van.'], ['Validación', 'Las dos respuestas son válidas: nadie está corrigiendo un dato.'], ['Indefinida']], bien: 'Termina cuando ocurre un evento: la persona decide parar.' }
        ],
        estrategia: [
            { p: 'Al probar el algoritmo en papel, el ciclo nunca termina. ¿Qué paso debes revisar?', ops: [['Paso 1 · Comprender', 'Ya sabes qué se desea lograr; lo que falla es el final del ciclo.'], ['Paso 2 · Qué se repite', 'La instrucción se repite; lo que falla es cuándo parar.'], ['Paso 6 · Salida']], bien: 'Verifica que la condición de fin se pueda cumplir y que la variable cambie en cada vuelta.' }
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
       MISIÓN 3: notas hasta −1 con promedio (Actividad 3 del original)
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
    /** Primer ciclo Mientras o Repetir: lo de antes, lo de adentro, lo de después y su condición. */
    function cicloCondicional(L) {
        const i = L.findIndex(l => /^(?:mientras|while|repetir)\b/.test(l));
        if (i < 0) return null;
        const repite = /^repetir/.test(L[i]);
        const f = L.findIndex((l, k) => k > i && (repite ? /^(?:hasta|mientras) que\b/ : /^(?:finmientras|end ?while)\b/).test(l));
        return { repite, antes: L.slice(0, i), dentro: f < 0 ? [] : L.slice(i + 1, f), despues: f < 0 ? [] : L.slice(f + 1), cond: repite ? (L[f] || '') : L[i], cerrado: f > 0 };
    }
    const tiene = (l, v) => !!v && new RegExp(`\\b${v}\\b`).test(sinTextos(l));
    const iniciaEn0 = (lineas, v) => !!v && lineas.some(l => new RegExp(`\\b${v} ?[←=] ?(?:\\w+ ?[←=] ?)*0(?![\\d.])`).test(l));
    /** Línea que acumula un dato: suma ← suma + num. */
    function acumulado(lineas) {
        for (let k = 0; k < lineas.length; k++) {
            const m = lineas[k].match(/\b(\w+) ?[←=] ?(?:\1 ?\+ ?([a-z_]\w*)|([a-z_]\w*) ?\+ ?\1\b)/) || lineas[k].match(/\b(\w+) ?\+= ?([a-z_]\w*)/);
            if (m) return { v: m[1], dato: m[2] || m[3], k };
        }
        return { k: -1 };
    }
    /** El dato se lee antes de la condición y otra vez en cada vuelta, sin perder ni repetir valores. */
    function lecturaCorrecta(c, a) {
        const leeAdentro = c.dentro.map((l, k) => (LEER.test(l) && tiene(l, a.dato) ? k : -1)).filter(k => k >= 0);
        if (!leeAdentro.length) return false;
        const leeAntes = c.antes.some(l => LEER.test(l) && tiene(l, a.dato));
        if (c.repite) return !leeAntes && leeAdentro[0] < a.k;
        if (leeAntes) return leeAdentro.length === 1 && leeAdentro[0] > a.k;
        return c.antes.some(l => new RegExp(`\\b${a.dato} ?[←=] ?-?\\d`).test(l)) && leeAdentro[0] < a.k;
    }
    function medirM3() {
        const L = lineasDe($('[data-algo]').value), c = cicloCondicional(L);
        const a = c ? acumulado(c.dentro) : { k: -1 };
        const m = c && c.dentro.map(l => l.match(/\b(\w+) ?[←=] ?(?:\1 ?\+ ?1|1 ?\+ ?\1)\b/) || l.match(/\b(\w+) ?(?:\+= ?1\b|\+\+)/)).find(Boolean);
        const cont = m ? m[1] : null;
        const acumulador = !!c && iniciaEn0(c.antes, a.v) && iniciaEn0(c.antes, cont);
        // En Repetir, el −1 también se lee adentro: hay que dejarlo fuera de la suma con un Si
        const ciclo = !!c && c.cerrado && a.k >= 0 && !!cont && lecturaCorrecta(c, a) && (!c.repite || c.dentro.slice(0, a.k).some(l => /^si\b/.test(l)));
        const condicion = !!c && (c.repite && /^hasta/.test(c.cond) ? /\w ?= ?-1\b/ : /# ?-1\b|> ?-1\b|>= ?0(?![\d.])/).test(c.cond) && (!a.dato || tiene(c.cond, a.dato));
        const div = a.v && cont ? new RegExp(`\\b${a.v} ?/ ?${cont}\\b`) : null;
        const kDiv = div ? c.despues.findIndex(l => div.test(sinTextos(l))) : -1;
        const guarda = kDiv >= 0 ? (c.despues[kDiv].match(/\b(\w+) ?[←=]/) || [])[1] : null;
        const salida = kDiv >= 0 && (ESCRIBIR.test(c.despues[kDiv]) || c.despues.slice(kDiv + 1).some(l => ESCRIBIR.test(l) && tiene(l, guarda)));
        return [
            { req: 'acumulador', ok: acumulador, em: acumulador ? 'sí' : '—', falta: 'iniciar en 0, antes del ciclo, el acumulador y el contador («suma ← 0», «contador ← 0»)' },
            { req: 'ciclo', ok: ciclo, em: ciclo ? 'sí' : '—', falta: 'un ciclo cerrado con «FinMientras» que sume la nota, aumente el contador y lea la siguiente; la primera se lee antes del ciclo' },
            { req: 'condicion', ok: condicion, em: condicion ? 'sí' : '—', falta: 'la condición de parada con −1 en la línea del ciclo («Mientras nota ≠ −1»)' },
            { req: 'salida', ok: salida, em: salida ? 'sí' : '—', falta: 'después del ciclo, calcular y escribir el promedio («promedio ← suma / contador»)' }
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
            retro('m3', true, nueva ? '¡Excelente! Acumulador, contador, ciclo con parada en −1 y promedio final. Mejora: divide solo Si contador > 0, por si la primera nota es −1.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    const CLAVE_TEXTO = 'ova-problemas-repeticion-promedio';
    const CLAVE_REFLEXION = 'ova-problemas-repeticion-reflexion';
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
            ? 'Pista: conteo = contar elementos · acumulación = sumar/totalizar valores · validación = repetir hasta dato correcto.'
            : 'Pista: revisa inicialización, condición y actualización de la variable de control.';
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
       EVALUACIÓN: tipos de problemas de repetición y estrategia.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Los problemas de repetición son situaciones en las que:', opciones: ['Las instrucciones se ejecutan una sola vez', 'Una o varias instrucciones deben ejecutarse múltiples veces para lograr un resultado', 'No se usan ciclos', 'Solo aparecen en videojuegos'], correcta: 1,
            bien: 'Correcto. Se resuelven utilizando estructuras repetitivas (ciclos).',
            mal: 'Su característica es repetir instrucciones varias veces; por eso se resuelven con ciclos.', objetivo: 'o1' },
        { pregunta: 'Un problema de conteo se utiliza para:', opciones: ['Sumar valores', 'Contar cuántas veces ocurre algo', 'Validar una contraseña', 'Mostrar un menú'], correcta: 1,
            bien: 'Correcto. Conteo = contar cuántas veces ocurre algo (ej.: cuántas notas son mayores o iguales a 3).',
            mal: 'Sumar valores es acumulación; validar una contraseña es validación.', objetivo: 'o1' },
        { pregunta: 'Un problema de acumulación se utiliza para:', opciones: ['Contar elementos', 'Validar entradas', 'Sumar valores', 'Repetir un menú'], correcta: 2,
            bien: 'Correcto. Acumulación = sumar valores en un acumulador (ej.: suma ← suma + i).',
            mal: 'Contar elementos es conteo; la acumulación suma valores.', objetivo: 'o1' },
        { pregunta: 'Un problema de promedio se basa en:', opciones: ['Solo validación', 'Acumulación + conteo', 'Solo una condición de salida', 'Un bucle infinito'], correcta: 1,
            bien: 'Correcto. El promedio acumula los valores y cuenta cuántos hay: suma / contador.',
            mal: 'El promedio necesita acumular los valores y contarlos: combina ambos tipos.', objetivo: 'o1' },
        { pregunta: 'Un problema de validación se repite hasta que:', opciones: ['Se cumplen 10 vueltas', 'El usuario ingresa un valor correcto', 'El contador llega a 0', 'El programa se cierra'], correcta: 1,
            bien: 'Correcto. La repetición continúa hasta que el dato ingresado sea correcto.',
            mal: 'En validación no hay un número fijo de vueltas: se repite hasta el dato correcto.', objetivo: 'o1' },
        { pregunta: 'La repetición indefinida se ejecuta hasta que:', opciones: ['El contador llega a su límite', 'Ocurre un evento (ej.: elegir «salir» del menú)', 'Se escriben 100 líneas', 'La suma es 0'], correcta: 1,
            bien: 'Correcto. Termina cuando ocurre un evento, no al llegar a un número fijo.',
            mal: 'La repetición indefinida depende de un evento, no de un límite de contador.', objetivo: 'o1' },
        { pregunta: 'En la estrategia de solución, elegir entre FOR y WHILE corresponde al paso:', opciones: ['Comprender el problema', 'Definir el tipo de repetición', 'Prueba de escritorio', 'Identificar errores comunes'], correcta: 1,
            bien: 'Correcto. FOR si conoces la cantidad; WHILE si depende de una condición.',
            mal: 'Elegir el ciclo es definir el tipo de repetición; comprender es el primer paso.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve la prueba de escritorio en la estrategia?', opciones: ['Para escribir el código más bonito', 'Para simular el algoritmo paso a paso y detectar errores', 'Para evitar usar ciclos', 'Para saltarse el diseño'], correcta: 1,
            bien: 'Correcto. Simular la ejecución paso a paso ayuda a detectar errores antes de programar.',
            mal: 'La prueba de escritorio verifica el algoritmo simulándolo; no reemplaza el diseño.', objetivo: 'o1' },
        { pregunta: '«opcion ← 1 · Mientras opcion ≠ 0 hacer: Mostrar menú · Leer opcion» es un ejemplo de:', opciones: ['Conteo', 'Acumulación', 'Repetición indefinida', 'Promedio'], correcta: 2,
            bien: 'Correcto. El menú se repite hasta que ocurre el evento «opcion = 0».',
            mal: 'No cuenta ni acumula: repite hasta que ocurre un evento — indefinida.', objetivo: 'o1' },
        { pregunta: 'Un error común al resolver problemas de repetición es:', opciones: ['Inicializar el acumulador en 0', 'Olvidar actualizar la variable de control y caer en un bucle infinito', 'Usar la condición de salida correcta', 'Definir las variables antes del ciclo'], correcta: 1,
            bien: 'Correcto. Falta de actualización → la condición nunca se vuelve falsa → bucle infinito.',
            mal: 'Inicializar en 0 y definir variables son prácticas correctas, no errores.', objetivo: 'o1' }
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
            mensajes: { alto: '¡Excelente! Reconoces los patrones de repetición y los resuelves con el ciclo correcto.' }
        }
    });
    document.addEventListener('click', explicarCaso);
})();
