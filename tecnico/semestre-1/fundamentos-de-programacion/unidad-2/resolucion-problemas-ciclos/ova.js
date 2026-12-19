/* =========================================================
   OVA Resolución de problemas con ciclos · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-resolucion-problemas-ciclos-v1',
        xpMax: 160,                                  // 3 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['acumulacion', 'conteo', 'busqueda', 'seleccion', 'matriz', 'validacion'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });

    /* ==== KIT INICIO · piezas comunes de los OVAs de Fundamentos de programación ==== */
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar } = ova;
    const esperar = ms => (MOVIMIENTO ? ms : 0);
    const pulso = (el, color) => { if (el) gsap.fromTo(el, { scale: 1.35, color: color || '#f59e0b' }, { scale: 1, color: '', duration: .5, ease: 'back.out(3)', clearProps: 'color,transform' }); };
    const sacudir = el => { if (el) gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); };
    /** Escribe una línea en una consola (o la vacía con texto null). */
    function escribir(consola, texto, clase) {
        if (!consola) return;
        if (texto === null) { consola.innerHTML = ''; return; }
        const d = document.createElement('div'); d.textContent = texto; if (clase) d.className = clase;
        consola.appendChild(d); consola.scrollTop = consola.scrollHeight;
        gsap.from(d, { x: 24, opacity: 0, duration: .3, ease: 'power2.out' });
    }
    /** Convierte lo que escribe el estudiante en un número: acepta $, 114.000, 114000 y 2,5 */
    function aNumero(v) {
        let s = String(v).trim().replace(/[$\s]/g, '');
        if (/^-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, '');
        else s = s.replace(',', '.');
        return s === '' ? NaN : Number(s);
    }
    /** Texto normalizado para comparar código: sin espacios, minúsculas, ← como <-, × como * */
    const normCodigo = v => String(v).trim().toLowerCase().replace(/\s+/g, '').replace(/×/g, '*').replace(/←/g, '<-').replace(/[“”"]/g, "'").replace(/≥/g, '>=').replace(/≤/g, '<=');

    /* ---------- Traza: código que se ejecuta paso a paso ----------
       <div class="traza" data-programa="id"> <pre class="codigo"><code data-codigo></code></pre>
         <div class="traza-panel"><div class="consola" data-consola aria-live="polite"></div></div>
         <p class="traza-nota" data-nota></p> <div class="traza-botones">…data-traza="paso|reproducir|reiniciar"…</div></div>
       PROGRAMAS[id] = { lineas: [...], vars: ['i', …], pasos: () => [{ linea, vars, salida, nota, fin }], desc, alPaso, alReiniciar } */
    class Traza {
        constructor(raiz, prog) {
            this.raiz = raiz; this.prog = prog; this.temporizador = null;
            this.codigo = $('[data-codigo]', raiz);
            this.codigo.innerHTML = prog.lineas.map((l, n) => `<span class="linea" data-n="${n}">${l || ' '}</span>`).join('');
            const panel = $('.traza-panel', raiz), consola = $('[data-consola]', raiz);
            (prog.vars || []).forEach(v => {
                const d = document.createElement('div'); d.className = 'traza-dato';
                d.innerHTML = `<span>${v}</span><b data-var="${v}">—</b>`;
                panel.insertBefore(d, consola);
            });
            $$('[data-traza]', raiz).forEach(b => b.addEventListener('click', () => this[b.dataset.traza]()));
            this.reiniciar();
        }
        reiniciar() {
            this.pausar();
            this.pasos = this.prog.pasos(this); this.k = 0;
            $$('.linea', this.codigo).forEach(l => l.classList.remove('activa'));
            $$('[data-var]', this.raiz).forEach(v => { v.textContent = '—'; });
            escribir($('[data-consola]', this.raiz), null);
            $('[data-nota]', this.raiz).innerHTML = this.prog.notaInicial || 'Pulsa <b>Paso</b> para ejecutar una instrucción o <b>Reproducir</b> para verlo completo.';
            const bp = $('[data-traza="paso"]', this.raiz); if (bp) bp.disabled = false;
            if (this.prog.alReiniciar) this.prog.alReiniciar(this);
        }
        paso() {
            if (this.k >= this.pasos.length) return;
            const s = this.pasos[this.k++];
            $$('.linea', this.codigo).forEach(l => l.classList.toggle('activa', +l.dataset.n === s.linea));
            const activa = $(`.linea[data-n="${s.linea}"]`, this.codigo);
            if (activa) { gsap.fromTo(activa, { x: -6 }, { x: 0, duration: .3, ease: 'power2.out' }); activa.scrollIntoView({ block: 'nearest' }); }
            Object.entries(s.vars || {}).forEach(([k, v]) => {
                const e = $(`[data-var="${k}"]`, this.raiz); if (!e) return;
                const t = String(v); if (e.textContent !== t) { e.textContent = t; pulso(e); }
            });
            if (s.salida !== undefined) [].concat(s.salida).forEach(t => escribir($('[data-consola]', this.raiz), '> ' + t));
            if (s.nota) $('[data-nota]', this.raiz).innerHTML = s.nota;
            if (this.prog.alPaso) this.prog.alPaso(s, this);
            if (this.k >= this.pasos.length) {
                this.pausar();
                const bp = $('[data-traza="paso"]', this.raiz); if (bp) bp.disabled = true;
                if (this.prog.desc) descubrir(this.prog.desc, $('[data-nota]', this.raiz));
            }
        }
        reproducir() {
            if (this.temporizador) { this.pausar(); return; }
            if (this.k >= this.pasos.length) this.reiniciar();
            const b = $('[data-traza="reproducir"]', this.raiz); if (b) b.innerHTML = `${I('pause')} Pausar`;
            this.paso();
            this.temporizador = setInterval(() => this.paso(), MOVIMIENTO ? 700 : 60);
        }
        pausar() {
            clearInterval(this.temporizador); this.temporizador = null;
            const b = $('[data-traza="reproducir"]', this.raiz); if (b) b.innerHTML = `${I('play')} Reproducir`;
        }
    }
    const trazas = [];
    function montarTrazas(PROGRAMAS) {
        $$('.traza[data-programa]').forEach(t => { const p = PROGRAMAS[t.dataset.programa]; if (p) trazas.push(new Traza(t, p)); });
    }

    /* ---------- Tarjetas que se revelan: <div data-revelar-grupo data-desc="id"> con .revela > button[data-revelar] ---------- */
    function revelar(b) {
        const tarjeta = b.closest('.revela'), grupo = b.closest('[data-revelar-grupo]');
        if (!tarjeta || tarjeta.classList.contains('abierta')) return;
        tarjeta.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        $$('[data-oculto]', tarjeta).forEach(e => { e.hidden = false; gsap.from(e, { y: 10, opacity: 0, duration: .35 }); });
        if (grupo && $$('.revela', grupo).every(t => t.classList.contains('abierta'))) descubrir(grupo.dataset.desc, tarjeta);
    }

    /* ---------- Práctica por casos que da un descubrimiento (no una misión) ----------
       <div data-practica="id"> <div class="m3-caso" data-correcta="a" data-explica="…"><p>…</p><div><button data-popcion="a">…</button>…</div></div> … </div> */
    function practicar(b) {
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-practica]');
        if (!caso || caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        const ok = b.dataset.popcion === caso.dataset.correcta;
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) { caso.classList.add('resuelto'); gsap.fromTo(caso, { scale: 1.04 }, { scale: 1, duration: .4 }); }
        else sacudir(caso);
        let ex = $('.p-explica', caso);
        if (caso.dataset.explica || caso.dataset.pista) {
            if (!ex) { ex = document.createElement('p'); ex.className = 'p-explica'; caso.appendChild(ex); }
            ex.innerHTML = ok ? `${I('circle-check')} ${caso.dataset.explica || '¡Correcto!'}` : `${I('lightbulb')} ${caso.dataset.pista || 'Intenta otra vez.'}`;
            ex.classList.toggle('mal', !ok);
        }
        if ($$('.m3-caso', grupo).every(c => c.classList.contains('resuelto'))) descubrir(grupo.dataset.practica, caso);
    }

    /* ---------- Misión de huecos: <div data-huecos="m1"> con inputs data-esperado="a|b" (data-tipo="numero" para cifras)
       y un botón data-accion="huecos" data-mision="m1" data-puntos data-insignia data-fin data-pista ---------- */
    function comprobarHuecos(b) {
        const id = b.dataset.mision, caja = $(`[data-huecos="${id}"]`);
        const inputs = $$('input[data-esperado], select[data-esperado]', caja); let bien = 0;
        inputs.forEach(inp => {
            const ops = inp.dataset.esperado.split('|');
            const ok = inp.dataset.tipo === 'numero'
                ? ops.some(o => Math.abs(aNumero(inp.value) - Number(o)) < 1e-9)
                : ops.some(o => normCodigo(o) === normCodigo(inp.value));
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (ok) bien++; else sacudir(inp);
        });
        if (bien === inputs.length) {
            const nueva = completarMision(id, b.dataset.insignia, +b.dataset.puntos, b);
            retro(id, true, nueva ? b.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, false, `Tienes ${bien} de ${inputs.length}. ${b.dataset.pista || ''}`);
    }

    /* ---------- Misión de ordenar: <div data-ordenar="m1" data-puntos data-insignia data-fin data-pista>
       <div class="orden-fuente"> button[data-paso="1..n"] (desordenados) </div> <ol class="orden-destino"></ol></div> ---------- */
    function ordenar(b) {
        const caja = b.closest('[data-ordenar]'), id = caja.dataset.ordenar, destino = $('.orden-destino', caja);
        const siguiente = destino.children.length + 1;
        if (+b.dataset.paso === siguiente) {
            const li = document.createElement('li'); li.textContent = b.textContent.trim(); destino.appendChild(li);
            if (b.dataset.nivel) li.style.paddingLeft = (+b.dataset.nivel * 1.6) + 'em';
            gsap.from(li, { x: -20, opacity: 0, duration: .35 });
            b.disabled = true; b.classList.add('usado');
            const total = $$('[data-paso]', caja).length;
            if (destino.children.length === total) {
                const nueva = completarMision(id, caja.dataset.insignia, +caja.dataset.puntos, b);
                retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
            } else retro(id, true, `Paso ${siguiente} de ${total} en su lugar.`);
        } else {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 700); sacudir(b);
            retro(id, false, `Ese no es el paso ${siguiente}. ${caja.dataset.pista || ''}`);
        }
    }
    function reiniciarOrden(b) {
        const caja = b.closest('[data-ordenar]') || $('[data-ordenar]', b.closest('section'));
        if (!caja) return;
        $('.orden-destino', caja).innerHTML = '';
        $$('[data-paso]', caja).forEach(x => { x.disabled = false; x.classList.remove('usado'); });
        retro(caja.dataset.ordenar, true, '');
    }

    /** Reparte los clics de las piezas comunes. Devuelve true si atendió el botón. */
    function clicKit(b) {
        if (b.dataset.revelar !== undefined) { revelar(b); return true; }
        if (b.dataset.popcion !== undefined) { practicar(b); return true; }
        if (b.dataset.paso !== undefined && b.closest('[data-ordenar]')) { ordenar(b); return true; }
        if (b.dataset.ordenReiniciar !== undefined) { reiniciarOrden(b); return true; }
        return false;
    }
    /* ==== KIT FIN ==== */

    const kw = t => `<span class="kw">${t}</span>`;
    const str = t => `<span class="str">${t}</span>`;
    const miles = n => '$' + Number(n).toLocaleString('es-CO');

    /* =====================================================
       PROGRAMAS PASO A PASO
       ===================================================== */
    const VENTAS = [32000, 58000, 41000, 69000];
    const LIBROS = ['Ciencia Ficción', 'Novela', 'Ciencia Ficción', 'Infantil', 'Ciencia Ficción'];

    const PROGRAMAS = {
        acumulacion: {
            vars: ['i', 'venta', 'suma', 'promedio'],
            desc: 'acumulacion',
            notaInicial: 'Ventas del día: <b>$32.000, $58.000, $41.000 y $69.000</b>. Pulsa <b>Paso</b> o <b>Reproducir</b>.',
            lineas: ['suma = 0;', `${kw('Para')} i = 1 ${kw('Hasta')} 4 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Leer')} venta;`, '    suma = suma + venta;', kw('FinPara'), 'promedio = suma / 4;', `${kw('Escribir')} ${str("'Total: '")}, suma, ${str("' Promedio: '")}, promedio;`],
            pasos: () => {
                const p = [{ linea: 0, vars: { suma: 0 }, nota: 'El acumulador empieza en <b>0</b>, el elemento neutro de la suma.' }];
                let suma = 0;
                VENTAS.forEach((v, k) => {
                    p.push({ linea: 1, vars: { i: k + 1, venta: '—' }, nota: `Vuelta ${k + 1} de 4.` });
                    p.push({ linea: 2, vars: { venta: v }, nota: `Lee la venta: ${miles(v)}.` });
                    const antes = suma; suma += v;
                    p.push({ linea: 3, vars: { suma }, nota: `suma = ${antes} + ${v} = <b>${suma}</b>.` });
                });
                p.push({ linea: 4, nota: 'Se procesaron las 4 ventas: termina el ciclo.' });
                p.push({ linea: 5, vars: { promedio: suma / 4 }, nota: `promedio = ${suma} / 4 = <b>${suma / 4}</b>.` });
                p.push({ linea: 6, salida: `Total: ${suma} Promedio: ${suma / 4}`, nota: `Total vendido ${miles(suma)} y promedio por venta ${miles(suma / 4)}.` });
                return p;
            }
        },
        conteo: {
            vars: ['i', 'cuenta'],
            desc: 'conteo',
            lineas: ['cuenta = 0;', `${kw('Para')} i = 1 ${kw('Hasta')} 5 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Si')} categoria[i] = ${str("'Ciencia Ficción'")} ${kw('Entonces')}`, '        cuenta = cuenta + 1;', `    ${kw('FinSi')}`, kw('FinPara'), `${kw('Escribir')} ${str("'Libros de Ciencia Ficción: '")}, cuenta;`],
            pasos: () => {
                const p = [{ linea: 0, vars: { cuenta: 0 }, item: -1, nota: 'El contador empieza en 0.' }];
                let cuenta = 0;
                LIBROS.forEach((c, k) => {
                    p.push({ linea: 1, vars: { i: k + 1 }, item: k, nota: `Revisa el libro ${k + 1}.` });
                    const ok = c === 'Ciencia Ficción';
                    p.push({ linea: 2, item: k, nota: ok ? `Su categoría es «${c}»: la condición es <b>verdadera</b>.` : `Su categoría es «${c}»: la condición es falsa y el contador <b>no cambia</b>.` });
                    if (ok) { cuenta++; p.push({ linea: 3, vars: { cuenta }, item: k, cuenta: true, nota: `cuenta = ${cuenta - 1} + 1 = <b>${cuenta}</b>.` }); }
                });
                p.push({ linea: 5, item: -1, nota: 'Se revisaron los 5 libros.' });
                p.push({ linea: 6, salida: `Libros de Ciencia Ficción: ${cuenta}`, nota: `El contador solo subió en los ${cuenta} libros que cumplían la condición.` });
                return p;
            },
            alPaso: s => {
                if (s.item === undefined) return;
                $$('[data-lista-libros] li').forEach((li, k) => { li.classList.toggle('on', k === s.item); if (s.cuenta && k === s.item) li.classList.add('contado'); });
            },
            alReiniciar: () => $$('[data-lista-libros] li').forEach(li => li.classList.remove('on', 'contado'))
        },
        matriz: {
            vars: ['fila', 'columna', 'vueltas'],
            desc: 'matriz',
            lineas: [`${kw('Para')} fila = 1 ${kw('Hasta')} 4 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Para')} columna = 1 ${kw('Hasta')} 5 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `        ${kw('Escribir')} matriz[fila, columna];`, `    ${kw('FinPara')}`, kw('FinPara')],
            pasos: () => {
                const p = []; let n = 0;
                for (let f = 1; f <= 4; f++) {
                    p.push({ linea: 0, vars: { fila: f, columna: '—' }, nota: `Bucle <b>externo</b>: fila ${f}.` });
                    for (let c = 1; c <= 5; c++) {
                        n++;
                        p.push({ linea: 2, vars: { columna: c, vueltas: n }, celda: n, nota: `Bucle <b>interno</b>: columna ${c}. Celda [${f}, ${c}], vuelta ${n} del interno.` });
                    }
                    p.push({ linea: 3, nota: `El interno recorrió las 5 columnas de la fila ${f}.` });
                }
                p.push({ linea: 4, nota: 'Fin: 4 filas × 5 columnas = <b>20 vueltas</b> del bucle interno.' });
                return p;
            },
            alPaso: s => { if (s.celda) { const c = $(`[data-matriz] [data-celda="${s.celda}"]`); c.classList.add('on'); c.textContent = s.celda; gsap.fromTo(c, { scale: .6 }, { scale: 1, duration: .3 }); } },
            alReiniciar: () => $$('[data-matriz] [data-celda]').forEach(c => { c.classList.remove('on'); c.textContent = ''; })
        }
    };

    function crearMatriz() {
        const m = $('[data-matriz]');
        for (let k = 1; k <= 20; k++) m.insertAdjacentHTML('beforeend', `<span data-celda="${k}"></span>`);
    }

    /* =====================================================
       3. BÚSQUEDA LINEAL animada
       ===================================================== */
    let buscando = false;
    async function buscar(b) {
        if (buscando) return;
        const inp = $('[data-busqueda-entrada]'), res = $('[data-busqueda-resultado]');
        const v = aNumero(inp.value);
        inp.classList.toggle('mal', isNaN(v));
        if (isNaN(v)) { res.textContent = 'Escribe un código numérico.'; res.classList.add('no'); return; }
        buscando = true;
        const celdas = $$('[data-busqueda-lista] span');
        celdas.forEach(c => c.classList.remove('on', 'hallado', 'revisado'));
        res.classList.remove('no'); res.textContent = 'Buscando…';
        let pos = 0;
        for (let k = 0; k < celdas.length; k++) {
            const c = celdas[k]; c.classList.add('on');
            await new Promise(r => setTimeout(r, esperar(450)));
            c.classList.remove('on');
            if (+c.textContent === v) { c.classList.add('hallado'); pulso(c); pos = k + 1; break; }
            c.classList.add('revisado');
        }
        buscando = false;
        if (pos) {
            res.textContent = `Encontrado en la posición ${pos} tras ${pos} ${pos === 1 ? 'comparación' : 'comparaciones'}.`;
            descubrir('busqueda', b);
        } else {
            res.textContent = `No existe: se hicieron ${celdas.length} comparaciones.`; res.classList.add('no');
        }
    }

    /* =====================================================
       6. VALIDACIÓN con Repetir
       ===================================================== */
    const val = { vueltas: 0, invalidos: 0, fin: false };
    function validar(b) {
        const inp = $('[data-validar-entrada]'), consola = $('[data-validar-consola]');
        if (val.fin) { escribir(consola, 'El código ya fue aceptado. Pulsa reiniciar para probar otra vez.'); return; }
        const texto = inp.value.trim();
        if (!texto) { inp.focus(); return; }
        val.vueltas++;
        $('[data-validar-vueltas]').textContent = val.vueltas; pulso($('[data-validar-vueltas]'));
        escribir(consola, `> Código del producto (4 dígitos): ${texto}`);
        const n = Number(texto);
        const ok = /^\d+$/.test(texto) && n >= 1000 && n <= 9999;
        if (!ok) {
            val.invalidos++;
            escribir(consola, '> Código inválido');
            escribir(consola, '(La condición del Hasta Que es falsa: el bloque se repite.)');
            sacudir(inp);
        } else {
            val.fin = true;
            escribir(consola, `(Condición verdadera: el ciclo termina tras ${val.vueltas} ${val.vueltas === 1 ? 'vuelta' : 'vueltas'}.)`);
            if (val.invalidos) descubrir('validacion', b);
            else escribir(consola, '(Reinicia y prueba primero un código incorrecto para ver cómo se repite el bloque.)');
        }
        inp.value = ''; inp.focus();
    }
    function validarReiniciar() {
        Object.assign(val, { vueltas: 0, invalidos: 0, fin: false });
        $('[data-validar-vueltas]').textContent = 0;
        escribir($('[data-validar-consola]'), null);
        $('[data-validar-entrada]').value = '';
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la diferencia principal entre un acumulador y un contador condicional?', opciones: ['No hay ninguna diferencia entre ambos', 'El acumulador suma valores procesados; el contador condicional solo se incrementa cuando se cumple una condición', 'El contador siempre inicia en 1 y el acumulador en 0', 'El acumulador solo se usa con ciclos Para'], correcta: 1, bien: 'Correcto: uno suma los valores; el otro cuenta solo los que cumplen la condición.', mal: 'Piensa en qué suma cada uno y cuándo cambia el contador.', objetivo: 'o2' },
        { pregunta: "Una biblioteca municipal quiere saber cuántos libros de una lista pertenecen a la categoría 'Ciencia Ficción' y, además, el total de páginas de todos los libros. ¿Qué patrones de resolución de problemas aplicarías?", opciones: ['Solo el patrón de búsqueda lineal', 'Patrón de contador condicional (para la categoría) y patrón de acumulación (para el total de páginas)', 'Solo el patrón de acumulación', 'Ninguno, se resuelve sin bucles'], correcta: 1, bien: 'Exacto: contar los de la categoría y acumular las páginas.', mal: 'Hay dos preguntas distintas: «cuántos» y «total».', objetivo: 'o2' },
        { pregunta: '¿Qué ventaja ofrece detener un bucle de búsqueda lineal en cuanto se encuentra el elemento buscado, en comparación con un recorrido simple sin condición de parada?', opciones: ['Ninguna, el resultado es el mismo', 'Evita recorrer elementos innecesarios una vez hallada la coincidencia, haciendo la búsqueda más eficiente', 'Hace que el algoritmo use más memoria', 'Impide que el algoritmo pueda usarse con listas grandes'], correcta: 1, bien: 'Así es: no se revisa lo que queda después de encontrarlo.', mal: 'Piensa en los elementos que quedan después de la coincidencia.', objetivo: 'o2' },
        { pregunta: '¿Por qué un bucle de validación de entrada debería implementarse con la estructura Repetir Mientras Que en lugar de con la estructura Mientras?', opciones: ['Porque Repetir Mientras Que no permite leer datos', 'Porque Repetir Mientras Que ejecuta el bloque al menos una vez, asegurando que se solicite el dato incluso si el usuario no ha ingresado nada todavía', 'Porque son exactamente iguales y da lo mismo cuál usar', 'Porque Mientras solo funciona con números negativos'], correcta: 1, bien: 'Correcto: el dato siempre se pide al menos una vez.', mal: 'Fíjate en dónde se evalúa la condición en cada estructura.', objetivo: 'o4' },
        { pregunta: 'En un recorrido de una matriz de 4 filas por 5 columnas con bucles anidados (bucle externo: filas, bucle interno: columnas), ¿cuántas veces se ejecutará el bucle interno en total?', opciones: ['4', '5', '9', '20'], correcta: 3, bien: 'Exacto: 4 filas × 5 columnas = 20.', mal: 'El interno recorre las 5 columnas en cada una de las 4 filas.', objetivo: 'o4' },
        { pregunta: 'Debes registrar la nota de cada uno de los 30 estudiantes de un curso. ¿Qué estructura de control es la más adecuada?', opciones: ['Para, porque el número de repeticiones se conoce de antemano', 'Mientras, porque no se sabe cuántas notas habrá', 'Repetir, porque las notas deben validarse', 'Ninguna, basta con una estructura Si'], correcta: 0, bien: 'Así es: son 30 repeticiones conocidas antes de empezar.', mal: '¿Sabes cuántas veces se repetirá antes de empezar?', objetivo: 'o3' },
        { pregunta: 'Observa: suma = 0; Para i = 1 Hasta 5 Con Paso 1 Hacer: suma = suma + 2; FinPara. ¿Cuánto vale suma al terminar?', opciones: ['2', '5', '7', '10'], correcta: 3, bien: 'Correcto: se suma 2 en cada una de las 5 vueltas.', mal: 'Cuenta cuántas vueltas da el ciclo y cuánto se suma en cada una.', objetivo: 'o1' }
    ];

    ova.arrancar({
        acciones: {
            buscar,
            validar,
            'validar-reiniciar': validarReiniciar,
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => {
            crearMatriz(); montarTrazas(PROGRAMAS);
            $('[data-busqueda-entrada]').addEventListener('keydown', e => { if (e.key === 'Enter') buscar($('[data-accion="buscar"]')); });
            $('[data-validar-entrada]').addEventListener('keydown', e => { if (e.key === 'Enter') validar($('[data-accion="validar"]')); });
        },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Reconoces y aplicas los patrones de repetición.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
