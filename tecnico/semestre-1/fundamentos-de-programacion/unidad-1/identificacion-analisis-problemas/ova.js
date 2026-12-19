/* =========================================================
   OVA Identificación y análisis de problemas · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-identificacion-analisis-problemas-v1',
        xpMax: 160,                                  // 3 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['aritmeticos', 'relacionales', 'logicos', 'prioridad', 'tipos', 'parqueadero'],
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
    const pesos = n => '$' + n.toLocaleString('es-CO');
    const fmt = n => Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4)));

    /* =====================================================
       1. OPERADORES ARITMÉTICOS: calculadora
       ===================================================== */
    const probados = new Set();
    function arit(b) {
        const ia = $('[data-arit="a"]'), ib = $('[data-arit="b"]');
        const a = aNumero(ia.value), c = aNumero(ib.value), op = b.dataset.op;
        ia.classList.toggle('mal', isNaN(a)); ib.classList.toggle('mal', isNaN(c));
        const res = $('[data-arit-res]');
        $$('[data-op]').forEach(x => x.classList.toggle('on', x === b));
        if (isNaN(a) || isNaN(c)) { res.textContent = 'Escribe dos números'; res.classList.add('no'); return; }
        if ((op === '/' || op === '%') && c === 0) { res.textContent = `${fmt(a)} ${op} 0 → no se puede dividir entre 0`; res.classList.add('no'); return; }
        const r = { '+': a + c, '-': a - c, '*': a * c, '/': a / c, '%': a % c }[op];
        res.classList.remove('no');
        res.textContent = `${fmt(a)} ${op} ${fmt(c)} → ${fmt(r)}`;
        pulso(res, '#16a34a');
        probados.add(op);
        b.classList.add('probado');
        if (probados.size === 5) descubrir('aritmeticos', res);
    }

    /* =====================================================
       3. OPERADORES LÓGICOS: interruptores
       ===================================================== */
    const estado = { a: true, b: true };
    const combinaciones = new Set(['VV']);
    const txt = v => v ? 'Verdadero' : 'Falso';
    function pintarLogico() {
        ['a', 'b'].forEach(k => {
            $(`[data-logico="${k}"]`).textContent = txt(estado[k]);
            $(`[data-var="${k}"][data-accion="logico"]`).setAttribute('aria-pressed', String(estado[k]));
        });
        const res = { and: estado.a && estado.b, or: estado.a || estado.b, not: !estado.a };
        Object.entries(res).forEach(([k, v]) => {
            const td = $(`[data-logico-res="${k}"]`);
            td.innerHTML = `<b class="${v ? 'v' : 'f'}">${txt(v)}</b>`;
            td.parentElement.classList.toggle('on', v);
        });
        $('[data-logico-cuenta]').textContent = `Combinaciones probadas: ${combinaciones.size} de 4`;
    }
    function logico(b) {
        const k = b.dataset.var;
        estado[k] = !estado[k];
        combinaciones.add((estado.a ? 'V' : 'F') + (estado.b ? 'V' : 'F'));
        pintarLogico();
        pulso($(`[data-logico="${k}"]`));
        if (combinaciones.size === 4) descubrir('logicos', b);
    }

    /* =====================================================
       4. PRIORIDAD: evaluación paso a paso
       ===================================================== */
    const PROGRAMAS = {
        prioridad: {
            vars: ['r1', 'r2'],
            lineas: ['r1 ← 5 + 3 * 2', 'r2 ← (5 + 3) * 2'],
            desc: 'prioridad',
            pasos: () => [
                { linea: 0, vars: { r1: '5 + 6' }, nota: 'Sin paréntesis: primero la multiplicación, <b>3 * 2 = 6</b>.' },
                { linea: 0, vars: { r1: 11 }, salida: 'r1 = 11', nota: 'Luego la suma: 5 + 6 = <b>11</b>.' },
                { linea: 1, vars: { r2: '8 * 2' }, nota: 'Con paréntesis: primero lo que está dentro, <b>5 + 3 = 8</b>.' },
                { linea: 1, vars: { r2: 16 }, salida: 'r2 = 16', nota: 'Luego 8 * 2 = <b>16</b>. Mismos números, distinto resultado: los paréntesis cambian el orden.' }
            ]
        }
    };

    /* =====================================================
       6. PARQUEADERO: modelo del problema
       ===================================================== */
    const casosParq = new Set();
    function parqueadero(b) {
        const ih = $('[data-parq="horas"]'), it = $('[data-parq="tarifa"]');
        const horas = aNumero(ih.value), tarifa = aNumero(it.value);
        const cajas = ['e', 'r', 'c', 'p', 's'].map(k => $(`[data-parq-caja="${k}"]`));
        cajas.forEach(c => c.classList.remove('on', 'falla'));
        const pon = (k, t) => { $(`[data-parq-txt="${k}"]`).innerHTML = t; };
        const paso = (n, fn) => setTimeout(fn, esperar(420 * n));
        paso(0, () => { pon('e', `horas = ${isNaN(horas) ? '?' : fmt(horas)} · tarifaHora = ${isNaN(tarifa) ? '?' : pesos(tarifa)}`); cajas[0].classList.add('on'); pulso(cajas[0]); });
        const valido = Number.isInteger(horas) && horas >= 1 && tarifa > 0;
        paso(1, () => {
            pon('r', `horas ≥ 1 → ${txt(horas >= 1)} · tarifaHora &gt; 0 → ${txt(tarifa > 0)}`);
            cajas[1].classList.add(valido ? 'on' : 'falla'); pulso(cajas[1]);
            ih.classList.toggle('mal', !(Number.isInteger(horas) && horas >= 1)); it.classList.toggle('mal', !(tarifa > 0));
        });
        if (!valido) {
            paso(2, () => { pon('s', 'Datos no válidos: el algoritmo no continúa'); cajas[4].classList.add('falla'); });
            return;
        }
        const descuento = horas >= 8 ? tarifa : 0, subtotal = horas * tarifa;
        paso(2, () => { pon('c', `horas &gt;= 8 → ${txt(horas >= 8)} · descuento = ${pesos(descuento)}`); cajas[2].classList.add('on'); pulso(cajas[2]); });
        paso(3, () => { pon('p', `subtotal = ${fmt(horas)} * ${tarifa} = ${pesos(subtotal)} · total = ${pesos(subtotal - descuento)}`); cajas[3].classList.add('on'); pulso(cajas[3]); });
        paso(4, () => {
            pon('s', `total = ${pesos(subtotal - descuento)} · descuento = ${pesos(descuento)}`); cajas[4].classList.add('on'); pulso(cajas[4]);
            casosParq.add(horas >= 8 ? 'con' : 'sin');
            const c = $('[data-parq-cuenta]');
            c.textContent = casosParq.size === 2 ? 'Probaste los dos casos: con descuento y sin descuento.'
                : (casosParq.has('con') ? 'Probaste con descuento. Ahora prueba con menos de 8 horas.' : 'Probaste sin descuento. Ahora prueba con 8 horas o más.');
            if (casosParq.size === 2) descubrir('parqueadero', cajas[4]);
        });
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué operador se utiliza para obtener el residuo de una división entre dos números?', opciones: ['/ (división real)', '* (multiplicación)', '% o mod (módulo)', '- (resta)'], correcta: 2, bien: 'Correcto: el módulo entrega solo el residuo, por ejemplo 7 % 3 → 1.', mal: 'La división real da decimales; el residuo lo entrega otro operador.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes es un operador relacional?', opciones: ['AND', '>=', '%', 'NOT'], correcta: 1, bien: 'Sí: >= compara dos valores y devuelve verdadero o falso.', mal: 'AND y NOT son lógicos y % es aritmético. ¿Cuál compara dos valores?', objetivo: 'o1' },
        { pregunta: 'Al evaluar la expresión (5 + 3) * 2, ¿cuál es el resultado?', opciones: ['11', '16', '13', '10'], correcta: 1, bien: 'Exacto: primero el paréntesis (8) y luego 8 * 2 = 16.', mal: 'Recuerda: lo que está entre paréntesis se resuelve primero.', objetivo: 'o3' },
        { pregunta: '¿Qué tipo de dato es más adecuado para almacenar el valor Verdadero o Falso?', opciones: ['Entero', 'Real', 'Cadena', 'Lógico'], correcta: 3, bien: 'Correcto: el tipo lógico solo admite dos valores, verdadero o falso.', mal: 'Busca el tipo que solo tiene dos valores posibles.', objetivo: 'o2' },
        { pregunta: 'En el análisis de un problema, ¿qué elemento representa el resultado final que se debe mostrar al usuario?', opciones: ['La entrada', 'La restricción', 'La salida', 'La condición'], correcta: 2, bien: 'Así es: la salida es el resultado que entrega el algoritmo.', mal: 'Repasa el parqueadero: ¿qué elemento contenía el total a pagar?', objetivo: 'o4' },
        { pregunta: '¿Cuál es el resultado de la expresión 10 - 4 / 2?', opciones: ['3', '8', '12', '2'], correcta: 1, bien: 'Correcto: primero la división, 4 / 2 = 2, y luego 10 - 2 = 8.', mal: 'La división tiene más prioridad que la resta: resuélvela primero.', objetivo: 'o3' },
        { pregunta: 'Si edad = 20 y tieneCarnet = Falso, ¿qué resultado da la expresión edad >= 18 AND tieneCarnet == Verdadero?', opciones: ['Verdadero', 'Falso', '20', 'No se puede evaluar'], correcta: 1, bien: 'Exacto: AND exige que ambas condiciones se cumplan, y la segunda es falsa.', mal: 'Evalúa cada condición por separado y recuerda cuándo AND es verdadero.', objetivo: 'o1' }
    ];

    ova.arrancar({
        acciones: {
            arit,
            logico,
            parqueadero,
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => { montarTrazas(PROGRAMAS); pintarLogico(); },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya analizas problemas como un programador.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
