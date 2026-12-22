/* =========================================================
   OVA Estructuras de control · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estructuras-de-control-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['secuencial', 'simple', 'doble', 'anidados', 'segun'],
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
    const VF = c => (c ? 'Verdadero' : 'Falso');
    const fmt = n => String(Number(n.toFixed(4)));
    /** Lee un dato de entrada de la traza; marca la casilla si no es un número. */
    function dato(t, k) {
        const inp = $(`[data-entrada="${k}"]`, t.raiz), v = aNumero(inp.value);
        inp.classList.toggle('mal', isNaN(v));
        return v;
    }
    const invalido = linea => [{ linea, nota: 'Escribe un número en la casilla de entrada para ejecutar el algoritmo.' }];

    /* =====================================================
       PROGRAMAS PASO A PASO
       Cada programa termina en un «camino»; el descubrimiento
       se gana al recorrer todos los caminos pedidos.
       ===================================================== */
    const PROGRAMAS = {
        secuencial: {
            vars: ['base', 'altura', 'area'],
            descCaminos: 'secuencial', minCaminos: 1,
            lineas: [kw('Inicio'), `    ${kw('Leer')} base, altura`, '    area ← base * altura', `    ${kw('Escribir')} area`, kw('Fin')],
            pasos: t => {
                const b = dato(t, 'base'), h = dato(t, 'altura');
                if (isNaN(b) || isNaN(h)) return invalido(1);
                const a = b * h;
                return [
                    { linea: 0, nota: 'Empieza el algoritmo.' },
                    { linea: 1, vars: { base: fmt(b), altura: fmt(h) }, nota: 'Lee los datos de entrada.' },
                    { linea: 2, vars: { area: fmt(a) }, nota: `Calcula ${fmt(b)} * ${fmt(h)} = <b>${fmt(a)}</b>.` },
                    { linea: 3, salida: fmt(a), nota: 'Escribe el resultado.' },
                    { linea: 4, camino: 'ok', nota: 'Fin. Cada instrucción se ejecutó <b>una sola vez</b>, en el orden en que está escrita.' }
                ];
            }
        },
        simple: {
            vars: ['n', 'n > 0'],
            descCaminos: 'simple', minCaminos: 2,
            pista: (k, n) => `Caminos recorridos: ${k} de ${n}. Prueba con un número positivo y con uno que no lo sea.`,
            lineas: [kw('Inicio'), `    ${kw('Leer')} n`, `    ${kw('Si')} (n > 0) ${kw('Entonces')}`, `        ${kw('Escribir')} ${str("'Es positivo'")}`, `    ${kw('FinSi')}`, kw('Fin')],
            pasos: t => {
                const n = dato(t, 'n');
                if (isNaN(n)) return invalido(1);
                const c = n > 0;
                const p = [
                    { linea: 0, nota: 'Empieza el algoritmo.' },
                    { linea: 1, vars: { n: fmt(n) }, nota: `Lee n = ${fmt(n)}.` },
                    { linea: 2, vars: { 'n > 0': VF(c) }, nota: c ? `${fmt(n)} &gt; 0 es <b>Verdadero</b>: entra al bloque.` : `${fmt(n)} &gt; 0 es <b>Falso</b>: salta directo al FinSi.` }
                ];
                if (c) p.push({ linea: 3, salida: 'Es positivo', nota: 'Ejecuta el bloque del Si.' });
                p.push({ linea: 4, nota: 'Termina la estructura Si.' });
                p.push({ linea: 5, camino: c ? 'v' : 'f', nota: c ? 'Fin. La condición fue verdadera y se escribió el mensaje.' : 'Fin. <b>No se escribió nada</b>: con la condición falsa el bloque no se ejecuta.' });
                return p;
            }
        },
        doble: {
            vars: ['nota', 'nota >= 3.0'],
            descCaminos: 'doble', minCaminos: 2,
            pista: (k, n) => `Caminos recorridos: ${k} de ${n}. Prueba con una nota que apruebe y con otra que no.`,
            lineas: [kw('Inicio'), `    ${kw('Leer')} nota`, `    ${kw('Si')} (nota >= 3.0) ${kw('Entonces')}`, `        ${kw('Escribir')} ${str("'Aprobado'")}`, `    ${kw('SiNo')}`, `        ${kw('Escribir')} ${str("'Reprobado'")}`, `    ${kw('FinSi')}`, kw('Fin')],
            pasos: t => {
                const n = dato(t, 'nota');
                if (isNaN(n)) return invalido(1);
                const c = n >= 3;
                const p = [
                    { linea: 0, nota: 'Empieza el algoritmo.' },
                    { linea: 1, vars: { nota: fmt(n) }, nota: `Lee nota = ${fmt(n)}.` },
                    { linea: 2, vars: { 'nota >= 3.0': VF(c) }, nota: c ? 'La condición es <b>Verdadera</b>: toma el primer camino.' : 'La condición es <b>Falsa</b>: salta al SiNo.' }
                ];
                if (c) p.push({ linea: 3, salida: 'Aprobado', nota: 'Camino del Si.' });
                else p.push({ linea: 4, nota: 'Entra al SiNo.' }, { linea: 5, salida: 'Reprobado', nota: 'Camino del SiNo.' });
                p.push({ linea: 6, nota: 'Termina la estructura.' });
                p.push({ linea: 7, camino: c ? 'v' : 'f', nota: 'Fin. Se ejecutó <b>exactamente uno</b> de los dos caminos.' });
                return p;
            }
        },
        anidados: {
            vars: ['nota', 'condición'],
            descCaminos: 'anidados', minCaminos: 3,
            pista: (k, n) => `Clasificaciones obtenidas: ${k} de ${n}. Prueba con notas de distintos rangos.`,
            lineas: [kw('Inicio'), `    ${kw('Leer')} nota`, `    ${kw('Si')} (nota >= 90) ${kw('Entonces')}`, `        ${kw('Escribir')} ${str("'Excelente'")}`, `    ${kw('SiNo Si')} (nota >= 80) ${kw('Entonces')}`, `        ${kw('Escribir')} ${str("'Sobresaliente'")}`, `    ${kw('SiNo Si')} (nota >= 70) ${kw('Entonces')}`, `        ${kw('Escribir')} ${str("'Aprobado'")}`, `    ${kw('SiNo')}`, `        ${kw('Escribir')} ${str("'Reprobado'")}`, `    ${kw('FinSi')}`, `    ${kw('FinSi')}`, `    ${kw('FinSi')}`, kw('Fin')],
            pasos: t => {
                const n = dato(t, 'nota');
                if (isNaN(n)) return invalido(1);
                const p = [{ linea: 0, nota: 'Empieza el algoritmo.' }, { linea: 1, vars: { nota: fmt(n) }, nota: `Lee nota = ${fmt(n)}.` }];
                const reglas = [
                    { linea: 2, u: 90, txt: 'Excelente' },
                    { linea: 4, u: 80, txt: 'Sobresaliente' },
                    { linea: 6, u: 70, txt: 'Aprobado' }
                ];
                let res = 'Reprobado';
                for (const { linea, u, txt } of reglas) {
                    const c = n >= u;
                    p.push({ linea, vars: { 'condición': `>= ${u}: ${c ? 'V' : 'F'}` }, nota: c ? `${fmt(n)} &gt;= ${u} es <b>Verdadero</b>: entra a este bloque y no evalúa las demás.` : `${fmt(n)} &gt;= ${u} es <b>Falso</b>: pasa a la siguiente condición.` });
                    if (c) { res = txt; p.push({ linea: linea + 1, salida: txt, nota: `Escribe ${txt}.` }); break; }
                }
                if (res === 'Reprobado') p.push({ linea: 8, nota: 'Ninguna condición se cumplió: entra al SiNo final.' }, { linea: 9, salida: 'Reprobado', nota: 'Escribe Reprobado.' });
                p.push({ linea: 12, nota: 'Terminan los tres Si: cada uno se cierra con su propio FinSi.' });
                p.push({ linea: 13, camino: res, nota: `Fin. Resultado: <b>${res}</b>.` });
                return p;
            }
        },
        segun: {
            vars: ['dia'],
            descCaminos: 'segun', minCaminos: 2,
            pista: (k, n) => `Caminos recorridos: ${k} de ${n}. Prueba con un día de la lista y con uno que no esté.`,
            lineas: [kw('Inicio'), `    ${kw('Leer')} dia`, `    ${kw('Según')} dia ${kw('hacer')}`, `        1: ${kw('Escribir')} ${str("'Lunes'")}`, `        2: ${kw('Escribir')} ${str("'Martes'")}`, `        3: ${kw('Escribir')} ${str("'Miércoles'")}`, `        ${kw('De Otro Modo')}: ${kw('Escribir')} ${str("'Día fuera de la lista'")}`, `    ${kw('FinSegún')}`, kw('Fin')],
            pasos: t => {
                const d = dato(t, 'dia');
                if (isNaN(d)) return invalido(1);
                const p = [{ linea: 0, nota: 'Empieza el algoritmo.' }, { linea: 1, vars: { dia: fmt(d) }, nota: `Lee dia = ${fmt(d)}.` }, { linea: 2, nota: 'Compara el valor de dia con cada caso de la lista.' }];
                const nombres = ['Lunes', 'Martes', 'Miércoles'];
                let valido = false;
                for (let k = 1; k <= 3; k++) {
                    if (d === k) { valido = true; p.push({ linea: 2 + k, salida: nombres[k - 1], nota: `¿dia == ${k}? <b>Sí</b>: ejecuta este caso.` }); break; }
                    p.push({ linea: 2 + k, nota: `¿dia == ${k}? No: pasa al siguiente caso.` });
                }
                if (!valido) p.push({ linea: 6, salida: 'Día fuera de la lista', nota: 'Ningún caso coincidió: ejecuta <b>De Otro Modo</b>.' });
                p.push({ linea: 7, nota: 'Termina la estructura Según.' });
                p.push({ linea: 8, camino: valido ? 'valido' : 'otro', nota: 'Fin. Según evaluó <b>una sola variable</b> contra varios valores.' });
                return p;
            }
        }
    };

    /* Registro de caminos recorridos en cada programa */
    const caminos = {};
    function alPaso(s, t) {
        if (!s.camino) return;
        const id = t.raiz.dataset.programa, prog = t.prog;
        (caminos[id] = caminos[id] || new Set()).add(s.camino);
        const k = Math.min(caminos[id].size, prog.minCaminos);
        const pista = $(`[data-caminos="${id}"]`);
        if (pista && prog.pista) pista.textContent = k >= prog.minCaminos ? '¡Recorriste todos los caminos de esta estructura!' : prog.pista(k, prog.minCaminos);
        if (k >= prog.minCaminos) descubrir(prog.descCaminos, $('[data-nota]', t.raiz));
    }
    Object.values(PROGRAMAS).forEach(p => { p.alPaso = alPaso; });

    function prepararEntradas() {
        $$('[data-entrada]').forEach(inp => inp.addEventListener('input', () => {
            const t = trazas.find(x => x.raiz.contains(inp));
            if (t) t.reiniciar();
        }));
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué caracteriza a una estructura secuencial?', opciones: ['Las instrucciones se repiten varias veces', 'Las instrucciones se ejecutan una tras otra, en el orden en que fueron escritas', 'Las instrucciones se ejecutan solo si se cumple una condición', 'Las instrucciones se ejecutan en orden aleatorio'], correcta: 1, bien: 'Correcto: en la secuencial cada instrucción se ejecuta una vez y en orden.', mal: 'Recuerda el área del rectángulo: ¿hubo saltos o repeticiones?', objetivo: 'o1' },
        { pregunta: 'En una estructura condicional simple (Si), ¿qué ocurre si la condición es falsa?', opciones: ['El algoritmo termina inmediatamente', 'Se ejecuta el bloque de instrucciones de todas formas', 'El bloque de instrucciones no se ejecuta y el algoritmo continúa', 'Se genera un error'], correcta: 2, bien: 'Exacto: el bloque se salta y el algoritmo sigue después del FinSi.', mal: 'Prueba el ejemplo del número positivo con un número negativo.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la principal diferencia entre la estructura condicional simple y la doble?', opciones: ['La doble no permite condiciones', 'La doble siempre ejecuta un bloque, ya sea si la condición es verdadera o falsa', 'La simple es más rápida de ejecutar', 'No hay ninguna diferencia'], correcta: 1, bien: 'Así es: la doble tiene un camino para cada resultado de la condición.', mal: 'Piensa qué pasa en cada una cuando la condición es falsa.', objetivo: 'o3' },
        { pregunta: 'Para clasificar una nota en Excelente, Sobresaliente, Aprobado o Reprobado según varios rangos, ¿qué estructura es más adecuada?', opciones: ['Estructura secuencial', 'Condicional simple (Si) sola', 'Condicionales múltiples (SI anidados)', 'Ninguna estructura de control'], correcta: 2, bien: 'Correcto: hay más de dos caminos y cada uno depende de un rango.', mal: 'Cuenta cuántos resultados posibles hay.', objetivo: 'o4' },
        { pregunta: '¿Cuándo conviene usar la estructura SEGÚN en lugar de varios SI anidados?', opciones: ['Cuando no hay ninguna condición que evaluar', 'Cuando se comparan valores de variables distintas entre sí', 'Cuando se evalúa una misma variable contra una lista de valores posibles', 'Cuando el algoritmo no requiere estructuras de control'], correcta: 2, bien: 'Exacto: Según compara una sola variable contra varios valores.', mal: 'Recuerda el ejemplo de los días: ¿cuántas variables se comparaban?', objetivo: 'o4' },
        { pregunta: 'En el algoritmo Si (nota >= 3.0) Entonces Escribir Aprobado, SiNo Escribir Reprobado, ¿qué escribe si la nota es 2.8?', opciones: ['Aprobado', 'Reprobado', 'No escribe nada', 'Aprobado y Reprobado'], correcta: 1, bien: 'Correcto: 2.8 >= 3.0 es falso, así que se ejecuta el camino del SiNo.', mal: 'Evalúa la condición con 2.8 y recuerda que la doble siempre ejecuta un camino.', objetivo: 'o3' },
        { pregunta: 'En el algoritmo Según dia con los casos 1, 2 y 3 y la opción De Otro Modo, ¿qué escribe si dia vale 5?', opciones: ['Lunes', 'Miércoles', 'Día fuera de la lista', 'No escribe nada'], correcta: 2, bien: 'Exacto: ningún caso coincide con 5, así que se ejecuta De Otro Modo.', mal: 'Compara 5 con cada caso de la lista. ¿Coincide con alguno?', objetivo: 'o4' }
    ];

    ova.arrancar({
        acciones: {
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => { montarTrazas(PROGRAMAS); prepararEntradas(); },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tus algoritmos ya saben tomar decisiones.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
