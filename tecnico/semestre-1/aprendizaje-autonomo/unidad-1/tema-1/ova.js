/* =========================================================
   OVA Concepto de aprendizaje autónomo · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u1t1-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u1t1-v1',
        xpMax: 160,
        descubrimientos: ['concepto', 'rasgos', 'hoy', 'fases', 'estrategias', 'roles'],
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

    /* Ordenar: se tocan los pasos en el orden correcto */
    function poner(b) {
        const caja = b.closest('[data-orden]'), id = caja.dataset.id, destino = $('[data-destino]', caja), turno = destino.children.length;
        if (+b.dataset.turno !== turno) { sacudir(b); return retro(id, false, pista(`Ese no es el paso ${turno + 1}. ${caja.dataset.pista}`)); }
        const li = document.createElement('li'); li.textContent = b.textContent; destino.appendChild(li); aparecer(li); b.disabled = true;
        const total = $$('[data-turno]', caja).length;
        if (turno + 1 === total) lograr(caja, b); else retro(id, true, bien(`Paso ${turno + 1} de ${total} en su lugar.`));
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
                ['La meta dice qué vas a lograr', v => palabras(v.meta) >= 3],
                ['Hay al menos un recurso', v => palabras(v.recurso) >= 1],
                ['El tiempo tiene un número', v => /\d/.test(v.tiempo)],
                ['Dices cómo lo vas a comprobar', v => palabras(v.prueba) >= 3]
            ],
            copia: v => `MI PLAN DE APRENDIZAJE\nMeta: ${v.meta}\nRecursos: ${v.recurso}\nTiempo: ${v.tiempo}\nCómo lo compruebo: ${v.prueba}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: '¿Cuál opción describe mejor el Aprendizaje Autónomo?',
          opciones: ['Un método donde el docente decide todos los contenidos, tiempos y evaluaciones, y el estudiante cumple cada paso en el orden indicado.', 'Un proceso en el que la persona asume la responsabilidad de su propio aprendizaje, desde el diagnóstico hasta la evaluación.', 'Un conjunto de tareas estandarizadas que se repiten de forma mecánica.', 'Un curso en línea sin necesidad de planificación personal.'], correcta: 1,
          bien: '¡Bien! La persona diagnostica, fija metas, elige estrategias y evalúa.',
          mal: 'Fíjate en quién asume la responsabilidad.', objetivo: 'o1' },
        { pregunta: '¿Qué enunciado refleja autogestión en el aprendizaje?',
          opciones: ['El estudiante planifica su agenda de estudio y selecciona recursos pertinentes.', 'El docente asigna horarios y materiales obligatorios para todos.', 'Se estudia solo cuando hay evaluaciones próximas.', 'Se evita modificar la planificación inicial aunque no funcione.'], correcta: 0,
          bien: '¡Correcto! Autogestión es organizar tiempo, espacio y recursos.',
          mal: 'La autogestión parte de las decisiones del propio estudiante.', objetivo: 'o2' },
        { pregunta: '¿Cuál de las siguientes NO es una característica del Aprendizaje Autónomo?',
          opciones: ['Motivación intrínseca.', 'Autorreflexión periódica.', 'Flexibilidad ante contextos y herramientas.', 'Dependencia total del docente para tomar decisiones.'], correcta: 3,
          bien: '¡Eso es! La responsabilidad recae sobre todo en quien aprende.',
          mal: 'Busca la opción en la que otra persona decide todo.', objetivo: 'o2' },
        { pregunta: '¿En qué fase se establecen metas claras, específicas y medibles?',
          opciones: ['Diagnóstico de necesidades.', 'Formulación de objetivos.', 'Ejecución.', 'Evaluación.'], correcta: 1,
          bien: '¡Bien! Es la segunda fase, después del diagnóstico.',
          mal: 'Primero se mira qué falta; después se escribe la meta.', objetivo: 'o4' },
        { pregunta: '¿Qué describe mejor la metacognición?',
          opciones: ['Memorizar gran cantidad de información y repetirla con exactitud en las pruebas.', 'Usar exclusivamente videos como recurso.', 'Reflexionar sobre el propio proceso de aprendizaje para mejorarlo.', 'Resolver ejercicios sin revisar errores.'], correcta: 2,
          bien: '¡Correcto! Es pensar en cómo aprendes para ajustar tus estrategias.',
          mal: 'La clave es reflexionar sobre cómo aprendes.', objetivo: 'o2' },
        { pregunta: '¿Cuál acción representa el rol del estudiante en el Aprendizaje Autónomo?',
          opciones: ['Tomar decisiones informadas sobre su proceso y buscar respuestas de manera crítica.', 'Esperar instrucciones para cada actividad y avanzar solo cuando el docente revise el paso anterior.', 'Limitarse a recibir contenidos sin intervenir.', 'Evitar comunidades de aprendizaje para concentrarse solo.'], correcta: 0,
          bien: '¡Sí! El estudiante es protagonista: decide, pregunta, indaga y aplica.',
          mal: 'El estudiante autónomo tiene un papel activo.', objetivo: 'o1' },
        { pregunta: '¿Qué función corresponde al docente como facilitador?',
          opciones: ['Imponer el mismo ritmo a todos sin excepciones.', 'Resolver todas las actividades por el estudiante.', 'Calificar únicamente con pruebas objetivas.', 'Orientar con recursos adecuados y brindar retroalimentación.'], correcta: 3,
          bien: '¡Bien! Orienta y comenta los avances, sin hacer el trabajo por ti.',
          mal: 'Facilitar es ayudar a avanzar, no imponer ni reemplazar.', objetivo: 'o1' },
        { pregunta: '¿Cuál es un beneficio directo del Aprendizaje Autónomo?',
          opciones: ['Disminución de la reflexión sobre el proceso.', 'Desarrollo de habilidades transferibles (autorregulación, planificación, etc.).', 'Eliminación de la necesidad de evaluar resultados.', 'Sustituir todo aprendizaje colaborativo por un estudio en el que nadie más opina.'], correcta: 1,
          bien: '¡Correcto! Planificar y regularte te sirve en cualquier materia o trabajo.',
          mal: 'Un beneficio te deja habilidades; las otras opciones te las quitan.', objetivo: 'o1' },
        { pregunta: '¿Por qué saber aprender por cuenta propia es hoy más necesario que antes?',
          opciones: ['Porque la virtualidad eliminó el estudio con otras personas.', 'Porque las empresas ya no valoran la formación.', 'Porque la tecnología y el trabajo cambian rápido y hay que actualizarse de forma continua.', 'Porque toda la información de internet es confiable.'], correcta: 2,
          bien: '¡Eso es! Lo que se usa hoy puede cambiar pronto, y hay que saber ponerse al día.',
          mal: 'Piensa en la velocidad con que cambian las herramientas y los trabajos.', objetivo: 'o3' },
        { pregunta: '¿Qué práctica ejemplifica Aprendizaje Autónomo en programación web?',
          opciones: ['Esperar a que el docente actualice el temario cada año.', 'Memorizar listados de funciones y de etiquetas, sin usarlas, para tenerlas listas en el próximo examen.', 'Desarrollar proyectos personales para aplicar nuevas tecnologías y documentación oficial.', 'Evitar comunidades como GitHub para no distraerse.'], correcta: 2,
          bien: '¡Bien! Los proyectos propios te hacen aplicar y actualizar lo que sabes.',
          mal: 'Busca la opción en la que la persona practica por decisión propia.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const d = b.dataset;
        if (d.carta !== undefined) return abrirCarta(b);
        if (d.elige !== undefined) return elegir(b);
        if (d.mover !== undefined) return mover(b);
        if (d.op !== undefined) return decidir(b);
        if (d.turno !== undefined) return poner(b);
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
            mensajes: { alto: '¡Excelente! Ya tienes claro cómo aprender por tu cuenta.' }
        }
    });
})();
