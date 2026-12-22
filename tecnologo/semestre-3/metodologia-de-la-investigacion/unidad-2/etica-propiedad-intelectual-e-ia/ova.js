/* =========================================================
   OVA Ética, propiedad intelectual y uso responsable de la IA · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (declaración de uso de IA) y la
   misión 3 (Avance 8 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-etica-propiedad-intelectual-e-ia-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['principios', 'consentimiento', 'datos', 'autor', 'licencias', 'ia'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-etica-propiedad-intelectual-e-ia-textos';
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

    /* =====================================================
       COMPROBACIÓN BREVE: aparece al terminar de explorar una
       lámina y da el descubrimiento cuando se responde bien.
       p: pregunta · o: opciones · ok: posición de la correcta
       ===================================================== */
    const COMPRUEBA = {
        autor: { p: 'le vendes a la cooperativa los derechos patrimoniales de tu app. ¿Qué conservas?',
            o: ['La patente del programa', 'Los derechos morales: sigues siendo su autor', 'El derecho exclusivo a venderla'], ok: 1,
            bien: '¡Exacto! Los derechos morales son irrenunciables: siempre se te reconoce como autor.', mal: 'Pista: vendiste el derecho a explotar la obra. ¿Qué rama es irrenunciable?' }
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
       CONTENIDO · grupos de casos (principios, IA)
       ===================================================== */
    const GRUPOS = {
        principios: {
            bien: ['¡Bien! Respeto por las personas: la participación es voluntaria.', '¡Bien! Beneficencia: proteger la privacidad es no hacer daño.', '¡Bien! Justicia: nadie queda por fuera sin una razón.'],
            pista: 'Pista: ¿se trata de la libertad de decidir, de evitar daños o de la equidad?'
        },
        ia: {
            bien: ['Adecuado: la IA sugiere y tú decides.', 'Inadecuado: la IA puede inventar referencias que parecen reales.', 'Adecuado: el texto sigue siendo tuyo.', 'Inadecuado: nunca subas datos personales de tus participantes.', 'Adecuado: explicar y luego verificar en las fuentes.', 'Inadecuado: eso es inventar datos de la investigación.'],
            pista: 'Pista: ¿hay supervisión humana, o se compromete la verdad o la privacidad?'
        }
    };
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
       CONTENIDO · 3.2 ¿Qué le falta al consentimiento?
       ===================================================== */
    const FALTAN = [2, 4, 5];
    const ELEMENTOS = ['Propósito', 'Procedimiento', 'Riesgos y beneficios', 'Confidencialidad', 'Voluntariedad', 'Uso de los resultados', 'Contacto', 'Firma'];
    function marcarElemento(b) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); b.classList.remove('ok', 'mal'); }
    function revisarConsentimiento(b) {
        let aciertos = 0;
        $$('[data-elemento]').forEach(x => {
            const k = +x.dataset.elemento, marcado = x.getAttribute('aria-pressed') === 'true', falta = FALTAN.includes(k);
            x.classList.remove('ok', 'mal');
            if (marcado && falta) { x.classList.add('ok'); aciertos++; }
            else if (marcado !== falta) x.classList.add('mal');
        });
        const marcados = $$('[data-elemento][aria-pressed="true"]').length;
        if (aciertos === 3 && marcados === 3) {
            retro('consentimiento', true, '¡Exacto! Faltan los riesgos y beneficios, la voluntariedad (puede negarse o retirarse sin consecuencias) y el uso de los resultados (dónde se publicarán y si serán anónimos).');
            descubrir('consentimiento', b);
        } else retro('consentimiento', false, `Llevas ${aciertos} de 3. Busca en el texto: ¿dice qué riesgos hay, si puede retirarse y qué pasará con los resultados?`);
    }

    /* =====================================================
       CONTENIDO · 3.3 Revisa el plan del equipo
       ===================================================== */
    const PROBLEMAS = [0, 1, 2];
    const CORRECCIONES = [
        '<b>Grabar sin avisar</b> viola el respeto y la Ley 1581 → pedir el consentimiento y la <b>autorización previa</b> antes de grabar (Ley 1581 de 2012 y Decreto 1377 de 2013).',
        '<b>La cédula</b> no es necesaria para estudiar el registro → <b>minimización</b>: pedir solo lo necesario.',
        '<b>Nombres en un celular sin contraseña</b> no tienen <b>seguridad</b> → usar códigos (<b>seudonimización</b>) y guardar los archivos cifrados.'
    ];
    function marcarPlan(b) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); b.classList.remove('ok', 'mal'); }
    function revisarPlan(b) {
        let aciertos = 0;
        $$('[data-plan]').forEach(x => {
            const k = +x.dataset.plan, marcado = x.getAttribute('aria-pressed') === 'true', problema = PROBLEMAS.includes(k);
            x.classList.remove('ok', 'mal');
            if (marcado && problema) { x.classList.add('ok'); aciertos++; } else if (marcado !== problema) x.classList.add('mal');
        });
        const marcados = $$('[data-plan][aria-pressed="true"]').length;
        if (aciertos === 3 && marcados === 3) {
            $('[data-correcciones]').innerHTML = CORRECCIONES.map(c => `<li>${c}</li>`).join('');
            retro('datos', true, 'Preguntar los litros sí sirve al estudio (finalidad) y los códigos S01, S02… protegen a los socios.');
            descubrir('datos', b);
        } else retro('datos', false, `Llevas ${aciertos} de 3. Pista: revisa la autorización, la minimización y la seguridad.`);
    }

    /* =====================================================
       CONTENIDO · 3.4 Ramas de la propiedad intelectual
       ===================================================== */
    const RAMAS = [
        { c: 'Rama 1', t: 'Derecho de autor', x: 'Protege obras: textos, software e imágenes. Nace con la creación, sin registro obligatorio; el registro ante la Dirección Nacional de Derecho de Autor sirve como prueba.' },
        { c: 'Rama 2', t: 'Derechos morales', x: 'Ser reconocido como autor de la obra. Son irrenunciables: aunque vendas tu software, sigues siendo su autor.' },
        { c: 'Rama 3', t: 'Derechos patrimoniales', x: 'Explotar económicamente la obra. Se pueden ceder o licenciar, por ejemplo a la cooperativa que te contrate.' },
        { c: 'Rama 4', t: 'Propiedad industrial', x: 'Patentes, marcas y diseños: protege invenciones con aplicación industrial. El programa de computador como tal no es patentable.' }
    ];
    const ramasVistas = new Set();
    function verRama(b) {
        const k = +b.dataset.rama, r = RAMAS[k];
        $$('[data-rama]').forEach(x => x.classList.toggle('activa', x === b)); b.classList.add('vista');
        $('[data-rama-capa]').textContent = r.c; $('[data-rama-titulo]').textContent = r.t; $('[data-rama-texto]').textContent = r.x;
        ramasVistas.add(k);
        if (ramasVistas.size === RAMAS.length) preguntar('autor');
    }

    /* =====================================================
       CONTENIDO · 3.5 Licencias
       ===================================================== */
    const LICENCIAS = [
        ['MIT', 'Software libre permisiva', 'Usar, modificar y vender', 'Conservar el aviso de copyright y la licencia.'],
        ['Apache 2.0', 'Software libre permisiva', 'Usar, modificar, distribuir y vender', 'Conservar los avisos e indicar los cambios.'],
        ['GPL v3', 'Software libre con copyleft', 'Usar, modificar, distribuir y vender', 'Si distribuyes una obra derivada, debe llevar la misma licencia y entregar su código fuente.'],
        ['CC BY', 'Creative Commons', 'Usar y adaptar', 'Dar crédito al autor.'],
        ['CC BY-NC-SA', 'Creative Commons', 'Usar y adaptar sin fines comerciales', 'Dar crédito y compartir con la misma licencia.']
    ];
    const licVistas = new Set();
    let ventaOk = false;
    function verLicencia(b) {
        const k = +b.dataset.licencia, [n, tipo, permite, cond] = LICENCIAS[k];
        $$('[data-licencia]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-licencia-ficha]').innerHTML = `<b>${n}</b><span class="tipo">${tipo}</span><p><b>Permite:</b> ${permite}.</p><p><b>Condición:</b> ${cond}</p>`;
        licVistas.add(k); revisarLicencias(b);
    }
    function elegirVenta(b) {
        $$('[data-venta]').forEach(x => x.classList.remove('ok', 'mal'));
        ventaOk = b.dataset.venta === 'b'; b.classList.add(ventaOk ? 'ok' : 'mal');
        retro('licencias', ventaOk, ventaOk
            ? '¡Correcto! Con GPL, el software que la incorpore y se distribuya debe publicarse con GPL y su código fuente. También puedes cobrar por él. Con MIT o Apache 2.0 podrías venderlo como software cerrado, conservando los avisos.'
            : 'Piénsalo otra vez: «gratis» no significa «sin condiciones». Revisa la condición de la GPL v3.');
        revisarLicencias(b);
    }
    function revisarLicencias(b) { if (licVistas.size === LICENCIAS.length && ventaOk) descubrir('licencias', b); }

    /* =====================================================
       ACTIVIDADES · Misión 2: declaración de uso de IA
       ===================================================== */
    const VERIFICA = /(verific|revis|contrast|consult|compar|comprob)/i;
    function declaracion() {
        const h = valor('ia_herr'), p = valor('ia_para').replace(/\.$/, ''), d = valor('ia_partes').replace(/\.$/, ''), v = valor('ia_verif').replace(/\.$/, '');
        if (!h && !p && !d && !v) return '';
        return `En la elaboración de esta propuesta se utilizó ${h || '[herramienta]'} para ${p || '[para qué]'}, en ${d || '[qué partes]'}. ${v ? v.charAt(0).toUpperCase() + v.slice(1) : '[Cómo verificaste]'}. El análisis, las decisiones metodológicas y la redacción final son responsabilidad del autor.`;
    }
    function revisarM2() {
        return [
            ['Nombraste la herramienta', palabras(valor('ia_herr')) >= 1],
            ['Explicaste para qué la usaste (al menos 8 palabras)', palabras(valor('ia_para')) >= 8],
            ['Dijiste en qué partes de la propuesta', palabras(valor('ia_partes')) >= 2],
            ['Explicaste cómo verificaste (revisé, contrasté, consulté…)', palabras(valor('ia_verif')) >= 8 && VERIFICA.test(valor('ia_verif'))],
            ['No subiste datos personales de los participantes', textos.ia_datos === true]
        ];
    }
    function pintarM2(origen) {
        $('[data-declaracion]').textContent = declaracion() || 'Llena los campos y aquí verás tu declaración.';
        const l = revisarM2(); lista(l, '[data-chequeo-m2]');
        if (l.every(([, ok]) => ok) && completarMision('m2', 'transparente', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Incluye esta declaración en tu documento de la Unidad 2.');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 8
       ===================================================== */
    const AYUDAS = ['Qué se investiga y para qué', 'Qué hará el participante y cuánto tiempo tomará', 'Qué riesgos existen y qué beneficios se esperan', 'Cómo se protegerán los datos y quién tendrá acceso',
        'Puede negarse o retirarse sin consecuencias', 'Dónde se publicarán y si serán anónimos', 'A quién acudir si tiene dudas', 'Del participante y del investigador, con la fecha'];
    function construirConsentimiento() {
        $('[data-campos-consentimiento]').innerHTML = ELEMENTOS.map((e, i) =>
            `<label class="campo"><span>${i + 1} · ${esc(e)}</span><input data-b="ci${i}" placeholder="${esc(AYUDAS[i])}"></label>`).join('');
    }
    // Nombres completos de licencias: «permite» no es MIT y «gratis» no es una licencia.
    const LICENCIA = /(^|[^a-záéíóúñ])(MIT|Apache|[AL]?GPL(\s?v?\d[\d.]*)?|BSD|MPL|ISC|EPL|OFL|PSF|Python Software Foundation|PostgreSQL Licen[cs]e|licencia (de )?PostgreSQL|Unlicense|Creative Commons|CC[ -]?(BY|0)|propietari[ao]s?|privativ[ao]s?|dominio p[uú]blico|freeware)(?![a-záéíóúñ])/i;
    function revisarBitacora() {
        const ci = ELEMENTOS.filter((_, i) => palabras(valor(`ci${i}`)) >= 3).length;
        const plan = ['d_que', 'd_cod', 'd_donde', 'd_elim'].filter(k => palabras(valor(k)) >= 2).length;
        const lics = valor('licencias').split('\n').filter(l => LICENCIA.test(l)).length;
        return [
            ['Nivel de riesgo con una justificación de al menos 20 palabras', !!valor('riesgo') && palabras(valor('riesgo_j')) >= 20],
            [`Consentimiento con los 8 elementos (llevas ${ci})`, ci === 8],
            ['Asentimiento del menor, si tus participantes son menores', textos.menores !== true || palabras(valor('asent')) >= 6],
            [`Plan de datos completo: qué, códigos, dónde y cuándo (llevas ${plan} de 4)`, plan === 4],
            ['Los datos se seudonimizan con códigos', /([A-Z]{1,3}\d{1,3}|c[oó]dig|seud[oó]nim|anonim)/i.test(valor('d_cod'))],
            ['El plan dice cuándo se eliminarán los datos', /(\d|mes|año|semestre|termin|final|conclu|cierre|entrega)/i.test(valor('d_elim'))],
            [`Al menos 2 herramientas o contenidos con el nombre de su licencia; «gratis» no es una licencia (llevas ${lics})`, lics >= 2],
            ['Integraste el documento de la Unidad 2 con las consideraciones éticas', textos.integre === true]
        ];
    }
    function pintarChequeo(origen) {
        const l = revisarBitacora(); lista(l, '[data-chequeo]');
        if (l.every(([, ok]) => ok) && completarMision('m3', 'integro', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 8 listo y Unidad 2 cerrada! En la Unidad 3 decidirás cómo estudiarás tu problema.');
    }
    function textoBitacora() {
        const ci = ELEMENTOS.map((e, i) => `  ${i + 1}. ${e}: ${valor(`ci${i}`)}`).join('\n');
        return `AVANCE 8 · CONSIDERACIONES ÉTICAS\n\nNivel de riesgo: ${valor('riesgo')}\n${valor('riesgo_j')}\n\nConsentimiento informado\n${ci}${textos.menores ? `\n  Asentimiento del menor: ${valor('asent')}` : ''}\n\nProtección de datos personales (Ley 1581 de 2012)\n  Datos que se recogerán: ${valor('d_que')}\n  Seudonimización: ${valor('d_cod')}\n  Almacenamiento: ${valor('d_donde')}\n  Eliminación: ${valor('d_elim')}\n\nLicencias\n${valor('licencias')}\n\nDeclaración de uso de IA\n${declaracion()}`;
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
        if (/^ia_/.test(el.dataset.b)) pintarM2(el); else pintarChequeo(el);
    });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué acción es un ejemplo del principio de beneficencia en un estudio de software?',
          opciones: ['Guardar las entrevistas con códigos y contraseña para que nadie identifique a los participantes', 'Pagarle a cada participante', 'Entrevistar solo a quienes tienen celular', 'Grabar sin avisar para que respondan con naturalidad'],
          correcta: 0, bien: 'Exacto: beneficencia es no hacer daño, y proteger la privacidad evita daños.', mal: 'Pista: beneficencia es minimizar riesgos y proteger la privacidad.', objetivo: 'o1' },
        { pregunta: '¿Cuáles son los tres principios del Informe Belmont?',
          opciones: ['Respeto por las personas, beneficencia y justicia', 'Legalidad, finalidad y seguridad', 'Autoría, licencia y registro', 'Transparencia, eficiencia y rapidez'],
          correcta: 0, bien: '¡Correcto!', mal: 'Pista: autonomía, no hacer daño y equidad.', objetivo: 'o1' },
        { pregunta: '¿Qué elementos debe incluir un consentimiento informado?',
          opciones: ['Propósito, procedimiento, riesgos y beneficios, confidencialidad, voluntariedad, uso de los resultados, contacto y firma', 'Solo la firma del participante', 'El nombre del investigador y la fecha', 'La cédula y el teléfono del participante'],
          correcta: 0, bien: 'Exacto: son ocho elementos, en lenguaje sencillo.', mal: 'Pista: son ocho y empiezan por el propósito.', objetivo: 'o2' },
        { pregunta: 'Según la Ley 1581 de 2012, ¿cuál de estos es un dato sensible?',
          opciones: ['El estado de salud de una persona', 'El número de litros que entrega una vereda', 'El nombre de la cooperativa', 'La fecha de una entrevista'],
          correcta: 0, bien: '¡Bien! La salud, el origen étnico o los datos biométricos son sensibles.', mal: 'Pista: los datos sensibles pueden afectar la intimidad o generar discriminación.', objetivo: 'o2' },
        { pregunta: '¿Cómo se protege el software en Colombia?',
          opciones: ['Con el derecho de autor, como una obra literaria', 'Solo con una patente', 'Con una marca registrada obligatoria', 'No tiene protección'],
          correcta: 0, bien: 'Exacto: Ley 23 de 1982 y Decreto 1360 de 1989; el programa como tal no es patentable.', mal: 'Pista: el software se trata como una obra literaria.', objetivo: 'o3' },
        { pregunta: '¿Qué diferencia hay entre una licencia MIT y una GPL?',
          opciones: ['MIT permite usar el código en software cerrado conservando el aviso; GPL exige publicar las obras derivadas con la misma licencia', 'Son iguales', 'MIT prohíbe vender el software', 'GPL no permite modificar el código'],
          correcta: 0, bien: '¡Correcto! GPL tiene copyleft; MIT es permisiva.', mal: 'Pista: una es permisiva y la otra tiene copyleft.', objetivo: 'o3' },
        { pregunta: '¿Por qué nunca debes citar una referencia sugerida por una IA sin verificarla?',
          opciones: ['Porque la IA puede inventar referencias que parecen reales', 'Porque las referencias de la IA siempre son viejas', 'Porque está prohibido usar IA', 'Porque la IA no conoce las normas APA'],
          correcta: 0, bien: 'Exacto: verifica cada referencia en las bases de datos.', mal: 'Pista: piensa en la pregunta del asesor sobre el chatbot.', objetivo: 'o4' },
        { pregunta: '¿Qué debe decir una declaración de uso de IA?',
          opciones: ['Qué herramienta usaste, para qué, en qué partes y cómo verificaste lo que produjo', 'Solo el nombre de la herramienta', 'Que la IA escribió todo el documento', 'Nada: no hace falta declararla'],
          correcta: 0, bien: '¡Bien! La transparencia es el último paso del protocolo.', mal: 'Pista: recuerda el protocolo: consulta, usa con propósito, verifica y declara.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.elige !== undefined) return elegir(b);
        if (b.dataset.elemento !== undefined) return marcarElemento(b);
        if (b.dataset.plan !== undefined) return marcarPlan(b);
        if (b.dataset.rama !== undefined) return verRama(b);
        if (b.dataset.licencia !== undefined) return verLicencia(b);
        if (b.dataset.venta !== undefined) return elegirVenta(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => ova.registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            'revisar-consentimiento': revisarConsentimiento,
            'revisar-plan': revisarPlan,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            construirConsentimiento();
            restaurarCampos();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 8. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Cerraste la Unidad 2 investigando con ética. En la Unidad 3 diseñarás cómo estudiar tu problema.' }
        }
    });
})();
