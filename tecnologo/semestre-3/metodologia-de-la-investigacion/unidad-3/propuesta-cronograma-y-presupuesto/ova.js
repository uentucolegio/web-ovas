/* =========================================================
   OVA Estructura de la propuesta, cronograma y presupuesto · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos (Gantt del caso, presupuesto, jurado…), la misión 2
   (título y resumen) y la misión 3 (Avance 12: cronograma, presupuesto
   y lista de verificación final).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-propuesta-cronograma-y-presupuesto-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['camino', 'secciones', 'resumen', 'cronograma', 'presupuesto', 'sustentacion'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-propuesta-cronograma-y-presupuesto-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] ?? '').trim();
    const num = k => { const n = Number(String(textos[k] ?? '').replace(/[.\s]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const cop = n => Math.round(n).toLocaleString('es-CO');
    const lista = (items, sel) => { $(sel).innerHTML = items.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join(''); };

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
       CONTENIDO · 3.1 El camino recorrido
       ===================================================== */
    const BLOQUES = [
        { c: 'Unidad 1', t: 'Avances 1–4', x: 'Contexto, enfoque, problema, pregunta, objetivos y justificación.' },
        { c: 'Unidad 2', t: 'Avances 5–8', x: 'Búsqueda, estado del arte, marco teórico, citas y ética.' },
        { c: 'Unidad 3', t: 'Avances 9–11', x: 'Diseño, población y muestra, e instrumentos validados.' },
        { c: 'Este tema', t: 'Avance 12', x: 'Propuesta integrada, cronograma, presupuesto y sustentación.' }
    ];
    const bloquesVistos = new Set();
    function verBloque(b) {
        const k = +b.dataset.bloque, d = BLOQUES[k];
        $$('[data-bloque]').forEach(x => x.classList.toggle('activa', x === b)); b.classList.add('vista');
        $('[data-bloque-capa]').textContent = d.c; $('[data-bloque-titulo]').textContent = d.t; $('[data-bloque-texto]').textContent = d.x;
        bloquesVistos.add(k);
        if (bloquesVistos.size === BLOQUES.length) comprobar('camino');
    }

    /* =====================================================
       CONTENIDO · grupos de casos
       ===================================================== */
    const GRUPOS = {
        camino: {
            bien: ['¡Bien! La muestra está en el Avance 10, dentro del bloque de la Unidad 3.', '¡Bien! El estado del arte es el Avance 6, dentro del bloque de la Unidad 2.'],
            pista: 'Pista: vuelve a tocar los bloques: ¿cuál habla de la muestra y cuál del estado del arte?'
        },
        sustentacion: {
            bien: ['¡Bien! El cálculo y el muestreo del Avance 10 muestran por qué la muestra representa a la población.', '¡Bien! La prueba piloto del Avance 11 detecta las preguntas confusas antes de aplicar el cuestionario.'],
            pista: 'Pista: ¿la pregunta es por a quiénes se estudió o por cómo se probó el instrumento?'
        },
        secciones: {
            bien: ['¡Bien! Avance 3: descripción, delimitación y pregunta.', '¡Bien! Avance 4: general, específicos y justificación.', '¡Bien! Avances 6 y 7: estado del arte y marco teórico.', '¡Bien! Enfoque (Avance 2), diseño, muestra e instrumentos (Avances 9–11).', '¡Bien! Avance 8: riesgo, consentimiento, datos e IA.'],
            pista: 'Pista: recuerda qué produjo cada tema del curso.'
        },
        resumen: {
            bien: ['¡Bien! El problema, con un dato que muestra su magnitud.', '¡Bien! El objetivo: lo que la propuesta busca.', '¡Bien! El método: enfoque, técnicas y muestra.', '¡Bien! Los resultados esperados.'],
            pista: 'Pista: un buen resumen dice el problema, el objetivo, el método y los resultados esperados.'
        },
        reglas: {
            bien: ['¡Bien! Dependencia: no puedes analizar datos que aún no recogiste.', '¡Bien! Incluye actividades de gestión (permisos, consentimientos) y de cierre (informe, socialización).', '¡Bien! Deja margen para imprevistos, como lluvias que impiden llegar a las veredas.'],
            pista: 'Pista: ¿orden lógico, actividades que faltan o falta de holgura?'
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
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir(g === 'reglas' ? 'cronograma' : g, b);
    }

    /* =====================================================
       Diagrama de Gantt (se usa para el caso y para el propio)
       ===================================================== */
    const SEMANAS = 16;
    function gantt(tareas) {
        const cab = `<div class="g-fila g-cab"><span>Actividad (semanas)</span>${Array.from({ length: SEMANAS }, (_, i) => `<i>${i + 1}</i>`).join('')}</div>`;
        return cab + tareas.map(([n, ini, dur, tipo]) => {
            const desde = Math.max(1, ini), hasta = Math.min(SEMANAS, ini + dur - 1);
            return `<div class="g-fila"><span title="${esc(n)}">${esc(n)}</span>${Array.from({ length: SEMANAS }, (_, i) => `<i class="${i + 1 >= desde && i + 1 <= hasta ? `on ${tipo || ''}` : ''}"></i>`).join('')}</div>`;
        }).join('');
    }
    const CASO = [
        ['Gestión de permisos y consentimientos', 1, 2, 'gestion'], ['OE1. Análisis documental de planillas', 2, 3], ['OE1. Encuesta a socios', 3, 3],
        ['OE2. Entrevistas y observación', 5, 3], ['OE2. Análisis cualitativo', 7, 2], ['OE3. Definición de requisitos', 8, 2],
        ['OE4. Desarrollo del prototipo', 9, 3], ['OE4. Prueba piloto y usabilidad', 12, 2], ['Informe final y socialización', 15, 2, 'cierre']
    ];

    /* =====================================================
       CONTENIDO · 3.5 Presupuesto del caso
       ===================================================== */
    const PRESU = [4080000, 204000, 4284000];
    let presuOk = false, capOk = false;
    function comprobarPresupuesto(b) {
        let ok = 0;
        $$('[data-presu]').forEach((x, i) => { const bien = Math.round(+String(x.value).replace(/[.\s]/g, '')) === PRESU[i]; x.classList.toggle('ok', bien); x.classList.toggle('mal', !bien); if (bien) ok++; });
        presuOk = ok === 3;
        retro('presupuesto', presuOk, presuOk ? '¡Correcto! 2.400.000 + 900.000 + 200.000 + 160.000 + 0 + 360.000 + 60.000 = 4.080.000; el 5 % es 204.000 y el total, 4.284.000.' : `Llevas ${ok} de 3. Suma la columna Total; los imprevistos son el 5 % del subtotal.`);
        revisarPresupuesto(b);
    }
    function elegirCap(b) {
        $$('[data-cap]').forEach(x => x.classList.remove('ok', 'mal'));
        capOk = b.dataset.cap === 'b'; b.classList.add(capOk ? 'ok' : 'mal');
        retro('presupuesto', capOk, capOk ? '¡Bien! Un rubro de socialización y capacitación, con sus costos justificados.' : 'Piénsalo otra vez: una capacitación necesita espacio, material y refrigerios.');
        revisarPresupuesto(b);
    }
    function revisarPresupuesto(b) { if (presuOk && capOk) descubrir('presupuesto', b); }

    /* =====================================================
       CONTENIDO · 3.6 Preguntas del jurado
       ===================================================== */
    function abrirJurado(b) {
        $('span', b).hidden = false; b.classList.add('abierta');
        if ($$('[data-jurado].abierta').length === 4) comprobar('sustentacion');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: título y resumen
       ===================================================== */
    function revisarM2() {
        const t = valor('titulo'), r = valor('resumen'), pr = palabras(r);
        const claves = valor('claves').split(/[,;]/).map(s => s.trim()).filter(Boolean).length;
        return [
            [`Título de 6 a 20 palabras (llevas ${palabras(t)})`, palabras(t) >= 6 && palabras(t) <= 20],
            ['El título dice en quiénes o dónde (usa «en», «de» o un lugar)', /\b(en|de|del)\b/i.test(t)],
            [`Resumen de 150 a 260 palabras (llevas ${pr})`, pr >= 150 && pr <= 260],
            ['El resumen dice el objetivo (busca, propone, objetivo…)', /(busca|propone|pretende|objetivo|prop[oó]sito)/i.test(r)],
            ['El resumen dice el método (enfoque, diseño, encuesta, entrevista, muestra…)', /(enfoque|dise[nñ]o|encuesta|entrevista|muestra|an[aá]lisis|cuestionario|observaci)/i.test(r)],
            ['El resumen dice los resultados esperados (se espera, resultados…)', /(se espera|esperad|resultado)/i.test(r)],
            [`De 3 a 5 palabras clave (llevas ${claves})`, claves >= 3 && claves <= 5]
        ];
    }
    function pintarM2(origen) {
        const l = revisarM2(); lista(l, '[data-chequeo-m2]');
        if (l.every(([, ok]) => ok) && completarMision('m2', 'autor', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Tu título y tu resumen abren la propuesta: son lo primero que leerá el jurado.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 12
       ===================================================== */
    const FILAS_C = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const OPC_OE = ['Gestión', 'OE1', 'OE2', 'OE3', 'OE4', 'Cierre'];
    const RUBROS = ['Talento humano', 'Equipos', 'Servicios tecnológicos', 'Software', 'Salidas de campo', 'Materiales', 'Socialización y capacitación', 'Otro'];
    const FILAS_P = [1, 2, 3, 4, 5, 6];
    const VERIF = ['El título indica qué, en quiénes y dónde.', 'Cada objetivo específico tiene actividades en el cronograma.', 'La metodología indica la técnica, el instrumento y la muestra de cada objetivo.',
        'El presupuesto suma correctamente y cada rubro está justificado.', 'Las consideraciones éticas y el consentimiento están incluidos.', 'Todas las citas tienen referencia en APA 7.', 'Ensayé la sustentación de 10 minutos, cronometrándome.'];
    function construirM3() {
        $('[data-filas-crono]').innerHTML = `<div class="c-cab"><span>Actividad</span><span>Objetivo</span><span>Inicio</span><span>Semanas</span></div>` + FILAS_C.map(n => `<div class="c-fila">
            <input data-b="c${n}a" aria-label="Actividad ${n}" placeholder="${n === 1 ? 'Ej.: permisos y consentimientos' : 'Actividad'}">
            <select data-b="c${n}o" aria-label="Objetivo de la actividad ${n}"><option value="">—</option>${OPC_OE.map(o => `<option>${o}</option>`).join('')}</select>
            <input type="number" min="1" max="16" data-b="c${n}i" aria-label="Semana de inicio de la actividad ${n}" placeholder="Inicio">
            <input type="number" min="1" max="16" data-b="c${n}d" aria-label="Duración en semanas de la actividad ${n}" placeholder="Semanas"></div>`).join('');
        $('[data-filas-presu]').innerHTML = `<div class="p-cab"><span>Rubro</span><span>Descripción</span><span>Cant.</span><span>Valor unit.</span><span>Fuente</span></div>` + FILAS_P.map(n => `<div class="p-fila">
            <select data-b="p${n}r" aria-label="Rubro ${n}"><option value="">—</option>${RUBROS.map(o => `<option>${o}</option>`).join('')}</select>
            <input data-b="p${n}d" aria-label="Descripción del rubro ${n}" placeholder="Descripción">
            <input type="number" min="0" data-b="p${n}c" aria-label="Cantidad del rubro ${n}" placeholder="Cant.">
            <input type="number" min="0" data-b="p${n}v" aria-label="Valor unitario del rubro ${n}" placeholder="Valor unit.">
            <select data-b="p${n}f" aria-label="Fuente del rubro ${n}"><option value="">—</option><option>Aporte en dinero</option><option>Contrapartida en especie</option><option>Contrapartida en dinero</option></select></div>`).join('');
        $('[data-verificacion]').innerHTML = VERIF.map((t, i) => `<label class="check-linea"><input type="checkbox" data-b="v${i}"> ${t}</label>`).join('');
    }
    const actividades = () => FILAS_C.filter(n => valor(`c${n}a`) && valor(`c${n}o`) && num(`c${n}i`) >= 1 && num(`c${n}d`) >= 1)
        .map(n => [valor(`c${n}a`), num(`c${n}i`), num(`c${n}d`), valor(`c${n}o`), n]);
    const rubros = () => FILAS_P.filter(n => valor(`p${n}r`) && valor(`p${n}d`) && valor(`p${n}c`) !== '' && valor(`p${n}v`) !== '' && valor(`p${n}f`))
        .map(n => ({ r: valor(`p${n}r`), d: valor(`p${n}d`), c: Number(valor(`p${n}c`)) || 0, v: num(`p${n}v`), f: valor(`p${n}f`) }));
    function totales() { const sub = rubros().reduce((s, x) => s + x.c * x.v, 0), imp = Math.round(sub * 0.05); return { sub, imp, total: sub + imp }; }
    function pintarCronograma() {
        const acts = actividades();
        $('[data-gantt-propio]').innerHTML = acts.length ? gantt(acts.map(([a, i, d, o]) => [`${o === 'Gestión' || o === 'Cierre' ? '' : o + '. '}${a}`, i, d, o === 'Gestión' ? 'gestion' : o === 'Cierre' ? 'cierre' : ''])) : '<p class="vacio">Tu diagrama de Gantt aparecerá aquí.</p>';
    }
    function revisarBitacora() {
        const acts = actividades(), oes = new Set(acts.map(a => a[3]));
        const dentro = acts.every(([, i, d]) => i + d - 1 <= SEMANAS);
        const objetivos = ['OE1', 'OE2', 'OE3'].filter(o => oes.has(o)).length;
        const r = rubros(), t = totales();
        return [
            [`Al menos 6 actividades con objetivo, inicio y duración (llevas ${acts.length})`, acts.length >= 6],
            [`Actividades para al menos 3 objetivos específicos (llevas ${objetivos})`, objetivos >= 3],
            ['Incluye actividades de gestión y de cierre', oes.has('Gestión') && oes.has('Cierre')],
            ['Todo cabe en las 16 semanas', acts.length > 0 && dentro],
            [`Al menos 4 rubros completos con su fuente (llevas ${r.length})`, r.length >= 4],
            ['El presupuesto tiene valor (subtotal mayor que cero)', t.sub > 0],
            [`Justificación de al menos 30 palabras (llevas ${palabras(valor('just'))})`, palabras(valor('just')) >= 30],
            ['Marcaste toda la lista de verificación final y el ensayo', VERIF.every((_, i) => textos[`v${i}`] === true)]
        ];
    }
    function pintarChequeo(origen) {
        pintarCronograma();
        const t = totales();
        $('[data-totales]').innerHTML = `Subtotal: <b>$ ${cop(t.sub)}</b> · Imprevistos (5 %): <b>$ ${cop(t.imp)}</b> · Total: <b>$ ${cop(t.total)}</b>`;
        const l = revisarBitacora(); lista(l, '[data-chequeo]');
        if (l.every(([, ok]) => ok) && completarMision('m3', 'investigador', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 12 listo! Terminaste el curso: tu propuesta es la base de tu trabajo de grado. ¡Éxitos en la sustentación!');
    }
    function textoBitacora() {
        const acts = actividades().map(([a, i, d, o]) => `  ${o} | ${a} | semanas ${i} a ${i + d - 1}`).join('\n');
        const r = rubros().map(x => `  ${x.r} | ${x.d} | ${x.c} × $ ${cop(x.v)} = $ ${cop(x.c * x.v)} | ${x.f}`).join('\n'), t = totales();
        return `AVANCE 12 · PROPUESTA DE INVESTIGACIÓN\n\nTítulo\n${valor('titulo')}\n\nResumen\n${valor('resumen')}\nPalabras clave: ${valor('claves')}\n\nCronograma (objetivo | actividad | semanas)\n${acts}\n\nPresupuesto (rubro | descripción | cantidad × valor = total | fuente)\n${r}\n  Subtotal: $ ${cop(t.sub)}\n  Imprevistos (5 %): $ ${cop(t.imp)}\n  Total: $ ${cop(t.total)}\n\nJustificación del presupuesto\n${valor('just')}\n\nLista de verificación final\n${VERIF.map((v, i) => `  [${textos[`v${i}`] ? 'x' : ' '}] ${v}`).join('\n')}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => { const v = textos[el.dataset.b]; if (el.type === 'checkbox') el.checked = v === true; else if (v !== undefined) el.value = v; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.type === 'checkbox' ? el.checked : el.value; guardarTextos();
        if (['titulo', 'resumen', 'claves'].includes(el.dataset.b)) pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿De dónde sale la sección de metodología de la propuesta?',
          opciones: ['Del enfoque (Avance 2) y del diseño, la muestra y los instrumentos (Avances 9 a 11)', 'Del marco teórico', 'Del presupuesto', 'Es una sección totalmente nueva'],
          correcta: 0, bien: 'Exacto: la metodología reúne el enfoque, el diseño, la muestra y los instrumentos que ya definiste.', mal: 'Pista: recuerda la Unidad 3.', objetivo: 'o1' },
        { pregunta: '¿Qué debe contener un buen resumen?',
          opciones: ['El problema, el objetivo, el método y los resultados esperados, con 3 a 5 palabras clave', 'El título, los autores y las referencias más importantes', 'El cronograma, el presupuesto y la justificación', 'La historia de la organización y las conclusiones'],
          correcta: 0, bien: '¡Bien! En unas 250 palabras.', mal: 'Pista: recuerda las cuatro frases del resumen del caso.', objetivo: 'o1' },
        { pregunta: '¿De dónde se derivan las actividades del cronograma?',
          opciones: ['De los objetivos específicos: cada objetivo se descompone en tareas', 'Del presupuesto', 'Del título', 'De las preguntas del jurado'],
          correcta: 0, bien: 'Exacto: así ningún objetivo queda sin tareas y ninguna tarea queda sin propósito.', mal: 'Pista: OE1, OE2, OE3…', objetivo: 'o2' },
        { pregunta: '¿Por qué no se puede programar el análisis de las entrevistas antes de hacerlas?',
          opciones: ['Por la dependencia entre actividades: no puedes analizar datos que aún no recogiste', 'Porque el Gantt no lo permite', 'Porque el análisis siempre va en la última semana', 'Porque primero hay que aprobar el presupuesto'],
          correcta: 0, bien: '¡Correcto! Una actividad que usa el resultado de otra empieza después de ella.', mal: 'Pista: piensa en el orden lógico.', objetivo: 'o2' },
        { pregunta: '¿Qué es una contrapartida en un presupuesto?',
          opciones: ['El aporte propio o de un aliado, en especie (horas, equipos) o en dinero', 'La reserva del 5 % para gastos imprevistos', 'Un descuento del proveedor', 'El total del presupuesto'],
          correcta: 0, bien: 'Exacto: complementa lo que aporta el financiador, como las 40 horas de asesoría de la Universidad en el caso.', mal: 'Pista: es lo que pone la institución, no el financiador.', objetivo: 'o3' },
        { pregunta: 'Si el subtotal es $ 4.080.000 y los imprevistos son el 5 %, ¿cuál es el total?',
          opciones: ['$ 4.284.000', '$ 4.080.000', '$ 4.488.000', '$ 4.100.400'],
          correcta: 0, bien: '¡Bien! 4.080.000 + 204.000.', mal: 'Pista: el 5 % de 4.080.000 es 204.000; falta sumarlo.', objetivo: 'o3' },
        { pregunta: '¿Cuáles son los cuatro momentos de una sustentación de 10 minutos?',
          opciones: ['El problema, lo que se sabe, el plan, y la viabilidad y el cierre', 'Título, objetivos, cronograma y referencias', 'El marco teórico, la metodología, los anexos y las preguntas', 'El resumen, la lectura del documento, las conclusiones y las preguntas'],
          correcta: 0, bien: 'Exacto: 2, 2, 4 y 2 minutos.', mal: 'Pista: una historia con problema, evidencia y plan.', objetivo: 'o4' },
        { pregunta: 'El jurado pregunta «¿Qué aporta tu propuesta que no exista ya?». ¿Con qué respondes?',
          opciones: ['Con el vacío que encontraste en tu estado del arte', 'Con el total del presupuesto y sus rubros', 'Con el número de fuentes que consultaste', 'Con el instrumento que validaron los expertos'],
          correcta: 0, bien: '¡Correcto! El vacío del Avance 6 es tu mejor argumento.', mal: 'Pista: ¿qué falta por investigar según la literatura?', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.bloque !== undefined) return verBloque(b);
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.cap !== undefined) return elegirCap(b);
        if (b.dataset.jurado !== undefined) return abrirJurado(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            presupuesto: comprobarPresupuesto,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            $('[data-gantt-caso]').innerHTML = gantt(CASO);
            construirM3();
            restaurarCampos();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 12. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Terminaste el curso: de una situación problemática a un plan riguroso para transformarla con tecnología.' }
        }
    });
})();
