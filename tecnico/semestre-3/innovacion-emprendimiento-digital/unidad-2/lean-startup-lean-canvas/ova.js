/* =========================================================
   OVA «Lean Startup y Lean Canvas» · Familia Taller de habilidades
   (Innovación y Emprendimiento Digital, U2; parte del piloto piloto/lean-canvas)
   Reveal.js (diapositivas) + GSAP (animación) + íconos Lucide.
   ========================================================= */
(() => {
    'use strict';

    /* =====================================================
       MOTOR COMÚN (comun/motor.js): progreso, XP, insignias,
       navegación, modo celular y evaluación
       ===================================================== */
    const ova = OVA.crear({
        clave: 'ova-lean-startup-lean-canvas-v1',
        xpMax: 150,
        // Ojo: los id no pueden llamarse como propiedades de Object (constructor, toString…)
        descubrimientos: ['ciclo', 'canvas', 'tarjeta', 'simulador', 'experimentos'],
        // Confeti de notas adhesivas
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;
    gsap.registerPlugin(MotionPathPlugin);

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

    /* ---------- 3.5 Tipos de experimento ---------- */
    const expVistos = new Set();
    function abrirExperimento(boton) {
        boton.classList.add('abierta'); boton.setAttribute('aria-expanded', 'true');
        gsap.fromTo($$('.exp-dato', boton), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35, stagger: .1 });
        expVistos.add(boton.dataset.exp);
        if (expVistos.size === 4) descubrir('experimentos', boton);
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
    const CLAVE_CANVAS = 'ova-lean-startup-lean-canvas-propio';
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
       En el OVA original la correcta siempre era la primera: el motor las mezcla.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Lean Startup busca principalmente:', opciones: ['Reducir incertidumbre con experimentos y aprendizaje', 'Construir todo desde el inicio', 'Evitar escuchar a los usuarios', 'Diseñar logotipos'], correcta: 0, bien: 'Correcto: construir, medir y aprender orienta decisiones.', mal: 'Lean Startup reduce riesgo aprendiendo antes de invertir demasiado.', objetivo: 'o1' },
        { pregunta: 'Una hipótesis crítica es:', opciones: ['Un supuesto que, si es falso, compromete la solución', 'Una tarea de diseño visual', 'Un resultado inventado', 'Una lista de deseos'], correcta: 0, bien: 'Correcto: por eso se valida primero.', mal: 'Una hipótesis crítica controla un riesgo central del proyecto.', objetivo: 'o2' },
        { pregunta: 'Un Lean Canvas sólido debe mostrar:', opciones: ['Coherencia entre problema, segmento, valor, solución, canales, ingresos, costos, métricas y ventaja', 'Respuestas aisladas sin relación', 'Solo costos', 'Solo colores'], correcta: 0, bien: 'Correcto: el Lean Canvas es un mapa de coherencia.', mal: 'El Lean Canvas no se llena por cumplir; debe orientar decisiones.', objetivo: 'o3' },
        { pregunta: 'Una métrica accionable es:', opciones: ['Tiempo para completar una tarea o registros voluntarios', 'Número total de visitas sin contexto', 'Cantidad de colores usados', 'Opinión del equipo únicamente'], correcta: 0, bien: 'Correcto: permite decidir qué mejorar.', mal: 'Evita métricas de vanidad que no orientan decisiones.', objetivo: 'o4' },
        { pregunta: 'Una validación ética debe:', opciones: ['Solicitar solo datos necesarios e informar la finalidad', 'Recolectar datos por si acaso', 'Presionar respuestas favorables', 'Ocultar resultados negativos'], correcta: 0, bien: 'Correcto: aprendizaje y cuidado van juntos.', mal: 'Validar con usuarios exige transparencia, consentimiento y datos mínimos.', objetivo: 'o4' },
        { pregunta: 'La página de aterrizaje recibe visitas, pero casi nadie se registra y la claridad de la propuesta es baja. ¿Qué decisión tiene más sentido?', opciones: ['Ajustar la propuesta o reformular la hipótesis antes de ampliar la prueba', 'Mantener todo igual y ampliar la prueba', 'Declarar que la idea fue un éxito', 'Borrar los datos que no gustaron'], correcta: 0, bien: 'Correcto: la evidencia pide ajustar antes de invertir más.', mal: 'Repasa el simulador: con señal débil se reformula la hipótesis o se ajusta la propuesta.', objetivo: 'o5' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.etapa !== undefined) return mostrarEtapa(+b.dataset.etapa);
        if (b.dataset.bloque) return abrirBloque(b);
        if (b.dataset.exp !== undefined) return abrirExperimento(b);
        if (b.dataset.tarjeta) return elegirTarjeta(b);
        if (b.dataset.opMision !== undefined) return responderMision(b);
    }
    document.addEventListener('input', e => {
        if (e.target.dataset.sim) simular();
        if (e.target.dataset.propio) contarPropio(true);
    });

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        animaciones: { portada: animPortada, simulador: simular },
        acciones: { vuelta: darVuelta, 'copiar-canvas': copiarCanvas, imprimir: imprimirCanvas },
        alClic,
        alEntrar: () => { const bv = $('[data-accion="vuelta"]'); if (bv) bv.disabled = false; },
        alIniciar: () => { pintarLienzo(); pintarOpcionesTarjeta(); pintarMisiones(); pintarLienzoPropio(); simular(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya piensas como un equipo Lean: hipótesis, experimento y decisión!' }
        }
    });
})();
