/* =========================================================
   OVA Plan de trabajo, roles, herramientas y control de versiones
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-plan-trabajo-git-v1',
        xpMax: 160,                                  // 3 misiones (100) + 6 descubrimientos (60)
        descubrimientos: ['wbs', 'tuckman', 'poker', 'kanban', 'git', 'commits'],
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

    /* ---------- Tablero Kanban con límite de 2 tarjetas en proceso ---------- */
    const COLUMNAS = ['Por hacer', 'En proceso', 'En revisión', 'Hecho'], WIP = 2;
    const tarjetas = [{ t: 'Crear wireframes', c: 0 }, { t: 'Preparar repositorio', c: 0 }, { t: 'Redactar README', c: 0 }, { t: 'Maquetar inicio', c: 1 }, { t: 'Validar cronograma', c: 2 }, { t: 'Roles asignados', c: 3 }];
    let topado = false;
    function pintarKanban(movida) {
        $('[data-kanban]').innerHTML = COLUMNAS.map((n, c) => {
            const suyas = tarjetas.map((x, i) => [x, i]).filter(([x]) => x.c === c);
            return `<div class="kanban-col${c === 1 && suyas.length >= WIP ? ' llena' : ''}"><h3>${n}${c === 1 ? ` <small>${suyas.length}/${WIP}</small>` : ''}</h3>${suyas.map(([x, i]) => `<button type="button" data-tarjeta="${i}"${c === 3 ? ' disabled' : ''}>${x.t}</button>`).join('')}</div>`;
        }).join('');
        if (movida !== undefined) gsap.from($(`[data-tarjeta="${movida}"]`), { x: -40, opacity: 0, duration: .35, clearProps: 'all' });
    }
    function moverTarjeta(b) {
        const i = +b.dataset.tarjeta, x = tarjetas[i], nota = $('[data-kanban-nota]');
        if (x.c === 0 && tarjetas.filter(y => y.c === 1).length >= WIP) {
            topado = true; sacudir($$('.kanban-col')[1]);
            nota.innerHTML = `${I('hand')} <b>Límite alcanzado.</b> Termina primero algo de «En proceso» y pásalo a revisión.`;
            return;
        }
        x.c++; pintarKanban(i);
        if (topado && x.c === 1) { nota.innerHTML = `${I('circle-check')} <b>Así funciona el límite:</b> terminar antes de empezar algo nuevo.`; descubrir('kanban', $('[data-kanban]')); }
        else nota.textContent = x.c === 1 ? `«${x.t}» está en proceso.` : `«${x.t}» pasó a «${COLUMNAS[x.c]}».`;
    }

    /* ---------- Recorrido de un cambio en Git ---------- */
    const PROGRAMAS = {
        git: {
            desc: 'git', vars: ['El cambio está en'],
            lineas: ['<span class="cm"># 0. Creas tu rama</span>', '<span class="kw">git</span> switch -c tarjeta', '<span class="cm"># 1. Editas index.html</span>', '<span class="kw">git</span> status', '<span class="cm"># 2. Preparas el cambio</span>', '<span class="kw">git</span> add index.html', '<span class="cm"># 3. Lo guardas con un mensaje</span>', '<span class="kw">git</span> commit -m <span class="str">"feat: agregar tarjeta"</span>', '<span class="cm"># 4. Lo envías a GitHub</span>', '<span class="kw">git</span> push origin tarjeta', '<span class="cm"># 5. El equipo lo revisa (Pull Request)</span>', '<span class="cm"># 6. Merge: se une a main</span>'],
            notaInicial: 'Pulsa <b>Paso</b> para avanzar o <b>Reproducir</b> para ver todo el recorrido.',
            pasos: () => {
                const v = x => ({ 'El cambio está en': x });
                return [
                    { linea: 1, salida: 'Rama nueva: tarjeta', nota: 'Una <b>rama</b> es una línea de trabajo separada de <code>main</code>, la rama principal. Aquí creas «tarjeta» y pasas a ella.' },
                    { linea: 2, vars: v('Tu carpeta'), nota: 'Cambias un archivo. Git lo nota, pero todavía no lo guarda en la historia.' },
                    { linea: 3, salida: 'modificado: index.html', nota: '<code>git status</code> muestra qué archivos cambiaron.' },
                    { linea: 5, vars: v('Preparado'), nota: '<code>git add</code> elige qué cambios entran en el próximo commit.' },
                    { linea: 7, vars: v('Repositorio local'), salida: ['[tarjeta 3f2a9c1] feat: agregar tarjeta', '1 archivo cambiado'], nota: 'El <b>commit</b> es una foto del proyecto con un mensaje. Por ahora solo está en tu computador.' },
                    { linea: 9, vars: v('GitHub'), salida: 'tarjeta -> tarjeta', nota: '<code>git push</code> lo sube al repositorio compartido, en tu rama.' },
                    { linea: 10, vars: v('En revisión'), salida: 'Revisión: aprobada', nota: 'Otra persona del equipo lee el cambio antes de que entre al proyecto.' },
                    { linea: 11, vars: v('main'), salida: 'Cambio unido a main', nota: '<b>Merge:</b> el cambio ya es parte del proyecto de todos y su historia quedó guardada.' }
                ];
            }
        }
    };

    /* ---------- Misión 3: cronograma ---------- */
    const SEM = [1, 2, 3, 4, 5, 6];
    // Gigante: «hacer todo», «construir el sistema completo», «hacer todo el proyecto». No lo es «construir la página de inicio».
    const GIGANTE = /^(hacer|construir|desarrollar|terminar|crear|programar) (todo[.\s]*$|todo lo |todo el (sistema|proyecto|sitio)|toda la (app|aplicaci[oó]n|plataforma)|(toda )?(el sistema|el sitio|la p[aá]gina|el proyecto|la app|la aplicaci[oó]n|la plataforma)( web)?( complet[oa]| enter[oa])?[.\s]*$)/i;
    const TALLERES = {
        m3: {
            reglas: [
                { texto: 'Las 6 semanas tienen tarea', ok: v => SEM.every(n => palabras(v['t' + n]) >= 2) },
                { texto: 'Cada tarea empieza con un verbo (Diseñar, Maquetar…)', ok: v => SEM.every(n => /^[a-záéíóúñ]+(ar|er|ir)\b/i.test(v['t' + n].trim())) },
                { texto: 'Ninguna tarea es gigante («hacer el sistema», «hacer todo»)', ok: v => SEM.some(n => v['t' + n].trim()) && SEM.every(n => !GIGANTE.test(v['t' + n].trim())) },
                { texto: 'Cada semana tiene responsable', ok: v => SEM.every(n => v['r' + n].trim().length >= 2) },
                { texto: 'Trabajan al menos 2 personas distintas', ok: v => new Set(SEM.map(n => v['r' + n].trim().toLowerCase()).filter(Boolean)).size >= 2 },
                { texto: 'Cada semana deja una evidencia', ok: v => SEM.every(n => v['e' + n].trim().length >= 3) }
            ],
            copia: v => 'CRONOGRAMA\nSemana\tTarea\tResponsable\tEvidencia\n' + SEM.map(n => [n, v['t' + n], v['r' + n], v['e' + n]].map(x => String(x).trim()).join('\t')).join('\n')
        }
    };

    const QUIZ = [
        { pregunta: '¿Por qué es importante planificar un proyecto web antes de iniciar la construcción de la interfaz o del código?', opciones: ['Porque lo exige el docente y no tiene otro propósito', 'Porque evita duplicar esfuerzos, perder información, retrasos y conflictos en el equipo', 'Porque el código no se puede escribir sin un plan de trabajo firmado', 'Porque el plan reemplaza los requerimientos ya definidos'], correcta: 1, bien: 'Correcto: muchas dificultades no son técnicas, son de organización.', mal: 'Piensa en lo que pasa cuando nadie sabe quién hace qué.', objetivo: 'o1' },
        { pregunta: '¿Qué diferencia principal hay entre una tarea y un hito?', opciones: ['No hay diferencia, son lo mismo', 'La tarea es una actividad concreta; el hito es un punto de avance significativo del proyecto', 'El hito lo define el docente y la tarea el estudiante', 'La tarea siempre dura más tiempo que un hito'], correcta: 1, bien: 'Así es: «maquetar la tarjeta» es una tarea; «primera versión publicada», un hito.', mal: 'Una se hace; el otro se alcanza.', objetivo: 'o4' },
        { pregunta: 'Según la «regla de un día» para descomponer tareas (WBS), ¿qué se recomienda hacer con una tarea que tomaría dos semanas completarla?', opciones: ['Asignarla a un solo integrante para que la resuelva solo', 'Dividirla en tareas más pequeñas que se puedan completar en una sesión de trabajo', 'Eliminarla del plan de trabajo', 'Convertirla directamente en un hito'], correcta: 1, bien: 'Exacto: si no cabe en una sesión, se divide otra vez.', mal: 'Recuerda cómo se dividió «agendar una cita».', objetivo: 'o2' },
        { pregunta: '¿Quién responde por los wireframes y la guía de estilos del proyecto?', opciones: ['El rol de backend y datos', 'El rol de diseño UX/UI', 'El rol de pruebas y documentación', 'El rol de coordinación'], correcta: 1, bien: 'Correcto: dibuja las pantallas y define cómo se ven.', mal: 'Piensa en qué rol trabaja antes de que se programen las pantallas.', objetivo: 'o3' },
        { pregunta: 'En un tablero Kanban, ¿para qué sirve poner un límite de tareas «en proceso» (límite WIP)?', opciones: ['Para acelerar el trabajo haciendo más tareas a la vez', 'Para evitar que muchas tareas queden a medias al mismo tiempo y fomentar terminarlas antes de empezar otras', 'Para que el docente vea menos tarjetas en el tablero', 'Para eliminar la columna «por hacer»'], correcta: 1, bien: 'Así es: terminar antes de empezar algo nuevo.', mal: '¿Qué te pidió el tablero al llegar al límite?', objetivo: 'o5' },
        { pregunta: '¿Cuál de estos mensajes de commit sigue mejor la convención de Conventional Commits?', opciones: ['«cambios»', '«arreglos varios»', '«fix: corregir validación de fecha en el formulario de citas»', '«cosas del proyecto»'], correcta: 2, bien: 'Correcto: dice el tipo de cambio y qué se corrigió.', mal: 'Busca el que empieza con un prefijo y explica el cambio.', objetivo: 'o6' }
    ];

    ova.arrancar({
        acciones: { taller: comprobarTaller, copiar: copiarTaller },
        alClic: b => { if (b.dataset.tarjeta !== undefined) moverTarjeta(b); else clicKit(b); },
        alIniciar: () => { pintarKanban(); montarTrazas(PROGRAMAS); montarTalleres(TALLERES); },
        alEntrar: () => trazas.forEach(t => t.pausar()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tu equipo tiene con quién planear.' } }
    });
})();