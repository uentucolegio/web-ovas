/* =========================================================
   OVA Autoevaluación y mejora continua · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u2t4-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u2t4-v1',
        xpMax: 150,
        descubrimientos: ['pasos', 'ciclo', 'herramientas', 'actitud', 'salidas'],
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
                ['Dices qué quieres mejorar', v => palabras(v.que) >= 2],
                ['Hay una acción concreta', v => palabras(v.como) >= 3],
                ['Hay un plazo', v => /\d|semana|quincena|mes|trimestre|semestre|año|d[ií]a|hora|tarde|noche|clase|entrega|vacaciones|fin de|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|hoy|mañana|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre/i.test(v.cuando)],
                ['Dices cómo lo vas a comprobar', v => palabras(v.prueba) >= 3]
            ],
            copia: v => `MI PLAN DE ACCIÓN\nQué quiero mejorar: ${v.que}\nQué voy a hacer: ${v.como}\nCuándo: ${v.cuando}\nCómo lo compruebo: ${v.prueba}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Verdadero o falso? La autoevaluación es una evaluación realizada por un docente externo.',
          opciones: ['Verdadero', 'Falso'], correcta: 1,
          bien: '¡Bien! «Auto» quiere decir que la haces tú.',
          mal: 'Fíjate en lo que significa «auto».', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes aspectos NO forma parte del proceso de autoevaluación?',
          opciones: ['Reconocer aciertos y errores', 'Comparar lo logrado con lo esperado', 'Depender exclusivamente de la opinión del docente', 'Plantearse acciones para mejorar'], correcta: 2,
          bien: '¡Correcto! La opinión del docente ayuda, pero aquí quien se mira eres tú.',
          mal: 'Busca la opción en la que tú no participas.', objetivo: 'o1' },
        { pregunta: '¿Qué es la metacognición?',
          opciones: ['Memorizar los contenidos antes de una prueba', 'Pensar sobre cómo piensas y aprendes', 'Evaluar el trabajo de un compañero', 'Estudiar más horas cada semana'], correcta: 1,
          bien: '¡Bien! Es observar tu propio pensamiento para ajustarlo.',
          mal: 'La clave es mirar tu propio proceso.', objetivo: 'o1' },
        { pregunta: '¿Verdadero o falso? La autoevaluación solo es útil en exámenes escritos.',
          opciones: ['Verdadero', 'Falso'], correcta: 1,
          bien: '¡Correcto! Sirve para proyectos, exposiciones, código y hábitos.',
          mal: 'Valeria la usó en sus ejercicios de programación.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas herramientas ayuda a una autoevaluación más objetiva?',
          opciones: ['Rúbrica de desempeño', 'Opiniones sin criterio', 'Copiar la evaluación de otro estudiante'], correcta: 0,
          bien: '¡Bien! Los criterios te ayudan a no juzgar por impresión.',
          mal: 'Ser objetivo exige criterios.', objetivo: 'o1' },
        { pregunta: 'En la mejora continua, la autoevaluación conduce a:',
          opciones: ['Conformismo', 'Repetir errores', 'Establecer nuevas metas'], correcta: 2,
          bien: '¡Correcto! Lo que descubres se convierte en la siguiente meta.',
          mal: 'Mejorar es avanzar, no quedarse igual.', objetivo: 'o1' },
        { pregunta: '¿Verdadero o falso? Debemos ser muy exigentes y no aceptar fallas en la autoevaluación.',
          opciones: ['Verdadero', 'Falso'], correcta: 1,
          bien: '¡Bien! Las fallas se reconocen: son la materia prima para mejorar.',
          mal: 'Si no aceptas una falla, no la puedes corregir.', objetivo: 'o1' },
        { pregunta: '¿Cuál es una actitud importante ante la autoevaluación para que sea efectiva?',
          opciones: ['Negar los errores', 'Ser deshonesto', 'Tener humildad y responsabilidad'], correcta: 2,
          bien: '¡Correcto! Aceptas el error y te haces cargo.',
          mal: 'Busca la actitud que permite ver y corregir.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estos es un plan de acción completo?',
          opciones: ['«Voy a mejorar en programación».', '«Haré cinco pruebas a cada página, durante tres semanas, y contaré los errores que me devuelven».', '«Durante tres semanas me esforzaré más».', '«Contaré mis errores».'], correcta: 1,
          bien: '¡Bien! Dice qué harás, hasta cuándo y cómo lo vas a comprobar.',
          mal: 'Un plan completo dice qué, cuándo y cómo se comprueba.', objetivo: 'o1' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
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
            mensajes: { alto: '¡Excelente! Sabes mirarte con objetividad y actuar.' }
        }
    });
})();
