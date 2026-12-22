/* =========================================================
   OVA Integración frontend-backend, autenticación y manejo de errores
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-integracion-autenticacion-v1',
        xpMax: 160,                                  // 4 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['integracion', 'roles', 'login', 'codigos', 'respuesta', 'seguridad'],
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

    /* ---------- Integración: un servidor simulado con GET y POST ---------- */
    const bd = [{ nombre: 'Sombrero vueltiao', precio: 120000 }, { nombre: 'Manilla de caña flecha', precio: 12000 }];
    let listado = false;
    const pesos = n => '$' + n.toLocaleString('es-CO');
    const red = t => escribir($('[data-consola-red]'), t);
    const notaInt = t => { $('[data-int-nota]').innerHTML = t; };
    function pintarProductos() {
        const ul = $('[data-lista-prod]'); ul.innerHTML = '';
        bd.forEach(p => { const li = document.createElement('li'); li.textContent = `${p.nombre} — ${pesos(p.precio)}`; ul.appendChild(li); });
        ul.scrollTop = ul.scrollHeight;
    }
    function listar() {
        red('→ GET /api/productos'); red(`← 200 OK · ${bd.length} productos en JSON`);
        listado = true; pintarProductos(); notaInt('El frontend convirtió el JSON en elementos de la página. Ahora guarda un producto con POST.');
    }
    function guardar(b) {
        const nombre = $('[data-prod="nombre"]').value.trim(), precio = aNumero($('[data-prod="precio"]').value);
        red('→ POST /api/productos');
        if (!$('[data-header]').checked) { red('← 400 Bad Request'); notaInt('Sin <code>Content-Type: application/json</code>, el backend no sabe en qué formato viaja el cuerpo.'); sacudir(b); return; }
        if (!nombre || !(precio > 0)) { red('← 400 Bad Request'); notaInt('El backend también valida: hace falta un nombre y un precio mayor que cero.'); sacudir(b); return; }
        bd.push({ nombre, precio }); if (bd.length > 6) bd.splice(2, 1);
        red('← 201 Created'); red('→ GET /api/productos (refresca la lista)');
        pintarProductos(); gsap.from($('[data-lista-prod]').lastElementChild, { x: 30, opacity: 0, duration: .4, clearProps: 'all' });
        if (listado) { notaInt('Guardado y visible: lo que se guarda, se ve.'); descubrir('integracion', b); }
        else notaInt('¡Guardado! Ahora usa GET para listar y guarda otro.');
    }

    /* ---------- Roles: dos puertas que decide el servidor ---------- */
    const PERMISOS = { catalogo: ['nadie', 'usuario', 'admin'], pedido: ['usuario', 'admin'], borrar: ['admin'], usuarios: ['admin'] };
    const logros = new Set(); let rol = 'nadie';
    function cambiarRol(b) {
        rol = b.dataset.rol; $$('[data-rol]').forEach(x => x.classList.toggle('activo', x === b));
        $$('[data-puerta]').forEach(p => { p.className = ''; $('span', p).textContent = '—'; });
        const r = $('[data-respuesta-api]'); r.textContent = 'Respuesta del servidor'; r.classList.remove('no');
    }
    function pedirApi(b) {
        const a = b.dataset.api, publica = a === 'catalogo', conSesion = rol !== 'nadie', permiso = PERMISOS[a].includes(rol);
        const puerta = (n, clase, t) => { const p = $(`[data-puerta="${n}"]`); p.className = clase; $('span', p).textContent = t; gsap.from(p, { scale: .95, duration: .3, clearProps: 'transform' }); };
        puerta(1, publica || conSesion ? 'pasa' : 'frena', publica && !conSesion ? 'Ruta pública' : conSesion ? 'Token válido' : 'Sin token');
        puerta(2, !publica && !conSesion ? '' : permiso ? 'pasa' : 'frena', !publica && !conSesion ? 'Ni siquiera se revisa' : publica ? 'Cualquiera puede' : permiso ? 'Su rol lo permite' : 'Su rol no lo permite');
        const codigo = publica ? 200 : !conSesion ? 401 : !permiso ? 403 : a === 'pedido' ? 201 : 200;
        const r = $('[data-respuesta-api]'); r.textContent = { 200: '200 OK', 201: '201 Created', 401: '401 Unauthorized', 403: '403 Forbidden' }[codigo]; r.classList.toggle('no', codigo >= 400);
        $('[data-rol-nota]').innerHTML = { 200: 'La petición pasó las dos revisiones.', 201: 'El usuario está identificado y su rol puede crear pedidos.', 401: '<b>Falló la autenticación:</b> el servidor no sabe quién eres.', 403: '<b>Falló la autorización:</b> sabe quién eres, pero tu rol no tiene ese permiso.' }[codigo];
        if (codigo === 401) logros.add('401'); if (codigo === 403) logros.add('403'); if (a === 'borrar' && codigo === 200) logros.add('borrar');
        if (logros.size === 3) descubrir('roles', r);
        else $('[data-rol-nota]').innerHTML += ` <small>(Conseguido: ${logros.size} de 3)</small>`;
    }

    /* ---------- try/catch y respuesta.ok ---------- */
    let modo = '200'; const modosVistos = new Set();
    const PROGRAMAS = {
        cargar: {
            vars: ['respuesta.ok'],
            lineas: ['<span class="kw">try</span> {', '  <span class="kw">const</span> respuesta = <span class="kw">await</span> fetch(<span class="str">\'/api/productos\'</span>);', '  <span class="kw">if</span> (!respuesta.ok) {', '    <span class="kw">throw new</span> Error(respuesta.status);', '  }', '  <span class="kw">const</span> datos = <span class="kw">await</span> respuesta.json();', '  renderizarLista(datos);', '} <span class="kw">catch</span> (error) {', '  mostrarMensaje(<span class="str">\'No pudimos cargar. Intenta de nuevo.\'</span>);', '  console.error(error);', '}'],
            pasos: () => {
                const aviso = detalle => [
                    { linea: 8, salida: 'Pantalla: No pudimos cargar. Intenta de nuevo.', nota: 'A la persona se le dice qué pasó y qué hacer, sin jerga técnica.' },
                    { linea: 9, salida: 'Consola: ' + detalle, nota: 'El detalle técnico va a la consola, para quien programa.' }];
                if (modo === 'red') return [{ linea: 1, nota: 'La red se cae: <code>fetch</code> sí lanza un error y salta al <code>catch</code>.' }, ...aviso('TypeError: Failed to fetch')];
                const ok = modo === '200';
                const base = [
                    { linea: 1, vars: { 'respuesta.ok': ok }, nota: `Llegó una respuesta con código ${modo}. <code>fetch</code> no lanzó ningún error.` },
                    { linea: 2, nota: ok ? '<code>ok</code> es verdadero porque el código está entre 200 y 299: se sigue de largo.' : '<code>ok</code> es falso: el código no está entre 200 y 299.' }];
                return base.concat(ok ? [{ linea: 5, nota: 'Se leen los datos en JSON.' }, { linea: 6, salida: ['Pantalla: Sombrero vueltiao', 'Pantalla: Manilla de caña flecha'], nota: 'La lista aparece en la página.' }]
                    : [{ linea: 3, nota: 'Por eso lanzamos el error nosotros: sin esta línea, la página intentaría mostrar datos que no llegaron.' }, ...aviso('Error: 404')]);
            },
            alPaso: (s, t) => {
                if (t.k < t.pasos.length) return;
                modosVistos.add(modo); const n = $('[data-nota]', t.raiz);
                if (modosVistos.size === 3) descubrir('respuesta', n); else n.innerHTML += ` <b>Casos vistos: ${modosVistos.size} de 3.</b>`;
            }
        }
    };
    function cambiarModo(b) {
        modo = b.dataset.modo; $$('[data-modo]').forEach(x => x.classList.toggle('activo', x === b));
        trazas.forEach(t => t.reiniciar());
    }

    const QUIZ = [
        { pregunta: 'En el proyecto de tu equipo, el formulario de registro debe guardar un nuevo usuario en la base de datos a través de la API. ¿Qué petición corresponde?', opciones: ['GET /api/usuarios sin body', 'POST /api/usuarios con el body en JSON y el header Content-Type: application/json', 'Un enlace que apunte a la base de datos', 'Guardar el usuario en localStorage, porque el navegador ya persiste los datos'], correcta: 1, bien: 'Correcto: método, header y cuerpo en JSON.', mal: 'Crear un registro es tarea de POST.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia entre autenticación y autorización?', opciones: ['Son sinónimos: ambas verifican la contraseña del usuario', 'La autenticación verifica quién es el usuario; la autorización decide qué puede hacer según sus permisos o rol', 'La autorización ocurre siempre antes que la autenticación', 'La autenticación la hace el frontend y la autorización el diseñador de la interfaz'], correcta: 1, bien: 'Así es: primero la cédula, luego la pulsera.', mal: 'Recuerda el ejemplo del concierto.', objetivo: 'o2' },
        { pregunta: 'El frontend pide GET /api/pedidos sin enviar ningún token. La ruta está protegida. ¿Qué código de estado debería devolver el backend?', opciones: ['200, pero con la lista vacía', '404, porque la ruta no existe para ese usuario', '401, porque el usuario no está autenticado', '500, porque es un error interno del servidor'], correcta: 2, bien: 'Correcto: el servidor no sabe quién pregunta.', mal: 'La ruta existe y el servidor funciona: falta saber quién es.', objetivo: 'o3' },
        { pregunta: 'En un fetch, ¿qué comprueba exactamente la propiedad respuesta.ok?', opciones: ['Que hubo conexión a internet durante la petición', 'Que el JSON recibido no tiene errores de sintaxis', 'Que el código de estado HTTP está entre 200 y 299', 'Que el servidor usó HTTPS en lugar de HTTP'], correcta: 2, bien: 'Exacto: por eso un 404 no pasa.', mal: 'Mira qué valor tomó con 200 y con 404.', objetivo: 'o3' },
        { pregunta: 'Según los criterios básicos de seguridad, ¿cómo deben guardarse las contraseñas en la base de datos?', opciones: ['En texto plano, para poder recordárselas al usuario si las olvida', 'Guardadas como hash (por ejemplo con bcrypt), de modo que nunca se almacene la contraseña real', 'En un archivo JavaScript del frontend, protegido con un comentario', 'En una cookie del navegador de cada usuario'], correcta: 1, bien: 'Correcto: aunque roben la base de datos, no tienen la contraseña.', mal: 'La contraseña real nunca debe quedar escrita en ningún lado.', objetivo: 'o4' },
        { pregunta: 'Un administrador reporta que al abrir el listado de productos aparece «Error 500». ¿Qué indica ese código?', opciones: ['Que el usuario escribió mal la URL', 'Que el rol del administrador no tiene permisos suficientes', 'Que la petición del navegador estaba mal formada', 'Que ocurrió un error interno en el backend y hay que revisar los logs del servidor'], correcta: 3, bien: 'Así es: el problema está en el servidor.', mal: 'Los códigos que empiezan por 5 no son culpa del usuario.', objetivo: 'o3' },
        { pregunta: 'Tu formulario ya valida los datos con JavaScript antes de enviarlos. ¿Por qué el backend debe validarlos de nuevo?', opciones: ['Porque no se puede confiar en el cliente: cualquiera puede saltarse el formulario y enviar la petición directamente al servidor', 'Porque JavaScript del frontend no sabe comparar cadenas de texto', 'No debe validarlos de nuevo: sería trabajo duplicado e ineficiente', 'Porque el backend necesita registrar el doble de validaciones para las pruebas'], correcta: 0, bien: 'Correcto: la validación del servidor es la definitiva.', mal: '¿Es posible enviar una petición sin pasar por tu formulario?', objetivo: 'o4' }
    ];

    ova.arrancar({
        acciones: { listar, guardar },
        alClic: b => { if (b.dataset.rol) cambiarRol(b); else if (b.dataset.api) pedirApi(b); else if (b.dataset.modo) cambiarModo(b); else clicKit(b); },
        alIniciar: () => {
            montarTrazas(PROGRAMAS);
            $('[data-header]').addEventListener('change', e => $('[data-linea-header]').classList.toggle('apagada', !e.target.checked));
        },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tu proyecto ya es una aplicación de verdad.' } }
    });
})();
