/* =========================================================
   OVA Ciencia, conocimiento e investigación tecnológica · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   (misiones 1 y 3) y la evaluación. Aquí va solo lo propio de este OVA:
   los seis descubrimientos del contenido, la misión 2 (clasificar y
   escribir ejemplos) y la misión 4 (Avance 1 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ciencia-conocimiento-e-investigacion-tecnologica-v1',
        xpMax: 180,                                // misiones 20 + 30 + 30 + 40 y 6 descubrimientos de 10
        descubrimientos: ['ruta', 'semmelweis', 'formas', 'frascati', 'criterios', 'ciclo'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-ciencia-conocimiento-e-investigacion-tecnologica-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;

    async function copiar(texto, idRetro) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} Texto copiado. Pégalo en tu bitácora o en el aula virtual.`);
    }

    /* =====================================================
       COMPROBACIÓN BREVE: aparece al terminar de explorar una
       lámina y da el descubrimiento cuando se responde bien.
       p: pregunta · o: opciones · ok: posición de la correcta
       ===================================================== */
    const COMPRUEBA = {
        ruta: { p: 'ya tienes tu problema y quieres saber qué han encontrado otros. ¿En qué unidad lo harás?',
            o: ['Unidad 1', 'Unidad 2', 'Unidad 3'], ok: 1,
            bien: '¡Exacto! En la Unidad 2 revisas lo que ya se sabe y escribes el marco teórico y el estado del arte.', mal: 'Pista: busca la unidad cuya pregunta es «¿qué se sabe sobre el problema?».' },
        semmelweis: { p: '¿qué hizo Semmelweis para pasar de creer a comprobar?',
            o: ['Comparó las muertes antes y después del lavado de manos', 'Repitió la explicación de siempre', 'Esperó a que sus colegas estuvieran de acuerdo'], ok: 0,
            bien: '¡Exacto! Cambió una sola práctica, midió el resultado y mostró el dato: eso es evidencia.', mal: 'Pista: vuelve al paso 3. ¿Qué cifras se comparan?' },
        formas: { p: 'una agrónoma mide la humedad del suelo cada semana y publica sus datos y su método para que otros los revisen. ¿Qué conocimiento produce?',
            o: ['Cotidiano', 'Técnico', 'Científico'], ok: 2,
            bien: '¡Exacto! Usa un método, se apoya en datos y otras personas pueden verificarlo.', mal: 'Pista: fíjate en «publica sus datos y su método para que otros los revisen».' },
        ciclo: { p: 'ya entrevistaste a los usuarios y ahora interpretas sus respuestas para responder tu pregunta. ¿En qué etapa estás?',
            o: ['Datos', 'Análisis', 'Comunicación'], ok: 1,
            bien: '¡Exacto! Los datos ya están recogidos: ahora los ordenas y los interpretas.', mal: 'Pista: ya no estás recogiendo respuestas y todavía no las compartes.' }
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
       CONTENIDO · 3.1 La ruta del curso
       ===================================================== */
    const UNIDADES = [
        { capa: 'Unidad 1 · 6 semanas', titulo: '¿Qué problema voy a investigar?',
          temas: ['Ciencia, conocimiento e investigación tecnológica', 'Enfoques cuantitativo, cualitativo y mixto', 'Planteamiento del problema y pregunta', 'Objetivos y justificación'],
          producto: 'Producto: el planteamiento del problema de tu propuesta.' },
        { capa: 'Unidad 2 · 6 semanas', titulo: '¿Qué se sabe sobre el problema?',
          temas: ['Búsqueda en bases de datos', 'Revisión sistemática y estado del arte', 'Normas APA y prevención del plagio', 'Ética, propiedad intelectual e IA'],
          producto: 'Producto: el marco teórico y el estado del arte.' },
        { capa: 'Unidad 3 · 4 semanas', titulo: '¿Cómo lo voy a estudiar?',
          temas: ['Tipos y diseños de investigación', 'Población y muestra', 'Técnicas e instrumentos', 'Propuesta, cronograma y presupuesto'],
          producto: 'Producto: la propuesta completa, sustentada ante el grupo.' }
    ];
    const unidadesVistas = new Set();
    function verUnidad(b) {
        const u = UNIDADES[+b.dataset.unidad];
        $$('[data-unidad]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-ruta-capa]').textContent = u.capa;
        $('[data-ruta-titulo]').textContent = u.titulo;
        $('[data-ruta-temas]').innerHTML = u.temas.map(t => `<li>${t}</li>`).join('');
        const p = $('[data-ruta-producto]'); p.hidden = false; p.innerHTML = `${I('flag')} ${u.producto}`;
        unidadesVistas.add(b.dataset.unidad);
        if (unidadesVistas.size === UNIDADES.length) preguntar('ruta');
    }

    /* =====================================================
       CONTENIDO · 3.2 La historia de Semmelweis
       ===================================================== */
    let pasoHistoria = 0;
    function avanzarHistoria(b) {
        const pasos = $$('[data-paso]');
        if (pasoHistoria >= pasos.length - 1) {          // ya terminó: volver a empezar
            pasoHistoria = 0;
            pasos.forEach((p, i) => { p.hidden = i > 0; });
        } else {
            pasoHistoria++;
            const p = pasos[pasoHistoria]; p.hidden = false;
            registrar(gsap.fromTo(p, { y: -40, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .5, ease: 'back.out(1.6)', clearProps: 'transform' }));
            if (pasoHistoria === pasos.length - 1) preguntar('semmelweis');
        }
        const ultimo = pasoHistoria === pasos.length - 1;
        $('[data-historia-cuenta]').textContent = `Paso ${pasoHistoria + 1} de ${pasos.length}`;
        b.innerHTML = ultimo ? `${I('rotate-ccw')} Ver de nuevo` : `${I('play')} Siguiente paso`;
    }

    /* =====================================================
       CONTENIDO · 3.3 Cuatro formas de conocer
       ===================================================== */
    const FORMAS = [
        { t: 'Conocimiento cotidiano', x: 'Se aprende viviendo y pasa de persona a persona. Es útil, pero nadie lo comprobó con un método.',
          e: '«Si el cielo se pone gris en la tarde, llueve.»' },
        { t: 'Conocimiento científico', x: 'Se obtiene con un método, se apoya en datos y otras personas pueden verificarlo.',
          e: 'El IDEAM mide la lluvia, la humedad y la presión en sus estaciones y pronostica con esos datos.' },
        { t: 'Conocimiento técnico', x: 'Es saber hacer algo con precisión. Se aprende con práctica guiada.',
          e: 'Quien instala y calibra un pluviómetro sabe hacerlo bien, aunque no explique la física de la lluvia.' },
        { t: 'Conocimiento tecnológico', x: 'Usa el conocimiento científico para crear soluciones: máquinas, procesos o software.',
          e: 'La app del clima de tu celular combina datos científicos y software para avisarte si va a llover.' }
    ];
    const formasVistas = new Set();
    function verForma(b) {
        const f = FORMAS[+b.dataset.forma];
        $$('[data-forma]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-forma-capa]').textContent = `${formasVistas.size + (formasVistas.has(b.dataset.forma) ? 0 : 1)} de 4 formas exploradas`;
        $('[data-forma-titulo]').textContent = f.t;
        $('[data-forma-texto]').textContent = f.x;
        const e = $('[data-forma-ejemplo]'); e.hidden = false; e.innerHTML = `${I('cloud')} ${f.e}`;
        formasVistas.add(b.dataset.forma);
        if (formasVistas.size === FORMAS.length) preguntar('formas');
    }

    /* =====================================================
       CONTENIDO · 3.4 Básica, aplicada o tecnológica
       ===================================================== */
    const POR_QUE = {
        a: '¡Bien! Busca comprender cómo funciona algo, sin pensar todavía en una aplicación.',
        b: '¡Bien! Busca conocimiento nuevo con una meta práctica: decidir qué color usar.',
        c: '¡Bien! Usa lo que ya se sabe para crear un producto nuevo: una app.'
    };
    function clasificar(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.tipo === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            retro('clasifica', true, POR_QUE[b.dataset.tipo]);
        } else {
            b.classList.add('mal');
            retro('clasifica', false, 'Pista: pregúntate si busca comprender, resolver un problema concreto o crear un producto.');
        }
        const grupo = $('[data-clasifica]');
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir('frascati', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Los cinco criterios de la OCDE
       ===================================================== */
    const PROYECTOS = [
        { cumple: [false, false, false, true, true],
          veredicto: 'No es investigación: es una mejora útil y ordenada, pero ya se sabe cómo hacerla y no hay nada incierto que descubrir.' },
        { cumple: [true, true, true, true, true],
          veredicto: 'Sí es investigación y desarrollo: nadie sabe todavía si funcionará en zonas rurales, exige ideas nuevas, se prueba con un plan y sus resultados le sirven a otras cooperativas.' }
    ];
    const marcas = [[false, false, false, false, false], [false, false, false, false, false]];
    const revisados = new Set();
    let proyecto = 0;
    function pintarCriterios() {
        $$('[data-proyecto]').forEach(p => p.setAttribute('aria-pressed', String(+p.dataset.proyecto === proyecto)));
        $$('[data-criterio]').forEach(c => { c.setAttribute('aria-pressed', String(marcas[proyecto][+c.dataset.criterio])); c.classList.remove('ok', 'mal'); });
    }
    function veredicto(b) {
        const esperado = PROYECTOS[proyecto].cumple;
        let aciertos = 0;
        $$('[data-criterio]').forEach(c => {
            const i = +c.dataset.criterio, bien = marcas[proyecto][i] === esperado[i];
            if (bien) aciertos++;
            c.classList.add(bien ? 'ok' : 'mal');
        });
        const intro = aciertos === 5 ? '¡Acertaste los cinco criterios! ' : `Acertaste ${aciertos} de 5 (revisa los marcados en rojo). `;
        retro('veredicto', aciertos === 5, intro + PROYECTOS[proyecto].veredicto);
        revisados.add(proyecto);
        $('[data-veredictos]').textContent = `Proyectos revisados: ${revisados.size}/2`;
        if (revisados.size === 2) descubrir('criterios', b);
    }

    /* =====================================================
       CONTENIDO · 3.6 El ciclo de la investigación
       ===================================================== */
    const ETAPAS = [
        { capa: 'Etapa 1 · Unidad 1 del curso', t: 'Plantear el problema', x: 'Delimitar qué falla, dónde y a quién afecta.', s: 'entender el dolor del usuario antes de escribir una línea de código.' },
        { capa: 'Etapa 2 · Unidad 2 del curso', t: 'Revisar la literatura', x: 'Buscar qué se sabe y qué han hecho otros.', s: '¿ya existe una app o un estudio sobre esto? ¿Qué funcionó y qué no?' },
        { capa: 'Etapa 3 · Unidad 3 del curso', t: 'Diseñar la metodología', x: 'Decidir cómo, con quiénes y con qué instrumentos se recogerán los datos.', s: 'planear encuestas, entrevistas, pruebas de usabilidad o un piloto.' },
        { capa: 'Etapa 4 · Más adelante, en tu trabajo de grado', t: 'Recolectar los datos', x: 'Aplicar los instrumentos con cuidado y con ética.', s: 'registros del sistema, respuestas de los usuarios, tiempos de uso.' },
        { capa: 'Etapa 5 · Más adelante, en tu trabajo de grado', t: 'Analizar', x: 'Ordenar e interpretar la evidencia para responder la pregunta.', s: '¿el prototipo redujo los errores? ¿Qué opinan los usuarios?' },
        { capa: 'Etapa 6 · Más adelante, en tu trabajo de grado', t: 'Comunicar los resultados', x: 'Compartir lo encontrado para que otros lo usen o lo verifiquen.', s: 'informe, sustentación y documentación del software.' }
    ];
    let etapa = 0;
    function pintarEtapa() {
        const e = ETAPAS[etapa];
        $$('[data-ciclo] li').forEach((li, i) => { li.classList.toggle('activo', i === etapa); li.classList.toggle('hecho', i < etapa); });
        $('[data-ciclo-capa]').textContent = e.capa;
        $('[data-ciclo-titulo]').textContent = e.t;
        $('[data-ciclo-texto]').textContent = e.x;
        $('[data-ciclo-software]').innerHTML = `${I('code-xml')} En software: ${e.s}`;
    }
    function siguienteEtapa(b) {
        etapa = (etapa + 1) % ETAPAS.length;
        pintarEtapa();
        if (etapa === ETAPAS.length - 1) preguntar('ciclo');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: clasificar y escribir ejemplos propios
       ===================================================== */
    function m2Caso(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.m2 === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            retro('m2', true, POR_QUE[b.dataset.m2].replace('decidir qué color usar', 'entender por qué no usan un servicio').replace('una app', 'un chatbot'));
        } else {
            b.classList.add('mal');
            retro('m2', false, 'Pista: ¿busca comprender, resolver un problema concreto o crear un producto?');
        }
    }
    function m2Revisar(b) {
        if (estado.misiones.m2) return retro('m2', true, '¡Ya completaste esta misión! Puedes mejorar tus ejemplos y copiarlos.');
        const casos = $$('[data-m2-casos] .m3-caso');
        const faltanCasos = casos.length - casos.filter(c => c.classList.contains('resuelto')).length;
        const cortos = $$('[data-m2-texto]').filter(t => palabras(t.value) < 6);
        if (faltanCasos) return retro('m2', false, `Te faltan ${faltanCasos} proyecto(s) por clasificar.`);
        if (cortos.length) return retro('m2', false, `Escribe al menos 6 palabras en cada ejemplo. Te faltan ${cortos.length}.`);
        completarMision('m2', 'clasificador', 30, b);
        retro('m2', true, '¡Misión completada! Revisa que tu ejemplo básico busque comprender, el aplicado resolver un problema concreto y el tecnológico crear un producto.');
    }
    function m2Copiar() {
        const t = n => ($(`[data-m2-texto="${n}"]`).value || '').trim();
        copiar(`Ejemplos de investigación en mi municipio\nBásica: ${t('basica')}\nAplicada: ${t('aplicada')}\nTecnológica: ${t('tecnologica')}`, 'm2');
    }

    /* =====================================================
       ACTIVIDADES · Misión 4: Avance 1 de la bitácora
       ===================================================== */
    const CRITERIOS = ['Es real y observable', 'Tiene evidencia posible', 'No tiene una respuesta obvia', 'Importa a alguien', 'Puede resolverse con software'];
    const valor = k => String(textos[k] || '').trim();
    const marcado = (c, s) => !!textos[`c${c}s${s}`];
    function construirMatriz() {
        $('[data-matriz]').innerHTML = CRITERIOS.map((cr, c) => `<tr><th scope="row">${cr}</th>${[1, 2, 3].map(s =>
            `<td><input type="checkbox" data-b="c${c}s${s}" aria-label="${cr}: situación ${s}"></td>`).join('')}</tr>`).join('');
    }
    function revisarBitacora() {
        const sit = [1, 2, 3];
        const elegida = +valor('elegida');
        const razones = valor('razones').split(/\n+/).filter(l => palabras(l) >= 3);
        return [
            ['Describiste la organización (mínimo 25 palabras)', palabras(valor('org')) >= 25],
            ['Escribiste las tres situaciones', sit.every(s => palabras(valor('s' + s)) >= 4)],
            ['En las tres: lo que dice la gente y el dato que lo comprobaría', sit.every(s => palabras(valor('d' + s)) >= 2 && palabras(valor('p' + s)) >= 2)],
            ['Llenaste la matriz de las tres situaciones', sit.every(s => CRITERIOS.some((_, c) => marcado(c, s)))],
            ['La situación elegida cumple las cuatro condiciones de lo investigable', !!elegida && [0, 1, 2, 3].every(c => marcado(c, elegida))],
            ['Escribiste al menos dos razones, una por línea', razones.length >= 2]
        ];
    }
    function pintarChequeo(origen) {
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) =>
            `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m4', 'bitacora', 40, origen || $('[data-chequeo]')))
            retro('m4', true, '¡Avance 1 listo! Copia el texto y entrégalo en el aula virtual. Esta situación te acompañará en todo el curso.');
    }
    function textoBitacora() {
        const sit = [1, 2, 3].map(s => `Situación ${s}: ${valor('s' + s)}\n  La gente dice que: ${valor('d' + s)}\n  Dato que lo comprobaría: ${valor('p' + s)}\n  Cumple: ${CRITERIOS.filter((_, c) => marcado(c, s)).join('; ') || 'ninguno marcado'}`).join('\n');
        return `AVANCE 1 · BITÁCORA DE INVESTIGACIÓN\n\nOrganización:\n${valor('org')}\n\n${sit}\n\nSituación elegida: ${valor('elegida') ? 'Situación ' + valor('elegida') : 'sin elegir'}\nRazones:\n${valor('razones')}`;
    }
    function restaurarCampos() {
        $$('[data-b], [data-m2-texto]').forEach(el => {
            const k = el.dataset.b || 'm2-' + el.dataset.m2Texto;
            if (el.type === 'checkbox') el.checked = !!textos[k];
            else if (textos[k] !== undefined) el.value = textos[k];
        });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b], [data-m2-texto]')) return;
        const k = el.dataset.b || 'm2-' + el.dataset.m2Texto;
        textos[k] = el.type === 'checkbox' ? el.checked : el.value;
        guardarTextos();
        if (el.dataset.b) pintarChequeo(el);
    });
    document.addEventListener('change', e => { if (e.target.matches('select[data-b], input[type="checkbox"][data-b]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, al menos una por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué convierte una afirmación en conocimiento científico?',
          opciones: ['Que la diga una persona con mucha experiencia', 'Que se obtenga con un método y se pueda verificar con evidencia', 'Que la repita mucha gente', 'Que aparezca en internet'],
          correcta: 1, bien: 'Exacto: el método y la posibilidad de verificarla son lo que la hace científica.', mal: 'Pista: la experiencia y la popularidad no bastan. ¿Qué puede comprobar otra persona?', objetivo: 'o1' },
        { pregunta: '«El 19,8 % de las planillas del semestre tiene errores; cualquiera puede repetir el conteo.» ¿Qué característica muestra la segunda parte?',
          opciones: ['Provisional', 'Verificable', 'Cotidiano', 'Fundamentado'],
          correcta: 1, bien: '¡Bien! Si otra persona puede repetir el conteo y obtener lo mismo, es verificable.', mal: 'Pista: fíjate en «cualquiera puede repetir».', objetivo: 'o1' },
        { pregunta: 'Los médicos de Viena creían que lavarse las manos no importaba, y Semmelweis demostró lo contrario. ¿Qué enseña esa historia?',
          opciones: ['Que los médicos de esa época no sabían nada', 'Que una costumbre, aunque sea muy común, puede estar equivocada si la evidencia dice otra cosa', 'Que los datos siempre se aceptan de inmediato', 'Que el conocimiento cotidiano nunca sirve'],
          correcta: 1, bien: 'Exacto: la evidencia pesa más que la costumbre, aunque a veces cueste aceptarla.', mal: 'Pista: compara lo que «siempre se había hecho» con lo que mostraron los datos.', objetivo: 'o1' },
        { pregunta: 'Investigar es…',
          opciones: ['Buscar en internet la respuesta a una pregunta', 'Un proceso sistemático y crítico para responder una pregunta o resolver un problema con evidencia', 'Opinar con buenos argumentos', 'Programar una solución y esperar a ver si sirve'],
          correcta: 1, bien: '¡Correcto! Preguntar bien, buscar bien y concluir solo lo que la evidencia permite.', mal: 'Pista: una consulta rápida o una opinión no son un proceso sistemático.', objetivo: 'o2' },
        { pregunta: 'Un equipo construye una app de citas médicas y mide si reduce las filas del hospital. ¿Qué tipo de investigación es?',
          opciones: ['Básica', 'Aplicada, porque solo busca entender el problema', 'Tecnológica', 'No es investigación'],
          correcta: 2, bien: 'Exacto: diseña, construye y evalúa un artefacto (la app).', mal: 'Pista: el equipo no solo estudia el problema, también crea un producto y lo prueba.', objetivo: 'o2' },
        { pregunta: 'Antes de programar, revisas si ya existe una app o un estudio sobre tu problema. ¿En qué etapa estás?',
          opciones: ['Revisión de la literatura', 'Diseño metodológico', 'Análisis', 'Comunicación de resultados'],
          correcta: 0, bien: '¡Bien! Revisar qué se sabe y qué han hecho otros es la revisión de la literatura.', mal: 'Pista: es la etapa en la que averiguas qué se sabe sobre el tema.', objetivo: 'o3' },
        { pregunta: '¿Por qué en una investigación tecnológica el software aparece al final y no al principio?',
          opciones: ['Porque programar es la parte menos importante', 'Porque la solución debe apoyarse en la evidencia sobre el problema real', 'Porque así lo exige la universidad', 'Porque el software no se puede investigar'],
          correcta: 1, bien: 'Exacto: primero se entiende el problema real; después se diseña la solución.', mal: 'Pista: piensa en qué pasa si programas una solución para un problema que no entendiste.', objetivo: 'o3' },
        { pregunta: '¿Cuál de estas situaciones se puede investigar?',
          opciones: ['¿Cuál es el mejor celular del mercado?', '¿Qué es la inteligencia artificial?', '¿Por qué los tenderos de mi barrio no usan los pagos con código QR?', '¿Me gusta más Python o Java?'],
          correcta: 2, bien: '¡Bien! Es real, observable, tiene evidencia posible, no tiene una respuesta obvia e importa a alguien.', mal: 'Pista: descarta las opiniones y las consultas que se responden con una búsqueda rápida.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.unidad !== undefined) return verUnidad(b);
        if (b.dataset.forma !== undefined) return verForma(b);
        if (b.dataset.tipo !== undefined) return clasificar(b);
        if (b.dataset.m2 !== undefined) return m2Caso(b);
        if (b.dataset.proyecto !== undefined) { proyecto = +b.dataset.proyecto; pintarCriterios(); $('[data-retro="veredicto"]').textContent = ''; return; }
        if (b.dataset.criterio !== undefined) {
            const i = +b.dataset.criterio;
            marcas[proyecto][i] = !marcas[proyecto][i];
            b.setAttribute('aria-pressed', String(marcas[proyecto][i]));
            b.classList.remove('ok', 'mal');
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            historia: avanzarHistoria,
            veredicto,
            ciclo: siguienteEtapa,
            'm2-revisar': m2Revisar,
            'm2-copiar': m2Copiar,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm4')
        },
        alClic,
        alIniciar: () => {
            construirMatriz();
            restaurarCampos();
            pintarCriterios();
            pintarEtapa();
            pintarChequeo();
            if (estado.misiones.m4) retro('m4', true, 'Ya completaste el Avance 1. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya distingues creer de comprobar: estás listo para plantear tu problema de investigación.' }
        }
    });
})();
