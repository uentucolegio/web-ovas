/* =========================================================
   OVA Técnicas e instrumentos de recolección de información · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (arreglar la pregunta del caso) y la
   misión 3 (Avance 11: instrumento y validación).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tecnicas-e-instrumentos-de-recoleccion-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['tecnicas', 'derivacion', 'items', 'validez', 'expertos', 'herramientas'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-tecnicas-e-instrumentos-de-recoleccion-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    const lista = (items, sel) => { $(sel).innerHTML = items.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join(''); };
    const sinTildes = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

    async function copiar(texto, idRetro, msg) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} ${msg || 'Texto copiado. Pégalo en tu bitácora o en el aula virtual.'}`);
    }

    /* =====================================================
       CONTENIDO · 3.1 Técnicas (tabla de la guía)
       ===================================================== */
    const TECNICAS = [
        ['Encuesta', 'Cuestionario', 'Cuantitativo', 'Perfil de usuarios, satisfacción, adopción tecnológica.'],
        ['Entrevista', 'Guía de entrevista', 'Cualitativo', 'Levantamiento de requisitos, comprensión de procesos.'],
        ['Observación', 'Lista de cotejo, diario de campo', 'Ambos', 'Observar cómo se realiza una tarea en su contexto real.'],
        ['Análisis documental', 'Ficha o matriz de registro', 'Ambos', 'Revisar planillas, manuales, logs o código.'],
        ['Grupo focal', 'Guía de discusión', 'Cualitativo', 'Explorar necesidades y validar prototipos en grupo.'],
        ['Prueba de usabilidad', 'Guion de tareas y escala SUS', 'Mixto', 'Evaluar si un prototipo es fácil de usar.']
    ];
    const tecVistas = new Set();
    function verTecnica(b) {
        const k = +b.dataset.tecnica, [t, inst, enf, uso] = TECNICAS[k];
        $$('[data-tecnica]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-tec-capa]').textContent = `${t} · enfoque ${enf.toLowerCase()}`;
        $('[data-tec-titulo]').textContent = `Instrumento: ${inst}`;
        $('[data-tec-texto]').textContent = `En software: ${uso}`;
        tecVistas.add(k); revisarTecnicas(b);
    }
    function revisarTecnicas(b) {
        if (tecVistas.size === TECNICAS.length && $$('[data-grupo="pausa"] .m3-caso.resuelto').length === 3) descubrir('tecnicas', b);
    }

    /* =====================================================
       CONTENIDO · grupos de casos
       ===================================================== */
    const GRUPOS = {
        pausa: {
            bien: ['¡Bien! Encuesta con cuestionario: es un dato que se cuenta.', '¡Bien! Entrevista, complementada con observación: hay que comprender el porqué.', '¡Bien! Análisis documental de los registros del sistema.'],
            pista: 'Pista: ¿quieres contar, comprender o revisar registros?'
        },
        derivacion: {
            bien: ['¡Bien! El indicador es lo que se mide: cada cuánto usa aplicaciones. «Disposición tecnológica» es la variable.', '¡Bien! El orden es objetivo, variable, dimensión, indicador e ítem: cada ítem mide un indicador.'],
            pista: 'Pista: la variable es general; el indicador dice qué dato exacto vas a medir.'
        },
        items: {
            bien: ['¡Bien! Es doble: alguien puede creer que es fácil pero no rápida.', '¡Bien! Es sugestiva: empuja a responder que sí.', '¡Bien! «En la nube» es un término técnico: mejor «en internet».', '¡Bien! Una sola idea, lenguaje sencillo y opciones claras.', '¡Bien! Es doble: sepárala en dos ítems, uno sobre rapidez y otro sobre seguridad.'],
            pista: 'Pista: ¿pregunta dos cosas, sugiere la respuesta o usa palabras que el socio no conoce?'
        },
        validez: {
            bien: ['¡Bien! Ese ítem no mide la confianza: falla la validez.', '¡Bien! Resultados inconsistentes: falla la confiabilidad.', '¡Bien! 0,82 supera el 0,70 de referencia: es confiable.'],
            pista: 'Pista: validez = mide lo que debe; confiabilidad = mide de forma consistente.'
        },
        expertos: {
            bien: ['¡Bien! Calificaciones altas en los cuatro criterios: se conserva.', '¡Bien! Claridad baja (2) y una observación concreta: se ajusta cambiando «en la nube» por «en internet».', '¡Bien! Un 3 es un nivel moderado, no bajo: se conserva.'],
            pista: 'Pista: se ajustan o eliminan los ítems con calificaciones bajas (1 o 2) u observaciones coincidentes.'
        },
        herramientas: {
            bien: ['¡Bien! KoboToolbox funciona sin conexión en el celular.', '¡Bien! Con buena conexión, Forms es gratuito y fácil.', '¡Bien! La grabadora, siempre con el consentimiento del participante.', '¡Bien! Una hoja de cálculo con las columnas definidas antes de empezar.'],
            pista: 'Pista: piensa en la conexión disponible y en el tipo de dato.'
        }
    };
    /* Tras explorar aparece una pregunta breve: el descubrimiento se gana al responderla bien */
    function comprobar(g) {
        const c = $(`[data-grupo="${g}"]`);
        if (c.hidden) { c.hidden = false; gsap.from(c, { y: 10, opacity: 0, duration: .35 }); }
    }
    function elegir(b) {
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-grupo]'), g = grupo.dataset.grupo;
        if (caso.classList.contains('resuelto')) return;
        const i = $$('.m3-caso', grupo).indexOf(caso);
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.elige === caso.dataset.correcta) { b.classList.add('ok'); caso.classList.add('resuelto'); retro(g, true, GRUPOS[g].bien[i]); }
        else { b.classList.add('mal'); retro(g, false, GRUPOS[g].pista); }
        if (g === 'pausa') return revisarTecnicas(b);
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir(g, b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Derivación
       ===================================================== */
    function abrirPaso(b) {
        $('span', b).hidden = false; b.classList.add('abierto');
        if ($$('[data-paso].abierto').length === 5) comprobar('derivacion');
    }

    /* =====================================================
       Reglas para revisar ítems (misión 2 y misión 3)
       ===================================================== */
    const SUGESTIVA = /^\s*¿?\s*(no\s+(cree|le parece|considera|piensa|es cierto)|verdad que|acaso)/i;
    const TECNICOS = /\b(nube|cloud|backend|frontend|interfaz|api|base de datos|servidor|ux|ui)\b/i;
    /* Doble: dos adjetivos o verbos unidos por «y» u «o» dentro de la misma pregunta (heurística) */
    const DOBLE = /(^|[\s¿])(es|son|sea|le parece|fue|resulta)\s+((muy|m[aá]s|tan|bastante)\s+)?\p{L}+(\s+(de|para)\s+\p{L}+)?\s+(y|e)\s+\p{L}+/iu;
    /* «¿Le gustaría…?» casi siempre recibe un sí, como en el caso: se revisa solo en la misión 2 */
    const DESEO = /^\s*¿?\s*(le|te|les) (gustar[ií]a|interesar[ií]a|encantar[ií]a)/i;
    /* Una «y» en otra parte de la pregunta puede ser correcta: solo se avisa, sin impedir la misión */
    const quizaDoble = t => !DOBLE.test(t) && !/\bentre\b/i.test(t) && /\s(y|e)\s/i.test(t.split('?')[0]);
    const problemas = t => {
        const p = [];
        if (SUGESTIVA.test(t)) p.push('sugestiva');
        if (DESEO.test(t)) p.push('sugestiva: «¿le gustaría…?» invita a decir que sí');
        if (DOBLE.test(t)) p.push('posiblemente doble');
        if (TECNICOS.test(t)) p.push('término técnico');
        return p;
    };

    /* =====================================================
       ACTIVIDADES · Misión 2: arregla la pregunta del caso
       ===================================================== */
    const TIPOS = ['Dicotómica', 'Opción múltiple', 'Escala Likert', 'Numérica', 'Abierta'];
    function construirM2() {
        $('[data-items-m2]').innerHTML = [1, 2, 3].map(n => `<div class="item-m2"><b>Ítem ${n}</b>
            <input data-b="it${n}" aria-label="Ítem ${n}" placeholder="${n === 1 ? 'Ej.: ¿Tiene un teléfono celular con acceso a internet? Sí / No' : ''}">
            <select data-b="tp${n}" aria-label="Tipo del ítem ${n}"><option value="">Tipo…</option>${TIPOS.map(t => `<option>${t}</option>`).join('')}</select></div>`).join('');
    }
    function revisarM2() {
        const its = [1, 2, 3].map(n => valor(`it${n}`)), tps = [1, 2, 3].map(n => valor(`tp${n}`));
        const conProblemas = its.map((t, i) => [i + 1, problemas(t)]).filter(([, p]) => p.length);
        const original = its.some(t => /moderna/i.test(sinTildes(t)) && /facil/i.test(sinTildes(t)));
        const avisos = its.map((t, i) => (t && quizaDoble(t) ? i + 1 : 0)).filter(Boolean);
        return { conProblemas, avisos, l: [
            ['Tres ítems de al menos 5 palabras', its.every(t => palabras(t) >= 5)],
            ['Cada ítem tiene su tipo de pregunta', tps.every(Boolean)],
            ['Usas al menos dos tipos distintos', new Set(tps.filter(Boolean)).size >= 2],
            ['Ningún ítem es sugestivo, doble ni usa términos técnicos', its.every(Boolean) && conProblemas.length === 0],
            ['No repites «moderna y fácil»: cada ítem mide algo concreto', its.every(Boolean) && !original],
            ['Los tres ítems son distintos', new Set(its.map(t => sinTildes(t))).size === 3]
        ] };
    }
    function pintarM2(origen) {
        const { conProblemas, avisos, l } = revisarM2(); lista(l, '[data-chequeo-m2]');
        $('[data-pista-m2]').textContent = [conProblemas.length ? `Revisa: ${conProblemas.map(([n, p]) => `ítem ${n} (${p.join(', ')})`).join('; ')}.` : '',
            avisos.length ? `Revisa si pregunta dos cosas: ítem ${avisos.join(', ítem ')}.` : ''].filter(Boolean).join(' ');
        if (l.every(([, ok]) => ok) && completarMision('m2', 'redactor', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Ahora cada respuesta te dice algo útil para diseñar el software.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 11
       ===================================================== */
    const TEC_OPC = TECNICAS.map(t => t[0]);
    function construirM3() {
        $('[data-fases-tec]').innerHTML = [1, 2, 3].map(f => `<div class="fase-tec">
            <label class="campo"><span>Fase ${f}${f === 3 ? ' (opcional)' : ''}</span><input data-b="ft${f}n" placeholder="${f === 1 ? 'Ej.: diagnóstico' : ''}"></label>
            <label class="campo"><span>Técnica</span><select data-b="ft${f}t"><option value="">Elige…</option>${TEC_OPC.map(t => `<option>${t}</option>`).join('')}</select></label>
            <label class="campo"><span>Instrumento</span><input data-b="ft${f}i" placeholder="${f === 1 ? 'Ej.: ficha de análisis documental' : ''}"></label></div>`).join('');
        $('[data-expertos-campos]').innerHTML = [1, 2, 3].map(n => `<label class="campo"><span>Experto ${n}: nombre y perfil</span><input data-b="ex${n}" placeholder="${n === 1 ? 'Ej.: docente de metodología' : ''}"></label>`).join('');
    }
    const minItems = () => (/guía|guion/i.test(valor('inst_tipo')) ? 8 : 12);
    const lineasItems = () => valor('inst_items').split('\n').map(l => l.trim()).filter(l => palabras(l) >= 3);
    function revisarBitacora() {
        const fases = [1, 2, 3].filter(f => valor(`ft${f}n`) && valor(`ft${f}t`) && valor(`ft${f}i`)).length;
        const items = lineasItems(), sug = items.filter(t => SUGESTIVA.test(t)).length;
        const expertos = [1, 2, 3].filter(n => palabras(valor(`ex${n}`)) >= 3).length;
        return [
            [`Al menos 2 fases con técnica e instrumento (llevas ${fases})`, fases >= 2],
            [`Instrumento principal con al menos ${minItems()} ítems (llevas ${items.length})`, !!valor('inst_tipo') && items.length >= minItems()],
            [sug ? `Hay ${sug} ${sug === 1 ? 'ítem sugestivo: reescríbelo' : 'ítems sugestivos: reescríbelos'}` : 'Ningún ítem sugestivo', items.length > 0 && sug === 0],
            [`3 expertos con nombre y perfil (llevas ${expertos})`, expertos === 3],
            ['Prueba piloto con al menos 5 personas y el tiempo promedio', +valor('pil_n') >= 5 && +valor('pil_t') > 0],
            ['Registraste las dificultades del piloto', palabras(valor('pil_dif')) >= 5],
            [`Informe de ajustes de al menos 40 palabras (llevas ${palabras(valor('informe'))})`, palabras(valor('informe')) >= 40]
        ];
    }
    function pintarChequeo(origen) {
        $('[data-min-items]').textContent = minItems();
        $('[data-conteo-items]').textContent = `${lineasItems().length} ítems`;
        const l = revisarBitacora(); lista(l, '[data-chequeo]');
        if (l.every(([, ok]) => ok) && completarMision('m3', 'validador', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 11 listo! Es tu evidencia de la Unidad 3. En el último tema integrarás la propuesta completa.');
    }
    function textoBitacora() {
        const fases = [1, 2, 3].filter(f => valor(`ft${f}n`)).map(f => `  ${valor(`ft${f}n`)}: ${valor(`ft${f}t`)} → ${valor(`ft${f}i`)}`).join('\n');
        const items = lineasItems().map((t, i) => `  ${i + 1}. ${t}`).join('\n');
        const exp = [1, 2, 3].map(n => valor(`ex${n}`)).filter(Boolean).map(e => `  - ${e}`).join('\n');
        return `AVANCE 11 · INSTRUMENTO DE RECOLECCIÓN Y VALIDACIÓN\n\nTécnicas e instrumentos por fase\n${fases}\n\nInstrumento principal: ${valor('inst_tipo')}\n${items}\n\nJuicio de expertos (suficiencia, claridad, coherencia y relevancia)\n${exp}\n\nPrueba piloto\n  Personas: ${valor('pil_n')}\n  Tiempo promedio: ${valor('pil_t')} min\n  Dificultades: ${valor('pil_dif')}\n\nInforme de ajustes\n${valor('informe')}`;
    }

    function restaurarCampos() { $$('[data-b]').forEach(el => { const v = textos[el.dataset.b]; if (v !== undefined) el.value = v; }); }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.value; guardarTextos();
        if (/^(it|tp)\d$/.test(el.dataset.b)) pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 9 preguntas, al menos dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué diferencia hay entre técnica e instrumento?',
          opciones: ['La técnica es el procedimiento (encuestar); el instrumento, el recurso con que se aplica (cuestionario)', 'Son lo mismo', 'El instrumento es el procedimiento y la técnica el formulario', 'La técnica solo se usa en estudios cualitativos'],
          correcta: 0, bien: 'Exacto: encuestar es el procedimiento y el cuestionario, el recurso con que se aplica.', mal: 'Pista: el «cómo» y el «con qué».', objetivo: 'o1' },
        { pregunta: 'Para comprender por qué el auxiliar anota primero en un papel suelto, ¿qué técnica conviene?',
          opciones: ['Entrevista, complementada con observación', 'Encuesta a 148 socios', 'Análisis de las facturas', 'Una prueba de rendimiento del servidor'],
          correcta: 0, bien: '¡Bien! Hay que comprender un porqué.', mal: 'Pista: ¿contar o comprender?', objetivo: 'o1' },
        { pregunta: '¿Por qué los ítems deben derivarse de la matriz de operacionalización?',
          opciones: ['Para que todo lo que preguntas sirva a tus objetivos y ningún objetivo quede sin información', 'Para que el cuestionario sea más largo', 'Porque así lo pide el gestor bibliográfico', 'No es necesario'],
          correcta: 0, bien: 'Exacto: cada ítem mide un indicador y cada indicador viene de un objetivo.', mal: 'Pista: objetivo → variable → dimensión → indicador → ítem.', objetivo: 'o2' },
        { pregunta: '¿Cuál es el error del ítem «¿El sistema es rápido y seguro?» y cómo se corrige?',
          opciones: ['Es doble: se separa en un ítem sobre rapidez y otro sobre seguridad', 'Es sugestivo: se agrega «¿no cree que…?»', 'Usa un término técnico: se cambia «sistema» por «nube»', 'No tiene error'],
          correcta: 0, bien: '¡Correcto! Una idea por ítem.', mal: 'Pista: ¿cuántas cosas pregunta?', objetivo: 'o2' },
        { pregunta: '¿Qué diferencia hay entre validez y confiabilidad?',
          opciones: ['Validez: mide lo que debe medir; confiabilidad: mide de forma consistente', 'Son lo mismo', 'La confiabilidad la dan los expertos y la validez el alfa de Cronbach', 'La validez solo aplica a entrevistas'],
          correcta: 0, bien: 'Exacto: un instrumento puede dar siempre lo mismo (confiable) y aun así no medir lo que debe (no válido).', mal: 'Pista: «lo que debe» frente a «de forma consistente».', objetivo: 'o3' },
        { pregunta: '¿Qué criterios evalúan los expertos en cada ítem?',
          opciones: ['Suficiencia, claridad, coherencia y relevancia', 'Longitud, color, fuente y tamaño', 'Costo, tiempo, lugar y fecha', 'Solo la ortografía'],
          correcta: 0, bien: '¡Bien! Según Escobar-Pérez y Cuervo-Martínez (2008).', mal: 'Pista: son cuatro y uno es la claridad.', objetivo: 'o3' },
        { pregunta: '¿Para qué sirve la prueba piloto?',
          opciones: ['Para detectar ítems confusos, medir el tiempo y ajustar el instrumento antes de aplicarlo a la muestra', 'Para reemplazar la muestra', 'Para publicar los resultados', 'Para elegir a los expertos'],
          correcta: 0, bien: 'Exacto: con 5 a 10 personas parecidas a la muestra.', mal: 'Pista: va antes de la versión final.', objetivo: 'o3' },
        { pregunta: 'Vas a encuestar a socios en veredas con señal intermitente. ¿Qué herramienta conviene?',
          opciones: ['Una que funcione sin conexión, como KoboToolbox', 'Un formulario que requiera internet durante la respuesta', 'Una videollamada', 'Un correo electrónico'],
          correcta: 0, bien: '¡Correcto! Guarda las respuestas en el celular y las envía cuando hay señal.', mal: 'Pista: piensa en la conexión.', objetivo: 'o4' },
        { pregunta: 'Vas a encuestar a 40 estudiantes en una sala de cómputo con internet estable. ¿Qué opción es suficiente y más sencilla?',
          opciones: ['Un formulario en línea, como Google Forms o Microsoft Forms', 'Una grabadora de voz para cada estudiante', 'Una hoja de cálculo que todos llenan al mismo tiempo', 'Solo KoboToolbox, porque los formularios en línea no guardan las respuestas'],
          correcta: 0, bien: '¡Bien! Con conexión estable basta un formulario en línea: es gratuito y reúne las respuestas en una tabla.', mal: 'Pista: aquí la señal no es un problema; busca lo más fácil de responder y de tabular.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.tecnica !== undefined) return verTecnica(b);
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.paso !== undefined) return abrirPaso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirM2();
            construirM3();
            restaurarCampos();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 11. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Tu instrumento ya puede medir lo que debe. En el último tema integrarás tu propuesta completa.' }
        }
    });
})();
