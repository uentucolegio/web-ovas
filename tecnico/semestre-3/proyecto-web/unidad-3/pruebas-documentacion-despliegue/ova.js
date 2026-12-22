/* =========================================================
   OVA Pruebas, documentación técnica, manual de usuario y despliegue
   Familia Laboratorio de código. Lo común está en comun/motor.js.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-proyecto-web-pruebas-documentacion-despliegue-v1',
        xpMax: 150,                                  // 4 misiones (100) + 5 descubrimientos (50)
        descubrimientos: ['pruebas', 'readme', 'comentarios', 'manual', 'despliegue'],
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

    /* ---------- Casos de prueba sobre una aplicación con un error escondido ---------- */
    let pasoCp = 0; const reservas = [];
    function ejecutarPaso(b) {
        const n = +b.dataset.cp, nota = $('[data-cp-nota]'), correo = $('[data-app-correo]'), msj = $('[data-app-msj]');
        if (n <= pasoCp) return;
        if (n !== pasoCp + 1) { sacudir(b); nota.textContent = `Un caso de prueba se ejecuta en orden. Sigue el paso ${pasoCp + 1}.`; return; }
        pasoCp = n; b.classList.add('hecho');
        if (n % 2) {
            correo.value = n === 1 ? 'ana@correo.com' : 'juan@'; pulso(correo); msj.textContent = 'Sin mensajes';
            nota.textContent = n === 1 ? 'Datos válidos: debería guardarse.' : 'Datos malos a propósito: así se encuentran los errores.';
            return;
        }
        reservas.push(correo.value); $('[data-app-lista]').textContent = reservas.join(' · '); msj.textContent = 'Reserva creada'; pulso(msj);
        const fila = $(`[data-fila-cp="${n / 2}"]`), pasa = n === 2;
        $('[data-obt]', fila).textContent = pasa ? 'Mensaje de éxito y reserva visible en el listado' : 'La reserva se guardó con el correo incompleto';
        $('[data-est]', fila).innerHTML = pasa ? `${I('circle-check')} Pasa` : `${I('ban')} Falla`;
        fila.classList.add(pasa ? 'on' : 'falla');
        if (pasa) nota.textContent = 'Lo obtenido coincide con lo esperado. Ahora el caso 2.';
        else { nota.innerHTML = '<b>Es un hallazgo:</b> un error real que se corrige antes del despliegue.'; descubrir('pruebas', fila); }
    }

    /* ---------- Despliegue ---------- */
    const FALLAS = {
        env: ['ERROR: hay contraseñas visibles en el repositorio', 'cualquiera que vea el repositorio las puede leer. ¿Cómo las sacas de ahí?'],
        vars: ['ERROR: falta la variable DB_CLAVE en el panel', 'el servidor la necesita, pero nadie más debe verla.'],
        bd: ['ERROR: la tabla "reservas" no existe', 'la base de producción está vacía. ¿Qué archivo crea las tablas?'],
        url: ['ERROR: el frontend busca http://localhost:3000', 'para quien visita la página, localhost es su propio equipo.']
    };
    let fallo = false;
    function marcarArreglo(caja, listo) {
        caja.classList.toggle('listo', listo); $('.ico, svg', caja).outerHTML = I(listo ? 'circle-check' : 'ban');
    }
    function publicar(b) {
        const con = $('[data-consola-dep]'); escribir(con, null); escribir(con, 'Publicando AgendaYa…');
        const faltan = $$('[data-arreglo]').filter(x => { const ok = $('select', x).value === 'ok'; marcarArreglo(x, ok); return !ok; });
        if (faltan.length) {
            fallo = true;
            faltan.forEach(x => { const [error, pista] = FALLAS[x.dataset.arreglo]; escribir(con, error, 'err'); escribir(con, 'Pista: ' + pista); sacudir(x); });
            escribir(con, `Por corregir: ${faltan.length}. Cambia tu elección y publica otra vez.`); return;
        }
        ['Contraseñas fuera del repositorio… listo', 'Variables de entorno en el panel… listo', 'Tablas creadas en la base de datos… listo', 'Servicio en línea en su URL pública'].forEach(t => escribir(con, t));
        if (!fallo) escribir(con, 'Corregiste todo antes de publicar: así se hace.');
        descubrir('despliegue', b);
    }

    const QUIZ = [
        { pregunta: '¿Cuál es el propósito de una prueba funcional en el proyecto web?', opciones: ['Medir la velocidad del servidor', 'Verificar que cada funcionalidad haga lo esperado desde la perspectiva del usuario', 'Contar las líneas de código del proyecto', 'Diseñar la interfaz gráfica de la aplicación'], correcta: 1, bien: 'Correcto: se compara lo esperado con lo que pasa.', mal: 'Piensa en lo que revisa el CP-01.', objetivo: 'o1' },
        { pregunta: '¿Qué comprueba una prueba de integración?', opciones: ['Que el logo del proyecto se vea bien', 'Que cada función trabaje de forma aislada', 'Que frontend, backend y base de datos funcionen correctamente en conjunto', 'Que el código no tenga comentarios'], correcta: 2, bien: 'Así es: revisa la unión entre las piezas.', mal: 'Integrar es unir.', objetivo: 'o1' },
        { pregunta: 'Un caso de prueba bien documentado debe registrar:', opciones: ['Solo el nombre del programador que lo ejecutó', 'ID, escenario, pasos, resultado esperado y resultado obtenido', 'Únicamente los errores encontrados', 'La cantidad de horas trabajadas por el equipo'], correcta: 1, bien: 'Correcto: así cualquiera puede repetirlo.', mal: '¿Qué necesitaría otra persona para repetir la prueba?', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas secciones NO debería estar en el README público del proyecto?', opciones: ['Requisitos e instrucciones de instalación', 'Descripción del proyecto', 'Las contraseñas reales de la base de datos de producción', 'Estructura de carpetas del proyecto'], correcta: 2, bien: 'Exacto: eso nunca se publica.', mal: 'El README lo puede leer cualquiera.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la diferencia principal entre el manual de usuario y la documentación técnica?', opciones: ['El manual de usuario explica cómo usar la aplicación al usuario final; la documentación técnica explica cómo está construida, para desarrolladores', 'El manual de usuario es más largo que la documentación técnica', 'La documentación técnica lleva imágenes y el manual no', 'No hay diferencia: son el mismo documento con distinto nombre'], correcta: 0, bien: 'Correcto: cambia el lector, cambia el documento.', mal: 'Fíjate en quién lee cada uno.', objetivo: 'o3' },
        { pregunta: 'En producción, la contraseña de la base de datos debe guardarse en:', opciones: ['Un comentario dentro del código JavaScript', 'El README del repositorio', 'Una variable de entorno configurada en el panel del hosting', 'Un mensaje fijado del grupo de WhatsApp del equipo'], correcta: 2, bien: 'Así es: fuera del código y del repositorio.', mal: 'Busca el único lugar que no puede leer cualquiera.', objetivo: 'o4' },
        { pregunta: '¿Qué opción gratuita es adecuada para publicar un frontend estático (HTML, CSS y JS)?', opciones: ['GitHub Pages', 'Un archivo .zip enviado por correo', 'phpMyAdmin', 'El archivo .env del proyecto'], correcta: 0, bien: 'Correcto: publica directamente desde tu repositorio.', mal: 'Debe dar una dirección web que cualquiera pueda abrir.', objetivo: 'o4' }
    ];

    ova.arrancar({
        acciones: { publicar },
        alClic: b => { if (b.dataset.cp) ejecutarPaso(b); else clicKit(b); },
        alIniciar: () => $$('[data-arreglo] select').forEach(s => s.addEventListener('change', () => marcarArreglo(s.closest('[data-arreglo]'), false))),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tu proyecto está listo para la presentación final.' } }
    });
})();
