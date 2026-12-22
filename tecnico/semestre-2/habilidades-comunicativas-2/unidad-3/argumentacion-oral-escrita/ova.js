/* =========================================================
   OVA Argumentación oral y escrita · Familia Taller de
   habilidades (Habilidades Comunicativas II, unidad 3).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-argumentacion-v1',
        xpMax: 120,
        descubrimientos: ['elementos', 'estructura', 'tipos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#bae6fd', '#bbf7d0', '#fbcfe8', '#ddd6fe', '#7c3aed']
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
        'elementos': { p: '¿Cuál frase cumple los elementos de un argumento útil?',
          o: ['«Ese menú no me gusta»', '«Quien hizo ese menú no sabe diseñar»', '«El menú debe simplificarse porque tres usuarios no encontraron el botón de pago»'], c: 2,
          bien: 'Correcto: dice qué cambiar, da una razón que se puede verificar y no ataca a nadie.',
          mal: 'Pista: una frase solo opina y otra ataca a la persona. Busca la que da una razón verificable.' },
        'estructura': { p: 'La tesis es «Hay que probar la página en el celular». ¿Qué parte del argumento es esta frase? «En la tienda de doña Rosa, dos clientes no pudieron pagar desde el celular.»',
          o: ['Tesis', 'Ejemplo', 'Conclusión'], c: 1,
          bien: 'Correcto: es un caso concreto que hace visible la idea.',
          mal: 'Pista: la frase no defiende la idea ni la cierra; cuenta un caso concreto.' },
        'tipos': { p: '«Probamos la página con diez usuarios y siete no encontraron el botón de inscripción.» ¿Qué tipo de argumento es?',
          o: ['Autoridad', 'Ejemplo o analogía', 'Hechos o evidencias'], c: 2,
          bien: 'Correcto: se apoya en el resultado de una prueba que se puede verificar.',
          mal: 'Pista: no cita a un experto ni hace una comparación. Fíjate en los números de la prueba.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta(pieza.closest('[data-tocar]'), COMPROBAR[id], b => descubrir(id, b));
    }


    /* Bloques tocables (fichas): al tocar todas las del grupo aparece su pregunta */
    const vistos = { elementos: new Set(), estructura: new Set(), tipos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id, pieza);
    }

    /* EVALUACIÓN: 4 preguntas del original y 1 que mide o4 (oral y escrita) */
    const QUIZ = [
        { pregunta: '¿Qué significa argumentar?',
            opciones: ['Dar una opinión sin explicación', 'Explicar una idea con razones claras', 'Copiar información de internet', 'Escribir textos largos'], correcta: 1,
            bien: 'Argumentar es explicar una idea con razones claras y sustentarla.',
            mal: 'Argumentar es explicar una idea con razones claras, no solo opinar.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el orden correcto de la estructura argumentativa?',
            opciones: ['Ejemplo, idea, conclusión, razón', 'Idea, razón, ejemplo, conclusión', 'Conclusión, ejemplo, idea, razón', 'Razón, idea, conclusión, ejemplo'], correcta: 1,
            bien: 'La estructura es: idea (tesis) → razón → ejemplo → conclusión.',
            mal: 'La estructura es: idea (tesis) → razón → ejemplo → conclusión.', objetivo: 'o3' },
        { pregunta: '¿En cuál de los siguientes casos se usa la argumentación en el contexto laboral?',
            opciones: ['Cuando juegas videojuegos', 'Cuando explicas una decisión técnica en un proyecto', 'Cuando ves redes sociales', 'Cuando escribes mensajes personales'], correcta: 1,
            bien: 'Explicar una decisión técnica en un proyecto requiere argumentar con razones.',
            mal: 'En el contexto laboral argumentas cuando explicas una decisión técnica.', objetivo: 'o5' },
        { pregunta: '¿Cuál de las siguientes opciones es un buen argumento?',
            opciones: ['«Eso está mal»', '«No me gusta eso»', '«Ese diseño puede mejorar porque dificulta la lectura del usuario»', '«Eso no sirve»'], correcta: 2,
            bien: 'Un buen argumento explica qué puede mejorarse y por qué.',
            mal: 'Un buen argumento da una razón clara, no solo una opinión.', objetivo: 'o1' },
        { pregunta: '¿Qué ventaja tiene la argumentación escrita frente a la oral?',
            opciones: ['Se ajusta al instante según la reacción del público', 'Se apoya en la voz y los gestos', 'Permite planificar y deja registro permanente', 'Evita tener que dar razones y ejemplos'], correcta: 2,
            bien: 'Al escribir puedes planificar, precisar las palabras y dejar constancia de lo que dijiste.',
            mal: 'Ajustarse al instante y usar la voz son fortalezas de lo oral, y ambas formas necesitan razones. Piensa en lo que queda guardado en un informe.', objetivo: 'o4' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya argumentas oralmente y por escrito como un profesional!' } }
    });
})();
