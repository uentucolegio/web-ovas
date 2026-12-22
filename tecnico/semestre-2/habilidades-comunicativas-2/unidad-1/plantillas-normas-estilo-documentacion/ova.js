/* =========================================================
   OVA Plantillas y normas de estilo · Familia Taller de
   habilidades (Habilidades Comunicativas II, unidad 1).
   Migrado del formato anterior.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u1-plantillas-estilo-v1',
        xpMax: 90,
        descubrimientos: ['secciones', 'normas', 'menos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar, retro } = ova;

    /* ---------- Comprobación: el descubrimiento llega al responder bien ----------
       Al terminar de explorar aparece una pregunta en [data-comprueba="id"].
       La primera opción de cada lista es la correcta; en pantalla salen mezcladas. */
    const COMPRUEBA = {
        'secciones': {
            p: '«Se logró reducir la espera; se recomienda agregar un recordatorio.» ¿En qué sección va?',
            o: ['Conclusión', 'Objetivo', 'Tecnologías'],
            bien: 'Presenta resultados y recomendaciones.',
            mal: 'Fíjate en «se logró» y «se recomienda»: el proyecto ya terminó.'
        },
        'normas': {
            p: 'Un documento usa letra de 12 puntos, tres fuentes distintas y títulos claros. ¿Qué debe corregir?',
            o: ['Las tres fuentes', 'El tamaño de letra', 'Los títulos'],
            bien: 'La norma 2 pide usar el mismo tipo de letra.',
            mal: 'El tamaño está entre 11 y 12 puntos y los títulos son claros. ¿Qué queda?'
        },
        'menos': {
            p: '¿Qué cambio aplica mejor el principio clave?',
            o: ['Pasar un párrafo largo a una lista', 'Agregar un fondo de colores', 'Poner un dibujo en cada título'],
            bien: 'La lista ordena la información sin adornos.',
            mal: 'El principio pide claridad y orden, no más adornos.'
        },
        'cita': {
            p: '¿Cuál cita está bien hecha en APA 7?',
            o: ['(Cassany, 2007)', '(La cocina de la escritura)', '(Daniel, Anagrama)'],
            bien: 'Lleva el apellido y el año.',
            mal: 'En el texto van solo el apellido del autor y el año.'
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

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece la pregunta */
    const vistos = { secciones: new Set(), normas: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id);
    }

    /* Botón que revela una nota y muestra la pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        comprobar(id);
    }

    /* Plantilla vacía para pegar en un procesador de texto */
    const PLANTILLA = ['PORTADA', 'Nombre del proyecto:', 'Autor:', 'Curso:', 'Fecha:', '', '1. INTRODUCCIÓN', '(Explica en general de qué trata el proyecto)', '',
        '2. OBJETIVO', '(Qué se busca lograr)', '', '3. DESCRIPCIÓN TÉCNICA', '(Cómo funciona, paso a paso)', '', '4. TECNOLOGÍAS', '(Lenguajes y herramientas)', '',
        '5. CONCLUSIÓN', '(Resultados y recomendaciones)', '', '6. REFERENCIAS', '(Fuentes consultadas, en APA 7)'].join('\n');
    async function copiarPlantilla() {
        let ok = true;
        try { await navigator.clipboard.writeText(PLANTILLA); }
        catch {
            const t = document.createElement('textarea');
            t.value = PLANTILLA; document.body.appendChild(t); t.select();
            try { ok = document.execCommand('copy'); } catch { ok = false; }
            t.remove();
        }
        retro('plantilla', ok, ok ? 'Plantilla copiada. Pégala en tu procesador de texto.' : 'No se pudo copiar. Escribe los títulos del ejemplo en tu documento.');
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: 'En el ámbito de la programación web, una plantilla es:',
            opciones: ['Un documento decorativo que mejora la apariencia visual.', 'Un documento base con estructura definida que guía la organización de la información.', 'Un archivo que contiene únicamente código fuente.', 'Un formato opcional que se usa solo en proyectos grandes.'], correcta: 1,
            bien: 'Una plantilla es un documento base con estructura definida que guía qué escribir y en qué orden.',
            mal: 'La plantilla es la estructura base que guía la organización, no un adorno ni código.', objetivo: 'o1' },
        { pregunta: 'Una de las razones por las que se usan plantillas en proyectos tecnológicos es porque:',
            opciones: ['Permiten cambiar constantemente el formato del documento.', 'Garantizan que todos los documentos tengan el mismo formato.', 'Eliminan la necesidad de escribir conclusiones.', 'Reemplazan el uso de normas de estilo.'], correcta: 1,
            bien: 'Las plantillas garantizan que todos los documentos del proyecto tengan el mismo formato.',
            mal: 'Su ventaja es la uniformidad: mismo formato en todos los documentos.', objetivo: 'o3' },
        { pregunta: 'Según las normas básicas de estilo, un documento técnico debe:',
            opciones: ['Utilizar diferentes tipos de letra para hacerlo más llamativo.', 'Usar tamaño de letra muy pequeño para que ocupe menos espacio.', 'Mantener títulos claros y un tamaño de letra legible entre 11 y 12 puntos.', 'Incluir muchos colores para diferenciar cada sección.'], correcta: 2,
            bien: 'Títulos claros y letra de 11–12 puntos: legible y ordenado.',
            mal: 'La norma es letra legible (11–12 puntos) y títulos claros, sin exceso de fuentes ni colores.', objetivo: 'o2' },
        { pregunta: '¿Cuál de las siguientes opciones corresponde a una buena práctica de estilo técnico?',
            opciones: ['Escribir párrafos largos con muchas ideas juntas.', 'Usar oraciones complejas para demostrar conocimiento.', 'Dividir la información en listas y párrafos cortos.', 'Evitar numeraciones para no fragmentar el texto.'], correcta: 2,
            bien: 'Párrafos cortos y listas facilitan la comprensión de la información.',
            mal: 'La buena práctica es dividir: párrafos cortos, listas y numeración.', objetivo: 'o2' },
        { pregunta: 'El uso adecuado de plantillas y normas básicas de estilo permite que:',
            opciones: ['El documento sea más creativo y artístico.', 'Solo el autor pueda entender la información.', 'El documento sea claro, organizado y fácil de leer.', 'Se reduzca la cantidad de información técnica.'], correcta: 2,
            bien: 'Plantillas + normas = documento claro, organizado y fácil de leer.',
            mal: 'El objetivo es la claridad: un documento ordenado que cualquiera pueda leer.', objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'copiar-plantilla': copiarPlantilla,
            'revelar-menos': b => revelarDesc('menos', b)
        },
        alClic,
        alIniciar: () => comprobar('cita'), // práctica sin XP: no está en la lista de descubrimientos
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya documentas con plantillas y estilo profesional!' } }
    });
})();
