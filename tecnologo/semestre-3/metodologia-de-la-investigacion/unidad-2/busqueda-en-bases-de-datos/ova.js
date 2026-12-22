/* =========================================================
   OVA Búsqueda de información en bases de datos bibliográficas · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (armar la ecuación) y la misión 3
   (Avance 5 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-busqueda-en-bases-de-datos-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['ruta2', 'fuentes', 'buscadores', 'unicordoba', 'operadores', 'craap'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-busqueda-en-bases-de-datos-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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

    /* Ficha que se llena al tocar botones de un grupo; al verlos todos aparece la comprobación */
    function grupoFichas(datos, idDesc, pintar) {
        const vistos = new Set();
        return b => {
            const k = +Object.values(b.dataset)[0];
            b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('vista');
            pintar(datos[k]);
            vistos.add(k);
            if (vistos.size === datos.length) preguntar(idDesc);
        };
    }

    /* =====================================================
       COMPROBACIÓN BREVE: aparece al terminar de explorar una
       lámina y da el descubrimiento cuando se responde bien.
       p: pregunta · o: opciones · ok: posición de la correcta
       ===================================================== */
    const COMPRUEBA = {
        ruta2: { p: 'ya elegiste tus artículos y ahora los resumes en una matriz. ¿En qué paso estás?',
            o: ['Buscar', 'Revisar', 'Citar'], ok: 1,
            bien: '¡Exacto! Al revisar seleccionas, resumes y comparas lo que encontraste.', mal: 'Pista: ya no buscas y todavía no escribes las referencias.' },
        buscadores: { p: '¿qué te ayuda a reconocer una fuente académica entre los resultados?',
            o: ['Los autores con su universidad y el DOI', 'Las estrellas y las descargas', 'Que salga de primera'], ok: 0,
            bien: '¡Exacto! Esos datos permiten saber quién responde por el contenido y encontrarlo de nuevo.', mal: 'Pista: compara las dos pestañas. ¿Qué datos aparecen solo en la base académica?' },
        unicordoba: { p: 'estás en tu casa y quieres entrar a Scopus. ¿Qué necesitas?',
            o: ['Pagar una suscripción', 'Ir al campus', 'Tu usuario y contraseña institucionales'], ok: 2,
            bien: '¡Exacto! Entras por la página de la Biblioteca y funciona también fuera del campus.', mal: 'Pista: Scopus es una base institucional. Mira el último paso de «¿Cómo entro desde casa?».' }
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
       CONTENIDO · 3.1 La ruta de la Unidad 2
       ===================================================== */
    const PASOS_U2 = [
        { c: 'Tema 1 · Estás aquí', t: 'Buscar en las fuentes correctas', x: 'Palabras clave, ecuaciones y bases de datos. Producto: el registro de búsqueda y tus fuentes.' },
        { c: 'Tema 2', t: 'Revisar y sintetizar', x: 'Seleccionas los estudios, los resumes en una matriz y escribes el estado del arte.' },
        { c: 'Tema 3', t: 'Citar correctamente', x: 'Normas APA, gestores bibliográficos y cómo evitar el plagio.' },
        { c: 'Tema 4', t: 'Actuar con ética', x: 'Consentimiento, datos personales, licencias y uso responsable de la inteligencia artificial.' }
    ];
    const verPasoU2 = grupoFichas(PASOS_U2, 'ruta2', p => {
        $('[data-u2-capa]').textContent = p.c; $('[data-u2-titulo]').textContent = p.t; $('[data-u2-texto]').textContent = p.x;
    });

    /* =====================================================
       CONTENIDO · 3.2 Tipos de fuentes
       ===================================================== */
    const POR_QUE_TIPO = {
        a: '¡Bien! Es primaria: presenta resultados originales de una investigación.',
        b: '¡Bien! Es secundaria: explica y organiza conocimiento que ya existía.',
        c: '¡Bien! Es terciaria: no tiene el contenido, te ayuda a encontrarlo.'
    };
    function clasificar(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.tipo === caso.dataset.correcta) { b.classList.add('ok'); caso.classList.add('resuelto'); retro('clasifica', true, POR_QUE_TIPO[b.dataset.tipo]); }
        else { b.classList.add('mal'); retro('clasifica', false, 'Pista: ¿presenta resultados nuevos, explica lo que ya se sabe o sirve para encontrar documentos?'); }
        const grupo = $('[data-clasifica]');
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir('fuentes', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Buscador general o base académica
       ===================================================== */
    const VISTAS = [
        [['Anuncio', '¡Descarga la mejor app para tu finca! Prueba gratis 7 días.', 'rojo'],
         ['Video', '5 apps que todo ganadero debe tener (sin fuentes).', 'rojo'],
         ['Blog sin autor', 'Cómo llevar la cuenta de la leche en el celular.', 'rojo'],
         ['Tienda de apps', 'App Lechero: 4,1 estrellas, 10 000 descargas.', 'rojo']],
        [['Artículo · revisión por pares', '3 autores con su universidad · revista indexada · DOI · 2023', 'verde'],
         ['Ponencia de congreso', '2 autores · actas con revisión · DOI · 2022', 'verde'],
         ['Artículo de revisión', 'Resume 40 estudios sobre trazabilidad láctea · DOI · 2021', 'verde'],
         ['Filtros', 'Año, tipo de documento, área, idioma y acceso abierto', 'verde']]
    ];
    const vistasVistas = new Set();
    function pintarVista(k) {
        $$('[data-vista]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.vista === k)));
        $('[data-resultados]').innerHTML = VISTAS[k].map(([tipo, t, c]) => `<li class="${c}"><b>${tipo}</b><span>${t}</span></li>`).join('');
    }
    function verVista(b) {
        const k = +b.dataset.vista;
        pintarVista(k);
        gsap.from($$('[data-resultados] li'), { y: 14, opacity: 0, duration: .3, stagger: .06 });
        vistasVistas.add(k);
        if (vistasVistas.size === 2) preguntar('buscadores');
    }

    /* =====================================================
       CONTENIDO · 3.4 Las bases de tu Universidad (lista de la Biblioteca)
       ===================================================== */
    const BASES = [
        ['Scopus', 'inst', 'Artículos de alto impacto de todas las áreas, con métricas de citación.'],
        ['ScienceDirect', 'inst', 'Revistas y libros de Elsevier en ciencia e ingeniería.'],
        ['Springer Nature', 'inst', 'Revistas y libros de ciencia, ingeniería y computación.'],
        ['ProQuest One Academic', 'inst', 'Revistas académicas y libros de muchas áreas.'],
        ['Taylor & Francis', 'inst', 'Revistas académicas de muchas disciplinas.'],
        ['eLibro', 'inst', 'Libros académicos en español.'],
        ['Google Académico', 'abierta', 'Búsqueda inicial amplia: verifica la calidad de cada resultado.'],
        ['Semantic Scholar', 'abierta', 'Buscador académico con inteligencia artificial.'],
        ['arXiv', 'abierta', 'Preprints (aún sin revisión por pares) de computación, matemáticas y física: verifica su calidad.'],
        ['SciELO', 'abierta', 'Revistas iberoamericanas de acceso abierto.'],
        ['Redalyc', 'abierta', 'Revistas científicas de América Latina.'],
        ['Dialnet', 'abierta', 'Artículos y tesis en español.']
    ];
    let filtro = 'todas';
    const filtrosUsados = new Set(), accesoVisto = { v: false };
    function pintarBases() {
        $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filtro === filtro)));
        $('[data-bases]').innerHTML = BASES.filter(([, t]) => filtro === 'todas' || t === filtro)
            .map(([n, t, d]) => `<div class="base ${t}"><b>${I(t === 'inst' ? 'lock' : 'globe')} ${n}</b><span>${d}</span></div>`).join('');
    }
    function revisarDescUnicordoba(b) {
        if (filtrosUsados.has('inst') && filtrosUsados.has('abierta') && accesoVisto.v) preguntar('unicordoba');
    }
    function pasosAcceso(b) {
        const ol = $('[data-pasos-acceso]'); ol.hidden = !ol.hidden;
        if (!ol.hidden) { gsap.from($$('li', ol), { x: -20, opacity: 0, duration: .3, stagger: .1 }); accesoVisto.v = true; revisarDescUnicordoba(b); }
    }

    /* =====================================================
       CONTENIDO · 3.5 Laboratorio de operadores (búsqueda real sobre 8 títulos)
       ===================================================== */
    const TITULOS = [
        'Mobile application for milk collection in a dairy cooperative',
        'Software for smallholder dairy farmers: a case study',
        'Nutrition and quality of cow milk in tropical regions',
        'Information system for cooperative traceability',
        'Dairy cooperatives and rural development in Colombia',
        'Data accuracy in manual records of milk collection',
        'Web software for school management',
        'Dairy nutrition software for veterinarians'
    ];
    const tiene = (t, p) => new RegExp('(^|[^a-z])' + p + '([^a-z]|$)', 'i').test(t);
    const CONSULTAS = [
        { f: t => tiene(t, 'dairy') && tiene(t, 'software'), x: '<b>AND</b> restringe: deben aparecer los dos términos.' },
        { f: t => tiene(t, 'dairy') || tiene(t, 'software'), x: '<b>OR</b> amplía: basta con que aparezca uno. Úsalo para sinónimos.' },
        { f: t => tiene(t, 'dairy') && !tiene(t, 'nutrition'), x: '<b>NOT</b> excluye: quita los que hablan de nutrición.' },
        { f: t => /milk collection/i.test(t), x: 'Las <b>comillas</b> buscan la frase exacta, palabra por palabra y en ese orden.' },
        { f: t => /(^|[^a-z])cooperativ[a-z]*/i.test(t), x: 'El <b>asterisco</b> busca todas las terminaciones: cooperative, cooperatives…' }
    ];
    const consultasUsadas = new Set();
    function pintarTitulos(k) {
        const c = k === undefined ? null : CONSULTAS[k];
        $('[data-titulos]').innerHTML = TITULOS.map(t => `<li class="${c ? (c.f(t) ? 'si' : 'no') : ''}">${t}</li>`).join('');
        if (c) {
            const n = TITULOS.filter(c.f).length;
            $('[data-consulta-texto]').innerHTML = `${I('search')} ${n} de 8 resultados. ${c.x}`;
        }
    }
    function probarConsulta(b) {
        const k = +b.dataset.consulta;
        $$('[data-consulta]').forEach(x => x.classList.toggle('activa', x === b));
        pintarTitulos(k);
        gsap.from($$('[data-titulos] li.si'), { x: -12, duration: .3, stagger: .05 });
        consultasUsadas.add(k);
        if (consultasUsadas.size >= 4) descubrir('operadores', b);
    }

    /* =====================================================
       CONTENIDO · 3.6 ¿Confiarías en esta fuente? (CRAAP)
       ===================================================== */
    const FUENTES = [
        { cumple: [false, true, false, false, false], v: 'El tema es relevante, pero no sirve como fuente académica: es viejo para tecnología, no tiene autor, no presenta datos y busca vender.' },
        { cumple: [true, true, true, true, true], v: 'Cumple los cinco criterios: es reciente, responde al tema, tiene autores identificables, método y datos, y su propósito es informar.' }
    ];
    const marcasCraap = [[false, false, false, false, false], [false, false, false, false, false]];
    const craapRevisadas = new Set();
    let fuente = 0;
    function pintarCraap() {
        $$('[data-fuente]').forEach(p => p.setAttribute('aria-pressed', String(+p.dataset.fuente === fuente)));
        $$('[data-crit]').forEach(c => { c.setAttribute('aria-pressed', String(marcasCraap[fuente][+c.dataset.crit])); c.classList.remove('ok', 'mal'); });
    }
    function veredictoCraap(b) {
        const esperado = FUENTES[fuente].cumple; let aciertos = 0;
        $$('[data-crit]').forEach(c => { const i = +c.dataset.crit, ok = marcasCraap[fuente][i] === esperado[i]; if (ok) aciertos++; c.classList.add(ok ? 'ok' : 'mal'); });
        retro('craap', aciertos === 5, (aciertos === 5 ? '¡Acertaste los cinco! ' : `Acertaste ${aciertos} de 5 (revisa los marcados en rojo). `) + FUENTES[fuente].v);
        craapRevisadas.add(fuente);
        $('[data-craap-cuenta]').textContent = `Fuentes evaluadas: ${craapRevisadas.size}/2`;
        if (craapRevisadas.size === 2) descubrir('craap', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: arma tu ecuación
       ===================================================== */
    const ESPANOL = /[áéíóúñ]|(^|\s)(de|la|el|los|las|para|con|del|y|en)(\s|$)/i;
    const termino = s => { s = String(s || '').trim(); return /\s/.test(s) ? `"${s}"` : s; };
    function ecuacion() {
        const grupo = n => [valor('c' + n), valor('c' + n + 'a'), valor('c' + n + 'b')].filter(Boolean).map(termino);
        const g1 = grupo(1), g2 = grupo(2);
        if (!g1.length && !g2.length) return '';
        return [g1, g2].filter(g => g.length).map(g => g.length > 1 ? `(${g.join(' OR ')})` : g[0]).join(' AND ');
    }
    function revisarM2() {
        const terminos = ['c1', 'c1a', 'c1b', 'c2', 'c2a', 'c2b'].map(valor);
        return [
            ['Dos conceptos, cada uno con dos sinónimos', terminos.every(Boolean)],
            ['Todo en inglés (sin tildes ni palabras en español)', terminos.every(Boolean) && !terminos.some(t => ESPANOL.test(t))],
            ['Respondiste por qué registrar las búsquedas sin resultados', textos.a3 === 'b']
        ];
    }
    function pintarM2(origen) {
        const eq = ecuacion();
        $('[data-ecuacion]').textContent = eq || '(… OR …) AND (… OR …)';
        $$('[data-a3]').forEach(x => { x.classList.toggle('ok', x.dataset.a3 === textos.a3 && textos.a3 === 'b'); x.classList.toggle('mal', x.dataset.a3 === textos.a3 && textos.a3 !== 'b'); });
        const lista = revisarM2();
        $('[data-chequeo-m2]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'ingeniero', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Copia tu ecuación y pruébala en Google Académico y en Scopus: anota cuántos resultados da en cada una.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 5
       ===================================================== */
    const OPC_BASES = ['Google Académico', 'Scopus', 'ScienceDirect', 'Springer Nature', 'ProQuest One Academic', 'Taylor & Francis', 'Sage Journals', 'JSTOR', 'eLibro', 'Semantic Scholar', 'arXiv', 'SciELO', 'Redalyc', 'Dialnet', 'DOAJ', 'Repositorio institucional', 'Otra'];
    const FILAS_REG = [1, 2, 3, 4];
    function construirTablas() {
        $('[data-palabras]').innerHTML = [1, 2, 3].map(n => `<tr>
            <td><input data-b="k${n}es" aria-label="Concepto ${n} en español" placeholder="Concepto ${n}${n === 3 ? ' (opcional)' : ''}"></td>
            <td><input data-b="k${n}en" aria-label="Concepto ${n} en inglés"></td>
            <td><input data-b="k${n}sin" aria-label="Concepto ${n}: sinónimos en inglés"></td></tr>`).join('');
        $('[data-registro]').innerHTML = FILAS_REG.map(n => `<tr>
            <td><input type="date" data-b="r${n}f" aria-label="Búsqueda ${n}: fecha"></td>
            <td><select data-b="r${n}b" aria-label="Búsqueda ${n}: base de datos"><option value="">Elige…</option>${OPC_BASES.map(o => `<option>${esc(o)}</option>`).join('')}</select></td>
            <td><input data-b="r${n}e" aria-label="Búsqueda ${n}: ecuación"></td>
            <td><input data-b="r${n}fi" aria-label="Búsqueda ${n}: filtros"></td>
            <td><input type="number" min="0" data-b="r${n}r" aria-label="Búsqueda ${n}: resultados"></td>
            <td><input type="number" min="0" data-b="r${n}s" aria-label="Búsqueda ${n}: elegidos"></td></tr>`).join('');
    }
    const usaOperadores = s => /\bAND\b/.test(s) && /\bOR\b/.test(s);
    function revisarBitacora() {
        const conceptos = [1, 2, 3].filter(n => valor(`k${n}es`) && valor(`k${n}en`) && valor(`k${n}sin`).split(',').filter(x => x.trim()).length >= 1).length;
        const filas = FILAS_REG.filter(n => valor(`r${n}b`) && palabras(valor(`r${n}e`)) >= 2 && valor(`r${n}r`) !== '');
        const bases = new Set(filas.map(n => valor(`r${n}b`)));
        const otrasBases = [...bases].filter(b => !['Google Académico', 'Otra'].includes(b)).length;
        const fuentes = valor('fuentes').split('\n').filter(l => palabras(l) >= 3).length;
        return [
            [`Al menos 2 conceptos con su traducción y sinónimos (llevas ${conceptos})`, conceptos >= 2],
            ['Una ecuación en inglés y otra en español, con AND y OR', usaOperadores(valor('eq_en')) && usaOperadores(valor('eq_es')) && valor('eq_en') !== valor('eq_es')],
            [`Registro con al menos 3 búsquedas completas (llevas ${filas.length})`, filas.length >= 3],
            ['Buscaste en Google Académico y en otras 2 bases académicas', bases.has('Google Académico') && otrasBases >= 2],
            [`Entre 10 y 15 fuentes seleccionadas (llevas ${fuentes})`, fuentes >= 10 && fuentes <= 15],
            ['Evaluaste cada fuente con los cinco criterios', textos.evaluadas === true]
        ];
    }
    function pintarChequeo(origen) {
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'buscador', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 5 listo! Guarda los PDF de tus fuentes en una carpeta: en el siguiente tema las organizarás en una matriz.');
    }
    function textoBitacora() {
        const conceptos = [1, 2, 3].filter(n => valor(`k${n}es`)).map(n => `  - ${valor(`k${n}es`)} | ${valor(`k${n}en`)} | ${valor(`k${n}sin`)}`).join('\n');
        const registro = FILAS_REG.filter(n => valor(`r${n}b`)).map(n => `  - ${valor(`r${n}f`)} | ${valor(`r${n}b`)} | ${valor(`r${n}e`)} | ${valor(`r${n}fi`)} | ${valor(`r${n}r`)} resultados | ${valor(`r${n}s`)} elegidos`).join('\n');
        return `AVANCE 5 · BÚSQUEDA DE LITERATURA\n\nPalabras clave (español | inglés | sinónimos)\n${conceptos}\n\nEcuación en inglés: ${valor('eq_en')}\nEcuación en español: ${valor('eq_es')}\n\nRegistro de búsqueda (fecha | base | ecuación | filtros | resultados | elegidos)\n${registro}\n\nFuentes seleccionadas\n${valor('fuentes')}\n\nEvalué cada fuente con los criterios de actualidad, relevancia, autoridad, exactitud y propósito: ${textos.evaluadas ? 'sí' : 'no'}`;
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
        if (/^c[12][ab]?$/.test(el.dataset.b)) pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Una tesis de maestría que presenta un estudio de caso propio es una fuente…',
          opciones: ['Primaria', 'Secundaria', 'Terciaria', 'No es una fuente'],
          correcta: 0, bien: 'Exacto: presenta resultados originales.', mal: 'Pista: ¿los datos los produjo el propio autor?', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas NO es una señal de que una fuente es académica?',
          opciones: ['Autores con afiliación institucional', 'Revisión por pares', 'Tener un DOI', 'Tener muchas visitas y «me gusta»'],
          correcta: 3, bien: '¡Bien! La popularidad no dice nada sobre la calidad académica.', mal: 'Pista: tres de las opciones las revisa la comunidad científica; una la deciden los seguidores.', objetivo: 'o1' },
        { pregunta: '¿Cuál de estos recursos ofrece la Biblioteca de la Universidad con acceso institucional?',
          opciones: ['Wikipedia', 'Scopus', 'Un foro de programadores', 'Un canal de videos'],
          correcta: 1, bien: 'Correcto: entras con tu usuario institucional, incluso desde casa.', mal: 'Pista: busca la base de datos académica.', objetivo: 'o2' },
        { pregunta: 'Quieres artículos en español de revistas iberoamericanas de acceso abierto. ¿Dónde buscas?',
          opciones: ['SciELO o Redalyc', 'Una tienda de aplicaciones', 'Un buscador de imágenes', 'Las redes sociales'],
          correcta: 0, bien: '¡Bien! Ambas reúnen revistas académicas de la región en acceso abierto.', mal: 'Pista: son bases de datos académicas de América Latina.', objetivo: 'o2' },
        { pregunta: '¿Qué hace el operador OR en una ecuación de búsqueda?',
          opciones: ['Restringe: deben aparecer todos los términos', 'Amplía: basta con que aparezca uno de los términos', 'Excluye un término', 'Busca la frase exacta'],
          correcta: 1, bien: 'Exacto: por eso se usa para unir sinónimos.', mal: 'Pista: piensa en «esto o aquello».', objetivo: 'o3' },
        { pregunta: '¿Qué encuentra («milk collection» OR «dairy cooperative») AND software?',
          opciones: ['Solo documentos que tengan las tres expresiones', 'Documentos con «software» y al menos una de las dos expresiones sobre leche', 'Cualquier documento sobre leche', 'Documentos sin la palabra software'],
          correcta: 1, bien: '¡Correcto! El paréntesis agrupa los sinónimos con OR y el AND exige software.', mal: 'Pista: resuelve primero el paréntesis.', objetivo: 'o3' },
        { pregunta: 'Un blog sin autor de 2015 recomienda apps para fincas y tiene enlaces de compra. ¿Qué criterios incumple?',
          opciones: ['Ninguno: sirve como fuente académica', 'Actualidad, autoridad, exactitud y propósito', 'Solo la relevancia', 'Solo el idioma'],
          correcta: 1, bien: 'Exacto: puede ser relevante, pero no es una fuente confiable.', mal: 'Pista: revisa la fecha, el autor, los datos y la intención de vender.', objetivo: 'o4' },
        { pregunta: '¿Para qué sirve el registro de búsqueda?',
          opciones: ['Para que otra persona pueda repetir tu búsqueda', 'Para contar cuántas horas trabajaste', 'Para reemplazar las referencias', 'No sirve para nada'],
          correcta: 0, bien: '¡Bien! Hace tu búsqueda transparente y repetible.', mal: 'Pista: la investigación debe poder verificarse.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.pasoU2 !== undefined) return verPasoU2(b);
        if (b.dataset.tipo !== undefined) return clasificar(b);
        if (b.dataset.vista !== undefined) return verVista(b);
        if (b.dataset.filtro !== undefined) { filtro = b.dataset.filtro; filtrosUsados.add(filtro); pintarBases(); revisarDescUnicordoba(b); return; }
        if (b.dataset.consulta !== undefined) return probarConsulta(b);
        if (b.dataset.fuente !== undefined) { fuente = +b.dataset.fuente; pintarCraap(); $('[data-retro="craap"]').textContent = ''; return; }
        if (b.dataset.crit !== undefined) {
            const i = +b.dataset.crit; marcasCraap[fuente][i] = !marcasCraap[fuente][i];
            b.setAttribute('aria-pressed', String(marcasCraap[fuente][i])); b.classList.remove('ok', 'mal'); return;
        }
        if (b.dataset.a3 !== undefined) {
            textos.a3 = b.dataset.a3; guardarTextos();
            if (!estado.misiones.m2) retro('m2', b.dataset.a3 === 'b', b.dataset.a3 === 'b' ? '¡Exacto! Una búsqueda sin resultados también es información: incluso puede mostrar un vacío que justifica tu estudio.' : 'Piénsalo otra vez: ¿qué aprendes cuando una ruta no da resultados?');
            pintarM2(b);
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'pasos-acceso': pasosAcceso,
            craap: veredictoCraap,
            'copiar-ecuacion': () => copiar(ecuacion(), 'm2', 'Ecuación copiada. Pégala en el buscador de Google Académico o de Scopus.'),
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirTablas();
            restaurarCampos();
            pintarVista(0);
            pintarBases();
            pintarTitulos();
            pintarCraap();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 5. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya buscas como un investigador. En el siguiente tema organizarás tus fuentes en una matriz.' }
        }
    });
})();
