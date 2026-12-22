/* =========================================================
   OVA JavaScript, validación de formularios y consumo de APIs
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-javascript-formularios-apis-v1',
        xpMax: 160,                                  // 3 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['eventos', 'validacion', 'async', 'limpio', 'errores', 'practicas'],
        iconoDescubrimientos: 'search'
    });

    /* ==== KIT INICIO · piezas comunes de los OVAs de Proyecto Web ==== */
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir: otorgar, completarMision, retro, registrar } = ova;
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
        if ($$('[data-ver]', g).every(x => x.classList.contains('visto'))) descubrir(id, b);
    }

    /* ---------- Escalera: <div data-escalera="descubrimiento"> con <ol><li hidden>…</li></ol> y un botón data-escalon ---------- */
    function escalon(b) {
        const g = b.closest('[data-escalera]'), li = $$('ol > li', g).find(x => x.hidden);
        if (!li) return;
        li.hidden = false; gsap.from(li, { y: -14, opacity: 0, duration: .4, clearProps: 'all' });
        if (!$$('ol > li', g).some(x => x.hidden)) { b.disabled = true; $$('[data-al-final]', g).forEach(x => { x.hidden = false; }); descubrir(g.dataset.escalera, b); }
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

    /* ---------- Comprobar lo explorado: explorar no da XP por sí solo. Si la lámina tiene <div data-practica="id" data-comprueba hidden>,
       al terminar de explorar aparece esa pregunta y el descubrimiento se gana al responderla bien. ---------- */
    function descubrir(id, origen) {
        const p = $(`[data-practica="${id}"][data-comprueba]`);
        if (p && !$$('.m3-caso', p).every(c => c.classList.contains('resuelto'))) {
            if (p.hidden) { p.hidden = false; gsap.from(p, { y: 14, opacity: 0, duration: .4, clearProps: 'all' }); }
            return;
        }
        otorgar(id, origen);
    }

    /* ---------- Eventos: un formulario real y su consola ---------- */
    function montarEventos() {
        const f = $('[data-eventos]'), con = $('[data-consola-ev]'), vistos = new Set();
        const anotar = (tipo, t) => {
            escribir(con, `${tipo} → <${t.tagName.toLowerCase()}${t.name ? ` name="${t.name}"` : ''}>`);
            while (con.children.length > 40) con.firstChild.remove();
            vistos.add(tipo); if (['click', 'input', 'change', 'submit'].every(x => vistos.has(x))) descubrir('eventos', con);
        };
        f.addEventListener('click', e => { if (!e.target.matches('[data-prevenir], label, code')) anotar('click', e.target); });
        ['input', 'change'].forEach(tipo => f.addEventListener(tipo, e => { if (!e.target.matches('[data-prevenir]')) anotar(tipo, e.target); }));
        $('[data-prevenir]').addEventListener('change', e => $('[data-linea-prevent]').classList.toggle('apagada', !e.target.checked));
        f.addEventListener('submit', e => {
            e.preventDefault();                       // el OVA nunca se recarga: la recarga solo se simula
            anotar('submit', f);
            const nota = $('[data-ev-nota]');
            if ($('[data-prevenir]').checked) nota.innerHTML = '<code>preventDefault()</code> evitó la recarga: la página sigue aquí y tu código decide qué hacer.';
            else {
                f.reset(); $('[data-prevenir]').checked = false; escribir(con, null); escribir(con, '(la página se recargó)');
                nota.innerHTML = 'Sin <code>preventDefault()</code>, el navegador recarga la página y se pierde lo escrito. (Aquí la recarga es simulada).';
            }
        });
    }

    /* ---------- Validaciones de HTML5 ---------- */
    const REGLAS = {
        nombre: [v => v.trim() !== '', 'required: este campo no puede quedar vacío.'],
        correo: [v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), 'type="email": debe tener forma de correo, como ana@ejemplo.com.'],
        clave: [v => v.length >= 8, 'minlength="8": faltan caracteres, mínimo 8.'],
        codigo: [v => /^[A-Z]{3}-[0-9]{3}$/.test(v), 'pattern: tres mayúsculas, un guion y tres números, como FIR-102.']
    };
    function montarValidacion() {
        const f = $('[data-validar]'); let freno = false;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const nota = $('[data-v-nota]');
            $$('label', f).forEach(l => l.classList.remove('mal', 'ok'));
            const falla = Object.entries(REGLAS).find(([k, [ok]]) => { const bien = ok(f.elements[k].value); $(`[data-v="${k}"]`, f).classList.add(bien ? 'ok' : 'mal'); return !bien; });
            const hasta = falla ? 3 : 4;
            $$('[data-vp]').forEach(p => { p.classList.toggle('on', +p.dataset.vp <= hasta); p.classList.toggle('freno', !!falla && p.dataset.vp === '3'); });
            if (falla) { freno = true; nota.textContent = falla[1][1]; sacudir($(`[data-v="${falla[0]}"]`, f)); f.elements[falla[0]].focus(); return; }
            nota.innerHTML = `${I('circle-check')} <b>Datos válidos: se envían.</b> El servidor debe revisarlos otra vez, porque el frontend se puede saltar.`;
            descubrir('validacion', nota);
            if (!freno) nota.innerHTML += ' ¡A la primera!';
        });
    }

    /* ---------- async / await ---------- */
    let modo = 'exito'; const modosVistos = new Set();
    const PROGRAMAS = {
        peticion: {
            vars: ['Estado'],
            lineas: ['<span class="kw">async function</span> cargarCitas() {', '  mostrar(<span class="str">\'Cargando…\'</span>);', '  <span class="kw">try</span> {', '    <span class="kw">const</span> response = <span class="kw">await</span> fetch(url);', '    <span class="kw">if</span> (!response.ok) <span class="kw">throw new</span> Error(<span class="str">\'No se pudo cargar\'</span>);', '    <span class="kw">const</span> citas = <span class="kw">await</span> response.json();', '    mostrar(citas);', '  } <span class="kw">catch</span> (error) {', '    mostrar(<span class="str">\'No pudimos cargar. Intenta de nuevo.\'</span>);', '  }', '}'],
            pasos: () => {
                const inicio = [
                    { linea: 0, nota: '<code>async</code> marca la función: dentro de ella se puede usar <code>await</code>.' },
                    { linea: 1, vars: { Estado: 'carga' }, salida: 'Cargando…', nota: 'Estado de <b>carga</b>: el usuario sabe que algo está pasando.' },
                    { linea: 3, nota: '<code>await fetch(url)</code> espera la respuesta sin congelar la página.' }];
                const aviso = { linea: 8, vars: { Estado: 'error' }, salida: 'No pudimos cargar. Intenta de nuevo.', nota: 'Estado de <b>error</b>: un mensaje claro, en lugar de una página muda.' };
                return inicio.concat({
                    exito: [
                        { linea: 4, nota: '<code>response.ok</code> es verdadero (código 200): la función sigue.' },
                        { linea: 5, nota: '<code>response.json()</code> convierte la respuesta en un objeto de JavaScript.' },
                        { linea: 6, vars: { Estado: 'éxito' }, salida: ['Firulais · martes', 'Misifú · jueves'], nota: 'Estado de <b>éxito</b>: los datos ya se ven en la interfaz.' }
                    ],
                    falla: [
                        { linea: 7, nota: 'No hubo respuesta: <code>fetch</code> falla y se salta al <code>catch</code>. Solo falla por sí mismo si no hay conexión o el navegador bloquea la petición.' },
                        aviso
                    ],
                    servidor: [
                        { linea: 4, nota: 'Llegó una respuesta, pero con código 500. <code>fetch</code> no falla con un 404 o un 500: por eso revisas <code>response.ok</code> y lanzas el error tú.' },
                        { linea: 7, nota: 'El <code>throw</code> salta al <code>catch</code>. Sin esa línea, el error se mostraría como si fueran citas.' },
                        aviso
                    ]
                }[modo]);
            },
            alPaso: (s, t) => {
                if (t.k < t.pasos.length) return;
                modosVistos.add(modo);
                if (modosVistos.size === 3) descubrir('async', $('[data-nota]', t.raiz));
                else $('[data-nota]', t.raiz).innerHTML += ' <b>Ahora prueba otro caso.</b>';
            }
        }
    };
    function cambiarModo(b) {
        modo = b.dataset.modo; $$('[data-modo]').forEach(x => x.classList.toggle('activo', x === b));
        trazas.forEach(t => t.reiniciar());
    }

    /* ---------- Destructuring, template literals y map ---------- */
    const reservas = [{ nombre: 'Firulais', servicio: 'baño', fecha: 'martes' }];
    const OTRAS = [{ nombre: 'Misifú', servicio: 'vacuna', fecha: 'jueves' }, { nombre: 'Rocky', servicio: 'control', fecha: 'viernes' }];
    function pintarReservas() {
        $('[data-json]').textContent = '[\n' + reservas.map(r => `  { "nombre": "${r.nombre}",\n    "servicio": "${r.servicio}", "fecha": "${r.fecha}" }`).join(',\n') + '\n]';
        const caja = $('[data-tarjetas]'); caja.innerHTML = '';
        reservas.map(({ nombre, servicio, fecha }) => `Hola ${nombre}, tu ${servicio} es el ${fecha}`).forEach(t => { const p = document.createElement('p'); p.textContent = t; caja.appendChild(p); });
    }
    function agregar(b) {
        if (!OTRAS.length) return;
        reservas.push(OTRAS.shift()); pintarReservas(); b.disabled = !OTRAS.length;
        gsap.from($('[data-tarjetas]').lastElementChild, { x: 30, opacity: 0, duration: .35, clearProps: 'all' });
        descubrir('limpio', b);
    }

    /* ---------- Misión 3: mensajes ---------- */
    const CAMPOS = { incompleto: ['Formulario incompleto', 'mal'], invalido: ['Dato inválido', 'ojo'], exito: ['Acción correcta', 'bien'], fallo: ['Fallo al cargar', 'mal'] };
    const JERGA = /\b(null|undefined|nan|exception|excepci[oó]n|fetch|servidor|server|json|api|http|backend|frontend|status|query|cors|error\s*\d+|\d{3}\s*error|c[oó]digo \d+)\b/i;
