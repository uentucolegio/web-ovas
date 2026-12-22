/* =========================================================
   OVA Normas APA, gestores bibliográficos y prevención del plagio · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (parafraseo con mini detector de
   similitud) y la misión 3 (Avance 7 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-normas-apa-gestores-y-plagio-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['cuando', 'autores', 'corrige', 'referencia', 'zotero', 'plagio'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-normas-apa-gestores-y-plagio-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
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
       CONTENIDO · grupos de casos (cuándo citar, corrección, plagio)
       ===================================================== */
    const GRUPOS = {
        cuando: {
            bien: { a: '¡Bien! Es una idea, un dato o una figura de otra persona: se cita.', b: '¡Bien! Es conocimiento común: no necesita cita.' },
            pista: 'Pista: ¿lo sabe cualquier persona o lo tomaste de alguien?'
        },
        corrige: {
            bien: {
                0: '¡Correcto! Sobra el paréntesis después de «según» y faltaba el segundo autor.',
                1: '¡Correcto! A la cita textual le faltaban el año y la página.',
                2: '¡Correcto! Con tres o más autores se usa et al. desde la primera cita.'
            },
            pista: 'Pista: revisa los autores, el año, la página y dónde van los paréntesis.'
        },
        autores: {
            bien: {
                0: '¡Correcto! Tres autores: el primero y et al. En la narrativa, solo el año va entre paréntesis.',
                1: '¡Correcto! Autor institucional: el nombre completo de la entidad y el año, dentro del paréntesis.'
            },
            pista: 'Pista: mira cuántos autores hay y qué parte de la cita va entre paréntesis.'
        },
        modelos: {
            bien: {
                0: '¡Correcto! Página web: trae el nombre del sitio y la URL, sin editorial ni volumen.',
                1: '¡Correcto! Libro: el título va en cursiva y la fuente es la editorial.',
                2: '¡Correcto! Artículo: la fuente es la revista, con su volumen, número y páginas.'
            },
            pista: 'Pista: mira la fuente, al final: ¿editorial, revista con volumen o sitio con URL?'
        },
        zotero: {
            bien: {
                0: '¡Exacto! En «Anotar» también revisas los metadatos: si falta el año allí, falta en la referencia.',
                1: '¡Exacto! En «Citar» insertas la cita desde la pestaña de Zotero en Word.'
            },
            pista: 'Pista: vuelve a tocar los pasos y busca dónde se revisan los metadatos y dónde se usa Word.'
        },
        plagio: {
            bien: {
                0: '¡Exacto! Copia directa: texto pegado sin comillas ni cita.',
                1: '¡Exacto! Mosaico: cambiar algunas palabras no convierte el texto en tuyo.',
                2: '¡Exacto! Paráfrasis sin cita: la redacción es tuya, pero la idea no.',
                3: '¡Exacto! Autoplagio: reutilizar un trabajo ya entregado sin declararlo.',
                4: '¡Exacto! Texto generado con IA sin declarar: se presenta como propio algo que no lo es.'
            },
            pista: 'Pista: ¿se copió el texto, se mezcló, faltó la cita, se reutilizó o lo escribió otra herramienta?'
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
        if (b.dataset.elige === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            const m = GRUPOS[g].bien; retro(g, true, g === 'cuando' ? m[b.dataset.elige] : m[i]);   // «cuando» responde por opción; los demás, por caso
        } else { b.classList.add('mal'); retro(g, false, GRUPOS[g].pista); }
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length && g !== 'modelos') descubrir(g, b);   // «modelos» es práctica sin XP
    }

    /* =====================================================
       CONTENIDO · 3.2 Constructor de citas (tabla de la guía)
       ===================================================== */
    const CITAS = [
        { p: '(Bunge, 2004)', n: 'Bunge (2004) afirma…', x: 'Un autor: apellido y año.' },
        { p: '(Creswell y Creswell, 2018)', n: 'Creswell y Creswell (2018) proponen…', x: 'Dos autores: siempre los dos apellidos, unidos con «y» (o «&» si tu docente lo pide).' },
        { p: '(Wohlin et al., 2012)', n: 'Wohlin et al. (2012) describen…', x: 'Tres o más autores: el primer apellido y et al., desde la primera cita.' },
        { p: '(Universidad de Córdoba, 2026)', n: 'La Universidad de Córdoba (2026) establece…', x: 'Autor institucional: el nombre completo de la organización.' }
    ];
    let autores = 0, estilo = 'p';
    const combos = new Set();
    function pintarCita() {
        $$('[data-autores]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.autores === autores)));
        $$('[data-estilo]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.estilo === estilo)));
        const c = CITAS[autores];
        $('[data-cita-generada]').textContent = estilo === 'p' ? `La digitalización reduce los errores ${c.p}.` : c.n;
        $('[data-cita-explica]').textContent = `${c.x} ${estilo === 'p' ? 'Parentética: autor y año entre paréntesis, al final de la idea.' : 'Narrativa: el autor forma parte de la oración y solo el año va entre paréntesis.'}`;
    }
    function elegirCita(b) {
        if (b.dataset.autores !== undefined) autores = +b.dataset.autores; else estilo = b.dataset.estilo;
        pintarCita();
        gsap.from($('[data-cita-generada]'), { scale: .96, opacity: .3, duration: .25 });
        combos.add(`a${autores}`); combos.add(`e${estilo}`);
        if (['a0', 'a1', 'a2', 'a3', 'ep', 'en'].every(k => combos.has(k))) comprobar('autores');
    }

    /* =====================================================
       CONTENIDO · 3.4 Arma la referencia
       ===================================================== */
    const ELEMENTOS = ['Autor', 'Fecha', 'Título', 'Fuente', 'DOI'];
    let siguiente = 0;
    function ponerPieza(b) {
        const k = +b.dataset.pieza;
        if (b.disabled) return;
        if (k !== siguiente) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600);
            retro('referencia', false, `Pista: ahora va el elemento «${ELEMENTOS[siguiente]}». Orden: autor, fecha, título y fuente (con el DOI al final).`);
            return;
        }
        const caja = $('[data-armado]');
        if (siguiente === 0) caja.innerHTML = '';
        caja.insertAdjacentHTML('beforeend', `<span class="parte p${k}" title="${ELEMENTOS[k]}">${b.innerHTML}</span> `);
        b.disabled = true; b.classList.add('usada');
        siguiente++;
        if (siguiente === ELEMENTOS.length) {
            caja.classList.add('lista');
            retro('referencia', true, '¡Referencia completa! La cursiva va en el nombre de la revista y el volumen, no en el título del artículo. El DOI se escribe como enlace completo.');
            descubrir('referencia', b);
        } else retro('referencia', true, `Bien: ${ELEMENTOS[k]}. Sigue con «${ELEMENTOS[siguiente]}».`);
    }

    /* =====================================================
       CONTENIDO · 3.5 El ciclo de Zotero
       ===================================================== */
    const ZPASOS = [
        { c: 'Paso 1', t: 'Capturar', x: 'Agrega cada fuente con el conector del navegador o con «Añadir elemento por identificador» usando su DOI.' },
        { c: 'Paso 2', t: 'Organizar', x: 'Crea una colección con el nombre de tu propuesta y subcolecciones por tema del estado del arte.' },
        { c: 'Paso 3', t: 'Anotar', x: 'Lee y resalta el PDF dentro del gestor. Revisa los metadatos: autores, año, título y revista; no siempre se capturan bien.' },
        { c: 'Paso 4', t: 'Citar', x: 'En Word, usa la pestaña de Zotero, elige el estilo «American Psychological Association 7th edition» e inserta las citas.' },
        { c: 'Paso 5', t: 'Generar referencias', x: 'Con un clic, Zotero crea la lista de referencias en APA 7 con las fuentes que citaste.' }
    ];
    const zVistos = new Set();
    function verZpaso(b) {
        const k = +b.dataset.zpaso, p = ZPASOS[k];
        $$('[data-zpaso]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-z-capa]').textContent = p.c; $('[data-z-titulo]').textContent = p.t; $('[data-z-texto]').textContent = p.x;
        zVistos.add(k);
        if (zVistos.size === ZPASOS.length) comprobar('zotero');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: parafraseo con mini detector de similitud
       ===================================================== */
    const ORIGINAL = 'La digitalización del registro del acopio redujo los errores de transcripción en un 40 % y aumentó la confianza de los productores en la cooperativa.';
    const VACIAS = new Set(['para', 'como', 'este', 'esta', 'estos', 'estas', 'pero', 'entre', 'sobre', 'segun', 'autor', 'tambien', 'cuando', 'desde', 'hasta', 'porque', 'donde', 'mucho', 'muchos', 'menos', 'mas']);
    const tokens = s => sinTildes(s).replace(/[^a-zñ0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    const raiz = w => w.slice(0, 6);
    function similitud(texto) {
        const orig = tokens(ORIGINAL), propio = tokens(texto.replace(/\(?Autor A,?\s*\(?2021\)?/gi, ' '));
        const contenido = propio.filter(w => w.length >= 4 && !VACIAS.has(w) && !/^\d+$/.test(w));
        const raicesOrig = new Set(orig.filter(w => w.length >= 4).map(raiz));
        const comunes = contenido.filter(w => raicesOrig.has(raiz(w))).length;
        const pct = contenido.length ? Math.round(100 * comunes / contenido.length) : 0;
        const grams = n => new Set(orig.slice(0, orig.length - n + 1).map((_, i) => orig.slice(i, i + n).join(' ')));
        const g4 = grams(4);
        let copiadas = 0;
        for (let i = 0; i + 4 <= propio.length; i++) if (g4.has(propio.slice(i, i + 4).join(' '))) copiadas++;
        return { pct, copiadas };
    }
    function revisarM2() {
        const t = valor('para'), s = similitud(t);
        return { s, lista: [
            [`Al menos 15 palabras (llevas ${palabras(t)})`, palabras(t) >= 15],
            ['Ninguna frase de 4 palabras seguidas copiada del original', palabras(t) >= 1 && s.copiadas === 0],
            [`Palabras compartidas con el original: 50 % o menos (llevas ${s.pct} %)`, palabras(t) >= 1 && s.pct <= 50],
            ['Sin comillas: un parafraseo no las lleva', palabras(t) >= 1 && !/["«»“”]/.test(t)],
            ['Incluye la cita: Autor A (2021) o (Autor A, 2021)', /Autor A,?\s*\(?2021\)?/i.test(t)]
        ] };
    }
    function pintarM2(origen) {
        const { s, lista } = revisarM2(), t = valor('para');
        const barra = $('[data-similitud-barra]'), nivel = !t ? 0 : Math.min(100, s.pct + s.copiadas * 15);
        barra.style.width = `${nivel}%`;
        barra.className = nivel > 50 ? 'alto' : nivel > 30 ? 'medio' : 'bajo';
        $('[data-similitud]').textContent = !t ? 'Escribe tu parafraseo para medirlo.'
            : `${s.pct} % de palabras compartidas · ${s.copiadas} ${s.copiadas === 1 ? 'frase copiada' : 'frases copiadas'} de 4 palabras. ${nivel > 50 ? 'Se parece demasiado: cierra la fuente y vuelve a escribir.' : palabras(t) < 15 || s.copiadas ? 'Vas bien: revisa la lista.' : 'Buen parafraseo: la idea es la misma, las palabras son tuyas.'}`;
        $('[data-chequeo-m2]').innerHTML = lista.map(([x, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${x}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'parafraseador', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Así se parafrasea: misma idea, palabras y estructura propias, y la cita del autor.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 7
       ===================================================== */
    /* «Apellido, A.» (con partícula en minúscula si la tiene: van Dijk, d'Angelo) o una entidad: «Universidad de Córdoba. (» */
    const AUTOR_REF = /^((?:\p{Ll}{1,4}(?:\s+|['’-]))*\p{Lu}[^,()]*,\s*\p{Lu}\p{L}?\.|\p{Lu}[^()]*\.\s*\(|\d?\p{L}[^(),]*\.\s*\()/u;
    const ANIO_REF = /\(((?:1[5-9]|20)\d{2}[a-z]?|(?:s\.\s?f\.|n\.\s?d\.)(?:-[a-z])?|en prensa|in press)(,[^)]*)?\)\./i;
    /* Orden APA 7: autor por autor (el autor solo va antes que con coautores) y, si son los mismos, por año */
    function claveRef(l) {
        const f = l.match(ANIO_REF), dato = f ? f[1].toLowerCase() : '';
        const autores = (f ? l.slice(0, f.index) : l).replace(/\([^)]*\)/g, ' ').split(/,|;|&|\s+y\s+/).map(x => x.replace(/[^\p{L}\d]/gu, '').toLowerCase()).filter(Boolean);
        const anio = /^\d/.test(dato) ? parseInt(dato, 10) : /^[sn]/.test(dato) ? 0 : 9999;   // sin fecha, primero; en prensa, al final
        return { autores, anio, letra: (dato.match(/^(?:\d{4}|[sn]\.\s?[fd]\.-)([a-z])$/) || [])[1] || '' };
    }
    function compararRefs(a, b, texto) {
        for (let i = 0; i < Math.min(a.autores.length, b.autores.length); i++) {
            const c = texto(a.autores[i], b.autores[i]);
            if (c) return c;
        }
        return a.autores.length - b.autores.length || a.anio - b.anio || (a.letra && b.letra ? a.letra.localeCompare(b.letra) : 0);
    }
    /* La ñ se acepta después de la n (español) o junto a ella (como ordenan algunos gestores) */
    const fueraDeOrden = (a, b) => compararRefs(a, b, (x, y) => x.localeCompare(y, 'es', { sensitivity: 'base' })) > 0
        && compararRefs(a, b, (x, y) => sinTildes(x).localeCompare(sinTildes(y), 'en')) > 0;
    function lineasRefs() { return valor('refs').split('\n').map(l => l.trim()).filter(l => palabras(l) >= 3); }
    function revisarRefs() {
        const ls = lineasRefs();
        const malas = ls.map((l, i) => (AUTOR_REF.test(l) && ANIO_REF.test(l) ? 0 : i + 1)).filter(Boolean);
        const claves = ls.map(claveRef);
        const desorden = claves.findIndex((c, i) => i > 0 && fueraDeOrden(claves[i - 1], c));
        return { n: ls.length, buenas: ls.length - malas.length, malas, alfabetico: ls.length > 1 && desorden === -1, desorden: desorden + 1 };
    }
    function pintarRefs() {
        const r = revisarRefs();
        if (!r.n) { $('[data-refs-estado]').innerHTML = `<li>${I('minus')} Pega tu lista de referencias para revisar su formato.</li>`; return; }
        $('[data-refs-estado]').innerHTML = [
            [`${r.n} referencias pegadas, ${r.buenas} con el formato autor, (año).`, r.n > 0 && r.malas.length === 0],
            [r.malas.length ? `Revisa ${r.malas.length === 1 ? 'la línea' : 'las líneas'} ${r.malas.slice(0, 6).join(', ')}: falta «Apellido, A.» o «(año).»` : 'Todas las líneas empiezan con el autor y tienen (año).', r.n > 0 && r.malas.length === 0],
            [r.alfabetico ? 'Están en orden alfabético.' : r.n > 1 ? `El orden se rompe en la línea ${r.desorden}: va por autor y, si es el mismo, por año.` : 'Orden alfabético: pega al menos dos referencias.', r.alfabetico]
        ].map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
    }
    /* Apellidos citados en el borrador: (Pérez, 2021; Gómez et al., 2020), Ruiz y Díaz (2019) */
    function apellidosCitados(t) {
        const s = new Set();
        (t.match(/\([^()]*\b(19|20)\d{2}[a-z]?[^()]*\)/g) || []).forEach(p => p.slice(1, -1).split(';').forEach(parte => {
            const autor = parte.replace(/como se cit[oó] en/i, '').split(',')[0].replace(/\bet al\.?/i, '').split(/\s+y\s+|\s*&\s*/)[0].trim();
            if (/[A-Za-zÁÉÍÓÚÑáéíóúñ]{3,}/.test(autor) && !/^p\.?\s*\d/.test(autor)) s.add(autor.split(/\s+/)[0]);
        }));
        (t.match(/([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚáéíóúÑñ-]{2,})(?: et al\.)? \((19|20)\d{2}[a-z]?(?:,[^()]*)?\)/g) || []).forEach(m => s.add(m.split(/\s+/)[0]));
        return [...s];
    }
    function revisarBitacora() {
        const r = revisarRefs(), m = valor('marco'), pm = palabras(m);
        const conceptos = ['k1', 'k2', 'k3'].map(valor).filter(Boolean);
        const enBorrador = conceptos.filter(c => sinTildes(m).includes(sinTildes(c))).length;
        const citados = apellidosCitados(m), refsTxt = sinTildes(valor('refs'));
        const faltan = citados.filter(a => !refsTxt.includes(sinTildes(a)));
        return [
            ['Elegiste el gestor y revisaste los metadatos', !!valor('gestor') && textos.metadatos === true],
            [`Al menos 10 referencias con formato APA (llevas ${r.n > 0 && r.malas.length === 0 ? r.n : r.buenas})`, r.n >= 10 && r.malas.length === 0],
            ['La lista está en orden alfabético', r.alfabetico],
            ['Revisaste las citas de tu estado del arte', textos.estado === true],
            [`3 conceptos y cada uno aparece en el borrador (llevas ${enBorrador})`, conceptos.length === 3 && enBorrador === 3],
            [`Borrador de al menos 250 palabras (llevas ${pm})`, pm >= 250],
            [`Al menos 3 autores citados en el borrador (llevas ${citados.length})`, citados.length >= 3],
            [faltan.length ? `Cada cita tiene su referencia (falta: ${faltan.slice(0, 4).join(', ')})` : 'Cada autor citado está en tu lista de referencias', citados.length >= 1 && faltan.length === 0]
        ];
    }
    function pintarChequeo(origen) {
        pintarRefs();
        $('[data-palabras-marco]').textContent = `${palabras(valor('marco'))} palabras`;
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'guardian', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 7 listo! En el siguiente tema estudiarás la ética de la investigación y cerrarás la Unidad 2.');
    }
    function textoBitacora() {
        const conceptos = ['k1', 'k2', 'k3'].map(valor).filter(Boolean).map((c, i) => `  ${i + 1}. ${c}`).join('\n');
        return `AVANCE 7 · CITAS, REFERENCIAS Y MARCO TEÓRICO\n\nGestor bibliográfico: ${valor('gestor')} (metadatos revisados: ${textos.metadatos ? 'sí' : 'no'})\nRevisé las citas del estado del arte: ${textos.estado ? 'sí' : 'no'}\n\nConceptos clave del marco teórico\n${conceptos}\n\nBorrador del marco teórico\n${valor('marco')}\n\nReferencias (APA 7)\n${valor('refs')}`;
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
        if (el.dataset.b === 'para') pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 9 preguntas, al menos dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuándo una cita textual se presenta en un bloque aparte?',
          opciones: ['Cuando tiene 40 palabras o más', 'Cuando tiene más de 10 palabras', 'Siempre que es de un libro', 'Cuando el autor es institucional'],
          correcta: 0, bien: 'Exacto: va en bloque aparte, con sangría de 1,27 cm y sin comillas.', mal: 'Pista: la cita textual corta tiene menos de 40 palabras.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la cita parentética de un documento de cuatro autores cuyo primer autor es Gómez, publicado en 2022?',
          opciones: ['(Gómez et al., 2022)', '(Gómez, Pérez, Ruiz y Díaz, 2022)', '(Gómez y otros, 2022)', 'Gómez (et al., 2022)'],
          correcta: 0, bien: '¡Correcto! Con tres o más autores, et al. desde la primera cita.', mal: 'Pista: con tres o más autores solo se escribe el primero.', objetivo: 'o1' },
        { pregunta: '¿Qué cuatro elementos tiene toda referencia APA?',
          opciones: ['Autor, fecha, título y fuente', 'Autor, país, editorial y páginas', 'Título, resumen, DOI y año', 'Autor, institución, ciudad y fecha'],
          correcta: 0, bien: 'Exacto: quién, cuándo, qué y dónde encontrarlo.', mal: 'Pista: ¿quién lo escribió, cuándo, cómo se llama y dónde está?', objetivo: 'o2' },
        { pregunta: 'En la referencia de un artículo de revista, ¿qué va en cursiva?',
          opciones: ['El nombre de la revista y el volumen', 'El título del artículo', 'Los apellidos de los autores', 'El DOI'],
          correcta: 0, bien: '¡Bien! El título del artículo va sin cursiva.', mal: 'Pista: recuerda la referencia de Davis (1989): MIS Quarterly, 13.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la referencia correcta de un libro?',
          opciones: ['Ruiz, M. (2019). Costos de la finca lechera (2.ª ed.). Editorial del Sinú.', 'Ruiz, M. (2019). Costos de la finca lechera. Editorial del Sinú, 8(2), 15–29.', 'Costos de la finca lechera. Ruiz, M. (2019). Editorial del Sinú.', 'Ruiz, M. Costos de la finca lechera (2.ª ed.). Editorial del Sinú, 2019.'],
          correcta: 0, bien: '¡Correcto! Autor, año, título con su edición y editorial. En tu documento, el título del libro va en cursiva.', mal: 'Pista: autor, fecha, título y fuente; el volumen y las páginas son de los artículos.', objetivo: 'o2' },
        { pregunta: '¿Cuáles son dos ventajas de usar un gestor bibliográfico?',
          opciones: ['Organiza tus fuentes y genera citas y referencias automáticamente', 'Escribe el marco teórico y evita leer los artículos', 'Traduce los artículos y los resume', 'Aumenta el número de páginas del documento'],
          correcta: 0, bien: 'Exacto: evita errores de formato y ahorra horas de trabajo.', mal: 'Pista: piensa en el ciclo capturar, organizar, anotar, citar y generar.', objetivo: 'o3' },
        { pregunta: 'Después de capturar una fuente con el gestor, ¿qué debes revisar?',
          opciones: ['Los metadatos: autores, año, título y revista', 'El tamaño del PDF', 'El color de la colección', 'Nada: el gestor nunca se equivoca'],
          correcta: 0, bien: '¡Correcto! El gestor no siempre los captura bien, y de ellos depende la referencia.', mal: 'Pista: una referencia mal generada viene de datos mal capturados.', objetivo: 'o3' },
        { pregunta: '¿Qué diferencia hay entre un parafraseo correcto y el plagio en mosaico?',
          opciones: ['El parafraseo expresa la idea con palabras y estructura propias y la cita; el mosaico mezcla frases ajenas cambiando algunas palabras', 'Ninguna: los dos son válidos si se cambian palabras', 'El mosaico siempre lleva comillas', 'El parafraseo no necesita cita'],
          correcta: 0, bien: 'Exacto: cambiar unas pocas palabras no convierte un texto en tuyo.', mal: 'Pista: recuerda los cinco pasos: lee, cierra, escribe, compara y cita.', objetivo: 'o4' },
        { pregunta: 'Un informe de similitud muestra un porcentaje alto en tu documento. ¿Qué significa?',
          opciones: ['Que debes revisar el texto: no siempre es plagio, porque las citas textuales bien hechas también aparecen', 'Que el documento está plagiado sin duda', 'Que el documento es excelente', 'Nada: esos informes no sirven'],
          correcta: 0, bien: '¡Bien! Es una señal para revisar, no una sentencia.', mal: 'Pista: ¿qué pasa con las citas textuales correctas en un detector?', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.autores !== undefined || b.dataset.estilo !== undefined) return elegirCita(b);
        if (b.dataset.pieza !== undefined) return ponerPieza(b);
        if (b.dataset.zpaso !== undefined) return verZpaso(b);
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
            restaurarCampos();
            pintarCita();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 7. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Citas, referencias y parafraseo bajo control. En el siguiente tema cierras la Unidad 2 con la ética de la investigación.' }
        }
    });
})();
