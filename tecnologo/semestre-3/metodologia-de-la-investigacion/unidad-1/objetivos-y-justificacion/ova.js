/* =========================================================
   OVA Objetivos general y específicos, y justificación · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (matriz de coherencia) y la misión 3
   (Avance 4 y cierre de la Unidad 1).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-objetivos-y-justificacion-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['convertir', 'voltear', 'bloom', 'smart', 'grieta', 'justificar'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-objetivos-y-justificacion-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();

    /* Revisión de un objetivo. (No se usa \b: no funciona con letras con tilde.) */
    const FIN = '(?=[\\s,.:;]|$)';
    const INFINITIVO = new RegExp('^[a-záéíóúñ]+(ar|er|ir)' + FIN, 'i');
    const PROHIBIDOS = new RegExp('^(conocer|entender|saber|mejorar|optimizar|hacer|realizar)' + FIN, 'i');
    // Dos metas: un segundo verbo de objetivo unido con «y». «…surtir y rotar los productos» o «hombre y mujer» no lo son.
    const VERBO_META = '(identificar|describir|caracterizar|determinar|establecer|analizar|comparar|relacionar|explicar|evaluar|validar|valorar|cuantificar|medir|calcular|clasificar|diagnosticar|diseñar|proponer|desarrollar|crear|construir|elaborar|implementar|capacitar|mejorar|optimizar|reducir|aumentar|conocer|entender|realizar|hacer)';
    const DOS_METAS = new RegExp('^(.*?)\\s(y|e)\\s+' + VERBO_META + FIN, 'i');
    // Si antes hay «para medir…», «forma de calcular…», el segundo verbo puede depender de ese: solo se sugiere revisar.
    const DEPENDIENTE = new RegExp('\\s(de|para|al|a|en|por|sin)\\s+[a-záéíóúñ]+(ar|er|ir)' + FIN, 'i');
    function dosMetas(t) {
        const m = DOS_METAS.exec(String(t || '').trim());
        return !m ? 'no' : DEPENDIENTE.test(m[1]) ? 'quizá' : 'sí';
    }
    const SUGERENCIA_METAS = 'Revisa si tienes dos metas unidas con «y». Si es una sola, déjalo así.';
    function revisarObjetivo(t, general) {
        t = String(t || '').trim();
        if (palabras(t) < 5) return 'Escribe el objetivo completo (5 palabras o más).';
        if (!INFINITIVO.test(t)) return 'Debe empezar con un verbo en infinitivo (terminado en -ar, -er o -ir).';
        if (PROHIBIDOS.test(t)) return `«${t.split(/\s+/)[0]}» no es observable o es una actividad: usa identificar, describir, analizar, proponer…`;
        if (general && /^implementar/i.test(t)) return '«Implementar» es una tarea de desarrollo: para el objetivo general usa proponer, diseñar o validar.';
        if (dosMetas(t) === 'sí') return 'Parece tener dos metas unidas con «y»: deja un solo verbo principal.';
        return '';
    }

    async function copiar(texto, idRetro) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} Texto copiado. Únelo con tus Avances 1 a 3 para entregar el documento de la Unidad 1.`);
    }

    /* =====================================================
       COMPROBACIÓN BREVE: aparece al terminar de explorar una
       lámina y da el descubrimiento cuando se responde bien.
       p: pregunta · o: opciones · ok: posición de la correcta
       ===================================================== */
    const COMPRUEBA = {
        convertir: { p: '«¿Cómo registran las ventas en la tienda?» ¿Qué objetivo le corresponde?',
            o: ['Cuantificar las ventas del mes.', 'Describir la forma en que se registran las ventas.', 'Mejorar el registro de las ventas.'], ok: 1,
            bien: '¡Exacto! «¿Cómo?» pide caracterizar, y describir es un verbo que se puede comprobar.', mal: 'Pista: «¿cómo?» no pide una cantidad ni una mejora.' },
        voltear: { p: 'una causa es «No se capacita al vendedor». ¿Qué medio le corresponde en el árbol de objetivos?',
            o: ['Se capacita al vendedor', 'Se vende más cada mes', 'El vendedor tiene la culpa'], ok: 0,
            bien: '¡Exacto! La causa se escribe en positivo y se vuelve un medio.', mal: 'Pista: escribe la misma causa, pero en positivo. Los resultados van en los fines.' },
        bloom: { p: '¿cuál de estos verbos está en el escalón más alto?',
            o: ['Listar', 'Comparar', 'Diseñar'], ok: 2,
            bien: '¡Exacto! Diseñar está en el nivel 6, Crear. Listar está en el 1 y comparar, en el 4.', mal: 'Pista: el nivel más alto produce algo nuevo.' },
        justificar: { p: '«Otras tiendas podrán usar la encuesta que diseñamos.» ¿Qué criterio usa este argumento?',
            o: ['Valor teórico', 'Utilidad metodológica', 'Viabilidad'], ok: 1,
            bien: '¡Exacto! El estudio deja un instrumento que otros pueden usar.', mal: 'Pista: la encuesta es un instrumento. ¿Qué criterio pregunta por métodos o instrumentos?' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (caja.childElementCount) return;               // ya está en la lámina
        caja.innerHTML = `<div class="m3-caso"><p>${I('circle-help')} <b>Compruébalo:</b> ${c.p}</p><div>${c.o.map((t, i) =>
            `<button type="button" data-cp="${i}">${t}</button>`).join('')}</div><p class="retro" data-retro="cp-${id}" aria-live="polite"></p></div>`;
        gsap.fromTo(caja, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const id = b.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id], caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = +b.dataset.cp === c.ok;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal'); caso.classList.toggle('resuelto', ok);
        retro(`cp-${id}`, ok, ok ? c.bien : c.mal);
        if (ok) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO · 3.1 De la pregunta al objetivo
       ===================================================== */
    const PARES = [
        { capa: 'Objetivo general', o: '<b>Determinar</b> los factores del manejo del inventario que generan productos vencidos en la tienda El Progreso durante 2027.', n: 'La pregunta general se vuelve el objetivo general: mismo fenómeno, mismo contexto, mismo tiempo.' },
        { capa: 'Objetivo específico 1', o: '<b>Cuantificar</b> los productos vencidos por tipo durante 2027.', n: '«¿Cuántos?» pide medir: el verbo es cuantificar.' },
        { capa: 'Objetivo específico 2', o: '<b>Describir</b> la forma en que se surten y rotan los productos en la estantería.', n: '«¿Cómo?» pide caracterizar: el verbo es describir.' },
        { capa: 'Objetivo específico 3', o: '<b>Proponer</b> los requisitos de un control de inventario por fechas.', n: '«¿Qué necesita?» pide crear: el verbo es proponer. Aunque es un verbo más alto que el del general, es coherente: los requisitos salen de los factores que determinaste.' }
    ];
    const paresVistos = new Set();
    function verPar(b) {
        const p = PARES[+b.dataset.par];
        $$('[data-par]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-par-capa]').textContent = p.capa;
        const t = $('[data-par-texto]'); t.innerHTML = p.o;
        registrar(gsap.fromTo(t, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .4 }));
        const n = $('[data-par-nota]'); n.hidden = false; n.innerHTML = `${I('lightbulb')} ${p.n}`;
        paresVistos.add(b.dataset.par);
        if (paresVistos.size === PARES.length) preguntar('convertir');
    }

    /* =====================================================
       CONTENIDO · 3.2 Voltea el árbol
       ===================================================== */
    let positivo = false;
    function voltear(b) {
        positivo = !positivo;
        const tl = gsap.timeline();
        const piezas = $$('[data-volteo] [data-neg]');
        tl.to(piezas, { rotationX: 90, duration: .2, stagger: .04, onComplete: () => {
            piezas.forEach(p => { p.textContent = positivo ? p.dataset.pos : p.dataset.neg; });
            $('[data-volteo]').classList.toggle('positivo', positivo);
            $('[data-etq-sup]').textContent = positivo ? 'Fines' : 'Efectos';
            $('[data-etq-cen]').textContent = positivo ? 'Objetivo' : 'Problema';
            $('[data-etq-inf]').textContent = positivo ? 'Medios' : 'Causas';
        } }).to(piezas, { rotationX: 0, duration: .25, stagger: .04 });
        registrar(tl);
        $('[data-volteo-nota]').textContent = positivo ? 'Árbol de objetivos' : 'Árbol de problemas';
        b.innerHTML = `${I('refresh-cw')} ${positivo ? 'Volver al problema' : 'Voltear al positivo'}`;
        if (positivo) preguntar('voltear');
    }

    /* =====================================================
       CONTENIDO · 3.3 La escalera de los verbos (Bloom revisada)
       ===================================================== */
    const NIVELES = [
        { n: 'Recordar', v: 'definir · listar · nombrar', e: 'Listar los tipos de productos que vende la tienda.' },
        { n: 'Comprender', v: 'describir · explicar · clasificar', e: 'Describir cómo se surten los productos.' },
        { n: 'Aplicar', v: 'calcular · usar · implementar', e: 'Calcular las pérdidas mensuales por vencimiento.' },
        { n: 'Analizar', v: 'diferenciar · relacionar · comparar', e: 'Relacionar la forma de surtir con los productos vencidos.' },
        { n: 'Evaluar', v: 'valorar · validar · juzgar', e: 'Validar un control por fechas con el dueño de la tienda.' },
        { n: 'Crear', v: 'diseñar · proponer · desarrollar', e: 'Diseñar un prototipo de control de inventario por fechas.' }
    ];
    const nivelesVistos = new Set();
    function verNivel(b) {
        const k = +b.dataset.nivel, n = NIVELES[k];
        $$('[data-nivel]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-nivel-capa]').textContent = `Nivel ${k + 1} · ${n.n}`;
        $('[data-nivel-verbos]').textContent = n.v;
        $('[data-nivel-ejemplo]').innerHTML = `${I('pen-line')} Ejemplo: ${n.e}`;
        nivelesVistos.add(k);
        if (nivelesVistos.size === NIVELES.length) preguntar('bloom');
    }

    /* =====================================================
       CONTENIDO · 3.4 ¿Es SMART?
       ===================================================== */
    const SMART = [
        { cumple: [false, false, false, false, false],
          v: '«Mejorar la tienda» no dice qué ni dónde, no se puede comprobar, no tiene tiempo y «mejorar» es demasiado vago. Por eso tampoco se puede saber si es alcanzable ni si responde al problema de los productos vencidos.' },
        { cumple: [true, true, true, true, true],
          v: 'Dice qué (los factores), dónde (la tienda El Progreso) y cuándo (el primer semestre de 2027); se puede comprobar, es alcanzable y responde al problema.' }
    ];
    const marcasSmart = [[false, false, false, false, false], [false, false, false, false, false]];
    const smartRevisados = new Set();
    let objSmart = 0;
    function pintarSmart() {
        $$('[data-smart-obj]').forEach(p => p.setAttribute('aria-pressed', String(+p.dataset.smartObj === objSmart)));
        $$('[data-smart]').forEach(c => { c.setAttribute('aria-pressed', String(marcasSmart[objSmart][+c.dataset.smart])); c.classList.remove('ok', 'mal'); });
    }
    function veredictoSmart(b) {
        const esperado = SMART[objSmart].cumple; let aciertos = 0;
        $$('[data-smart]').forEach(c => { const i = +c.dataset.smart, ok = marcasSmart[objSmart][i] === esperado[i]; if (ok) aciertos++; c.classList.add(ok ? 'ok' : 'mal'); });
        retro('smart', aciertos === 5, (aciertos === 5 ? '¡Acertaste los cinco! ' : `Acertaste ${aciertos} de 5 (revisa los marcados en rojo). `) + SMART[objSmart].v);
        smartRevisados.add(objSmart);
        $('[data-smart-cuenta]').textContent = `Objetivos revisados: ${smartRevisados.size}/2`;
        if (smartRevisados.size === 2) descubrir('smart', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Encuentra la grieta
       ===================================================== */
    function verFila(b) {
        if (b.dataset.fila === '2') {
            b.classList.add('rota');
            retro('grieta', true, '¡La encontraste! El objetivo (diseñar un prototipo) no responde a la pregunta (qué opinan los clientes), y encuestar a todos los clientes de Colombia no es una fuente a la que puedas acceder. Corrige la pregunta o el objetivo, y elige una fuente real: por ejemplo, entrevistas a 10 clientes frecuentes.');
            descubrir('grieta', b);
        } else {
            b.classList.add('sana');
            retro('grieta', false, 'Esa fila es coherente: la pregunta, el objetivo, la información y la fuente encajan. Sigue buscando.');
        }
    }

    /* =====================================================
       CONTENIDO · 3.6 ¿Por qué vale la pena?
       ===================================================== */
    const JUST = [
        { p: '¿Para qué sirve el estudio?', t: 'Ayuda a la tienda a dejar de perder dinero por productos vencidos.' },
        { p: '¿A quiénes beneficia?', t: 'A las familias que compran en la tienda. Además, la meta 12.3 de los Objetivos de Desarrollo Sostenible busca reducir a la mitad el desperdicio de alimentos en la venta y en los hogares para 2030.' },
        { p: '¿Resuelve un problema real?', t: 'Sus resultados se convierten en los requisitos de un control de inventario sencillo.' },
        { p: '¿Aporta conocimiento?', t: 'Da evidencia sobre cómo manejan el inventario los pequeños comercios de la región.' },
        { p: '¿Deja métodos o instrumentos?', t: 'Una ficha para registrar vencimientos que otras tiendas pueden usar.' },
        { p: '¿Se puede hacer?', t: 'El dueño permite revisar sus facturas, el estudio cabe en un semestre y las herramientas son gratuitas.' }
    ];
    const justVistos = new Set();
    function verJust(b) {
        const j = JUST[+b.dataset.just];
        $$('[data-just]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-just-capa]').textContent = b.textContent.replace(' ✓', '');
        $('[data-just-pregunta]').textContent = j.p;
        $('[data-just-texto]').textContent = j.t;
        justVistos.add(b.dataset.just);
        if (justVistos.size === JUST.length) preguntar('justificar');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: matriz de coherencia
       ===================================================== */
    const FILAS = [1, 2, 3, 4];
    const CAMPOS = [['mq', 'Pregunta específica'], ['mo', 'Objetivo específico'], ['mi', 'Información necesaria'], ['mf', 'Fuente']];
    function construirMatriz() {
        $('[data-matriz]').innerHTML = FILAS.map(f => `<tr>${CAMPOS.map(([k, n]) =>
            `<td><textarea data-b="${k}${f}" rows="2" aria-label="Fila ${f}: ${n}" placeholder="${f === 4 ? n + ' (opcional)' : n}"></textarea></td>`).join('')}</tr>`).join('');
    }
    const filaLlena = f => CAMPOS.every(([k]) => palabras(valor(k + f)) >= 2);
    const filaVacia = f => CAMPOS.every(([k]) => !valor(k + f));
    function revisarMatriz() {
        const llenas = FILAS.filter(filaLlena);
        const objetivosMal = llenas.map(f => revisarObjetivo(valor('mo' + f))).filter(Boolean);
        return {
            lista: [
                [`Al menos 3 filas completas (llevas ${llenas.length})`, llenas.length >= 3],
                ['Ninguna fila coja: cada pregunta tiene su objetivo, información y fuente', llenas.length > 0 && FILAS.every(f => filaLlena(f) || filaVacia(f))],
                ['Cada pregunta específica tiene signos de interrogación', llenas.length > 0 && llenas.every(f => /\?\s*$/.test(valor('mq' + f)))],
                ['Cada objetivo empieza con un solo verbo en infinitivo observable', llenas.length >= 3 && !objetivosMal.length]
            ],
            pista: objetivosMal[0] || (llenas.some(f => dosMetas(valor('mo' + f)) === 'quizá') ? SUGERENCIA_METAS : '')
        };
    }
    function pintarM2(origen) {
        const { lista, pista } = revisarMatriz();
        $('[data-chequeo-m2]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('')
            + (pista ? `<li class="pista-obj">${I('lightbulb')} ${pista}</li>` : '');
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'arquitecto', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Tu matriz es coherente: cada pregunta tiene su objetivo, su información y una fuente real.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 4 y cierre de la Unidad 1
       ===================================================== */
    const CRITERIOS_JUST = [
        ['Conveniencia', /conveni|sirve para|para qu[eé] sirve/i],
        ['Relevancia social', /relevan|social|comunidad|famil/i],
        ['Implicaciones prácticas', /pr[aá]ctic|resolver|soluci/i],
        ['Valor teórico', /te[oó]ric|conocimiento/i],
        ['Utilidad metodológica', /metodol[oó]g|instrumento/i]
    ];
    const BENEFICIARIOS = /benefici|famil|socios|usuarios|clientes|estudiantes|personas|habitantes|productores/i;
    const VIABLE = [/tiempo|semestre|semanas|meses/i, /acceso|acceder|autoriz|permis/i, /recurso|costo|dinero|presupuesto|equipo|herramienta/i, /conocimiento|habilidad|capacit/i];
    function revisarBitacora() {
        const j = valor('justificacion'), v = valor('viabilidad');
        const criterios = CRITERIOS_JUST.filter(([, r]) => r.test(j)).length;
        const pistaOg = revisarObjetivo(valor('og'), true);
        return {
            lista: [
                ['Objetivo general con un solo verbo en infinitivo observable', !pistaOg],
                ['Tu matriz de coherencia está completa (misión 2)', revisarMatriz().lista.every(([, ok]) => ok)],
                [`Justificación con 3 criterios o más (llevas ${criterios}) y 80 palabras o más`, criterios >= 3 && palabras(j) >= 80],
                ['La justificación menciona a quiénes beneficia', BENEFICIARIOS.test(j)],
                ['Viabilidad de 40 palabras o más con dos de: tiempo, acceso, recursos o conocimientos', palabras(v) >= 40 && VIABLE.filter(r => r.test(v)).length >= 2],
                ['Revisaste la lista de verificación antes de entregar', ['v1', 'v2', 'v3', 'v4', 'v5'].every(k => textos[k] === true)]
            ],
            pistaOg
        };
    }
    function pintarChequeo(origen) {
        const j = valor('justificacion');
        $('[data-contador]').textContent = `${palabras(j)} palabras`;
        $('[data-detectados]').innerHTML = CRITERIOS_JUST.map(([n, r]) => `<li class="${r.test(j) ? 'ok' : ''}">${I(r.test(j) ? 'circle-check' : 'minus')} ${n}</li>`).join('')
            + `<li class="${BENEFICIARIOS.test(j) ? 'ok' : ''}">${I(BENEFICIARIOS.test(j) ? 'circle-check' : 'minus')} Beneficiarios concretos</li>`;
        const { lista, pistaOg } = revisarBitacora();
        const avisoOg = pistaOg || (dosMetas(valor('og')) === 'quizá' ? SUGERENCIA_METAS : '');
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('')
            + (avisoOg && valor('og') ? `<li class="pista-obj">${I('lightbulb')} Objetivo general: ${avisoOg}</li>` : '');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'unidad1', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Unidad 1 completa! Copia el Avance 4 y únelo con tus Avances 1 a 3 para entregar el documento de planteamiento del problema.');
    }
    function textoBitacora() {
        const llenas = FILAS.filter(filaLlena);
        const oe = llenas.map((f, i) => `  ${i + 1}. ${valor('mo' + f)}`).join('\n');
        const matriz = llenas.map(f => `  - Pregunta: ${valor('mq' + f)}\n    Objetivo: ${valor('mo' + f)}\n    Información: ${valor('mi' + f)}\n    Fuente: ${valor('mf' + f)}`).join('\n');
        return `AVANCE 4 · OBJETIVOS Y JUSTIFICACIÓN\n\nObjetivo general\n${valor('og')}\n\nObjetivos específicos\n${oe}\n\nJustificación\n${valor('justificacion')}\n\nViabilidad\n${valor('viabilidad')}\n\nAnexo · Matriz de coherencia\n${matriz}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => {
            const v = textos[el.dataset.b];
            if (el.type === 'checkbox') el.checked = v === true; else if (v !== undefined) el.value = v;
        });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.type === 'checkbox' ? el.checked : el.value; guardarTextos();
        if (/^m[qoif]\d$/.test(el.dataset.b)) pintarM2(el);
        pintarChequeo(el);
    });
    document.addEventListener('change', e => { if (e.target.matches('input[type="checkbox"][data-b]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál objetivo está bien redactado?',
          opciones: ['Conocer el inventario de la tienda.', 'Mejorar y optimizar la tienda.', 'Describir la forma en que se surten los productos en la tienda El Progreso.', 'Hacer encuestas a los clientes.'],
          correcta: 2, bien: 'Exacto: un solo verbo observable, qué se hará y dónde.', mal: 'Pista: descarta los verbos no observables, las actividades y los objetivos con dos metas.', objetivo: 'o1' },
        { pregunta: '¿Por qué «conocer» no es un buen verbo para un objetivo de investigación?',
          opciones: ['Porque es muy largo', 'Porque no es observable: no se puede comprobar que alguien «conoció»', 'Porque no está en infinitivo', 'Porque solo sirve para objetivos generales'],
          correcta: 1, bien: '¡Bien! Usa verbos que se puedan comprobar: identificar, describir, caracterizar.', mal: 'Pista: piensa en cómo demostrarías que el objetivo se cumplió.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve la matriz de coherencia?',
          opciones: ['Para calcular el presupuesto', 'Para verificar que cada pregunta tenga su objetivo, la información que necesita y una fuente real', 'Para citar las referencias', 'Para elegir el enfoque'],
          correcta: 1, bien: 'Correcto: es una herramienta de autocontrol del planteamiento.', mal: 'Pista: «coherencia» significa que las piezas encajan entre sí.', objetivo: 'o2' },
        { pregunta: 'Una propuesta tiene 3 preguntas específicas y 5 objetivos específicos. ¿Qué indica eso?',
          opciones: ['Que está muy completa', 'Que hay objetivos que no responden a ninguna pregunta: falta coherencia', 'Nada: el número no importa', 'Que sobran preguntas'],
          correcta: 1, bien: 'Exacto: cada objetivo específico debe responder a una pregunta específica.', mal: 'Pista: en una matriz coherente hay tantas preguntas como objetivos.', objetivo: 'o2' },
        { pregunta: '«Los resultados beneficiarán a las 150 familias que compran en la tienda.» ¿Qué criterio de justificación usa?',
          opciones: ['Valor teórico', 'Utilidad metodológica', 'Relevancia social', 'Viabilidad'],
          correcta: 2, bien: '¡Bien! Dice a quiénes beneficia el estudio.', mal: 'Pista: habla de personas que se benefician.', objetivo: 'o3' },
        { pregunta: '¿Qué diferencia hay entre la justificación y la viabilidad?',
          opciones: ['Son lo mismo', 'La justificación dice por qué vale la pena el estudio; la viabilidad, si se puede hacer', 'La viabilidad dice por qué vale la pena; la justificación, cuánto cuesta', 'La justificación solo se escribe en estudios cuantitativos'],
          correcta: 1, bien: 'Correcto: un estudio muy justificado pero imposible de hacer no sirve.', mal: 'Pista: una responde «¿por qué?» y la otra «¿se puede?».', objetivo: 'o3' },
        { pregunta: '¿Qué va primero en el documento de planteamiento del problema?',
          opciones: ['Los objetivos', 'La justificación', 'La descripción del problema', 'La matriz de coherencia'],
          correcta: 2, bien: 'Exacto: primero se describe el problema, luego la delimitación, la pregunta, los objetivos y la justificación.', mal: 'Pista: no puedes proponer objetivos sin haber presentado el problema.', objetivo: 'o4' },
        { pregunta: 'En el documento de la Unidad 1, ¿dónde se ubica la matriz de coherencia?',
          opciones: ['Al principio, antes del problema', 'Como anexo de verificación', 'Dentro de la bibliografía', 'No se incluye'],
          correcta: 1, bien: '¡Bien! Va como anexo para comprobar que todo encaja.', mal: 'Pista: es una herramienta para verificar, no parte del texto principal.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.par !== undefined) return verPar(b);
        if (b.dataset.nivel !== undefined) return verNivel(b);
        if (b.dataset.fila !== undefined) return verFila(b);
        if (b.dataset.just !== undefined) return verJust(b);
        if (b.dataset.smartObj !== undefined) { objSmart = +b.dataset.smartObj; pintarSmart(); $('[data-retro="smart"]').textContent = ''; return; }
        if (b.dataset.smart !== undefined) {
            const i = +b.dataset.smart;
            marcasSmart[objSmart][i] = !marcasSmart[objSmart][i];
            b.setAttribute('aria-pressed', String(marcasSmart[objSmart][i])); b.classList.remove('ok', 'mal');
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            voltear,
            smart: veredictoSmart,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirMatriz();
            restaurarCampos();
            pintarSmart();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 4. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Cerraste la Unidad 1: ya tienes un problema, una pregunta, objetivos y una justificación coherentes.' }
        }
    });
})();
