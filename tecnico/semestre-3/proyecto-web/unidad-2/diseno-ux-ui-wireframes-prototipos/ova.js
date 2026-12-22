/* =========================================================
   OVA Diseño UX/UI, wireframes y prototipos
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-diseno-ux-ui-v1',
        xpMax: 150,                                  // 3 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['fidelidad', 'garrett', 'nielsen', 'paleta', 'atomic'],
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

    /* ---------- Fidelidad: la misma pantalla en cuatro niveles ---------- */
    let reservada = false;
    function pintarPantalla(nivel) {
        const p = $('.pantalla'), real = nivel === 'mockup' || nivel === 'prototipo';
        reservada = false; p.dataset.nivelFid = nivel;
        $('.p-logo', p).textContent = real ? 'Patitas' : 'Logo';
        $('[data-hero]', p).textContent = real ? 'Agenda la cita de tu mascota' : 'Encabezado / mensaje principal';
        $('.p-boton', p).textContent = real ? 'Reservar' : 'Botón';
        $('.p-img span', p).textContent = real ? '' : 'Imagen o tarjeta';
        $$('.p-tres span', p).forEach((x, i) => { x.textContent = real ? ['Vacunas', 'Baño', 'Control'][i] : 'Contenido'; });
    }
    alExplorar.fidelidad = pintarPantalla;
    function reservaDemo(b) {
        const nivel = $('.pantalla').dataset.nivelFid;
        if (nivel !== 'prototipo') { sacudir(b); return; }
        reservada = !reservada;
        $('[data-hero]').textContent = reservada ? '¡Cita reservada para el martes!' : 'Agenda la cita de tu mascota';
        b.textContent = reservada ? 'Volver' : 'Reservar';
        gsap.from($('.p-cuerpo'), { x: reservada ? 40 : -40, opacity: 0, duration: .35, clearProps: 'all' });
    }

    /* ---------- Heurísticas de Nielsen ---------- */
    const HEUR = {
        visibilidad: ['El usuario siempre debe saber qué está pasando.', '', '<div class="h-carga"><i></i></div><small>Guardando tu cita…</small>'],
        control: ['Debe poder deshacer una acción o salir sin quedar atrapado.', '', '<span class="h-btn sec">Cancelar</span>'],
        consistencia: ['Los mismos elementos deben verse y funcionar igual en toda la aplicación.', '<span class="h-btn raro">GUARDAR!!</span>', '<span class="h-btn">Guardar</span>'],
        prevencion: ['Es mejor evitar el error que mostrar un mensaje después.', '<label>Fecha <span class="h-campo">Escribe la fecha</span></label>', '<label>Fecha <span class="h-campo">Martes 14 · solo se ven días libres</span></label>'],
        reconocer: ['No hay que obligar a memorizar información de una pantalla a otra.', '<label>Mascota <span class="h-campo">Escribe su código</span></label>', '<label>Mascota <span class="h-campo">Firulais · perro · 3 años</span></label>']
    };
    const activas = new Set();
    function pintarHeur() {
        const v = k => HEUR[k][activas.has(k) ? 2 : 1];
        $('[data-heur-pantalla]').innerHTML = `<b>Nueva cita</b>${v('reconocer')}${v('prevencion')}<div class="h-fila">${v('consistencia')}${v('control')}<span class="h-btn">Aceptar</span></div><div class="h-estado">${v('visibilidad')}</div>`;
    }
    function alternarHeur(b) {
        const k = b.dataset.heur, on = !activas.has(k);
        if (on) activas.add(k); else activas.delete(k);
        b.classList.toggle('activo', on); b.setAttribute('aria-pressed', String(on)); pintarHeur();
        $('[data-heur-nota]').innerHTML = on ? `${I('circle-check')} ${HEUR[k][0]}` : 'Así se ve sin esa heurística. ¿Notas la diferencia?';
        if (activas.size === 5) descubrir('nielsen', b);
    }

    /* ---------- Regla 60-30-10 ---------- */
    const COLORES = { 60: ['#f8fafc', '#1e293b'], 30: ['#166534', '#ffffff'], 10: ['#f59e0b', '#451a03'] };
    const reparto = { fondo: '10', barra: '60', boton: '30' };
    function pintarPaleta() {
        const a = $('[data-app-color]');
        Object.entries(reparto).forEach(([z, r]) => { a.style.setProperty(`--c-${z}`, COLORES[r][0]); a.style.setProperty(`--t-${z}`, COLORES[r][1]); });
        $$('[data-zona]').forEach(b => b.setAttribute('aria-pressed', String(reparto[b.dataset.zona] === b.dataset.rol)));
    }
    function repartir(b) {
        reparto[b.dataset.zona] = b.dataset.rol; pintarPaleta();
        const nota = $('[data-paleta-nota]'), r = reparto;
        if (r.fondo === '60' && r.barra === '30' && r.boton === '10') {
            nota.innerHTML = `${I('circle-check')} <b>¡Equilibrada!</b> El neutro descansa la vista, el secundario da identidad y el acento dice dónde tocar.`;
            descubrir('paleta', b);
        } else if (r.fondo !== '60') nota.textContent = 'El fondo ocupa casi toda la pantalla: necesita el color neutro.';
        else if (r.boton !== '10') nota.textContent = 'El botón es lo que el usuario debe notar primero: ¿qué color lo hace destacar?';
        else nota.textContent = 'La barra da identidad sin saturar: piensa en el color secundario.';
    }

    /* ---------- Misión 3: guía de estilos ---------- */
    const luz = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
    const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
    const CAMPOS = { principal: 'Color principal', secundario: 'Color secundario', titulos: 'Tipografía para títulos', textos: 'Tipografía para textos', botones: 'Estilo de botones', formularios: 'Estilo de formularios', componentes: 'Componentes reutilizables' };
    const fuente = t => `"${String(t).replace(/[^\p{L}\d ]/gu, '')}", "Poppins", sans-serif`;
    const TALLERES = {
        m3: {
            reglas: [
                { texto: 'Elegiste dos colores distintos', ok: v => v.principal !== v.secundario },
                { texto: 'El texto blanco se lee sobre el color principal', ok: v => contraste(v.principal, '#ffffff') >= 4.5 },
                { texto: 'Tipografía para títulos y para textos', ok: v => v.titulos.trim().length >= 3 && v.textos.trim().length >= 3 },
                { texto: 'Estilo de botones y de formularios descritos', ok: v => palabras(v.botones) >= 2 && palabras(v.formularios) >= 2 },
                { texto: 'Al menos 3 componentes reutilizables', ok: v => v.componentes.split(',').filter(x => x.trim().length >= 3).length >= 3 }
            ],
            alCambiar: (v, caja) => {
                const p = $('[data-previa]', caja);
                p.style.setProperty('--pri', v.principal); p.style.setProperty('--sec', v.secundario);
                $('b', p).style.fontFamily = fuente(v.titulos); $('span', p).style.fontFamily = fuente(v.textos);
            },
            copia: v => 'GUÍA DE ESTILOS\n' + Object.entries(CAMPOS).map(([k, t]) => `${t}: ${v[k].trim()}`).join('\n')
        }
    };

    const QUIZ = [
        { pregunta: '¿Cuál es la diferencia principal entre UX y UI?', opciones: ['No hay diferencia, son sinónimos', 'UX se centra en cómo se siente y entiende el uso del sistema; UI en cómo se presenta visualmente', 'UX es el color y UI es la navegación', 'UI se hace antes que UX siempre'], correcta: 1, bien: 'Correcto: experiencia e interfaz.', mal: 'La X es de experiencia; la I, de interfaz.', objetivo: 'o2' },
        { pregunta: 'Un wireframe en blanco y negro con cajas simples es un ejemplo de fidelidad…', opciones: ['Alta (mockup)', 'Baja', 'Media (boceto a color)', 'No tiene fidelidad'], correcta: 1, bien: 'Así es: muestra la estructura, no la apariencia final.', mal: '¿Se parece mucho o poco al producto terminado?', objetivo: 'o4' },
        { pregunta: 'El requerimiento dice: «El usuario debe poder consultar todas sus reservas». ¿Qué pantalla necesita?', opciones: ['Una pantalla de registro', 'Un listado de reservas', 'Una página con la historia de la empresa', 'Ninguna: los requerimientos no tienen que ver con las pantallas'], correcta: 1, bien: 'Correcto: cada requerimiento pide un lugar donde hacerse.', mal: 'Piensa qué tendría que ver el usuario para consultar.', objetivo: 'o3' },
        { pregunta: 'Según los 5 planos de la experiencia de usuario de Garrett, ¿cuál es el plano más abstracto (el primero)?', opciones: ['Superficie', 'Estrategia', 'Esqueleto', 'Estructura'], correcta: 1, bien: 'Exacto: primero, qué necesitan los usuarios y el negocio.', mal: 'Es el que conecta con el problema y los objetivos.', objetivo: 'o1' },
        { pregunta: 'Según la regla 60-30-10 para paletas de color, ¿qué porcentaje debería ocupar el color de acento (botones de acción)?', opciones: ['60%', '30%', '10%', '50%'], correcta: 2, bien: 'Correcto: destaca porque aparece poco.', mal: 'Si el acento está en todas partes, deja de llamar la atención.', objetivo: 'o5' },
        { pregunta: 'En Atomic Design, ¿qué representa un botón simple?', opciones: ['Organismo', 'Átomo', 'Template', 'Página'], correcta: 1, bien: 'Así es: es una pieza que no se divide más.', mal: 'Es la pieza más pequeña.', objetivo: 'o5' },
        { pregunta: 'Según las heurísticas de Nielsen, ¿qué principio se rompe si un sistema no muestra ningún indicador mientras procesa una acción?', opciones: ['Visibilidad del estado del sistema', 'Estética minimalista', 'Reconocer en vez de recordar', 'Flexibilidad y eficiencia de uso'], correcta: 0, bien: 'Correcto: el usuario necesita saber que algo está pasando.', mal: '¿Qué heurística habla de mantener informado al usuario?', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve un prototipo navegable antes de iniciar la maquetación?', opciones: ['Para guardar los datos de los usuarios', 'Para recorrer las pantallas como lo haría el usuario y detectar problemas a tiempo', 'Para reemplazar el HTML y el CSS', 'Para elegir el servidor donde se publicará'], correcta: 1, bien: 'Exacto: se prueba el recorrido cuando corregirlo todavía cuesta minutos.', mal: 'Recuerda qué pasó al tocar «Reservar» en el prototipo.', objetivo: 'o6' }
    ];

    ova.arrancar({
        acciones: { reservaDemo, taller: comprobarTaller, copiar: copiarTaller },
        alClic: b => { if (b.dataset.heur) alternarHeur(b); else if (b.dataset.zona) repartir(b); else clicKit(b); },
        alIniciar: () => { pintarHeur(); pintarPaleta(); montarTalleres(TALLERES); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Sabes diseñar antes de programar.' } }
    });
})();
