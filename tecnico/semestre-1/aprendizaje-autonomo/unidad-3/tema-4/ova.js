/* =========================================================
   OVA Estrategias de aprendizaje continuo · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u3t4-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u3t4-v1',
        xpMax: 150,
        descubrimientos: ['rasgos', 'factores', 'mapa', 'tiempo', 'brechas'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, registrar } = ova;

    const bien = t => I('circle-check') + ' ' + t, pista = t => I('lightbulb') + ' ' + t;
    const sacudir = el => gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)', clearProps: 'transform' });
    const aparecer = el => gsap.fromTo(el, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
    /** Retroalimentación: corta la animación anterior para que el mensaje no quede a medio aparecer si se toca muy seguido. */
    const retro = (id, ok, html) => { gsap.set(gsap.utils.toArray($$(`[data-retro="${id}"]`)), { overwrite: true, clearProps: 'all' }); ova.retro(id, ok, html); };
    /** Cierra una actividad: si trae data-puntos es una misión; si no, un descubrimiento. */
    function lograr(caja, origen) {
        const { id, puntos, fin } = caja.dataset;
        /* Explorar no da XP: abre una pregunta corta, y el descubrimiento llega al responderla bien */
        const pregunta = !puntos && caja.dataset.comprueba === undefined && $(`[data-comprueba="${id}"]`);
        if (pregunta) {
            if (!pregunta.hidden) return;
            pregunta.hidden = false; aparecer(pregunta);
            return retro(id, true, pista('Responde la pregunta para ganar el descubrimiento.'));
        }
        if (!puntos) { descubrir(id, origen); return retro(id, true, bien(fin)); }
        const nueva = completarMision(id, id, +puntos, origen);
        retro(id, true, bien(nueva ? fin : fin + ' Ya habías sumado el XP de esta misión.'));
    }

    /* Tarjetas que se abren: al abrirlas todas se gana el descubrimiento */
    function abrirCarta(b) {
        if (b.classList.contains('abierta')) return;
        const caja = b.closest('[data-cartas]'), texto = $('.carta-texto', b);
        b.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        texto.hidden = false; aparecer(texto);
        if ($$('[data-carta]', caja).every(x => x.classList.contains('abierta'))) lograr(caja, b);
    }

    /* Selector: cada opción muestra su panel; al verlas todas se gana el descubrimiento */
    function elegir(b) {
        const caja = b.closest('[data-selector]'), n = +b.dataset.elige;
        $$('[data-elige]', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.classList.add('visto');
        $$('[data-panel]', caja).forEach((p, k) => { p.hidden = k !== n; if (k === n) aparecer(p); });
        if ($$('[data-elige]', caja).every(x => x.classList.contains('visto'))) lograr(caja, b);
    }

    /* Mazo: se muestra una ficha y se toca la zona donde va */
    function colocar(b) {
        const caja = b.closest('[data-mazo]'), id = caja.dataset.id, fichas = $$('[data-ficha]', caja), f = fichas.find(x => !x.hidden);
        if (!f) return;
        if (f.dataset.ficha !== b.dataset.zona) { sacudir(f); return retro(id, false, pista(f.dataset.mal)); }
        const puesta = document.createElement('span');
        puesta.textContent = f.dataset.corta || f.textContent; $('.mazo-puestas', b).appendChild(puesta); aparecer(puesta);
        f.hidden = true;
        const sig = fichas[fichas.indexOf(f) + 1];
        if (sig) {
            sig.hidden = false; aparecer(sig);
            $('[data-cuenta]', caja).textContent = `Ficha ${fichas.indexOf(sig) + 1} de ${fichas.length}`;
            return retro(id, true, bien(f.dataset.bien));
        }
        $('[data-cuenta]', caja).innerHTML = bien('Todas en su lugar'); caja.classList.add('completo');
        lograr(caja, b);
    }

    /* Casos: cada respuesta trae su explicación o una pista */
    function decidir(b) {
        const caso = b.closest('[data-caso]'), caja = b.closest('[data-casos]'), nota = $('.caso-nota', caso);
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.op === caso.dataset.caso;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        nota.hidden = false; nota.classList.toggle('mal', !ok); nota.innerHTML = ok ? bien(caso.dataset.bien) : pista(caso.dataset.mal);
        if (!ok) return sacudir(caso);
        caso.classList.add('resuelto'); $$('button', caso).forEach(x => { x.disabled = true; });
        if ($$('[data-caso]', caja).every(x => x.classList.contains('resuelto'))) lograr(caja, b);
    }

    /* Taller: lo que se escribe se guarda solo en este navegador; se revisa lo que se puede comprobar */
    const palabras = t => String(t || '').trim().split(/\s+/).filter(x => x.length > 1).length;
    const llaveTaller = id => ova.estado && `${CLAVE}#${id}`;
    const leerTaller = caja => Object.fromEntries($$('[data-campo]', caja).map(c => [c.dataset.campo, c.value.trim()]));
    function revisarTaller(caja) {
        const v = leerTaller(caja), r = TALLERES[caja.dataset.id].reglas.map(([t, f]) => [t, !!f(v)]);
        $('[data-revision]', caja).innerHTML = r.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} <span>${t}</span></li>`).join('');
        return r.every(x => x[1]);
    }
    function montarTalleres() {
        $$('[data-taller]').forEach(caja => {
            const llave = llaveTaller(caja.dataset.id);
            try { const g = JSON.parse(localStorage.getItem(llave)) || {}; $$('[data-campo]', caja).forEach(c => { c.value = g[c.dataset.campo] || ''; }); } catch { /* sin almacenamiento */ }
            caja.addEventListener('input', () => { revisarTaller(caja); try { localStorage.setItem(llave, JSON.stringify(leerTaller(caja))); } catch { /* sin almacenamiento */ } });
            // Reveal usa el teclado para navegar: dentro de un campo, las teclas son del estudiante
            caja.addEventListener('keydown', e => { if (e.target.matches('textarea, select')) e.stopPropagation(); });
            revisarTaller(caja);
        });
    }
    function comprobarTaller(b) {
        const caja = b.closest('[data-taller]');
        if (revisarTaller(caja)) return lograr(caja, b);
        sacudir($('[data-revision]', caja)); retro(caja.dataset.id, false, pista('Todavía falta algo: mira los puntos sin marcar.'));
    }
    async function copiarTaller(b) {
        const caja = b.closest('[data-taller]'), texto = TALLERES[caja.dataset.id].copia(leerTaller(caja));
        try { await navigator.clipboard.writeText(texto); }
        catch { const a = document.createElement('textarea'); a.value = texto; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
        retro(caja.dataset.id, true, bien('Texto copiado. Pégalo en tu cuaderno digital.'));
    }

    /* Interruptores: cada uno cambia una línea del resultado; al probarlos todos se gana el descubrimiento */
    function conmutar(b) {
        const caja = b.closest('[data-llaves]'), todas = $$('[data-llave]', caja), li = $$('.llaves-hoja li', caja)[+b.dataset.llave];
        const si = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(si)); b.classList.add('visto'); li.classList.toggle('si', si); aparecer(li);
        const n = todas.filter(x => x.getAttribute('aria-pressed') === 'true').length;
        $('[data-medidor]', caja).style.width = n / todas.length * 100 + '%'; $('[data-mide]', caja).textContent = `${n} de ${todas.length}`;
        if (todas.every(x => x.classList.contains('visto'))) lograr(caja, b);
    }

    /* Qué se comprueba en cada taller y cómo queda el texto al copiarlo */
    const TALLERES = {
        m3: {
            reglas: [
                ['Nombras una brecha', v => palabras(v.brecha) >= 1],
                ['La meta es medible y tiene plazo', v => palabras(v.meta) >= 4 && /\d|semana|mes|d[ií]a|año|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre/i.test(v.meta)],
                ['Hay un recurso', v => palabras(v.recurso) >= 1],
                ['Hay una comunidad o persona', v => palabras(v.comunidad) >= 1],
                ['Hay un indicador', v => palabras(v.indicador) >= 1],
                ['Hay una fecha de revisión', v => /\d|semana|quincena|mes|trimestre|semestre|año|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre/i.test(v.revision)]
            ],
            copia: v => `MI PLAN DE ACTUALIZACIÓN\nBrecha: ${v.brecha}\nMeta: ${v.meta}\nRecurso: ${v.recurso}\nComunidad: ${v.comunidad}\nIndicador: ${v.indicador}\nRevisión: ${v.revision}`
        }
    };

    /* Equilibra tu tiempo: la semana está equilibrada si hay horas en las cuatro franjas y leer no pasa de la mitad */
    function pintarTiempo(caja, evento) {
        const h = Object.fromEntries($$('[data-franja]', caja).map(r => [r.dataset.franja, +r.value])), total = Object.values(h).reduce((a, b) => a + b, 0);
        Object.entries(h).forEach(([k, v]) => { $(`[data-horas-de="${k}"]`, caja).textContent = v + ' h'; });
        const vacia = {"leer":"leer documentación","practicar":"proyectos prácticos","colaborar":"comunidades","reflexionar":"reflexión y metas"};
        const falta = Object.keys(h).filter(k => !h[k]), bien = !falta.length && total > 0 && h.leer * 2 <= total && total <= 14;
        $('[data-tiempo-texto]', caja).innerHTML = falta.length ? `Total: <b>${total} h</b>. Falta tiempo para: ${falta.map(k => vacia[k]).join(', ')}.`
            : total > 14 ? `Total: <b>${total} h</b>. Es demasiado para una semana con clases.`
            : h.leer * 2 > total ? `Total: <b>${total} h</b>. Leer todavía ocupa más de la mitad de la semana.`
            : `Total: <b>${total} h</b>. Hay tiempo para leer, practicar, colaborar y reflexionar.`;
        caja.classList.toggle('equilibrio', bien);
        if (evento && bien) lograr(caja, evento.target);
    }

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: 'Un estudiante registra sus horas de estudio cada semana; desde la semana 2 escribe una reflexión y en la semana 3 ajusta sus metas. ¿Qué estrategia aplica con mayor claridad?',
          opciones: ['Solo actualización profesional estructurada.', 'Únicamente aprendizaje colaborativo, porque estudia varias semanas.', 'Autoevaluación y metacognición, porque monitorea y ajusta su aprendizaje.', 'Solo uso de recursos digitales, porque registra horas de estudio.'], correcta: 2,
          bien: '¡Bien! Registra, reflexiona y ajusta: eso es regular su aprendizaje.',
          mal: 'Fíjate en lo que hace con sus registros.', objetivo: 'o1' },
        { pregunta: 'Una estudiante puede usar un curso en Coursera (ruta y evaluación), la documentación oficial (información actualizada), Stack Overflow (dudas puntuales) y un podcast especializado (contexto y casos). ¿Qué decisión es más adecuada para aprender de forma continua?',
          opciones: ['Combinar curso, documentación, comunidad y medio especializado para cubrir diferentes necesidades.', 'Usar solo la documentación oficial, porque las demás fuentes son complementarias.', 'Elegir únicamente podcasts, porque resumen más rápido la información.', 'Elegir solo comunidades técnicas, porque reemplazan a los cursos y a la documentación.'], correcta: 0,
          bien: '¡Correcto! Cada recurso cubre una necesidad distinta.',
          mal: 'Un ecosistema equilibrado combina.', objetivo: 'o1' },
        { pregunta: 'Un estudiante dedica su tiempo así: lectura de documentación 70 %, participación en comunidades 5 %, proyectos prácticos 20 %, reflexión y revisión de metas 5 %. ¿Qué conclusión crítica se puede inferir?',
          opciones: ['Tiene un ecosistema equilibrado y no requiere ajustes.', 'El porcentaje alto en documentación demuestra que ya domina todas las competencias.', 'La participación en comunidades no aporta al aprendizaje continuo.', 'Se enfoca mucho en leer, pero necesita fortalecer práctica, colaboración y metacognición.'], correcta: 3,
          bien: '¡Bien! Leer mucho no reemplaza practicar, colaborar y reflexionar.',
          mal: 'Mira cuáles valores son bajos.', objetivo: 'o1' },
        { pregunta: 'Plan A: «Voy a estudiar más programación cuando tenga tiempo». Plan B: «Durante las próximas 6 semanas completaré 2 módulos de Python, resolveré 3 ejercicios semanales y revisaré mi avance cada domingo». ¿Qué interpretación es más adecuada?',
          opciones: ['El plan A es mejor porque deja mayor libertad y no genera presión.', 'El plan B es más efectivo porque incorpora metas claras, seguimiento y temporalidad.', 'Ambos planes son equivalentes porque los dos manifiestan intención de aprender.', 'El plan A es superior porque evita medir resultados y así reduce errores.'], correcta: 1,
          bien: '¡Correcto! Tiene metas medibles, plazo y revisión.',
          mal: '¿Cuál se puede comprobar?', objetivo: 'o1' },
        { pregunta: 'Una vacante pide Git y trabajo colaborativo (el estudiante tiene nivel básico), React (intermedio) y lectura de documentación en inglés (bajo). ¿Qué acción refleja mejor un análisis de brechas?',
          opciones: ['Mantener las mismas rutinas sin cambios, porque ya tiene conocimientos previos.', 'Estudiar solo React, porque ya tiene nivel intermedio y será más fácil avanzar.', 'Priorizar un plan de estudio para Git y lectura técnica en inglés, porque son las brechas más críticas.', 'Esperar a postularse primero y luego decidir qué aprender.'], correcta: 2,
          bien: '¡Bien! Se empieza por donde la distancia es mayor.',
          mal: 'Busca las competencias más lejos de lo pedido.', objetivo: 'o1' },
        { pregunta: '¿Qué aporta una comunidad de práctica, como un grupo de estudio o un foro técnico, al aprendizaje continuo?',
          opciones: ['Reemplaza la necesidad de estudiar por tu cuenta.', 'Permite aprender con otros, contrastar perspectivas y recibir apoyo.', 'Sirve solo para conseguir respuestas para copiar.', 'Solo es útil para quienes ya son expertos.'], correcta: 1,
          bien: '¡Correcto! Aprender con otros amplía lo que ves solo.',
          mal: 'Piensa en el aprendizaje colaborativo.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve una herramienta de gestión del conocimiento, como un diario de aprendizaje o un mapa conceptual?',
          opciones: ['Para organizar, registrar e integrar lo que aprendes.', 'Para reemplazar la práctica.', 'Para publicar tus proyectos ante empresas.', 'Para no tener que repasar nunca.'], correcta: 0,
          bien: '¡Bien! Ordena lo que sabes y lo conecta con lo nuevo.',
          mal: 'La palabra clave es «gestión».', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
        if (d.elige !== undefined) return elegir(b);
        if (d.zona !== undefined) return colocar(b);
        if (d.op !== undefined) return decidir(b);
        if (d.comprobar !== undefined) return comprobarTaller(b);
        if (d.copiar !== undefined) return copiarTaller(b);
        if (d.llave !== undefined) return conmutar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        alIniciar: () => { montarTalleres(); const tiempo = $('[data-tiempo]'); pintarTiempo(tiempo); tiempo.addEventListener('input', e => pintarTiempo(tiempo, e)); tiempo.addEventListener('keydown', e => e.stopPropagation()); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tienes estrategias para seguir aprendiendo siempre.' }
        }
    });
})();
