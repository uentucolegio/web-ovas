/* =========================================================
   OVA Modularidad y patrones de uso frecuente · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modularidad-patrones-uso-frecuente-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['modulos', 'subproceso', 'maximo', 'menu', 'agregar'],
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
        if (grupo && $$('.revela', grupo).every(t => t.classList.contains('abierta'))) comprobar(grupo.dataset.desc);
    }

    /* =====================================================
       COMPROBACIÓN BREVE: después de explorar una lámina aparece una pregunta
       en ella. El descubrimiento se gana al responder bien, no por tocar.
       COMPROBAR[id] = [{ p, ops: [[texto, pista]…], bien }]; la opción sin pista es la correcta.
       ===================================================== */
    const COMPROBAR = {
        modulos: [
            { p: 'El sistema necesita un subproceso nuevo: <code>AplicarDescuento()</code>. ¿En qué módulo lo pones?', ops: [['Estudiantes', 'Ese módulo guarda y consulta los datos de las personas.'], ['Cursos', 'Ese módulo asigna cursos y revisa cupos.'], ['Pagos']], bien: 'El descuento cambia el valor que se cobra: es tarea de Pagos.' },
            { p: '¿Y <code>ActualizarTelefono()</code>, para cambiar el teléfono de un estudiante?', ops: [['Estudiantes'], ['Cursos', 'El teléfono no depende del curso que se matricula.'], ['Pagos', 'El teléfono no cambia lo que se cobra.']], bien: 'El teléfono es un dato del estudiante: cada módulo atiende una sola parte.' }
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

    /* =====================================================
       PROGRAMAS PASO A PASO
       ===================================================== */
    const VALORES = [23, 41, 17, 56, 38];

    const PROGRAMAS = {
        subproceso: {
            vars: ['nota1, nota2, nota3', 'n1, n2, n3', 'promedio', 'resultado'],
            desc: 'subproceso',
            notaInicial: 'La ejecución empieza en el <b>Proceso Principal</b>, no en el subproceso. Pulsa <b>Paso</b> o <b>Reproducir</b>.',
            lineas: [`${kw('SubProceso')} promedio &lt;- CalcularPromedio(n1, n2, n3)`, '    promedio &lt;- (n1 + n2 + n3) / 3', kw('FinSubProceso'), '', `${kw('Proceso')} Principal`, `    ${kw('Leer')} nota1, nota2, nota3`, '    resultado &lt;- CalcularPromedio(nota1, nota2, nota3)', `    ${kw('Escribir')} resultado`, kw('FinProceso')],
            pasos: () => [
                { linea: 4, nota: 'Comienza el Proceso Principal. La definición de arriba solo se ejecuta cuando alguien la invoca.' },
                { linea: 5, vars: { 'nota1, nota2, nota3': '4, 3, 5' }, nota: 'Lee las tres notas: 4, 3 y 5.' },
                { linea: 6, nota: '<b>Invocación</b>: se llama a CalcularPromedio enviando nota1, nota2 y nota3.' },
                { linea: 0, vars: { 'n1, n2, n3': '4, 3, 5' }, nota: 'El control salta al subproceso. Los <b>parámetros</b> reciben los valores en el mismo orden: n1 = 4, n2 = 3, n3 = 5.' },
                { linea: 1, vars: { promedio: 4 }, nota: 'promedio = (4 + 3 + 5) / 3 = <b>4</b>.' },
                { linea: 2, nota: 'FinSubProceso: se <b>retorna</b> el valor de promedio al punto de la llamada.' },
                { linea: 6, vars: { resultado: 4 }, nota: 'De vuelta en el Proceso Principal: resultado recibe el valor retornado, 4.' },
                { linea: 7, salida: '4', nota: 'Escribe el resultado.' },
                { linea: 8, nota: 'Fin. El subproceso se definió una vez y podría invocarse muchas más.' }
            ]
        },
        maximo: {
            vars: ['i', 'valores[i]', 'max'],
            desc: 'maximo',
            lineas: ['max &lt;- valores[1]', `${kw('Para')} i &lt;- 2 ${kw('Hasta')} 5 ${kw('Con Paso')} 1 ${kw('Hacer')}`, `    ${kw('Si')} valores[i] &gt; max ${kw('Entonces')}`, '        max &lt;- valores[i]', `    ${kw('FinSi')}`, kw('FinPara'), `${kw('Escribir')} ${str("'El mayor es: '")}, max`],
            pasos: () => {
                const p = [{ linea: 0, vars: { max: VALORES[0] }, item: 0, nota: `El primer valor (${VALORES[0]}) es la <b>referencia inicial</b>.` }];
                let max = VALORES[0];
                for (let i = 1; i < VALORES.length; i++) {
                    const v = VALORES[i];
                    p.push({ linea: 1, vars: { i: i + 1, 'valores[i]': v }, item: i, nota: `¿Quedan más valores? Sí: el ${i + 1}.º es ${v}.` });
                    const mayor = v > max;
                    p.push({ linea: 2, item: i, nota: `¿${v} &gt; ${max}? ${mayor ? '<b>Sí</b>.' : 'No: max no cambia.'}` });
                    if (mayor) { max = v; p.push({ linea: 3, vars: { max }, item: i, nuevo: true, nota: `max se actualiza a <b>${v}</b>.` }); }
                }
                p.push({ linea: 5, item: -1, nota: 'No quedan más valores.' });
                p.push({ linea: 6, salida: `El mayor es: ${max}`, nota: `El mayor de la lista es <b>${max}</b>.` });
                return p;
            },
            alPaso: s => {
                if (s.item === undefined) return;
                $$('[data-valores] span').forEach((c, k) => {
                    c.classList.toggle('on', k === s.item);
                    if (s.nuevo && k === s.item || s.linea === 0 && k === 0) { $$('[data-valores] span').forEach(x => x.classList.remove('hallado')); c.classList.add('hallado'); }
                });
            },
            alReiniciar: () => $$('[data-valores] span').forEach(c => c.classList.remove('on', 'hallado'))
        }
    };

    /* =====================================================
       4. MENÚ DE OPCIONES (Repetir + Según)
       ===================================================== */
    const menu = { vueltas: 0, inventario: 20, ventas: 0, otras: 0, fin: false };
    function marcarMenu(lineas) { $$('[data-menu-codigo] .linea').forEach(l => l.classList.toggle('activa', lineas.includes(+l.dataset.l))); }
    function opcionMenu(b) {
        const consola = $('[data-menu-consola]');
        if (menu.fin) { escribir(consola, '(El ciclo terminó. Pulsa «Ejecutar de nuevo».)'); return; }
        const op = +b.dataset.op;
        menu.vueltas++;
        $('[data-menu-vueltas]').textContent = menu.vueltas; pulso($('[data-menu-vueltas]'));
        escribir(consola, `> Opción: ${op}`);
        if (op === 1) {
            if (menu.inventario > 0) { menu.inventario--; menu.ventas++; escribir(consola, '> Venta registrada.'); }
            else escribir(consola, '> No hay unidades para vender.');
            $('[data-menu-inventario]').textContent = menu.inventario; pulso($('[data-menu-inventario]'));
        } else if (op === 2) escribir(consola, `> Quedan ${menu.inventario} unidades.`);
        else if (op === 3) escribir(consola, `> Ventas registradas: ${menu.ventas}.`);
        else escribir(consola, '> Hasta pronto');
        marcarMenu([4, 4 + op]);
        if (op === 4) {
            menu.fin = true;
            escribir(consola, `(opcion = 4: la condición del Hasta Que se cumple y el ciclo termina tras ${menu.vueltas} ${menu.vueltas === 1 ? 'vuelta' : 'vueltas'}.)`);
            if (menu.otras) descubrir('menu', b);
            else escribir(consola, '(Ejecuta de nuevo y usa alguna opción antes de salir para ver cómo se repite el menú.)');
        } else {
            menu.otras++;
            escribir(consola, '(opcion no es 4: el menú se vuelve a mostrar.)');
        }
    }
    function menuReiniciar() {
        Object.assign(menu, { vueltas: 0, inventario: 20, ventas: 0, otras: 0, fin: false });
        $('[data-menu-vueltas]').textContent = 0; $('[data-menu-inventario]').textContent = 20;
        escribir($('[data-menu-consola]'), null); marcarMenu([]);
    }

    /* =====================================================
       5. MENÚ MODULARIZADO: llamar y agregar
       ===================================================== */
    function llamar(b) {
        const k = b.dataset.sub;
        $$('[data-sub-cajas] .sub-caja').forEach(x => x.classList.toggle('on', x === b));
        $$('[data-segun] .linea').forEach(l => l.classList.toggle('activa', l.dataset.sub === k));
        $('[data-agregar-nota]').innerHTML = `Con la opción ${k} el Proceso Principal llama a <b>${b.textContent}</b>; el resto del sistema no se entera.`;
        gsap.fromTo(b, { y: -6 }, { y: 0, duration: .4, ease: 'bounce.out' });
    }
    function agregar(b) {
        if ($('[data-sub="5"]', $('[data-sub-cajas]'))) return;
        const caja = document.createElement('button');
        caja.type = 'button'; caja.className = 'sub-caja nueva'; caja.dataset.accion = 'llamar'; caja.dataset.sub = '5'; caja.textContent = 'ConsultarCliente()';
        $('[data-sub-cajas]').appendChild(caja);
        gsap.from(caja, { scale: .3, opacity: 0, duration: .5, ease: 'back.out(2)' });
        const linea = document.createElement('span'); linea.className = 'linea nueva'; linea.dataset.sub = '5'; linea.textContent = '    5: ConsultarCliente()';
        $('[data-segun] [data-sub="fin"]').before(linea);
        b.disabled = true;
        $('[data-agregar-nota]').innerHTML = 'Bastó con <b>crear un subproceso nuevo</b> y <b>añadir una opción al Según</b>: los demás subprocesos quedaron intactos.';
        descubrir('agregar', b);
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el principal beneficio de dividir un problema grande en módulos más pequeños?', opciones: ['El algoritmo se ejecuta más rápido automáticamente', 'Facilita la lectura, la prueba y el mantenimiento del algoritmo', 'Elimina la necesidad de usar ciclos', 'Reduce el número de variables a cero'], correcta: 1, bien: 'Correcto: claridad, pruebas por separado y mantenimiento.', mal: 'Repasa las ventajas de la descomposición modular.', objetivo: 'o1' },
        { pregunta: "En la sintaxis 'SubProceso promedio <- CalcularPromedio(n1, n2, n3)', ¿qué representan n1, n2 y n3?", opciones: ['Los nombres que deben tener obligatoriamente las variables al invocar el subproceso', 'Los parámetros de entrada que recibe el subproceso', 'El valor de retorno del subproceso', 'Comentarios del programador'], correcta: 1, bien: 'Exacto: son los parámetros; promedio es el retorno.', mal: 'Lo que va entre paréntesis en la definición es lo que recibe el subproceso.', objetivo: 'o2' },
        { pregunta: "En el patrón máximo, ¿qué ocurre cuando 'valor > max' resulta verdadero?", opciones: ['El ciclo termina inmediatamente', 'Se descarta el valor leído', 'max se actualiza con el nuevo valor', 'Se vuelve a leer el primer valor'], correcta: 2, bien: 'Así es: el nuevo valor pasa a ser la referencia.', mal: 'Si el valor es mayor que la referencia, ¿qué debe pasar con la referencia?', objetivo: 'o3' },
        { pregunta: '¿Qué estructura de control combina principalmente el patrón de menú de opciones?', opciones: ['Un ciclo Para con una decisión simple Si-Entonces', 'Un ciclo Repetir con una estructura de selección múltiple (Según la opción)', 'Solo instrucciones de entrada y salida, sin ciclos', 'Una decisión anidada sin ciclos'], correcta: 1, bien: 'Correcto: Repetir mantiene el menú y Según elige la acción.', mal: 'El menú se repite y elige entre varias opciones.', objetivo: 'o3' },
        { pregunta: 'Al modularizar un menú de opciones, ¿qué tarea le queda al Proceso Principal?', opciones: ['Resolver directamente cada una de las tareas del menú', 'Mostrar el menú y decidir a qué subproceso llamar según la opción elegida', 'Definir todos los subprocesos dentro de un único bloque sin nombre', 'Ninguna: el Proceso Principal desaparece al modularizar'], correcta: 1, bien: 'Exacto: el principal coordina y cada subproceso resuelve su tarea.', mal: 'Las tareas se delegan a los subprocesos.', objetivo: 'o4' },
        { pregunta: 'Se define SubProceso r <- Doble(x) con la instrucción r <- x * 2. ¿Qué valor retorna Doble(4)?', opciones: ['4', '6', '8', '16'], correcta: 2, bien: 'Correcto: x recibe 4 y se retorna 4 * 2 = 8.', mal: 'El parámetro x recibe el 4; calcula r.', objetivo: 'o2' },
        { pregunta: 'Al aplicar el patrón mínimo (condición valor < min) a la lista 12, 7, 15, 9, ¿qué valor queda en min al terminar?', opciones: ['12', '7', '9', '15'], correcta: 1, bien: 'Así es: min empieza en 12 y solo cambia con el 7.', mal: 'Empieza con el primer valor y actualiza solo cuando aparece uno menor.', objetivo: 'o3' }
    ];

    ova.arrancar({
        acciones: {
            menu: opcionMenu,
            'menu-reiniciar': menuReiniciar,
            llamar,
            agregar,
            huecos: comprobarHuecos
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => { montarTrazas(PROGRAMAS); },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Divides, reutilizas y reconoces patrones.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
