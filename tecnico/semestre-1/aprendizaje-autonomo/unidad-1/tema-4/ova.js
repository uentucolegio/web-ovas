/* =========================================================
   OVA Gestión de recursos para el aprendizaje · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u1t4-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u1t4-v1',
        xpMax: 150,
        descubrimientos: ['tipos', 'sirve', 'ordena', 'conviene', 'caja'],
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

    /* Filtro: resalta las tarjetas que sirven para lo que se elige */
    function filtrar(b) {
        const caja = b.closest('[data-filtro]');
        $$('[data-filtra]', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b))); b.classList.add('visto');
        const items = $$('[data-claves]', caja);
        items.forEach(x => { const va = x.dataset.claves.split(' ').includes(b.dataset.filtra); x.classList.toggle('va', va); x.classList.toggle('no', !va); });
        const van = items.filter(x => x.classList.contains('va')); gsap.fromTo(van, { scale: .94 }, { scale: 1, duration: .35, stagger: .05, ease: 'back.out(2)', clearProps: 'transform' });
        if ($$('[data-filtra].visto', caja).length >= +caja.dataset.filtro) lograr(caja, b);
        else retro(caja.dataset.id, true, `Te sirven: ${van.map(x => $('b', x).textContent).join(', ')}.`);
    }

    /* Qué se comprueba en cada taller y cómo queda el texto al copiarlo */
    const TALLERES = {
        m3: {
            reglas: [
                ['Hay un recurso físico', v => palabras(v.fisico) >= 3],
                ['Hay un recurso digital', v => palabras(v.digital) >= 3],
                ['Hay un recurso humano', v => palabras(v.humano) >= 3],
                ['Hay un recurso organizativo', v => palabras(v.organizativo) >= 3]
            ],
            copia: v => `MI CUADERNO DE RECURSOS\nFísico: ${v.fisico}\nDigital: ${v.digital}\nHumano: ${v.humano}\nOrganizativo: ${v.organizativo}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Qué significa la gestión de recursos para el aprendizaje?',
          opciones: ['Memorizar contenidos sin apoyo externo.', 'Identificar, organizar y utilizar estratégicamente los recursos disponibles para aprender.', 'Depender únicamente de los docentes para guiar el aprendizaje.', 'Usar solo materiales impresos y físicos.'], correcta: 1,
          bien: 'La gestión de recursos para el aprendizaje consiste en identificar, organizar y usar estratégicamente recursos físicos, digitales, humanos y organizativos.',
          mal: 'Gestionar es escoger y usar con un propósito, no depender ni memorizar.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes es un recurso físico?',
          opciones: ['Plataforma educativa en línea.', 'Tutor académico.', 'Libro de texto impreso.', 'Calendario académico digital.'], correcta: 2,
          bien: 'Los recursos físicos incluyen libros, manuales, artículos impresos, equipos y materiales necesarios para actividades académicas.',
          mal: 'Un recurso físico se puede tocar.', objetivo: 'o1' },
        { pregunta: '¿Cuál es un ejemplo de recurso digital para el aprendizaje?',
          opciones: ['Biblioteca virtual de la universidad.', 'Un grupo de estudio con compañeros.', 'Una agenda física de tareas.', 'Una herramienta de laboratorio presencial.'], correcta: 0,
          bien: 'Los recursos digitales incluyen plataformas educativas, bibliotecas virtuales, MOOCs, software y aplicaciones para el aprendizaje.',
          mal: 'Lo digital se usa a través de una pantalla.', objetivo: 'o1' },
        { pregunta: '¿Qué se considera un recurso humano en el aprendizaje?',
          opciones: ['Una aplicación de notas.', 'Un libro impreso.', 'Una plataforma MOOC.', 'Un tutor o experto académico.'], correcta: 3,
          bien: 'Los recursos humanos incluyen tutores, docentes, compañeros y comunidades que brindan apoyo y retroalimentación.',
          mal: 'Un recurso humano es una persona.', objetivo: 'o1' },
        { pregunta: '¿Qué es un recurso organizativo?',
          opciones: ['Un podcast educativo.', 'Un calendario académico estructurado.', 'Un libro de referencia.', 'Una comunidad de aprendizaje en línea.'], correcta: 1,
          bien: 'Los recursos organizativos incluyen calendarios, planes de estudio, horarios y herramientas para planificar tareas.',
          mal: 'Lo organizativo sirve para planear.', objetivo: 'o1' },
        { pregunta: '¿Qué implica la evaluación crítica de los recursos?',
          opciones: ['Guardar todos los materiales sin analizarlos.', 'Escoger recursos al azar.', 'Analizar su calidad, relevancia y actualidad.', 'Utilizar solo los recursos recomendados por un docente.'], correcta: 2,
          bien: 'Seleccionar críticamente los recursos implica evaluar su calidad, actualidad y relevancia frente a los objetivos de estudio.',
          mal: 'Evaluar es analizar antes de usar.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes es una estrategia de organización eficiente de recursos?',
          opciones: ['Clasificar materiales en carpetas digitales y usar etiquetas.', 'Acumular todos los archivos en una sola carpeta.', 'Evitar el uso de herramientas digitales.', 'Guardar recursos sin nombres específicos.'], correcta: 0,
          bien: 'La organización eficiente de recursos implica clasificarlos y almacenarlos de forma clara para acceder fácilmente cuando se necesiten.',
          mal: 'Organizar es poder encontrar las cosas después.', objetivo: 'o1' },
        { pregunta: '¿Qué acción corresponde a la optimización del tiempo y recursos?',
          opciones: ['Estudiar sin plan previo.', 'Usar solo recursos improvisados.', 'Dedicar tiempo solo a las materias favoritas.', 'Crear un cronograma con tiempos asignados y prioridades.'], correcta: 3,
          bien: 'Optimizar tiempo y recursos incluye elaborar cronogramas, listas priorizadas y una adecuada asignación de tiempos de estudio.',
          mal: 'Optimizar es planear con prioridades.', objetivo: 'o1' },
        { pregunta: '¿Qué ventaja ofrece el uso estratégico de recursos digitales?',
          opciones: ['Limitar el acceso a la información disponible.', 'Acceder a información actualizada y materiales interactivos.', 'Sustituir totalmente la interacción con docentes.', 'Evitar tutoriales y videos educativos.'], correcta: 1,
          bien: 'El uso estratégico de recursos digitales permite acceder a información actualizada, tutoriales, videos y actividades interactivas.',
          mal: 'Piensa en lo que ganas al usar bien lo digital.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el beneficio de participar en redes colaborativas de aprendizaje?',
          opciones: ['Compartir recursos y experiencias en un entorno de colaboración.', 'Aislarse del trabajo en equipo.', 'Sustituir los planes organizativos individuales.', 'Evitar la retroalimentación de otros estudiantes.'], correcta: 0,
          bien: 'Participar en redes colaborativas permite compartir experiencias, recursos y fomentar el aprendizaje autónomo y cooperativo.',
          mal: 'En una red se comparte y se recibe.', objetivo: 'o1' }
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
        if (d.filtra !== undefined) return filtrar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        alIniciar: () => { montarTalleres(); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Sabes elegir y ordenar lo que te ayuda a aprender.' }
        }
    });
})();
