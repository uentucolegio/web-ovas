/* =========================================================
   OVA Persuasión ética y comunicación asertiva · Familia Taller
   de habilidades (Habilidades Comunicativas II, unidad 3).
   Migrado del formato anterior. El motor común (comun/motor.js)
   se encarga de la navegación, el progreso, las insignias, las
   misiones por casos y la evaluación.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-hc2-u3-persuasion-asertiva-v1',
        xpMax: 120,
        descubrimientos: ['pilares', 'tecnicas', 'habilidades'],
        iconoDescubrimientos: 'search',
        colores: ['#ddd6fe', '#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#7c3aed']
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
        'pilares': { p: '«He corregido este error en dos proyectos y también les cuento lo que no me salió bien.» ¿Qué pilar usa quien habla?',
          o: ['Pathos', 'Ethos', 'Logos'], c: 1,
          bien: 'Correcto: muestra experiencia y honestidad, y así genera confianza.',
          mal: 'Pista: no busca emocionar ni presenta datos. Muestra por qué se puede confiar en quien habla.' },
        'tecnicas': { p: 'Ante una clienta cambias «latencia» por «lo que tarda en abrir la página». ¿Qué técnica usas?',
          o: ['Adaptación al público', 'Basada en evidencia', 'Emoción responsable'], c: 0,
          bien: 'Correcto: cambias el término técnico por palabras que tu público conoce.',
          mal: 'Pista: no agregaste datos ni emociones; cambiaste las palabras según quién escucha.' },
        'habilidades': { p: 'Antes de defender tu propuesta, preguntas al equipo qué le preocupa y ajustas el mensaje. ¿Qué habilidad aplicas?',
          o: ['Carisma', 'Liderazgo', 'Escucha activa'], c: 2,
          bien: 'Correcto: comprendes al otro primero y con eso ajustas lo que vas a decir.',
          mal: 'Pista: aún no guías ni impresionas a nadie. Primero quieres comprender al otro.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta(pieza.closest('[data-tocar]'), COMPROBAR[id], b => descubrir(id, b));
    }


    /* Bloques tocables (fichas): al tocar todas las del grupo aparece su pregunta */
    const vistos = { pilares: new Set(), tecnicas: new Set(), habilidades: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) comprobar(id, pieza);
    }

    /* EVALUACIÓN: las 5 preguntas del original */
    const QUIZ = [
        { pregunta: '¿Cuál es la principal característica de la persuasión ética?',
            opciones: ['Obligar a otros a aceptar una idea', 'Influir respetando la libertad y decisión de las personas', 'Utilizar emociones para manipular', 'Evitar dar información completa'], correcta: 1,
            bien: 'La persuasión ética influye respetando la libertad y la decisión de las personas.',
            mal: 'Obligar, manipular emociones u ocultar información le quita a la otra persona la posibilidad de decidir. Busca la opción que respeta su decisión.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes acciones corresponde a comunicación asertiva?',
            opciones: ['Evitar expresar opiniones para no generar conflicto', 'Imponer ideas sin escuchar a los demás', 'Expresar ideas con claridad y respeto', 'Ignorar los puntos de vista de otros'], correcta: 2,
            bien: 'La comunicación asertiva expresa ideas con claridad y respeto.',
            mal: 'Callar es pasivo; imponer o ignorar a los demás es agresivo. Lo asertivo combina claridad y respeto.', objetivo: 'o2' },
        { pregunta: '¿Qué diferencia a la persuasión ética de la manipulación?',
            opciones: ['La persuasión utiliza datos', 'La manipulación es más rápida', 'La persuasión es transparente y la manipulación engañosa', 'No existe diferencia'], correcta: 2,
            bien: 'La persuasión es transparente; la manipulación oculta, exagera o engaña.',
            mal: 'Las dos pueden usar datos, y la rapidez no las distingue. Fíjate en si se muestra o se oculta la información.', objetivo: 'o3' },
        { pregunta: '¿Cuál es un ejemplo de comunicación asertiva en un equipo de trabajo?',
            opciones: ['«Tu trabajo está mal hecho»', '«No diré nada para evitar problemas»', '«He notado algunos errores, ¿podemos revisarlos juntos?»', '«Siempre haces todo mal»'], correcta: 2,
            bien: 'Señala el hecho sin atacar y propone una acción compartida.',
            mal: 'La asertividad señala el hecho sin atacar y propone una acción compartida.', objetivo: 'o4' },
        { pregunta: '¿Cuál es el propósito de la persuasión ética en contextos profesionales?',
            opciones: ['Ganar discusiones a toda costa', 'Imponer decisiones', 'Construir acuerdos basados en respeto y argumentos', 'Evitar cualquier tipo de comunicación'], correcta: 2,
            bien: 'La persuasión ética construye acuerdos basados en respeto y argumentos.',
            mal: 'Ganar a toda costa o imponer rompe la libertad de decisión, y callar no persuade. La persuasión ética busca acuerdos.', objetivo: 'o5' }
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
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Ya persuades y te comunicas con ética y asertividad!' } }
    });
})();
