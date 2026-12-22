/* =========================================================
   OVA Estrategias de aprendizaje continuo · Familia Taller
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-aa-u3-t4-v1',
        xpMax: 80,
        descubrimientos: ['estrategias', 'brecha'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    /* Pregunta breve tras explorar: el descubrimiento se gana al acertarla */
    const COMPRUEBA = {
        estrategias: { pregunta: "Cada día dedicas 15 minutos a un tema puntual de JavaScript. ¿Qué estrategia aplicas?", opciones: [
            { t: "Aprendizaje basado en proyectos", r: "Un proyecto aplica lo nuevo en algo real; aquí solo haces sesiones cortas." },
            { t: "Microaprendizaje", ok: true, r: "Son sesiones cortas y frecuentes sobre un tema puntual." },
            { t: "Análisis de brechas", r: "La brecha te dice qué te falta; aquí ya estás estudiando un tema concreto." }
        ] },
        brecha: { pregunta: "Una vacante pide SQL, Git e inglés técnico. Tú ya manejas SQL. ¿Cuál es tu brecha?", opciones: [
            { t: "SQL, porque es lo primero que pide", r: "SQL ya lo manejas: no es parte de la brecha." },
            { t: "Las tres habilidades", r: "La brecha solo incluye lo que te falta." },
            { t: "Git e inglés técnico", ok: true, r: "Es lo que exige la meta y todavía no tienes." }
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
    const vistos = { estrategias: new Set(), brecha: new Set() };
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
        { pregunta: "Un estudiante lleva este seguimiento personal de su aprendizaje. ¿Qué estrategia está aplicando con mayor claridad?", tabla: { titulo: "Seguimiento de tres semanas", filas: [["Semana", "Horas de estudio", "Reflexión registrada", "Ajuste de metas"], ["1", "6", "No", "No"], ["2", "7", "Sí", "No"], ["3", "5", "Sí", "Sí"]] }, opciones: ["Solo actualización profesional estructurada.", "Autoevaluación y metacognición, porque monitorea y ajusta su aprendizaje.", "Únicamente aprendizaje colaborativo, porque estudia varias semanas.", "Solo uso de recursos digitales, porque registra horas de estudio."], correcta: 1, bien: "Empezó a registrar reflexiones y en la semana 3 ajustó sus metas: se monitorea y se corrige.", mal: "La tabla no muestra trabajo con otros ni recursos usados; muestra reflexión y ajuste de metas.", objetivo: 'o1' },
        { pregunta: "Una estudiante quiere construir un ecosistema equilibrado para aprender de forma continua una nueva tecnología. ¿Qué decisión es más adecuada?", tabla: { titulo: "Recursos disponibles", filas: [["Recurso", "Tipo", "Ventaja principal"], ["Curso en Coursera", "Plataforma estructurada", "Ruta secuencial y evaluación"], ["Documentación oficial", "Fuente primaria", "Información actualizada y precisa"], ["Stack Overflow", "Comunidad técnica", "Resolución de dudas puntuales"], ["Podcast especializado", "Medio de tendencia", "Contexto y casos prácticos"]] }, opciones: ["Usar solo la documentación oficial, porque las demás fuentes son complementarias.", "Combinar curso, documentación, comunidad y medio especializado para cubrir diferentes necesidades.", "Elegir únicamente podcasts, porque resumen más rápido la información.", "Elegir solo comunidades técnicas, porque reemplazan a los cursos y a la documentación."], correcta: 1, bien: "Cada recurso cubre una necesidad distinta: ruta, precisión, dudas y contexto.", mal: "Mira la columna de ventajas: ningún recurso ofrece las cuatro, así que usar uno solo deja vacíos.", objetivo: 'o1' },
        { pregunta: "La tabla muestra cómo reparte un estudiante su tiempo de aprendizaje. ¿Qué conclusión crítica se puede inferir?", tabla: { titulo: "Dedicación por estrategia (datos ficticios de ejemplo)", filas: [["Estrategia", "Tiempo"], ["Lectura de documentación", "70 %"], ["Práctica en proyectos", "15 %"], ["Participación en comunidades", "10 %"], ["Autoevaluación", "5 %"]] }, opciones: ["El estudiante tiene un ecosistema equilibrado y no requiere ajustes.", "El estudiante se enfoca mucho en leer, pero necesita fortalecer práctica, colaboración y metacognición.", "El porcentaje alto en documentación demuestra que ya domina todas las competencias.", "La participación en comunidades no aporta al aprendizaje continuo."], correcta: 1, bien: "Dedica el 70 % a leer y solo el 30 % restante a practicar, colaborar y autoevaluarse.", mal: "Compara los porcentajes: 70 % en una sola actividad no es equilibrio, y el tiempo de lectura no prueba dominio.", objetivo: 'o1' },
        { pregunta: "Compara estos dos planes. ¿Cuál interpretación es más adecuada desde el enfoque de aprendizaje continuo?", tabla: { titulo: "Dos planes de aprendizaje", filas: [["Plan", "Descripción"], ["Plan A", "«Voy a estudiar más programación cuando tenga tiempo.»"], ["Plan B", "«Durante las próximas 6 semanas completaré 2 módulos de Python, resolveré 3 ejercicios semanales y revisaré mi avance cada domingo.»"]] }, opciones: ["El Plan A es mejor porque deja mayor libertad y no genera presión.", "El Plan B es más efectivo porque incorpora metas claras, seguimiento y temporalidad.", "Ambos planes son equivalentes porque los dos manifiestan intención de aprender.", "El Plan A es superior porque evita medir resultados y así reduce errores."], correcta: 1, bien: "El Plan B dice qué hará, cuánto, en qué plazo y cuándo revisará su avance.", mal: "«Cuando tenga tiempo» no tiene fecha ni medida; el Plan B dice qué, cuánto y cuándo se revisa.", objetivo: 'o1' },
        { pregunta: "Un estudiante compara su nivel con lo que pide una vacante. ¿Qué acción refleja mejor una estrategia de aprendizaje continuo basada en análisis de brechas?", tabla: { titulo: "Análisis de brechas", filas: [["Competencia requerida", "Nivel actual"], ["Uso de Git y trabajo colaborativo", "Básico"], ["Desarrollo con React", "Intermedio"], ["Lectura de documentación técnica en inglés", "Bajo"]] }, opciones: ["Mantener las mismas rutinas sin cambios, porque ya posee conocimientos previos.", "Priorizar un plan de estudio para Git y lectura técnica en inglés, porque son las brechas más críticas frente a la meta.", "Estudiar solo React, porque ya tiene un nivel intermedio y será más fácil avanzar.", "Esperar a postularse primero y luego decidir qué aprender."], correcta: 1, bien: "Son las competencias con nivel más bajo frente a lo que exige la vacante.", mal: "Busca los niveles más bajos de la tabla: ahí está la mayor distancia con la meta, no en React.", objetivo: 'o1' },
        { pregunta: "Tomas notas de cada curso en archivos sueltos y luego no encuentras lo que necesitas. ¿Qué uso de una herramienta de gestión del conocimiento resuelve mejor el problema?", opciones: ["Inscribirte en otro curso que repita el tema.", "Guardar las notas en un gestor como Notion u Obsidian, enlazarlas por tema y revisarlas cada semana.", "Descargar varias aplicaciones de notas y repartir los archivos entre ellas.", "Preguntar en un foro cada vez que olvides algo."], correcta: 1, bien: "Guardar, enlazar y revisar en un solo lugar te permite recuperar lo aprendido.", mal: "Repetir el curso o preguntar otra vez no organiza lo que ya sabes, y usar varias aplicaciones lo dispersa más.", objetivo: 'o1' }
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
            'revelar-brecha': b => revelarDesc('brecha', b)
        },
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: "¡Aprendes para siempre!" } }
    });
})();
