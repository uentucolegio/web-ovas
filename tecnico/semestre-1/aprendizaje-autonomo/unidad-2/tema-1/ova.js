/* =========================================================
   OVA Pensamiento crítico y reflexivo · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u2t1-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u2t1-v1',
        xpMax: 150,
        descubrimientos: ['pasos', 'rasgos', 'preguntas', 'dos', 'estudio'],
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
                ['La decisión está escrita', v => palabras(v.decision) >= 3],
                ['Hay una primera razón', v => palabras(v.razon1) >= 3],
                ['Hay una segunda razón, distinta', v => palabras(v.razon2) >= 3 && v.razon1.toLowerCase() !== v.razon2.toLowerCase()],
                ['Hay un argumento en contra', v => palabras(v.contra) >= 3]
            ],
            copia: v => `MI DECISIÓN\nDecisión: ${v.decision}\nRazón 1: ${v.razon1}\nRazón 2: ${v.razon2}\nEn contra: ${v.contra}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Qué es el pensamiento crítico?',
          opciones: ['Una técnica para memorizar grandes cantidades de datos rápidamente.', 'La capacidad de analizar, evaluar y cuestionar la información y las ideas de manera lógica y razonada.', 'Un método para repetir lo que dice la mayoría sin cuestionarlo.', 'Un estilo de aprendizaje basado únicamente en la intuición.'], correcta: 1,
          bien: 'El pensamiento crítico es la capacidad de analizar, evaluar y cuestionar información e ideas de forma lógica y razonada, no solo memorizar.',
          mal: 'Pensar con criterio es analizar y cuestionar, no repetir.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes pares corresponde a características del pensamiento crítico?',
          opciones: ['Claridad y precisión.', 'Memorización y rapidez.', 'Conformismo y dogmatismo.', 'Pasividad y aceptación.'], correcta: 0,
          bien: 'Claridad y precisión son rasgos del pensamiento crítico: formular ideas comprensibles y basarlas en información exacta.',
          mal: 'Busca rasgos de un buen razonamiento.', objetivo: 'o1' },
        { pregunta: '¿En qué se diferencia principalmente el pensamiento crítico del pensamiento reflexivo?',
          opciones: ['El pensamiento crítico es emocional; el reflexivo es siempre lógico.', 'No hay diferencia: ambos son exactamente iguales.', 'El pensamiento crítico evalúa información externa; el reflexivo examina las propias ideas y procesos.', 'El pensamiento reflexivo busca respuestas rápidas; el crítico busca ignorarlas.'], correcta: 2,
          bien: 'El pensamiento crítico analiza información y argumentos externos; el pensamiento reflexivo examina las propias ideas, acciones y aprendizajes.',
          mal: 'Uno mira la información; el otro, tus propias ideas.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes NO es una práctica del pensamiento crítico?',
          opciones: ['Analizar la evidencia antes de aceptar una afirmación.', 'Formular preguntas que profundicen en el tema.', 'Comparar diferentes fuentes para contrastar información.', 'Aceptar sin cuestionar lo que dice la figura de autoridad.'], correcta: 3,
          bien: 'Depender totalmente de la autoridad (sin cuestionarla) no es una característica del pensamiento crítico, que fomenta la autonomía intelectual.',
          mal: 'Busca la acción en la que nadie pregunta nada.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas estrategias ayuda más directamente a practicar el pensamiento crítico?',
          opciones: ['Formular preguntas poderosas sobre lo que se estudia.', 'Memorizar definiciones sin relacionarlas.', 'Repetir en voz alta lo que dicen los libros sin analizar.', 'Evitar discutir ideas para no generar conflicto.'], correcta: 0,
          bien: 'Formular preguntas poderosas (qué, por qué, cómo, qué pasa si...) es una estrategia central para activar el pensamiento crítico.',
          mal: 'Las preguntas activan el pensamiento; repetir, no.', objetivo: 'o1' },
        { pregunta: '¿Qué debes revisar primero para evaluar la credibilidad de una fuente informativa?',
          opciones: ['Cuántas veces se ha compartido el artículo.', 'Si el autor tiene muchos seguidores en redes sociales.', 'Quién es el autor, la fecha y las evidencias citadas.', 'Si la página se ve bien diseñada.'], correcta: 2,
          bien: 'Evaluar la credibilidad de las fuentes (autor, fecha, evidencia) es una práctica de pensamiento crítico esencial para evitar información incorrecta.',
          mal: 'Lo que importa es quién lo dice, cuándo y con qué pruebas.', objetivo: 'o1' },
        { pregunta: '¿Cuál es un beneficio directo del pensamiento crítico en el aprendizaje autónomo?',
          opciones: ['Evitar evaluar alternativas y seleccionar la primera opción.', 'Tomar decisiones informadas basadas en evidencias y análisis.', 'Depender únicamente de opiniones de internet sin verificar.', 'Ignorar el contexto en la toma de decisiones.'], correcta: 1,
          bien: 'El pensamiento crítico facilita la toma de decisiones informadas, porque permite evaluar opciones con evidencias y argumentos sólidos.',
          mal: 'Un beneficio es decidir con mejores razones.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas acciones es un ejemplo claro de pensamiento crítico aplicado por un estudiante?',
          opciones: ['Copiar un texto sin entenderlo para entregarlo rápido.', 'Repetir exactamente lo que dice la primera página que aparece en el buscador.', 'Comparar varias fuentes, evaluar evidencias y justificar la elección metodológica en un proyecto.', 'Evitar preguntar dudas para no parecer inseguro.'], correcta: 2,
          bien: 'Un ejemplo de pensamiento crítico en práctica es desarrollar un proyecto personal donde se investigan fuentes, se elige metodología y se justifican las decisiones tomadas.',
          mal: 'Busca a quien compara, evalúa y justifica.', objetivo: 'o1' },
        { pregunta: 'Si en un debate alguien dice “No escuches a ese autor, es cobarde y no sabe de lo que habla”, ¿qué error lógico presenta?',
          opciones: ['Una prueba empírica.', 'Una falacia ad hominem (atacar a la persona en vez del argumento).', 'Una evidencia válida y bien fundada.', 'Un argumento lógico y objetivo.'], correcta: 1,
          bien: 'Identificar una falacia ad hominem (ataque a la persona en lugar del argumento) es una habilidad de pensamiento crítico para detectar razonamientos inválidos.',
          mal: 'Fíjate: se ataca a la persona, no a su idea.', objetivo: 'o1' },
        { pregunta: 'Después de ver un video sobre pensamiento crítico, la mejor acción para reforzar el aprendizaje es:',
          opciones: ['Formular preguntas sobre el contenido, resumir las ideas principales y aplicar una estrategia práctica.', 'Guardar el video y no volver a verlo ni reflexionar sobre él.', 'Compartir el enlace sin entender ni comentar lo visto.', 'Creer que con ver el video una vez ya se domina el pensamiento crítico.'], correcta: 0,
          bien: 'Después de ver material sobre pensamiento crítico conviene reflexionar, formular preguntas y aplicar lo aprendido.',
          mal: 'Reforzar es hacer algo con lo que viste.', objetivo: 'o1' }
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
            mensajes: { alto: '¡Excelente! Piensas con criterio y con razones.' }
        }
    });
})();
