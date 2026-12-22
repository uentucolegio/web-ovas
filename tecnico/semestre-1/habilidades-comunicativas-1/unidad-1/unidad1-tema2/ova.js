/* =========================================================
   OVA «Estructura de informes y documentos técnicos» · Familia Taller de habilidades
   (Habilidades Comunicativas I, técnico). Migrado del formato
   anterior. El motor común (comun/motor.js) se encarga de la
   navegación, el progreso, las insignias, las misiones por casos
   y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc1-u1t2-informes-v1',
        xpMax: 140,
        descubrimientos: ['informe', 'tipos', 'partes', 'caracteristicas', 'conectores', 'porDentro'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, MOVIL } = ova;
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
        'informe': {
            p: 'Necesitas explicar cómo instalar y mantener una red wifi. ¿Qué escribes?',
            o: ['Un documento técnico', 'Un informe', 'Una carta'],
            bien: 'Sirve para usar o mantener algo: explica cómo es y cómo funciona.',
            mal: 'Piensa: ¿quien lo lee va a decidir con unos resultados o va a hacer algo paso a paso?'
        },
        'tipos': {
            p: 'Anotas durante una semana cuántas motos parquean en la entrada del colegio. ¿Qué informe haces?',
            o: ['De observación', 'De laboratorio', 'Administrativo'],
            bien: 'Registras lo que ves directamente, sin hacer un experimento.',
            mal: 'No hay experimento ni se evalúa una oficina: solo registras lo que ves.'
        },
        'caracteristicas': {
            p: '¿Cuál frase es objetiva?',
            o: ['La app falló en 3 de 20 pruebas.', 'La app es malísima.', 'La app casi siempre falla, creo.'],
            bien: 'Da un dato que otra persona puede comprobar.',
            mal: 'Busca la que da un dato comprobable, sin opinión ni duda.'
        },
        'porDentro': {
            p: '«Se recomienda capacitar a los docentes, según lo encontrado.» ¿De qué parte es?',
            o: ['Conclusiones', 'Introducción', 'Portada'],
            bien: 'Recomienda algo a partir de los hallazgos.',
            mal: 'Fíjate en «según lo encontrado»: ya se mostraron los resultados.'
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

    /* ---------- Sopa de letras ----------
       Se toca la primera y la última letra de la palabra. Con el teclado, las
       flechas mueven el cursor y Enter marca. */
    const sopa = $('[data-sopa]'), FILAS = sopa.dataset.sopa.split(' ');
    const LADO = FILAS.length, celdas = [], halladas = new Set();
    let inicio = null;
    FILAS.forEach((fila, f) => [...fila].forEach((letra, c) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = letra; b.dataset.celda = f * LADO + c;
        b.tabIndex = celdas.length ? -1 : 0;
        b.setAttribute('aria-label', `${letra}, fila ${f + 1}, columna ${c + 1}`);
        celdas.push(b); sopa.appendChild(b);
    }));
    /** Celdas en línea recta entre dos posiciones, o null si no están alineadas. */
    function linea(a, z) {
        const df = Math.floor(z / LADO) - Math.floor(a / LADO), dc = z % LADO - a % LADO;
        if (df && dc && Math.abs(df) !== Math.abs(dc)) return null;
        const n = Math.max(Math.abs(df), Math.abs(dc)), paso = Math.sign(df) * LADO + Math.sign(dc);
        return Array.from({ length: n + 1 }, (_, k) => celdas[a + k * paso]);
    }
    CLICS.push(b => {
        if (b.dataset.celda === undefined) return false;
        const i = +b.dataset.celda;
        if (inicio === null) { inicio = i; b.classList.add('inicio'); retro('sopa', true, 'Ahora toca la última letra de la palabra.'); return true; }
        celdas[inicio].classList.remove('inicio');
        const tramo = linea(inicio, i); inicio = null;
        const texto = tramo ? tramo.map(x => x.textContent).join('') : '';
        const palabra = $$('[data-palabra]').find(p => [texto, [...texto].reverse().join('')].includes(p.dataset.palabra));
        if (!palabra) { retro('sopa', false, 'Ahí no hay una palabra de la lista. Toca su primera letra y después la última.'); return true; }
        tramo.forEach(x => x.classList.add('hallada'));
        gsap.fromTo(tramo, { scale: 1.25 }, { scale: 1, duration: .4, stagger: .03, clearProps: 'transform' });
        palabra.classList.add('hallada'); halladas.add(palabra.dataset.palabra);
        const total = $$('[data-palabra]').length;
        if (halladas.size < total) retro('sopa', true, `Encontraste ${$('b', palabra).textContent}. Van ${halladas.size} de ${total}.`);
        else {
            const nueva = completarMision(sopa.dataset.mision, sopa.dataset.insignia, 40, b);
            retro('sopa', true, nueva ? sopa.dataset.fin : '¡Completa! Ya habías ganado esta misión.');
        }
        return true;
    });
    sopa.addEventListener('keydown', e => {
        const paso = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
        if (!paso || e.target.dataset.celda === undefined) return;
        e.preventDefault(); e.stopPropagation();
        const i = +e.target.dataset.celda, f = Math.floor(i / LADO) + paso[0], c = i % LADO + paso[1];
        if (f < 0 || c < 0 || f >= LADO || c >= LADO) return;
        celdas[i].tabIndex = -1; celdas[f * LADO + c].tabIndex = 0; celdas[f * LADO + c].focus();
    });

    /* ---------- Armar el informe en orden ---------- */
    const documento = $('[data-documento]'), PARTES = $$('[data-parte]').length;
    CLICS.push(b => {
        if (b.dataset.parte === undefined) return false;
        const nombre = $('span', b).textContent, toca = documento.children.length + 1;
        if (+b.dataset.parte !== toca) {
            gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            const pistas = ['', 'lo que identifica el documento', 'lo que da el contexto y el objetivo', 'el cuerpo con los datos y el análisis', 'lo que resume los hallazgos', 'la lista de fuentes consultadas', 'el material de apoyo'];
            retro('partes', false, `«${nombre}» va después. Ahora busca ${pistas[toca]}.`);
            return true;
        }
        const li = document.createElement('li');
        li.innerHTML = `<b>${nombre}</b> <span>${b.dataset.que}</span>`;
        documento.appendChild(li); b.disabled = true;
        gsap.from(li, { x: -60, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
        if (toca < PARTES) retro('partes', true, `¡Bien! Van ${toca} de ${PARTES}.`);
        else { retro('partes', true, '¡Informe completo, de la portada a los anexos!'); descubrir('partes', b); }
        return true;
    });

    /* ---------- Evaluación ---------- */
    const PREGUNTAS = [
        {
            pregunta: '¿Cuál es el propósito principal de un informe?',
            opciones: ['Presentar opiniones personales sobre un tema', 'Exponer información clara, estructurada y objetiva sobre un tema específico', 'Narrar experiencias de manera libre y creativa', 'Sustituir la comunicación oral en cualquier contexto'], correcta: 1,
            bien: 'Un informe expone información clara, estructurada y objetiva sobre un tema específico.',
            mal: 'Un informe no presenta opiniones personales, sino información objetiva y estructurada.', objetivo: 'o1'
        },
        {
            pregunta: '¿Cuál de las siguientes opciones NO es una parte esencial de la estructura básica de un informe?',
            opciones: ['Portada', 'Desarrollo', 'Conclusiones', 'Índice de jergas técnicas'], correcta: 3,
            bien: 'Las partes son portada, introducción, desarrollo, conclusiones y referencias. Los anexos van si hacen falta.',
            mal: 'Recuerda las partes: portada, introducción, desarrollo, conclusiones, referencias y, si hacen falta, anexos.', objetivo: 'o3'
        },
        {
            pregunta: 'Si estás realizando una investigación experimental y necesitas presentar resultados y análisis detallados, ¿qué tipo de documento sería más adecuado?',
            opciones: ['Informe de laboratorio o de investigación', 'Cuento narrativo', 'Manual de usuario', 'Hoja de vida'], correcta: 0,
            bien: 'Los informes de laboratorio y de investigación presentan resultados y su análisis.',
            mal: 'Necesitas un documento que muestre resultados y los analice.', objetivo: 'o2'
        },
        {
            pregunta: '¿Cuál de las siguientes es una característica clave de un documento técnico?',
            opciones: ['Uso frecuente de opiniones subjetivas', 'Lenguaje coloquial y poco formal', 'Precisión y exactitud de la información', 'Extensión mínima para facilitar la lectura'], correcta: 2,
            bien: 'La precisión y la exactitud hacen confiable un documento técnico.',
            mal: 'Un documento técnico se apoya en datos que se pueden comprobar.', objetivo: 'o4'
        },
        {
            pregunta: 'En un documento técnico, ¿cuál es la función principal de los conectores?',
            opciones: ['Decorar el texto con expresiones llamativas', 'Enlazar ideas para que el texto sea coherente y fácil de seguir', 'Reducir la cantidad de datos técnicos', 'Reemplazar la estructura de títulos y subtítulos'], correcta: 1,
            bien: 'Los conectores enlazan ideas para que el texto sea coherente y fácil de seguir.',
            mal: 'Los conectores no adornan: muestran cómo se relacionan las ideas.', objetivo: 'o3'
        },
        {
            pregunta: 'Hiciste una encuesta en tu curso y vas a incluir una gráfica en el informe. ¿Cuál es la mejor forma de hacerlo?',
            opciones: ['Ponerla en la portada para que se vea llamativa', 'Dejarla sin título, porque una gráfica se entiende sola', 'Ponerla en el desarrollo, con título y una frase que explique qué muestra', 'Usarla para reemplazar las conclusiones'], correcta: 2,
            bien: 'La gráfica va en el desarrollo, con título y una explicación del dato.',
            mal: 'Piensa en qué parte van los datos y qué necesita el lector para entenderlos.', objetivo: 'o4'
        },
        {
            pregunta: 'Un informe encontró ventajas y desventajas de usar IA en el aula. ¿Cuál conclusión está bien fundamentada?',
            opciones: ['La IA es lo mejor que le ha pasado a la educación.', 'La IA debe prohibirse, porque a mí no me gusta.', 'La IA apoya el aprendizaje, pero conviene enseñar a usarla con criterio por el riesgo de desinformación.', 'No se puede concluir nada, porque hay ventajas y desventajas.'], correcta: 2,
            bien: 'Tiene en cuenta los dos lados y recomienda algo a partir de lo encontrado.',
            mal: 'Una buena conclusión se apoya en los hallazgos, no en gustos ni exageraciones.', objetivo: 'o5'
        }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => {
                registrar(gsap.from($$('.mesa > *', slide), { y: -90, rotation: () => (Math.random() - .5) * 40, opacity: 0, duration: .7, stagger: .14, ease: 'back.out(1.4)', delay: .2, clearProps: 'transform,opacity' }));
            }
        },
        acciones: ACCIONES,
        alClic: b => CLICS.some(f => f(b)),
        quiz: {
            preguntas: PREGUNTAS,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya puedes armar un informe de principio a fin.', medio: 'Vas bien: repasa las partes y los tipos en los que fallaste.', bajo: 'Vuelve al contenido, arma el informe otra vez e inténtalo de nuevo.' }
        }
    });
})();
