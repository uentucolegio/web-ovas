/* =========================================================
   OVA Revisión y corrección de textos · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión por casos
   (misión 1) y la evaluación. Aquí va solo lo propio de este OVA:
   los cinco descubrimientos del contenido y la misión 2
   (detective de la redacción, que se guarda en este navegador).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-revision-correccion-textos-v1',
        xpMax: 120,                                // misiones 30 + 40 y 5 descubrimientos de 10
        descubrimientos: ['proceso', 'tipos', 'etapas', 'errores', 'estrategias'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-revision-correccion-textos-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();

    async function copiar(texto, idRetro) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} Texto copiado. Pégalo en tu trabajo o en el aula virtual.`);
    }

    /* =====================================================
       CONTENIDO · 3.1 La escritura es un proceso
       ===================================================== */
    const ETAPAS = [
        { t: 'Planificación', x: 'Decidir qué se va a decir, a quién y con qué orden, antes de escribir.',
          s: 'En software sería entender el problema antes de programar.' },
        { t: 'Redacción', x: 'Poner las ideas en texto, sin detenerse todavía a pulir.',
          s: 'El primer borrador se escribe completo, aunque quede imperfecto.' },
        { t: 'Revisión', x: 'Analizar el texto críticamente: detectar qué falla en el contenido y en la forma.',
          s: 'Como la prueba de un programa: permite identificar errores antes de que el producto sea entregado.' },
        { t: 'Corrección', x: 'Aplicar los cambios detectados: reescribir, reorganizar y pulir el texto.',
          s: 'Como la depuración: se corrige la falla y se mejora la calidad del producto final.' }
    ];
    let etapa = 0;
    function pintarEtapa() {
        const e = ETAPAS[etapa];
        $$('[data-etapas] li').forEach((li, i) => { li.classList.toggle('activo', i === etapa); li.classList.toggle('hecho', i < etapa); });
        $('[data-etapa-capa]').textContent = `Etapa ${etapa + 1} de ${ETAPAS.length}`;
        $('[data-etapa-titulo]').textContent = e.t;
        $('[data-etapa-texto]').textContent = e.x;
        const s = $('[data-etapa-senal]'); s.hidden = false; s.innerHTML = `${I('code-xml')} ${e.s}`;
    }
    function siguienteEtapa(b) {
        etapa = (etapa + 1) % ETAPAS.length;
        pintarEtapa();
        if (etapa === ETAPAS.length - 1) descubrir('proceso', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Tres tipos de revisión
       ===================================================== */
    const REVISIONES = [
        { t: 'Revisión de contenido', x: 'Se centra en el significado del texto y en la organización de las ideas. Verifica la claridad del mensaje, la coherencia entre ideas y el cumplimiento del propósito del texto.',
          e: '❌ «El sistema es importante y tiene varias funciones que ayudan al usuario.» → ✅ «El sistema facilita la gestión de usuarios mediante funciones de registro, consulta y actualización de información.» Se reemplazan ideas vagas por información específica.' },
        { t: 'Revisión gramatical y ortográfica', x: 'Busca corregir errores de ortografía y de puntuación.',
          e: '❌ «El sofware permite al usuario ingresar datos los cuales son procesados por el sistema» → ✅ «El software permite al usuario ingresar datos, los cuales son procesados por el sistema.»' },
        { t: 'Revisión de estilo', x: 'Se enfoca en mejorar la fluidez, la claridad y la adecuación del lenguaje al contexto.',
          e: '❌ «En el presente documento se procede a realizar la explicación del desarrollo del sistema.» → ✅ «Este documento explica el desarrollo del sistema.»' }
    ];
    const revVistas = new Set();
    function verRevision(b) {
        const r = REVISIONES[+b.dataset.rev];
        $$('[data-rev]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-rev-capa]').textContent = `${revVistas.size + (revVistas.has(b.dataset.rev) ? 0 : 1)} de 3 tipos explorados`;
        $('[data-rev-titulo]').textContent = r.t;
        $('[data-rev-texto]').textContent = r.x;
        const e = $('[data-rev-ejemplo]'); e.hidden = false; e.innerHTML = `${I('pen-line')} ${r.e}`;
        revVistas.add(b.dataset.rev);
        if (revVistas.size === REVISIONES.length) descubrir('tipos', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Las cinco etapas de la corrección
       ===================================================== */
    const FASES = [
        { t: 'Revisión global (contenido y coherencia)', items: ['¿El texto cumple su propósito?', '¿Se entiende la idea principal?', '¿Tiene coherencia y unidad temática?'],
          s: 'Estrategias: leer en voz alta, subrayar las ideas principales de cada párrafo y preguntarse «¿tiene sentido? ¿responde a lo que se me pidió?».' },
        { t: 'Revisión de la estructura (organización)', items: ['¿Hay una introducción clara, un desarrollo ordenado y una conclusión pertinente?', '¿Cada párrafo desarrolla una idea específica?', '¿Las ideas están conectadas lógicamente?'],
          s: 'Estrategias: hacer un esquema del texto (tipo mapa mental o llaves) y revisar conectores y frases de transición (además, por lo tanto, sin embargo…).' },
        { t: 'Revisión de estilo (claridad y redacción)', items: ['¿Las frases son claras y directas?', '¿Se evitan repeticiones y palabras innecesarias?', '¿El lenguaje es adecuado para el lector?'],
          s: 'Estrategias: eliminar palabras repetidas o vagas, reemplazar verbos genéricos («hacer», «decir») por otros más precisos y cambiar frases largas por oraciones más simples.' },
        { t: 'Revisión gramatical y ortográfica', items: ['¿Hay errores de ortografía o puntuación?', '¿Los tiempos verbales son correctos?', '¿Hay concordancia entre sujeto y verbo?'],
          s: 'Estrategias: usar correctores digitales (Word, LanguageTool), leer el texto al revés palabra por palabra y usar una lista de reglas gramaticales básicas.' },
        { t: 'Revisión externa y retroalimentación', items: ['¿Alguien más entiende bien el texto?', '¿Hay sugerencias o cambios que lo mejoren?'],
          s: 'Estrategias: pedir a un compañero que lo lea y dé su opinión, usar una rúbrica o guía de evaluación y comparar con textos modelo bien escritos.' }
    ];
    let fase = 0;
    function pintarFase() {
        const f = FASES[fase];
        $$('[data-fases] li').forEach((li, i) => { li.classList.toggle('activo', i === fase); li.classList.toggle('hecho', i < fase); });
        $('[data-fase-capa]').textContent = `Etapa ${fase + 1} de ${FASES.length} · ${f.t.split(' (')[0]}`;
        $('[data-fase-titulo]').textContent = f.t;
        $('[data-fase-items]').innerHTML = f.items.map(t => `<li>${t}</li>`).join('');
        const s = $('[data-fase-senal]'); s.hidden = false; s.innerHTML = `${I('lightbulb')} ${f.s}`;
    }
    function siguienteFase(b) {
        fase = (fase + 1) % FASES.length;
        pintarFase();
        if (fase === FASES.length - 1) descubrir('etapas', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Los errores más comunes
       ===================================================== */
    const FALLOS = [
        { t: 'Errores ortográficos', items: ['Acentos: «camion» → «camión», «arbol» → «árbol»', 'Mayúsculas: «en españa» → «en España»', 'Confusión b/v: «ber» → «ver», «baca» vs «vaca»', 'Confusión c/s/z: «casa» vs «caza», «siento» vs «ciento»'] },
        { t: 'Errores gramaticales', items: ['Uso incorrecto de tiempos verbales: mezclar presente, pasado y futuro sin coherencia', 'Falta de concordancia: «los niño juega» → «los niños juegan», «la casas blancas» → «las casas blancas»', 'Uso inapropiado o redundante de pronombres y preposiciones'] },
        { t: 'Errores de puntuación', items: ['Comas: omitir las que separan elementos o incisos, o ponerlas donde cambian el significado', 'Puntos: faltan para separar oraciones o sobran y fragmentan el texto', 'Signos de interrogación y exclamación: olvidar abrirlos o cerrarlos', 'Dos puntos, punto y coma y otros signos usados de forma inapropiada'] },
        { t: 'Errores de estilo', items: ['Repeticiones innecesarias de palabras o frases', 'Frases largas y complejas que pierden claridad', 'Lenguaje poco claro o impreciso: palabras vagas, redundantes o inadecuadas', 'Falta de coherencia y cohesión entre las ideas'] }
    ];
    const fallosVistos = new Set();
    function verFallo(b) {
        const f = FALLOS[+b.dataset.fallo];
        $$('[data-fallo]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-fallo-capa]').textContent = `${fallosVistos.size + (fallosVistos.has(b.dataset.fallo) ? 0 : 1)} de 4 familias revisadas`;
        $('[data-fallo-titulo]').textContent = f.t;
        $('[data-fallo-items]').innerHTML = f.items.map(t => `<li>${t}</li>`).join('');
        fallosVistos.add(b.dataset.fallo);
        if (fallosVistos.size === FALLOS.length) descubrir('errores', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Estrategias para revisar bien
       ===================================================== */
    const ESTRATEGIAS = [
        { t: 'Leer el texto varias veces', x: 'Cada lectura descubre cosas que la anterior dejó pasar.',
          s: 'La primera lectura es general; las siguientes pueden enfocarse en contenido, luego en forma.' },
        { t: 'Primero el contenido, luego la forma', x: 'Revisar primero las ideas y después la ortografía y el estilo.',
          s: 'No tiene sentido corregir la ortografía de un párrafo que luego vas a eliminar.' },
        { t: 'Leer el texto en voz alta', x: 'El oído detecta frases raras que el ojo normaliza.',
          s: 'Si te tropiezas al leerlo, el lector también se tropiezará.' },
        { t: 'Utilizar listas de verificación', x: 'Una lista fija evita que se te escape algo por cansancio.',
          s: 'Pregúntate: ¿el texto es claro? ¿las ideas están organizadas? ¿el vocabulario es adecuado? ¿no tiene errores ortográficos?' },
        { t: 'Solicitar retroalimentación de compañeros', x: 'Otra persona ve errores que el autor ya no ve.',
          s: 'Como la revisión externa: un par de ojos frescos es la mejor herramienta.' }
    ];
    const estrategiasVistas = new Set();
    function verEstrategia(b) {
        const e = ESTRATEGIAS[+b.dataset.est];
        $$('[data-est]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-est-capa]').textContent = `${estrategiasVistas.size + (estrategiasVistas.has(b.dataset.est) ? 0 : 1)} de 5 estrategias exploradas`;
        $('[data-est-titulo]').textContent = e.t;
        $('[data-est-items]').innerHTML = `<li>${e.x}</li>`;
        const s = $('[data-est-senal]'); s.hidden = false; s.innerHTML = `${I('check')} ${e.s}`;
        estrategiasVistas.add(b.dataset.est);
        if (estrategiasVistas.size === ESTRATEGIAS.length) descubrir('estrategias', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: detective de la redacción
       ===================================================== */
    const PROHIBIDAS = [
        ['sofware', 'Corregiste la falta de ortografía («sofware» → «software»)'],
        ['cosas importantes', 'Quitaste la expresión vaga «cosas importantes»'],
        ['en el presente documento', 'Eliminaste la muletilla «en el presente documento se procede a…»'],
        ['lo que hace', 'Evitaste la frase ambigua «es muy eficiente en lo que hace»']
    ];
    function chequeoDetective() {
        const v = valor('version').toLowerCase();
        return [
            ...PROHIBIDAS.map(([f, t]) => [t, palabras(v) > 0 && !v.includes(f)]),
            ['Escribiste una versión mejorada (mínimo 20 palabras)', palabras(v) >= 20]
        ];
    }
    function pintarChequeo() {
        const lista = chequeoDetective();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) =>
            `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
    }
    function revisarDetective(b) {
        if (estado.misiones.m2) return retro('m2', true, '¡Ya completaste esta misión! Puedes seguir mejorando tu versión y copiarla de nuevo.');
        const lista = chequeoDetective();
        const faltantes = lista.filter(([, ok]) => !ok);
        pintarChequeo();
        if (faltantes.length) return retro('m2', false, `Revisa la lista de chequeo: te falta ${faltantes.length} corrección(es).`);
        completarMision('m2', 'detective', 40, b);
        retro('m2', true, '¡Misión completada! Tu versión corrigió la ortografía, eliminó las expresiones vagas y las muletillas, y dice lo mismo con menos palabras.');
    }
    function restaurarCampos() {
        $$('[data-d]').forEach(el => { if (textos[el.dataset.d] !== undefined) el.value = textos[el.dataset.d]; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-d]')) return;
        textos[el.dataset.d] = el.value;
        guardarTextos();
        pintarChequeo();
    });

    /* =====================================================
       EVALUACIÓN: 5 preguntas del formato anterior
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La revisión de un texto hace parte del proceso de escritura y consiste en:',
          opciones: ['Escribir nuevamente todo el texto desde cero', 'Analizar críticamente el contenido y la forma para mejorarlo', 'Agregar más información para hacerlo más largo', 'Cambiar el tema principal del documento'],
          correcta: 1, bien: '¡Correcto! Revisar es analizar críticamente contenido y forma.', mal: 'Pista: revisar no es reescribir de cero ni alargar el texto.', objetivo: 'o1' },
        { pregunta: 'En el desarrollo de software, la revisión de textos se compara con la depuración de código porque:',
          opciones: ['Solo corrige errores ortográficos', 'Se realiza únicamente al final del proceso', 'Permite identificar errores antes de entregar el producto final', 'Elimina partes importantes del contenido'],
          correcta: 2, bien: 'Exacto: ambas detectan errores antes de la entrega.', mal: 'Pista: piensa en lo que la depuración busca antes de entregar.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes aspectos corresponde a la revisión gramatical y ortográfica?',
          opciones: ['Verificar la coherencia entre ideas', 'Revisar si el texto cumple su propósito', 'Corregir errores de ortografía y puntuación', 'Organizar subtítulos en el desarrollo'],
          correcta: 2, bien: '¡Bien! Ortografía y puntuación pertenecen a la revisión gramatical.', mal: 'Pista: la coherencia y el propósito se miran en la revisión de contenido.', objetivo: 'o1' },
        { pregunta: '¿Cuál es un ejemplo de error de estilo en un texto técnico?',
          opciones: ['Usar conectores adecuados', 'Dividir oraciones largas en frases más simples', 'Repetir varias veces la misma palabra innecesariamente', 'Utilizar vocabulario específico del área'],
          correcta: 2, bien: 'Exacto: repetir la misma palabra innecesariamente es un error de estilo.', mal: 'Pista: las otras opciones son buenas prácticas, no errores.', objetivo: 'o1' },
        { pregunta: 'Una estrategia adecuada para realizar una revisión efectiva es:',
          opciones: ['Leer el texto solo una vez rápidamente', 'Revisar primero la ortografía y luego el contenido', 'Leer el texto en voz alta para detectar errores', 'Evitar que otras personas lo revisen'],
          correcta: 2, bien: '¡Correcto! Leer en voz alta ayuda a detectar errores que el ojo normaliza.', mal: 'Pista: el orden correcto es primero el contenido y luego la forma.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.rev !== undefined) return verRevision(b);
        if (b.dataset.fallo !== undefined) return verFallo(b);
        if (b.dataset.est !== undefined) return verEstrategia(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            etapa: siguienteEtapa,
            fase: siguienteFase,
            'detective-revisar': revisarDetective,
            'detective-copiar': () => copiar(`TEXTO CORREGIDO\n\n${valor('version')}`, 'm2')
        },
        alClic,
        alIniciar: () => {
            restaurarCampos();
            pintarEtapa();
            pintarFase();
            pintarChequeo();
            if (estado.misiones.m2) retro('m2', true, 'Ya completaste el ejercicio del detective. Puedes mejorar tu versión y copiarla de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya revisas tus textos como depuras tu código.' }
        }
    });
})();
