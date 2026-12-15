/* =========================================================
   OVA Estructura de informes y documentos técnicos · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación. Aquí va
   solo lo propio de este OVA: los cinco descubrimientos del
   contenido, la misión 1 (ordenar el informe) y la misión 2
   (esquema del informe, que se guarda en este navegador).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estructura-informes-documentos-tecnicos-v1',
        xpMax: 120,                                // misiones 30 + 40 y 5 descubrimientos de 10
        descubrimientos: ['usos', 'tipos', 'estructura', 'errores', 'conectores'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-estructura-informes-documentos-tecnicos-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();

    async function copiar(texto, idRetro) {
        try { await navigator.clipboard.writeText(texto); }
        catch {
            const t = document.createElement('textarea');
            t.value = texto; document.body.appendChild(t); t.select();
            try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
            t.remove();
        }
        retro(idRetro, true, `${I('copy')} Esquema copiado. Pégalo en tu trabajo o en el aula virtual.`);
    }

    /* =====================================================
       CONTENIDO · 3.1 Usos del documento técnico
       ===================================================== */
    const USOS = [
        { t: 'Describir sistemas y aplicaciones', x: 'Explica qué hace el sistema, sus partes y cómo se usa.',
          s: 'La documentación de usuario y los manuales de un programa viven aquí.' },
        { t: 'Documentar procesos de desarrollo', x: 'Registra cómo se construyó la solución, paso a paso.',
          s: 'Quien llegue nuevo al equipo entiende qué se hizo y por qué.' },
        { t: 'Presentar resultados y avances', x: 'Muestra qué se logró en cada etapa del proyecto.',
          s: 'Los informes de avance permiten hacer seguimiento al trabajo.' },
        { t: 'Comunicar soluciones a clientes o equipos', x: 'Traduce lo técnico a un lenguaje que el cliente y el equipo entienden.',
          s: 'Una solución que no se sabe explicar parece que no existiera.' }
    ];
    const usosVistos = new Set();
    function verUso(b) {
        const u = USOS[+b.dataset.uso];
        $$('[data-uso]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-uso-capa]').textContent = `${usosVistos.size + (usosVistos.has(b.dataset.uso) ? 0 : 1)} de 4 usos explorados`;
        $('[data-uso-titulo]').textContent = u.t;
        $('[data-uso-texto]').textContent = u.x;
        const s = $('[data-uso-senal]'); s.hidden = false; s.innerHTML = `${I('check')} ${u.s}`;
        usosVistos.add(b.dataset.uso);
        if (usosVistos.size === USOS.length) descubrir('usos', b);
    }

    /* =====================================================
       CONTENIDO · 3.2 Tipos de informe
       ===================================================== */
    const TIPOS = [
        { t: 'Informe técnico', x: 'Comunica los resultados de investigaciones técnicas o científicas.' },
        { t: 'Informe científico', x: 'Presenta los resultados de una investigación científica.' },
        { t: 'Informe académico', x: 'Muestra el desarrollo de un tema de estudio o un proyecto de investigación.' },
        { t: 'Informe administrativo', x: 'Evalúa o comunica el estado de una situación organizacional.' },
        { t: 'Informe de investigación', x: 'Comunica los hallazgos de una investigación, generalmente en el ámbito académico o científico.' },
        { t: 'Informe periodístico', x: 'Informa a la opinión pública sobre un hecho de interés.' },
        { t: 'Informe laboral', x: 'Evalúa el rendimiento o conducta de un trabajador o equipo.' },
        { t: 'Informe de proyecto', x: 'Da seguimiento al desarrollo o finalización de un proyecto.' },
        { t: 'Informe ejecutivo', x: 'Resume información clave para la toma de decisiones.' },
        { t: 'Informe jurídico', x: 'Analiza un caso desde el punto de vista legal.' }
    ];
    const tiposVistos = new Set();
    function verTipo(b) {
        const t = TIPOS[+b.dataset.tipo];
        $$('[data-tipo]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-tipo-capa]').textContent = `${tiposVistos.size + (tiposVistos.has(b.dataset.tipo) ? 0 : 1)} de 10 tipos explorados`;
        $('[data-tipo-titulo]').textContent = t.t;
        $('[data-tipo-texto]').textContent = t.x;
        tiposVistos.add(b.dataset.tipo);
        if (tiposVistos.size === TIPOS.length) descubrir('tipos', b);
    }

    /* =====================================================
       CONTENIDO · 3.3 Estructura básica
       ===================================================== */
    const PARTES = [
        { t: 'Portada', items: ['Título', 'Autor(es)', 'Fecha', 'Institución o asignatura'], e: null },
        { t: 'Introducción', items: ['Contexto del tema', 'Objetivo del informe', 'Breve descripción del contenido'],
          e: 'Ejemplo: «Este informe tiene como objetivo describir el diseño de una solución de software para la gestión de inventarios en un negocio local.»' },
        { t: 'Desarrollo', items: ['Información organizada en subtítulos', 'El proceso realizado', 'La solución propuesta', 'El análisis o explicación técnica'],
          e: 'Es la parte central del documento: divide esta sección en subtítulos.' },
        { t: 'Conclusiones', items: ['Síntesis de lo tratado', 'Recomendaciones (si aplica)'],
          e: 'Ejemplo: «La solución propuesta permite mejorar el control de inventarios, optimizando el registro y la consulta de productos.»' },
        { t: 'Referencias', items: ['Las fuentes consultadas para la elaboración del documento'], e: null },
        { t: 'Anexos', items: ['Tablas, gráficos, encuestas, fotos'], e: 'Son opcionales: solo van si el documento los necesita.' }
    ];
    let parte = 0;
    function pintarParte() {
        const p = PARTES[parte];
        $$('[data-partes] li').forEach((li, i) => { li.classList.toggle('activo', i === parte); li.classList.toggle('hecho', i < parte); });
        $('[data-parte-capa]').textContent = `Parte ${parte + 1} de ${PARTES.length}`;
        $('[data-parte-titulo]').textContent = p.t;
        $('[data-parte-items]').innerHTML = p.items.map(t => `<li>${t}</li>`).join('');
        const e = $('[data-parte-ejemplo]'); e.hidden = !p.e; if (p.e) e.innerHTML = `${I('pen-line')} ${p.e}`;
    }
    function siguienteParte(b) {
        parte = (parte + 1) % PARTES.length;
        pintarParte();
        if (parte === PARTES.length - 1) descubrir('estructura', b);
    }

    /* =====================================================
       CONTENIDO · 3.4 Errores frecuentes
       ===================================================== */
    const ERRORES = [
        { t: 'Falta de introducción', x: 'El lector no entiende el contexto: no sabe de qué trata el informe ni para qué fue escrito.',
          r: 'Recomendación: explicar el propósito y el alcance del documento.' },
        { t: 'Ideas desordenadas', x: 'No hay una secuencia lógica: las ideas saltan de un tema a otro sin orden.',
          r: 'Recomendación: usar subtítulos para organizar el contenido.' },
        { t: 'Conclusiones confusas', x: 'Las conclusiones no sintetizan los resultados: repiten o improvisan.',
          r: 'Recomendación: resumir las ideas clave y lo que se obtuvo.' }
    ];
    const erroresVistos = new Set();
    function verError(b) {
        const err = ERRORES[+b.dataset.error];
        $$('[data-error]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-error-capa]').textContent = `${erroresVistos.size + (erroresVistos.has(b.dataset.error) ? 0 : 1)} de 3 errores revisados`;
        $('[data-error-titulo]').textContent = err.t;
        $('[data-error-texto]').textContent = err.x;
        const r = $('[data-error-recom]'); r.hidden = false; r.innerHTML = `${I('check')} ${err.r}`;
        erroresVistos.add(b.dataset.error);
        if (erroresVistos.size === ERRORES.length) descubrir('errores', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 Conectores
       ===================================================== */
    const CONECTORES = [
        { t: 'Para introducir', x: '«En primer lugar…», «Este informe presenta…»',
          e: 'Abren el documento y le dicen al lector qué va a encontrar.' },
        { t: 'Para desarrollar', x: '«Además…», «Por otra parte…», «Asimismo…»',
          e: 'Encadenan las ideas del desarrollo para que nada quede suelto.' },
        { t: 'Para concluir', x: '«En resumen…», «Se concluye que…»',
          e: 'Cierran el informe señalando que viene la síntesis final.' }
    ];
    const conectoresVistos = new Set();
    function verConector(b) {
        const c = CONECTORES[+b.dataset.conector];
        $$('[data-conector]').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista');
        $('[data-conector-capa]').textContent = `${conectoresVistos.size + (conectoresVistos.has(b.dataset.conector) ? 0 : 1)} de 3 momentos explorados`;
        $('[data-conector-titulo]').textContent = c.t;
        $('[data-conector-texto]').textContent = c.x;
        const e = $('[data-conector-ejemplo]'); e.hidden = false; e.innerHTML = `${I('lightbulb')} ${c.e}`;
        conectoresVistos.add(b.dataset.conector);
        if (conectoresVistos.size === CONECTORES.length) descubrir('conectores', b);
    }

    /* =====================================================
       ACTIVIDADES · Misión 1: ordenar el informe
       ===================================================== */
    const ORDEN = ['portada', 'introduccion', 'desarrollo', 'conclusiones'];
    let posicion = 0;
    function tocarOrden(b) {
        if (estado.misiones.m1) return;
        const esperado = ORDEN[posicion];
        if (b.dataset.orden === esperado) {
            b.classList.add('usada');
            const hueco = $(`[data-orden-hueco="${posicion}"]`);
            hueco.textContent = b.textContent.trim(); hueco.classList.add('lleno');
            registrar(gsap.fromTo(hueco, { scale: .9, opacity: .4 }, { scale: 1, opacity: 1, duration: .35 }));
            posicion++;
            if (posicion === ORDEN.length) {
                completarMision('m1', 'ordenador', 30, b);
                retro('m1', true, '¡Misión completada! El orden de un informe técnico es: portada, introducción, desarrollo y conclusiones.');
            } else retro('m1', true, `Vas bien: ${posicion} de ${ORDEN.length} partes ubicadas.`);
        } else {
            const hueco = $(`[data-orden-hueco="${posicion}"]`);
            hueco.classList.add('mal'); setTimeout(() => hueco.classList.remove('mal'), 700);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
            retro('m1', false, `Esa parte no va en la posición ${posicion + 1}. Piensa: ¿qué ve primero quien abre un informe?`);
        }
    }
    function reiniciarOrden() {
        if (estado.misiones.m1) return retro('m1', true, 'Ya completaste esta misión: portada, introducción, desarrollo y conclusiones.');
        posicion = 0;
        $$('[data-orden]').forEach(x => x.classList.remove('usada'));
        $$('[data-orden-hueco]').forEach(h => { h.textContent = '?'; h.classList.remove('lleno', 'mal'); });
        retro('m1', true, 'Lista limpia: intenta ordenar de nuevo.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: esquema del informe
       ===================================================== */
    function chequeoEsquema() {
        const secciones = valor('secciones').split(/\n+/).filter(l => palabras(l) >= 1);
        return [
            ['Elegiste el tema del informe', palabras(valor('tema')) >= 3],
            ['Escribiste el título', palabras(valor('titulo')) >= 2],
            ['Escribiste el objetivo (mínimo 6 palabras)', palabras(valor('objetivo')) >= 6],
            ['Propusiste al menos 3 secciones para el desarrollo', secciones.length >= 3],
            ['Escribiste la conclusión (mínimo 8 palabras)', palabras(valor('conclusion')) >= 8]
        ];
    }
    function pintarChequeo() {
        const lista = chequeoEsquema();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) =>
            `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
    }
    function revisarEsquema(b) {
        if (estado.misiones.m2) return retro('m2', true, '¡Ya completaste esta misión! Puedes mejorar tu esquema y copiarlo de nuevo.');
        const lista = chequeoEsquema();
        const faltantes = lista.filter(([, ok]) => !ok);
        pintarChequeo();
        if (faltantes.length) return retro('m2', false, `Revisa la lista de chequeo: te falta ${faltantes.length} requisito(s).`);
        completarMision('m2', 'arquitecto', 40, b);
        retro('m2', true, '¡Misión completada! Tu esquema tiene título, objetivo, secciones del desarrollo y conclusión. Cópialo y compártelo con tu grupo.');
    }
    function textoEsquema() {
        const secciones = valor('secciones').split(/\n+/).filter(Boolean).map((s, i) => `  ${i + 1}. ${s}`).join('\n');
        return `ESQUEMA DE INFORME TÉCNICO\n\nTema: ${valor('tema')}\nTítulo: ${valor('titulo')}\nObjetivo: ${valor('objetivo')}\n\nDesarrollo (secciones):\n${secciones}\n\nConclusión:\n${valor('conclusion')}`;
    }
    function restaurarCampos() {
        $$('[data-e]').forEach(el => { if (textos[el.dataset.e] !== undefined) el.value = textos[el.dataset.e]; });
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-e]')) return;
        textos[el.dataset.e] = el.value;
        guardarTextos();
        pintarChequeo();
    });

    /* =====================================================
       EVALUACIÓN: 5 preguntas del formato anterior
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un informe o documento técnico es:',
          opciones: ['Un texto narrativo que cuenta una historia personal', 'Un texto escrito que presenta información especializada de manera ordenada y objetiva', 'Un conjunto de imágenes sin explicación', 'Un resumen corto sin estructura definida'],
          correcta: 1, bien: '¡Correcto! Información especializada, ordenada y objetiva.', mal: 'Pista: piensa en información especializada presentada con orden.', objetivo: 'o1' },
        { pregunta: '¿Por qué es importante la estructura en un documento técnico?',
          opciones: ['Porque hace que el texto sea más largo', 'Porque permite organizar las ideas y facilita la comprensión del lector', 'Porque reemplaza el contenido técnico', 'Porque evita escribir conclusiones'],
          correcta: 1, bien: 'Exacto: organizar las ideas facilita la comprensión del lector.', mal: 'Pista: la estructura no suma páginas, suma claridad.', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes opciones hace parte de la estructura básica de un informe?',
          opciones: ['Opinión personal del autor sin evidencia', 'Desarrollo con información organizada en subtítulos', 'Lista de redes sociales del autor', 'Comentarios informales sobre el tema'],
          correcta: 1, bien: '¡Bien! El desarrollo organiza la información en subtítulos.', mal: 'Pista: la estructura básica es portada, introducción, desarrollo, conclusiones y referencias.', objetivo: 'o1' },
        { pregunta: 'Los conectores en un documento técnico sirven para:',
          opciones: ['Decorar el texto con palabras llamativas', 'Repetir la misma idea varias veces', 'Enlazar ideas y mostrar relaciones como causa, secuencia o conclusión', 'Reemplazar la introducción del informe'],
          correcta: 2, bien: '¡Correcto! Los conectores enlazan ideas y guían al lector.', mal: 'Pista: «además», «por otra parte», «en resumen» unen ideas, no adornan.', objetivo: 'o1' },
        { pregunta: '¿Cuál de los siguientes es un error frecuente en la estructuración de informes?',
          opciones: ['Incluir una introducción clara', 'Usar subtítulos para organizar el contenido', 'Presentar ideas desordenadas sin secuencia lógica', 'Redactar conclusiones que sinteticen resultados'],
          correcta: 2, bien: 'Exacto: las ideas desordenadas son uno de los errores más comunes.', mal: 'Pista: las otras tres opciones son buenas prácticas, no errores.', objetivo: 'o1' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.uso !== undefined) return verUso(b);
        if (b.dataset.tipo !== undefined) return verTipo(b);
        if (b.dataset.error !== undefined) return verError(b);
        if (b.dataset.conector !== undefined) return verConector(b);
        if (b.dataset.orden !== undefined) return tocarOrden(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            parte: siguienteParte,
            'orden-reiniciar': reiniciarOrden,
            'esquema-revisar': revisarEsquema,
            'esquema-copiar': () => copiar(textoEsquema(), 'm2')
        },
        alClic,
        alIniciar: () => {
            restaurarCampos();
            pintarParte();
            pintarChequeo();
            if (estado.misiones.m1) {
                $$('[data-orden]').forEach(x => x.classList.add('usada'));
                $$('[data-orden-hueco]').forEach((h, i) => { h.textContent = ['Portada', 'Introducción', 'Desarrollo', 'Conclusiones'][i]; h.classList.add('lleno'); });
            }
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes cómo debe verse un informe técnico bien estructurado.' }
        }
    });
})();
