/* =========================================================
   OVA Técnicas de redacción clara y concisa · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión por casos
   (misión 1) y la evaluación. Aquí va solo lo propio de este OVA:
   los cinco descubrimientos del contenido y la misión 2
   (detectives de la redacción, que se guarda en este navegador).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tecnicas-redaccion-clara-concisa-v1',
        xpMax: 120,                                // misiones 30 + 40 y 5 descubrimientos de 10
        descubrimientos: ['clara-concisa', 'caracteristicas', 'tecnicas', 'errores', 'recortes'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-tecnicas-redaccion-clara-concisa-textos';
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
       CONTENIDO · 3.1 Redacción clara vs concisa
       ===================================================== */
    const MITADES = [
        { t: 'Redacción clara', items: ['Prioriza la comprensión del mensaje', 'Evita ambigüedades', 'Organiza las ideas', 'Oraciones bien estructuradas, vocabulario preciso y coherencia entre párrafos'],
          e: '❌ «El sistema tiene opciones que hacen cosas importantes para los usuarios.» → ✅ «El sistema permite a los usuarios registrar información, consultar datos y actualizar sus perfiles.» Se eliminan las expresiones vagas y se especifican las acciones.' },
        { t: 'Redacción concisa', items: ['Prioriza la brevedad del mensaje', 'Evita redundancias', 'Reduce las palabras innecesarias', 'Sustituye frases largas por expresiones breves'],
          e: '❌ «El sistema tiene la capacidad de permitir que el usuario pueda realizar el ingreso de sus datos personales al sistema.» → ✅ «El sistema permite al usuario ingresar sus datos personales.»' }
    ];
    const mitadesVistas = new Set();
    function verMitad(b) {
        const m = MITADES[+b.dataset.mitad];
        $$('[data-mitad]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-mitad-capa]').textContent = `${mitadesVistas.size + (mitadesVistas.has(b.dataset.mitad) ? 0 : 1)} de 2 mitades exploradas`;
        $('[data-mitad-titulo]').textContent = m.t;
        $('[data-mitad-items]').innerHTML = m.items.map(t => `<li>${t}</li>`).join('');
        const e = $('[data-mitad-ejemplo]'); e.hidden = false; e.innerHTML = `${I('pen-line')} ${m.e}`;
        mitadesVistas.add(b.dataset.mitad);
        if (mitadesVistas.size === MITADES.length) descubrir('clara-concisa', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Las cinco características
       ===================================================== */
    const CARACTERISTICAS = [
        { t: 'Lenguaje simple y directo', x: 'Un estilo claro y accesible para cualquier tipo de lector: se evitan tecnicismos innecesarios, jerga especializada y frases rebuscadas.',
          e: '«A pesar del hecho de que…» → «Aunque». «Es importante destacar que…» → «Destaca».' },
        { t: 'Ideas ordenadas', x: 'Cada párrafo desarrolla una sola idea central, con coherencia interna (entre las oraciones) y externa (entre los párrafos), para que las ideas fluyan naturalmente.',
          e: 'Una idea por párrafo: si un párrafo mezcla dos temas, se divide.' },
        { t: 'Pocas palabras, mucho significado', x: 'La economía del lenguaje: decir lo máximo con lo mínimo. Lo redundante, repetitivo o innecesario se elimina; se usan verbos activos en vez de pasivos.',
          e: '«Subir para arriba» → «Subir». «Hechos reales» → «Hechos».' },
        { t: 'Buena puntuación', x: 'Los signos guían al lector: el punto finaliza ideas, la coma marca pausas breves e incisos, el punto y coma une oraciones relacionadas y los dos puntos introducen explicaciones, listas o citas.',
          e: '❌ «Voy a comprar un nuevo, teléfono porque el mío está roto.» → ✅ «Voy a comprar un nuevo teléfono porque el mío está roto.»' },
        { t: 'Sin ambigüedad', x: 'Cada frase tiene un único sentido claro: se eligen palabras precisas y se revisa que el contexto elimine las dobles interpretaciones.',
          e: '«Vio al hombre con los binoculares.» ¿Quién tiene los binoculares? ¿Quién mira a quién?' }
    ];
    const carsVistas = new Set();
    function verCaracteristica(b) {
        const c = CARACTERISTICAS[+b.dataset.car];
        $$('[data-car]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-car-capa]').textContent = `${carsVistas.size + (carsVistas.has(b.dataset.car) ? 0 : 1)} de 5 características exploradas`;
        $('[data-car-titulo]').textContent = c.t;
        $('[data-car-texto]').textContent = c.x;
        const e = $('[data-car-ejemplo]'); e.hidden = false; e.innerHTML = `${I('pen-line')} ${c.e}`;
        carsVistas.add(b.dataset.car);
        if (carsVistas.size === CARACTERISTICAS.length) descubrir('caracteristicas', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Las seis técnicas
       ===================================================== */
    const TECNICAS = [
        { t: 'Usar oraciones cortas y directas', x: 'Evita frases largas que mezclen muchas ideas: una oración por cada idea principal.',
          e: '❌ «El uso de computadoras en las escuelas ha aumentado debido a que los estudiantes las necesitan para investigar, escribir trabajos y también para comunicarse con sus profesores.» → ✅ «Los estudiantes usan computadoras para investigar, escribir y comunicarse con sus profesores.»' },
        { t: 'Eliminar palabras innecesarias', x: 'Quita redundancias, rellenos y frases que no aportan información.',
          e: '❌ «En mi opinión personal creo que el celular es una herramienta muy útil.» → ✅ «Creo que el celular es una herramienta útil.»' },
        { t: 'Elegir palabras precisas', x: 'Palabras que expresen exactamente lo que quieres decir, sin generalidades como «cosas», «algo» o «varias».',
          e: '❌ «El robot hace muchas cosas automáticamente.» → ✅ «El robot limpia, detecta obstáculos y envía alertas automáticamente.»' },
        { t: 'Evitar repeticiones', x: 'No repitas la misma idea con otras palabras si no es necesario.',
          e: '❌ «El sistema operativo de Android es un sistema operativo que se usa en muchos celulares.» → ✅ «Android es un sistema operativo común en muchos celulares.»' },
        { t: 'Ordenar las ideas lógicamente', x: 'Presenta las ideas de forma ordenada y coherente: inicio, desarrollo y cierre. Usa conectores adecuados: «además», «por eso», «sin embargo»…',
          e: 'Los conectores correctos hacen que cada idea enganche con la siguiente.' },
        { t: 'Revisar y editar', x: 'Lee el texto en voz alta para detectar errores o frases confusas, y pregúntate: ¿se entiende fácilmente? ¿se puede decir en menos palabras?',
          e: '❌ «En la actualidad de hoy en día, se puede decir que el uso del internet es una herramienta muy útil para poder acceder a la información que se encuentra disponible en la red.» → ✅ «Hoy en día, el internet es una herramienta útil para acceder a la información disponible.»' }
    ];
    let tecnica = 0;
    function pintarTecnica() {
        const t = TECNICAS[tecnica];
        $$('[data-tecnicas] li').forEach((li, i) => { li.classList.toggle('activo', i === tecnica); li.classList.toggle('hecho', i < tecnica); });
        $('[data-tecnica-capa]').textContent = `Técnica ${tecnica + 1} de ${TECNICAS.length}`;
        $('[data-tecnica-titulo]').textContent = t.t;
        $('[data-tecnica-texto]').textContent = t.x;
        const e = $('[data-tecnica-ejemplo]'); e.hidden = false; e.innerHTML = `${I('pen-line')} ${t.e}`;
    }
    function siguienteTecnica(b) {
        tecnica = (tecnica + 1) % TECNICAS.length;
        pintarTecnica();
        if (tecnica === TECNICAS.length - 1) descubrir('tecnicas', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Errores frecuentes
       ===================================================== */
    const ERRORES = [
        { t: 'Uso de palabras vagas', x: '«Cosas», «varios»: no dicen nada concreto.',
          r: 'Corrección: especificar la acción. ❌ «El sistema hace varias cosas» → ✅ «El sistema registra usuarios y valida la información».' },
        { t: 'Redundancia', x: 'Decir lo mismo dos veces con otras palabras.',
          r: 'Corrección: ❌ «subir para arriba» → ✅ «subir». ❌ «el sistema permite que el usuario pueda» → ✅ «el sistema permite al usuario».' },
        { t: 'Oraciones muy largas', x: 'Frases extensas que mezclan varias ideas y agotan al lector.',
          r: 'Corrección: dividir en dos o más oraciones, una por idea.' },
        { t: 'Falta de coherencia', x: 'Ideas desordenadas que no enganchan entre sí.',
          r: 'Corrección: reorganizar el texto: inicio, desarrollo y cierre.' }
    ];
    const erroresVistos = new Set();
    function verError(b) {
        const err = ERRORES[+b.dataset.err];
        $$('[data-err]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-err-capa]').textContent = `${erroresVistos.size + (erroresVistos.has(b.dataset.err) ? 0 : 1)} de 4 errores revisados`;
        $('[data-err-titulo]').textContent = err.t;
        $('[data-err-texto]').textContent = err.x;
        const r = $('[data-err-correccion]'); r.hidden = false; r.innerHTML = `${I('check')} ${err.r}`;
        erroresVistos.add(b.dataset.err);
        if (erroresVistos.size === ERRORES.length) descubrir('errores', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Repeticiones, muletillas y palabras innecesarias
       ===================================================== */
    const SOBRAS = [
        { t: 'Repeticiones', x: 'Repetir ideas o palabras cuando no aportan valor.',
          e: '❌ «El estudiante presentó su trabajo, y el trabajo fue bien recibido.» → ✅ «El estudiante presentó su trabajo, que fue bien recibido.»' },
        { t: 'Muletillas', x: 'Expresiones que se usan por costumbre: «básicamente», «de alguna manera», «en realidad», «por así decirlo».',
          e: 'Consejo: identifícalas en los borradores y elimínalas durante la revisión.' },
        { t: 'Palabras innecesarias', x: 'Relleno que estira la frase sin aportar información.',
          e: '«En mi opinión personal…» → «En mi opinión…». «El día lunes por la mañana temprano…» → «El lunes por la mañana».' }
    ];
    const sobrasVistas = new Set();
    function verSobra(b) {
        const s = SOBRAS[+b.dataset.sobra];
        $$('[data-sobra]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-sobra-capa]').textContent = `${sobrasVistas.size + (sobrasVistas.has(b.dataset.sobra) ? 0 : 1)} de 3 invitados expulsados`;
        $('[data-sobra-titulo]').textContent = s.t;
        $('[data-sobra-texto]').textContent = s.x;
        const e = $('[data-sobra-ejemplo]'); e.hidden = false; e.innerHTML = `${I('pen-line')} ${s.e}`;
        sobrasVistas.add(b.dataset.sobra);
        if (sobrasVistas.size === SOBRAS.length) descubrir('recortes', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: detectives de la redacción
       ===================================================== */
    const PROHIBIDAS = [
        ['básicamente', 'Eliminaste la muletilla «básicamente»'],
        ['cosas', 'Quitaste la palabra vaga «cosas»'],
        ['muy importantes', 'Reemplazaste la expresión vaga «muy importantes» por acciones concretas'],
        ['pueda realizar', 'Corregiste la redundancia «permite que el usuario pueda realizar»']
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
        retro('m2', true, '¡Misión completada! Tu versión dice lo mismo con muchas menos palabras: sin muletillas, sin vaguedades y sin redundancias.');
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
        { pregunta: 'La redacción clara se caracteriza principalmente por:',
          opciones: ['Usar palabras difíciles para demostrar conocimiento', 'Expresar ideas de manera comprensible y sin ambigüedades', 'Escribir textos muy largos y detallados', 'Incluir muchos ejemplos en cada párrafo'],
          correcta: 1, bien: '¡Correcto! Un texto claro se deja leer y no exige esfuerzo adicional al lector.', mal: 'Pista: claro es que el lector entienda sin esfuerzo ni dobles sentidos.', objetivo: 'o1' },
        { pregunta: 'En el desarrollo de software, la redacción clara es importante porque permite:',
          opciones: ['Evitar errores de interpretación en los procesos y documentos', 'Reemplazar el uso del código', 'Escribir informes más extensos', 'Usar más términos técnicos'],
          correcta: 0, bien: 'Exacto: evitar errores de interpretación en los procesos y documentos.', mal: 'Pista: piensa en lo que pasa cuando alguien entiende mal un requerimiento.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes opciones es un ejemplo de redacción concisa?',
          opciones: ['«El sistema tiene la capacidad de permitir que el usuario pueda ingresar datos»', '«El sistema permite al usuario ingresar datos»', '«El sistema es un sistema que permite realizar acciones»', '«El sistema puede permitir hacer varias cosas importantes»'],
          correcta: 1, bien: '¡Bien! Solo las palabras necesarias, sin perder el sentido.', mal: 'Pista: busca la opción que elimina «tiene la capacidad de permitir» y «pueda».', objetivo: 'o2' },
        { pregunta: 'Una diferencia entre redacción clara y redacción concisa es que:',
          opciones: ['La clara usa más palabras y la concisa menos', 'La clara prioriza la comprensión y la concisa la brevedad', 'La concisa evita ambigüedades y la clara no', 'La clara elimina redundancias y la concisa organiza ideas'],
          correcta: 1, bien: 'Exacto: la clara prioriza la comprensión y la concisa la brevedad.', mal: 'Pista: una mira al lector que entiende; la otra, a las palabras que sobran.', objetivo: 'o3' },
        { pregunta: '¿Cuál de los siguientes es un error frecuente en la redacción técnica?',
          opciones: ['Usar vocabulario preciso', 'Organizar las ideas de forma lógica', 'Utilizar palabras vagas como «cosas» o «varios»', 'Dividir oraciones muy largas en frases más cortas'],
          correcta: 2, bien: '¡Correcto! «Cosas» y «varios» no dicen nada concreto.', mal: 'Pista: las otras tres opciones son técnicas de buena redacción, no errores.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.mitad !== undefined) return verMitad(b);
        if (b.dataset.car !== undefined) return verCaracteristica(b);
        if (b.dataset.err !== undefined) return verError(b);
        if (b.dataset.sobra !== undefined) return verSobra(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            tecnica: siguienteTecnica,
            'detective-revisar': revisarDetective,
            'detective-copiar': () => copiar(`TEXTO REESCRITO\n\n${valor('version')}`, 'm2')
        },
        alClic,
        alIniciar: () => {
            restaurarCampos();
            pintarTecnica();
            pintarChequeo();
            if (estado.misiones.m2) retro('m2', true, 'Ya completaste el ejercicio del detective. Puedes mejorar tu versión y copiarla de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya escribes claro y sin paja: tu documentación va a agradecerlo.' }
        }
    });
})();
