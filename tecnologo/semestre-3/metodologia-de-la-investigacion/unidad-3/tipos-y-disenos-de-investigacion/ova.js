/* =========================================================
   OVA Tipos y diseños de investigación · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (operacionalizar una variable) y la
   misión 3 (Avance 9 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tipos-y-disenos-de-investigacion-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['ruta3', 'alcances', 'cuanti', 'cuali', 'dsr', 'variables'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-tipos-y-disenos-de-investigacion-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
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

    /* Ficha que se llena al tocar botones de un grupo; muestra la comprobación al verlos todos */
    function grupoFichas(datos, attr, campos, idGrupo) {
        const vistos = new Set();
        return b => {
            const k = +b.dataset[attr], d = datos[k];
            $$(`[data-${attr}]`).forEach(x => x.classList.toggle('activa', x === b)); b.classList.add('vista');
            $(`[data-${campos}-capa]`).textContent = d.c; $(`[data-${campos}-titulo]`).textContent = d.t; $(`[data-${campos}-texto]`).textContent = d.x;
            vistos.add(k);
            if (vistos.size === datos.length) comprobar(idGrupo);
        };
    }

    /* =====================================================
       CONTENIDO · 3.1 La ruta de la Unidad 3
       ===================================================== */
    const verTema = grupoFichas([
        { c: 'Tema 1 · Este tema', t: 'Tipo y diseño', x: 'Alcance del estudio; diseños cuantitativos, cualitativos y mixtos; variables y categorías. Producto: el apartado «Tipo y diseño de la investigación».' },
        { c: 'Tema 2', t: 'Participantes', x: 'Población y muestra, tipos de muestreo y tamaño de la muestra.' },
        { c: 'Tema 3', t: 'Datos', x: 'Técnicas de recolección, diseño de instrumentos, validez y confiabilidad.' },
        { c: 'Tema 4', t: 'Propuesta', x: 'Estructura del documento, cronograma y presupuesto, y sustentación ante el grupo.' }
    ], 'tema', 'tema', 'ruta3');

    /* =====================================================
       CONTENIDO · 3.2 Alcances (escalera)
       ===================================================== */
    const ALCANCES = [
        '<b>Exploratorio:</b> indaga un tema poco estudiado. Ej.: ¿cómo se registra el acopio en cooperativas sin tecnología?',
        '<b>Descriptivo:</b> mide y caracteriza. Ej.: ¿qué porcentaje de planillas tiene errores y de qué tipo?',
        '<b>Correlacional:</b> relaciona variables. Ej.: ¿se asocia el número de entregas diarias con los errores?',
        '<b>Explicativo:</b> busca causas y efectos. Ej.: ¿el uso de la app reduce los errores?'
    ];
    function verAlcance(b) {
        $$('[data-alcance]').forEach(x => x.classList.toggle('activa', x === b)); b.classList.add('vista');
        $('[data-alcance-texto]').innerHTML = ALCANCES[+b.dataset.alcance] + '<br><small>Un mismo estudio puede combinar alcances: en el caso, el diagnóstico es descriptivo, las causas son exploratorias y la validación del prototipo tiene intención explicativa, aunque su preexperimento solo da indicios de la causa.</small>';
    }

    /* =====================================================
       CONTENIDO · grupos de casos (alcances, cuanti, variables)
       ===================================================== */
    const GRUPOS = {
        ruta3: {
            bien: ['¡Bien! En el Tema 2 defines la población, el muestreo y el tamaño de la muestra.', '¡Bien! En el Tema 3 diseñas el cuestionario y revisas su validez.'],
            pista: 'Pista: ¿se trata de con quiénes o de con qué instrumentos? Vuelve a tocar los temas.'
        },
        cuali: {
            bien: ['¡Bien! Etnográfico: describe un grupo desde adentro, con inmersión prolongada.', '¡Bien! Investigación-acción: transforma la realidad con los participantes, por ciclos.'],
            pista: 'Pista: ¿se describe a un grupo conviviendo con él o se cambia algo junto con los participantes?'
        },
        dsr: {
            bien: ['¡Bien! Lo que la app debe lograr son los objetivos de la solución: sus requisitos.', '¡Bien! Evaluar es medir si funciona; demostrar es usarla en un contexto real.'],
            pista: 'Pista: ¿el equipo define, construye, usa o mide? Vuelve a tocar las actividades.'
        },
        alcances: {
            bien: ['¡Bien! Descriptivo: caracteriza un perfil.', '¡Bien! Correlacional: relaciona dos variables.', '¡Bien! Explicativo: busca un efecto causal.', '¡Bien! Exploratorio: abre camino en un tema poco estudiado.'],
            pista: 'Pista: ¿el tema es casi desconocido, se caracteriza, se relacionan dos variables o se busca un efecto?'
        },
        cuanti: {
            bien: ['¡Bien! Preexperimento: un solo grupo, antes y después.', '¡Bien! Cuasiexperimento: grupos ya formados, uno con la app y otro sin ella.', '¡Bien! Transversal: una sola medición, sin intervenir.', '¡Bien! Longitudinal: varias mediciones en el tiempo, sin intervenir.'],
            pista: 'Pista: ¿el investigador interviene? ¿Cuántos grupos y cuántas mediciones hay?'
        },
        variables: {
            bien: ['¡Bien! Independiente: lo que se manipula o se considera causa.', '¡Bien! Dependiente: lo que se mide como efecto.', '¡Bien! Intervinientes: pueden influir y deben controlarse.'],
            pista: 'Pista: ¿es la causa, el efecto o algo que podría influir en el resultado?'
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
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir(g, b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Diseños cualitativos (tarjetas que se abren)
       ===================================================== */
    function abrirDiseno(b) {
        if (b.classList.toggle('abierta')) b.classList.add('vista');   // «vista» queda aunque se vuelva a cerrar
        if ($$('[data-diseno].vista').length === $$('[data-diseno]').length) comprobar('cuali');
    }

    /* =====================================================
       CONTENIDO · 3.5 Ciencia del diseño
       ===================================================== */
    const verDsr = grupoFichas([
        { c: 'Actividad 1', t: 'Identificar el problema', x: 'Lo hiciste en la Unidad 1. En el caso: los errores en el registro del acopio.' },
        { c: 'Actividad 2', t: 'Definir objetivos de la solución', x: 'Qué debe lograr el artefacto: los requisitos. En el caso, salen de las entrevistas de la fase 2.' },
        { c: 'Actividad 3', t: 'Diseñar y desarrollar', x: 'Construir el artefacto. En el caso: el prototipo de la app de registro.' },
        { c: 'Actividad 4', t: 'Demostrar', x: 'Usar el artefacto en un contexto real: el centro de acopio.' },
        { c: 'Actividad 5', t: 'Evaluar', x: 'Medir si funciona. En el caso: preexperimento (errores antes y después) y prueba de usabilidad.' },
        { c: 'Actividad 6', t: 'Comunicar', x: 'El informe y la sustentación ante el grupo.' }
    ], 'dsr', 'dsr', 'dsr');

    /* =====================================================
       ACTIVIDADES · Misión 2: operacionalizar una variable
       ===================================================== */
    const MEDIBLE = /(%|porcentaje|n\.?\s?º|n[uú]mero|cantidad|tiempo|segundo|minuto|puntaje|promedio|frecuencia|escala|tasa|índice|indice|\d)/i;
    /* (Autor, 2018), (Autor, 2018, p. 125), Autor (2018) o Autor (2018, pp. 12–13) */
    const CITA = /\([^()]*[A-Za-zÁÉÍÓÚáéíóúÑñ][^()]*\b(19|20)\d{2}[a-z]?(,\s*(pp?|párrs?)\.\s*\d[\d\s,–-]*)?\)|[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúÑñ-]+(?: et al\.)? \((19|20)\d{2}[a-z]?(,\s*(pp?|párrs?)\.\s*\d[\d\s,–-]*)?\)/;
    function pintarFila() {
        const v = valor('op_var') || 'Variable', d = valor('op_def') || 'Definición';
        const filas = [1, 2].map(n => [valor(`op_d${n}`) || `Dimensión ${n}`, valor(`op_i${n}`) || 'Indicador', valor(`op_n${n}`) || 'Instrumento']);
        $('[data-fila]').innerHTML = `<thead><tr><th>Variable</th><th>Definición</th><th>Dimensión</th><th>Indicador</th><th>Instrumento</th></tr></thead><tbody>`
            + filas.map((f, i) => `<tr>${i === 0 ? `<td rowspan="2">${esc(v)}</td><td rowspan="2">${esc(d)}</td>` : ''}${f.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('') + '</tbody>';
    }
    function revisarM2() {
        const dims = [1, 2].filter(n => valor(`op_d${n}`) && valor(`op_i${n}`) && valor(`op_n${n}`));
        return [
            ['Nombraste la variable', palabras(valor('op_var')) >= 1],
            ['La definición tiene al menos 8 palabras y una cita (Autor, año)', palabras(valor('op_def')) >= 8 && CITA.test(valor('op_def'))],
            [`Dos dimensiones completas: dimensión, indicador e instrumento (llevas ${dims.length})`, dims.length === 2],
            ['Los indicadores son medibles (%, número, tiempo, puntaje…)', [1, 2].every(n => MEDIBLE.test(valor(`op_i${n}`)))],
            ['Las dos dimensiones son distintas', !!valor('op_d1') && valor('op_d1').toLowerCase() !== valor('op_d2').toLowerCase()]
        ];
    }
    function pintarM2(origen) {
        pintarFila();
        const l = revisarM2(); lista(l, '[data-chequeo-m2]');
        if (l.every(([, ok]) => ok) && completarMision('m2', 'medidor', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Esta fila será la base de tus instrumentos en el Tema 3.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 9
       ===================================================== */
    const OPC_ALCANCE = ['Exploratorio', 'Descriptivo', 'Correlacional', 'Explicativo'];
    const OBJ = [1, 2, 3, 4];
    function construirObjetivos() {
        $('[data-objetivos-alcance]').innerHTML = OBJ.map(n => `<div class="obj-fila">
            <label class="campo"><span>Objetivo específico ${n}${n === 4 ? ' (opcional)' : ''}</span><input data-b="o${n}" placeholder="${n === 1 ? 'Ej.: Cuantificar los errores en las planillas de acopio' : ''}"></label>
            <label class="campo"><span>Alcance</span><select data-b="a${n}"><option value="">Elige…</option>${OPC_ALCANCE.map(o => `<option>${o}</option>`).join('')}</select></label></div>`).join('');
    }
    function revisarBitacora() {
        const objs = OBJ.filter(n => palabras(valor(`o${n}`)) >= 3 && valor(`a${n}`)).length;
        const fases = ['f1', 'f2', 'f3'].filter(k => palabras(valor(k)) >= 8).length;
        const j = valor('justif');
        const vars = valor('vars').split('\n').filter(l => palabras(l) >= 1).length;
        return [
            [`Al menos 3 objetivos específicos con su alcance (llevas ${objs})`, objs >= 3],
            ['Elegiste el enfoque y escribiste el diseño', !!valor('enfoque') && palabras(valor('diseno')) >= 1],
            [`Al menos 2 fases descritas con 8 palabras o más (llevas ${fases})`, fases >= 2],
            [`Justificación de al menos 60 palabras (llevas ${palabras(j)})`, palabras(j) >= 60],
            ['La justificación habla de tus objetivos', /objetivo/i.test(j)],
            [`Al menos 2 variables o categorías (llevas ${vars})`, vars >= 2],
            ['Operacionalizaste al menos una variable (misión 2)', !!estado.misiones.m2 || revisarM2().every(([, ok]) => ok)]
        ];
    }
    function pintarChequeo(origen) {
        const l = revisarBitacora(); lista(l, '[data-chequeo]');
        if (l.every(([, ok]) => ok) && completarMision('m3', 'arquitecto', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 9 listo! En el siguiente tema decidirás con quiénes harás tu estudio: población y muestra.');
    }
    function textoBitacora() {
        const objs = OBJ.filter(n => valor(`o${n}`)).map(n => `  ${n}. ${valor(`o${n}`)} → ${valor(`a${n}`)}`).join('\n');
        const fases = ['f1', 'f2', 'f3'].map((k, i) => valor(k) ? `  Fase ${i + 1}: ${valor(k)}` : '').filter(Boolean).join('\n');
        const fila = [1, 2].map(n => `  ${valor('op_var')} | ${valor(`op_d${n}`)} | ${valor(`op_i${n}`)} | ${valor(`op_n${n}`)}`).join('\n');
        return `AVANCE 9 · TIPO Y DISEÑO DE LA INVESTIGACIÓN\n\nAlcance de los objetivos específicos\n${objs}\n\nEnfoque: ${valor('enfoque')}\nDiseño: ${valor('diseno')}\n\nDiseño por fases\n${fases}\n\nJustificación\n${valor('justif')}\n\nVariables o categorías\n${valor('vars')}\n\nMatriz de operacionalización (variable | dimensión | indicador | instrumento)\n  Definición: ${valor('op_def')}\n${fila}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => { const v = textos[el.dataset.b]; if (v !== undefined) el.value = v; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.value; guardarTextos();
        if (/^op_/.test(el.dataset.b)) { pintarM2(el); pintarChequeo(); } else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué diferencia hay entre un estudio descriptivo y uno correlacional?',
          opciones: ['El descriptivo mide y caracteriza; el correlacional relaciona dos o más variables', 'El descriptivo busca causas; el correlacional describe', 'Son lo mismo', 'El correlacional solo usa entrevistas'],
          correcta: 0, bien: 'Exacto: caracterizar es describir; relacionar dos o más variables es correlacional.', mal: 'Pista: uno caracteriza y el otro relaciona.', objetivo: 'o1' },
        { pregunta: 'El objetivo «Evaluar el efecto de la app sobre los errores de registro» tiene un alcance…',
          opciones: ['Explicativo', 'Exploratorio', 'Descriptivo', 'Correlacional'],
          correcta: 0, bien: '¡Bien! Busca un efecto causal.', mal: 'Pista: «efecto» apunta a causas y efectos.', objetivo: 'o1' },
        { pregunta: '¿Qué distingue un preexperimento de un cuasiexperimento?',
          opciones: ['El preexperimento usa un solo grupo con medición antes y después; el cuasiexperimento compara grupos ya formados', 'El preexperimento asigna al azar', 'El cuasiexperimento no interviene', 'No hay diferencia'],
          correcta: 0, bien: 'Exacto: sin un grupo de comparación, el preexperimento da indicios del efecto, pero no lo demuestra.', mal: 'Pista: piensa en cuántos grupos hay.', objetivo: 'o2' },
        { pregunta: '¿Qué produce una investigación en ciencia del diseño?',
          opciones: ['Un artefacto evaluado que resuelve un problema, por ejemplo un prototipo de software', 'Solo una encuesta', 'Una teoría sin aplicación', 'Una lista de referencias'],
          correcta: 0, bien: '¡Correcto! Crea y evalúa un artefacto.', mal: 'Pista: recuerda las actividades «diseñar y desarrollar» y «evaluar».', objetivo: 'o2' },
        { pregunta: '¿Para qué sirve la matriz de operacionalización?',
          opciones: ['Para descomponer las variables en dimensiones e indicadores medibles y saber con qué instrumento medirlas', 'Para escribir el marco teórico', 'Para calcular el presupuesto', 'Para elegir la muestra'],
          correcta: 0, bien: 'Exacto: es la base de tus instrumentos.', mal: 'Pista: variable → dimensión → indicador → instrumento.', objetivo: 'o3' },
        { pregunta: 'En el preexperimento del caso, «el porcentaje de registros con error» es la variable…',
          opciones: ['Dependiente', 'Independiente', 'Interviniente', 'Categoría cualitativa'],
          correcta: 0, bien: '¡Bien! Es lo que se mide como efecto.', mal: 'Pista: ¿es la causa o el efecto?', objetivo: 'o3' },
        { pregunta: '¿Cuándo es apropiado un estudio de caso?',
          opciones: ['Cuando se quiere analizar a fondo un caso: una organización, un sistema o un proyecto', 'Cuando se necesitan miles de encuestas', 'Cuando se asigna a los participantes al azar', 'Nunca en ingeniería de software'],
          correcta: 0, bien: 'Exacto: es muy usado en ingeniería de software.', mal: 'Pista: profundidad en un caso concreto.', objetivo: 'o4' },
        { pregunta: '¿Qué debe explicar la justificación del diseño?',
          opciones: ['Por qué es el más adecuado para tus objetivos y tu contexto', 'Cuántas páginas tendrá el informe', 'Quién es el autor del diseño', 'Que es el diseño más fácil'],
          correcta: 0, bien: '¡Correcto! El diseño se elige por coherencia con los objetivos.', mal: 'Pista: coherencia con objetivos y contexto.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.tema !== undefined) return verTema(b);
        if (b.dataset.alcance !== undefined) return verAlcance(b);
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.diseno !== undefined) return abrirDiseno(b);
        if (b.dataset.dsr !== undefined) return verDsr(b);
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
            construirObjetivos();
            restaurarCampos();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 9. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes elegir y justificar un diseño. En el siguiente tema definirás con quiénes harás tu estudio.' }
        }
    });
})();
