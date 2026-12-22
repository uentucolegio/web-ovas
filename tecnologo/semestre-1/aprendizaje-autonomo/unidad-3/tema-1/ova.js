/* =========================================================
   OVA Introducción a las Fuentes de Información · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t1-v1',
        xpMax: 80,
        descubrimientos: ['tipos', 'autoridad'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        tipos: { pregunta: "Encuentras un libro que explica con ejemplos la documentación oficial de Python. ¿Qué tipo de fuente es?", opciones: [
            { t: "Primaria", r: "La primaria es la documentación oficial misma; el libro la interpreta." },
            { t: "Terciaria", r: "La terciaria compila varias fuentes secundarias, como una enciclopedia." },
            { t: "Secundaria", ok: true, r: "El libro explica e interpreta una fuente primaria." }
        ] },
        autoridad: { pregunta: "Dos páginas explican cómo cifrar contraseñas. ¿Cuál pasa mejor el filtro de autoridad?", opciones: [
            { t: "La que firma una fundación de seguridad reconocida", ok: true, r: "Hay una institución identificable que responde por lo publicado." },
            { t: "La anónima, porque trae más detalles", r: "Los detalles no dicen quién responde si algo está mal." },
            { t: "La que tiene el diseño más moderno", r: "El diseño no muestra quién es el autor ni su trayectoria." }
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
    const vistos = { tipos: new Set(), autoridad: new Set() };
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
        { pregunta: "¿Cuál de las siguientes opciones corresponde a una fuente primaria en el contexto tecnológico?", opciones: ["Un blog que resume varias herramientas de programación.", "La documentación oficial de un framework o lenguaje.", "Un portal que agrupa cursos de diferentes plataformas.", "Una enciclopedia técnica."], correcta: 1, bien: "La publica quien creó la herramienta: es información de primera mano.", mal: "Un blog, un portal o una enciclopedia hablan de lo que otros produjeron; la documentación oficial viene de quien creó la herramienta.", objetivo: 'o1' },
        { pregunta: "¿Cuál criterio de evaluación responde a la pregunta «¿Quién es el autor o la institución detrás de la fuente?»?", opciones: ["Relevancia", "Objetividad", "Autoridad", "Actualidad"], correcta: 2, bien: "La autoridad mira quién responde por lo que se publica.", mal: "La relevancia mira si te sirve, la objetividad si es neutral y la actualidad de cuándo es; aquí se pregunta quién la respalda.", objetivo: 'o1' },
        { pregunta: "La actualidad de una fuente es importante porque en tecnología los contenidos pueden quedar obsoletos rápidamente.", opciones: ["Verdadero", "Falso"], correcta: 0, bien: "Exacto: en tecnología la fecha de la fuente es un criterio crítico.", mal: "Piensa en la velocidad del cambio tecnológico: una guía de hace años puede enseñar prácticas ya superadas.", objetivo: 'o1' },
        { pregunta: "Un estudiante clasifica los elementos de una bibliografía según su distancia del conocimiento original: documentación oficial de una API, un libro de texto que la explica y una enciclopedia que resume varios libros. ¿Cómo se clasifican respectivamente?", opciones: ["Primaria, secundaria y terciaria", "Secundaria, primaria y terciaria", "Terciaria, secundaria y primaria", "Emergente, primaria y secundaria"], correcta: 0, bien: "La documentación oficial es primera mano; el libro la interpreta; la enciclopedia compila.", mal: "Recuerda la cadena: primera mano → interpretación → compilación.", objetivo: 'o1' },
        { pregunta: "Un foro técnico con una respuesta muy votada, pero sin verificación formal, corresponde a una fuente:", opciones: ["Primaria", "Secundaria", "Emergente", "Terciaria"], correcta: 2, bien: "Las comunidades y foros son fuentes emergentes: útiles pero requieren verificación.", mal: "Los votos no equivalen a una validación formal: el contenido comunitario sin validar se trata como emergente.", objetivo: 'o1' },
        { pregunta: "Una página afirma que su antivirus «es el más seguro del mercado», pero no muestra pruebas ni cita estudios. ¿Qué criterio incumple con mayor claridad?", opciones: ["Actualidad", "Validez", "Aplicabilidad", "Credibilidad del autor"], correcta: 1, bien: "La validez pide hechos neutrales y pruebas; aquí solo hay una frase que vende.", mal: "No sabemos la fecha ni el autor, y el tema puede servirte; lo que sí se ve es que afirma algo sin probarlo.", objetivo: 'o1' },
        { pregunta: "Necesitas proteger una API hecha en Python. Encuentras un artículo riguroso, reciente y de una universidad, pero trata sobre diseño de redes eléctricas. ¿Qué criterio falla?", opciones: ["Credibilidad", "Actualidad", "Validez", "Aplicabilidad"], correcta: 3, bien: "El artículo es bueno, pero no responde a tu tarea.", mal: "Tiene buen respaldo, rigor y fecha reciente: el problema es que no te sirve para lo que necesitas hacer.", objetivo: 'o1' }
    ];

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
            'revelar-autoridad': b => revelarDesc('autoridad', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Evalúas fuentes como un investigador!" } }
    });
})();
