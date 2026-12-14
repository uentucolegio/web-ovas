/* =========================================================
   OVA Describing Technological Trends · Familia Idiomas
   (Inglés II, unidad 3). Migrado del formato anterior; contenido y
   actividades según la guía de aprendizaje.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-describing-technological-trends-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 170,                                       // 4 misiones (25 + 25 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['detecta', 'expresiones', 'constructor', 'tecnologias', 'errores'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos (la lectura
       de la página la hace elens.js). */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) { if (boton) boton.title = 'Tu navegador no tiene voz en inglés'; return; }
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();
    // GSAP saca de su lugar los nodos de una lámina oculta al medirlos: solo se anima lo que se ve
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };
    const marcar = (frase, exp) => frase.replace(exp, `<b class="marca">${exp}</b>`);

    /* =====================================================
       3.1 NOW OBSERVE: tocar la expresión de cambio
       (entre llaves, la expresión que cuenta)
       ===================================================== */
    const DETECTA = [
        'AI {is transforming} education and software development.',
        'More companies {are using} cloud services.',
        'Cybersecurity {is becoming more important} every year.',
        'Mobile applications {are evolving rapidly.}'
    ];
    function pintarDetecta() {
        $('[data-detecta]').innerHTML = DETECTA.map((f, i) => {
            let dentro = false;
            const ws = f.split(' ').map(w => {
                if (w.startsWith('{')) dentro = true;
                const html = `<button type="button" data-palabra-det="${dentro ? 'si' : 'no'}">${w.replace(/[{}]/g, '')}</button>`;
                if (w.includes('}')) dentro = false;
                return html;
            }).join('');
            return `<div class="frase-detecta" data-frase-det="${i}"><div class="palabras">${ws}</div><p class="explica"></p></div>`;
        }).join('');
    }
    function tocarPalabra(boton) {
        const fila = boton.closest('[data-frase-det]');
        if (fila.classList.contains('bien')) return;
        if (boton.dataset.palabraDet === 'si') {
            fila.classList.add('bien');
            $$('[data-palabra-det="si"]', fila).forEach(b => b.classList.add('ok'));
            const exp = $$('[data-palabra-det="si"]', fila).map(b => b.textContent.replace('.', '')).join(' ');
            $('.explica', fila).innerHTML = `${I('check')} «${exp}»: is / are + verbo-ing, algo que está cambiando ahora.`;
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            $('.explica', fila).innerHTML = `${I('lightbulb')} «${boton.textContent.replace('.', '')}» no muestra cambio. Busca is / are + una palabra con -ing.`;
        }
        const n = $$('[data-frase-det].bien').length;
        if (n === DETECTA.length) { retro('detecta', true, '¡Eso tienen en común! Todas describen cambios, crecimiento o nuevas direcciones en la tecnología.'); descubrir('detecta', boton); }
        else retro('detecta', true, `${n} de ${DETECTA.length} oraciones.`);
    }

    /* =====================================================
       3.2 EXPRESIONES ÚTILES (las nueve de la guía)
       ===================================================== */
    const EXPRESIONES = [
        { e: 'is growing', es: 'está creciendo', f: 'Cybersecurity is growing because digital threats are increasing.' },
        { e: 'is increasing', es: 'está aumentando', f: 'The use of mobile applications is increasing.' },
        { e: 'is changing', es: 'está cambiando', f: 'Cloud computing is changing the way companies store information.' },
        { e: 'is becoming more common', es: 'se está volviendo más común', f: 'Artificial intelligence is becoming more common in software development.' },
        { e: 'is evolving rapidly', es: 'está evolucionando rápidamente', f: 'Web development is evolving rapidly due to user needs.' },
        { e: 'more people are using', es: 'más personas están usando', f: 'More people are using mobile banking apps.' },
        { e: 'more companies are adopting', es: 'más empresas están adoptando', f: 'More companies are adopting cloud services.' },
        { e: 'is playing an important role', es: 'está cumpliendo un papel importante', f: 'Remote collaboration is playing an important role in programming teams.' },
        { e: 'is transforming the way we work', es: 'está transformando la forma en que trabajamos', f: 'AI is transforming the way we work.' }
    ];
    const expr = { i: -1, vistas: new Set() };
    function pintarExpresiones() {
        $('[data-expresiones]').innerHTML = EXPRESIONES.map((x, i) => `<button type="button" data-expr="${i}" aria-pressed="${i === expr.i}">${x.e}</button>`).join('');
        if (expr.i < 0) { $('[data-expr-ejemplo]').innerHTML = marcar('Technology is changing very fast.', 'is changing'); return; }
        const x = EXPRESIONES[expr.i];
        const enFrase = x.f.toLowerCase().includes(x.e) ? x.f.slice(0, x.f.toLowerCase().indexOf(x.e)) + `<b class="marca">${x.f.substr(x.f.toLowerCase().indexOf(x.e), x.e.length)}</b>` + x.f.slice(x.f.toLowerCase().indexOf(x.e) + x.e.length) : x.f;
        $('[data-expr-ejemplo]').innerHTML = enFrase;
        $('[data-expr-es]').textContent = `${x.e} → ${x.es}`;
        $('[data-expr-cuenta]').textContent = `${expr.vistas.size} de ${EXPRESIONES.length} expresiones exploradas.`;
    }
    function elegirExpresion(boton) {
        expr.i = +boton.dataset.expr; expr.vistas.add(expr.i);
        pintarExpresiones();
        voz.hablar(EXPRESIONES[expr.i].f, null);
        animar('[data-expr-ejemplo] .marca', { scale: 1.4 }, { scale: 1, duration: .4, ease: 'back.out(2.5)' });
        if (expr.vistas.size >= 5) descubrir('expresiones', $('[data-expr-es]'));
    }

    /* =====================================================
       3.3 CONSTRUCTOR: sujeto + is/are + verbo-ing
       ===================================================== */
    const SUJETOS = [
        { s: 'Artificial intelligence', pl: false }, { s: 'Cloud computing', pl: false }, { s: 'Automation', pl: false },
        { s: 'More companies', pl: true }, { s: 'Mobile applications', pl: true }, { s: 'Digital platforms', pl: true }
    ];
    const CAMBIOS = ['growing quickly', 'becoming more common', 'changing the way we work', 'evolving rapidly', 'playing an important role'];
    const cons = { s: 0, c: 0, vistos: new Set() };
    function pintarConstructor(animarlo) {
        $('[data-sujetos]').innerHTML = SUJETOS.map((x, i) => `<button type="button" data-suj="${i}" aria-pressed="${i === cons.s}">${x.s} <small>${x.pl ? 'plural' : 'singular'}</small></button>`).join('');
        $('[data-cambios]').innerHTML = CAMBIOS.map((c, i) => `<button type="button" data-cambio="${i}" aria-pressed="${i === cons.c}">${c}</button>`).join('');
        const x = SUJETOS[cons.s], be = x.pl ? 'are' : 'is';
        const [v, ...resto] = CAMBIOS[cons.c].split(' ');
        $('[data-tendencia]').innerHTML = `<span class="palabra">${x.s}</span><span class="palabra aux" data-be>${be}</span><span class="palabra verbo-base">${v}</span><span class="palabra">${resto.join(' ')}.</span>`;
        $('[data-regla-be]').textContent = x.pl ? `«${x.s}» es plural → are` : `«${x.s}» es singular → is`;
        if (!animarlo) return;
        animar('[data-be]', { scale: 1.6 }, { scale: 1, duration: .45, ease: 'back.out(2.5)' });
        cons.vistos.add(x.pl ? 'pl' : 'sg');
        if (cons.vistos.size === 2) descubrir('constructor', $('[data-regla-be]'));
    }
    const fraseTendencia = () => `${SUJETOS[cons.s].s} ${SUJETOS[cons.s].pl ? 'are' : 'is'} ${CAMBIOS[cons.c]}.`;

    /* =====================================================
       3.4 CINCO TECNOLOGÍAS (la imagen del ejercicio 3 de la guía)
       ===================================================== */
    const TECNOLOGIAS = [
        { n: 'Artificial intelligence', ico: 'bot', f: 'Artificial intelligence is becoming more common in software development.', es: 'La IA se está volviendo más común en el desarrollo de software.' },
        { n: 'Cloud computing', ico: 'cloud', f: 'Cloud computing is changing the way companies store information.', es: 'La nube está cambiando la forma en que las empresas guardan información.' },
        { n: 'Cybersecurity', ico: 'shield-check', f: 'Cybersecurity is growing because digital threats are increasing.', es: 'La ciberseguridad crece porque las amenazas digitales aumentan.' },
        { n: 'Mobile applications', ico: 'smartphone', f: 'Mobile applications are evolving rapidly.', es: 'Las aplicaciones móviles evolucionan rápidamente.' },
        { n: 'Automation', ico: 'cog', f: 'Automation is improving industrial processes.', es: 'La automatización está mejorando los procesos industriales.' }
    ];
    const vistasTec = new Set();
    function pintarTecnologias() {
        $('[data-tecnologias]').innerHTML = TECNOLOGIAS.map((t, i) => `<button type="button" class="tec" data-tec="${i}" aria-expanded="false">
            <span class="tec-icono">${I(t.ico)}</span><b>${t.n}</b><span class="tec-toca">Toca para ver la tendencia</span><span class="tec-frase">${t.f}</span><span class="traduccion">${t.es}</span></button>`).join('');
    }
    function elegirTecnologia(boton) {
        const t = TECNOLOGIAS[+boton.dataset.tec];
        boton.setAttribute('aria-expanded', 'true');
        voz.hablar(t.f, boton);
        animar($('.tec-frase', boton), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
        vistasTec.add(boton.dataset.tec);
        if (vistasTec.size === TECNOLOGIAS.length) { retro('tecnologias', true, '¡Las cinco! Fíjate: singular con is, plural (applications) con are.'); descubrir('tecnologias', boton); }
        else retro('tecnologias', true, `${vistasTec.size} de ${TECNOLOGIAS.length} tecnologías.`);
    }

    /* =====================================================
       3.5 ¿BIEN ESCRITA?
       ===================================================== */
    const ERRORES = [
        { t: 'More companies are using remote tools.', r: 0, exp: 'Correcta: plural + are + using.' },
        { t: 'More companies using remote tools.', r: 1, exp: 'Falta el verbo to be: More companies are using…' },
        { t: 'More companies is using remote tools.', r: 1, exp: '«companies» es plural: va con are.' },
        { t: 'More companies are use remote tools.', r: 1, exp: 'Después de are va el verbo con -ing: are using.' },
        { t: 'Technology is changing very fast.', r: 0, exp: 'Correcta: singular + is + changing.' }
    ];
    function pintarErrores() {
        $('[data-errores]').innerHTML = ERRORES.map((d, i) => `<div class="fila-ej" data-fila-err="${i}"><span>${d.t}</span><div>
            <button type="button" data-err="0">${I('check')} Bien</button><button type="button" data-err="1">${I('ban')} Mal</button></div></div>`).join('');
    }
    function elegirError(boton) {
        const fila = boton.closest('[data-fila-err]'), d = ERRORES[+fila.dataset.filaErr];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.err === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Revisa las dos piezas: ¿hay is / are, concuerda con el sujeto y el verbo lleva -ing?`;
        const n = $$('[data-errores] .fila-ej.bien').length;
        if (n === ERRORES.length) { retro('errores', true, '¡Ojo de editor! is / are + verbo-ing, y el verbo to be concuerda con el sujeto.'); descubrir('errores', boton); }
        else retro('errores', ok, `${n} de ${ERRORES.length} bien.`);
    }

    /* =====================================================
       MISIÓN 3: una oración por tecnología (Exercise 3 de la guía)
       ===================================================== */
    const claveTec = 'ova-describing-technological-trends-m3';
    // is / are (o 's / 're) + adverbio opcional + verbo-ing
    const TENDENCIA = /\b(is|are|'s|'re)( [a-z]+ly)? (?!thing\b|something\b|nothing\b|anything\b|everything\b)[a-z]{2,}ing\b/;
    function pintarPorTecnologia() {
        let guardados = [];
        try { guardados = JSON.parse(localStorage.getItem(claveTec) || '[]'); } catch { /* sin almacenamiento */ }
        $('[data-por-tecnologia]').innerHTML = TECNOLOGIAS.map((t, i) => `<div class="tec-linea entra" data-tec-linea="${i}">
            <span class="tec-etiqueta">${I(t.ico)} ${t.n}</span>
            <input type="text" data-tec-input="${i}" autocomplete="off" spellcheck="false" aria-label="Tendencia de ${t.n}" placeholder="${t.n} is …" value="${(guardados[i] || '').replace(/"/g, '&quot;')}">
            <p class="explica"></p></div>`).join('');
        if (estado.misiones.m3) retro('m3', true, 'Misión completada.');
    }
    function revisarTecnologias(boton) {
        let bien = 0;
        TECNOLOGIAS.forEach((t, i) => {
            const caja = $(`[data-tec-linea="${i}"]`), v = normalizar($(`[data-tec-input="${i}"]`, caja).value);
            const palabras = (v.match(/[a-z']+/g) || []).length;
            let pista = '';
            if (!v) pista = 'Escribe una oración.';
            else if (palabras < 4) pista = 'Escribe una oración completa (sujeto + is / are + verbo-ing + complemento).';
            else if (!TENDENCIA.test(v)) pista = /\b(is|are)\b/.test(v) ? 'Después de is / are va un verbo con -ing (growing, changing, becoming…).' : 'Falta is / are + verbo-ing para mostrar el cambio.';
            else if (/^(more [a-z]+|[a-z]+ applications|[a-z]+s) is\b/.test(v) && !/^(cybersecurity|analysis|business)/.test(v)) pista = 'El sujeto es plural: usa are.';
            const ok = !pista;
            caja.classList.toggle('bien', ok); caja.classList.toggle('mal', !ok);
            $('.explica', caja).innerHTML = ok ? `${I('check')} Describe una tendencia.` : `${I('lightbulb')} ${pista}`;
            if (ok) bien++;
        });
        if (bien === TECNOLOGIAS.length) {
            const nueva = completarMision('m3', 'analista', 30, boton);
            retro('m3', true, nueva ? '¡Cinco tendencias bien descritas!' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m3', false, `${bien} de ${TECNOLOGIAS.length} bien. Corrige las que están en rojo.`);
    }
    function guardarTecnologias() {
        try { localStorage.setItem(claveTec, JSON.stringify(TECNOLOGIAS.map((_, i) => $(`[data-tec-input="${i}"]`).value))); } catch { /* sin almacenamiento */ }
    }

    /* =====================================================
       MISIÓN 4: texto de 4 a 5 líneas (Actividad 4 de la guía)
       ===================================================== */
    const claveTexto = 'ova-describing-technological-trends-texto-m4';
    const EXPR_TEXTO = {
        growing: /\b(is|are) growing\b/, increasing: /\b(is|are) increasing\b/, changing: /\b(is|are) changing\b/,
        becoming: /\b(is|are) becoming (more|less|very)?\s?[a-z]+/, evolving: /\b(is|are) evolving\b/,
        using: /\bmore [a-z]+ are using\b/, adopting: /\bmore [a-z]+ are adopting\b/,
        role: /\bplaying an? (important|key|big|major) role\b/, transforming: /\b(is|are) transforming\b/, improving: /\b(is|are) improving\b/
    };
    const TECNO = /\b(ai|artificial intelligence|cloud|cybersecurity|security|mobile|apps?|applications?|automation|data|web|software|programming|developers?|technology|digital|platforms?|tools?|internet|devices?)\b/;
    const PLANTILLA = ['Today, technology is …', 'More companies are …', 'One important trend is …', 'This is changing …', 'In the future, this trend may …'].join('\n');
    function medirM4(texto) {
        const ls = texto.split(/\n/).map(l => normalizar(l)).filter(l => /[a-z]{2,}\s+[a-z]{2,}/.test(l) && !/…/.test(l));
        const todo = ls.join('\n');
        const usadas = Object.keys(EXPR_TEXTO).filter(k => EXPR_TEXTO[k].test(todo)).length;
        const tec = TECNO.test(todo) ? 1 : 0;
        return [
            { req: 'lineas', n: ls.length, etiqueta: String(ls.length), ok: ls.length >= 4 && ls.length <= 5, txt: ls.length > 5 ? 'dejar máximo 5 líneas' : `${Math.max(4 - ls.length, 0)} línea(s) más` },
            { req: 'expresiones', n: usadas, meta: 4, ok: usadas >= 4, txt: 'expresión(es) de tendencia (is growing, is changing, more companies are adopting…)' },
            { req: 'tecnologia', n: tec, meta: 1, ok: tec >= 1, txt: 'tecnología (AI, cloud, cybersecurity, web…)' }
        ];
    }
    function pintarControl() {
        medirM4($('[data-texto="m4"]').value).forEach(c => {
            const li = $(`[data-control="m4"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || `${Math.min(c.n, c.meta)}/${c.meta}`;
        });
    }
    function revisarTexto(boton) {
        const faltan = medirM4($('[data-texto="m4"]').value).filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m4', 'cronista', 40, boton);
            retro('m4', true, nueva ? '¡Texto claro sobre las tendencias! Cópialo y entrégalo por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else retro('m4', false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '.');
    }
    function copiarTexto(boton) {
        const area = $('[data-texto="m4"]'), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select()); else area.select();
    }
    function usarPlantilla() {
        const area = $('[data-texto="m4"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + PLANTILLA : PLANTILLA;
        guardarTexto(); area.focus();
    }
    function guardarTexto() { try { localStorage.setItem(claveTexto, $('[data-texto="m4"]').value); } catch { /* sin almacenamiento */ } pintarControl(); }
    function cargar() {
        try { $('[data-texto="m4"]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m4) retro('m4', true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
    }
    document.addEventListener('input', e => {
        if (e.target.matches('[data-texto="m4"]')) guardarTexto();
        else if (e.target.matches('[data-tec-input]')) guardarTecnologias();
    });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas de la guía (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál oración describe mejor una tendencia tecnológica?', opciones: ['The laptop is on the table.', 'Artificial intelligence is becoming more common.', 'Open the application.', 'The student writes a paragraph.'], correcta: 1,
            bien: 'Correcto: describe un cambio en la tecnología.', mal: 'Una tendencia describe un cambio o un crecimiento.', objetivo: 'o1' },
        { pregunta: '¿Qué expresión indica crecimiento o avance?', opciones: ['is growing', 'open the browser', 'write the code', 'close the file'], correcta: 0,
            bien: 'Correcto: is growing = está creciendo.', mal: 'Las otras son instrucciones, no cambios.', objetivo: 'o1' },
        { pregunta: 'Completa correctamente la oración: Cloud computing is __________ the way companies manage data.', opciones: ['changing', 'open', 'fixing', 'closing'], correcta: 0,
            bien: 'Correcto: is changing the way… = está cambiando la forma…', mal: 'Recuerda la expresión «is changing the way…».', objetivo: 'o1' },
        { pregunta: '¿Cuál de las siguientes tecnologías suele mencionarse como tendencia actual?', opciones: ['Printed notebook', 'Artificial intelligence', 'Pencil case', 'Blackboard marker'], correcta: 1,
            bien: 'Correcto: la IA es una de las tendencias principales.', mal: 'Piensa en las cinco tendencias del contenido.', objetivo: 'o1' },
        { pregunta: '¿Qué opción está mejor escrita para expresar una tendencia?', opciones: ['More companies are using remote tools.', 'More companies using remote tools.', 'More companies is using remote tools.', 'More companies are use remote tools.'], correcta: 0,
            bien: 'Correcto: plural + are + verbo-ing.', mal: 'Necesitas are (plural) y el verbo con -ing.', objetivo: 'o1' },
        { pregunta: '¿Cuál oración habla sobre cambio tecnológico?', opciones: ['My phone is blue.', 'Cybersecurity is becoming more important.', 'The teacher enters the room.', 'The keyboard is black.'], correcta: 1,
            bien: 'Correcto: is becoming more important describe un cambio.', mal: 'Busca la oración con is + verbo-ing que muestra cambio.', objetivo: 'o1' },
        { pregunta: 'La expresión «is evolving rapidly» significa:', opciones: ['se usa lentamente', 'está fallando ahora', 'está evolucionando rápidamente', 'se instaló ayer'], correcta: 2,
            bien: 'Correcto.', mal: 'evolving = evolucionando; rapidly = rápidamente.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve describir tendencias tecnológicas?', opciones: ['Para saludar a una persona', 'Para organizar un salón', 'Para comunicar cambios y avances en la tecnología', 'Para contar objetos escolares'], correcta: 2,
            bien: 'Correcto.', mal: 'Piensa en la lámina «¿Para qué sirve?».', objetivo: 'o1' },
        { pregunta: 'Completa correctamente: More developers are __________ cloud services in their projects.', opciones: ['using', 'uses', 'use', 'used'], correcta: 0,
            bien: 'Correcto: are + using.', mal: 'Después de are va el verbo con -ing.', objetivo: 'o1' },
        { pregunta: '¿Cuál opción expresa mejor una observación sobre el presente tecnológico?', opciones: ['Automation is growing in many industries.', 'Automation yesterday industry.', 'Automation grow in many industries yesterday.', 'Automation are growing many industry.'], correcta: 0,
            bien: 'Correcto: singular + is + growing.', mal: 'Automation es singular: is growing.', objetivo: 'o1' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.palabraDet) return tocarPalabra(b);
        if (b.dataset.expr !== undefined) return elegirExpresion(b);
        if (b.hasAttribute('data-oir-expr')) return voz.hablar(expr.i < 0 ? 'Technology is changing very fast.' : EXPRESIONES[expr.i].f, b);
        if (b.dataset.suj !== undefined) { cons.s = +b.dataset.suj; return pintarConstructor(true); }
        if (b.dataset.cambio !== undefined) { cons.c = +b.dataset.cambio; pintarConstructor(true); return voz.hablar(fraseTendencia(), null); }
        if (b.dataset.tec !== undefined) return elegirTecnologia(b);
        if (b.dataset.err !== undefined) return elegirError(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            tecnologias: slide => registrar(gsap.fromTo($$('.tec', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .1, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }))
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto, plantilla: usarPlantilla, 'revisar-tecnologias': revisarTecnologias },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => { pintarDetecta(); pintarExpresiones(); pintarConstructor(false); pintarTecnologias(); pintarErrores(); pintarPorTecnologia(); cargar(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya describes tendencias tecnológicas en inglés.' }
        }
    });
})();
