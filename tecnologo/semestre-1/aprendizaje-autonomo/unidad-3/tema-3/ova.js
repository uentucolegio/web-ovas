/* =========================================================
   OVA Evaluación de la fiabilidad de las fuentes · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t3-v1',
        xpMax: 80,
        descubrimientos: ['criterios', 'contraste'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        criterios: { pregunta: "Un artículo da cifras, pero no dice de dónde salieron. ¿Qué criterio falla?", opciones: [
            { t: "Verificabilidad", ok: true, r: "Sin citas ni referencias no puedes comprobar esas cifras." },
            { t: "Actualidad", r: "El problema no es la fecha: no sabes de dónde salen las cifras." },
            { t: "Relevancia", r: "Puede tratar justo tu tema y aun así no dejarte comprobar los datos." }
        ] },
        contraste: { pregunta: "Comparas dos fuentes: una de 2024 con referencias y otra de 2026 sin ellas. ¿Qué te enseña el contraste?", opciones: [
            { t: "Que la de 2026 gana por ser más nueva", r: "La fecha es un solo criterio y no compensa la falta de referencias." },
            { t: "Que las dos valen igual si hablan de lo mismo", r: "Tratar el mismo tema no las hace igual de verificables." },
            { t: "Que la más verificable puede superar a la más nueva", ok: true, r: "Al comparar criterio por criterio, pesa más lo que puedes comprobar." }
        ] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (!caja || caja.firstElementChild) return;
        caja.innerHTML = `<div class="m3-caso"><p><b>Responde para ganar el descubrimiento:</b> ${c.pregunta}</p><div>${c.opciones.map((o, n) => `<button type="button" data-resp="${n}">${o.t}</button>`).join('')}</div><p class="retro"></p></div>`;
    }
    function responder(b) {
        const caja = b.closest('[data-comprueba]'), id = caja.dataset.comprueba, caso = $('.m3-caso', caja), r = $('.retro', caja);
        if (caso.classList.contains('resuelto')) return;
        const o = COMPRUEBA[id].opciones[+b.dataset.resp];
        $$('[data-resp]', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.textContent = (o.ok ? '¡Correcto! ' : 'Inténtalo otra vez. ') + o.r;
        if (o.ok) { caso.classList.add('resuelto'); descubrir(id, b); }
    }

    /* Bloques tocables (fichas): al marcar todas las piezas del grupo aparece su pregunta */
    const vistos = { criterios: new Set(), contraste: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) preguntar(id);
    }

    /* Botones que revelan una nota y su pregunta */
    function revelarDesc(id, b) {
        const nota = $(`[data-nota-${id}]`);
        if (nota) {
            nota.hidden = false;
            gsap.fromTo(nota, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power2.out' });
        }
        b.disabled = true;
        preguntar(id);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Debes sustentar un informe técnico y tienes estas dos fuentes. ¿Cuál es la mejor decisión?", tabla: { titulo: "Comparación de dos fuentes", filas: [["Criterio", "Fuente A", "Fuente B"], ["Autor", "Ingeniero de software con afiliación universitaria", "Autor anónimo"], ["Fecha", "2025", "2026"], ["Referencias", "Incluye citas verificables", "No presenta referencias"], ["Lenguaje", "Neutral y técnico", "«La mejor solución del mundo»"]] }, opciones: ["Elegir la Fuente B porque es más reciente.", "Elegir la Fuente A porque presenta mayor fiabilidad global.", "Usar ambas sin evaluarlas porque tratan el mismo tema.", "Preferir la Fuente B porque usa afirmaciones más contundentes."], correcta: 1, bien: "La A tiene autor identificable, citas verificables y lenguaje neutral.", mal: "Un año de diferencia o una frase contundente no compensan un autor anónimo y sin referencias: compara todos los criterios.", objetivo: 'o1' },
        { pregunta: "Un equipo debe decidir qué tutorial usar para implementar una librería de desarrollo web. ¿Qué análisis es más adecuado para seleccionar la fuente principal de consulta?", tabla: { titulo: "Fuentes disponibles", filas: [["Fuente", "Año", "Versión tratada", "Tipo de contenido"], ["Tutorial X", "2019", "Versión 2.0", "Blog personal con ejemplos completos"], ["Documentación Y", "2026", "Versión 5.1", "Documentación oficial resumida"]] }, opciones: ["Elegir el Tutorial X porque contiene más ejemplos, sin considerar la versión.", "Elegir la Documentación Y porque la actualidad es crítica en un entorno tecnológico cambiante.", "Descartar la Documentación Y por ser resumida y usar únicamente el blog.", "Usar solo la fuente más antigua porque ha sido consultada más veces."], correcta: 1, bien: "Es oficial y cubre la versión 5.1; el tutorial explica una versión muy anterior.", mal: "Los ejemplos de la versión 2.0 pueden no funcionar en la 5.1: revisa el año y la versión antes que la cantidad de ejemplos.", objetivo: 'o1' },
        { pregunta: "La tabla resume la evaluación de una fuente. ¿Cuál es la conclusión más razonable?", tabla: { titulo: "Evaluación de una fuente (datos ficticios de ejemplo)", filas: [["Criterio", "Puntaje"], ["Autoridad", "85 %"], ["Relevancia", "90 %"], ["Actualidad", "80 %"], ["Objetividad", "70 %"], ["Evidencia (verificabilidad)", "35 %"]] }, opciones: ["La fuente puede usarse sin reservas porque autoridad y relevancia son altas.", "La fuente debe descartarse solo porque no alcanza 100 % en objetividad.", "La baja evidencia obliga a verificar los datos antes de usar la fuente como sustento principal.", "La actualidad por sí sola garantiza la fiabilidad completa de la fuente."], correcta: 2, bien: "La evidencia llega solo al 35 %: hay que comprobar los datos en otra fuente antes de apoyarse en ella.", mal: "Mira el valor más bajo de la tabla: una autoridad o una actualidad altas no reemplazan las pruebas que faltan.", objetivo: 'o1' },
        { pregunta: "Dos textos hablan de la misma tecnología. ¿Qué opción interpreta mejor el criterio de objetividad?", tabla: { titulo: "Textos para comparar", filas: [["Texto", "Lo que dice"], ["Texto 1", "«Esta herramienta revolucionaria eliminará todos los problemas de seguridad. Si no la usas, tu proyecto fracasará.»"], ["Texto 2", "«La herramienta mejora ciertos procesos de seguridad en contextos específicos, aunque su efectividad depende del tipo de implementación.»"]] }, opciones: ["El Texto 1 es más objetivo porque usa afirmaciones firmes y directas.", "El Texto 2 es más objetivo porque presenta una afirmación matizada y contextualizada.", "Ambos son igual de objetivos porque hablan de la misma herramienta.", "Ninguno puede evaluarse porque la objetividad depende solo de la fecha."], correcta: 1, bien: "Dice en qué contextos funciona y de qué depende, sin prometer de más.", mal: "Una promesa absoluta no es objetiva: el Texto 2 dice en qué contextos funciona y de qué depende.", objetivo: 'o1' },
        { pregunta: "Una estudiante investiga la accesibilidad digital en plataformas educativas y encuentra cuatro recursos. Si la prioridad es la relevancia para su pregunta de investigación, ¿cuál debería elegir primero?", tabla: { titulo: "Recursos encontrados", filas: [["Fuente", "Características"], ["A", "Artículo revisado por pares sobre accesibilidad en educación virtual"], ["B", "Blog reciente sobre tendencias generales en diseño web"], ["C", "Video motivacional sobre innovación educativa, sin referencias"], ["D", "Manual técnico sobre redes de computadores"]] }, opciones: ["La fuente A, porque se ajusta directamente al problema investigado.", "La fuente B, porque es reciente aunque trate otro enfoque.", "La fuente C, porque el formato en video siempre es más claro.", "La fuente D, porque todo manual técnico es automáticamente relevante."], correcta: 0, bien: "Trata justo su tema: accesibilidad en educación virtual.", mal: "La relevancia se mide contra la pregunta: diseño web general, innovación o redes no tratan la accesibilidad en educación.", objetivo: 'o1' },
        { pregunta: "Un artículo afirma que una librería reduce a la mitad el tiempo de carga. ¿Cuál acción contrasta mejor ese dato antes de usarlo?", opciones: ["Leer otra vez el mismo artículo con más atención.", "Buscar otra publicación del mismo autor que repita la cifra.", "Buscar una prueba independiente, hecha por otras personas, y comparar los resultados.", "Revisar cuántas veces se compartió el artículo."], correcta: 2, bien: "Si una fuente independiente llega a un resultado parecido, el dato gana respaldo.", mal: "Releer, volver al mismo autor o contar cuánto se compartió no aporta una segunda mirada independiente.", objetivo: 'o1' },
        { pregunta: "En tu informe explicas con tus propias palabras una idea que leíste en un artículo de Panadero (2017). ¿Qué debes hacer?", opciones: ["Citar a Panadero (2017) en el texto e incluir la referencia completa al final.", "No citar, porque cambiaste las palabras.", "Poner el párrafo entre comillas, sin mencionar al autor.", "Agregar el artículo a la lista de referencias sin mencionarlo en el texto."], correcta: 0, bien: "La idea sigue siendo del autor: se menciona en el texto y se referencia al final.", mal: "Cambiar las palabras no cambia de quién es la idea, y el lector debe saber en qué parte del texto la usaste.", objetivo: 'o1' }
    ];

    /* Las preguntas con datos muestran una tabla debajo del enunciado */
    function ponerTabla() {
        const h = $('[data-quiz-tarjeta] h3'), q = h && QUIZ[parseInt(h.textContent, 10) - 1];
        if (!q || !q.tabla || $('.quiz-datos')) return;
        const [cab, ...filas] = q.tabla.filas;
        h.insertAdjacentHTML('afterend', `<table class="quiz-datos"><caption>${q.tabla.titulo}</caption><thead><tr>${cab.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    }
    new MutationObserver(ponerTabla).observe($('[data-quiz-tarjeta]'), { childList: true });

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
        else if (b.dataset.resp !== undefined) responder(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revelar-contraste': b => revelarDesc('contraste', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Contrastas y validas fuentes con criterio!" } }
    });
})();
