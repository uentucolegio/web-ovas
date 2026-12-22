/* =========================================================
   OVA Evaluación de la fiabilidad de las fuentes de información · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí van las piezas interactivas y las preguntas de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const CLAVE = 'ova-aprendizaje-autonomo-tecnico-u3t3-v1';
    const ova = OVA.crear({
        clave: 'ova-aprendizaje-autonomo-tecnico-u3t3-v1',
        xpMax: 150,
        descubrimientos: ['pagina', 'objetividad', 'tres', 'contrasta', 'etica'],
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
                ['Está la fuente', v => palabras(v.fuente) >= 1],
                ['Valoraste los siete criterios', v => ['autoridad','actualidad','evidencia','objetividad','relevancia','cobertura','profundidad'].every(k => v[k])],
                ['Hay una decisión con su razón', v => palabras(v.decision) >= 4]
            ],
            copia: v => `FICHA DE VERIFICACIÓN\nFuente: ${v.fuente}\nAutoridad: ${v.autoridad}\nActualidad: ${v.actualidad}\nEvidencia: ${v.evidencia}\nObjetividad: ${v.objetividad}\nRelevancia: ${v.relevancia}\nCobertura: ${v.cobertura}\nProfundidad: ${v.profundidad}\nDecisión: ${v.decision}`
        }
    };

    /* Evaluación: cada pregunta dice qué objetivo mide */
    const QUIZ = [
        { pregunta: 'La fuente A la escribe un ingeniero con afiliación universitaria (2025), con citas verificables y lenguaje neutral. La fuente B es anónima (2026), sin referencias y dice «la mejor solución del mundo». Para sustentar un informe técnico, ¿qué conviene?',
          opciones: ['Elegir la fuente B porque es más reciente.', 'Elegir la fuente A porque presenta mayor fiabilidad global.', 'Usar ambas sin evaluarlas porque tratan el mismo tema.', 'Preferir la fuente B porque usa afirmaciones más contundentes.'], correcta: 1,
          bien: '¡Bien! Autor, evidencia y objetividad pesan más que un año de diferencia.',
          mal: 'Compara todos los criterios, no solo la fecha.', objetivo: 'o1' },
        { pregunta: 'Un equipo elige tutorial para una librería: el tutorial X es un blog de 2019 sobre la versión 2.0, con ejemplos completos; la documentación Y es oficial, de 2026, sobre la versión 5.1, resumida. ¿Qué análisis es más adecuado?',
          opciones: ['Elegir el tutorial X porque tiene más ejemplos, sin considerar la versión.', 'Elegir la documentación Y porque la actualidad es crítica en un entorno tecnológico cambiante.', 'Descartar la documentación Y por ser resumida y usar solo el blog.', 'Usar solo la fuente más antigua porque ha sido consultada más veces.'], correcta: 1,
          bien: '¡Correcto! De la versión 2.0 a la 5.1 muchas cosas pudieron cambiar.',
          mal: 'Fíjate en las versiones.', objetivo: 'o1' },
        { pregunta: 'Una fuente obtiene: autoridad 90 %, actualidad 85 %, evidencia 30 %, objetividad 75 % y relevancia 92 %. ¿Qué conclusión es más razonable?',
          opciones: ['Puede usarse sin reservas porque autoridad y relevancia son altas.', 'Debe descartarse solo porque no alcanza 100 % en objetividad.', 'La baja evidencia obliga a verificar los datos antes de usarla como sustento principal.', 'La actualidad por sí sola garantiza la fiabilidad completa.'], correcta: 2,
          bien: '¡Bien! Lo débil es la evidencia: hay que confirmarla.',
          mal: 'Busca el valor más bajo.', objetivo: 'o1' },
        { pregunta: 'Texto 1: «Esta herramienta revolucionaria eliminará todos los problemas de seguridad. Si no la usas, tu proyecto fracasará.» Texto 2: «La herramienta mejora ciertos procesos de seguridad en contextos específicos, aunque su efectividad depende del tipo de implementación.» ¿Qué opción interpreta mejor la objetividad?',
          opciones: ['El texto 1 es más objetivo porque usa afirmaciones firmes.', 'El texto 2 es más objetivo porque presenta una afirmación matizada y contextualizada.', 'Ambos son igual de objetivos porque hablan de la misma herramienta.', 'Ninguno puede evaluarse porque la objetividad depende solo de la fecha.'], correcta: 1,
          bien: '¡Correcto! Reconoce límites y no exagera.',
          mal: 'Fíjate en el tono de cada texto.', objetivo: 'o1' },
        { pregunta: 'Una estudiante investiga accesibilidad digital en plataformas educativas. Tiene: A, un artículo revisado por pares sobre accesibilidad en educación virtual; B, un blog reciente sobre tendencias generales en diseño web; C, un video motivacional sin referencias; D, un manual sobre redes. Si la prioridad es la relevancia, ¿cuál elige primero?',
          opciones: ['La fuente A, porque se ajusta directamente al problema investigado.', 'La fuente B, porque es reciente aunque trate otro enfoque.', 'La fuente C, porque el formato en video siempre es más claro.', 'La fuente D, porque todo manual técnico es automáticamente relevante.'], correcta: 0,
          bien: '¡Bien! Responde justo a la pregunta.',
          mal: '¿Cuál trata exactamente el tema?', objetivo: 'o1' },
        { pregunta: 'Un blog afirma un dato técnico sin citar fuentes. ¿Qué haces antes de usarlo en tu informe?',
          opciones: ['Lo uso: si está publicado, es cierto.', 'Lo contrasto con la documentación oficial y otra fuente independiente.', 'Lo copio y le cambio algunas palabras.', 'Lo descarto sin revisarlo.'], correcta: 1,
          bien: '¡Correcto! Contrastar confirma o desmiente el dato.',
          mal: 'No se trata de creer ni de descartar sin mirar.', objetivo: 'o1' },
        { pregunta: 'Explicas con tus palabras la idea de un artículo en tu trabajo. ¿Qué es lo ético?',
          opciones: ['No citar, porque cambiaste las palabras.', 'Poner la referencia del autor, porque la idea sigue siendo suya.', 'Copiarla igual, entre comillas, sin autor.', 'Decir que la idea es tuya.'], correcta: 1,
          bien: '¡Bien! Parafrasear también exige reconocer al autor.',
          mal: '¿De quién es la idea?', objetivo: 'o1' }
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
        if (d.llave !== undefined) return conmutar(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        alIniciar: () => { montarTalleres(); },
        quiz: {
            preguntas: QUIZ, mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Sabes cuándo confiar en una fuente.' }
        }
    });
})();
