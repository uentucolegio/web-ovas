/* =========================================================
   OVA Metacognición y autorregulación del aprendizaje · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u1t2-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u1t2-v1',
        xpMax: 150,
        descubrimientos: ['tipos', 'fases', 'ideas', 'conocerte', 'dirigirte'],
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

    /* Recorrido por pasos (línea o ciclo): al llegar al último se gana el descubrimiento */
    function mover(b) {
        const caja = b.closest('[data-pasos]'), paneles = $$('[data-panel]', caja), nodos = $$('[data-nodo]', caja);
        const vueltas = caja.dataset.vueltas !== undefined, marca = $('[data-marca]', caja);
        const antes = +(caja.dataset.k || 0), k = Math.max(0, Math.min(paneles.length - 1, antes + +b.dataset.mover));
        caja.dataset.k = k;
        paneles.forEach((p, n) => { p.hidden = n !== k; if (n === k) aparecer(p); });
        nodos.forEach((x, n) => { x.classList.toggle('activo', !vueltas && n === k); x.classList.toggle('pasado', vueltas ? k > 0 : n < k); });
        if (vueltas) gsap.fromTo(nodos.map(x => x.firstElementChild), { scale: 1 }, { scale: 1.25, duration: .2, stagger: .12, yoyo: true, repeat: 1 });
        else gsap.fromTo(nodos[k].firstElementChild, { scale: .7 }, { scale: 1, duration: .4, ease: 'back.out(2)' });
        if (marca) gsap.to(marca, { rotation: vueltas ? k * 360 : k * 360 / nodos.length, svgOrigin: '200 200', duration: vueltas ? 1.1 : .5, ease: 'power2.inOut' });
        $('[data-mover="-1"]', caja).disabled = k === 0;
        $('[data-mover="1"]', caja).disabled = k === paneles.length - 1;
        if (k === paneles.length - 1) lograr(caja, b);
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
                ['Dices qué aprendiste', v => palabras(v.que) >= 3],
                ['Explicas cómo lo aprendiste', v => palabras(v.como) >= 3],
                ['Nombras algo que vas a mejorar', v => palabras(v.mejora) >= 3]
            ],
            copia: v => `MI DIARIO DE APRENDIZAJE\n¿Qué aprendí? ${v.que}\n¿Cómo lo aprendí? ${v.como}\n¿Qué voy a mejorar? ${v.mejora}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Qué significa metacognición?',
          opciones: ['Memorizar sin razonar sobre lo aprendido.', 'Reflexionar sobre cómo se piensa y aprende.', 'Aplicar estrategias sin cuestionar resultados.', 'Repetir ejercicios mecánicamente.'], correcta: 1,
          bien: 'La metacognición es reflexionar sobre los propios procesos de pensamiento y aprendizaje.',
          mal: 'La metacognición no es repetir ni memorizar: es observar tu propio pensamiento.', objetivo: 'o1' },
        { pregunta: '¿Cuál ejemplo corresponde al conocimiento condicional?',
          opciones: ['Reconocer mis fortalezas y debilidades.', 'Conocer los pasos de un algoritmo.', 'Decidir usar mapas conceptuales para un tema complejo.', 'Memorizar fórmulas sin analizarlas.'], correcta: 2,
          bien: 'El conocimiento condicional implica saber cuándo y por qué aplicar una estrategia.',
          mal: 'Condicional es saber cuándo y por qué conviene una estrategia.', objetivo: 'o1' },
        { pregunta: '¿Qué se realiza en la fase de planificación?',
          opciones: ['Definir metas y elegir estrategias adecuadas.', 'Implementar directamente lo planificado.', 'Evaluar los resultados después de estudiar.', 'Evitar organizar el tiempo disponible.'], correcta: 0,
          bien: 'En la fase de planificación se definen metas y se seleccionan estrategias.',
          mal: 'Planificar ocurre antes de empezar a estudiar.', objetivo: 'o1' },
        { pregunta: '¿Qué estrategia fomenta la metacognición?',
          opciones: ['Estudiar sin reflexionar.', 'Memorizar listados extensos.', 'Seguir instrucciones sin adaptación.', 'Usar un diario de aprendizaje para registrar avances.'], correcta: 3,
          bien: 'Un diario de aprendizaje permite reflexionar sobre avances, errores y estrategias.',
          mal: 'Busca la opción que te hace mirar cómo aprendes.', objetivo: 'o1' },
        { pregunta: '¿Por qué es esencial en la educación técnica profesional?',
          opciones: ['Porque permite memorizar códigos sin analizarlos.', 'Porque facilita la adaptación continua a nuevas tecnologías.', 'Porque evita la práctica autónoma.', 'Porque elimina la necesidad de reflexionar.'], correcta: 1,
          bien: 'La metacognición ayuda a adaptarse a nuevas tecnologías y a resolver problemas autónomamente.',
          mal: 'Piensa en lo rápido que cambian las herramientas de tu área.', objetivo: 'o1' },
        { pregunta: '¿Qué aspecto pertenece a la autorregulación del aprendizaje?',
          opciones: ['Repetir tareas de memoria sin análisis.', 'Confiar solo en instrucciones externas.', 'Monitorear el progreso y ajustar estrategias.', 'Evitar establecer objetivos.'], correcta: 2,
          bien: 'La autorregulación incluye supervisar y ajustar estrategias mientras se aprende.',
          mal: 'Autorregularse es tomar el control mientras aprendes.', objetivo: 'o1' },
        { pregunta: '¿Qué se hace en la fase de autorreflexión de la autorregulación?',
          opciones: ['Analizar resultados y proponer mejoras.', 'Evitar revisar errores.', 'Definir las metas y escoger las estrategias antes de estudiar.', 'Memorizar únicamente lo visto en clase.'], correcta: 0,
          bien: 'La autorreflexión consiste en valorar si las metas se cumplieron y cómo mejorar.',
          mal: 'Ocurre al terminar: se mira el resultado para mejorar.', objetivo: 'o1' },
        { pregunta: '¿Qué ejemplo representa conocimiento declarativo?',
          opciones: ['Saber cuándo aplicar una fórmula.', 'Elegir estrategias según el contexto.', 'Regular la concentración durante el estudio.', 'Recordar la definición de un concepto.'], correcta: 3,
          bien: 'El conocimiento declarativo implica saber qué son las cosas (conceptos, definiciones).',
          mal: 'Declarativo es saber qué es algo.', objetivo: 'o1' },
        { pregunta: '¿Cuál factor personal favorece la autorregulación?',
          opciones: ['Evitar reflexionar sobre errores.', 'Seguir instrucciones sin cuestionar.', 'Tener motivación y establecer objetivos.', 'Rechazar nuevas estrategias.'], correcta: 2,
          bien: 'La motivación es un factor clave para la autorregulación, pues impulsa a mantener metas.',
          mal: 'Busca la opción que te impulsa a seguir una meta.', objetivo: 'o1' },
        { pregunta: '¿Cuáles son los componentes principales de la metacognición?',
          opciones: ['Conocimiento y regulación.', 'Memorización y repetición.', 'Planificación y buena memoria.', 'Ensayo y error sin reflexión.'], correcta: 0,
          bien: 'La metacognición se divide en conocimiento (saber sobre procesos cognitivos) y regulación (controlarlos).',
          mal: 'Una parte es saber sobre cómo aprendes y la otra es controlarlo.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
        if (d.elige !== undefined) return elegir(b);
        if (d.mover !== undefined) return mover(b);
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
            mensajes: { alto: '¡Excelente! Sabes mirar cómo aprendes y ajustar el rumbo.' }
        }
    });
})();
