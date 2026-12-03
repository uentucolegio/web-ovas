/* =========================================================
   Piloto OVA en diapositivas · Familia Taller de habilidades
   "Lean Startup y Lean Canvas" (Innovación y Emprendimiento Digital, U2)
   Reveal.js (diapositivas) + GSAP (animación) + íconos Lucide.
   ========================================================= */
(() => {
    'use strict';

    const MOVIMIENTO = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(MotionPathPlugin);
    if (!MOVIMIENTO) gsap.globalTimeline.timeScale(1000);

    const $ = (sel, raiz = document) => raiz.querySelector(sel);
    const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
    const I = (nombre, clase = '') => (window.icono ? window.icono(nombre, clase) : '');
    const mezclar = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);

    /* =====================================================
       ESTADO Y GAMIFICACIÓN
       ===================================================== */
    const CLAVE = 'piloto-lean-canvas-v1';
    const XP_MAX = 140;
    // Ojo: los id no pueden llamarse como propiedades de Object (constructor, toString…)
    const DESCUBRIMIENTOS = ['ciclo', 'canvas', 'tarjeta', 'simulador'];
    const nuevoEstado = () => ({ xp: 0, misiones: {}, descubrimientos: {}, insignias: {} });
    const estado = (() => { try { return Object.assign(nuevoEstado(), JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch { return nuevoEstado(); } })();
    const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento */ } };
    const cuantosDescubrimientos = () => DESCUBRIMIENTOS.filter(d => Object.prototype.hasOwnProperty.call(estado.descubrimientos, d)).length;

    function refrescarProgreso() {
        $$('[data-xp]').forEach(e => { e.textContent = estado.xp; });
        $$('[data-xp-barra]').forEach(e => { e.style.width = Math.min(100, estado.xp / XP_MAX * 100) + '%'; });
        const n = cuantosDescubrimientos();
        $$('[data-desc-cuenta]').forEach(e => { e.textContent = `Descubrimientos ${n}/${DESCUBRIMIENTOS.length}`; });
        $$('[data-desc-numero]').forEach(e => { e.textContent = n; });
        $$('[data-insignia]').forEach(e => e.classList.toggle('ganada', !!estado.insignias[e.dataset.insignia]));
        $$('[data-mision-estado]').forEach(e => { const id = e.dataset.misionEstado; e.classList.toggle('hecha', id === 'desc' ? n === DESCUBRIMIENTOS.length : !!estado.misiones[id]); });
    }
    function celebrar(origen, texto) {
        const r = (origen && origen.getBoundingClientRect) ? origen.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
        const x = r.left + r.width / 2, y = r.top;
        const f = document.createElement('div');
        f.className = 'flotante'; f.textContent = texto; f.style.left = x + 'px'; f.style.top = y + 'px';
        document.body.appendChild(f);
        gsap.fromTo(f, { xPercent: -50, y: 0, opacity: 0, scale: .6 }, { y: -70, opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', onComplete: () => gsap.to(f, { opacity: 0, y: -110, duration: .6, delay: .5, onComplete: () => f.remove() }) });
        if (!MOVIMIENTO) return;
        // Confeti de notas adhesivas
        const colores = ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed'];
        for (let k = 0; k < 18; k++) {
            const c = document.createElement('div');
            c.className = 'chispa'; c.style.background = colores[k % colores.length]; c.style.left = x + 'px'; c.style.top = y + 'px';
            document.body.appendChild(c);
            const ang = Math.random() * Math.PI * 2, dist = 60 + Math.random() * 90;
            gsap.to(c, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 30, rotation: Math.random() * 360, opacity: 0, duration: .9 + Math.random() * .4, ease: 'power2.out', onComplete: () => c.remove() });
        }
    }
    function sumarXP(n, origen) { estado.xp += n; guardar(); refrescarProgreso(); celebrar(origen, `+${n} XP`); }
    function ganarInsignia(id, origen) { if (estado.insignias[id]) return; estado.insignias[id] = true; guardar(); refrescarProgreso(); setTimeout(() => celebrar(origen, '¡Insignia!'), 700); }
    function descubrir(id, origen) {
        if (Object.prototype.hasOwnProperty.call(estado.descubrimientos, id)) return;
        estado.descubrimientos[id] = true; sumarXP(10, origen);
        if (cuantosDescubrimientos() === DESCUBRIMIENTOS.length) ganarInsignia('explorador', origen);
    }
    function completarMision(id, insignia, xp, origen) {
        if (estado.misiones[id]) return false;
        estado.misiones[id] = true; guardar(); sumarXP(xp, origen); ganarInsignia(insignia, origen);
        return true;
    }
    const retro = (id, ok, html) => { const r = $(`[data-retro="${id}"]`); r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.innerHTML = html; gsap.from(r, { y: 10, opacity: 0, duration: .35 }); };

    /* =====================================================
       DATOS: los 9 bloques del Lean Canvas (del OVA original)
       ===================================================== */
    const BLOQUES = [
        { id: 'problema', icono: 'alert-triangle', titulo: 'Problema', corto: 'Dolor observable', ejemplo: '«No sé qué practicar después de clase»',
          detalle: 'Describe una necesidad frecuente desde la experiencia del usuario, no desde la solución que el equipo imagina.',
          senal: 'Frases repetidas en entrevistas, frecuencia del dolor y contexto donde aparece.',
          pregunta: '¿El problema es suficientemente urgente para que alguien cambie su forma actual de resolverlo?' },
        { id: 'segmento', icono: 'users', titulo: 'Segmento', corto: 'Usuario inicial', ejemplo: 'Estudiantes de 1.er semestre del técnico',
          detalle: 'Aclara quién usa, quién decide y quién recibe valor. Un público demasiado amplio vuelve débil la validación.',
          senal: 'Perfil de usuario prioritario, canal donde participa y situación concreta de uso.',
          pregunta: '¿Con quién se debe probar primero para obtener evidencia útil?' },
        { id: 'propuesta', icono: 'sparkles', titulo: 'Propuesta de valor', corto: 'Beneficio claro', ejemplo: 'Tu ruta de práctica de 20 minutos al día',
          detalle: 'Resume el beneficio principal en una frase que el usuario entienda sin explicación larga.',
          senal: 'Clics, registros o comentarios que indiquen comprensión del beneficio.',
          pregunta: '¿El mensaje comunica valor o solo describe una función técnica?' },
        { id: 'solucion', icono: 'lightbulb', titulo: 'Solución', corto: 'Función mínima', ejemplo: 'Un reto diario según tu avance',
          detalle: 'Elige funciones mínimas que permitan probar la hipótesis, dejando para después lo que no genere aprendizaje inmediato.',
          senal: 'Tarea completada, error frecuente, tiempo de uso o necesidad de ayuda.',
          pregunta: '¿Qué parte más pequeña del MVP demuestra valor real?' },
        { id: 'canales', icono: 'megaphone', titulo: 'Canales', corto: 'Lugar de llegada', ejemplo: 'Grupo del curso y aula virtual',
          detalle: 'Define dónde conversar con el usuario: grupos, aula, comunidad, red social, página de aterrizaje o contacto directo.',
          senal: 'Respuesta por canal, calidad de comentarios y costo de llegar al usuario.',
          pregunta: '¿El canal elegido coincide con el comportamiento real del segmento?' },
        { id: 'metricas', icono: 'gauge', titulo: 'Métricas clave', corto: 'Dato accionable', ejemplo: '% que completa 3 retos en una semana',
          detalle: 'Usa señales que permitan decidir, no solo cifras bonitas. Una visita sin contexto puede no demostrar interés.',
          senal: 'Registros voluntarios, solicitudes, tareas completadas, retorno o abandono explicado.',
          pregunta: '¿Esta métrica cambia una decisión del equipo?' },
        { id: 'ingresos', icono: 'coins', titulo: 'Ingresos y sostenibilidad', corto: 'Sostenibilidad', ejemplo: 'Convenio con la institución',
          detalle: 'Explora cómo se sostiene el proyecto: pago, alianza, ahorro operativo, patrocinio o servicio asociado.',
          senal: 'Disposición a pagar, apoyo institucional o ahorro que justifique operación.',
          pregunta: '¿Qué evidencia mostraría que el proyecto puede sostenerse?' },
        { id: 'costos', icono: 'circle-dollar-sign', titulo: 'Costos', corto: 'Recursos mínimos', ejemplo: 'Hosting, tiempo del equipo, banco de retos',
          detalle: 'Incluye tiempo, herramientas, hosting, soporte, contenidos, datos y mantenimiento del MVP.',
          senal: 'Lista de recursos mínimos y costos que podrían impedir operar la solución.',
          pregunta: '¿Qué costo aparece antes de tener usuarios reales?' },
        { id: 'ventaja', icono: 'shield-check', titulo: 'Ventaja diferencial', corto: 'Diferencial', ejemplo: 'Retos creados con docentes locales',
          detalle: 'Reconoce qué es difícil de copiar: conocimiento local, acceso al usuario, comunidad, datos propios o experiencia del equipo.',
          senal: 'Razones por las que el usuario elegiría esta solución frente a alternativas existentes.',
          pregunta: '¿Qué hace defendible esta propuesta en su contexto?' }
    ];
    const NOTA_COLOR = { problema: 'n1', solucion: 'n2', metricas: 'n3', propuesta: 'n4', ventaja: 'n5', canales: 'n6', segmento: 'n7', costos: 'n8', ingresos: 'n9' };

    /* =====================================================
       ANIMACIONES POR DIAPOSITIVA
       ===================================================== */
    let activas = [];
    const registrar = tl => { if (tl) activas.push(tl); return tl; };
    const detenerActivas = () => { activas.forEach(t => t.kill()); activas = []; };

    // Portada: las notas vuelan y se pegan en su bloque
    function animPortada(slide) {
        const notas = $$('.mini-lienzo .nota-adh', slide);
        registrar(gsap.from(notas, {
            x: () => (Math.random() - .5) * 500, y: () => -200 - Math.random() * 200, rotation: () => (Math.random() - .5) * 60,
            opacity: 0, scale: 1.4, duration: .75, stagger: .14, ease: 'back.out(1.4)', delay: .3
        }));
    }

    /* ---------- 3.1 El ciclo ---------- */
    const ETAPAS = [
        { titulo: 'Construir', texto: 'Crea una versión mínima que permita observar una conducta real sin desarrollar todo el sistema.' },
        { titulo: 'Medir', texto: 'Registra clics, tareas, comentarios, abandonos u objeciones vinculadas con una decisión.' },
        { titulo: 'Aprender', texto: 'Decide mantener, ajustar, pivotar o descartar según el dato, el criterio y los límites de la prueba.' }
    ];
    const CASO_VUELTA = [
        'Construir · Una página de aterrizaje que explica RutaCode y pide un correo para recibir la ruta.',
        'Medir · 120 visitas y 9 registros (7,5 %). Varios preguntan: «¿qué es una ruta?».',
        'Aprender · El beneficio no se entiende. Decisión: ajustar la propuesta de valor y volver a probar.'
    ];
    function mostrarEtapa(i, texto) {
        $$('[data-etapa]').forEach(b => b.classList.toggle('activa', +b.dataset.etapa === i));
        $('[data-etapa-capa]').textContent = `Etapa ${i + 1} de 3`;
        $('[data-etapa-titulo]').textContent = ETAPAS[i].titulo;
        $('[data-etapa-texto]').textContent = ETAPAS[i].texto;
        if (texto) { const c = $('[data-caso-vuelta]'); c.hidden = false; $('[data-paso-caso]').textContent = texto; gsap.from('[data-paso-caso]', { y: 20, rotation: -6, opacity: 0, duration: .5, ease: 'back.out(2)' }); }
    }
    function moverFicha(progreso, dur) {
        const f = $('[data-ciclo-ficha]');
        return gsap.to(f, { motionPath: { path: '#ruta-ciclo', align: '#ruta-ciclo', alignOrigin: [.5, .5], start: f._p || 0, end: progreso }, duration: dur, ease: 'power1.inOut', onComplete: () => { f._p = progreso % 1; } });
    }
    function darVuelta(boton) {
        boton.disabled = true;
        const tl = gsap.timeline({ onComplete: () => { boton.disabled = false; boton.innerHTML = `${I('rotate-ccw')} Dar otra vuelta`; descubrir('ciclo', boton); } });
        tl.add(() => mostrarEtapa(0, CASO_VUELTA[0]))
          .to({}, { duration: 2.2 })
          .add(moverFicha(1 / 3, 1.1))
          .add(() => mostrarEtapa(1, CASO_VUELTA[1]))
          .to({}, { duration: 2.2 })
          .add(moverFicha(2 / 3, 1.1))
          .add(() => mostrarEtapa(2, CASO_VUELTA[2]))
          .to({}, { duration: 2.2 })
          .add(moverFicha(1, 1.1));
        registrar(tl);
    }

    /* ---------- 3.2 El Lean Canvas de ejemplo ---------- */
    const vistos = new Set();
    function pintarLienzo() {
        $('[data-lienzo]').innerHTML = BLOQUES.map(b => `<button type="button" class="bloque b-${b.id}" data-bloque="${b.id}">
            <span class="bloque-titulo">${I(b.icono)} ${b.titulo}</span><span class="nota-adh ${NOTA_COLOR[b.id]}">${b.ejemplo}</span></button>`).join('');
    }
    function abrirBloque(boton) {
        const b = BLOQUES.find(x => x.id === boton.dataset.bloque);
        $$('[data-bloque]').forEach(x => x.classList.toggle('activo', x === boton));
        boton.classList.add('visto'); vistos.add(b.id);
        $('[data-bloque-capa]').textContent = b.corto;
        $('[data-bloque-titulo]').textContent = b.titulo;
        $('[data-bloque-texto]').textContent = b.detalle;
        const s = $('[data-bloque-senal]'), q = $('[data-bloque-pregunta]');
        s.hidden = false; s.innerHTML = `<b style="display:inline;font-size:inherit;color:inherit">Señal para validar:</b> ${b.senal}`;
        q.hidden = false; q.innerHTML = `<b style="display:inline;font-size:inherit;color:inherit">Pregunta crítica:</b> ${b.pregunta}`;
        $('[data-bloques-vistos]').textContent = `Bloques revisados: ${vistos.size}/9`;
        gsap.fromTo('.ficha-bloque', { x: 16, opacity: .4 }, { x: 0, opacity: 1, duration: .35 });
        // En celular la ficha queda debajo del lienzo: se trae a la vista
        if (document.body.classList.contains('modo-movil')) $('.ficha-bloque').scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
        if (vistos.size === 9) descubrir('canvas', boton);
    }

    /* ---------- 3.3 Tarjeta de experimento ---------- */
    const TARJETA = {
        segmento: { titulo: 'Segmento', ops: [{ t: 'estudiantes de 1.er semestre del técnico', ok: true }, { t: 'todo el mundo', ok: false, por: 'un público tan amplio vuelve débil la validación' }] },
        conducta: { titulo: 'Comportamiento', ops: [{ t: 'completarán un reto diario durante una semana', ok: true }, { t: 'dirán que la idea les gusta', ok: false, por: 'una opinión no es una conducta observable' }] },
        necesidad: { titulo: 'Necesidad', ops: [{ t: 'no saben qué practicar después de clase', ok: true }, { t: 'la app tendrá muchos colores', ok: false, por: 'eso es una función, no una necesidad del usuario' }] },
        metrica: { titulo: 'Métrica', ops: [{ t: 'al menos el 40 % completa 3 retos', ok: true }, { t: 'llegan muchas visitas a la página', ok: false, por: 'es una métrica de vanidad: no cambia ninguna decisión' }] },
        muestra: { titulo: 'Muestra o tiempo', ops: [{ t: 'un grupo de 30 estudiantes en 2 semanas', ok: true }, { t: 'algún momento', ok: false, por: 'sin muestra ni plazo no se sabe cuándo decidir' }] }
    };
    const eleccion = {};
    function pintarOpcionesTarjeta() {
        $('[data-opciones-tarjeta]').innerHTML = Object.entries(TARJETA).map(([k, g]) =>
            `<div class="grupo-op"><span>${g.titulo}</span>${mezclar(g.ops.map((o, i) => ({ ...o, i }))).map(o => `<button type="button" data-tarjeta="${k}" data-op="${o.i}" aria-pressed="false">${o.t}</button>`).join('')}</div>`).join('');
    }
    function elegirTarjeta(boton) {
        const k = boton.dataset.tarjeta, o = TARJETA[k].ops[+boton.dataset.op];
        eleccion[k] = o;
        $$(`[data-tarjeta="${k}"]`).forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
        const h = $(`[data-hueco="${k}"]`);
        h.textContent = o.t; h.classList.add('lleno'); h.classList.toggle('debil', !o.ok);
        gsap.fromTo(h, { scale: 1.25 }, { scale: 1, duration: .4, ease: 'back.out(3)' });
        const debiles = Object.entries(eleccion).filter(([, v]) => !v.ok);
        const completos = Object.keys(eleccion).length === 5;
        const r = $('[data-retro-tarjeta]');
        if (debiles.length) { r.className = 'retro mal'; r.innerHTML = `Ojo con <b>${TARJETA[debiles[0][0]].titulo.toLowerCase()}</b>: ${debiles[0][1].por}.`; }
        else if (completos) { r.className = 'retro ok'; r.textContent = '¡Hipótesis verificable! Tiene segmento, conducta observable, métrica y un criterio con plazo.'; descubrir('tarjeta', r); }
        else { r.className = 'retro'; r.textContent = `Te faltan ${5 - Object.keys(eleccion).length} espacios.`; }
    }

    /* ---------- 3.4 Simulador (misma lógica del OVA original) ---------- */
    const lecturas = new Set();
    function simular() {
        const v = n => +$(`[data-sim="${n}"]`).value;
        const sample = v('sample'), conversion = v('conversion'), clarity = v('clarity'), privacy = v('privacy');
        ['sample', 'conversion', 'clarity', 'privacy'].forEach(n => { $(`[data-sim-out="${n}"]`).textContent = v(n); });
        const expected = Math.round(sample * conversion / 100);
        $('[data-personas]').innerHTML = Array.from({ length: sample }, (_, i) => I('user-round', i < expected ? 'si' : '')).join('');
        $('[data-sim-resultado]').textContent = `${expected} de ${sample} usuarios mostrarían la conducta esperada con esta configuración.`;
        let text = 'Ajustar propuesta, canal o flujo antes de aumentar alcance.', chip = 'Ajuste recomendado', clase = '';
        if (conversion >= 45 && clarity >= 60 && privacy <= 35) { text = 'Mantener la hipótesis y ampliar la prueba con una muestra más diversa.'; chip = 'Señal fuerte'; clase = 'fuerte'; }
        else if (conversion < 22 || clarity < 35) { text = 'Reformular la hipótesis crítica: el beneficio o el usuario pueden no estar claros.'; chip = 'Señal débil'; clase = 'debil'; }
        else if (privacy > 60) { text = 'Reducir datos solicitados y explicar mejor la finalidad antes de seguir midiendo.'; chip = 'Riesgo de confianza'; clase = 'confianza'; }
        const d = $('[data-decision]');
        d.className = 'decision ' + clase;
        d.innerHTML = `<b>Lectura: ${chip}</b><p>${text}</p>`;
        lecturas.add(chip);
        if (lecturas.size >= 3) descubrir('simulador', d);
    }

    /* =====================================================
       MISIONES 1 a 3 (preguntas del OVA original)
       ===================================================== */
    const MISIONES = {
        m1: { insignia: 'hipotesis', fin: '¡Bien! La evidencia cambia el supuesto, y la hipótesis se escribe para poder validarla.', preguntas: [
            { q: 'Un equipo asume que faltan materiales, pero las entrevistas muestran desorientación sobre qué practicar. ¿Qué debe ajustar?', ops: [['La hipótesis de valor: no más contenido, sino una ruta guiada.', 'Correcto: la evidencia cambia el supuesto principal.'], ['El color de la página de aterrizaje.', 'No responde al hallazgo.'], ['Ocultar las entrevistas.', 'La evidencia negativa es útil.']] },
            { q: 'Una hipótesis crítica debe incluir:', ops: [['Segmento, comportamiento, métrica y criterio.', 'Correcto: así se puede validar.'], ['Solo el nombre del proyecto.', 'No permite decidir.'], ['Promesas generales.', 'Debe ser verificable.']] }
        ] },
        m2: { insignia: 'experimentador', fin: '¡Experimento bien diseñado! MVP pequeño y criterio de éxito definido antes de probar.', preguntas: [
            { q: 'Para validar la comprensión de una propuesta, conviene iniciar con:', ops: [['Página de aterrizaje o demo breve con tarea observable.', 'Correcto: permite aprender sin construir todo.'], ['Backend completo con roles avanzados.', 'Demasiado alcance antes de validar.'], ['Solo una reunión interna.', 'Se necesita evidencia con usuarios.']] },
            { q: 'El criterio de éxito se define:', ops: [['Antes de aplicar la prueba.', 'Correcto: evita interpretar cualquier resultado como éxito.'], ['Después de ver resultados.', 'Eso sesga la validación.'], ['Nunca.', 'Sin criterio no hay decisión clara.']] }
        ] },
        m3: { insignia: 'analista', fin: '¡Decides con datos! Un buen informe deja trazabilidad de la hipótesis a la decisión.', preguntas: [
            { q: 'La página de aterrizaje recibe visitas, pero pocos registros. ¿Qué decisión razonable aparece?', ops: [['Revisar propuesta de valor, canal o segmento antes de pivotar.', 'Correcto: conviene interpretar mejor la evidencia.'], ['Declarar éxito total.', 'Los datos muestran dudas.'], ['Inventar registros.', 'La evidencia debe ser real.']] },
            { q: 'El informe final debe incluir:', ops: [['Hipótesis, método, resultados, limitaciones y decisión.', 'Correcto: eso permite trazabilidad.'], ['Solo capturas bonitas.', 'Falta análisis.'], ['Solo opiniones del equipo.', 'Se necesita evidencia.']] }
        ] }
    };
    function pintarMisiones() {
        Object.entries(MISIONES).forEach(([id, m]) => {
            $(`[data-mision="${id}"]`).innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}
                <p class="explica" aria-live="polite"></p></div>`).join('');
        });
    }
    function responderMision(boton) {
        const caja = boton.closest('[data-pregunta]'), grupo = boton.closest('[data-mision]'), id = grupo.dataset.mision;
        if (caja.classList.contains('resuelta')) return;
        const p = MISIONES[id].preguntas[+caja.dataset.pregunta], i = +boton.dataset.opMision, ok = i === 0;
        $$('.pregunta-op', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(ok ? 'ok' : 'mal');
        $('.explica', caja).textContent = p.ops[i][1];
        if (ok) { caja.classList.add('resuelta'); $$('.pregunta-op', caja).forEach(b => { b.disabled = true; }); gsap.fromTo(caja, { scale: 1.03 }, { scale: 1, duration: .35 }); }
        else gsap.fromTo(boton, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.resuelta', grupo).length;
        if (bien === MISIONES[id].preguntas.length) {
            const nueva = completarMision(id, MISIONES[id].insignia, 20, boton);
            retro(id, true, nueva ? MISIONES[id].fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, ok, `Aciertos: ${bien} de ${MISIONES[id].preguntas.length}`);
    }

    /* ---------- Misión 4: tu propio Lean Canvas ---------- */
    const CLAVE_CANVAS = 'piloto-lean-canvas-propio';
    function pintarLienzoPropio() {
        let guardado = {};
        try { guardado = JSON.parse(localStorage.getItem(CLAVE_CANVAS)) || {}; } catch { /* sin almacenamiento */ }
        $('[data-lienzo-propio]').innerHTML = BLOQUES.map(b => `<label class="bloque b-${b.id}"><span class="bloque-titulo">${I(b.icono)} ${b.titulo}</span>
            <textarea data-propio="${b.id}" placeholder="${b.corto}…" aria-label="${b.titulo}">${(guardado[b.id] || '').replace(/</g, '&lt;')}</textarea></label>`).join('');
        contarPropio(false);
    }
    function contarPropio(premiar) {
        const datos = {};
        $$('[data-propio]').forEach(t => { datos[t.dataset.propio] = t.value; });
        try { localStorage.setItem(CLAVE_CANVAS, JSON.stringify(datos)); } catch { /* sin almacenamiento */ }
        const llenos = Object.values(datos).filter(v => v.trim().length >= 10).length;
        $('[data-propio-conteo]').textContent = `${llenos}/9 bloques con nota${llenos >= 7 ? ' · ¡listo!' : ' · meta: 7'}`;
        if (premiar && llenos >= 7) {
            const nueva = completarMision('m4', 'emprendedor', 40, $('[data-propio-conteo]'));
            if (nueva) retro('m4', true, '¡Tu Lean Canvas está armado! Ahora marca cuál es el supuesto de mayor riesgo y diseña su tarjeta de experimento.');
        }
    }
    function copiarCanvas(boton) {
        const texto = BLOQUES.map(b => `${b.titulo}: ${($(`[data-propio="${b.id}"]`).value || '—').trim()}`).join('\n');
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = `${I('copy')} Copiar como texto`; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    function imprimirCanvas() {
        document.body.classList.add('imprimiendo');
        const quitar = () => { document.body.classList.remove('imprimiendo'); removeEventListener('afterprint', quitar); };
        addEventListener('afterprint', quitar);
        window.print();
    }

    /* =====================================================
       EVALUACIÓN (cuestionario del OVA original)
       ===================================================== */
    const QUIZ = [
        { q: 'Lean Startup busca principalmente:', ops: ['Reducir incertidumbre con experimentos y aprendizaje', 'Construir todo desde el inicio', 'Evitar escuchar a los usuarios', 'Diseñar logotipos'], ok: 'Correcto: construir, medir y aprender orienta decisiones.', ko: 'Lean Startup reduce riesgo aprendiendo antes de invertir demasiado.' },
        { q: 'Una hipótesis crítica es:', ops: ['Un supuesto que, si es falso, compromete la solución', 'Una tarea de diseño visual', 'Un resultado inventado', 'Una lista de deseos'], ok: 'Correcto: por eso se valida primero.', ko: 'Una hipótesis crítica controla un riesgo central del proyecto.' },
        { q: 'Un Lean Canvas sólido debe mostrar:', ops: ['Coherencia entre problema, segmento, valor, solución, canales, ingresos, costos, métricas y ventaja', 'Respuestas aisladas sin relación', 'Solo costos', 'Solo colores'], ok: 'Correcto: el Lean Canvas es un mapa de coherencia.', ko: 'El Lean Canvas no se llena por cumplir; debe orientar decisiones.' },
        { q: 'Una métrica accionable es:', ops: ['Tiempo para completar una tarea o registros voluntarios', 'Número total de visitas sin contexto', 'Cantidad de colores usados', 'Opinión del equipo únicamente'], ok: 'Correcto: permite decidir qué mejorar.', ko: 'Evita métricas de vanidad que no orientan decisiones.' },
        { q: 'Una validación ética debe:', ops: ['Solicitar solo datos necesarios e informar la finalidad', 'Recolectar datos por si acaso', 'Presionar respuestas favorables', 'Ocultar resultados negativos'], ok: 'Correcto: aprendizaje y cuidado van juntos.', ko: 'Validar con usuarios exige transparencia, consentimiento y datos mínimos.' }
    ];
    const quiz = { k: 0, aciertos: 0, resultados: [], puntos: $('[data-quiz-puntos]'), tarjeta: $('[data-quiz-tarjeta]') };
    const quizPuntos = () => { quiz.puntos.innerHTML = QUIZ.map((_, n) => `<span class="${quiz.resultados[n] !== undefined ? (quiz.resultados[n] ? 'ok' : 'mal') : (n === quiz.k ? 'actual' : '')}"></span>`).join(''); };
    function quizIniciar() { quiz.k = 0; quiz.aciertos = 0; quiz.resultados = []; quizMostrar(); }
    function quizMostrar() {
        quizPuntos();
        if (quiz.k >= QUIZ.length) return quizFinal();
        const q = QUIZ[quiz.k];
        quiz.tarjeta.innerHTML = '';
        const h = document.createElement('h3'); h.textContent = `${quiz.k + 1}. ${q.q}`;
        const ops = document.createElement('div'); ops.className = 'quiz-opciones';
        // En el OVA original la correcta siempre era la primera: aquí se mezclan
        mezclar(q.ops.map((t, i) => ({ t, i }))).forEach((o, n) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion';
            b.textContent = `${String.fromCharCode(65 + n)}. ${o.t}`; b.dataset.correcta = String(o.i === 0);
            b.addEventListener('click', () => quizResponder(o.i === 0, b));
            ops.appendChild(b);
        });
        const pie = document.createElement('div'); pie.className = 'fila-centro'; pie.innerHTML = '<p class="retro" data-quiz-retro aria-live="polite"></p>';
        quiz.tarjeta.append(h, ops, pie);
        gsap.fromTo(quiz.tarjeta, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: .45, ease: 'power2.out' });
    }
    function quizResponder(ok, boton) {
        const q = QUIZ[quiz.k];
        $$('.quiz-opcion', quiz.tarjeta).forEach(b => { b.disabled = true; if (b.dataset.correcta === 'true') b.classList.add('ok'); });
        if (!ok) { boton.classList.add('mal'); gsap.fromTo(boton, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); }
        quiz.resultados[quiz.k] = ok; if (ok) quiz.aciertos++;
        const r = $('[data-quiz-retro]', quiz.tarjeta);
        r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.textContent = ok ? q.ok : q.ko;
        const sig = document.createElement('button'); sig.type = 'button'; sig.className = 'btn';
        sig.textContent = quiz.k === QUIZ.length - 1 ? 'Ver resultado' : 'Siguiente →';
        sig.addEventListener('click', () => { quiz.k++; quizMostrar(); });
        r.parentElement.appendChild(sig); sig.focus();
        quizPuntos();
    }
    function quizFinal() {
        const pct = Math.round(quiz.aciertos / QUIZ.length * 100);
        const estrellas = pct >= 80 ? 3 : pct >= 60 ? 2 : pct > 0 ? 1 : 0;
        quiz.tarjeta.innerHTML = `<div class="quiz-final">
            <div class="estrellas" aria-label="${estrellas} de 3 estrellas">${[0, 1, 2].map(i => I('star', i < estrellas ? '' : 'apagada')).join('')}</div>
            <h3>Obtuviste ${quiz.aciertos} de ${QUIZ.length} (${pct}%)</h3>
            <p>${pct >= 80 ? '¡Ya piensas como un equipo Lean: hipótesis, experimento y decisión!' : pct >= 60 ? 'Vas bien: repasa las preguntas en las que fallaste.' : 'Repasa el contenido y vuelve a intentarlo.'}</p>
            <button type="button" class="btn" data-quiz-otra>${I('rotate-ccw')} Intentar de nuevo</button></div>`;
        $('[data-quiz-otra]', quiz.tarjeta).addEventListener('click', quizIniciar);
        gsap.from($$('.quiz-final > *', quiz.tarjeta), { y: 30, opacity: 0, duration: .5, stagger: .12, ease: 'back.out(1.6)' });
        if (pct >= 60) celebrar($('.estrellas', quiz.tarjeta), `${pct}%`);
    }

    /* =====================================================
       ENTRADA A CADA DIAPOSITIVA
       ===================================================== */
    const ANIMACIONES = { portada: animPortada, simulador: simular };
    function alEntrar(slide) {
        detenerActivas();
        const bv = $('[data-accion="vuelta"]'); if (bv) bv.disabled = false;
        const entra = $$('.entra', slide);
        if (entra.length) registrar(gsap.fromTo(entra, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .07, ease: 'power2.out', clearProps: 'transform,opacity' }));
        const fn = Object.prototype.hasOwnProperty.call(ANIMACIONES, slide.dataset.anim) ? ANIMACIONES[slide.dataset.anim] : null;
        if (fn) fn(slide);
    }

    /* =====================================================
       EVENTOS
       ===================================================== */
    const MOVIL = window.matchMedia('(max-width: 699px)').matches;
    const SECCIONES = $$('.reveal .slides > section');
    function irA(h) { if (MOVIL) SECCIONES[h].scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'start' }); else Reveal.slide(h, 0); }

    document.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.ir !== undefined) return irA(+b.dataset.ir);
        if (b.dataset.etapa !== undefined) return mostrarEtapa(+b.dataset.etapa);
        if (b.dataset.bloque) return abrirBloque(b);
        if (b.dataset.tarjeta) return elegirTarjeta(b);
        if (b.dataset.opMision !== undefined) return responderMision(b);
        switch (b.dataset.accion) {
            case 'vuelta': return darVuelta(b);
            case 'copiar-canvas': return copiarCanvas(b);
            case 'imprimir': return imprimirCanvas();
        }
    });
    document.addEventListener('input', e => {
        if (e.target.dataset.sim) simular();
        if (e.target.dataset.propio) contarPropio(true);
    });

    /* =====================================================
       ARRANQUE
       ===================================================== */
    function marcarNav(h) { $$('.barra-nav button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.ir === h))); }
    function comun() { refrescarProgreso(); quizIniciar(); pintarLienzo(); pintarOpcionesTarjeta(); pintarMisiones(); pintarLienzoPropio(); simular(); }
    function iniciarMovil() {
        document.body.classList.add('modo-movil');
        $$('.fragment').forEach(f => f.classList.add('visible'));
        comun(); marcarNav(0);
        const vista = new WeakSet();
        const laminas = $$('.reveal .slides section').filter(s => !s.querySelector(':scope > section'));
        const io = new IntersectionObserver(entradas => entradas.forEach(e => {
            if (!e.isIntersecting) return;
            const s = e.target;
            marcarNav(SECCIONES.indexOf(s.closest('.slides > section')));
            if (vista.has(s)) return;
            vista.add(s);
            if (s.dataset.anim === 'portada') animPortada(s);
        }), { threshold: 0.25 });
        laminas.forEach(s => io.observe(s));
    }
    function iniciarReveal() {
        Reveal.initialize({
            embedded: true, hash: true, width: 1280, height: 720, margin: 0.04, center: false,
            controls: true, controlsTutorial: true, progress: true,
            transition: MOVIMIENTO ? 'slide' : 'none', backgroundTransition: MOVIMIENTO ? 'fade' : 'none',
            scrollActivationWidth: 700
        }).then(() => { comun(); marcarNav(Reveal.getIndices().h); alEntrar(Reveal.getCurrentSlide()); });
        Reveal.on('slidechanged', e => { marcarNav(e.indexh); alEntrar(e.currentSlide); });
    }
    if (MOVIL) iniciarMovil(); else iniciarReveal();
})();
