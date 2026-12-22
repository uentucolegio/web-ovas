/* =========================================================
   OVA Revisión sistemática de literatura y estado del arte · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (párrafo de síntesis) y la misión 3
   (Avance 6 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-revision-de-literatura-y-estado-del-arte-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['fases', 'criterios', 'prisma', 'lectura', 'sintesis', 'marco'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-revision-de-literatura-y-estado-del-arte-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    const lineas = k => valor(k).split('\n').filter(l => palabras(l) >= 2);
    /* Una cita con autor y año entre paréntesis: (Autor, 2021), (Autor, 2021, p. 4) o (Autor A, 2021; Autor B, 2023) */
    const CITA = /\([^()]*[A-Za-zÁÉÍÓÚáéíóúÑñ][^()]*\b(19|20)\d{2}[a-z]?(?:,\s*(?:pp?|párrs?)\.\s*\d[\d\s,–-]*)?\)/g;
    /* Y una cita narrativa: Pérez (2022), Gómez et al. (2021, p. 4) */
    const NARRATIVA = /[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúÑñ-]+(?: et al\.)? \((19|20)\d{2}[a-z]?(?:,\s*(?:pp?|párrs?)\.\s*\d[\d\s,–-]*)?\)/g;
    const citas = s => ((String(s).match(CITA) || []).join(" ").replace(/(?:pp?|párrs?)\.\s*\d+(?:\s*[–-]\s*\d+)?/g, "").match(/(19|20)\d{2}/g) || []).length + (String(s).match(NARRATIVA) || []).length;   // estudios citados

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
       CONTENIDO · 3.1 Las seis fases
       ===================================================== */
    const FASES = [
        { c: 'Fase 1', t: 'Planificar', x: 'Defines la pregunta de la revisión, las ecuaciones de búsqueda y los criterios de selección.' },
        { c: 'Fase 2', t: 'Buscar', x: 'Ejecutas las ecuaciones en las bases de datos y registras los resultados: es tu Avance 5.' },
        { c: 'Fase 3', t: 'Seleccionar', x: 'Aplicas los criterios de inclusión y exclusión, y cuentas cuántos documentos quedan en cada paso.' },
        { c: 'Fase 4', t: 'Extraer', x: 'Registras en una matriz los datos clave de cada estudio: objetivo, método, hallazgos y aporte.' },
        { c: 'Fase 5', t: 'Sintetizar', x: 'Agrupas los hallazgos por temas, comparas los estudios y encuentras los vacíos.' },
        { c: 'Fase 6', t: 'Reportar', x: 'Redactas el estado del arte: lo que se sabe y lo que falta por investigar.' }
    ];
    const fasesVistas = new Set();
    function verFase(b) {
        const k = +b.dataset.fase, f = FASES[k];
        $$('[data-fase]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-fase-capa]').textContent = f.c; $('[data-fase-titulo]').textContent = f.t; $('[data-fase-texto]').textContent = f.x;
        fasesVistas.add(k);
        if (fasesVistas.size === FASES.length) comprobar('fases');
    }

    /* =====================================================
       CONTENIDO · grupos de casos (criterios, lectura, síntesis, marco)
       ===================================================== */
    const GRUPOS = {
        fases: {
            bien: { ext: '¡Exacto! Extraer: pasas a la matriz los datos clave de cada estudio ya seleccionado.', pla: '¡Exacto! Planificar: la pregunta y los criterios se definen antes de buscar.' },
            pista: 'Pista: ¿qué ya está hecho y qué falta? Vuelve a tocar las fases si lo necesitas.'
        },
        criterios: {
            bien: { a: '¡Bien! Es claro: cualquiera tomaría la misma decisión.', b: '¡Bien! Es ambiguo: «bueno», «reciente» o «interesante» significan algo distinto para cada persona.' },
            pista: 'Pista: ¿dos personas distintas decidirían lo mismo con ese criterio?'
        },
        lectura: {
            bien: { obj: '¡Exacto! Es el objetivo: qué quiso averiguar el estudio.', met: '¡Exacto! Es el método: cómo, con quiénes y durante cuánto tiempo.', hal: '¡Exacto! Es un hallazgo: lo que encontró.', vac: '¡Exacto! Es un vacío: las recomendaciones señalan lo que falta investigar.' },
            pista: 'Pista: ¿dice qué buscaban, cómo lo hicieron, qué encontraron o qué falta por estudiar?'
        },
        sintesis: {
            bien: { co: '¡Bien! Es la coincidencia: varios estudios dicen lo mismo y se citan juntos.', ct: '¡Bien! Es el contraste: «sin embargo» introduce un matiz.', va: '¡Bien! Es el vacío: conecta lo que no se sabe con tu problema.' },
            pista: 'Pista: fíjate en los conectores: «coinciden», «sin embargo», «se desconoce».'
        },
        marco: {
            bien: { a: '¡Bien! Es estado del arte: un estudio reciente, sus resultados o sus vacíos.', b: '¡Bien! Es marco teórico: conceptos y teorías reconocidas que sustentan tu estudio.' },
            pista: 'Pista: ¿es un estudio sobre tu problema o un concepto o teoría general?'
        }
    };
    const DESC_GRUPO = { fases: 'fases', criterios: 'criterios', lectura: 'lectura', sintesis: 'sintesis', marco: 'marco' };
    /* Tras explorar aparece una pregunta breve: el descubrimiento se gana al responderla bien */
    function comprobar(g) {
        const c = $(`[data-grupo="${g}"]`);
        if (c.hidden) { c.hidden = false; gsap.from(c, { y: 10, opacity: 0, duration: .35 }); }
    }
    function elegir(b) {
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-grupo]'), g = grupo.dataset.grupo;
        if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.elige === caso.dataset.correcta) { b.classList.add('ok'); caso.classList.add('resuelto'); retro(g, true, GRUPOS[g].bien[b.dataset.elige]); }
        else { b.classList.add('mal'); retro(g, false, GRUPOS[g].pista); }
        revisarGrupo(g, b);
    }
    function revisarGrupo(g, b) {
        const grupo = $(`[data-grupo="${g}"]`);
        const todos = $$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length;
        if (!todos) return;
        if (g === 'sintesis' && versionesVistas.size < 2) return;   // también hay que comparar las dos versiones
        descubrir(DESC_GRUPO[g], b);
    }

    /* =====================================================
       CONTENIDO · 3.3 El embudo PRISMA
       ===================================================== */
    const nivelesAbiertos = new Set();
    let pctOk = false;
    function abrirNivel(b) {
        const span = $('span', b); span.hidden = false; b.classList.add('abierto');
        nivelesAbiertos.add(+b.dataset.nivel); revisarPrisma(b);
    }
    function elegirPct(b) {
        $$('[data-pct]').forEach(x => x.classList.remove('ok', 'mal'));
        pctOk = b.dataset.pct === 'b';
        b.classList.add(pctOk ? 'ok' : 'mal');
        retro('prisma', pctOk, pctOk
            ? '¡Correcto! 15 de 412 es el 3,6 %. Se eliminaron 397: 63 duplicados, 301 por título y resumen y 33 tras la lectura completa. Es normal: buscar amplio asegura no dejar por fuera estudios importantes.'
            : 'Revisa la cuenta: divide los incluidos (15) entre los identificados (412) y multiplica por 100.');
        revisarPrisma(b);
    }
    function revisarPrisma(b) { if (nivelesAbiertos.size === 4 && pctOk) descubrir('prisma', b); }

    /* =====================================================
       CONTENIDO · 3.5 Dos versiones del mismo estado del arte
       ===================================================== */
    const VERSIONES = [
        `<p><b>Autor A (2021)</b> evaluó una app de registro del acopio con 60 productores y los errores bajaron 40 %. <b>Autor B (2023)</b> entrevistó a 18 socios de una cooperativa sobre la confianza. <b>Autor C (2020)</b> comparó balanzas manuales y digitales.</p>
         <p class="aviso">${'Solo resume: no compara los estudios ni dice qué falta por investigar.'}</p>`,
        `<p>Diversos estudios <b>coinciden</b> en que digitalizar el registro del acopio reduce los errores de transcripción (Autor A, 2021; Autor C, 2020). <b>Sin embargo</b>, la reducción depende de factores humanos: cuando el productor no recibe un comprobante inmediato, la desconfianza persiste aunque el registro sea exacto (Autor B, 2023). La mayoría de estas experiencias se ha desarrollado en contextos con conectividad estable, por lo que <b>se desconoce</b> su funcionamiento en zonas rurales con señal intermitente, como el Sinú medio.</p>
         <p class="aviso bien">Agrupa, contrasta y termina en un vacío que conecta con el problema. Las referencias son ilustrativas.</p>`
    ];
    const versionesVistas = new Set();
    function pintarVersion(k) {
        $$('[data-version]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.version === k)));
        $('[data-version-texto]').innerHTML = VERSIONES[k];
        $('[data-version-texto]').classList.toggle('es-sintesis', k === 1);
    }
    function verVersion(b) {
        const k = +b.dataset.version; pintarVersion(k);
        gsap.from($('[data-version-texto]'), { opacity: 0, y: 10, duration: .3 });
        versionesVistas.add(k); revisarGrupo('sintesis', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: párrafo de síntesis
       ===================================================== */
    const CONTRASTE = /(sin embargo|en contraste|a diferencia|no obstante|por el contrario|aunque|mientras que|pero)/i;
    const VACIO = /(a[uú]n no|todav[ií]a no|se desconoce|no se conoce|no se ha|no se han|(?:poc|escas)[oa]s (?:estudios|investigaciones|trabajos)|falta|vac[ií]o|no existen?|no hay (?:\p{L}+ )?(?:estudios|investigaciones|trabajos|evidencia|datos)|ning[uú]n (?:estudio|trabajo|art[ií]culo|autor)|ninguna investigaci[oó]n|quedan? por|se (?:necesitan?|requieren?) (?:m[aá]s |nuev[oa]s |otr[oa]s )?(?:estudi|investiga|trabajos|evidencia|datos))/iu;
    function parrafo() { return [valor('s_co'), valor('s_ct'), valor('s_va')].filter(Boolean).join(' '); }
    function revisarM2() {
        const co = valor('s_co'), ct = valor('s_ct'), va = valor('s_va');
        return [
            ['Las tres partes, cada una con al menos 12 palabras', [co, ct, va].every(t => palabras(t) >= 12)],
            ['Citas al menos dos estudios con autor y año, por ejemplo (Pérez, 2022)', citas(co + " " + ct) >= 2],
            ['El contraste usa un conector como «sin embargo» o «a diferencia de»', CONTRASTE.test(ct)],
            ['El vacío dice qué falta, por ejemplo «aún no se ha estudiado»', VACIO.test(va)]
        ];
    }
    function pintarM2(origen) {
        const p = parrafo();
        $('[data-parrafo]').textContent = p || 'Escribe las tres partes y aquí verás tu párrafo de síntesis.';
        const lista = revisarM2();
        $('[data-chequeo-m2]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'sintetizador', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Este párrafo puede ser el comienzo de uno de los temas de tu estado del arte.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 6
       ===================================================== */
    const FILAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const COLS = [['ref', 'Referencia'], ['obj', 'Objetivo'], ['met', 'Método'], ['hal', 'Hallazgos principales'], ['apo', 'Aporte a mi estudio']];
    function construirMatriz() {
        $('[data-matriz]').innerHTML = FILAS.map(n => `<tr><th scope="row">${n}</th>${COLS.map(([k, t]) =>
            `<td><input data-b="m${n}${k}" aria-label="Estudio ${n}: ${t}"${k === 'ref' ? ' placeholder="Autor (año)"' : ''}></td>`).join('')}</tr>`).join('');
    }
    const num = k => valor(k) === '' ? null : Math.round(Number(valor(k)));
    function cifras() {
        const id = num('n_id'), dup = num('n_dup'), tit = num('n_tit'), txt = num('n_txt');
        if ([id, dup, tit, txt].some(v => v === null || Number.isNaN(v) || v < 0)) return { listo: false };
        const inc = id - dup - tit - txt;
        return { listo: true, inc, ok: inc >= 10 };
    }
    function pintarIncluidos() {
        const c = cifras(), el = $('[data-incluidos]');
        el.classList.remove('ok', 'mal');
        if (!c.listo) { el.textContent = 'Incluidos: —'; return; }
        el.textContent = c.inc < 0 ? `Incluidos: ${c.inc}. Revisa las cifras: descartaste más de lo que identificaste.` : `Incluidos: ${c.inc}${c.inc < 10 ? ' (necesitas al menos 10)' : ''}`;
        el.classList.add(c.ok ? 'ok' : 'mal');
    }
    const filaCompleta = n => COLS.every(([k]) => valor(`m${n}${k}`)) && /(19|20)\d{2}/.test(valor(`m${n}ref`));
    function revisarBitacora() {
        const filas = FILAS.filter(filaCompleta).length;
        const temas = ['t1', 't2', 't3'].filter(k => palabras(valor(k)) >= 1).length;
        const b = valor('borrador'), pb = palabras(b);
        const final = b.split(/\s+/).slice(-70).join(' ');
        const c = cifras();
        return [
            [`Al menos 2 criterios de inclusión y 2 de exclusión (llevas ${lineas('inc').length} y ${lineas('exc').length})`, lineas('inc').length >= 2 && lineas('exc').length >= 2],
            ['Cifras del diagrama completas y coherentes, con al menos 10 incluidos', c.listo && c.ok],
            [`Matriz con al menos 10 estudios completos (llevas ${filas})`, filas >= 10],
            [`Dos o tres temas (llevas ${temas})`, temas >= 2],
            [`Borrador de al menos 250 palabras (llevas ${pb})`, pb >= 250],
            [`El borrador cita al menos 3 estudios con autor y año (llevas ${citas(b)})`, citas(b) >= 3],
            ['El borrador termina con el vacío que justifica tu investigación', pb >= 250 && VACIO.test(final)]
        ];
    }
    function pintarChequeo(origen) {
        pintarIncluidos();
        $('[data-palabras-borrador]').textContent = `${palabras(valor('borrador'))} palabras`;
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'cartografo', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 6 listo! En el siguiente tema aprenderás a citar y referenciar estas fuentes con las normas APA.');
    }
    function textoBitacora() {
        const c = cifras();
        const matriz = FILAS.filter(n => valor(`m${n}ref`)).map(n => `  ${n}. ${COLS.map(([k]) => valor(`m${n}${k}`)).join(' | ')}`).join('\n');
        const temas = ['t1', 't2', 't3'].map(valor).filter(Boolean).map((t, i) => `  Tema ${i + 1}: ${t}`).join('\n');
        return `AVANCE 6 · MATRIZ DE REVISIÓN Y ESTADO DEL ARTE\n\nCriterios de inclusión\n${valor('inc')}\n\nCriterios de exclusión\n${valor('exc')}\n\nDiagrama de selección\n  Identificados: ${valor('n_id')}\n  Duplicados eliminados: ${valor('n_dup')}\n  Descartados por título y resumen: ${valor('n_tit')}\n  Excluidos tras el texto completo: ${valor('n_txt')}\n  Incluidos: ${c.listo ? c.inc : ''}\n\nMatriz de revisión (referencia | objetivo | método | hallazgos | aporte)\n${matriz}\n\nTemas del estado del arte\n${temas}\n\nBorrador del estado del arte\n${valor('borrador')}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => { const v = textos[el.dataset.b]; if (v !== undefined) el.value = v; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.value; guardarTextos();
        if (/^s_/.test(el.dataset.b)) pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué hace que una revisión de literatura sea sistemática?',
          opciones: ['Que sigue un protocolo explícito y reproducible', 'Que incluye muchos artículos', 'Que solo usa artículos en inglés', 'Que la escribe un experto'],
          correcta: 0, bien: 'Exacto: preguntas, búsquedas, criterios y síntesis que otra persona podría repetir.', mal: 'Pista: piensa en que otra persona pueda repetir lo que hiciste.', objetivo: 'o1' },
        { pregunta: 'En las fases de una revisión sistemática, ¿qué fase va justo después de seleccionar los estudios?',
          opciones: ['Extraer los datos en una matriz', 'Buscar en las bases de datos', 'Planificar la pregunta', 'Reportar el estado del arte'],
          correcta: 0, bien: '¡Bien! Primero eliges qué estudios entran y luego extraes sus datos.', mal: 'Pista: planificar, buscar, seleccionar, … , sintetizar, reportar.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirven los criterios de inclusión y exclusión?',
          opciones: ['Para decidir antes de leer qué estudios entran, de forma que otra persona decida igual', 'Para elegir los artículos que confirman lo que ya pensamos', 'Para tener menos trabajo', 'Para escoger solo artículos en español'],
          correcta: 0, bien: 'Exacto: hacen la selección explícita y evitan el sesgo.', mal: 'Pista: los criterios se definen antes de leer y deben ser claros.', objetivo: 'o2' },
        { pregunta: '¿Qué información muestra un diagrama de selección PRISMA?',
          opciones: ['Cuántos documentos se identificaron, cuántos se descartaron en cada paso y por qué', 'Las conclusiones de cada estudio', 'El presupuesto de la investigación', 'El cronograma del proyecto'],
          correcta: 0, bien: '¡Correcto! Muestra el recorrido de los documentos hasta los incluidos.', mal: 'Pista: recuerda el embudo de 412 a 15.', objetivo: 'o2' },
        { pregunta: 'En una matriz de revisión de literatura, ¿qué representa cada fila?',
          opciones: ['Un estudio', 'Un tema', 'Un criterio de exclusión', 'Una base de datos'],
          correcta: 0, bien: 'Exacto: cada fila es un estudio y cada columna un dato que extraes.', mal: 'Pista: las columnas son objetivo, método, hallazgos y aporte… ¿de qué?', objetivo: 'o3' },
        { pregunta: '¿En qué parte de un artículo encuentras con más frecuencia los vacíos de conocimiento?',
          opciones: ['En las limitaciones y las recomendaciones', 'En el título', 'En la lista de referencias', 'En los agradecimientos'],
          correcta: 0, bien: '¡Bien! Ahí los autores señalan lo que falta por investigar.', mal: 'Pista: busca dónde los autores reconocen lo que no alcanzaron a estudiar.', objetivo: 'o3' },
        { pregunta: '¿Por qué no se debe escribir el estado del arte como una lista de resúmenes?',
          opciones: ['Porque no compara los estudios ni identifica lo que falta; debe organizarse por temas', 'Porque las listas son muy cortas', 'Porque no se permite citar autores', 'Porque el estado del arte no usa fuentes'],
          correcta: 0, bien: 'Exacto: un buen estado del arte agrupa, contrasta e identifica vacíos.', mal: 'Pista: recuerda la diferencia entre las dos versiones del mismo texto.', objetivo: 'o4' },
        { pregunta: '¿En qué se diferencian el estado del arte y el marco teórico?',
          opciones: ['El estado del arte muestra qué se ha investigado sobre el problema; el marco teórico, los conceptos y teorías que sustentan el estudio', 'Son lo mismo con otro nombre', 'El marco teórico solo tiene estudios recientes', 'El estado del arte va al final del informe'],
          correcta: 0, bien: '¡Correcto! Ambos son parte del marco referencial, pero cumplen funciones distintas.', mal: 'Pista: ¿estudios sobre tu problema o conceptos y teorías?', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.fase !== undefined) return verFase(b);
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.nivel !== undefined) return abrirNivel(b);
        if (b.dataset.pct !== undefined) return elegirPct(b);
        if (b.dataset.version !== undefined) return verVersion(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2, clearProps: 'opacity' }))
        },
        acciones: {
            'copiar-parrafo': () => copiar(parrafo(), 'm2', 'Párrafo copiado. Úsalo en el borrador de tu estado del arte.'),
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirMatriz();
            restaurarCampos();
            pintarVersion(0);
            versionesVistas.add(0);
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 6. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes convertir un montón de artículos en un estado del arte. En el siguiente tema aprenderás a citarlos con las normas APA.' }
        }
    });
})();
