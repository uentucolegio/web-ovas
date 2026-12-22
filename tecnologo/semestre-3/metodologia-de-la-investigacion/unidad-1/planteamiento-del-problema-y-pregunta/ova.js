/* =========================================================
   OVA Planteamiento del problema y pregunta de investigación · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, la misión 1 (por casos)
   y la evaluación. Aquí va solo lo propio de este OVA: los seis
   descubrimientos, la misión 2 (rescatar la pregunta) y la misión 3
   (Avance 3 de la bitácora).
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-planteamiento-del-problema-y-pregunta-v1',
        xpMax: 160,                                // misiones 20 + 30 + 50 y 6 descubrimientos de 10
        descubrimientos: ['xy', 'porques', 'arbol', 'datos', 'embudo', 'pregunta'],
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* ---------- Lo que escribe el estudiante se guarda en este navegador ---------- */
    const CLAVE_TEXTOS = 'ova-planteamiento-del-problema-y-pregunta-textos';
    const textos = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_TEXTOS)) || {}; } catch { return {}; } })();
    const guardarTextos = () => { try { localStorage.setItem(CLAVE_TEXTOS, JSON.stringify(textos)); } catch { /* sin almacenamiento */ } };
    const palabras = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const valor = k => String(textos[k] || '').trim();
    // \b no sirve con letras con tilde (qué, cómo): el fin de palabra se marca con un espacio o el final.
    // Acepta una preposición antes del interrogativo («¿Con qué…?», «¿A quiénes…?») y un contexto antes de la pregunta («En Lorica, ¿qué…?»).
    const ABIERTA = /^¿?\s*((a|ante|bajo|con|contra|de|desde|durante|en|entre|hacia|hasta|para|por|seg[uú]n|sin|sobre|tras)\s+)?(qu[eé]|c[oó]mo|cu[aá]nt[oa]s?|cu[aá]l(es)?|cu[aá]ndo|qui[eé]n(es)?|a?d[oó]nde)(?=[\s,]|$)/i;
    const esAbierta = s => ABIERTA.test(s.slice(Math.max(0, s.indexOf('¿')))) && /\?\s*$/.test(s);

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
        xy: { p: '¿cuál de estas frases describe un problema y no una solución?',
            o: ['«Nos hace falta una app de pedidos»', '«Se pierden pedidos porque se anotan en hojas sueltas»', '«Hay que comprar un computador»'], ok: 1,
            bien: '¡Exacto! Dice qué pasa hoy y por qué. Las otras dos ya proponen qué hacer.', mal: 'Pista: descarta las frases que dicen qué comprar o qué crear.' },
        porques: { p: '¿por qué la última respuesta es la causa raíz?',
            o: ['Porque es la número cinco', 'Porque dice quién tiene la culpa', 'Porque se puede actuar sobre ella para que el problema no se repita'], ok: 2,
            bien: '¡Exacto! No importa el número: importa llegar a una causa que se pueda corregir.', mal: 'Pista: cinco es solo una guía, y la técnica no busca culpables.' },
        pregunta: { p: '«¿Qué factores causan demoras en los pedidos durante 2027?» ¿Qué le falta?',
            o: ['El contexto: dónde ocurre', 'El fenómeno: qué se estudia', 'El tiempo: cuándo'], ok: 0,
            bien: '¡Exacto! Dice qué se estudia y cuándo, pero no en qué negocio o lugar.', mal: 'Pista: busca en la pregunta el qué, el dónde y el cuándo.' }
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
       CONTENIDO · 3.1 El problema XY (historia por pasos)
       ===================================================== */
    let pasoHistoria = 0;
    function avanzarHistoria(b) {
        const pasos = $$('[data-paso]');
        if (pasoHistoria >= pasos.length - 1) { pasoHistoria = 0; pasos.forEach((p, i) => { p.hidden = i > 0; }); }
        else {
            pasoHistoria++;
            const p = pasos[pasoHistoria]; p.hidden = false;
            registrar(gsap.fromTo(p, { y: -40, rotation: -6, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .5, ease: 'back.out(1.6)', clearProps: 'transform' }));
            if (pasoHistoria === pasos.length - 1) preguntar('xy');
        }
        $('[data-historia-cuenta]').textContent = `Paso ${pasoHistoria + 1} de ${pasos.length}`;
        b.innerHTML = pasoHistoria === pasos.length - 1 ? `${I('rotate-ccw')} Ver de nuevo` : `${I('play')} Siguiente paso`;
    }

    /* =====================================================
       CONTENIDO · 3.2 Los 5 porqués
       ===================================================== */
    const PORQUES = [
        'Los productos se quedan en la estantería más tiempo del que duran.',
        'Se venden primero los nuevos y los viejos quedan atrás.',
        'Al surtir, los productos nuevos se ponen adelante.',
        'Nadie registra la fecha de entrada ni la de vencimiento.',
        'Las fechas de los productos se llevan de memoria y nadie las revisa.'
    ];
    function siguientePorque(b) {
        const lista = $('[data-porques]');
        const n = lista.children.length - 1;
        if (n >= PORQUES.length) {                    // reiniciar
            [...lista.children].slice(1).forEach(li => li.remove());
            $('[data-porques-cuenta]').textContent = '0 de 5 porqués';
            b.innerHTML = `${I('circle-help')} ¿Por qué?`;
            return;
        }
        const li = document.createElement('li');
        li.innerHTML = `<b>¿Por qué? ${n + 1}</b> ${PORQUES[n]}`;
        if (n === PORQUES.length - 1) { li.classList.add('raiz'); li.innerHTML += ` <em>${I('flag')} Causa raíz: aquí el software sí podría ayudar.</em>`; }
        lista.appendChild(li);
        registrar(gsap.fromTo(li, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: .4 }));
        $('[data-porques-cuenta]').textContent = `${n + 1} de 5 porqués`;
        if (n === PORQUES.length - 1) { preguntar('porques'); b.innerHTML = `${I('rotate-ccw')} Empezar de nuevo`; }
    }

    /* =====================================================
       CONTENIDO · 3.3 Arma el árbol
       ===================================================== */
    function ubicarTarjeta(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.arbol === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            const chip = document.createElement('span');
            chip.className = 'nota-adh pequena ' + (b.dataset.arbol === 'c' ? 'n3' : 'n2');
            chip.textContent = $('p', caso).textContent;
            $(`[data-zona="${b.dataset.arbol}"]`).appendChild(chip);
            registrar(gsap.fromTo(chip, { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(1.8)' }));
            retro('arbol', true, b.dataset.arbol === 'c' ? '¡Bien! Es una causa: explica por qué ocurre el problema.' : '¡Bien! Es un efecto: es una consecuencia del problema.');
        } else {
            b.classList.add('mal');
            retro('arbol', false, 'Pista: pregúntate si eso hace que se venzan los productos (causa) o si pasa porque se vencen (efecto).');
        }
        const todos = $$('[data-tarjetas-arbol] .m3-caso');
        if (todos.every(c => c.classList.contains('resuelto'))) { descubrir('arbol', b); retro('arbol', true, '¡Árbol completo! Lee de abajo hacia arriba: «porque… entonces…».'); }
    }

    /* =====================================================
       CONTENIDO · 3.4 ¿Dónde consigo los datos?
       ===================================================== */
    const POR_QUE_FUENTE = {
        a: '¡Bien! La tienda ya lo tiene anotado en facturas o en el cuaderno de compras.',
        b: '¡Bien! Eso se descubre mirando y anotando lo que pasa al surtir.',
        c: '¡Bien! Las cifras de población por municipio están en TerriData o en el DANE.'
    };
    function clasificarFuente(b) {
        const caso = b.closest('.m3-caso'); if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        if (b.dataset.tipo === caso.dataset.correcta) { b.classList.add('ok'); caso.classList.add('resuelto'); retro('clasifica', true, POR_QUE_FUENTE[b.dataset.tipo]); }
        else { b.classList.add('mal'); retro('clasifica', false, 'Pista: ¿ese dato ya está anotado, hay que observarlo o lo publica una entidad oficial?'); }
        const grupo = $('[data-clasifica]');
        if ($$('.m3-caso.resuelto', grupo).length === $$('.m3-caso', grupo).length) descubrir('datos', b);
    }

    /* =====================================================
       CONTENIDO · 3.5 La descripción en embudo
       ===================================================== */
    let siguienteBloque = 1;
    function ponerBloque(b) {
        if (b.disabled) return;
        if (+b.dataset.orden === siguienteBloque) {
            b.disabled = true; b.classList.add('usado');
            const li = $(`[data-embudo] [data-nivel="${siguienteBloque}"]`);
            li.insertAdjacentHTML('beforeend', `<p>${b.textContent}</p>`); li.classList.add('lleno');
            registrar(gsap.fromTo(li, { scale: 1.05 }, { scale: 1, duration: .35 }));
            siguienteBloque++;
            if (siguienteBloque > 5) { descubrir('embudo', b); retro('embudo', true, '¡Embudo completo! Así se lee una descripción: del contexto general hasta lo que aún no se sabe.'); }
            else retro('embudo', true, `¡Bien! Ahora busca el bloque de «${$(`[data-embudo] [data-nivel="${siguienteBloque}"] span`).textContent.toLowerCase()}».`);
        } else {
            retro('embudo', false, `Ese bloque va más adelante. Busca el de «${$(`[data-embudo] [data-nivel="${siguienteBloque}"] span`).textContent.toLowerCase()}».`);
            registrar(gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }));
        }
    }

    /* =====================================================
       CONTENIDO · 3.6 De pregunta vaga a pregunta precisa
       ===================================================== */
    const MEJORAS = [
        { capa: '+ Fenómeno: ¿qué se estudia?', t: '¿Cómo reducir los productos vencidos?' },
        { capa: '+ Contexto: ¿dónde y en qué?', t: '¿Qué factores del manejo del inventario generan productos vencidos en la tienda El Progreso de Lorica?' },
        { capa: '+ Tiempo: ¿cuándo? · Pregunta de investigación', t: '¿Qué factores del manejo del inventario generan productos vencidos en la tienda El Progreso de Lorica durante el primer semestre de 2027?' }
    ];
    let mejora = 0;
    function mejorarPregunta(b) {
        if (mejora >= MEJORAS.length) {
            mejora = 0; $('[data-preg-capa]').textContent = 'Pregunta vaga'; $('[data-preg-texto]').textContent = '¿Cómo mejorar la tienda?';
            $('[data-preg-cuenta]').textContent = '0 de 3 mejoras'; b.innerHTML = `${I('sparkles')} Mejorar`; return;
        }
        const m = MEJORAS[mejora++];
        $('[data-preg-capa]').textContent = m.capa;
        const p = $('[data-preg-texto]'); p.textContent = m.t;
        registrar(gsap.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 }));
        $('[data-preg-cuenta]').textContent = `${mejora} de 3 mejoras`;
        if (mejora === MEJORAS.length) { preguntar('pregunta'); b.innerHTML = `${I('rotate-ccw')} Ver de nuevo`; }
    }

    /* =====================================================
       ACTIVIDADES · Misión 2: rescata la pregunta
       ===================================================== */
    const INCUMPLE = new Set(['clara', 'abierta', 'solucion']);
    function criteriosBien() {
        return $$('[data-crit]').every(c => (c.getAttribute('aria-pressed') === 'true') === INCUMPLE.has(c.dataset.crit));
    }
    function comprobarCriterios(b) {
        $$('[data-crit]').forEach(c => {
            const bien = (c.getAttribute('aria-pressed') === 'true') === INCUMPLE.has(c.dataset.crit);
            c.classList.toggle('ok', bien); c.classList.toggle('mal', !bien);
        });
        textos.m2_criterios = criteriosBien(); guardarTextos();
        retro('m2', textos.m2_criterios, textos.m2_criterios
            ? '¡Exacto! No es clara («buena idea» es ambiguo), no es abierta (se responde sí o no) y parte de la solución (la app). Ahora reescríbela.'
            : 'Revisa los marcados en rojo. Pista: son tres los criterios que incumple.');
        pintarM2(b);
    }
    function revisarM2() {
        const q = valor('m2_pregunta');
        return [
            ['Identificaste los tres criterios que incumple', textos.m2_criterios === true],
            ['Tu pregunta es abierta (empieza por qué, cómo, cuáles, con qué frecuencia…)', esAbierta(q)],
            ['Menciona el contexto: la cooperativa', /cooperativa/i.test(q)],
            ['Indica el tiempo (un año, un semestre…)', /(20\d\d|durante|semestre|año|mes)/i.test(q)],
            ['Es precisa (12 palabras o más) y no parte de la solución', palabras(q) >= 12 && !/buena idea|hacer una (app|aplicaci)/i.test(q)]
        ];
    }
    function pintarM2(origen) {
        const lista = revisarM2();
        $('[data-chequeo-m2]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m2', 'rescatista', 30, origen || $('[data-chequeo-m2]')))
            retro('m2', true, '¡Misión completada! Un modelo posible: «¿Qué factores del proceso de registro del acopio generan errores en los pagos a los socios de la Cooperativa Lechera del Sinú durante 2027?»');
    }

    /* =====================================================
       ACTIVIDADES · Misión 3: Avance 3 de la bitácora
       ===================================================== */
    // Detecta en toda la frase la falta de una solución: «No tenemos una app», «La cooperativa no cuenta con un sistema»…
    const SOLUCION = '(ning[uú]n[a]?\\s+|un[a]?\\s+)?(apps?|aplicaci[oó]n(es)?|software|sistemas?|p[aá]ginas?|plataformas?|programas?|sitios?\\s+web)(?=[\\s,.;:]|$)';
    const FALTA_DE = new RegExp('^\\s*(la\\s+)?(falta|ausencia|carencia)\\s+de(?=\\s)'
        + '|(^|\\s)(falta|ausencia|carencia)\\s+de\\s+' + SOLUCION
        + '|(^|\\s)no\\s+(hay|existen?|tienen?|tenemos|cuentan?\\s+con|contamos\\s+con|disponen?\\s+de|disponemos\\s+de)\\s+' + SOLUCION
        + '|(^|\\s)(faltan?|necesitan?|necesitamos|requieren?|requerimos)\\s+' + SOLUCION, 'i');
    function revisarBitacora() {
        const desc = palabras(valor('descripcion'));
        const especificas = ['pe1', 'pe2', 'pe3', 'pe4'].filter(k => palabras(valor(k)) >= 4).length;
        return [
            ['Árbol: problema central, 3 causas y 3 efectos', ['problema', 'c1', 'c2', 'c3', 'e1', 'e2', 'e3'].every(k => palabras(valor(k)) >= 3)],
            ['El problema no es la falta de una solución (una app, un sistema…)', !!valor('problema') && !FALTA_DE.test(valor('problema'))],
            ['Marcaste al menos una causa que atendería el software', ['sw1', 'sw2', 'sw3'].some(k => textos[k] === true)],
            ['Dos datos con cifra y su fuente', [1, 2].every(i => /\d/.test(valor('dato' + i)) && palabras(valor('fuente' + i)) >= 2)],
            [`Descripción entre 300 y 500 palabras (llevas ${desc})`, desc >= 300 && desc <= 500],
            ['Delimitación en las 4 dimensiones', ['d_esp', 'd_tem', 'd_pob', 'd_tema'].every(k => palabras(valor(k)) >= 2)],
            ['Pregunta general abierta (¿Qué…?, ¿Cómo…?, ¿Con qué frecuencia…?, ¿A quiénes…?), con signos de interrogación', esAbierta(valor('pg'))],
            [`Entre 2 y 4 preguntas específicas (llevas ${especificas})`, especificas >= 2 && especificas <= 4]
        ];
    }
    function pintarChequeo(origen) {
        const n = palabras(valor('descripcion'));
        $('[data-contador]').textContent = `${n} palabras · meta: entre 300 y 500`;
        $('[data-contador]').classList.toggle('ok', n >= 300 && n <= 500);
        const lista = revisarBitacora();
        $('[data-chequeo]').innerHTML = lista.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${I(ok ? 'circle-check' : 'minus')} ${t}</li>`).join('');
        if (lista.every(([, ok]) => ok) && completarMision('m3', 'planteador', 50, origen || $('[data-chequeo]')))
            retro('m3', true, '¡Avance 3 listo! Es la primera parte del documento de la Unidad 1. Cópialo y entrégalo.');
    }
    function textoBitacora() {
        const sw = i => (textos['sw' + i] ? ' (la atendería el software)' : '');
        const esp = ['pe1', 'pe2', 'pe3', 'pe4'].map(valor).filter(Boolean).map((p, i) => `  ${i + 1}. ${p}`).join('\n');
        return `AVANCE 3 · PLANTEAMIENTO DEL PROBLEMA\n\nÁrbol de problemas\nEfectos: ${valor('e1')} | ${valor('e2')} | ${valor('e3')}\nProblema central: ${valor('problema')}\nCausas:\n  - ${valor('c1')}${sw(1)}\n  - ${valor('c2')}${sw(2)}\n  - ${valor('c3')}${sw(3)}\n\nDatos\n  - ${valor('dato1')} (fuente: ${valor('fuente1')})\n  - ${valor('dato2')} (fuente: ${valor('fuente2')})\n\nDescripción del problema\n${valor('descripcion')}\n\nDelimitación\n  Espacial: ${valor('d_esp')}\n  Temporal: ${valor('d_tem')}\n  Poblacional: ${valor('d_pob')}\n  Temática: ${valor('d_tema')}\n\nPregunta general: ${valor('pg')}\nPreguntas específicas:\n${esp}`;
    }

    function restaurarCampos() {
        $$('[data-b]').forEach(el => {
            const v = textos[el.dataset.b];
            if (el.type === 'checkbox') el.checked = v === true; else if (v !== undefined) el.value = v;
        });
        $$('[data-crit]').forEach(c => c.setAttribute('aria-pressed', String(!!(textos.m2_marcas || {})[c.dataset.crit])));
    }
    document.addEventListener('input', e => {
        const el = e.target;
        if (!el.matches('[data-b]')) return;
        textos[el.dataset.b] = el.type === 'checkbox' ? el.checked : el.value; guardarTextos();
        if (el.dataset.b.startsWith('m2_')) pintarM2(el); else pintarChequeo(el);
    });
    document.addEventListener('change', e => { if (e.target.matches('input[type="checkbox"][data-b]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });

    /* =====================================================
       EVALUACIÓN: 8 preguntas, dos por objetivo
       ===================================================== */
    const QUIZ = [
        { pregunta: '«La biblioteca del colegio necesita una app nueva.» ¿Qué es esta frase?',
          opciones: ['Un síntoma', 'Un problema', 'Una solución', 'Una pregunta de investigación'],
          correcta: 2, bien: 'Exacto: propone algo que hacer (una app), no describe lo que falla.', mal: 'Pista: ¿describe lo que pasa o propone lo que habría que hacer?', objetivo: 'o1' },
        { pregunta: 'Un compañero pregunta cómo cortar las últimas 3 letras del nombre de un archivo, cuando lo que quiere es saber su extensión. ¿Qué error cometió?',
          opciones: ['Usó un lenguaje de programación equivocado', 'Preguntó por la solución que imaginó y no por su problema real', 'Hizo una pregunta demasiado larga', 'Ninguno: la pregunta era correcta'],
          correcta: 1, bien: '¡Bien! Es el «problema XY»: preguntar por la solución en vez de por el problema.', mal: 'Pista: ¿qué quería lograr de verdad y qué preguntó?', objetivo: 'o1' },
        { pregunta: 'En un árbol de problemas, ¿dónde van las causas?',
          opciones: ['En las ramas, arriba', 'En las raíces, abajo', 'En el tronco, al centro', 'Fuera del árbol'],
          correcta: 1, bien: 'Correcto: las causas son las raíces y los efectos, las ramas.', mal: 'Pista: piensa en lo que sostiene y alimenta al árbol.', objetivo: 'o2' },
        { pregunta: '¿Cómo se usan los 5 porqués para encontrar la causa raíz?',
          opciones: ['Se hacen cinco encuestas distintas', 'Se pregunta «¿por qué?» una y otra vez hasta llegar a una causa sobre la que se puede actuar', 'Se eligen cinco soluciones y se prueba la mejor', 'Se le pregunta a cinco expertos'],
          correcta: 1, bien: 'Exacto: cada respuesta se vuelve a preguntar hasta llegar a la raíz.', mal: 'Pista: el nombre lo dice; es una cadena de preguntas.', objetivo: 'o2' },
        { pregunta: '¿Qué estructura sigue una buena descripción del problema?',
          opciones: ['De lo particular a lo general', 'Un embudo: del contexto general a la situación concreta con datos y lo que no se sabe', 'Primero la solución y luego el problema', 'Solo una lista de datos'],
          correcta: 1, bien: '¡Bien! Va de lo general a lo particular, como un embudo.', mal: 'Pista: piensa en la forma de un embudo.', objetivo: 'o3' },
        { pregunta: '¿A qué dimensión de la delimitación corresponde «primer semestre de 2027»?',
          opciones: ['Espacial', 'Temporal', 'Poblacional', 'Temática'],
          correcta: 1, bien: 'Correcto: responde a «¿cuándo?».', mal: 'Pista: ¿responde a dónde, cuándo, con quiénes o qué aspecto?', objetivo: 'o3' },
        { pregunta: '¿Cuál pregunta está mejor formulada para investigar?',
          opciones: ['¿Cómo mejorar la tienda?', '¿Es buena idea un sistema de inventario?', '¿Qué factores del manejo del inventario generan productos vencidos en la tienda El Progreso durante 2027?', '¿Hay productos vencidos?'],
          correcta: 2, bien: 'Exacto: tiene fenómeno, contexto y tiempo, y es abierta.', mal: 'Pista: busca la que diga qué, dónde y cuándo, y que no se responda con sí o no.', objetivo: 'o4' },
        { pregunta: '¿Qué criterio incumple «¿Hay errores en el registro del acopio?»?',
          opciones: ['Ética', 'Abierta: se responde con sí o no', 'Relevante', 'Ninguno'],
          correcta: 1, bien: '¡Bien! Una pregunta de investigación no se responde con un sí o un no.', mal: 'Pista: ¿qué se puede contestar a esa pregunta?', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.cp !== undefined) return responder(b);
        if (b.dataset.arbol !== undefined) return ubicarTarjeta(b);
        if (b.dataset.tipo !== undefined) return clasificarFuente(b);
        if (b.dataset.orden !== undefined) return ponerBloque(b);
        if (b.dataset.crit !== undefined) {
            const v = b.getAttribute('aria-pressed') !== 'true';
            b.setAttribute('aria-pressed', String(v)); b.classList.remove('ok', 'mal');
            textos.m2_marcas = Object.assign({}, textos.m2_marcas, { [b.dataset.crit]: v });
            textos.m2_criterios = false; guardarTextos(); pintarM2(b);
        }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {
            historia: avanzarHistoria,
            porque: siguientePorque,
            mejorar: mejorarPregunta,
            'm2-criterios': comprobarCriterios,
            'copiar-bitacora': () => copiar(textoBitacora(), 'm3')
        },
        alClic,
        alIniciar: () => {
            restaurarCampos();
            pintarM2();
            pintarChequeo();
            if (estado.misiones.m3) retro('m3', true, 'Ya completaste el Avance 3. Puedes seguir mejorándolo y copiarlo de nuevo.');
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes plantear un problema y una buena pregunta: listo para los objetivos.' }
        }
    });
})();
