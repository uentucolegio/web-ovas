/* =========================================================
   OVA Control de ciclos · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-control-de-ciclos-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['contador', 'acumulador', 'centinela', 'paso', 'anidados'],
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
    const fmt = n => String(Number(n.toFixed(4)));

    /* =====================================================
       PROGRAMAS PASO A PASO
       ===================================================== */
    const PROGRAMAS = {
        contador: {
            vars: ['contador', 'contador < 5'],
            desc: 'contador',
            lineas: [`${kw('Definir')} contador ${kw('Como Entero')};`, 'contador = 0;', `${kw('Mientras')} contador &lt; 5 ${kw('Hacer')}`, `    ${kw('Escribir')} ${str("'Iteración número: '")}, contador;`, '    contador = contador + 1;', kw('FinMientras')],
            pasos: () => {
                const p = [{ linea: 0, nota: 'Se declara la variable contador.' }, { linea: 1, vars: { contador: 0 }, nota: '<b>Inicializar</b>: el contador empieza en 0.' }];
                for (let c = 0; ; c++) {
                    const ok = c < 5;
                    p.push({ linea: 2, vars: { contador: c, 'contador < 5': ok ? 'V' : 'F' }, nota: ok ? `<b>Verificar</b>: ¿${c} &lt; 5? Sí, entra al ciclo.` : `¿${c} &lt; 5? No: el ciclo termina.` });
                    if (!ok) break;
                    p.push({ linea: 3, salida: `Iteración número: ${c}`, nota: `Vuelta ${c + 1}: escribe el contador.` });
                    p.push({ linea: 4, vars: { contador: c + 1 }, nota: `<b>Actualizar</b>: contador pasa de ${c} a ${c + 1}.` });
                }
                p.push({ linea: 5, nota: 'Fin: cinco iteraciones, para los valores 0, 1, 2, 3 y 4.' });
                return p;
            }
        },
        acumulador: {
            vars: ['i', 'numero', 'suma'],
            desc: 'acumulador',
            lineas: [`${kw('Definir')} i, numero, suma ${kw('Como Entero')};`, 'suma = 0;', `${kw('Para')} i = 1 ${kw('Hasta')} 3 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Escribir')} ${str("'Ingrese un número: '")};`, `    ${kw('Leer')} numero;`, '    suma = suma + numero;', kw('FinPara'), `${kw('Escribir')} ${str("'La suma total es: '")}, suma;`],
            pasos: t => {
                const nums = ['n1', 'n2', 'n3'].map(k => {
                    const inp = $(`[data-entrada="${k}"]`, t.raiz), v = aNumero(inp.value);
                    inp.classList.toggle('mal', isNaN(v)); return v;
                });
                if (nums.some(isNaN)) return [{ linea: 4, nota: 'Escribe los tres números en las casillas para ejecutar el algoritmo.' }];
                const p = [{ linea: 0, nota: 'Se declaran las variables.' }, { linea: 1, vars: { suma: 0 }, nota: 'El acumulador empieza en <b>0</b>.' }];
                let suma = 0;
                nums.forEach((n, k) => {
                    p.push({ linea: 2, vars: { i: k + 1, numero: '—' }, nota: `Vuelta ${k + 1} de 3.` });
                    p.push({ linea: 3, salida: 'Ingrese un número: ', nota: 'Pide el dato.' });
                    p.push({ linea: 4, vars: { numero: fmt(n) }, nota: `Lee numero = ${fmt(n)}.` });
                    const antes = suma; suma += n;
                    p.push({ linea: 5, vars: { suma: fmt(suma) }, nota: `suma = ${fmt(antes)} + ${fmt(n)} = <b>${fmt(suma)}</b>.` });
                });
                p.push({ linea: 6, nota: 'i llegó a 3: termina el ciclo.' });
                p.push({ linea: 7, salida: `La suma total es: ${fmt(suma)}`, nota: `El acumulador guardó el total de los datos: <b>${fmt(suma)}</b>.` });
                return p;
            }
        },
        anidados: {
            vars: ['i', 'j', 'resultado'],
            desc: 'anidados',
            lineas: [`${kw('Para')} i = 1 ${kw('Hasta')} 2 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Para')} j = 1 ${kw('Hasta')} 3 ${kw('Con Paso')} 1 ${kw('Hacer')}`, '        resultado = i * j;', `        ${kw('Escribir')} i, ${str("' x '")}, j, ${str("' = '")}, resultado;`, `    ${kw('FinPara')}`, kw('FinPara')],
            pasos: () => {
                const p = []; let lineas = 0;
                for (let i = 1; i <= 2; i++) {
                    p.push({ linea: 0, vars: { i, j: '—', resultado: '—' }, nota: `Ciclo <b>externo</b>: i = ${i}.` });
                    for (let j = 1; j <= 3; j++) {
                        p.push({ linea: 1, vars: { j }, nota: `Ciclo <b>interno</b>: j = ${j}.` });
                        p.push({ linea: 2, vars: { resultado: i * j }, nota: `resultado = ${i} * ${j} = ${i * j}.` });
                        lineas++;
                        p.push({ linea: 3, salida: `${i} x ${j} = ${i * j}`, nota: `Línea ${lineas} escrita.` });
                    }
                    p.push({ linea: 4, nota: `El interno terminó sus 3 vueltas con i = ${i}.` });
                }
                p.push({ linea: 5, nota: 'Fin: 2 vueltas externas × 3 internas = <b>6 líneas</b>.' });
                return p;
            }
        }
    };

    function prepararEntradas() {
        $$('[data-entrada]').forEach(inp => inp.addEventListener('input', () => {
            const t = trazas.find(x => x.raiz.contains(inp));
            if (t) t.reiniciar();
        }));
    }

    /* =====================================================
       3. CENTINELA: el estudiante escribe los datos
       ===================================================== */
    const cen = { suma: 0, n: 0, fin: false };
    function pintarCentinela() {
        $('[data-centinela="suma"]').textContent = fmt(cen.suma);
        $('[data-centinela="n"]').textContent = cen.n;
    }
    function centinela(b) {
        const inp = $('[data-centinela-entrada]'), consola = $('[data-centinela-consola]');
        if (cen.fin) { escribir(consola, 'El ciclo ya terminó. Pulsa reiniciar para empezar otra vez.', 'aviso-consola'); return; }
        const v = aNumero(inp.value);
        inp.classList.toggle('mal', isNaN(v));
        if (isNaN(v)) { inp.focus(); return; }
        escribir(consola, `> ${cen.n === 0 ? 'Ingrese un número' : 'Ingrese otro número'} (-1 para terminar): ${fmt(v)}`);
        if (v === -1) {
            cen.fin = true;
            escribir(consola, `> La suma total es: ${fmt(cen.suma)}`);
            if (cen.n === 0) escribir(consola, '(El primer dato fue el centinela: el bloque no se ejecutó ni una vez. Reinicia y escribe algunos números antes del -1.)');
            else { escribir(consola, `(Llegó el centinela: el ciclo se repitió ${cen.n} ${cen.n === 1 ? 'vez' : 'veces'}.)`); descubrir('centinela', b); }
        } else {
            cen.suma += v; cen.n++;
            pintarCentinela(); pulso($('[data-centinela="suma"]'));
        }
        inp.value = ''; inp.focus();
    }
    function centinelaReiniciar() {
        Object.assign(cen, { suma: 0, n: 0, fin: false });
        pintarCentinela(); escribir($('[data-centinela-consola]'), null);
        $('[data-centinela-entrada]').value = '';
    }

    /* =====================================================
       4. RANGO Y PASO
       ===================================================== */
    const sentidos = new Set();
    function rango(b) {
        if (b.dataset.preset) {
            const [a, c, d] = b.dataset.preset.split(',');
            $('[data-rango="ini"]').value = a; $('[data-rango="fin"]').value = c; $('[data-rango="paso"]').value = d;
        }
        const ini = aNumero($('[data-rango="ini"]').value), fin = aNumero($('[data-rango="fin"]').value), paso = aNumero($('[data-rango="paso"]').value);
        ['ini', 'fin', 'paso'].forEach((k, n) => $(`[data-rango="${k}"]`).classList.toggle('mal', isNaN([ini, fin, paso][n])));
        const salida = $('[data-rango-salida]'), nota = $('[data-rango-nota]');
        salida.innerHTML = '';
        if ([ini, fin, paso].some(isNaN)) { nota.textContent = 'Escribe números en las tres casillas.'; return; }
        if (paso === 0) { nota.textContent = 'Con paso 0 la variable nunca cambia: sería un bucle infinito.'; return; }
        const valores = [];
        for (let i = ini; paso > 0 ? i <= fin : i >= fin; i += paso) { valores.push(i); if (valores.length > 40) break; }
        if (!valores.length) { nota.textContent = paso > 0 ? `El bloque no se ejecuta: con paso positivo, ${fmt(ini)} ya es mayor que ${fmt(fin)}.` : `El bloque no se ejecuta: con paso negativo, ${fmt(ini)} ya es menor que ${fmt(fin)}.`; return; }
        valores.slice(0, 40).forEach((v, k) => {
            const s = document.createElement('span'); s.textContent = fmt(v); salida.appendChild(s);
            gsap.from(s, { y: -16, opacity: 0, duration: .3, delay: esperar(k * 80) / 1000 });
        });
        if (valores.length > 40) salida.insertAdjacentHTML('beforeend', '<span>…</span>');
        sentidos.add(paso > 0 ? 'asc' : 'desc');
        nota.textContent = `${valores.length > 40 ? 'Más de 40' : valores.length} ${valores.length === 1 ? 'vuelta' : 'vueltas'}: la variable ${paso > 0 ? 'aumenta' : 'disminuye'} de ${fmt(Math.abs(paso))} en ${fmt(Math.abs(paso))}.` +
            (sentidos.size < 2 ? ` Ahora prueba un rango ${paso > 0 ? 'descendente' : 'ascendente'}.` : '');
        if (sentidos.size === 2) descubrir('paso', b);
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: "Observa: Definir i Como Entero; i = 1; Mientras i <= 3 Hacer: Escribir 'Iteración ', i; i = i + 1; FinMientras. ¿Cuál es la salida esperada?", opciones: ['Iteración 1, Iteración 2, Iteración 3', 'Iteración 0, Iteración 1, Iteración 2', 'Iteración 1, Iteración 2, Iteración 3, Iteración 4', 'Iteración 2, Iteración 3, Iteración 4'], correcta: 0, bien: 'Correcto: i empieza en 1 y el ciclo para cuando i vale 4.', mal: 'Fíjate en el valor inicial de i y en la condición i <= 3.', objetivo: 'o1' },
        { pregunta: "Analiza: suma = 0; Para i = 1 Hasta 4 Con Paso 1 Hacer: suma = suma + i; FinPara; Escribir 'Resultado final: ', suma. ¿Qué valor se mostrará al final?", opciones: ['6', '10', '4', '15'], correcta: 1, bien: 'Exacto: 1 + 2 + 3 + 4 = 10.', mal: 'El acumulador suma cada valor de i: súmalos uno por uno.', objetivo: 'o2' },
        { pregunta: 'Observa un ciclo con centinela donde el usuario ingresa: 5, 3, 2, -1. Si el centinela es -1, ¿cuál será el resultado final del total acumulado?', opciones: ['8', '9', '10', '11'], correcta: 2, bien: 'Así es: 5 + 3 + 2 = 10; el -1 solo detiene el ciclo.', mal: 'El centinela no se suma: solo indica que el ciclo debe terminar.', objetivo: 'o3' },
        { pregunta: 'Analiza: Para i = 2 Hasta 10 Con Paso 3 Hacer: Escribir i; FinPara. ¿Qué valores se imprimirán?', opciones: ['2, 3, 4, 5, 6, 7, 8, 9, 10', '2, 5, 8', '2, 5, 8, 11', '3, 6, 9'], correcta: 1, bien: 'Correcto: de 3 en 3 desde 2; el 11 ya supera el límite.', mal: 'Empieza en 2 y suma el paso hasta pasar de 10.', objetivo: 'o4' },
        { pregunta: "Observa un ciclo anidado: Para i = 1 Hasta 2 Con Paso 1 Hacer: Para j = 1 Hasta 3 Con Paso 1 Hacer: Escribir i,' x ',j,' = ',i*j; FinPara; FinPara. ¿Cuántas líneas imprimirá este programa?", opciones: ['3', '5', '6', '9'], correcta: 2, bien: 'Exacto: 2 vueltas del externo por 3 del interno = 6 líneas.', mal: 'El interno se ejecuta completo en cada vuelta del externo.', objetivo: 'o4' },
        { pregunta: '¿Por qué el acumulador se inicializa en 0 antes de entrar al ciclo?', opciones: ['Porque así el ciclo se ejecuta más rápido', 'Porque es la base de las sumas: si tuviera otro valor, el total quedaría alterado', 'Porque PSeInt no permite otros valores', 'Porque el acumulador cuenta las vueltas'], correcta: 1, bien: 'Correcto: el 0 es el punto de partida neutro de la suma.', mal: 'Piensa qué pasaría con el total si suma empezara en 5.', objetivo: 'o2' },
        { pregunta: 'En un ciclo Mientras numero <> -1, el usuario escribe -1 como primer dato. ¿Cuántas veces se ejecuta el bloque del ciclo?', opciones: ['Ninguna', 'Una', 'Dos', 'Infinitas'], correcta: 0, bien: 'Así es: la condición es falsa desde el principio y el bloque no se ejecuta.', mal: 'Evalúa la condición numero <> -1 con el primer dato.', objetivo: 'o3' }
    ];

    ova.arrancar({
        acciones: {
            centinela,
            'centinela-reiniciar': centinelaReiniciar,
            rango,
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => {
            montarTrazas(PROGRAMAS); prepararEntradas();
            $('[data-centinela-entrada]').addEventListener('keydown', e => { if (e.key === 'Enter') centinela($('[data-accion="centinela"]')); });
        },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Controlas tus ciclos de principio a fin.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
