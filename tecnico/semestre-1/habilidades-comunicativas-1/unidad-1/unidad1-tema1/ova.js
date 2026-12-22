/* =========================================================
   OVA «Técnicas de redacción clara y concisa» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u1t1-redaccion-v1',
        xpMax: 140,
        descubrimientos: ['clara', 'caracteristicas', 'tacha', 'tecnicas', 'conectores', 'signos'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, MOVIL, mezclar } = ova;
    const ACCIONES = {};        // botones con data-accion
    const CLICS = [];           // cada pieza revisa si el clic es suyo

    /* ---------- Teclado ----------
       Reveal usa el espacio y las flechas para pasar de lámina. Dentro de un
       botón o de una lista deben servir para el botón o la lista. */
    $('.slides').addEventListener('keydown', e => {
        if (e.target.closest('select') || (e.key === ' ' && e.target.closest('button'))) e.stopPropagation();
    });

    /* ---------- Comprobación: el descubrimiento llega al responder bien ----------
       Al terminar de explorar aparece una pregunta en [data-comprueba="id"].
       La primera opción de cada lista es la correcta; en pantalla salen mezcladas. */
    const COMPRUEBA = {
        'clara': {
            p: '«Subir para arriba» se entiende, pero repite una idea. ¿Qué le falta?',
            o: ['Ser concisa', 'Ser clara', 'Tener más palabras'],
            bien: 'Se entiende, pero le sobra «para arriba».',
            mal: 'Fíjate: el mensaje se entiende, el problema es que sobran palabras.'
        },
        'caracteristicas': {
            p: '«Se vende cama para niño de madera.» ¿Qué característica falla?',
            o: ['Sin ambigüedad', 'Buena ortografía', 'Pocas palabras'],
            bien: 'No se sabe si la cama o el niño es de madera. Mejor: «Se vende cama de madera para niño».',
            mal: 'Lee la frase dos veces: ¿qué es de madera?'
        },
        'tecnicas': {
            p: '«En la reunión se dijeron varias cosas.» ¿Qué técnica la mejora más?',
            o: ['Elegir palabras precisas', 'Usar oraciones más cortas', 'Agregar conectores'],
            bien: '«Varias cosas» no dice nada: hay que nombrar lo que se dijo.',
            mal: 'La frase ya es corta. Busca la expresión que no dice nada concreto.'
        },
        'signos': {
            p: '¿Cuál oración está bien puntuada?',
            o: ['Traje tres frutas: mango, piña y patilla.', 'Traje: mango, piña y patilla.', 'Traje mango piña y patilla.'],
            bien: '«Tres frutas» anticipa la lista, por eso van los dos puntos, y la coma separa los elementos.',
            mal: 'Los dos puntos necesitan una palabra que anticipe la lista, y los elementos se separan con coma.'
        }
    };
    function comprobar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (caja.childElementCount || ova.estado.descubrimientos[id]) return;
        caja.classList.add('m3-caso');
        caja.closest('section').classList.add('comprobando');
        caja.innerHTML = `<p><b>Comprueba:</b> ${c.p}</p><div></div><p class="retro" aria-live="polite"></p>`;
        const aviso = $('.retro', caja);
        ova.mezclar(c.o).forEach(texto => {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = texto;
            b.addEventListener('keydown', e => { if (e.key === ' ') e.stopPropagation(); });
            b.addEventListener('click', () => {
                if (caja.classList.contains('resuelto')) return;
                const ok = texto === c.o[0];
                $$('button', caja).forEach(x => x.classList.remove('mal'));
                b.classList.add(ok ? 'ok' : 'mal');
                aviso.className = 'retro ' + (ok ? 'ok' : 'mal');
                aviso.textContent = ok ? `¡Correcto! ${texto.replace(/\.$/, '')}. ${c.bien}` : `Todavía no. ${c.mal} Inténtalo otra vez.`;
                if (!ok) return;
                descubrir(id, b);
                caja.classList.add('resuelto');
                caja.closest('section').classList.remove('comprobando');
                aviso.tabIndex = -1; aviso.focus({ preventScroll: true });
            });
            $('div', caja).appendChild(b);
        });
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .45, clearProps: 'transform,opacity' });
    }

    /* ---------- Botones que muestran su ficha ---------- */
    CLICS.push(b => {
        if (b.dataset.ver === undefined) return false;
        const grupo = b.closest('[data-explora]');
        $$('[data-ver]', grupo).forEach(x => { x.classList.toggle('activa', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        b.classList.add('vista');
        const panel = $(`[data-panel="${b.dataset.ver}"]`, grupo);
        $$('[data-panel]', grupo).forEach(p => p.classList.toggle('visible', p === panel));
        gsap.fromTo(panel, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .35, clearProps: 'transform,opacity' });
        if (MOVIL) panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        if (!$('[data-ver]:not(.vista)', grupo)) comprobar(grupo.dataset.explora);
        return true;
    });

    /* ---------- Pista al fallar en las misiones por casos (el motor ya corrigió) ---------- */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] .m3-caso button.mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista;
        if (pista) retro(b.closest('[data-mision-casos]').dataset.misionCasos, false, pista);
    });

    /* ---------- Frases con espacios para completar ---------- */
    ACCIONES.comprobar = b => {
        const caja = b.closest('[data-completar]'), id = caja.dataset.completar, listas = $$('.hueco-sel', caja);
        const vacios = listas.filter(s => !s.value).length;
        listas.forEach(s => s.classList.remove('ok', 'mal'));
        if (vacios) return retro(id, false, `${vacios === 1 ? 'Falta 1 espacio' : `Faltan ${vacios} espacios`} por llenar.`);
        const mal = listas.filter(s => {
            // En un par, las dos palabras valen en cualquier orden, pero no repetidas
            const repetida = s.dataset.par && listas.some(x => x !== s && x.dataset.par === s.dataset.par && x.value === s.value);
            const ok = s.dataset.ok.split('|').includes(s.value) && !repetida;
            s.classList.add(ok ? 'ok' : 'mal');
            return !ok;
        });
        if (mal.length) return retro(id, false, mal[0].closest('.frase').dataset.pista || 'Revisa los espacios marcados en rojo.');
        if (!caja.dataset.mision) { retro(id, true, caja.dataset.fin); return descubrir(id, b); }
        const nueva = completarMision(caja.dataset.mision, caja.dataset.insignia, +caja.dataset.puntos, b);
        retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
    };

    /* ---------- Tacha lo que sobra ---------- */
    const contar = t => t.trim().split(/\s+/).length;
    const contarFrase = caja => { $('[data-cuenta]', caja).textContent = $$('[data-sobra]:not(.tachada)', caja).reduce((n, x) => n + contar(x.textContent), 0); };
    $$('[data-tacha]').forEach(contarFrase);
    CLICS.push(b => {
        if (b.dataset.sobra === undefined) return false;
        const caja = b.closest('[data-tacha]');
        if (b.classList.contains('tachada')) return true;
        if (b.dataset.sobra === 'no') {
            gsap.fromTo(b, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            retro('tacha', false, `«${b.textContent}» hace falta: sin eso cambia el mensaje.`);
            return true;
        }
        b.classList.add('tachada'); b.setAttribute('aria-label', b.textContent + ' (tachado)');
        contarFrase(caja);
        if (!$('[data-sobra="si"]:not(.tachada)', caja)) {
            caja.classList.add('lista');
            $('[data-limpia]', caja).textContent = '· ' + caja.dataset.tacha;
        }
        const listas = $$('[data-tacha].lista').length;
        if (listas === $$('[data-tacha]').length) { retro('tacha', true, '¡Listo! Las dos frases dicen lo mismo con menos palabras.'); descubrir('tacha', b); }
        else retro('tacha', true, `Bien: «${b.textContent}» no aportaba nada.`);
        return true;
    });

    /* ---------- Misión 2: armar la oración mejorada ---------- */
    const ORACIONES = [
        {
            original: 'En el mundo actual de hoy en día, es muy importante que tengamos en cuenta el hecho de que la redacción clara es fundamental.',
            validas: ['La redacción clara es fundamental'],
            sobran: ['En el mundo actual', 'de hoy en día', 'el hecho de que', 'muy importante', 'tengamos en cuenta']
        },
        {
            original: 'A pesar del hecho de que el estudiante realizó el trabajo, el mismo no fue entregado a tiempo por parte de él.',
            validas: ['Aunque el estudiante realizó el trabajo, no lo entregó a tiempo'],
            sobran: ['A pesar del hecho de que', 'el mismo', 'por parte de él']
        },
        {
            original: 'En mi opinión personal, creo que pienso que la tecnología moderna de hoy en día es muy útil y beneficiosa.',
            validas: ['La tecnología moderna es útil y beneficiosa', 'La tecnología moderna es beneficiosa y útil'],
            sobran: ['En mi opinión personal', 'creo que', 'pienso que', 'de hoy en día']
        }
    ];
    const armar = { k: 0, lista: false, puestas: [] };
    const palabra = (texto, n) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'palabra'; b.textContent = texto; b.dataset.palabraArmar = n;
        return b;
    };
    function armarCargar() {
        const o = ORACIONES[armar.k];
        armar.lista = false; armar.puestas = [];
        armar.banco = mezclar([...o.validas[0].split(' '), ...o.sobran]);
        $('[data-armar-numero]').textContent = `Oración ${armar.k + 1} de ${ORACIONES.length}`;
        $('[data-armar-original]').textContent = `«${o.original}»`;
        $('[data-armar-banco]').replaceChildren(...armar.banco.map(palabra));
        $('[data-accion="armarRevisar"]').lastChild.textContent = ' Comprobar';
        armarPintar();
    }
    function armarPintar() {
        const linea = $('[data-armar-linea]');
        linea.replaceChildren(...armar.puestas.map(n => palabra(armar.banco[n], n)));
        if (!armar.puestas.length) linea.textContent = 'Toca las palabras de abajo para armar tu oración.';
        $$('[data-armar-banco] .palabra').forEach((b, n) => { b.disabled = armar.puestas.includes(n); });
    }
    CLICS.push(b => {
        if (b.dataset.palabraArmar === undefined) return false;
        if (armar.lista) return true;
        const n = +b.dataset.palabraArmar;
        if (armar.puestas.includes(n)) armar.puestas = armar.puestas.filter(x => x !== n);
        else armar.puestas.push(n);
        armarPintar();
        return true;
    });
    ACCIONES.armarReiniciar = () => { armarCargar(); const r = $('[data-retro="m2"]'); r.className = 'retro'; r.textContent = ''; };
    ACCIONES.armarRevisar = b => {
        const o = ORACIONES[armar.k];
        if (armar.lista) { armar.k = (armar.k + 1) % ORACIONES.length; return ACCIONES.armarReiniciar(); }
        const puestas = armar.puestas.map(n => armar.banco[n]);
        if (!puestas.length) return retro('m2', false, 'Todavía no has puesto palabras.');
        if (!o.validas.includes(puestas.join(' '))) {
            if (puestas.some(p => o.sobran.includes(p))) return retro('m2', false, 'Sobra al menos una expresión: busca la que no aporta nada.');
            if (puestas.length < o.validas[0].split(' ').length) return retro('m2', false, 'Vas bien, pero todavía faltan palabras.');
            return retro('m2', false, 'Tienes las palabras necesarias. Revisa el orden.');
        }
        armar.lista = true;
        if (armar.k < ORACIONES.length - 1) {
            b.lastChild.textContent = ' Siguiente oración';
            return retro('m2', true, '¡Excelente! Dice lo mismo, sin rodeos.');
        }
        b.lastChild.textContent = ' Volver a la primera';
        const nueva = completarMision('m2', 'redactor', 40, b);
        retro('m2', true, nueva ? '¡Mejoraste las tres oraciones!' : '¡Correcto! Ya habías completado esta misión.');
    };

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: '¿Cuál es el objetivo principal de la redacción clara y concisa?',
            opciones: ['Usar un vocabulario muy técnico y extenso', 'Comunicar ideas de forma sencilla, directa y sin ambigüedades', 'Reducir el número de palabras al mínimo, incluso si se pierde sentido', 'Seguir siempre un lenguaje formal y académico'], correcta: 1,
            bien: 'El objetivo principal es comunicar ideas de forma sencilla, directa y sin ambigüedades.',
            mal: 'El objetivo no es usar vocabulario técnico, sino comunicar de forma clara y directa.', objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de las siguientes frases es un ejemplo de eliminación de redundancias?',
            opciones: ['En mi opinión personal creo que el celular es una herramienta muy útil', 'El sistema operativo de Android es un sistema operativo que se usa en muchos celulares', 'El estudiante presentó su trabajo, que fue bien recibido', 'El día lunes por la mañana temprano iré a la reunión'], correcta: 2,
            bien: 'Esta frase no repite ideas: es clara y concisa.',
            mal: 'Busca la frase que no repite ninguna palabra ni idea.', objetivo: 'o2'
        },
        {
            pregunta: 'Según las técnicas de redacción clara y concisa, ¿qué elemento se debe evitar para mantener un texto preciso?',
            opciones: ['Usar conectores como «además» o «sin embargo»', 'Frases largas con varias ideas mezcladas', 'Palabras específicas y concretas', 'Revisar y editar el texto antes de finalizarlo'], correcta: 1,
            bien: 'Las frases largas con varias ideas mezcladas dificultan la comprensión.',
            mal: 'Los conectores, las palabras precisas y la revisión ayudan. Busca lo que confunde.', objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál es el principal beneficio de una buena puntuación en la redacción?',
            opciones: ['Permite que el texto tenga un tono más elegante', 'Ayuda a que las oraciones sean más largas', 'Evita ambigüedades y facilita la lectura fluida', 'Hace que el texto se vea más profesional aunque no se entienda bien'], correcta: 2,
            bien: 'La buena puntuación evita ambigüedades y facilita la lectura fluida.',
            mal: 'El beneficio principal no es la elegancia, sino que el lector entienda.', objetivo: 'o4'
        },
        {
            pregunta: '¿Cuál de las siguientes frases presenta ambigüedad y necesita reescritura?',
            opciones: ['María pintó un retrato de su hermana', 'Vio al hombre con los binoculares', 'El robot limpia, detecta obstáculos y envía alertas automáticamente', 'Hoy en día, el internet es una herramienta útil para acceder a información'], correcta: 1,
            bien: 'No está claro quién usa los binoculares.',
            mal: 'Busca la frase que se puede entender de dos maneras.', objetivo: 'o5'
        },
        {
            pregunta: '¿Cuál de estos párrafos presenta las ideas en un orden lógico?',
            opciones: ['Por tanto, necesitamos más tiempo. El proyecto es importante, pero los costos son altos.', 'Los costos son altos. Finalmente, el proyecto es importante. En primer lugar, necesitamos más tiempo.', 'El proyecto es importante, pero los costos son altos. Por tanto, necesitamos más tiempo.', 'Necesitamos más tiempo, pero los costos son altos. Por tanto, el proyecto es importante.'], correcta: 2,
            bien: 'Primero va la idea central, luego la dificultad y al final la consecuencia.',
            mal: 'La consecuencia («por tanto») debe ir después de lo que la causa.', objetivo: 'o3'
        },
        {
            pregunta: 'Cambió la hora del ensayo del grupo de porro y debes avisar a tus compañeros. ¿Qué mensaje es breve y no deja dudas?',
            opciones: ['Compañeros, lo del viernes cambió. Estén pendientes.', 'El ensayo del viernes pasa de las 3 p. m. a las 4 p. m., en el mismo salón.', 'Les informo por medio de este mensaje informativo que la hora del ensayo ha sufrido un cambio de hora.', 'El ensayo es más tarde, avísenles a los que no saben.'], correcta: 1,
            bien: 'Dice qué cambió, cuándo y dónde, sin palabras de más.',
            mal: 'Un mensaje breve también debe dar los datos exactos: qué, cuándo y dónde.', objetivo: 'o6'
        }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                registrar(gsap.from($$('.mesa > *', slide), { y: -90, rotation: () => (Math.random() - .5) * 40, opacity: 0, duration: .7, stagger: .14, ease: 'back.out(1.4)', delay: .2, clearProps: 'transform,opacity' }));
                registrar(gsap.from($('.hoja s', slide), { textDecorationColor: 'transparent', opacity: 1, duration: 1, delay: 1.2 }));
            }
        },
        acciones: ACCIONES,
        alClic: b => CLICS.some(f => f(b)),
        alIniciar: () => { armarCargar(); },
        quiz: {
            preguntas: PREGUNTAS,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes decir más con menos palabras.', medio: 'Vas bien: repasa las técnicas en las que fallaste.', bajo: 'Vuelve al contenido, practica con los ejemplos e inténtalo otra vez.' }
        }
    });
})();
