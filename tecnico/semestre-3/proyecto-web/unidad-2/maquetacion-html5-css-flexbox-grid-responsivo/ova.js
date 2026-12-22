/* =========================================================
   OVA Maquetación con HTML5, CSS, Flexbox, Grid y diseño responsivo
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-maquetacion-html5-css-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['semantica', 'caja', 'flexbox', 'grid', 'mobile'],
        iconoDescubrimientos: 'search'
    });

    /* ==== KIT INICIO · piezas comunes de los OVAs de Proyecto Web ==== */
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

    /** Al terminar de explorar aparece la pregunta de la lámina (data-practica="id"): el descubrimiento llega al acertarla. */
    function alTerminar(id, b) {
        const p = $(`[data-practica="${id}"]`);
        if (!p) { descubrir(id, b); return; }
        if (!p.hidden) return;
        p.hidden = false; gsap.from(p, { y: 14, opacity: 0, duration: .35, clearProps: 'all' });
        if (MOVIL) p.scrollIntoView({ block: 'nearest' });
    }

    /* ---------- Explorar: <div data-explora="descubrimiento"> con botones data-ver="k", un <div data-panel> y
       <template data-para="k">…</template>. Al ver todos se gana el descubrimiento. ---------- */
    const alExplorar = {};
    function explorar(b) {
        const g = b.closest('[data-explora]'), id = g.dataset.explora, panel = $('[data-panel]', g);
        $$('[data-ver]', g).forEach(x => x.classList.toggle('activo', x === b));
        b.classList.add('visto');
        const t = $(`template[data-para="${b.dataset.ver}"]`, g);
        if (t && panel) { panel.innerHTML = t.innerHTML; gsap.from(panel.children, { y: 12, opacity: 0, duration: .35, stagger: .06, clearProps: 'all' }); }
        if (alExplorar[id]) alExplorar[id](b.dataset.ver, g);
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) alTerminar(id, b);
    }

    /* ---------- Escalera: <div data-escalera="descubrimiento"> con <ol><li hidden>…</li></ol> y un botón data-escalon ---------- */
    function escalon(b) {
        const g = b.closest('[data-escalera]'), li = $$('ol > li', g).find(x => x.hidden);
        if (!li) return;
        li.hidden = false; gsap.from(li, { y: -14, opacity: 0, duration: .4, clearProps: 'all' });
        if (!$$('ol > li', g).some(x => x.hidden)) { b.disabled = true; $$('[data-al-final]', g).forEach(x => { x.hidden = false; }); alTerminar(g.dataset.escalera, b); }
    }

    /* ---------- Taller: el estudiante escribe y el OVA revisa lo que se puede comprobar ----------
       <div data-taller="m3" data-puntos data-insignia data-fin> campos con data-campo="nombre", <ul data-revision></ul>,
       botones data-accion="taller" y data-accion="copiar". TALLERES[id] = { reglas: [{ texto, ok: v => … }], copia: v => texto, alCambiar } */
    const talleres = {};
    const palabras = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;
    const renglones = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
    function montarTalleres(TALLERES) {
        $$('[data-taller]').forEach(caja => {
            const id = caja.dataset.taller, def = TALLERES[id], campos = $$('[data-campo]', caja), llave = `${location.pathname}#taller-${id}`;
            let guardado = {};
            try { guardado = JSON.parse(localStorage.getItem(llave)) || {}; } catch { /* sin almacenamiento */ }
            campos.forEach(c => { if (guardado[c.dataset.campo] !== undefined) c.value = guardado[c.dataset.campo]; });
            const leer = () => Object.fromEntries(campos.map(c => [c.dataset.campo, c.value]));
            const revisar = () => {
                const v = leer(), r = def.reglas.map(x => !!x.ok(v));
                $('[data-revision]', caja).innerHTML = def.reglas.map((x, n) => `<li class="${r[n] ? 'ok' : ''}">${I(r[n] ? 'circle-check' : 'minus')} <span>${x.texto}</span></li>`).join('');
                if (def.alCambiar) def.alCambiar(v, caja);
                return r.every(Boolean);
            };
            caja.addEventListener('input', () => { revisar(); try { localStorage.setItem(llave, JSON.stringify(leer())); } catch { /* sin almacenamiento */ } });
            talleres[id] = { caja, leer, revisar, def }; revisar();
        });
    }
    function comprobarTaller(b) {
        const id = b.closest('[data-taller]').dataset.taller, t = talleres[id];
        if (!t.revisar()) { retro(id, false, 'Todavía falta algo: mira los puntos sin marcar de la lista.'); sacudir($('[data-revision]', t.caja)); return; }
        const nueva = completarMision(id, t.caja.dataset.insignia, +t.caja.dataset.puntos, b);
        retro(id, true, nueva ? t.caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
    }
    async function copiarTaller(b) {
        const id = b.closest('[data-taller]').dataset.taller, t = talleres[id], texto = t.def.copia(t.leer());
        try { await navigator.clipboard.writeText(texto); }
        catch { const a = document.createElement('textarea'); a.value = texto; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
        retro(id, true, 'Texto copiado: pégalo en el documento de tu equipo.');
    }

    /** Reparte los clics de las piezas comunes. Devuelve true si atendió el botón. */
    function clicKit(b) {
        if (b.dataset.ver !== undefined && b.closest('[data-explora]')) { explorar(b); return true; }
        if (b.dataset.escalon !== undefined) { escalon(b); return true; }
        if (b.dataset.accion === 'taller') { comprobarTaller(b); return true; }
        if (b.dataset.accion === 'copiar') { copiarTaller(b); return true; }
        if (b.dataset.revelar !== undefined) { revelar(b); return true; }
        if (b.dataset.popcion !== undefined) { practicar(b); return true; }
        if (b.dataset.paso !== undefined && b.closest('[data-ordenar]')) { ordenar(b); return true; }
        if (b.dataset.ordenReiniciar !== undefined) { reiniciarOrden(b); return true; }
        return false;
    }
    /* ==== KIT FIN ==== */

    /* ---------- Modelo de caja ---------- */
    const modosVistos = new Set();
    function caja() {
        const v = k => $(`[data-caja="${k}"]`).value, p = +v('padding'), b = +v('borde'), modo = v('modo');
        const total = modo === 'border-box' ? 200 : 200 + 2 * p + 2 * b;
        $('[data-caja-v="padding"]').textContent = p; $('[data-caja-v="borde"]').textContent = b;
        $('[data-caja-codigo]').textContent = `.caja {\n  box-sizing: ${modo};\n  width: 200px;\n  padding: ${p}px;\n  border: ${b}px solid;\n}`;
        Object.assign($('[data-caja-demo]').style, { boxSizing: modo, width: '200px', padding: p + 'px', borderWidth: b + 'px' });
        const r = $('[data-caja-total]'); r.textContent = `Ancho total: ${total} px`; r.classList.toggle('no', total !== 200);
        $('[data-caja-nota]').innerHTML = modo === 'border-box'
            ? 'El ancho incluye contenido, <i>padding</i> y borde: la caja se mantiene en 200 px y el contenido se ajusta.'
            : (total === 200 ? 'Sin padding ni borde, 200 px son 200 px.' : 'El <i>padding</i> y el borde se <b>suman</b>: la caja es más ancha de lo que escribiste. Ahora prueba <code>border-box</code>.');
        if (p > 0) modosVistos.add(modo);
        if (modosVistos.size === 2) descubrir('caja', r);
    }

    /* ---------- Flexbox ---------- */
    const tocadasFlex = new Set(), NOTAS_FLEX = {
        'justify-content': 'alinea los elementos a lo largo del eje principal (horizontal, si es una fila).',
        'align-items': 'alinea los elementos en el eje cruzado (vertical, si es una fila).',
        'flex-wrap': 'permite que los elementos pasen a una nueva línea cuando no caben, en vez de encogerse.',
        gap: 'define el espacio entre los elementos, sin usar margin en cada uno.'
    };
    function flex(sel) {
        const l = $('[data-flex-lienzo]'), props = $$('[data-flex]');
        props.forEach(s => l.style.setProperty(s.dataset.flex, s.value));
        $('[data-flex-codigo]').textContent = `.contenedor {\n  display: flex;\n${props.map(s => `  ${s.dataset.flex}: ${s.value};`).join('\n')}\n}`;
        if (!sel) return;
        $('[data-flex-nota]').innerHTML = `<b>${sel.dataset.flex}</b> ${NOTAS_FLEX[sel.dataset.flex]}`;
        tocadasFlex.add(sel.dataset.flex); if (tocadasFlex.size === 4) descubrir('flexbox', sel);
    }

    /* ---------- Grid ---------- */
    const tocadasGrid = new Set();
    function grid(ctl) {
        const g = k => $(`[data-grid="${k}"]`), l = $('[data-grid-lienzo]'), dest = g('destacada').checked, cols = g('columnas').value;
        const cabe = cols.split(' ').length > 1;
        l.style.gridTemplateColumns = cols; l.style.gridTemplateRows = g('filas').value; l.style.gap = g('gap').value;
        l.firstElementChild.style.gridColumn = dest && cabe ? 'span 2' : '';
        l.firstElementChild.classList.toggle('destacada', dest);
        $('[data-grid-codigo]').textContent = `.contenedor {\n  display: grid;\n  grid-template-columns: ${cols};\n  grid-template-rows: ${g('filas').value};\n  gap: ${g('gap').value};\n}${dest ? `\n.destacada { grid-column: span 2; }${cabe ? '' : ' /* necesita 2 columnas */'}` : ''}`;
        if (!ctl) return;
        tocadasGrid.add(ctl.dataset.grid); if (tocadasGrid.size === 4) descubrir('grid', ctl);
    }

    /* ---------- Mobile-first ---------- */
    const rangos = new Set(), RANGOS = ['<b>Celular (menos de 600 px):</b> una sola columna, menú simplificado y texto legible sin hacer zoom.', '<b>Tableta (600 a 900 px):</b> ya caben dos columnas y el menú se puede expandir.', '<b>Computador (más de 900 px):</b> más columnas, menú completo y contenido más denso.'];
    function ancho() {
        const inp = $('[data-ancho]'), w = +inp.value, r = w < 600 ? 0 : w < 900 ? 1 : 2, p = $('[data-resp]');
        $('[data-ancho-v]').textContent = w; $('[data-ancho-nota]').innerHTML = RANGOS[r];
        p.style.width = (w / 12) + '%'; p.dataset.r = r;
        $$('[data-mq]').forEach(l => l.classList.toggle('activa', +l.dataset.mq <= r));
        rangos.add(r); if (rangos.size === 3) descubrir('mobile', inp);
    }

    /* ---------- Misión 3: revisar la estructura HTML5 ---------- */
    const leerHtml = t => new DOMParser().parseFromString(t, 'text/html').body;
    const tieneEtiqueta = (t, e) => new RegExp(`<${e}[\\s>]`, 'i').test(t) && new RegExp(`</${e}>`, 'i').test(t);
    /** El código sin comentarios ni scripts: no cuentan para la estructura */
    const limpio = t => t.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
    const balanceado = t => {
        const VACIAS = ['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'wbr', 'area', 'base', 'col', 'embed', 'track'], pila = [];
        for (const m of limpio(t).matchAll(/<(\/?)([a-z][a-z0-9]*)[^>]*?(\/?)>/gi)) {
            const e = m[2].toLowerCase(); if (VACIAS.includes(e) || m[3]) continue;
            if (!m[1]) pila.push(e); else if (pila.pop() !== e) return false;
        }
        return pila.length === 0;
    };
    const TALLERES = {
        m3: {
            reglas: [
                { texto: '<code>header</code> con un título <code>h1</code>', ok: v => tieneEtiqueta(v.html, 'header') && !!leerHtml(v.html).querySelector('header h1') },
                { texto: '<code>nav</code> con al menos un enlace', ok: v => tieneEtiqueta(v.html, 'nav') && !!leerHtml(v.html).querySelector('nav a') },
                { texto: 'Un solo <code>main</code>', ok: v => (limpio(v.html).match(/<main[\s>]/gi) || []).length === 1 && tieneEtiqueta(v.html, 'main') },
                { texto: '<code>section</code> o <code>article</code> dentro de <code>main</code>', ok: v => !!leerHtml(v.html).querySelector('main section, main article') },
                { texto: '<code>footer</code> al final', ok: v => tieneEtiqueta(limpio(v.html), 'footer') && /<\/footer>\s*(<\/body>\s*(<\/html>\s*)?)?$/i.test(limpio(v.html).trim()) },
                { texto: 'Todas las etiquetas se cierran en orden', ok: v => /<[a-z]/i.test(v.html) && balanceado(v.html) }
            ],
            copia: v => v.html
        }
    };
    function plantilla() {
        const a = $('[data-campo="html"]');
        if (a.value.trim()) { retro('m3', false, 'Ya tienes código escrito: bórralo primero si quieres empezar con el ejemplo.'); return; }
        a.value = '<header>\n  <h1>Nombre del proyecto</h1>\n  <nav>\n    <a href="index.html">Inicio</a>\n\n</header>\n<main>\n\n</main>\n';
        a.dispatchEvent(new Event('input', { bubbles: true })); a.focus();
        retro('m3', true, 'A este ejemplo le faltan partes: complétalo con la lista.');
    }

    const QUIZ = [
        { pregunta: '¿Qué significa maquetar una página web?', opciones: ['Convertir los diseños y wireframes en una estructura visual construida con HTML y CSS', 'Conectar la página con una base de datos', 'Dibujar el logo del proyecto', 'Publicar la página en un servidor'], correcta: 0, bien: 'Correcto: es el paso del diseño al código.', mal: 'Es lo que se hace con los wireframes ya listos.', objetivo: 'o1' },
        { pregunta: '¿Cuál etiqueta HTML5 semántica se usa para el pie de página?', opciones: ['header', 'footer', 'aside', 'nav'], correcta: 1, bien: 'Así es: header arriba, footer abajo.', mal: 'Foot significa «pie» en inglés.', objetivo: 'o2' },
        { pregunta: 'Con box-sizing: border-box, ¿qué incluye el ancho total que defines en CSS?', opciones: ['Solo el contenido', 'Contenido + padding + border', 'Solo el margin', 'Nada, ese valor no existe'], correcta: 1, bien: 'Correcto: 200 px son 200 px.', mal: 'Recuerda la caja que no crecía al aumentar el padding.', objetivo: 'o3' },
        { pregunta: '¿Qué propiedad de Flexbox centra los elementos a lo largo del eje principal del contenedor?', opciones: ['align-items', 'justify-content', 'flex-wrap', 'gap'], correcta: 1, bien: 'Exacto: justify-content trabaja en el eje principal.', mal: 'align-items trabaja en el eje cruzado.', objetivo: 'o4' },
        { pregunta: '¿Qué propiedad de CSS Grid define cuántas columnas tendrá el contenedor?', opciones: ['grid-gap', 'grid-template-columns', 'flex-direction', 'grid-row'], correcta: 1, bien: 'Correcto: y también el tamaño de cada una.', mal: 'El nombre lo dice en inglés: columns.', objetivo: 'o4' },
        { pregunta: '¿Qué significa diseñar «mobile-first»?', opciones: ['Diseñar primero para pantallas grandes y luego achicar', 'Diseñar primero para pantallas pequeñas y luego expandir', 'Solo diseñar para celulares', 'Ignorar el diseño de escritorio'], correcta: 1, bien: 'Así es: primero lo esencial y luego se enriquece.', mal: '«Primero el celular» no quiere decir «solo el celular».', objetivo: 'o5' },
        { pregunta: '¿Cuál es la diferencia principal entre Flexbox y Grid?', opciones: ['Flexbox organiza en una dimensión, Grid en dos dimensiones', 'Son exactamente lo mismo', 'Grid es solo para celulares', 'Flexbox no se usa en proyectos reales'], correcta: 0, bien: 'Correcto: una línea frente a filas y columnas.', mal: 'Piensa en un menú y en un panel de tarjetas.', objetivo: 'o4' },
        { pregunta: '¿Qué debe tener la primera versión estática del frontend?', opciones: ['Usuarios reales y una base de datos', 'Las pantallas principales en HTML y CSS, fieles a los wireframes y a la guía de estilos', 'Solo una imagen del diseño', 'Todas las funciones del backend'], correcta: 1, bien: 'Exacto: se ve y se lee bien, aunque todavía no guarde datos.', mal: '«Estática» quiere decir que todavía no se conecta con datos.', objetivo: 'o6' }
    ];

    ova.arrancar({
        acciones: { huecos: comprobarHuecos, plantilla, taller: comprobarTaller, copiar: copiarTaller },
        alClic: clicKit,
        alIniciar: () => {
            montarTalleres(TALLERES);
            $$('[data-caja]').forEach(c => c.addEventListener('input', caja)); caja();
            $$('[data-flex]').forEach(c => c.addEventListener('change', () => flex(c))); flex();
            $$('[data-grid]').forEach(c => c.addEventListener('change', () => grid(c))); grid();
            $('[data-ancho]').addEventListener('input', ancho); ancho();
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tus pantallas están listas para cobrar vida.' } }
    });
})();
