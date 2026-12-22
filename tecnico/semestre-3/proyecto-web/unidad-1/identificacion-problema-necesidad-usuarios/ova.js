/* =========================================================
   OVA Identificación del problema, la necesidad y los usuarios
   Familia Laboratorio de código. El motor común (comun/motor.js) se
   encarga de la navegación, el celular, el progreso, las misiones por
   casos y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-problema-necesidad-usuarios-v1',
        xpMax: 160,                                  // 3 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['design', 'costo', 'porques', 'iceberg', 'conceptos', 'mvp'],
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

    /* ---------- Costo del cambio ---------- */
    const FASES = [
        ['Formulación', 'Basta borrar un párrafo y reescribirlo.'],
        ['Diseño', 'Hay que redibujar algunas pantallas y revisar los requerimientos.'],
        ['Programación', 'Hay que rehacer código que ya funcionaba.'],
        ['Pruebas', 'Hay que rehacer código, volver a probarlo todo y mover la fecha de entrega.'],
        ['En producción', 'Puede tocar rehacer pantallas completas, cambiar la base de datos y perder semanas o meses de trabajo.']
    ];
    const vistas = new Set([0]);
    function costo() {
        const inp = $('[data-costo]'), n = +inp.value;
        $('[data-costo-fase]').textContent = FASES[n][0];
        $('[data-costo-texto]').textContent = FASES[n][1];
        $$('.costo i').forEach((b, k) => { b.classList.toggle('on', k <= n); b.classList.toggle('actual', k === n); });
        vistas.add(n);
        if (n === 4) descubrir('costo', inp);
    }

    /* ---------- MVP: elegir solo lo esencial ---------- */
    function mvp(b) {
        const fichas = $$('[data-funcion]'), nota = $('[data-mvp-nota]');
        const sobran = fichas.filter(f => f.classList.contains('on') && f.dataset.funcion === 'no').length;
        const faltan = fichas.filter(f => !f.classList.contains('on') && f.dataset.funcion === 'si').length;
        if (!sobran && !faltan) {
            nota.innerHTML = `${I('circle-check')} <b>¡Ese es un MVP!</b> Consultar, reservar y liberar cupos ya resuelve la necesidad central. Lo demás puede esperar.`;
            descubrir('mvp', b);
        } else if (sobran) { nota.innerHTML = `Hay ${sobran} ${sobran === 1 ? 'función que no resuelve' : 'funciones que no resuelven'} la necesidad central. ¿Qué puede esperar?`; sacudir(nota); }
        else { nota.innerHTML = 'Todavía falta algo para que el usuario pueda saber qué cupos hay y usarlos.'; sacudir(nota); }
    }

    /* ---------- Misión 2: árbol de problemas ---------- */
    function ramaArbol(b) {
        const caso = b.closest('.m3-caso'), caja = b.closest('[data-arbol]');
        if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.rama !== caso.dataset.ramaCorrecta) {
            b.classList.add('mal'); sacudir(caso);
            retro('m2', false, 'Pregúntate: ¿esto explica por qué ocurre, es lo que ocurre o es lo que pasa después?');
            return;
        }
        b.classList.add('ok'); caso.classList.add('resuelto');
        const hueco = $(`[data-nivel="${b.dataset.rama}"] .hueco:not(.lleno)`, caja);
        hueco.textContent = $('p', caso).textContent; hueco.classList.add('lleno');
        gsap.from(hueco, { scale: .7, opacity: 0, duration: .45, ease: 'back.out(2)', clearProps: 'all' });
        const total = $$('.m3-caso', caja).length, van = $$('.m3-caso.resuelto', caja).length;
        if (van === total) {
            const nueva = completarMision('m2', caja.dataset.insignia, +caja.dataset.puntos, b);
            retro('m2', true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', true, `${van} de ${total} piezas en su lugar.`);
    }

    /* ---------- Misión 3: ficha del problema ---------- */
    const CAMPOS = { nombre: 'Nombre tentativo', problema: 'Problema', contexto: 'Lugar o contexto', personas: 'Personas afectadas', causas: 'Causas', consecuencias: 'Consecuencias', necesidad: 'Necesidad del usuario', solucion: 'Posible solución web', viable: 'Viabilidad' };
    const TALLERES = {
        m3: {
            reglas: [
                { texto: 'Nombre, contexto y personas afectadas', ok: v => palabras(v.nombre) >= 1 && palabras(v.contexto) >= 2 && palabras(v.personas) >= 1 },
                { texto: 'El problema se describe con al menos 8 palabras', ok: v => palabras(v.problema) >= 8 },
                { texto: 'El problema no empieza por la solución (una app, un sistema…)', ok: v => palabras(v.problema) >= 3 && !/^(vamos a |queremos |hacer |crear |desarrollar |falta |no hay )*(una? )?(app|aplicaci[oó]n|sistema|p[aá]gina|plataforma|sitio|software)\b/i.test(v.problema.trim()) },
                { texto: 'Causas y consecuencias', ok: v => palabras(v.causas) >= 3 && palabras(v.consecuencias) >= 3 },
                { texto: 'La necesidad tiene al menos 5 palabras', ok: v => palabras(v.necesidad) >= 5 },
                { texto: 'Posible solución y razón de viabilidad', ok: v => palabras(v.solucion) >= 4 && palabras(v.viable) >= 4 }
            ],
            copia: v => 'FICHA DEL PROBLEMA\n' + Object.entries(CAMPOS).map(([k, t]) => `${t}: ${v[k].trim()}`).join('\n')
        }
    };

    const QUIZ = [
        { pregunta: '¿Qué describe mejor un «problema» en la formulación de un proyecto web?', opciones: ['Una idea de aplicación que se quiere construir', 'Una situación que genera dificultad o afecta negativamente a alguien', 'Un listado de funciones del sistema', 'El nombre tentativo del proyecto'], correcta: 1, bien: 'Correcto: el problema es lo que ocurre, no lo que se construye.', mal: 'Piensa en lo que ocurre antes de que exista una solución.', objetivo: 'o1' },
        { pregunta: 'Un equipo dice: «Vamos a hacer una app con login, carrito y pagos». ¿Qué error comete al formular así su proyecto?', opciones: ['Ninguno, así se debe empezar todo proyecto', 'Empieza por la solución sin haber descrito el problema ni la necesidad', 'Describe demasiado bien el problema', 'Usa demasiados usuarios objetivo'], correcta: 1, bien: 'Así es: nadie sabe todavía qué problema resuelve esa app.', mal: '¿La frase dice qué ocurre y a quién le ocurre?', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas situaciones es una buena oportunidad para un proyecto web de un semestre?', opciones: ['Resolver el tráfico de todas las ciudades del país', 'En la peluquería del barrio las citas se anotan en un cuaderno y a veces se cruzan', 'Crear una red social que reemplace a las que existen', 'El computador del salón tiene el teclado dañado'], correcta: 1, bien: 'Exacto: es real, cercana, afecta a personas concretas y cabe en el semestre.', mal: 'Busca una situación real, con usuarios concretos y que se pueda atender en el semestre.', objetivo: 'o2' },
        { pregunta: '¿Qué dato ayuda más a caracterizar al usuario de una app de reservas del gimnasio?', opciones: ['El color que tendrá el botón de reservar', 'Desde qué dispositivo reserva y qué dificultad tiene', 'El lenguaje con el que se programará la app', 'El número de máquinas que compró el gimnasio'], correcta: 1, bien: 'Correcto: describe a la persona, su dificultad y cómo usa la tecnología.', mal: 'Busca el dato que habla de la persona, no de la app ni del gimnasio.', objetivo: 'o3' },
        { pregunta: 'Usando la técnica del iceberg, «los clientes se quejan por demoras» sería…', opciones: ['Una causa raíz', 'Un síntoma visible', 'Una solución web', 'Un usuario objetivo'], correcta: 1, bien: 'Así es: la queja es la punta del iceberg.', mal: '¿La queja está sobre el agua o debajo?', objetivo: 'o4' },
        { pregunta: 'Un docente requiere organizar la información académica de sus estudiantes sin depender de hojas sueltas. Esto es principalmente…', opciones: ['Una solución web ya construida', 'Una necesidad', 'Un criterio de valoración', 'Un mapa de empatía'], correcta: 1, bien: 'Correcto: dice qué requiere el usuario para mejorar su situación.', mal: 'La frase dice lo que el docente requiere, no lo que se va a construir.', objetivo: 'o1' },
        { pregunta: '¿Por qué la técnica de los «5 porqués» es útil antes de diseñar una solución web?', opciones: ['Porque ayuda a llegar a la causa raíz en vez de quedarse en el síntoma superficial', 'Porque reemplaza el mapa de empatía', 'Porque define el diseño visual de la interfaz', 'Porque sirve solo para elegir colores del sitio'], correcta: 0, bien: 'Exacto: cada «¿por qué?» baja un nivel.', mal: 'Recuerda hasta dónde llegó la cadena de la tienda.', objetivo: 'o4' },
        { pregunta: 'En un árbol de problemas, ¿dónde van las causas?', opciones: ['En las ramas', 'En el tronco', 'En las raíces', 'Fuera del árbol, junto a la solución'], correcta: 2, bien: 'Correcto: las causas sostienen el problema, como las raíces al árbol.', mal: 'El tronco es el problema central y las ramas, lo que pasa después.', objetivo: 'o4' },
        { pregunta: '¿Qué debe describir la ficha inicial de un proyecto web?', opciones: ['El problema, la necesidad, los usuarios objetivo, el contexto y una posible solución', 'El código fuente y la base de datos', 'Solo el nombre del proyecto y los colores', 'Las notas de cada integrante del equipo'], correcta: 0, bien: 'Así es: esa ficha es la base de todo lo que sigue.', mal: 'La ficha se hace antes de programar.', objetivo: 'o5' }
    ];

    ova.arrancar({
        acciones: { mvp, taller: comprobarTaller, copiar: copiarTaller },
        alClic: b => {
            if (b.dataset.funcion) { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', String(on)); return; }
            if (b.dataset.rama) { ramaArbol(b); return; }
            clicKit(b);
        },
        alIniciar: () => { montarTalleres(TALLERES); $('[data-costo]').addEventListener('input', costo); costo(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Sabes mirar el problema antes que la solución.' } }
    });
})();
