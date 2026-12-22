/* =========================================================
   OVA Estrategias para la reflexión continua · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u2t2-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u2t2-v1',
        xpMax: 150,
        descubrimientos: ['cierre', 'semaforo', 'diario', 'tres', 'ganas'],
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

    /* Qué se comprueba en cada taller y cómo queda el texto al copiarlo */
    const TALLERES = {
        m3: {
            reglas: [
                ['Hay un tema en verde', v => palabras(v.verde) >= 1],
                ['Hay un tema en amarillo', v => palabras(v.amarillo) >= 1],
                ['Hay un tema en rojo', v => palabras(v.rojo) >= 1],
                ['Hay una acción para el rojo', v => palabras(v.accion) >= 3]
            ],
            copia: v => `MI SEMÁFORO\nVerde, lo comprendí: ${v.verde}\nAmarillo, debo reforzarlo: ${v.amarillo}\nRojo, no lo entendí: ${v.rojo}\nQué voy a hacer: ${v.accion}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Qué es la reflexión continua?',
          opciones: ['Un ejercicio que se realiza una sola vez al final del curso.', 'Un hábito de analizar constantemente pensamientos, emociones y aprendizajes.', 'Un método exclusivo de los docentes.', 'Una técnica para memorizar información.'], correcta: 1,
          bien: 'La reflexión continua consiste en analizar pensamientos, emociones y aprendizajes para mejorar.',
          mal: 'La palabra «continua» te dice que no se hace una sola vez.', objetivo: 'o1' },
        { pregunta: 'Camilo quiere anotar cada día qué sintió y qué aprendió en clase, para descubrir qué se repite. ¿Qué estrategia le conviene?',
          opciones: ['Semáforo.', 'Rúbrica de autoevaluación.', 'Mapa mental reflexivo.', 'Diario reflexivo.'], correcta: 3,
          bien: 'El diario reflexivo permite registrar sentimientos, pensamientos y aprendizajes para mejorar.',
          mal: 'Necesita escribir un poco cada día.', objetivo: 'o1' },
        { pregunta: '¿Qué representa el color amarillo en la técnica del semáforo?',
          opciones: ['Lo comprendido completamente.', 'Lo que no entendí en absoluto.', 'Lo que necesito reforzar.', 'Lo que no hace falta repasar.'], correcta: 2,
          bien: 'La técnica del semáforo organiza lo comprendido (verde), lo que requiere refuerzo (amarillo) y lo no entendido (rojo).',
          mal: 'Está en medio: ni dominado ni perdido.', objetivo: 'o1' },
        { pregunta: '¿Qué herramienta permite evaluar el propio desempeño con criterios específicos?',
          opciones: ['Rúbricas de autoevaluación.', 'Mapas mentales reflexivos.', 'Diario reflexivo.', 'Espacios de diálogo.'], correcta: 0,
          bien: 'Las rúbricas de autoevaluación permiten medir fortalezas y debilidades con criterios claros.',
          mal: 'Los criterios específicos son propios de una herramienta.', objetivo: 'o1' },
        { pregunta: '¿Qué estrategia organiza visualmente aprendizajes y sus conexiones?',
          opciones: ['Rúbricas de autoevaluación.', 'Mapas mentales reflexivos.', 'Diarios reflexivos.', 'Espacios de diálogo.'], correcta: 1,
          bien: 'Los mapas mentales reflexivos ayudan a conectar aprendizajes y visualizar relaciones entre conceptos.',
          mal: 'Busca la opción que dibuja conexiones.', objetivo: 'o1' },
        { pregunta: '¿Qué fomenta la retroalimentación de compañeros o docentes?',
          opciones: ['Comparar quién va mejor en el grupo.', 'Recibir la respuesta para no tener que pensarla.', 'Descubrir errores y nuevas perspectivas.', 'Dejar la evaluación en manos de otros.'], correcta: 2,
          bien: 'El diálogo y la retroalimentación permiten obtener diferentes puntos de vista y mejorar el aprendizaje.',
          mal: 'Otra persona ve lo que tú no ves.', objetivo: 'o1' },
        { pregunta: '¿Qué significa metacognición en la reflexión continua?',
          opciones: ['Pensar sobre cómo pensamos y aprendemos.', 'Recordar con exactitud lo que explicó el docente.', 'Estudiar más horas cada semana.', 'Medir un trabajo con una rúbrica.'], correcta: 0,
          bien: 'La metacognición es pensar sobre cómo pensamos y evaluamos nuestras estrategias de aprendizaje.',
          mal: 'Es pensar sobre el propio pensamiento.', objetivo: 'o1' },
        { pregunta: '¿Cómo influye la reflexión continua en la motivación?',
          opciones: ['La reduce, porque obliga a mirar los errores.', 'No influye: solo sirve para sacar mejores notas.', 'La reemplaza: quien reflexiona no necesita motivarse.', 'Refuerza la motivación al mostrar avances.'], correcta: 3,
          bien: 'La reflexión continua aumenta la motivación al evidenciar el progreso y logros alcanzados.',
          mal: 'Ver que avanzas da ganas de seguir.', objetivo: 'o1' },
        { pregunta: 'Laura tiene cinco temas para el examen y no sabe por cuál empezar. ¿Qué estrategia le conviene?',
          opciones: ['Diario reflexivo.', 'Semáforo.', 'Rúbrica de autoevaluación.', 'Espacios de diálogo.'], correcta: 1,
          bien: 'Con el semáforo clasifica los temas según cuánto los comprende y empieza por los rojos.',
          mal: 'Necesita ordenar los temas según cuánto los domina.', objetivo: 'o1' },
        { pregunta: '¿Cuál es una ventaja clave de la reflexión continua en la vida cotidiana?',
          opciones: ['Recordar más datos para el examen.', 'Mantener separados el estudio y la vida personal.', 'Conectar aprendizajes con la vida diaria.', 'Terminar las tareas en menos tiempo.'], correcta: 2,
          bien: 'La reflexión continua conecta lo aprendido en clase con situaciones de la vida diaria.',
          mal: 'Piensa en lo que usas fuera de clase.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
        if (d.elige !== undefined) return elegir(b);
        if (d.zona !== undefined) return colocar(b);
        if (d.op !== undefined) return decidir(b);
        if (d.comprobar !== undefined) return comprobarTaller(b);
        if (d.copiar !== undefined) return copiarTaller(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        alIniciar: () => { montarTalleres(); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tienes estrategias para reflexionar todos los días.' }
        }
    });
})();
