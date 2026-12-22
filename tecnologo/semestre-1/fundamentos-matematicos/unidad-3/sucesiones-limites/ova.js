(()=>{'use strict';const ova=OVA.crear({clave:'ova-fundamentos-matematicos-sucesiones-limites-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,I,mezclar,descubrir,completarMision,retro,registrar}=ova;

    /* Contenido de los componentes y de las misiones */
    const K = {
        alternar: {
            d1: [
                ['Se acerca a un valor', '<p class="formula">aₙ = 1/n: 1; 0,5; 0,33…; 0,25; … → 0</p><p>Cuando n crece, los términos se acercan a 0. Decimos que la sucesión <b>converge</b> y que su <b>límite</b> es 0.</p><p>Ningún término vale 0: el límite es la tendencia.</p>'],
                ['Crece sin cota', '<p class="formula">aₙ = 2ⁿ: 2, 4, 8, 16, 32, …</p><p>Los términos superan cualquier número que propongas. Decimos que tiene <b>límite infinito</b> (∞).</p><p>No se acerca a un valor finito: la sucesión <b>diverge</b>.</p>'],
                ['Oscila', '<p class="formula">aₙ = (−1)ⁿ: −1, 1, −1, 1, …</p><p>Los términos saltan entre −1 y 1 y no se acercan a un único valor.</p><p>También <b>diverge</b>, aunque no crece: no tiene límite.</p>']
            ]
        },
        retos: {
            d1: { q: '¿Qué ocurre con aₙ = 5 + 1/n cuando n crece?', ops: [['Se acerca a 5: converge', '¡Bien! 1/n se acerca a 0 y queda el 5.'], ['Se acerca a 0: converge', '1/n se acerca a 0, pero el 5 permanece.'], ['Crece sin cota', 'Calcula: a₁ = 6, a₁₀ = 5,1, a₁₀₀ = 5,01. Los términos bajan.']] },
            d2: { q: 'De las tres sucesiones del laboratorio, ¿cuál tiene límite finito?', ops: [['Solo 1/n', '¡Bien! Se acerca a 0. 2ⁿ crece sin cota y (−1)ⁿ oscila.'], ['1/n y (−1)ⁿ', '(−1)ⁿ se queda entre −1 y 1, pero no se acerca a un único valor.'], ['Solo 2ⁿ', 'Aumenta n en el laboratorio: 2ⁿ no deja de crecer.']] },
            d3: { q: 'Un servicio tarda aₙ = 80 + 40/n milisegundos después de n ajustes. ¿Qué comunicas?', ops: [['Con más ajustes, el tiempo se acerca a 80 ms', '¡Bien! 40/n se acerca a 0 y el tiempo se estabiliza cerca de 80.'], ['En el ajuste 40 tardará exactamente 80 ms', 'a₄₀ = 80 + 1 = 81. Se acerca a 80 sin alcanzarlo.'], ['Con suficientes ajustes tardará 0 ms', 'Lo que se acerca a 0 es 40/n. Los 80 permanecen.']] }
        },
        misiones: {
            m1: { tipo: 'clasifica', cats: [['c', 'Converge'], ['i', 'Crece sin cota'], ['o', 'Oscila']], fin: '¡Misión cumplida! Reconoces las tres tendencias.', items: [
                ['aₙ = 120 + 60/n', 'c', '60/n se acerca a 0, así que tiende a 120.', '¿Qué pasa con 60/n cuando n es muy grande?'],
                ['aₙ = 3n + 2', 'i', '5, 8, 11…: suma 3 sin parar.', 'Calcula a₁, a₁₀ y a₁₀₀.'],
                ['aₙ = 4 · (−1)ⁿ', 'o', '−4, 4, −4, 4…: no se acerca a un único valor.', 'Calcula los cuatro primeros términos.'],
                ['aₙ = 1/2ⁿ', 'c', '1/2, 1/4, 1/8…: tiende a 0.', 'El denominador crece: ¿qué pasa con la fracción?'],
                ['aₙ = 2 · 3ⁿ⁻¹', 'i', '2, 6, 18, 54…: se triplica cada vez.', 'Es geométrica con razón 3. Calcula varios términos.']] },
            m2: { tipo: 'campos', fin: '¡Misión cumplida! 120 + 60/1 = 180; 120 + 60/6 = 130; el límite es 120; y 4 · 3² = 36.', items: [
                { q: '1. Tiempo después del primer ajuste (a₁), en ms', voz: 'Valor de a 1', vale: t => numero(t) === 180, pista: 'reemplaza n por 1 en 120 + 60/n.' },
                { q: '2. Tiempo después de 6 ajustes (a₆), en ms', voz: 'Valor de a 6', vale: t => numero(t) === 130, pista: 'divide 60 entre 6 y luego suma 120.' },
                { q: '3. Límite de aₙ cuando n crece, en ms', voz: 'Límite de la sucesión', vale: t => numero(t) === 120, pista: 'cuando n crece, 60/n se acerca a 0. ¿Qué queda?' },
                { q: '4. Los usuarios se triplican cada mes: a₁ = 4 y r = 3. ¿Cuánto vale a₃?', voz: 'Valor de a 3 en la sucesión de usuarios', vale: t => numero(t) === 36, pista: 'usa a₁ · rⁿ⁻¹: el exponente es 2.' }] },
            m3: { tipo: 'preguntas', fin: '¡Misión cumplida! Explicas el límite dentro del problema.', items: [
                { q: '¿Por qué el tiempo tiende a 120 ms?', ops: [['60/n se acerca a 0 cuando n crece', 'Bien: solo queda el 120.'], ['El primer término es 120', 'El primer término es a₁ = 180.'], ['60/n crece con cada ajuste', 'Al dividir entre números mayores, 60/n disminuye.']] },
                { q: '¿Qué informas al equipo?', ops: [['El tiempo se estabiliza cerca de 120 ms, siempre un poco por encima', 'Bien: 60/n siempre es positivo.'], ['Con suficientes ajustes, el tiempo bajará de 100 ms', 'Todos los términos son mayores que 120.'], ['El tiempo seguirá bajando hasta 0 ms', 'El límite es 120, no 0.']] },
                { q: 'La meta es responder en 125 ms o menos. ¿Desde qué ajuste se cumple?', ops: [['Desde n = 12', 'Bien: 60/12 = 5 y 120 + 5 = 125.'], ['Desde n = 6', 'a₆ = 130: todavía no cumple.'], ['Nunca, porque el límite es 120', '125 es mayor que 120: sí se alcanza. Busca cuándo 60/n vale 5.']] }] }
        }
    };

    /* =====================================================
       COMPONENTES (configurados en K)
       alternar: pestañas · retos: pregunta breve que da el descubrimiento al acertar
       misiones: preguntas, clasifica, campos (respuestas escritas) y matriz
       ===================================================== */
    /* Sin registrar(): si se detuviera a medias al cambiar de lámina, el elemento quedaría invisible o corrido */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) gsap.fromTo(el, desde, Object.assign({ clearProps: 'transform,opacity', overwrite: true }, hasta)); };
    const sacudir = el => animar(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    const f = x => Number.isFinite(x) ? (Math.abs(x) < 1e-9 ? 0 : Math.round(x * 10000) / 10000).toString().replace('-', '−').replace('.', ',') : '—';
    /* retro() entra con una animación: si dos mensajes llegan muy seguidos, se corta la anterior para que el texto no quede invisible */
    const decir = (id, ok, html) => { const r = $(`[data-retro="${id}"]`); gsap.killTweensOf(r); gsap.set(r, { clearProps: 'all' }); retro(id, ok, html); };
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    /* Acepta coma o punto decimal; vacío o texto no valen */
    const numero = v => { const t = String(v).trim().replace(/−/g, '-').replace(/\s+/g, '').replace(',', '.'); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN; };
    const campo = (id, texto, valor) => `<label>${texto}<input id="${id}" type="text" autocomplete="off" value="${valor}"></label>`;

    /* Al terminar de explorar aparece la pregunta de comprobación */
    function pedirComprobacion(id) {
        const c = $(`[data-reto="${id}"]`); if (!c || !c.hidden) return;
        c.hidden = false;
        animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
    }
    function pintarRetos() {
        Object.entries(K.retos).forEach(([id, r]) => {
            $(`[data-reto="${id}"]`).innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-retro="${id}" aria-live="polite"></p>`;
        });
    }
    /* En retos y preguntas, la primera opción es la correcta (se mezclan al pintar) */
    function responderReto(b) {
        const [id, i] = b.dataset.retoOp.split('|'), ok = +i === 0, todos = $$(`[data-reto-op^="${id}|"]`);
        todos.forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        decir(id, ok, K.retos[id].ops[+i][1]);
        if (ok) { todos.forEach(x => { x.disabled = true; }); descubrir(id, b); } else sacudir(b);
    }

    const vistas = {};
    function pintarAlternar() {
        Object.entries(K.alternar).forEach(([id, a]) => {
            $(`[data-alternar="${id}"]`).innerHTML = `<div class="alternar-barra">${a.map((e, i) => `<button type="button" class="alternar-btn" data-alt="${id}|${i}">${e[0]}</button>`).join('')}</div><div class="alternar-panel" data-alt-panel="${id}" aria-live="polite"></div>`;
            verAlternar(id, 0);
        });
    }
    function verAlternar(id, i) {
        const panel = $(`[data-alt-panel="${id}"]`);
        $$(`[data-alt^="${id}|"]`).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        panel.innerHTML = K.alternar[id][i][1];
        animar(panel, { opacity: 0 }, { opacity: 1, duration: .3 });
        (vistas[id] = vistas[id] || new Set()).add(i);
        if (vistas[id].size === K.alternar[id].length) pedirComprobacion(id);
    }

    /* ---------- Misiones: XP e insignia solo cuando todo está bien ---------- */
    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`);
            if (m.tipo === 'preguntas') c.innerHTML = m.items.map((p, k) => `<div class="pregunta-mision" data-item="${k}"><h3>${k + 1}. ${p.q}</h3>${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.items.map((p, k) => `<div class="fila-k" data-item="${k}"><span>${p[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
            if (m.tipo === 'campos') c.innerHTML = m.items.map((p, k) => `<label class="fila-k"><span>${p.q}</span><input type="text" autocomplete="off" data-campo="${k}" aria-label="${p.voz}"></label>`).join('') + `<div><button type="button" class="btn" data-comprobar="${id}">${I('check')} Comprobar</button></div>`;
        });
    }
    function cerrarMision(id, b) {
        const m = K.misiones[id], nueva = completarMision(id, id, 30, b);
        decir(id, true, nueva ? m.fin : `${m.fin} Ya habías ganado los XP de esta misión.`);
    }
    function avanzar(caja, b, ok, bien, mal) {
        const grupo = caja.closest('[data-mision]'), id = grupo.dataset.mision, total = K.misiones[id].items.length;
        $$('button', caja).forEach(x => { x.classList.remove('mal'); if (ok) x.disabled = true; });
        b.classList.add(ok ? 'ok' : 'mal');
        caja.classList.toggle('bien', ok);
        if (!ok) sacudir(b);
        const hechos = $$('.bien', grupo).length;
        if (hechos === total) cerrarMision(id, b); else decir(id, ok, `${ok ? bien : mal} (${hechos} de ${total})`);
    }
    function responderPregunta(b) {
        const caja = b.closest('[data-item]'), m = K.misiones[b.closest('[data-mision]').dataset.mision];
        const i = +b.dataset.op;
        $('.explica', caja).textContent = m.items[+caja.dataset.item].ops[i][1];
        avanzar(caja, b, i === 0, 'Bien.', 'Lee la pista e inténtalo otra vez.');
    }
    function clasificar(b) {
        const caja = b.closest('[data-item]'), p = K.misiones[b.closest('[data-mision]').dataset.mision].items[+caja.dataset.item];
        avanzar(caja, b, b.dataset.cat === p[1], p[2], p[3]);
    }
    function comprobarCampos(b) {
        const id = b.dataset.comprobar, m = K.misiones[id], campos = $$('[data-campo]', $(`[data-mision="${id}"]`));
        const malos = campos.filter((x, k) => {
            const ok = m.items[k].vale(x.value);
            x.classList.toggle('ok', ok); x.classList.toggle('mal', !ok); x.setAttribute('aria-invalid', String(!ok));
            return !ok;
        });
        if (!malos.length) return cerrarMision(id, b);
        const k = +malos[0].dataset.campo;
        decir(id, false, `${malos[0].value.trim() ? 'Revisa' : 'Falta'} la respuesta ${k + 1}: ${m.items[k].pista}`);
    }
    /* La conclusión se guarda en este navegador y se recupera al volver */
    const CLAVE_REFLEXION = 'ova-sucesiones-limites-reflexion';
    function guardarReflexion() {
        const t = $('#reflexion').value.trim(); let guardada = false;
        if (t) { try { localStorage.setItem(CLAVE_REFLEXION, t); guardada = true; } catch (e) { /* sin almacenamiento */ } }
        decir('reflexion', guardada, guardada ? 'Conclusión guardada en este navegador.' : t ? 'Este navegador no permite guardar. Copia tu texto en otro lugar.' : 'Escribe una conclusión antes de guardar.');
    }
    function clic(b) {
        if (b.dataset.alt) { const [id, i] = b.dataset.alt.split('|'); verAlternar(id, +i); }
        else if (b.dataset.retoOp) responderReto(b);
        else if (b.dataset.op !== undefined) responderPregunta(b);
        else if (b.dataset.cat) clasificar(b);
        else if (b.dataset.comprobar) comprobarCampos(b);
    }
    function iniciar() {
        pintarAlternar(); pintarRetos(); pintarMisiones();
        $('#lab-controls').innerHTML = `<div class="lab-campos">${CAMPOS}</div><button class="btn" type="button" data-accion="calcular">${I('calculator')} Calcular</button>`;
        try { $('#reflexion').value = localStorage.getItem(CLAVE_REFLEXION) || ''; } catch (e) { /* sin almacenamiento */ }
    }

    /* ---------- Laboratorio: tendencia de tres sucesiones ---------- */
    const CAMPOS = '<label class="ancho">Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option></select></label>' + campo('terms', 'Posición n', '20');
    const calculadas = new Set();
    /* Tres cifras significativas: así un término muy pequeño no se confunde con 0 ni uno enorme con ∞ */
    const corto = x => {
        if (Math.abs(x) >= 1e-4 && Math.abs(x) < 1e7) return (+x.toPrecision(Math.abs(x) >= 1000 ? 7 : 3)).toString().replace('.', ',').replace('-', '−');
        const [m, e] = x.toExponential(2).split('e'); return `${m.replace('.', ',')} · 10<sup>${String(+e).replace('-', '−')}</sup>`;
    };
    const SUCESIONES = {
        harmonic: { t: n => 1 / n, n: '1/n', x: 'Se acerca a 0 sin llegar a 0: converge a 0.' },
        power: { t: n => 2 ** n, n: '2ⁿ', x: 'Cada término duplica al anterior: crece sin cota.' },
        osc: { t: n => n % 2 ? -1 : 1, n: '(−1)ⁿ', x: 'Alterna entre −1 y 1: no se acerca a un único valor.' }
    };
    function calcular() {
        const clave = $('#seq').value, s = SUCESIONES[clave], n = numero($('#terms').value), out = $('#lab-output');
        if (!Number.isInteger(n) || n < 1 || n > 1000) { out.innerHTML = '<p>n es una posición: escribe un entero de 1 a 1000.</p>'; return; }
        const v = s.t(n), exacto = clave !== 'harmonic' ? Math.abs(v) < 1e7 : Math.abs(+v.toPrecision(3) - v) < 1e-15;
        calculadas.add(clave);
        const faltan = Object.keys(SUCESIONES).filter(k => !calculadas.has(k)).map(k => SUCESIONES[k].n);
        out.innerHTML = `<h3>aₙ = ${s.n}</h3><p>Primeros términos: ${[1, 2, 3, 4, 5].map(k => corto(s.t(k))).join('; ')}…</p><p>Para n = ${n}, aₙ ${exacto ? '=' : '≈'} <b>${corto(v)}</b></p><p>${s.x}</p>${faltan.length ? `<p>Te falta probar: ${faltan.join(' y ')}.</p>` : ''}`;
        if (!faltan.length) pedirComprobacion('d2');
    }

    const QUIZ = [{"pregunta":"¿Qué rasgo indica una sucesión aritmética?","opciones":["Diferencia constante entre términos","Razón constante necesariamente","Oscilación sin regla","Todos los términos son iguales"],"correcta":0,"bien":"La diferencia entre términos consecutivos es fija.","mal":"Resta un término del siguiente.","objetivo":"o1"},{"pregunta":"Para aₙ=3+2(n−1), ¿cuál es a₅?","opciones":["10","11","13","7"],"correcta":1,"bien":"a₅=3+2·4=11.","mal":"Sustituye n=5 y calcula n−1 antes de multiplicar.","objetivo":"o2"},{"pregunta":"En una sucesión geométrica con a₁=2 y r=3, ¿cuánto vale a₄?","opciones":["11","54","162","24"],"correcta":1,"bien":"a₄=2·3³=2·27=54.","mal":"Usa a₁·rⁿ⁻¹: con n=4 el exponente es 3.","objetivo":"o2"},{"pregunta":"La sucesión aₙ=1/n tiene límite cuando n→∞ igual a:","opciones":["∞","1","0","No existe por crecer"],"correcta":2,"bien":"Los términos se acercan cada vez más a cero.","mal":"Observa qué ocurre con 1 dividido por números cada vez mayores.","objetivo":"o3"},{"pregunta":"La sucesión aₙ=2ⁿ presenta:","opciones":["Oscilación entre −1 y 1","Límite 0","Una sucesión constante","Crecimiento sin cota y límite infinito"],"correcta":3,"bien":"Cada término duplica al anterior y crece sin límite.","mal":"Compara 2,4,8,16 y su comportamiento al aumentar n.","objetivo":"o3"},{"pregunta":"Una métrica de latencia se aproxima a 120 ms después de muchas iteraciones. ¿Qué representa 120?","opciones":["El primer término","El límite finito del modelo","La diferencia común","Una variable libre"],"correcta":1,"bien":"El límite describe el valor al que se aproxima la métrica.","mal":"Distingue el comportamiento a largo plazo del valor inicial.","objetivo":"o4"},{"pregunta":"La sucesión (−1)ⁿ es divergente porque:","opciones":["Sus términos son todos cero","Crece siempre hacia infinito","Oscila entre −1 y 1 y no se acerca a un único valor","Tiene diferencia constante 1"],"correcta":2,"bien":"La alternancia impide que exista un único límite.","mal":"Observa los términos −1,1,−1,1,….","objetivo":"o3"},{"pregunta":"¿Qué justifica afirmar que 1/n converge a 0?","opciones":["Porque alterna de signo","Porque el primer término vale 1","Porque aumenta sin límite","Para cualquier tolerancia positiva, sus términos quedan suficientemente cerca de 0 al crecer n"],"correcta":3,"bien":"La definición intuitiva de convergencia describe aproximación arbitraria al límite.","mal":"No basta mirar un término: analiza el comportamiento cuando n crece.","objetivo":"o5"},{"pregunta":"En un informe técnico, ¿qué debe comunicarse junto con un límite?","opciones":["El significado del valor para el proceso modelado","Solo el símbolo ∞","El color de la gráfica","Una respuesta sin unidades"],"correcta":0,"bien":"Interpretar el límite conecta el resultado matemático con la decisión del sistema.","mal":"Explica qué representa el valor en el contexto.","objetivo":"o5"}];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular: calcular, 'guardar-reflexion': guardarReflexion },
        alClic: clic,
        alIniciar: iniciar,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
