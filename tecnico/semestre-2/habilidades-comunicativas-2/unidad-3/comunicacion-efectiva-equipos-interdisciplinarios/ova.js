/* =========================================================
   OVA Comunicación efectiva en equipos interdisciplinarios ·
   Familia Taller de habilidades (Habilidades Comunicativas II,
   unidad 3). Migrado del formato anterior. El motor común
   (comun/motor.js) se encarga de la navegación, el progreso,
   las insignias, las misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-equipos-interdisciplinarios-v1',
        xpMax: 120,
        descubrimientos: ['roles', 'barreras', 'lenguaje'],
        iconoDescubrimientos: 'search',
        colores: ['#bae6fd', '#ddd6fe', '#fef08a', '#bbf7d0', '#fbcfe8', '#7c3aed']
    });
    const { $, $$, descubrir, registrar, estado, MOVIL } = ova;

    /* =====================================================
       PREGUNTA BREVE: aparece al terminar de explorar una lámina;
       el XP llega al acertar, con pista y reintento si se falla
       ===================================================== */
    function pregunta(ancla, q, alAcertar) {
        const caja = document.createElement('div');
        caja.className = 'm3-caso comprueba';
        caja.setAttribute('role', 'group');
        caja.setAttribute('aria-label', 'Pregunta breve');
        caja.setAttribute('aria-live', 'polite');
        ancla.after(caja);
        caja.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div>${q.o.map(t => `<button type="button">${t}</button>`).join('')}</div><p class="retro"></p>`;
        const botones = $$('button', caja), r = $('.retro', caja);
        botones.forEach((b, i) => b.addEventListener('click', () => {
            if (caja.classList.contains('resuelto')) return;
            const ok = i === q.c;
            botones.forEach(x => x.classList.remove('mal'));
            b.classList.add(ok ? 'ok' : 'mal');
            r.className = 'retro ' + (ok ? 'ok' : 'mal');
            r.textContent = ok ? q.bien : q.mal;
            if (ok) { caja.classList.add('resuelto'); alAcertar(b); }
        }));
        if (MOVIL) caja.scrollIntoView({ behavior: 'auto', block: 'nearest' });
    }
    const COMPROBAR = {
        'roles': { p: 'Los usuarios abandonan el registro porque no entienden qué paso sigue. ¿Quién revisa primero ese recorrido?',
          o: ['Programación', 'Diseño UX/UI', 'Negocio y análisis'], c: 1,
          bien: 'Correcto: diseño cuida la claridad del recorrido y luego lo coordina con las otras áreas.',
          mal: 'Pista: el problema está en la claridad del recorrido, no en el código ni en las prioridades.' },
        'barreras': { p: '«Como nadie preguntó nada, di por hecho que el cambio había quedado claro.» ¿Qué barrera aparece?',
          o: ['Lenguaje técnico excesivo', 'Diferencias de enfoque', 'Suposiciones'], c: 2,
          bien: 'Correcto: nadie verificó si todos habían entendido lo mismo.',
          mal: 'Pista: no hay jerga ni choque entre áreas. Fíjate en «di por hecho».' },
        'lenguaje': { p: '¿Qué mensaje le sirve a la dueña de una tienda que no es técnica?',
          o: ['«Ahora tus clientes verán el catálogo en menos tiempo»', '«Optimizamos las consultas a la base de datos»', '«Refactorizamos el módulo del catálogo»'], c: 0,
          bien: 'Correcto: habla del beneficio y no exige saber de programación.',
          mal: 'Pista: «consultas» y «refactorizar» son términos de desarrollo. Busca el beneficio para sus clientes.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta(pieza.closest('[data-tocar]'), COMPROBAR[id], b => descubrir(id, b));
    }


    /* Bloques tocables (fichas): al tocar todas las del grupo aparece su pregunta */
    const vistos = { roles: new Set(), barreras: new Set(), lenguaje: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id, pieza);
    }

    /* EVALUACIÓN: 4 preguntas del original y 1 que mide o5 (conflictos) */
    const QUIZ = [
        { pregunta: '¿Qué caracteriza a un equipo interdisciplinario?',
            opciones: ['Todos los miembros tienen la misma formación', 'Está conformado por personas de diferentes áreas que colaboran', 'Cada integrante trabaja de manera independiente', 'Solo participan desarrolladores'], correcta: 1,
            bien: 'El equipo interdisciplinario reúne personas de diferentes áreas que colaboran en un objetivo común.',
            mal: 'Si todos tienen la misma formación o trabajan por separado, no es interdisciplinario. Busca la opción que une áreas distintas y colaboración.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el principal objetivo de la comunicación en equipos interdisciplinarios?',
            opciones: ['Imponer ideas técnicas', 'Evitar reuniones', 'Coordinar acciones y lograr objetivos comunes', 'Reducir la participación del equipo'], correcta: 2,
            bien: 'La comunicación efectiva coordina acciones y acerca al equipo a los objetivos comunes.',
            mal: 'Imponer, evitar reuniones o reducir la participación aísla a las áreas. Piensa en lo que el equipo necesita para avanzar junto.', objetivo: 'o4' },
        { pregunta: '¿Cuál es una barrera común en la comunicación interdisciplinaria?',
            opciones: ['Uso de lenguaje claro', 'Escucha activa', 'Retroalimentación constructiva', 'Uso excesivo de tecnicismos'], correcta: 3,
            bien: 'El uso excesivo de tecnicismos deja por fuera a interlocutores de otras áreas.',
            mal: 'El lenguaje claro, la escucha activa y la retroalimentación ayudan; los tecnicismos sin explicar dejan por fuera a otras áreas.', objetivo: 'o3' },
        { pregunta: '¿Qué estrategia mejora la comunicación con personas no técnicas?',
            opciones: ['Adaptar el lenguaje al interlocutor', 'Usar más términos complejos', 'Hablar rápidamente', 'Evitar explicar detalles'], correcta: 0,
            bien: 'Adaptar el lenguaje al interlocutor hace comprensible la idea para quien no es técnico.',
            mal: 'Más términos, más velocidad o menos explicación alejan a quien no es técnico. Piensa en qué necesita entender esa persona.', objetivo: 'o2' },
        { pregunta: 'Dos áreas no se ponen de acuerdo sobre la prioridad de una función. ¿Qué conviene hacer primero?',
            opciones: ['Que decida quien más sabe', 'Aplazar el tema hasta la entrega', 'Escuchar a todas las partes antes de tomar posición', 'Votar sin discutir'], correcta: 2,
            bien: 'Primero se escucha a todas las partes; después se identifica el problema, se proponen soluciones y se acuerda.',
            mal: 'Decidir, votar o aplazar sin conocer las razones deja vivo el conflicto. Recuerda el primero de los cuatro pasos.', objetivo: 'o5' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        alClic,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya te comunicas como un profesional en equipos interdisciplinarios!' } }
    });
})();
