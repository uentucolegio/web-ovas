/* =========================================================
   OVA Pruebas de escritorio y verificación · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-pruebas-escritorio-verificacion-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['traza', 'procedimiento', 'limites', 'validar', 'particion'],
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
    const pausa = ms => new Promise(r => setTimeout(r, esperar(ms)));

    /* =====================================================
       1. TABLA DE TRAZA que se llena fila por fila
       ===================================================== */
    const PROGRAMAS = {
        sumaciclo: {
            vars: [],
            desc: 'traza',
            lineas: [`${kw('Proceso')} SumaCiclo`, '    suma &lt;- 0', `    ${kw('Para')} i &lt;- 1 ${kw('Hasta')} 4 ${kw('Con Paso')} 1 ${kw('Hacer')}`, '        suma &lt;- suma + i', `    ${kw('FinPara')}`, `    ${kw('Escribir')} suma`, kw('FinProceso')],
            pasos: () => {
                const p = [{ linea: 0, nota: 'Empieza el algoritmo. La tabla está vacía.' }, { linea: 1, fila: 0, nota: 'Fila «Inicio»: suma vale 0 antes del ciclo; i todavía no existe.' }];
                let suma = 0;
                for (let i = 1; i <= 4; i++) {
                    p.push({ linea: 2, nota: `Iteración ${i}: i toma el valor ${i}.` });
                    const antes = suma; suma += i;
                    p.push({ linea: 3, fila: i, nota: `suma &lt;- ${antes} + ${i} = <b>${suma}</b>. Se registra la fila ${i}.` });
                }
                p.push({ linea: 4, nota: 'i llegó a 4: el ciclo termina.' });
                p.push({ linea: 5, fila: 5, nota: 'Fila «Fin»: se escribe 10, el valor final que la tabla permitió prever sin computador.' });
                p.push({ linea: 6, nota: 'Fin de la prueba de escritorio.' });
                return p;
            },
            alPaso: s => {
                if (s.fila === undefined) return;
                const filas = $$('[data-tabla-traza] tbody tr');
                filas.forEach(f => f.classList.remove('on'));
                const f = filas[s.fila]; f.classList.add('visible', 'on');
                gsap.from(f, { opacity: 0, x: -12, duration: .35 });
            },
            alReiniciar: () => $$('[data-tabla-traza] tbody tr').forEach(f => f.classList.remove('visible', 'on'))
        }
    };

    /* =====================================================
       2. PROCEDIMIENTO: dos versiones, un caso de prueba
       ===================================================== */
    const probadas = new Set();
    let probando = false;
    async function probar(b) {
        if (probando) return;
        probando = true;
        const v = b.dataset.version, res = $('[data-probar-resultado]');
        $$('[data-accion="probar"]').forEach(x => x.classList.toggle('activo', x === b));
        res.classList.remove('no'); res.textContent = 'Ejecutando la prueba…';
        const pasos = $$('[data-pasos-prueba] li');
        for (const li of pasos) { pasos.forEach(x => x.classList.remove('on')); li.classList.add('on'); await pausa(350); }
        let suma = 0; for (let i = 1; i <= 4; i++) suma += v === 'a' ? i : 1;
        if (suma === 10) res.innerHTML = `Obtenido: ${suma} · Esperado: 10 → <b>coincide</b>. Algoritmo correcto para este caso.`;
        else { res.innerHTML = `Obtenido: ${suma} · Esperado: 10 → <b>no coincide</b>. Hay que revisar: la asignación suma 1 en vez de i.`; res.classList.add('no'); }
        probando = false;
        probadas.add(v);
        if (probadas.size === 2) descubrir('procedimiento', b);
    }

    /* =====================================================
       3. VALORES LÍMITE sobre la recta 0–140
       ===================================================== */
    const X = v => 30 + Math.max(0, Math.min(140, v)) * (540 / 140);
    function dibujarRecta() {
        const marcas = [0, 17, 18, 65, 120, 121, 140].map(v => `<line x1="${X(v)}" y1="58" x2="${X(v)}" y2="72" class="marca"/>` + (v === 17 || v === 121 ? '' : `<text x="${X(v)}" y="92" class="num">${v}</text>`)).join('');
        $('[data-recta]').innerHTML = `<svg viewBox="0 0 600 110" role="img" aria-label="Recta de 0 a 140; válido de 18 a 120">
            <rect x="${X(0)}" y="56" width="${X(18) - X(0)}" height="18" class="zona-error"/>
            <rect x="${X(18)}" y="56" width="${X(120) - X(18)}" height="18" class="zona-ok"/>
            <rect x="${X(120)}" y="56" width="${X(140) - X(120)}" height="18" class="zona-error"/>
            ${marcas}<g data-recta-puntos></g></svg>`;
    }
    const tipos = new Set();
    function clasificarEdad(v) { if (v < 18 || v > 120) return 'Error'; if (v === 18 || v === 120) return 'Borde'; return 'Normal'; }
    function ubicar(b) {
        const inp = $('[data-limite-entrada]'), res = $('[data-limite-resultado]');
        const v = aNumero(inp.value);
        const ok = Number.isInteger(v);
        inp.classList.toggle('mal', !ok);
        if (!ok) { res.textContent = 'Escribe una edad entera.'; return; }
        const t = clasificarEdad(v);
        const g = $('[data-recta-puntos]'), x = X(v);
        g.insertAdjacentHTML('beforeend', `<g class="punto ${t.toLowerCase()}"><circle cx="${x}" cy="40" r="9"/><text x="${x}" y="22" style="text-anchor:${v === 17 || v === 120 ? 'end' : v === 18 || v === 121 ? 'start' : 'middle'}">${v}${v < 0 || v > 140 ? '…' : ''}</text></g>`);
        gsap.from(g.lastElementChild, { y: -30, opacity: 0, duration: .5, ease: 'bounce.out' });
        const motivo = t === 'Error' ? 'está fuera del rango: el algoritmo debe rechazarla' : t === 'Borde' ? 'es un límite exacto del rango: debe aceptarse' : 'está claramente dentro del rango';
        res.innerHTML = `<b>${v} → ${t}:</b> ${motivo}.`;
        res.classList.toggle('no', t === 'Error');
        tipos.add(t);
        const faltan = ['Error', 'Borde', 'Normal'].filter(x => !tipos.has(x));
        if (!faltan.length) descubrir('limites', b);
        else res.innerHTML += ` Te falta probar: ${faltan.join(' y ')}.`;
        inp.select();
    }

    /* =====================================================
       4. VALIDAREDAD: casos completos y versión con error
       ===================================================== */
    const versiones = new Set();
    let validando = false;
    async function validar(b) {
        if (validando) return;
        validando = true;
        const error = b.dataset.version === 'error';
        $('[data-condicion]').textContent = error ? 'edad > 18' : 'edad >= 18';
        pulso($('[data-condicion]'));
        const filas = $$('[data-tabla-validar] tbody tr');
        filas.forEach(f => { f.classList.remove('on', 'falla'); $('[data-obtenido]', f).textContent = ''; $('[data-marca]', f).textContent = ''; });
        let fallas = 0;
        for (const f of filas) {
            const edad = +f.children[1].textContent;
            const valida = (error ? edad > 18 : edad >= 18) && edad <= 120;
            const obtenido = valida ? 'Válida' : 'Inválida', esperado = f.children[2].textContent;
            f.classList.add('on');
            await pausa(450);
            $('[data-obtenido]', f).textContent = obtenido;
            const coincide = obtenido === esperado;
            $('[data-marca]', f).innerHTML = coincide ? I('circle-check') : I('ban');
            f.classList.remove('on');
            if (!coincide) { f.classList.add('falla'); fallas++; }
        }
        $('[data-validar-nota]').innerHTML = fallas
            ? `<b>${fallas} caso falla:</b> con edad = 18 se esperaba «Válida». El valor límite delató el error de la condición (&gt; en vez de &gt;=).`
            : 'Los cinco casos coinciden: hay confianza en que la condición está bien escrita.';
        validando = false;
        versiones.add(error ? 'error' : 'ok');
        if (versiones.size === 2) descubrir('validar', b);
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el propósito principal de una tabla de traza?', opciones: ['Documentar el nombre del programador', 'Registrar el valor de cada variable a medida que se ejecuta el algoritmo', 'Reemplazar la necesidad de escribir pseudocódigo', 'Calcular automáticamente el resultado final'], correcta: 1, bien: 'Correcto: cada fila muestra el estado de las variables.', mal: 'Piensa en qué contienen sus filas y columnas.', objetivo: 'o2' },
        { pregunta: 'En el procedimiento de una prueba de escritorio, ¿qué se hace inmediatamente después de ejecutar el algoritmo manualmente y registrar cada variable?', opciones: ['Se elige un nuevo caso de prueba', 'Se compara el resultado obtenido con el resultado esperado', 'Se construye la tabla de traza', 'Se traduce el algoritmo a otro lenguaje'], correcta: 1, bien: 'Exacto: el paso 5 es comparar.', mal: 'Repasa el último de los cinco pasos.', objetivo: 'o1' },
        { pregunta: 'En el análisis de valores límite para validar una edad entre 18 y 120 años, ¿qué representa el valor 17?', opciones: ["Un valor 'Normal', claramente válido", "Un valor 'Borde' inferior del rango válido", "Un valor 'Error', fuera del rango válido por defecto", 'Un valor que no debería probarse'], correcta: 2, bien: 'Así es: 17 está justo antes del límite, fuera del rango.', mal: '¿17 está dentro del rango de 18 a 120?', objetivo: 'o3' },
        { pregunta: 'Al probar el algoritmo ValidarEdad con los casos 17, 18, 65, 120 y 121, ¿qué se busca confirmar?', opciones: ['Que el algoritmo tarda poco tiempo en ejecutarse', 'Que el resultado obtenido coincide con el resultado esperado en todos los casos', 'Que el algoritmo use la menor cantidad de variables posible', 'Que el algoritmo no tenga ciclos'], correcta: 1, bien: 'Correcto: esperado y obtenido deben coincidir en todos.', mal: 'Recuerda las dos columnas que se comparan en la tabla.', objetivo: 'o3' },
        { pregunta: '¿En qué se diferencia la partición de equivalencia del análisis de valores límite?', opciones: ['La partición de equivalencia prueba los bordes exactos de los rangos', 'Ambas técnicas son exactamente lo mismo', 'La partición de equivalencia agrupa las entradas en clases y prueba un valor representativo de cada una', 'La partición de equivalencia solo aplica a algoritmos sin condiciones'], correcta: 2, bien: 'Exacto: clases y un representante de cada una.', mal: 'Los bordes son cosa de los valores límite.', objetivo: 'o4' },
        { pregunta: 'Haz la prueba de escritorio: suma <- 0; Para i <- 1 Hasta 3 Con Paso 1 Hacer: suma <- suma + i * 2; FinPara. ¿Qué valor tiene suma al final?', opciones: ['6', '9', '12', '18'], correcta: 2, bien: 'Correcto: 2 + 4 + 6 = 12.', mal: 'Registra suma en cada iteración: i * 2 vale 2, 4 y 6.', objetivo: 'o2' },
        { pregunta: '¿Qué permite hacer una prueba de escritorio?', opciones: ['Verificar a mano, sin computador, si el algoritmo produce el resultado esperado', 'Ejecutar el programa más rápido', 'Traducir el pseudocódigo a un lenguaje de programación', 'Evitar el uso de variables'], correcta: 0, bien: 'Así es: es una verificación manual, antes de escribir código real.', mal: 'Piensa en cómo se ejecuta y para qué se hace.', objetivo: 'o1' }
    ];

    ova.arrancar({
        acciones: {
            probar,
            ubicar,
            validar,
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => {
            montarTrazas(PROGRAMAS); dibujarRecta();
            $('[data-limite-entrada]').addEventListener('keydown', e => { if (e.key === 'Enter') ubicar($('[data-accion="ubicar"]')); });
        },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Verificas tus algoritmos como un profesional.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
