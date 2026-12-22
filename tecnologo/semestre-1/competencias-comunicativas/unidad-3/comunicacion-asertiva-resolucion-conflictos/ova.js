/* =========================================================
   OVA Comunicación asertiva y resolución de conflictos
   Familia Taller de habilidades.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión por casos
   (misión 1) y la evaluación. Aquí va solo lo propio de este OVA:
   los siete descubrimientos del contenido, la misión 2 (ordenar la
   ruta de resolución) y la misión 3 (constructor de respuesta).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-comunicacion-asertiva-resolucion-conflictos-v1',
        xpMax: 170,                                // misiones 30 + 40 + 30 y 7 descubrimientos de 10
        descubrimientos: ['asertiva', 'estilos', 'conflicto', 'tipos', 'etapas', 'afrontamiento', 'tecnicas'],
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
        'asertiva': { p: 'Antes de responder, preguntas qué plazo tiene la otra persona y qué le preocupa. ¿Qué rasgo muestras?',
          o: ['Expresa tu postura', 'Orienta la solución', 'Escucha el contexto'], c: 2,
          bien: 'Correcto: consideras sus necesidades antes de responder.',
          mal: 'Pista: todavía no opinas ni propones. Primero averiguas qué necesita la otra persona.' },
        'estilos': { p: 'Ana ve un riesgo en la entrega, pero dice «tranquilos, no es nada» y se queda con la molestia. ¿Qué estilo usa?',
          o: ['Pasivo', 'Agresivo', 'Asertivo'], c: 0,
          bien: 'Correcto: calla su opinión y el riesgo sigue sin atender.',
          mal: 'Pista: Ana no ataca a nadie, pero tampoco dice lo que piensa.' },
        'conflicto': { p: 'Dos compañeros discuten por una tabla y descubren que leían versiones distintas del requerimiento. ¿Qué muestra el caso?',
          o: ['Que todo conflicto daña al equipo', 'Que un conflicto puede aclarar información incompleta', 'Que el problema era solo técnico'], c: 1,
          bien: 'Correcto: hablarlo sirvió para encontrar la causa real y corregirla.',
          mal: 'Pista: mira qué descubrieron gracias a la discusión.' },
        'tipos': { p: 'El analista trabaja con la lista de precios vieja y el desarrollador, con la nueva. ¿Qué tipo de conflicto puede surgir?',
          o: ['De valores', 'De información', 'Estructural'], c: 1,
          bien: 'Correcto: cada uno parte de datos distintos.',
          mal: 'Pista: no chocan creencias ni hay desigualdad de poder. Fíjate en los datos que usa cada uno.' },
        'etapas': { p: 'En la reunión alguien suelta un comentario hiriente delante de todos. ¿En qué etapa está el conflicto?',
          o: ['Incomodidades', 'Incidentes', 'Crisis'], c: 1,
          bien: 'Correcto: aparece una acción hiriente, y aún se puede intervenir antes de las tensiones.',
          mal: 'Pista: ya pasó de la simple sospecha, pero todavía no es una situación explosiva.' },
        'afrontamiento': { p: 'Falta un día para la entrega: tú recortas una función y la otra parte acepta una pantalla más sencilla. ¿Qué forma usaron?',
          o: ['Competición', 'Evitación', 'Compromiso'], c: 2,
          bien: 'Correcto: ambas partes cedieron algo para llegar a un punto medio.',
          mal: 'Pista: nadie impuso su idea ni aplazó el problema. Mira qué cedió cada parte.' },
        'tecnicas': { p: '«Entonces, lo que más te preocupa es la fecha, ¿es así?» ¿Qué técnica usas?',
          o: ['Escucha activa', 'Lenguaje del yo', 'Tono positivo'], c: 0,
          bien: 'Correcto: confirmas lo que entendiste antes de responder.',
          mal: 'Pista: la frase no habla de lo que tú sientes. Confirma lo que dijo la otra persona.' }
    };
    function comprobar(id, pieza) {
        const lamina = pieza.closest('section');
        if (estado.descubrimientos[id] || $('.comprueba', lamina)) return;
        pregunta($('.usos-grid', lamina), COMPROBAR[id], b => descubrir(id, b));
    }


    /* Fábrica de descubrimiento: notas tocables → ficha */
    function descubrimiento(prefijo, datos, descId, total = datos.length) {
        const vistos = new Set();
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('vista');
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size + (vistos.has(b.dataset[prefijo]) ? 0 : 1)} de ${total} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const lista = $('[data-' + prefijo + '-items]');
            if (lista) lista.innerHTML = (d.items || []).map(i => `<li>${i}</li>`).join('');
            vistos.add(b.dataset[prefijo]);
            if (vistos.size === total) comprobar(descId, b);
        };
    }

    /* =====================================================
       CONTENIDO · datos de cada lámina
       ===================================================== */
    const RASGOS = [
        { t: 'Expresa tu postura', x: 'No ocultas tu opinión ni la disfrazas; la presentas de forma comprensible y firme.' },
        { t: 'Cuida la relación', x: 'Defiendes el punto sin atacar a la persona ni usar un tono degradante.' },
        { t: 'Escucha el contexto', x: 'Consideras argumentos, emociones y necesidades antes de responder.' },
        { t: 'Orienta la solución', x: 'Buscas avanzar en el problema, no demostrar superioridad.' }
    ];
    const verRasgo = descubrimiento('rasgo', RASGOS, 'asertiva');

    const ESTILOS = [
        { t: 'Pasivo', x: 'Evita expresar opiniones, cede sin evaluar y deja necesidades propias sin atender. En software: «Está bien, como ustedes digan», aunque el enfoque tenga riesgos técnicos.',
          items: ['Impacto: parece evitar el conflicto, pero deja frustración acumulada y decisiones poco discutidas.'] },
        { t: 'Agresivo', x: 'Impone ideas, descalifica al otro y daña la relación para conseguir control. En software: «Eso está mal, háganlo como yo digo», sin explicar ni escuchar restricciones.',
          items: ['Impacto: produce respuestas defensivas, desgaste y resistencia a colaborar.'] },
        { t: 'Asertivo', x: 'Expresa la postura con respeto, argumenta con claridad y abre espacio para resolver. En software: «Propongo otra solución porque mejora mantenibilidad y reduce errores; revisemos si cumple también con la fecha y el alcance».',
          items: ['Impacto: permite discutir desacuerdos con foco en el problema y no en el ataque personal.'] }
    ];
    const verEstilo = descubrimiento('estilo', ESTILOS, 'estilos');

    const MATICES = [
        { t: 'Puede ser constructivo', x: 'Cuando lleva a revisar acuerdos, roles, prioridades o supuestos erróneos.' },
        { t: 'Puede ser destructivo', x: 'Cuando se gestiona con ataques, evasión prolongada o imposición de poder.' },
        { t: 'No siempre es técnico', x: 'Muchas veces el problema real está en información incompleta, intereses o relación.' },
        { t: 'Requiere lectura del contexto', x: 'Entender la causa cambia por completo la forma de intervenir.' }
    ];
    const verMatiz = descubrimiento('matiz', MATICES, 'conflicto');

    const TIPOS = [
        { t: 'De relación', x: 'Surgen por emociones negativas intensas, percepciones falsas o comunicación deficiente.' },
        { t: 'De información', x: 'Aparecen por falta de datos, información errónea o criterios distintos sobre qué es relevante.' },
        { t: 'De intereses', x: 'Se relacionan con tiempo, recursos, reconocimiento, procedimientos o participación.' },
        { t: 'Estructurales', x: 'Se asocian a desigualdad de poder, escasez de recursos o formas rígidas de organización.' },
        { t: 'De valores', x: 'Ocurren cuando se intentan imponer creencias o criterios personales sobre otros.' }
    ];
    const verTipo = descubrimiento('tipo', TIPOS, 'tipos');

    const ETAPAS = [
        { t: '1 · Incomodidades', x: 'Se sospecha que algo no va bien, pero aún se intenta ignorar esperando que pase solo.' },
        { t: '2 · Malentendidos', x: 'Aumentan las suposiciones porque el problema no se comprende bien ni se aclara a tiempo.' },
        { t: '3 · Incidentes', x: 'Aparece un comentario o acción hiriente, irrespetuosa o amenazante.' },
        { t: '4 · Tensiones', x: 'Las partes se endurecen, se polarizan y empiezan a buscar aliados.' },
        { t: '5 · Crisis', x: 'La situación se vuelve explosiva y mucho más costosa de manejar.' }
    ];
    const verEtapa = descubrimiento('etapa', ETAPAS, 'etapas');

    const AFRONTAMIENTO = [
        { t: 'Colaboración', x: 'Busca el mejor resultado posible mientras protege la relación. Es el estilo más completo.' },
        { t: 'Competición', x: 'Prioriza ganar o imponer la propia postura, aunque el vínculo se deteriore.' },
        { t: 'Compromiso', x: 'Ambas partes ceden algo para llegar a un punto medio aceptable.' },
        { t: 'Evitación', x: 'Pospone o niega el problema, pero el conflicto sigue latente.' },
        { t: 'Acomodación', x: 'Prioriza mantener la relación, incluso sacrificando intereses propios de forma recurrente.' }
    ];
    const verAf = descubrimiento('af', AFRONTAMIENTO, 'afrontamiento');

    const TECNICAS = [
        { t: 'Lenguaje del yo', x: 'Evita culpar y centra la frase en tu observación o tu necesidad.',
          items: ['Ejemplo: «Yo considero que este módulo puede mejorarse para que el flujo sea más claro y estable».'] },
        { t: 'Escucha activa', x: 'No interrumpas, haz preguntas y confirma la comprensión antes de responder.',
          items: ['Ejemplo: «Si te entiendo bien, el problema más crítico hoy es la duplicación de pedidos, ¿correcto?».'] },
        { t: 'Mensaje claro y directo', x: 'Describe el problema con hechos concretos, no con juicios vagos.',
          items: ['Ejemplo: «El sistema presenta fallas en el registro de usuarios cuando se repite el envío del formulario».'] },
        { t: 'Tono positivo', x: 'Empieza desde la intención de colaborar y no desde el reproche.',
          items: ['Ejemplo: «Quiero que encontremos una salida que cuide tanto la fecha como la calidad del entregable».'] }
    ];
    const verTec = descubrimiento('tec', TECNICAS, 'tecnicas');

    /* =====================================================
       ACTIVIDADES · Misión 2: la ruta de resolución
       ===================================================== */
    const ORDEN = ['planificar', 'tono', 'definir', 'ideas', 'evaluar', 'seguimiento'];
    const NOMBRES = { planificar: 'Planificar y analizar', tono: 'Establecer el tono positivo', definir: 'Definir el problema', ideas: 'Generar ideas de solución', evaluar: 'Evaluar y decidir', seguimiento: 'Dar seguimiento' };
    let posicion = 0;
    function tocarPaso(b) {
        if (estado.misiones.m2) return;
        if (b.dataset.paso === ORDEN[posicion]) {
            b.classList.add('usada');
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.innerHTML = `<b>${NOMBRES[b.dataset.paso]}</b>`; hueco.classList.add('lleno');
            registrar(gsap.fromTo(hueco, { scale: .9, opacity: .4 }, { scale: 1, opacity: 1, duration: .35 }));
            posicion++;
            if (posicion === ORDEN.length) {
                completarMision('m2', 'mediador', 40, b);
                retro('m2', true, '¡Misión completada! Planificar → tono positivo → definir el problema → generar ideas → evaluar y decidir → dar seguimiento.');
            } else retro('m2', true, `Vas bien: ${posicion} de ${ORDEN.length} pasos ubicados.`);
        } else {
            const hueco = $(`[data-hueco="${posicion}"]`);
            hueco.classList.add('mal'); setTimeout(() => hueco.classList.remove('mal'), 700);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
            retro('m2', false, 'Ese paso no va ahí. Primero se prepara y se cuida el tono, luego se define el problema, después se generan y evalúan opciones, y al final se hace seguimiento.');
        }
    }
    function reiniciarSecuencia() {
        if (estado.misiones.m2) return retro('m2', true, 'Ya completaste esta misión: la ruta completa de resolución en seis pasos.');
        posicion = 0;
        $$('[data-paso]').forEach(x => x.classList.remove('usada'));
        $$('[data-hueco]').forEach(h => { h.textContent = '?'; h.classList.remove('lleno', 'mal'); });
        retro('m2', true, 'Lista limpia: intenta ordenar de nuevo.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: constructor de respuesta asertiva
       ===================================================== */
    const RESPUESTAS = {
        codigo: {
            impacto: 'Yo noto que estas fallas repetidas en el código están afectando la estabilidad del módulo y el tiempo de revisión.',
            preocupacion: 'Yo me siento preocupado porque estamos corrigiendo varias veces el mismo punto y eso retrasa el avance del equipo.',
            claridad: 'Yo necesito entender qué está provocando estas repeticiones para definir una mejora clara.'
        },
        prioridad: {
            impacto: 'Yo veo que cambiar la prioridad sin aviso está afectando nuestra planeación y la coordinación del sprint.',
            preocupacion: 'Yo me siento inquieto cuando la prioridad cambia de forma repentina porque el equipo pierde foco.',
            claridad: 'Yo necesito mayor claridad sobre por qué cambió la prioridad y qué debemos mover primero.'
        },
        pedidos: {
            impacto: 'Yo observo que los pedidos duplicados y la pérdida de información ya están afectando el servicio y el control del negocio.',
            preocupacion: 'Yo veo una preocupación real porque la desorganización entre canales está generando errores operativos.',
            claridad: 'Yo necesito comprender mejor en qué canal ocurre con más frecuencia para priorizar la solución.'
        }
    };
    const SOLICITUDES = {
        revisar: 'Propongo que revisemos juntos la causa principal antes de decidir la solución.',
        acordar: 'Me gustaría que acordemos un procedimiento claro para evitar que esto se repita.',
        priorizar: 'Sugiero que definamos la prioridad inmediata y quién se hará cargo del siguiente paso.'
    };
    /* El XP de la misión llega al responder bien esta pregunta */
    const PREGUNTA_M3 = { p: '¿Cuál de estas respuestas usa bien el lenguaje del yo?',
        o: ['«Yo creo que tú nunca revisas tu código»', '«Yo necesito conocer los cambios antes del viernes para probarlos. ¿Acordamos una fecha?»', '«Todos pensamos que eso está mal hecho»'], c: 1,
        bien: 'Correcto: dice qué necesita, por qué, y propone un acuerdo.',
        mal: 'Pista: empezar con «yo» no basta si la frase culpa a la otra persona. Busca la que expresa una necesidad y propone algo.' };
    function generarRespuesta() {
        const s = $('[data-resp="situacion"]').value, e = $('[data-resp="enfoque"]').value, p = $('[data-resp="solicitud"]').value;
        if (!s || !e || !p) return retro('m3', false, 'Faltan datos: selecciona la situación, el enfoque del lenguaje del yo y la solicitud final.');
        $('[data-resp-vista]').innerHTML = `${RESPUESTAS[s][e]}<br><br>${SOLICITUDES[p]}`;
        registrar(gsap.fromTo('[data-resp-vista]', { opacity: .3 }, { opacity: 1, duration: .4 }));
        if (!estado.misiones.m3) {
            const grilla = $('[data-resp-vista]').closest('.pitch-grid');
            if ($('.comprueba', grilla.parentElement)) return;
            retro('m3', true, 'Respuesta lista. Ahora contesta la pregunta para ganar la misión.');
            pregunta(grilla, PREGUNTA_M3, b => {
                completarMision('m3', 'diplomatico', 30, b);
                retro('m3', true, '¡Misión completada! Lenguaje del yo + solicitud concreta: así se construye una respuesta asertiva.');
            });
        }
    }
    function limpiarRespuesta() {
        $$('[data-resp]').forEach(x => { x.value = ''; });
        $('[data-resp-vista]').textContent = 'Elige las tres opciones y genera la respuesta para practicarla en tu próximo desacuerdo.';
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas originales + 1 que cubre o3
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La comunicación asertiva permite:',
          opciones: ['Evitar conflictos', 'Expresar ideas con respeto', 'Imponer opiniones', 'No participar'],
          correcta: 1, bien: '¡Correcto! Expresar ideas de forma clara, directa y respetuosa es su núcleo.', mal: 'Pista: no evita ni impone; expresa y cuida la relación.', objetivo: 'o1' },
        { pregunta: '¿Cuál es un estilo de comunicación adecuado?',
          opciones: ['Agresivo', 'Pasivo', 'Asertivo', 'Evitativo'],
          correcta: 2, bien: 'Exacto: el asertivo argumenta con claridad y abre espacio para resolver.', mal: 'Pista: es el que protege el resultado y la relación a la vez.', objetivo: 'o1' },
        { pregunta: 'Un conflicto puede ser:',
          opciones: ['Siempre negativo', 'Inexistente', 'Una oportunidad de mejora', 'Un error técnico'],
          correcta: 2, bien: 'Correcto: gestionado bien, impulsa cambios y aclara diferencias reales.', mal: 'Pista: no todo conflicto destruye; muchas veces revisa supuestos erróneos.', objetivo: 'o2' },
        { pregunta: 'Son tipos de conflictos según sus causas:',
          opciones: ['Intereses, poder, derecho y negociación', 'Intrapersonales, intragrupales e intergrupales', 'De relación, de información, de intereses, estructurales y de valores', 'Técnicos, humanos, jurídicos y administrativos'],
          correcta: 2, bien: 'Exacto: esas son las cinco causas; intrapersonal, intragrupal e intergrupal son niveles del conflicto.', mal: 'Pista: intra/intergrupal son niveles, no causas.', objetivo: 'o2' },
        { pregunta: '¿Cuál frase usa mejor el lenguaje del yo en un desacuerdo técnico?',
          opciones: ['«Tú siempre entregas el código con fallas»', '«Yo noto que estas fallas están afectando la estabilidad del módulo y el tiempo de revisión»', '«Eso está mal, hay que rehacerlo ya»', '«Bueno, como ustedes digan»'],
          correcta: 1, bien: 'Exacto: centra la frase en tu observación, sin culpar ni callar.', mal: 'Pista: el lenguaje del yo describe el impacto sin atacar a la persona.', objetivo: 'o3' },
        { pregunta: 'Selecciona los 6 pasos para resolver un conflicto:',
          opciones: ['Planificar, interrumpir, definir el problema, encontrar soluciones, evaluar y hacer seguimiento', 'Gritar, ofender a la otra parte, buscar apoyo, evaluar, encontrar soluciones y finalizar la relación', 'Planificar, establecer el tono, definir el problema, idear soluciones, evaluar y dar seguimiento', 'Definir el problema, establecer un tono, identificar intereses, dar soluciones, evaluar y olvidar'],
          correcta: 2, bien: '¡Correcto! Esa es la ruta completa de la resolución práctica.', mal: 'Pista: empieza planificando y termina dando seguimiento, no olvidando.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.rasgo !== undefined) return verRasgo(b);
        if (b.dataset.estilo !== undefined) return verEstilo(b);
        if (b.dataset.matiz !== undefined) return verMatiz(b);
        if (b.dataset.tipo !== undefined) return verTipo(b);
        if (b.dataset.etapa !== undefined) return verEtapa(b);
        if (b.dataset.af !== undefined) return verAf(b);
        if (b.dataset.tec !== undefined) return verTec(b);
        if (b.dataset.paso !== undefined) return tocarPaso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: { 'secuencia-reiniciar': reiniciarSecuencia, 'resp-generar': generarRespuesta, 'resp-limpiar': limpiarRespuesta },
        alClic,
        alIniciar: () => {
            if (estado.misiones.m2) {
                $$('[data-paso]').forEach(x => x.classList.add('usada'));
                $$('[data-hueco]').forEach((h, i) => { h.innerHTML = `<b>${NOMBRES[ORDEN[i]]}</b>`; h.classList.add('lleno'); });
            }
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya manejas desacuerdos como quien protege el proyecto y la relación.' }
        }
    });
})();
