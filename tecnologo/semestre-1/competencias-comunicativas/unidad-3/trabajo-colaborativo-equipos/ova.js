/* =========================================================
   OVA Trabajo colaborativo en equipos · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   (misiones 1 y 2) y la evaluación. Aquí va solo lo propio de este
   OVA: los seis descubrimientos del contenido y la misión 3
   (constructor de acuerdo de equipo).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-trabajo-colaborativo-equipos-v1',
        xpMax: 160,                                // misiones 30 + 40 + 30 y 6 descubrimientos de 10
        descubrimientos: ['colaborar', 'importancia', 'roles', 'habilidades', 'problemas', 'estrategias'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, completarMision, retro, registrar, estado, MOVIL } = ova;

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
        'colaborar': { p: '¿Cuál de estos equipos está colaborando?',
          o: ['«Repartimos las pantallas y las juntamos el último día»', '«Cada semana integramos las partes y ajustamos entre todos»', '«Quien más sabe terminó lo de los demás»'], c: 1,
          bien: 'Correcto: hay interacción y la solución se construye en conjunto.',
          mal: 'Pista: repartir y juntar al final, o dejarle todo a una persona, es trabajo en grupo sin colaboración.' },
        'importancia': { p: 'Al revisar juntos el código, el equipo encuentra un error antes de publicar. ¿Qué beneficio obtiene?',
          o: ['Integración de habilidades', 'Resolución de complejidad', 'Calidad del producto'], c: 2,
          bien: 'Correcto: la revisión conjunta mejora la estabilidad del resultado final.',
          mal: 'Pista: fíjate en qué mejora cuando se corrige un error antes de publicar.' },
        'roles': { p: 'Prueba el formulario con un campo vacío y reporta el fallo que encontró. ¿Qué rol cumple?',
          o: ['Tester', 'Líder', 'Analista'], c: 0,
          bien: 'Correcto: verifica el funcionamiento y aporta evidencia para mejorar.',
          mal: 'Pista: no coordina al equipo ni define requerimientos. Busca fallos.' },
        'habilidades': { p: '«Me equivoqué al subir los cambios, ¿me ayudan a corregirlo?» ¿Qué habilidad del equipo permite decir esto?',
          o: ['Compromiso', 'Confianza', 'Respeto e inclusión'], c: 1,
          bien: 'Correcto: con confianza se admiten errores y se pide ayuda sin miedo.',
          mal: 'Pista: piensa en qué hace posible admitir un error delante de los demás.' },
        'problemas': { p: 'Dos personas programaron la misma función sin saberlo. ¿Qué problema tuvo el equipo?',
          o: ['Conflictos no gestionados', 'Falta de compromiso', 'Falta de comunicación'], c: 2,
          bien: 'Correcto: nadie compartió en qué estaba trabajando.',
          mal: 'Pista: las dos trabajaron y no discutieron. Faltó compartir los avances.' },
        'estrategias': { p: 'Una persona escribe el código, la otra lo revisa y guía en vivo, y luego cambian. ¿Qué estrategia usan?',
          o: ['Jigsaw', 'Pair Programming', 'Peer Review'], c: 1,
          bien: 'Correcto: programan juntas y alternan los roles de driver y navigator.',
          mal: 'Pista: no es una revisión al final ni un tema repartido por partes. Trabajan a la vez en el mismo código.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta($('.usos-grid', lamina), COMPROBAR[id], b => descubrir(id, b));
    }


    /* Fábrica de descubrimiento: notas tocables → ficha */
    function descubrimiento(prefijo, datos, descId) {
        const vistos = new Set();
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('vista');
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size + (vistos.has(b.dataset[prefijo]) ? 0 : 1)} de ${datos.length} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const lista = $('[data-' + prefijo + '-items]');
            if (lista) lista.innerHTML = (d.items || []).map(i => `<li>${i}</li>`).join('');
            vistos.add(b.dataset[prefijo]);
            if (vistos.size === datos.length) comprobar(descId, b);
        };
    }

    /* =====================================================
       CONTENIDO · datos de cada lámina
       ===================================================== */
    const RASGOS = [
        { t: 'Meta común', x: 'Todo el equipo entiende qué problema resuelve y por qué importa.' },
        { t: 'Interacción alta', x: 'Se conversa, se integra, se revisa y se ajusta en conjunto lo que cada quien produce.' },
        { t: 'Responsabilidad compartida', x: 'El resultado no depende de una sola persona, sino de la coordinación del conjunto.' },
        { t: 'Construcción conjunta', x: 'Las soluciones se construyen juntas, no se ensamblan al final.' }
    ];
    const verRasgo = descubrimiento('rasgo', RASGOS, 'colaborar');

    const BENEFICIOS = [
        { t: 'Integración de habilidades', x: 'Backend, frontend, analítica, pruebas y documentación se complementan entre sí.' },
        { t: 'Resolución de complejidad', x: 'Los problemas grandes se abordan mejor cuando el equipo cruza perspectivas técnicas y funcionales.' },
        { t: 'Calidad del producto', x: 'La revisión conjunta mejora consistencia, claridad y estabilidad del sistema final.' },
        { t: 'Productividad sostenible', x: 'Una buena colaboración evita reprocesos, cuellos de botella y trabajo duplicado.' }
    ];
    const verBen = descubrimiento('ben', BENEFICIOS, 'importancia');

    const ROLES = [
        { t: 'Líder', x: 'Coordina al equipo, da seguimiento, ayuda a priorizar y sostiene el ritmo de trabajo.',
          items: ['Pregunta clave: ¿el equipo tiene claridad sobre el siguiente paso y el entregable esperado?'] },
        { t: 'Desarrollador', x: 'Implementa soluciones, construye funcionalidades y colabora en la integración técnica.',
          items: ['Pregunta clave: ¿la solución técnica conversa bien con las otras partes del sistema?'] },
        { t: 'Analista', x: 'Define requerimientos, traduce necesidades y ayuda a mantener foco en el problema real.',
          items: ['Pregunta clave: ¿la necesidad del usuario quedó bien traducida al trabajo del equipo?'] },
        { t: 'Tester', x: 'Verifica el funcionamiento, detecta fallos y aporta evidencia para mejorar calidad.',
          items: ['Pregunta clave: ¿qué casos de prueba muestran si el resultado cumple lo esperado?'] }
    ];
    const verRol = descubrimiento('rol', ROLES, 'roles');

    const HABILIDADES = [
        { t: 'Comunicación efectiva', x: 'Permite compartir avances, aclarar dudas y reducir ambigüedades.',
          items: ['Práctica: compartir estado, bloqueos y próximos pasos de forma breve y constante.'] },
        { t: 'Confianza', x: 'Hace posible pedir ayuda, admitir errores y apoyarse sin defensividad.',
          items: ['Práctica: tratar los errores como oportunidades de mejora, no como armas contra alguien.'] },
        { t: 'Compromiso', x: 'Implica sostener el esfuerzo conjunto y cuidar el objetivo del equipo.',
          items: ['Práctica: cumplir acuerdos, avisar bloqueos a tiempo y mantener foco en la meta común.'] },
        { t: 'Respeto e inclusión', x: 'Valorar ideas distintas mejora la calidad de las decisiones colectivas.',
          items: ['Práctica: escuchar argumentos, reconocer aportes y evitar descalificaciones personales.'] }
    ];
    const verHab = descubrimiento('hab', HABILIDADES, 'habilidades');

    const PROBLEMAS = [
        { t: 'Falta de comunicación', x: 'Se traduce en avances no compartidos, suposiciones y dependencia invisible entre tareas.',
          items: ['En el proyecto: el equipo descubre tarde que dos personas resolvían lo mismo o que una dependencia estaba bloqueada.', 'Intervención: visibilidad diaria sobre qué se hizo, qué sigue y qué bloquea.'] },
        { t: 'Desorganización', x: 'Aparece cuando no hay claridad sobre tareas, tiempos, prioridades o entregables.',
          items: ['En el proyecto: se frena el sprint porque una entrega crítica no estuvo lista cuando el resto la necesitaba.', 'Intervención: roles claros con responsables y alcance de cada tarea.'] },
        { t: 'Conflictos no gestionados', x: 'Las diferencias de opinión se vuelven personales o se silencian hasta explotar.',
          items: ['En el proyecto: una discusión técnica se estanca porque nadie escucha razones ni datos para comparar opciones.', 'Intervención: retroalimentación temprana antes de que crezca el conflicto.'] },
        { t: 'Falta de compromiso', x: 'Algunas personas se desconectan del proceso y dejan la carga en otros integrantes.',
          items: ['En el proyecto: el equipo entero paga el ritmo de quien no reporta ni entrega.', 'Intervención: acuerdos explícitos por escrito sobre criterios, tiempos y formas de colaborar.'] }
    ];
    const verProb = descubrimiento('prob', PROBLEMAS, 'problemas');

    const ESTRATEGIAS = [
        { t: 'Aprendizaje Basado en Proyectos (ABP)', x: 'Ideal para integrar múltiples competencias mediante una solución real o simulada.' },
        { t: 'Trabajo colaborativo estructurado', x: 'Organiza roles, tareas y tiempos cuando el equipo necesita más claridad inicial.' },
        { t: 'Scrum adaptado al aula', x: 'Funciona con backlog, sprints, reuniones breves y entregas parciales.' },
        { t: 'Jigsaw', x: 'Cada integrante estudia una parte y luego la enseña al resto del equipo.' },
        { t: 'Pair Programming', x: 'Dos personas programan juntas alternando los roles de driver y navigator.' },
        { t: 'Brainstorming', x: 'Genera ideas múltiples sin juzgarlas de inmediato para abrir posibilidades.' },
        { t: 'Peer Review', x: 'Revisión entre pares para mejorar calidad, pensamiento crítico y estándares profesionales antes de una entrega final.' }
    ];
    const verEst = descubrimiento('est', ESTRATEGIAS, 'estrategias');

    /* =====================================================
       ACTIVIDADES · Misión 3: constructor de acuerdo de equipo
       ===================================================== */
    const ACUERDOS = {
        proyecto: {
            inventario: 'Nuestro equipo desarrollará un sistema de inventario con foco en organización, visibilidad y control de existencias.',
            pedidos: 'Nuestro equipo construirá un sistema básico de pedidos que permita registrar, seguir y organizar solicitudes de clientes.',
            web: 'Nuestro equipo desarrollará una página web para un negocio local con foco en claridad, estructura y experiencia básica del usuario.'
        },
        foco: {
            roles: 'Definiremos responsabilidades claras para evitar cruces, vacíos o duplicidad de trabajo entre integrantes.',
            comunicacion: 'Mantendremos comunicación constante para compartir avances, bloqueos y decisiones importantes durante el proceso.',
            revision: 'Acordaremos momentos de revisión conjunta para detectar errores temprano y mejorar la calidad del resultado.'
        },
        dinamica: {
            scrum: 'Trabajaremos en un sprint corto con seguimiento periódico y entregables parciales visibles.',
            pair: 'Usaremos programación en pareja en tareas críticas para fortalecer aprendizaje y reducir errores.',
            peer: 'Aplicaremos revisión entre pares antes de cada entrega para afinar calidad y consistencia.'
        }
    };
    /* El XP de la misión llega al responder bien esta pregunta */
    const PREGUNTA_M3 = { p: 'Este acuerdo dice: «Haremos el sistema de pedidos entre los cuatro y lo revisaremos antes de entregar». ¿Qué le falta?',
        o: ['El castigo para quien falle', 'Quién hace cada parte y para cuándo', 'El lenguaje de programación favorito del equipo'], c: 1,
        bien: 'Correcto: sin responsables ni fechas, nadie sabe qué debe entregar ni cuándo.',
        mal: 'Pista: piensa en lo que evita la desorganización: tareas, tiempos y entregables claros.' };
    function generarAcuerdo() {
        const p = $('[data-acu="proyecto"]').value, f = $('[data-acu="foco"]').value, d = $('[data-acu="dinamica"]').value;
        if (!p || !f || !d) return retro('m3', false, 'Faltan datos: selecciona el proyecto, el foco de colaboración y la dinámica.');
        $('[data-acu-vista]').innerHTML = `${ACUERDOS.proyecto[p]}<br><br>${ACUERDOS.foco[f]}<br><br>${ACUERDOS.dinamica[d]}`;
        registrar(gsap.fromTo('[data-acu-vista]', { opacity: .3 }, { opacity: 1, duration: .4 }));
        if (!estado.misiones.m3) {
            const grilla = $('[data-acu-vista]').closest('.pitch-grid');
            if ($('.comprueba', grilla.parentElement)) return;
            retro('m3', true, 'Acuerdo listo. Ahora contesta la pregunta para ganar la misión.');
            pregunta(grilla, PREGUNTA_M3, b => {
                completarMision('m3', 'pactante', 30, b);
                retro('m3', true, '¡Misión completada! Proyecto + foco + dinámica por escrito: así nace un acuerdo de equipo.');
            });
        }
    }
    function limpiarAcuerdo() {
        $$('[data-acu]').forEach(x => { x.value = ''; });
        $('[data-acu-vista]').textContent = 'Elige las tres opciones y genera el acuerdo para iniciar el trabajo del equipo.';
    }

    /* =====================================================
       EVALUACIÓN: 3 preguntas originales y 2 que miden o2 (roles) y o4 (habilidades)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'El trabajo colaborativo se caracteriza por:',
          opciones: ['Trabajo individual', 'División sin interacción', 'Construcción conjunta', 'Falta de comunicación'],
          correcta: 2, bien: '¡Correcto! Se construye junto, con interacción y responsabilidad compartida.', mal: 'Pista: dividir tareas sin intercambio es trabajo en grupo, no colaboración.', objetivo: 'o1' },
        { pregunta: '¿Quién traduce las necesidades del negocio en requerimientos claros?',
          opciones: ['El tester', 'El analista', 'El líder', 'El desarrollador'],
          correcta: 1, bien: 'Exacto: el analista define los requerimientos y mantiene el foco en el problema real.', mal: 'Pista: el líder coordina, el desarrollador construye y el tester verifica.', objetivo: 'o2' },
        { pregunta: 'Una compañera no puede avanzar porque depende de tu parte. ¿Qué haces?',
          opciones: ['Espero a la próxima reunión para contarlo', 'Termino mi parte sin decir nada', 'Aviso el estado y acordamos cómo desbloquearla', 'Le sugiero que haga ella mi parte'],
          correcta: 2, bien: 'Correcto: avisar a tiempo y acordar una salida muestra comunicación y compromiso.', mal: 'Pista: callar, esperar o pasarle tu trabajo mantiene el bloqueo. Piensa en avisar y acordar.', objetivo: 'o4' },
        { pregunta: '¿Qué metodología se caracteriza por trabajar en ciclos cortos con entregas parciales y reuniones frecuentes?',
          opciones: ['Aprendizaje Basado en Proyectos', 'Técnica Jigsaw', 'Metodología Ágil (Scrum)', 'Brainstorming'],
          correcta: 2, bien: 'Exacto: Scrum adaptado al aula usa backlog, sprints y entregas incrementales.', mal: 'Pista: ciclos cortos + reuniones breves + entregas parciales = Scrum.', objetivo: 'o3' },
        { pregunta: '¿En cuál metodología cada estudiante aprende una parte del tema y luego la enseña a su equipo?',
          opciones: ['Pair Programming', 'Jigsaw (rompecabezas)', 'Peer Review', 'Trabajo colaborativo estructurado'],
          correcta: 1, bien: '¡Correcto! Jigsaw reparte el conocimiento y cada quien enseña su pieza.', mal: 'Pista: como un rompecabezas: cada uno aporta su pieza para completar el tema.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.rasgo !== undefined) return verRasgo(b);
        if (b.dataset.ben !== undefined) return verBen(b);
        if (b.dataset.rol !== undefined) return verRol(b);
        if (b.dataset.hab !== undefined) return verHab(b);
        if (b.dataset.prob !== undefined) return verProb(b);
        if (b.dataset.est !== undefined) return verEst(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'acu-generar': generarAcuerdo, 'acu-limpiar': limpiarAcuerdo },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes cuándo un grupo es un equipo de verdad y cómo organizarlo.' }
        }
    });
})();
