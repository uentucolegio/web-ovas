/* =========================================================
   OVA Estrategias de planificación del aprendizaje · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u1t3-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u1t3-v1',
        xpMax: 160,
        descubrimientos: ['piezas', 'smart', 'matriz', 'horas', 'lugar', 'ajusta'],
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
                ['La meta tiene una cantidad o un plazo', v => palabras(v.meta) >= 3 && /\d|semana|mes|día|lunes|martes|miércoles|jueves|viernes|sábado|domingo/i.test(v.meta)],
                ['Hay una estrategia', v => palabras(v.estrategia) >= 2],
                ['Hay un horario', v => palabras(v.horario) >= 2],
                ['Hay al menos un recurso', v => palabras(v.recursos) >= 1],
                ['Dices cuándo lo revisas', v => palabras(v.revision) >= 2]
            ],
            copia: v => `MI PLAN DE ESTUDIO\nMeta: ${v.meta}\nEstrategia: ${v.estrategia}\nHorario: ${v.horario}\nRecursos: ${v.recursos}\nRevisión: ${v.revision}`
        }
    };

    /* Reparte tus horas: 24 horas de trabajo (dato de ejemplo) en 14 días */
    function pintarHoras(caja, evento) {
        const h = +$('[data-h-control]', caja).value, dias = Math.ceil(24 / h), sobran = 14 - dias;
        $('[data-h]', caja).textContent = h;
        $$('[data-dias] span', caja).forEach((d, n) => { d.className = n < dias ? (dias > 14 ? 'falta' : 'trabajo') : 'libre'; });
        $('[data-h-texto]', caja).innerHTML = sobran < 0 ? `Necesitas <b>${dias} días</b> y solo hay 14. No alcanza.`
            : h > 3 ? `Terminas en <b>${dias} días</b>, pero ${h} horas diarias, además de las clases, son difíciles de sostener.`
            : `Terminas en <b>${dias} días</b> y te quedan <b>${sobran}</b> para probar y corregir.`;
        if (evento && sobran >= 2 && h <= 3) lograr(caja, caja);
    }

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Qué es la planificación del aprendizaje?',
          opciones: ['Es únicamente la memorización de contenidos.', 'Es el proceso de definir objetivos, estrategias y recursos para aprender de manera autónoma.', 'Es solo una lista de tareas pendientes, escritas en el orden en que van apareciendo en la semana.', 'Es depender del docente para guiar todo el aprendizaje.'], correcta: 1,
          bien: '¡Bien! Planificar es definir objetivos, estrategias y recursos para aprender por tu cuenta.',
          mal: 'Una lista o la memoria no bastan: un plan dice qué, cómo y con qué.', objetivo: 'o1' },
        { pregunta: '¿Qué característica define a los objetivos SMART en la planificación del aprendizaje?',
          opciones: ['Son vagos y generales.', 'No necesitan ser medibles.', 'Son específicos, medibles, alcanzables, relevantes y temporizados.', 'Se enfocan únicamente en memorizar información.'], correcta: 2,
          bien: '¡Correcto! Así una meta se puede cumplir y comprobar.',
          mal: 'SMART pide metas precisas, con medida y con plazo.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el propósito del diagnóstico inicial?',
          opciones: ['Conocer fortalezas y debilidades para orientar el aprendizaje.', 'Repetir el mismo plan de otro estudiante.', 'Memorizar sin comprender.', 'Evitar la autoevaluación.'], correcta: 0,
          bien: '¡Bien! Saber de dónde partes te dice en qué concentrarte.',
          mal: 'El diagnóstico se hace al comienzo, para conocerte.', objetivo: 'o1' },
        { pregunta: '¿Qué debe incluir un plan individual de aprendizaje?',
          opciones: ['Solo un cronograma de tareas con la fecha y la hora de cada entrega del semestre.', 'Exclusivamente una lista de recursos digitales.', 'Únicamente técnicas de memorización.', 'Objetivos claros, estrategias, recursos, cronograma y criterios de evaluación.'], correcta: 3,
          bien: '¡Correcto! Cada parte cumple una función distinta en el plan.',
          mal: 'Busca la opción que reúne todas las piezas.', objetivo: 'o1' },
        { pregunta: '¿Cuál es una estrategia clave para la gestión del tiempo en el aprendizaje?',
          opciones: ['Estudiar sin horarios definidos.', 'Usar agendas, calendarios y recordatorios.', 'Procrastinar actividades importantes.', 'Evitar organizarse para mantener flexibilidad total.'], correcta: 1,
          bien: '¡Bien! Lo que está en la agenda tiene más opciones de cumplirse.',
          mal: 'Gestionar el tiempo es organizarlo y recordarlo.', objetivo: 'o1' },
        { pregunta: '¿Qué permite la priorización de tareas?',
          opciones: ['Postergar las tareas más importantes.', 'Evitar organizar actividades.', 'Enfocarse en lo más relevante y urgente.', 'Delegar todas las tareas al docente.'], correcta: 2,
          bien: '¡Correcto! Priorizar es poner primero lo que más pesa y apura.',
          mal: 'Piensa en lo importante y lo urgente.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante seleccionar recursos educativos adecuados?',
          opciones: ['Porque facilita un aprendizaje más eficiente y efectivo.', 'Porque evita el uso de diferentes fuentes de información.', 'Para no tener que planificar.', 'Para depender únicamente del internet.'], correcta: 0,
          bien: '¡Bien! Un recurso adecuado te ahorra tiempo y te ayuda a entender.',
          mal: 'Un buen recurso hace más fácil llegar a la meta.', objetivo: 'o1' },
        { pregunta: '¿Qué característica debe tener un ambiente de aprendizaje óptimo?',
          opciones: ['Tener distracciones como televisión y redes sociales.', 'Estar desorganizado para estimular la creatividad.', 'No disponer de recursos necesarios.', 'Estar libre de distracciones y contar con recursos adecuados.'], correcta: 3,
          bien: '¡Correcto! Menos distracciones y todo a la mano.',
          mal: 'El ambiente debe ayudarte a concentrarte.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el objetivo del seguimiento y monitoreo en la planificación?',
          opciones: ['Evitar hacer cambios en el plan.', 'Evaluar avances y ajustar estrategias según el progreso.', 'Memorizar los objetivos sin analizarlos.', 'Ignorar los resultados obtenidos.'], correcta: 1,
          bien: '¡Bien! Revisar sirve para corregir a tiempo.',
          mal: 'Monitorear es mirar el avance para poder cambiar algo.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante la planificación del aprendizaje en contextos técnicos como la programación web?',
          opciones: ['Porque el conocimiento tecnológico no cambia con frecuencia.', 'Porque permite aprender una sola herramienta y no tener que cambiarla nunca más.', 'Porque permite adaptarse a los cambios rápidos en lenguajes y herramientas.', 'Porque elimina la necesidad de planificar proyectos.'], correcta: 2,
          bien: '¡Correcto! En programación web las herramientas cambian seguido.',
          mal: 'Piensa en la velocidad con que cambia la tecnología.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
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
        alIniciar: () => { montarTalleres(); const horas = $('[data-horas]'); pintarHoras(horas); horas.addEventListener('input', e => pintarHoras(horas, e)); horas.addEventListener('keydown', e => e.stopPropagation()); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya puedes armar y ajustar tu propio plan.' }
        }
    });
})();
