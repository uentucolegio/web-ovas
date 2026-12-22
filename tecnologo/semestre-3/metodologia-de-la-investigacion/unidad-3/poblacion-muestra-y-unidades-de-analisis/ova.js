/* =========================================================
   OVA Población, muestra y unidades de análisis · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos (sorteador, calculadora, estratos, saturación…),
   la misión 2 (calcular la propia muestra) y la misión 3 (Avance 10).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-poblacion-muestra-y-unidades-de-analisis-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['conceptos', 'probabilistico', 'noprob', 'calculo', 'estratos', 'saturacion'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-poblacion-muestra-y-unidades-de-analisis-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    const lista = (items, sel) => { $(sel).innerHTML = items.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join(''); };
    const fmt = (x, d = 2) => x.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });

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

    /* ---------- La fórmula de la guía (población finita, p = q = 0,5) ---------- */
    function tamano(N, Z, e, p = 0.5) {
        const q = 1 - p, zpq = Z * Z * p * q;
        const num = N * zpq, den = e * e * (N - 1) + zpq;
        return { num, den, zpq, bruto: num / den, n: Math.ceil(num / den - 1e-9) };
    }
    const pasosHTML = (N, Z, e) => {
        const r = tamano(N, Z, e);
        return `<li>Numerador: ${N} × ${fmt(Z, Z === 1.96 ? 2 : 3)}² × 0,5 × 0,5 = ${fmt(r.num)}</li>
            <li>Denominador: ${fmt(e, 2)}² × (${N} − 1) + ${fmt(r.zpq, 4)} = ${fmt(r.den, 4)}</li>
            <li>n = ${fmt(r.num)} / ${fmt(r.den, 4)} = ${fmt(r.bruto)} → <b>n = ${r.n}</b> (se redondea hacia arriba)</li>`;
    };

    /* =====================================================
       CONTENIDO · grupos de casos
       ===================================================== */
    const GRUPOS = {
        logs: {
            bien: ['¡Bien! Con los logs, la población son todos los registros del periodo y la unidad, cada registro o sesión.', '¡Bien! Con la encuesta, la población son los pacientes que usaron la app y la unidad, cada paciente.'],
            pista: 'Pista: ¿sobre qué elemento recoges los datos en cada caso?'
        },
        noprob: {
            bien: ['¡Bien! Intencional: casos que aportan información rica.', '¡Bien! Conveniencia: rápido, pero con riesgo de sesgo.', '¡Bien! Bola de nieve: útil para poblaciones difíciles de ubicar.', '¡Bien! Cuotas: se fijan cuotas por característica.'],
            pista: 'Pista: ¿por criterio, por disponibilidad, por recomendación o por cuotas?'
        }
    };
    function elegir(b) {
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-grupo]'), g = grupo.dataset.grupo;
        if (caso.classList.contains('resuelto')) return;
        const i = $$('.m3-caso', grupo).indexOf(caso);
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.elige === caso.dataset.correcta) { b.classList.add('ok'); caso.classList.add('resuelto'); retro(g, true, GRUPOS[g].bien[i]); }
        else { b.classList.add('mal'); retro(g, false, GRUPOS[g].pista); }
        if (g === 'logs') revisarConceptos(b);
        else if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir(g, b);
    }

    /* =====================================================
       CONTENIDO · 3.1 Embudo de conceptos
       ===================================================== */
    function abrirNivel(b) { $('span', b).hidden = false; b.classList.add('abierto'); revisarConceptos(b); }
    function revisarConceptos(b) {
        const niveles = $$('.embudo .nivel.abierto').length === $$('.embudo .nivel').length;
        const casos = $$('[data-grupo="logs"] .m3-caso.resuelto').length === 2;
        if (niveles && casos) descubrir('conceptos', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Sorteador de 240 socios
       ===================================================== */
    const N_POB = 240, VEREDA = i => (i < 120 ? 'a' : i < 200 ? 'b' : 'c'), RUTA = i => Math.floor(i / 20);
    function construirPoblacion() {
        $('[data-poblacion]').innerHTML = Array.from({ length: N_POB }, (_, i) => `<i class="p v${VEREDA(i)}"></i>`).join('');
    }
    const azar = (desde, hasta, k) => {           // k índices distintos en [desde, hasta)
        const arr = Array.from({ length: hasta - desde }, (_, i) => desde + i);
        for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
        return arr.slice(0, k);
    };
    const MUESTREOS = {
        simple: () => ({ sel: azar(0, N_POB, 24), t: 'Aleatorio simple', x: 'Un sorteo entre todos: cada socio tiene la misma probabilidad. Se usa un generador de números aleatorios sobre el listado.' }),
        sistematico: () => { const ini = Math.floor(Math.random() * 10); return { sel: Array.from({ length: 24 }, (_, i) => ini + i * 10), t: `Sistemático: uno de cada k = 240 / 24 = 10`, x: `Se sorteó el inicio (socio ${ini + 1}) y luego se tomó cada décimo. Para 292 de 1 200 planillas, k = 1 200 / 292 ≈ 4: saldrían 300.` }; },
        estratificado: () => ({ sel: [...azar(0, 120, 12), ...azar(120, 200, 8), ...azar(200, 240, 4)], t: 'Estratificado proporcional: 12 + 8 + 4', x: 'La población se divide por veredas y se sortea en cada una según su peso: 50 %, 33 % y 17 %.' }),
        conglomerados: () => { const r = azar(0, 12, 2); return { sel: r.flatMap(k => Array.from({ length: 20 }, (_, i) => k * 20 + i)), t: `Por conglomerados: rutas ${r.map(x => x + 1).join(' y ')}`, x: 'Se sortean grupos completos (rutas de recolección) y se estudian todos sus socios. Aquí la unidad de muestreo es la ruta y la de análisis, el socio.' }; }
    };
    const muestreosVistos = new Set();
    function sortear(b) {
        const tipo = b.dataset.muestreo, r = MUESTREOS[tipo](), sel = new Set(r.sel);
        $$('[data-muestreo]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-poblacion] .p').forEach((p, i) => p.classList.toggle('sel', sel.has(i)));
        $('[data-sorteo-capa]').textContent = `${sel.size} socios elegidos`; $('[data-sorteo-titulo]').textContent = r.t; $('[data-sorteo-texto]').textContent = r.x;
        muestreosVistos.add(tipo);
        if (muestreosVistos.size === 4) descubrir('probabilistico', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Calculadora y «Tu turno»
       ===================================================== */
    function pintarCalculadora() {
        const N = Math.max(2, Math.round(+$('[data-calc="N"]').value || 2)), Z = +$('[data-calc="Z"]').value, e = +$('[data-calc="e"]').value;
        $('[data-pasos-calc]').innerHTML = pasosHTML(N, Z, e);
    }
    function tuTurno(b) {
        const r5 = tamano(500, 1.96, 0.05).n, r10 = tamano(500, 1.96, 0.1).n;
        const a = Math.round(+$('[data-tt="0"]').value), c = Math.round(+$('[data-tt="1"]').value);
        $('[data-tt="0"]').classList.toggle('ok', a === r5); $('[data-tt="0"]').classList.toggle('mal', a !== r5);
        $('[data-tt="1"]').classList.toggle('ok', c === r10); $('[data-tt="1"]').classList.toggle('mal', c !== r10);
        if (a === r5 && c === r10) {
            retro('calculo', true, `¡Correcto! ${r5} y ${r10} estudiantes. Duplicar el margen de error reduce la muestra a poco más de la tercera parte, pero los resultados son menos precisos.`);
            descubrir('calculo', b);
        } else retro('calculo', false, 'Revisa: usa N = 500 en la calculadora de la izquierda y compara cada paso. Recuerda redondear hacia arriba.');
    }

    /* =====================================================
       CONTENIDO · 3.5 Estratos
       ===================================================== */
    const ESPERADO = [74, 49, 25];
    function sumarEstratos() { $('[data-estrato-total]').textContent = $$('[data-estrato]').reduce((s, x) => s + (Math.round(+x.value) || 0), 0); }
    function comprobarEstratos(b) {
        let ok = 0;
        $$('[data-estrato]').forEach((x, i) => { const bien = Math.round(+x.value) === ESPERADO[i]; x.classList.toggle('ok', bien); x.classList.toggle('mal', !bien); if (bien) ok++; });
        if (ok === 3) { retro('estratos', true, '¡Exacto! 148 × 0,500 = 74; 148 × 0,333 = 49,3 → 49; 148 × 0,167 = 24,7 → 25. Total: 148.'); descubrir('estratos', b); }
        else retro('estratos', false, `Llevas ${ok} de 3. Multiplica 148 por la proporción de cada vereda y redondea al entero más cercano.`);
    }

    /* =====================================================
       CONTENIDO · 3.6 Simulación de saturación
       ===================================================== */
    const NUEVAS = [5, 4, 3, 2, 2, 1, 1, 0, 0, 0, 0, 0];
    let hechas = 0;
    function pintarBarras() {
        $('[data-barras]').innerHTML = NUEVAS.map((v, i) => `<div class="barra-sat ${i < hechas ? 'hecha' : ''}"><span style="height:${i < hechas ? 8 + v * 16 : 4}px"></span><small>${i < hechas ? v : ''}</small><em>E${i + 1}</em></div>`).join('');
    }
    function siguienteEntrevista() {
        if (hechas >= NUEVAS.length) { retro('saturacion', false, 'Ya hiciste las 12 entrevistas planeadas. Presiona «Detener aquí» o reinicia.'); return; }
        hechas++; pintarBarras();
        retro('saturacion', true, `Entrevista ${hechas}: ${NUEVAS[hechas - 1]} ${NUEVAS[hechas - 1] === 1 ? 'idea nueva' : 'ideas nuevas'}.`);
    }
    function detener(b) {
        if (hechas < 9) retro('saturacion', false, `Todavía no: ${hechas < 8 ? 'aún aparecen ideas nuevas' : 'solo una entrevista seguida sin ideas nuevas'}. Se suele esperar a que dos o tres entrevistas seguidas no aporten nada nuevo.`);
        else {
            retro('saturacion', true, hechas === 9 ? '¡En el momento justo! Las entrevistas 8 y 9 no aportaron ideas nuevas: hay saturación.' : `Bien, aunque ya había saturación desde la entrevista 9: hiciste ${hechas - 9} de más.`);
            descubrir('saturacion', b);
        }
    }
    function reiniciarSat() { hechas = 0; pintarBarras(); retro('saturacion', true, 'Empieza de nuevo.'); }

    /* =====================================================
       ACTIVIDADES · Misión 2: calcula tu propia muestra
       ===================================================== */
    function revisarM2() {
        const N = Math.round(+valor('m_N')), Z = +valor('m_Z'), e = +valor('m_e'), n = Math.round(+valor('m_n'));
        const listo = N >= 2 && Z > 0 && e > 0, r = listo ? tamano(N, Z, e) : null;
        return { N, Z, e, r, l: [
            ['Describiste tu población', palabras(valor('m_pob')) >= 4],
            ['Escribiste N, la confianza y el error', listo],
            ['Tu resultado coincide con la fórmula (±1)', listo && valor('m_n') !== '' && Math.abs(n - r.n) <= 1]
        ] };
    }
    function pintarM2(origen) {
        const { N, Z, e, r, l } = revisarM2();
        lista(l, '[data-chequeo-m2]');
        const ok = l.every(([, x]) => x);
        $('[data-pasos-m2]').innerHTML = ok ? pasosHTML(N, Z, e) : (r && valor('m_n') !== '' ? '<li>Revisa tu cálculo: compáralo con la calculadora del contenido.</li>' : '');
        if (ok && completarMision('m2', 'calculista', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, `¡Misión completada! Tu muestra es de ${r.n}. Incluye este procedimiento en tu Avance 10.`);
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 10
       ===================================================== */
    const PROB = ['Aleatorio simple', 'Sistemático', 'Estratificado', 'Por conglomerados'];
    const NOPROB = ['Intencional o por criterio', 'Por conveniencia', 'Bola de nieve', 'Por cuotas'];
    const FASES = [1, 2, 3];
    const ENFOQUES = ['Cuantitativa', 'Cualitativa', 'Mixta'];
    const CAMPOS = [['p', 'Población', 'Ej.: 1 200 planillas del semestre'], ['m', 'Marco muestral', 'Ej.: archivo de planillas numeradas'], ['u', 'Unidad de análisis', 'Ej.: planilla diaria']];
    function construirFases() {
        $('[data-fases-pob]').innerHTML = FASES.map(f => `<div class="fase-pob"><b>Fase ${f}${f === 3 ? ' (opcional)' : ''}</b>
            <div class="fila-2"><label class="campo"><span>Fase</span><input data-b="f${f}n" placeholder="${f === 1 ? 'Ej.: diagnóstico' : ''}"></label>
            <label class="campo"><span>Enfoque</span><select data-b="f${f}e"><option value="">Elige…</option>${ENFOQUES.map(o => `<option>${o}</option>`).join('')}</select></label></div>
            ${CAMPOS.map(([k, t, ph]) => `<label class="campo"><span>${t}</span><input data-b="f${f}${k}" placeholder="${f === 1 ? ph : ''}"></label>`).join('')}
            <label class="campo"><span>Muestreo</span><select data-b="f${f}t"><option value="">Elige…</option><optgroup label="Probabilístico">${PROB.map(o => `<option>${o}</option>`).join('')}</optgroup><optgroup label="No probabilístico">${NOPROB.map(o => `<option>${o}</option>`).join('')}</optgroup><option>Censo (toda la población)</option></select></label>
            <label class="campo"><span>¿Por qué ese muestreo?</span><input data-b="f${f}j"></label></div>`).join('');
    }
    const faseCompleta = f => ['n', 'e', 'p', 'm', 'u', 't'].every(k => valor(`f${f}${k}`));
    function revisarBitacora() {
        const completas = FASES.filter(faseCompleta);
        const tipos = completas.map(f => valor(`f${f}t`));
        const hayProb = tipos.some(t => PROB.includes(t)), hayCuali = completas.some(f => valor(`f${f}e`) !== 'Cuantitativa'), hay = completas.length > 0;
        const lin = k => valor(k).split('\n').filter(l => palabras(l) >= 2).length;
        return [
            [`Al menos 2 fases con enfoque, población, marco, unidad y muestreo (llevas ${completas.length})`, completas.length >= 2],
            ['Justificaste el muestreo de cada fase (8 palabras o más)', completas.length >= 1 && completas.every(f => palabras(valor(`f${f}j`)) >= 8)],
            [!hay ? 'Cálculo de la muestra, si usas un muestreo probabilístico' : hayProb ? 'Calculaste el tamaño de la muestra (misión 2)' : 'Cálculo de la muestra: no aplica (no hay muestreo probabilístico)', hay && (!hayProb || !!estado.misiones.m2)],
            [!hay ? 'Criterios de selección, si tienes una fase cualitativa' : hayCuali ? 'Criterios de selección de los participantes (10 palabras o más)' : 'Criterios de selección: no aplica (no hay fase cualitativa)', hay && (!hayCuali || palabras(valor('crit_sel')) >= 10)],
            [!hay ? 'Saturación, si tienes una fase cualitativa' : hayCuali ? 'Explicaste cómo identificarás la saturación' : 'Saturación: no aplica (no hay fase cualitativa)', hay && (!hayCuali || (palabras(valor('satur')) >= 10 && /(satur|nuev)/i.test(valor('satur'))))],
            [`Al menos 2 criterios de inclusión y 2 de exclusión (llevas ${lin('inc')} y ${lin('exc')})`, lin('inc') >= 2 && lin('exc') >= 2]
        ];
    }
    function pintarChequeo(origen) {
        const l = revisarBitacora(); lista(l, '[data-chequeo]');
        if (l.every(([, ok]) => ok) && completarMision('m3', 'selector', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 10 listo! En el siguiente tema diseñarás los instrumentos para recoger los datos de tu muestra.');
    }
    function textoBitacora() {
        const fases = FASES.filter(f => valor(`f${f}n`)).map(f => `  ${valor(`f${f}n`)} (${valor(`f${f}e`).toLowerCase() || 'sin enfoque'})\n    Población: ${valor(`f${f}p`)}\n    Marco muestral: ${valor(`f${f}m`)}\n    Unidad de análisis: ${valor(`f${f}u`)}\n    Muestreo: ${valor(`f${f}t`)}. ${valor(`f${f}j`)}`).join('\n');
        const m2 = revisarM2();
        const calculo = m2.r ? `N = ${m2.N}, Z = ${String(m2.Z).replace('.', ',')}, e = ${String(m2.e).replace('.', ',')}, p = q = 0,5 → n = ${m2.r.n}` : '(sin cálculo)';
        return `AVANCE 10 · POBLACIÓN Y MUESTRA\n\nPoblaciones y unidades de análisis por fase\n${fases}\n\nTamaño de la muestra\n  Población: ${valor('m_pob')}\n  ${calculo}\n\nCriterios de selección de los participantes\n${valor('crit_sel')}\n\nSaturación\n${valor('satur')}\n\nCriterios de inclusión\n${valor('inc')}\n\nCriterios de exclusión\n${valor('exc')}`;
    }

    function restaurarCampos() { $$('[data-b]').forEach(el => { const v = textos[el.dataset.b]; if (v !== undefined) el.value = v; }); }
    document.addEventListener('input', e => {
        const el = e.target;
        if (el.matches('[data-calc]')) return pintarCalculadora();
        if (el.matches('[data-estrato]')) return sumarEstratos();
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.value; guardarTextos();
        if (/^m_/.test(el.dataset.b)) { pintarM2(el); pintarChequeo(); } else pintarChequeo(el);
    });
    document.addEventListener('change', e => { if (e.target.matches('select[data-calc]')) pintarCalculadora(); });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué diferencia hay entre población y marco muestral?',
          opciones: ['La población es el conjunto total que se estudia; el marco muestral es el listado real desde el que se selecciona', 'Son lo mismo', 'El marco muestral es la muestra ya elegida', 'La población es solo la muestra'],
          correcta: 0, bien: 'Exacto: por ejemplo, los 240 socios y el registro de socios de 2027.', mal: 'Pista: uno es el conjunto; el otro, el listado.', objetivo: 'o1' },
        { pregunta: 'Se sortean 3 rutas de recolección y se encuesta a todos sus socios. ¿Cuál es la unidad de muestreo?',
          opciones: ['La ruta', 'El socio', 'La planilla', 'El investigador'],
          correcta: 0, bien: '¡Bien! Se sortea la ruta; la unidad de análisis es el socio.', mal: 'Pista: ¿qué es lo que se sortea?', objetivo: 'o1' },
        { pregunta: '¿Por qué solo el muestreo probabilístico permite generalizar?',
          opciones: ['Porque todos los elementos tienen una probabilidad conocida y mayor que cero de ser elegidos', 'Porque usa muestras más grandes', 'Porque lo elige el investigador', 'Porque es más rápido'],
          correcta: 0, bien: 'Exacto: como se conoce la probabilidad de cada elemento, se puede estimar el error al generalizar.', mal: 'Pista: piensa en la probabilidad de ser elegido.', objetivo: 'o2' },
        { pregunta: '¿Cuándo es preferible un muestreo estratificado frente a uno aleatorio simple?',
          opciones: ['Cuando la población tiene subgrupos distintos (como veredas) y quieres que cada uno esté representado según su peso', 'Cuando no hay marco muestral', 'Cuando la población es muy pequeña', 'Cuando no se quiere generalizar'],
          correcta: 0, bien: '¡Correcto! Así ninguna vereda queda por fuera ni con más peso del que tiene, algo que un sorteo simple no garantiza.', mal: 'Pista: recuerda el reparto 74, 49 y 25.', objetivo: 'o2' },
        { pregunta: '¿Qué ocurre con el tamaño de la muestra si el margen de error baja de 10 % a 5 %?',
          opciones: ['Aumenta: en el ejemplo de 500 estudiantes pasa de 81 a 218', 'Disminuye', 'No cambia', 'Se reduce a la mitad'],
          correcta: 0, bien: 'Exacto: más precisión exige más casos.', mal: 'Pista: menos error, más precisión… ¿más o menos casos?', objetivo: 'o3' },
        { pregunta: 'Con N = 240, 95 % de confianza y 5 % de error, ¿cuál es la muestra?',
          opciones: ['148', '240', '96', '292'],
          correcta: 0, bien: '¡Bien! 230,50 / 1,5579 = 147,95 → 148.', mal: 'Pista: usa la calculadora del contenido.', objetivo: 'o3' },
        { pregunta: '¿Qué es la saturación y para qué sirve?',
          opciones: ['El momento en que nuevas entrevistas ya no aportan ideas nuevas; sirve para decidir cuándo dejar de entrevistar', 'El número máximo de preguntas de una entrevista', 'Una fórmula para calcular la muestra', 'El cansancio de los participantes'],
          correcta: 0, bien: 'Exacto: si dos o tres entrevistas seguidas no traen ideas nuevas, seguir aporta muy poco.', mal: 'Pista: recuerda la simulación de las entrevistas.', objetivo: 'o4' },
        { pregunta: '¿Cuál de estos es un criterio de exclusión bien planteado para entrevistar socios?',
          opciones: ['Personas que no firmen el consentimiento informado', 'Socios simpáticos', 'Socios con al menos un año en la cooperativa', 'Cualquier socio'],
          correcta: 0, bien: '¡Bien! Es claro y excluye a alguien que podría cumplir la inclusión.', mal: 'Pista: la tercera es de inclusión; las otras no son claras.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.nivel !== undefined) return abrirNivel(b);
        if (b.dataset.muestreo !== undefined) return sortear(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'tu-turno': tuTurno,
            estratos: comprobarEstratos,
            'siguiente-entrevista': siguienteEntrevista,
            detener,
            'reiniciar-sat': reiniciarSat,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirPoblacion();
            construirFases();
            restaurarCampos();
            pintarCalculadora();
            pintarBarras();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 10. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes con quiénes harás tu estudio. En el siguiente tema diseñarás tus instrumentos.' }
        }
    });
})();
