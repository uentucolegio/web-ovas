/* =========================================================
   OVA Modelo de datos, CRUD y API del backend
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-modelo-datos-crud-api-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['modelo', 'tablas', 'crud', 'api', 'codigos'],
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

    /* ---------- CRUD sobre una tabla simulada ---------- */
    const INICIAL = [{ id: 1, nombre: 'Queso costeño 500 g', precio: 9500, stock: 40 }, { id: 2, nombre: 'Suero costeño 250 g', precio: 5000, stock: 0 }];
    let filas = INICIAL.map(f => ({ ...f })), siguiente = 3;
    const hechas = new Set();
    const pesos = n => n.toLocaleString('es-CO');
    function pintarTabla(marcar = [], clase = 'on') {
        $('[data-tabla-sql]').innerHTML = filas.length ? filas.map(f => `<tr class="${marcar.includes(f.id) ? clase : ''}"><td class="mono">${f.id}</td><td>${f.nombre}</td><td class="mono">${pesos(f.precio)}</td><td class="mono">${f.stock}</td></tr>`).join('') : '<tr class="falla"><td colspan="4">La tabla quedó vacía</td></tr>';
    }
    function sql(b) {
        const op = b.dataset.sql, con = $('[data-consola-sql]'), nota = $('[data-sql-nota]'), where = $('[data-where]').checked;
        const n = k => `${k} ${k === 1 ? 'fila afectada' : 'filas afectadas'}`;
        if (op === 'insert') {
            const id = siguiente++; filas.push({ id, nombre: 'Café tostado 500 g', precio: 18000, stock: 25 });
            escribir(con, "INSERT INTO productos (nombre, precio, stock) VALUES ('Café tostado 500 g', 18000, 25);"); escribir(con, '> ' + n(1));
            pintarTabla([id]); nota.innerHTML = `<b>Create:</b> se agregó una fila y la base de datos le puso el id ${id}.`;
        } else if (op === 'select') {
            const r = filas.filter(f => f.stock > 0);
            escribir(con, 'SELECT id, nombre, precio FROM productos WHERE stock > 0;'); r.forEach(f => escribir(con, `> ${f.id} | ${f.nombre} | ${f.precio}`)); if (!r.length) escribir(con, '> sin resultados');
            pintarTabla(r.map(f => f.id)); nota.innerHTML = '<b>Read:</b> solo trae las filas con existencias. Leer no cambia nada.';
        } else {
            const objetivo = filas.filter(f => !where || f.id === 3), ids = objetivo.map(f => f.id);
            escribir(con, (op === 'update' ? 'UPDATE productos SET precio = 19500' : 'DELETE FROM productos') + (where ? ' WHERE id = 3;' : ';'));
            escribir(con, '> ' + n(ids.length));
            if (op === 'update') { objetivo.forEach(f => { f.precio = 19500; }); pintarTabla(ids, where ? 'on' : 'falla'); } else { filas = filas.filter(f => !ids.includes(f.id)); pintarTabla(); }
            if (!where) { nota.innerHTML = `<b>¡Sin WHERE!</b> La sentencia afectó <b>todas</b> las filas. Restaura la tabla.`; hechas.add('sinwhere'); sacudir($('[data-tabla-sql]')); }
            else if (!ids.length) nota.innerHTML = 'No hay ninguna fila con id 3: restaura la tabla y agrega el café con INSERT.';
            else nota.innerHTML = op === 'update' ? '<b>Update:</b> cambió solo el precio del producto 3.' : '<b>Delete:</b> se eliminó solo el producto 3.';
            if (where && !ids.length) return;
        }
        if (where || op === 'insert' || op === 'select') hechas.add(op);
        if (['insert', 'select', 'update', 'delete'].every(x => hechas.has(x))) {
            if (hechas.has('sinwhere')) descubrir('crud', b);
            else nota.innerHTML += ' <b>Ahora quita el WHERE y mira qué pasa.</b>';
        }
    }
    function sqlReinicio() {
        filas = INICIAL.map(f => ({ ...f })); siguiente = 3; pintarTabla(); escribir($('[data-consola-sql]'), null);
        $('[data-sql-nota]').textContent = 'Tabla restaurada. En la vida real, sin una copia de seguridad no habría botón para esto.';
    }

    /* ---------- El viaje de una petición ---------- */
    const PROGRAMAS = {
        peticion: {
            desc: 'api', vars: ['Va por'],
            lineas: ['<span class="cm">// Frontend</span>', 'fetch(<span class="str">\'/api/productos\'</span>, { method: <span class="str">\'POST\'</span>, … });', '<span class="cm">// rutas.js</span>', 'app.<span class="kw">post</span>(<span class="str">\'/api/productos\'</span>, crearProducto);', '<span class="cm">// controladores.js</span>', '<span class="kw">async function</span> crearProducto(req, res) {', '  <span class="kw">const</span> { nombre, precio, stock } = req.body;', '  <span class="kw">if</span> (!nombre || !(precio > 0))', '    <span class="kw">return</span> res.status(400).json({ mensaje: <span class="str">\'Datos incompletos\'</span> });', '  <span class="kw">await</span> bd.consultar(<span class="str">\'INSERT … VALUES (?, ?, ?)\'</span>,', '    [nombre, precio, stock]);', '  res.status(201).json({ mensaje: <span class="str">\'Producto creado\'</span> });', '}'],
            pasos: () => {
                const v = x => ({ 'Va por': x });
                return [
                    { linea: 1, vars: v('Cliente'), salida: 'POST /api/productos', nota: '<b>Cliente:</b> la página envía la petición con los datos en JSON.' },
                    { linea: 3, vars: v('Ruta'), nota: '<b>Ruta:</b> método + URL deciden qué controlador atiende.' },
                    { linea: 6, vars: v('Controlador'), nota: '<b>Controlador:</b> recibe la petición y toma los datos del cuerpo.' },
                    { linea: 7, vars: v('Controlador'), nota: '<b>Valida:</b> si falta el nombre o el precio, responde <code>400 Bad Request</code> y no guarda. Aquí todo está bien.' },
                    { linea: 9, vars: v('Base de datos'), salida: 'INSERT → 1 fila', nota: 'Los signos <code>?</code> son una <b>consulta parametrizada</b>: evita que alguien inyecte SQL desde el formulario.' },
                    { linea: 11, vars: v('Respuesta'), salida: ['201 Created', '{ "mensaje": "Producto creado" }'], nota: '<b>Respuesta:</b> un código de estado y un JSON vuelven al frontend.' }
                ];
            }
        }
    };

    const QUIZ = [
        { pregunta: 'En la app de pedidos de la tienda, un usuario puede hacer muchos pedidos, pero cada pedido pertenece a un solo usuario. ¿Qué tipo de relación es?', opciones: ['1:1 (uno a uno)', '1:N (uno a muchos)', 'N:M (muchos a muchos)', 'No hay relación entre esas entidades'], correcta: 1, bien: 'Correcto: uno a muchos.', mal: 'Mira el diagrama: de un usuario salen varios pedidos.', objetivo: 'o1' },
        { pregunta: '¿Qué es una clave foránea (FOREIGN KEY)?', opciones: ['El identificador único de cada fila de una tabla', 'Una columna que guarda contraseñas cifradas', 'Una columna que apunta a la clave primaria de otra tabla para materializar una relación', 'Un índice que acelera las búsquedas en la tabla'], correcta: 2, bien: 'Así es: como usuario_id en la tabla pedidos.', mal: 'Recuerda a qué apunta usuario_id.', objetivo: 'o2' },
        { pregunta: '¿Qué sentencia SQL corresponde a la operación Read (leer) del CRUD?', opciones: ['INSERT INTO productos …', 'UPDATE productos SET …', 'DELETE FROM productos …', 'SELECT … FROM productos'], correcta: 3, bien: 'Correcto: SELECT lee sin cambiar nada.', mal: 'Busca la única que no modifica la tabla.', objetivo: 'o2' },
        { pregunta: 'En una API REST, ¿qué método HTTP se usa normalmente para crear un nuevo recurso?', opciones: ['GET', 'POST', 'PUT', 'DELETE'], correcta: 1, bien: 'Exacto: POST crea.', mal: 'GET lee, PUT actualiza y DELETE elimina.', objetivo: 'o3' },
        { pregunta: '¿Qué hace la petición PUT /api/productos/5 en la API de la tienda?', opciones: ['Devuelve la lista completa de productos', 'Crea el producto número 5', 'Actualiza los datos del producto con id 5', 'Elimina el producto con id 5'], correcta: 2, bien: 'Correcto: PUT actualiza y el 5 dice cuál.', mal: 'El método dice la acción; el número, el recurso.', objetivo: 'o3' },
        { pregunta: 'En el flujo ruta → controlador → base de datos, ¿cuál es la función del controlador?', opciones: ['Dibujar la interfaz que ve el usuario', 'Recibir la petición, ejecutar la consulta en la base de datos y devolver la respuesta', 'Guardar los archivos HTML y CSS del frontend', 'Definir los estilos de la página'], correcta: 1, bien: 'Así es: es quien hace el trabajo.', mal: 'Está en el medio: entre la ruta y la base de datos.', objetivo: 'o3' },
        { pregunta: 'El frontend pide GET /api/pedidos/999 y ese pedido no existe en la base de datos. Según las buenas prácticas, ¿qué código de estado debe devolver la API?', opciones: ['200 OK', '201 Created', '404 Not Found', '500 Internal Server Error'], correcta: 2, bien: 'Correcto: no se encontró.', mal: 'El servidor no falló: simplemente ese pedido no existe.', objetivo: 'o4' }
    ];

    ova.arrancar({
        acciones: { sqlReinicio },
        alClic: b => { if (b.dataset.sql) sql(b); else clicKit(b); },
        alIniciar: () => { pintarTabla(); montarTrazas(PROGRAMAS); },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tus datos ya tienen dónde vivir y cómo viajar.' } }
    });
})();
