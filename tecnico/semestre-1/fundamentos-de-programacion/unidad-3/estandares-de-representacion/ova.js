/* =========================================================
   OVA Estándares de representación · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estandares-de-representacion-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['simbolos', 'reglas', 'equivalencia', 'indentacion', 'verificacion'],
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
        simbolos: [
            { p: '¿Con qué símbolo dibujas la instrucción «Leer edad»?', ops: [['Proceso', 'El rectángulo es para cálculos y asignaciones; aquí llega un dato del usuario.'], ['Entrada/Salida'], ['Decisión', 'El rombo plantea una pregunta con respuesta Sí o No.'], ['Terminal', 'El óvalo solo marca el inicio y el fin.']], bien: 'Leer recibe un dato: va en el paralelogramo, igual que Escribir.' }
        ],
        equivalencia: [
            { p: 'Agregas al diagrama «Escribir "Puedes recuperar"» en la salida No del rombo. ¿Dónde va esa línea en el pseudocódigo?', ops: [['En la rama Entonces', 'La rama Entonces corresponde a la salida Sí.'], ['En la rama SiNo'], ['Después de FinSi', 'Después de FinSi se ejecuta siempre, por Sí y por No.']], bien: 'La salida No del rombo es la rama SiNo.' }
        ],
        indentacion: [
            { p: 'Dentro del Para escribes un ciclo Mientras. ¿Qué nivel llevan las instrucciones que van dentro de ese Mientras?', ops: [['Nivel 1', 'En el nivel 1 está el Para.'], ['Nivel 2', 'En el nivel 2 va el propio Mientras.'], ['Nivel 3']], bien: 'El Para está en el nivel 1, el Mientras en el 2 y lo que contiene en el 3.' }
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

    /* =====================================================
       DIAGRAMAS DE FLUJO (SVG generado a partir de una descripción)
       ===================================================== */
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    function forma(n) {
        const x1 = n.x - n.w / 2, x2 = n.x + n.w / 2, y1 = n.y - n.h / 2, y2 = n.y + n.h / 2;
        if (n.t === 'term') return `<ellipse cx="${n.x}" cy="${n.y}" rx="${n.w / 2}" ry="${n.h / 2}"/>`;
        if (n.t === 'dec') return `<polygon points="${n.x},${y1} ${x2},${n.y} ${n.x},${y2} ${x1},${n.y}"/>`;
        if (n.t === 'es') { const s = n.h * .4; return `<polygon points="${x1 + s},${y1} ${x2},${y1} ${x2 - s},${y2} ${x1},${y2}"/>`; }
        return `<rect x="${x1}" y="${y1}" width="${n.w}" height="${n.h}"/>`;
    }
    function texto(n) {
        const l = n.texto.split('\n'), alto = 15;
        return `<text x="${n.x}" y="${n.y - (l.length - 1) * alto / 2}">` +
            l.map((s, k) => `<tspan x="${n.x}" dy="${k ? alto : 0}">${esc(s)}</tspan>`).join('') + '</text>';
    }
    function dibujar(caja, spec, id) {
        const marca = `punta-${id}`;
        const nodos = spec.nodos.map(n => `<g class="nodo ${n.t}" data-nodo="${n.id}"${spec.tocable ? ` tabindex="0" role="button" aria-label="${esc(n.texto.replace('\n', ' '))}"` : ''}>${forma(n)}${texto(n)}</g>`).join('');
        const flechas = spec.flechas.map(f => `<line class="flecha ${f.c || ''}" x1="${f.d[0]}" y1="${f.d[1]}" x2="${f.a[0]}" y2="${f.a[1]}" marker-end="url(#${marca})"/>` +
            (f.e ? `<text class="etiqueta ${f.c || ''}" x="${f.p[0]}" y="${f.p[1]}">${f.e}</text>` : '')).join('');
        caja.innerHTML = `<svg viewBox="${spec.vb}" role="img" aria-label="${esc(caja.getAttribute('aria-label') || 'Diagrama de flujo')}"><defs><marker id="${marca}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>${flechas}${nodos}</svg>`;
    }
    /** Diagrama de una decisión con dos ramas: Inicio, Leer, rombo, Sí/No y Fin. */
    function dosRamas(t, tocable) {
        return {
            vb: '0 0 300 420', tocable,
            nodos: [
                { id: 'inicio', t: 'term', x: 150, y: 24, w: 120, h: 40, texto: 'Inicio' },
                { id: 'leer', t: 'es', x: 150, y: 92, w: 160, h: 44, texto: t.leer },
                { id: 'dec', t: 'dec', x: 150, y: 180, w: 200, h: 84, texto: t.cond },
                { id: 'si', t: 'es', x: 75, y: 292, w: 140, h: 52, texto: t.si },
                { id: 'no', t: 'es', x: 225, y: 292, w: 140, h: 52, texto: t.no },
                { id: 'fin', t: 'term', x: 150, y: 394, w: 120, h: 40, texto: 'Fin' }
            ],
            flechas: [
                { d: [150, 44], a: [150, 68] }, { d: [150, 114], a: [150, 136] },
                { d: [50, 180], a: [72, 264], c: 'si', e: 'Sí', p: [40, 228] },
                { d: [250, 180], a: [228, 264], c: 'no', e: 'No', p: [262, 228] },
                { d: [75, 318], a: [128, 374] }, { d: [225, 318], a: [172, 374] }
            ]
        };
    }
    const DIAGRAMAS = {
        parimpar: dosRamas({ leer: 'Leer N', cond: 'N MOD 2 = 0 ?', si: 'Escribir\n"Par"', no: 'Escribir\n"Impar"' }),
        evaluar: dosRamas({ leer: 'Leer nota', cond: 'nota >= 3 ?', si: 'Escribir\n"Aprobado"', no: 'Escribir\n"Reprobado"' }, true),
        verificar: dosRamas({ leer: 'Leer nota', cond: 'nota >= 3 ?', si: 'Escribir\n"Aprobado"', no: 'Escribir\n"Reprobado"' }),
        parA: dosRamas({ leer: 'Leer N', cond: 'N MOD 2 = 0 ?', si: 'Escribir\n"Par"', no: 'Escribir\n"Impar"' }),
        parB: dosRamas({ leer: 'Leer edad', cond: 'edad >= 18 ?', si: 'Escribir\n"Adulto"', no: 'Escribir\n"Menor"' }),
        parC: dosRamas({ leer: 'Leer precio', cond: 'precio > 50000 ?', si: 'Escribir\n"Envío gratis"', no: 'Escribir\n"Paga envío"' }),
        signo: {
            vb: '0 0 320 470',
            nodos: [
                { id: 'inicio', t: 'term', x: 150, y: 22, w: 110, h: 36, texto: 'Inicio' },
                { id: 'leer', t: 'es', x: 150, y: 80, w: 130, h: 40, texto: 'Leer n' },
                { id: 'd1', t: 'dec', x: 150, y: 152, w: 150, h: 70, texto: 'n > 0 ?' },
                { id: 'pos', t: 'es', x: 62, y: 252, w: 118, h: 46, texto: 'Escribir\n"Positivo"' },
                { id: 'd2', t: 'dec', x: 222, y: 252, w: 140, h: 66, texto: 'n < 0 ?' },
                { id: 'neg', t: 'es', x: 150, y: 352, w: 112, h: 46, texto: 'Escribir\n"Negativo"' },
                { id: 'cero', t: 'es', x: 263, y: 352, w: 100, h: 46, texto: 'Escribir\n"Cero"' },
                { id: 'fin', t: 'term', x: 160, y: 442, w: 110, h: 36, texto: 'Fin' }
            ],
            flechas: [
                { d: [150, 40], a: [150, 60] }, { d: [150, 100], a: [150, 117] },
                { d: [75, 152], a: [62, 229], c: 'si', e: 'Sí', p: [50, 190] },
                { d: [225, 152], a: [222, 219], c: 'no', e: 'No', p: [236, 186] },
                { d: [152, 252], a: [150, 329], c: 'si', e: 'Sí', p: [132, 294] },
                { d: [292, 252], a: [266, 329], c: 'no', e: 'No', p: [296, 294] },
                { d: [62, 275], a: [118, 428] }, { d: [150, 375], a: [158, 424] }, { d: [263, 375], a: [200, 428] }
            ]
        }
    };
    function dibujarTodos() {
        $$('[data-diagrama]').forEach(c => { const s = DIAGRAMAS[c.dataset.diagrama]; if (s) dibujar(c, s, c.dataset.diagrama); });
    }
    const nodo = (diag, id) => $(`[data-diagrama="${diag}"] [data-nodo="${id}"]`);

    /* =====================================================
       2. REGLAS: recorrido del diagrama ¿par o impar?
       ===================================================== */
    const probados = new Set();
    let recorriendo = false;
    async function recorrer(b) {
        if (recorriendo) return;
        const inp = $('[data-par-entrada]'), salida = $('[data-par-salida]');
        const n = aNumero(inp.value);
        const valido = Number.isInteger(n);
        inp.classList.toggle('mal', !valido);
        if (!valido) { salida.textContent = 'Escribe un número entero.'; salida.classList.add('no'); return; }
        salida.classList.remove('no');
        const par = ((n % 2) + 2) % 2 === 0;
        recorriendo = true;
        $$('[data-diagrama="parimpar"] .nodo').forEach(g => g.classList.remove('on', 'hecho'));
        const camino = ['inicio', 'leer', 'dec', par ? 'si' : 'no', 'fin'];
        const textos = ['Inicio', `N = ${n}`, `${n} MOD 2 = ${((n % 2) + 2) % 2} → ${par ? 'Sí' : 'No'}`, par ? 'Escribe «Par»' : 'Escribe «Impar»', 'Fin'];
        for (let k = 0; k < camino.length; k++) {
            const g = nodo('parimpar', camino[k]);
            $$('[data-diagrama="parimpar"] .nodo.on').forEach(x => { x.classList.remove('on'); x.classList.add('hecho'); });
            g.classList.add('on'); salida.textContent = textos[k];
            await new Promise(r => setTimeout(r, esperar(650)));
        }
        salida.textContent = `${n} es ${par ? 'par' : 'impar'}: un solo inicio, un solo fin y una salida por cada rama.`;
        recorriendo = false;
        probados.add(par ? 'par' : 'impar');
        if (probados.size === 2) descubrir('reglas', b);
        else salida.textContent += ` Ahora prueba con un número ${par ? 'impar' : 'par'}.`;
    }

    /* =====================================================
       3. EQUIVALENCIA: cada símbolo ilumina su línea
       ===================================================== */
    const EQUIV = {
        inicio: { lineas: [0], nota: 'Terminal «Inicio» → <b>Proceso EvaluarNota</b>.' },
        leer: { lineas: [1], nota: 'Entrada/Salida «Leer nota» → <b>Leer nota</b>.' },
        dec: { lineas: [2, 4, 6], nota: 'Decisión «nota &gt;= 3 ?» → <b>Si nota &gt;= 3 Entonces … SiNo … FinSi</b>.' },
        si: { lineas: [3], nota: 'Salida Sí: <b>Escribir "Aprobado"</b> va en la rama Entonces.' },
        no: { lineas: [5], nota: 'Salida No: <b>Escribir "Reprobado"</b> va en la rama SiNo.' },
        fin: { lineas: [7], nota: 'Terminal «Fin» → <b>FinProceso</b>.' }
    };
    const vistos = new Set();
    function equivalencia(g) {
        const id = g.dataset.nodo, e = EQUIV[id]; if (!e) return;
        $$('[data-diagrama="evaluar"] .nodo').forEach(x => x.classList.toggle('on', x === g));
        $$('[data-equivalente] .linea').forEach(l => l.classList.toggle('activa', e.lineas.includes(+l.dataset.n)));
        vistos.add(id); g.classList.add('hecho');
        $('[data-equivalente-nota]').innerHTML = `${e.nota} <br><small>Símbolos revisados: ${vistos.size} de 6.</small>`;
        if (vistos.size === 6) comprobar('equivalencia');
    }
    function prepararEquivalencia() {
        $$('[data-diagrama="evaluar"] .nodo').forEach(g => {
            g.addEventListener('click', () => equivalencia(g));
            g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); equivalencia(g); } });
        });
    }

    /* =====================================================
       4. NIVELES DE INDENTACIÓN
       ===================================================== */
    const NIVELES = [
        'Nivel 0: <b>Proceso</b> y <b>FinProceso</b> no llevan sangría: delimitan todo el algoritmo.',
        'Nivel 1: una sangría. El ciclo <b>Para</b> y su <b>FinPara</b> están dentro del Proceso.',
        'Nivel 2: dos sangrías. Las instrucciones dentro del ciclo Para, incluido el <b>Si</b> con su SiNo y FinSi.',
        'Nivel 3: tres sangrías. Las instrucciones dentro del Si anidado en el ciclo.'
    ];
    const nivelesVistos = new Set();
    function nivel(b) {
        const k = +b.dataset.nivelVer;
        $$('.niveles .linea').forEach(l => l.classList.toggle('activa', +l.dataset.nivel === k));
        $$('[data-nivel-ver]').forEach(x => x.classList.toggle('activo', x === b));
        $('[data-nivel-nota]').innerHTML = NIVELES[k];
        nivelesVistos.add(k);
        if (nivelesVistos.size === 4) comprobar('indentacion');
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué símbolo del estándar ANSI/ISO 5807 se utiliza para representar la lectura de datos o la impresión de resultados?', opciones: ['El rectángulo (Proceso)', 'El paralelogramo (Entrada/Salida)', 'El rombo (Decisión)', 'El óvalo (Terminal)'], correcta: 1, bien: 'Correcto: Leer y Escribir se dibujan con el paralelogramo.', mal: 'Piensa en el símbolo de Leer y Escribir.', objetivo: 'o1' },
        { pregunta: 'Según las reglas de construcción de un diagrama de flujo, ¿cuántas salidas tiene el rombo de una decisión Si-SiNo?', opciones: ['Una sola salida', 'Exactamente dos salidas: Sí y No', 'Tres salidas como máximo', 'Depende del número de condiciones'], correcta: 1, bien: 'Exacto: una salida Sí y una salida No.', mal: 'Repasa la regla 3 de construcción.', objetivo: 'o2' },
        { pregunta: "En el diagrama de EvaluarNota, el rombo 'nota >= 3 ?' es equivalente, en pseudocódigo, a la línea:", opciones: ["Escribir 'nota >= 3'", 'Leer nota', 'Si nota >= 3 Entonces', 'FinSi'], correcta: 2, bien: 'Así es: el rombo se traduce en un Si con la misma condición.', mal: 'El rombo es una decisión: ¿qué instrucción decide?', objetivo: 'o3' },
        { pregunta: 'En un pseudocódigo con un ciclo Para que contiene un Si anidado, ¿qué nivel de indentación deben tener las instrucciones dentro del Si?', opciones: ['El mismo nivel que Proceso', 'Un nivel más de sangría que las instrucciones del ciclo Para', 'Ninguna sangría', 'Un nivel menos que el ciclo Para'], correcta: 1, bien: 'Correcto: cada estructura abierta suma un nivel.', mal: 'Cada vez que se abre una estructura se aumenta un nivel.', objetivo: 'o4' },
        { pregunta: '¿Cuál de las siguientes preguntas pertenece a una lista de verificación de equivalencia entre diagrama de flujo y pseudocódigo?', opciones: ['¿El diagrama usa colores llamativos?', '¿El pseudocódigo tiene menos de veinte líneas?', '¿El orden de ejecución coincide en ambas representaciones?', '¿El diagrama fue dibujado a mano o en computador?'], correcta: 2, bien: 'Exacto: la lista revisa la lógica, no la apariencia.', mal: 'La lista compara la lógica de las dos representaciones.', objetivo: 'o3' },
        { pregunta: 'Un diagrama de flujo tiene dos símbolos de Inicio. ¿Qué regla de construcción incumple?', opciones: ['Un único inicio y un único fin', 'Una decisión Si-SiNo tiene dos salidas', 'Flujo en una sola dirección', 'Ninguna: se permiten varios inicios'], correcta: 0, bien: 'Así es: todo diagrama empieza en un solo Terminal.', mal: 'Repasa la primera regla de construcción.', objetivo: 'o2' },
        { pregunta: 'Dentro de un Proceso, un ciclo Para contiene un Si. Justo después del FinSi, y todavía dentro del ciclo, va la línea Escribir total. ¿Qué sangría lleva esa línea?', opciones: ['La misma del Si (nivel 2)', 'Una más que el Si (nivel 3)', 'Ninguna (nivel 0)', 'La misma del Para (nivel 1)'], correcta: 0, bien: 'Correcto: al cerrar el Si se regresa al nivel de las instrucciones del ciclo.', mal: 'Al cerrar una estructura se regresa al nivel anterior.', objetivo: 'o4' }
    ];

    ova.arrancar({
        acciones: {
            recorrer,
            nivel
        },
        alClic: b => { clicKit(b); },
        alIniciar: () => {
            dibujarTodos(); prepararEquivalencia();
            $('[data-par-entrada]').addEventListener('keydown', e => { if (e.key === 'Enter') recorrer($('[data-accion="recorrer"]')); });
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Lees y escribes algoritmos con los estándares.', medio: 'Vas bien: repasa las preguntas en las que fallaste.' }
        }
    });
})();