// Formas verbales que dicen qué hacer (escribe, escriba, escribir…). Empiezan palabra: «problema» o «usuario» no cuentan.
    const ACCION = new RegExp('(?<![a-z])(' + [
        '(escrib|complet|llen|revis|ingres|intent|verifi[cq]u?|agregu?|anad|digit|diligenci|cambi|actuali[zc]|recargu?|esper|utili[zc]|us|consult|confirm|borr|quit|copi|adjunt|acept|contact|comuni[cq]u?|llam|to[cq]u?|puls|presion|mar[cq]u?|bus[cq]u?|colo[cq]u?|seleccion|conect|desli[zc]|acort|mir|ajust|prueb|prob|le)(a|e|ar|er|ir)(l[aeo]s?|te|se|nos)?',
        'introdu(ce|zca|cir)(l[aeo]s?)?', '(corrige|corrija|corregir|elige|elija|elegir|incluye|incluya|incluir|sube|suba|subir|abre|abra|abrir)(l[aeo]s?)?', 'vuelv[ae]|volver', 'pon(er|ga|l[aeo]s?)?',
        'debes?|deben|tienes? que|puedes?|hay que|por favor|necesitas?'
    ].join('|') + ')(?![a-z])', 'i');
    const sinTildes = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    /* Ninguna lista de verbos está completa: si solo falta ese punto, el estudiante confirma su mensaje con un segundo «Comprobar». */
    let porConfirmar = null, confirmado = null;
    const firma = v => JSON.stringify(v), DICEN_QUE_HACER = v => ['incompleto', 'invalido', 'fallo'].every(k => ACCION.test(sinTildes(v[k])));
    function comprobarMensajes(b) {
        const v = talleres.m3.leer(), otras = TALLERES.m3.reglas.filter(r => !r.accion);
        if (!DICEN_QUE_HACER(v) && otras.every(r => r.ok(v))) {
            if (porConfirmar !== firma(v)) {
                porConfirmar = firma(v);
                retro('m3', false, 'No reconocí una acción en todos los mensajes de error y advertencia. ¿Cada uno le dice al usuario qué hacer? Si falta, agrégalo. Si ya lo dice con otro verbo, pulsa «Comprobar» otra vez.');
                return;
            }
            confirmado = firma(v);
        }
        comprobarTaller(b);
    }
    const TALLERES = {
        m3: {
            reglas: [
                { texto: 'Los 4 mensajes tienen al menos 4 palabras', ok: v => Object.keys(CAMPOS).every(k => palabras(v[k]) >= 4) },
                { texto: 'Ninguno usa palabras técnicas (error 404, null, servidor…)', ok: v => Object.keys(CAMPOS).some(k => v[k].trim()) && !Object.keys(CAMPOS).some(k => JERGA.test(v[k])) },
                { texto: 'Los de error y advertencia dicen qué hacer (escribe, revisa, intenta…)', accion: true, ok: v => DICEN_QUE_HACER(v) || confirmado === firma(v) },
                { texto: 'El de éxito confirma algo, sin la palabra «error»', ok: v => palabras(v.exito) >= 3 && !/error|fall/i.test(v.exito) },
                { texto: 'Los cuatro son distintos', ok: v => { const t = Object.keys(CAMPOS).map(k => v[k].trim().toLowerCase()).filter(Boolean); return t.length === 4 && new Set(t).size === 4; } }
            ],
            alCambiar: (v, caja) => {
                const z = $('[data-avisos]', caja); z.innerHTML = '';
                Object.entries(CAMPOS).forEach(([k, [t, c]]) => { const p = document.createElement('p'); p.className = c; p.textContent = v[k].trim() || t + '…'; z.appendChild(p); });
            },
            copia: v => 'MENSAJES AL USUARIO\n' + Object.entries(CAMPOS).map(([k, [t]]) => `${t}: ${v[k].trim()}`).join('\n')
        }
    };

    const QUIZ = [
        { pregunta: '¿Qué aporta JavaScript a la interfaz de un proyecto web?', opciones: ['Permite que la página responda a las acciones del usuario', 'Define los colores y las tipografías', 'Organiza el contenido con etiquetas', 'Reemplaza al navegador'], correcta: 0, bien: 'Correcto: escucha, valida y actualiza lo que se ve.', mal: 'De los colores se encarga CSS y de las etiquetas, HTML.', objetivo: 'o1' },
        { pregunta: '¿Qué método de JavaScript se usa para «escuchar» cuando el usuario hace click en un botón?', opciones: ['addEventListener', 'getElementById', 'fetch', 'JSON.parse'], correcta: 0, bien: 'Así es: conecta un evento con una función.', mal: 'Listener significa «oyente» en inglés.', objetivo: 'o2' },
        { pregunta: '¿Qué atributo HTML exige que un campo no se deje vacío?', opciones: ['pattern', 'required', 'type', 'minlength'], correcta: 1, bien: 'Correcto: required quiere decir «requerido».', mal: 'Recuerda qué te frenó al enviar el formulario vacío.', objetivo: 'o3' },
        { pregunta: 'Un usuario escribió mal su correo. ¿Cuál es el mejor mensaje?', opciones: ['«Error 400»', '«Revisa tu correo: debe tener una arroba, como ana@ejemplo.com»', '«Dato incorrecto»', '«undefined»'], correcta: 1, bien: 'Exacto: dice qué pasó y cómo corregirlo.', mal: 'Busca el que le dice a la persona qué hacer.', objetivo: 'o4' },
        { pregunta: 'En un bloque try/catch usado con fetch, ¿qué ocurre si se cae la conexión?', opciones: ['Se ejecuta el bloque try de nuevo', 'Se ejecuta el bloque catch', 'La página se recarga automáticamente', 'No pasa nada'], correcta: 1, bien: 'Correcto: ahí se muestra el estado de error.', mal: 'Recuerda el caso «La red falla»: catch significa «atrapar».', objetivo: 'o5' },
        { pregunta: '¿Qué hace «const { nombre, fecha } = reserva;»?', opciones: ['Crea una nueva reserva', 'Extrae nombre y fecha del objeto reserva en variables separadas', 'Elimina la reserva', 'Convierte reserva a JSON'], correcta: 1, bien: 'Así es: se llama destructuring.', mal: 'Las llaves están a la izquierda del igual: reciben datos.', objetivo: 'o6' },
        { pregunta: 'Según las buenas prácticas, ¿dónde NO se debe escribir una contraseña o llave de API?', opciones: ['En una base de datos segura', 'Directamente en el código JavaScript del frontend', 'En el backend', 'En un archivo de configuración protegido'], correcta: 1, bien: 'Correcto: ese código lo puede ver cualquiera.', mal: '¿Qué código puede abrir cualquier persona desde su navegador?', objetivo: 'o5' },
        { pregunta: '¿Qué formato se usa comúnmente para representar los datos que envía o recibe una API?', opciones: ['HTML', 'JSON', 'CSS', 'Markdown'], correcta: 1, bien: 'Exacto: texto con pares de nombre y valor.', mal: 'Es el que convierte response.json().', objetivo: 'o6' }
    ];

    ova.arrancar({
        acciones: { agregar, huecos: comprobarHuecos, taller: comprobarMensajes, copiar: copiarTaller },
        alClic: b => { if (b.dataset.modo) cambiarModo(b); else clicKit(b); },
        alIniciar: () => {
            montarEventos(); montarValidacion(); montarTrazas(PROGRAMAS); montarTalleres(TALLERES);
            $$('[data-dato]').forEach(i => i.addEventListener('input', () => { reservas[0][i.dataset.dato] = i.value; pintarReservas(); })); pintarReservas();
        },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tu frontend ya sabe escuchar y responder.' } }
    });
})();
