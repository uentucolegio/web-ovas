/* =========================================================
   OVA Comunicación técnica y documentos técnicos · Familia
   Taller de habilidades (Habilidades Comunicativas II, unidad 1).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u1-comunicacion-tecnica-v1',
        xpMax: 120,
        descubrimientos: ['estructura', 'tipos', 'doc'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* ---------- Comprobación: el descubrimiento llega al responder bien ----------
       Al terminar de explorar aparece una pregunta en [data-comprueba="id"].
       La primera opción de cada lista es la correcta; en pantalla salen mezcladas. */
    const COMPRUEBA = {
        'estructura': {
            p: '«Se recomienda cambiar el servidor.» ¿En qué parte del informe va?',
            o: ['Conclusiones', 'Portada', 'Introducción'],
            bien: 'Las recomendaciones cierran el informe.',
            mal: 'Es una recomendación: ¿se dice antes o después de explicar el proceso?'
        },
        'tipos': {
            p: 'El botón «Pagar» no responde y debes avisar al equipo hoy mismo. ¿Qué escribes?',
            o: ['Un reporte', 'Un informe técnico', 'Un manual de usuario'],
            bien: 'Es breve y trata una situación puntual.',
            mal: 'Es un aviso corto sobre un solo problema, no un proyecto completo ni una guía de uso.'
        },
        'doc': {
            p: '¿Cuál comentario documenta mejor el código?',
            o: ['Calcula el total con IVA', 'Código importante', 'Aquí hay cosas'],
            bien: 'Dice qué hace esa parte del programa.',
            mal: 'Un buen comentario explica qué hace el código, no solo que está ahí.'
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
    const vistos = { estructura: new Set(), tipos: new Set() };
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

    /* EVALUACIÓN: 5 preguntas */
    const QUIZ = [
        { pregunta: 'Un estudiante redacta un informe técnico con el siguiente orden: 1. Desarrollo 2. Conclusión 3. Introducción 4. Portada. ¿Cuál es el principal problema del informe?',
            opciones: ['Falta lenguaje técnico.', 'El orden no sigue la estructura adecuada.', 'El contenido es muy corto.', 'No incluye imágenes.'], correcta: 1,
            bien: 'La estructura correcta es portada → introducción → desarrollo → conclusiones.',
            mal: 'El problema es el orden: la estructura es portada, introducción, desarrollo y conclusiones.', objetivo: 'o2' },
        { pregunta: 'Un estudiante escribe: «La página guarda las cosas de la gente.» ¿Cuál opción mejora la precisión técnica?',
            opciones: ['La página guarda todo de forma excelente.', 'La aplicación web guarda los datos de los usuarios en la base de datos.', 'La página es muy útil para los usuarios.', 'La página guarda muchas cosas importantes de los usuarios.'], correcta: 1,
            bien: 'Dice qué guarda (los datos de los usuarios) y dónde (en la base de datos).',
            mal: 'Busca la opción que dice exactamente qué se guarda y dónde, sin palabras vagas como «cosas» o «todo».', objetivo: 'o3' },
        { pregunta: 'Lee el siguiente fragmento: «El formulario tiene un botón. HTML es un lenguaje. Los datos se guardan.» ¿Cuál es el principal problema del texto?',
            opciones: ['No tiene conclusión.', 'Las ideas no están conectadas de forma lógica.', 'Es demasiado largo.', 'Usa lenguaje técnico avanzado.'], correcta: 1,
            bien: 'Las tres frases sueltas no se conectan: falta coherencia textual.',
            mal: 'El problema es la coherencia: las ideas sueltas no forman un texto lógico.', objetivo: 'o3' },
        { pregunta: 'Un manual de usuario tiene como objetivo principal:',
            opciones: ['Mostrar el código completo del programa.', 'Enseñar paso a paso cómo usar una aplicación.', 'Evaluar el rendimiento del servidor.', 'Explicar errores de programación avanzada.'], correcta: 1,
            bien: 'El manual enseña a usar la aplicación paso a paso, para quien no sabe programar.',
            mal: 'El manual guía al usuario paso a paso; no muestra código ni evalúa servidores.', objetivo: 'o1' },
        { pregunta: 'La dueña de una tienda no sabe programar y debe aprender a usar la aplicación de pedidos que hiciste. ¿Qué documento le entregas?',
            opciones: ['Un informe técnico con el proceso de desarrollo.', 'Un reporte con los errores encontrados.', 'Un manual de usuario con pasos numerados.', 'El código con sus comentarios.'], correcta: 2,
            bien: 'La lectora no programa y necesita usar la aplicación: el manual la guía paso a paso.',
            mal: 'Piensa en quién lee y para qué: no programa y necesita usar la aplicación.', objetivo: 'o4' }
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
            'revelar-doc': b => revelarDesc('doc', b)
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya escribes y estructuras documentos técnicos como un profesional!' } }
    });
})();
