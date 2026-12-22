/* =========================================================
   OVA Concepto de algoritmo · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-concepto-de-algoritmo-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['cafe', 'orden', 'caracteristicas', 'promedio', 'eps'],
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

    /* Pregunta de comprobación: aparece al terminar de explorar la lámina
       y el descubrimiento (con sus XP) llega al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        c.hidden = false;
        gsap.from(c, { y: 12, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]');
        if (!c) return false;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === c.dataset.correcta;
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-retro', c).innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? c.dataset.bien : c.dataset.mal}`;
        if (ok) { c.classList.add('resuelto'); descubrir(c.dataset.comprueba, b); }
        return true;
    }

    /* ---------- Tarjetas que se revelan: <div data-revelar-grupo data-desc="id"> con .revela > button[data-revelar] ---------- */
    function revelar(b) {
        const tarjeta = b.closest('.revela'), grupo = b.closest('[data-revelar-grupo]');
        if (!tarjeta || tarjeta.classList.contains('abierta')) return;
        tarjeta.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        $$('[data-oculto]', tarjeta).forEach(e => { e.hidden = false; gsap.from(e, { y: 10, opacity: 0, duration: .35 }); });
        if (grupo && $$('.revela', grupo).every(t => t.classList.contains('abierta'))) preguntar(grupo.dataset.desc);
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

    /* =====================================================
       PROGRAMAS QUE SE EJECUTAN PASO A PASO
       ===================================================== */
    const kw = t => `<span class="kw">${t}</span>`;
    const PROGRAMAS = {
        cafe: {
            vars: ['paso', 'taza'],
            lineas: [`${kw('Algoritmo')} PrepararCafe`, '    Calentar el agua', '    Colocar café en el filtro', '    Verter el agua caliente', '    Servir en la taza', kw('FinAlgoritmo')],
            desc: 'cafe',
            pasos: () => [
                { linea: 0, vars: { paso: 0, taza: 'vacía' }, nota: 'Empieza el algoritmo. Los pasos se ejecutan de arriba abajo.' },
                { linea: 1, vars: { paso: 1 }, salida: 'El agua está hirviendo', nota: 'Paso 1: calentar el agua.' },
                { linea: 2, vars: { paso: 2 }, salida: 'El café molido está en el filtro', nota: 'Paso 2: colocar el café.' },
                { linea: 3, vars: { paso: 3 }, salida: 'El café está colado', nota: 'Paso 3: verter el agua caliente sobre el café.' },
                { linea: 4, vars: { paso: 4, taza: 'con café' }, salida: 'Una taza de café lista', nota: 'Paso 4: servir.' },
                { linea: 5, vars: {}, nota: 'Fin. Los pasos se ejecutaron uno tras otro, sin repeticiones ni decisiones: es un algoritmo <b>secuencial</b>.' }
            ]
        },
        desorden: {
            vars: ['paso', 'taza'],
            lineas: [`${kw('Algoritmo')} CafeDesordenado`, '    Servir en la taza', '    Verter el agua caliente', '    Calentar el agua', '    Colocar café en el filtro', kw('FinAlgoritmo')],
            desc: 'orden',
            pasos: () => [
                { linea: 0, vars: { paso: 0, taza: 'vacía' }, nota: 'Mismos pasos, otro orden. ¿Qué crees que pasará?' },
                { linea: 1, vars: { paso: 1 }, salida: 'Sirves… una taza vacía', nota: 'Todavía no hay café que servir.' },
                { linea: 2, vars: { paso: 2, taza: 'agua fría' }, salida: 'Viertes agua fría en un filtro sin café', nota: 'El agua aún no se ha calentado.' },
                { linea: 3, vars: { paso: 3 }, salida: 'Calientas agua que ya no usarás', nota: 'Este paso llega tarde.' },
                { linea: 4, vars: { paso: 4 }, salida: 'Pones café en el filtro… al final', nota: 'Y el café nunca llega a la taza.' },
                { linea: 5, vars: {}, nota: 'Fin: no hay café. Con los mismos pasos en otro orden el resultado no sirve. <b>En un algoritmo, el orden importa.</b>' }
            ]
        }
    };

    /* =====================================================
       SIMULADORES DEL CONTENIDO
       ===================================================== */
    function promedio(b) {
        const consola = $('[data-consola-promedio]');
        const notas = $$('[data-nota-n]').map(i => aNumero(i.value));
        $$('[data-nota-n]').forEach((i, k) => i.classList.toggle('mal', isNaN(notas[k])));
        escribir(consola, null);
        if (notas.some(isNaN)) { escribir(consola, 'Escribe las tres notas con números.'); return; }
        const suma = notas.reduce((a, n) => a + n, 0), prom = suma / 3;
        const f = n => Number(n.toFixed(2)).toString();
        escribir(consola, `> Leer: ${notas.map(f).join(', ')}`);
        setTimeout(() => escribir(consola, `> suma = ${f(suma)}`), esperar(350));
        setTimeout(() => { escribir(consola, `> promedio = ${f(suma)} / 3 = ${f(prom)}`); descubrir('promedio', b); }, esperar(700));
    }

    function eps(b) {
        const precio = aNumero($('[data-eps="precio"]').value), cant = aNumero($('[data-eps="cantidad"]').value);
        const malos = [isNaN(precio) || precio < 0, isNaN(cant) || cant < 0];
        $('[data-eps="precio"]').classList.toggle('mal', malos[0]); $('[data-eps="cantidad"]').classList.toggle('mal', malos[1]);
        if (malos.some(Boolean)) return;
        const pesos = n => '$' + n.toLocaleString('es-CO');
        const cajas = ['e', 'p', 's'].map(k => $(`[data-eps-caja="${k}"]`));
        cajas.forEach(c => c.classList.remove('on'));
        const textos = { e: `precio = ${pesos(precio)} · cantidad = ${cant}`, p: `subtotal ← ${precio} × ${cant}`, s: `Subtotal: ${pesos(precio * cant)}` };
        ['e', 'p', 's'].forEach((k, n) => setTimeout(() => {
            $(`[data-eps-txt="${k}"]`).textContent = textos[k];
            cajas[n].classList.add('on'); pulso(cajas[n]);
            if (k === 's') descubrir('eps', b);
        }, esperar(450 * n)));
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es un algoritmo?', opciones: ['Un lenguaje de programación específico', 'Una secuencia ordenada de pasos que permiten alcanzar un objetivo o resolver un problema', 'Un programa ya compilado y listo para ejecutarse', 'Un tipo de dato usado para almacenar texto'], correcta: 1, bien: 'Exacto: un algoritmo es una secuencia ordenada y finita de pasos, escrita o no en un lenguaje de programación.', mal: 'Recuerda la receta del café: lo importante son los pasos y su orden.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes NO es una característica que debe cumplir todo buen algoritmo?', opciones: ['Claridad', 'Finitud', 'Ambigüedad', 'Precisión'], correcta: 2, bien: 'Correcto: la ambigüedad es justo lo contrario de la claridad y la precisión.', mal: 'Repasa las cinco características: claridad, precisión, finitud, generalidad y eficiencia.', objetivo: 'o1' },
        { pregunta: 'Un algoritmo que calcula el promedio de tres notas usando operaciones matemáticas es un ejemplo de algoritmo:', opciones: ['Cualitativo', 'Cuantitativo', 'Indefinido', 'Secuencial sin salida'], correcta: 1, bien: 'Sí: usa operaciones numéricas (sumar y dividir), así que es cuantitativo.', mal: 'Piensa en qué tipo de pasos usa: ¿palabras descriptivas u operaciones con números?', objetivo: 'o2' },
        { pregunta: 'En la estructura Entrada–Proceso–Salida de un algoritmo que prepara jugo de mango, ¿qué representa «licuar el mango con agua y azúcar»?', opciones: ['La entrada', 'La salida', 'El proceso', 'Una restricción'], correcta: 2, bien: 'Correcto: licuar transforma los ingredientes, así que es el proceso.', mal: 'La entrada son los ingredientes y la salida es el vaso de jugo. ¿Qué queda en medio?', objetivo: 'o4' },
        { pregunta: 'Un algoritmo cuyos pasos se ejecutan uno tras otro, sin decisiones ni repeticiones, como preparar café, se llama:', opciones: ['Cuantitativo', 'Secuencial', 'Recursivo', 'Aleatorio'], correcta: 1, bien: 'Así es: secuencial, porque sigue una secuencia fija de pasos.', mal: 'Recuerda la ejecución paso a paso del café: ¿cómo avanzaban los pasos?', objetivo: 'o4' },
        { pregunta: '¿Cuál de estas situaciones del ámbito tecnológico es un algoritmo?', opciones: ['El color de la carcasa de un celular', 'Ingresar precio y cantidad, multiplicarlos y mostrar el subtotal de una compra en línea', 'La marca del computador de la sala de sistemas', 'El nombre de una aplicación'], correcta: 1, bien: 'Correcto: tiene pasos ordenados con entrada, proceso y salida.', mal: 'Busca la opción que describe una secuencia de pasos para lograr un objetivo.', objetivo: 'o2' },
        { pregunta: '¿Por qué se dice que los algoritmos son la base de la programación?', opciones: ['Porque solo sirven para escribir en PSeInt', 'Porque de la claridad y precisión de los pasos depende que el software funcione correctamente', 'Porque reemplazan el uso del computador', 'Porque un programa no necesita orden para funcionar'], correcta: 1, bien: 'Exacto: primero se piensa la solución como algoritmo y después se traduce a un lenguaje de programación.', mal: 'Piensa qué pasó cuando el café se preparó en desorden.', objetivo: 'o3' }
    ];

    ova.arrancar({
        acciones: {
            promedio,
            eps,
            huecos: comprobarHuecos
        },
        alClic: b => { if (!responder(b)) clicKit(b); },
        alIniciar: () => montarTrazas(PROGRAMAS),
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya piensas en pasos claros y ordenados.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
