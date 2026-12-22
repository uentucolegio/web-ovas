(()=>{'use strict';const ova=OVA.crear({clave:'ova-fundamentos-matematicos-series-aritmeticas-geometricas-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,I,mezclar,descubrir,completarMision,retro,registrar}=ova;

    /* Contenido de los componentes y de las misiones */
    const K = {
        alternar: {
            d1: [
                ['Sucesión y serie', '<p>Una <b>sucesión</b> es una lista ordenada de números. Una <b>serie</b> es la suma de sus términos.</p><p class="formula">Sucesión: 3, 5, 7 · Serie: 3 + 5 + 7 = 15</p><p><b>aₙ</b> es el término que ocupa la posición n; <b>Sₙ</b> es la suma de los primeros n términos. Aquí a₃ = 7 y S₃ = 15.</p>'],
                ['Aritmética', '<p>Siempre se <b>suma</b> la misma cantidad, la diferencia común <b>d</b>. Se halla restando: d = aₙ₊₁ − aₙ.</p><p class="formula">aₙ = a₁ + (n − 1)d</p><p class="formula">Sₙ = n(a₁ + aₙ)/2</p><p>Ejemplo: en 3, 5, 7, 9 la diferencia es 2; a₄ = 3 + 3 · 2 = 9 y S₄ = 4(3 + 9)/2 = 24.</p>'],
                ['Geométrica', '<p>Siempre se <b>multiplica</b> por el mismo número, la razón <b>r</b>. Se halla dividiendo: r = aₙ₊₁/aₙ.</p><p class="formula">aₙ = a₁ · rⁿ⁻¹</p><p class="formula">Sₙ = a₁(rⁿ − 1)/(r − 1), con r ≠ 1</p><p>Ejemplo: en 2, 6, 18 la razón es 3; a₃ = 2 · 3² = 18 y S₃ = 2(27 − 1)/2 = 26. Si r = 1, todos los términos son iguales y Sₙ = n · a₁.</p>']
            ]
        },
        retos: {
            d1: { q: 'La sucesión 5, 10, 20, 40… es:', ops: [['Geométrica, con r = 2', '¡Bien! 10/5 = 20/10 = 40/20 = 2.'], ['Aritmética, con d = 5', '10 − 5 = 5, pero 20 − 10 = 10: la diferencia no es constante.'], ['Geométrica, con r = 5', 'Es geométrica, pero divide un término entre el anterior: 10/5.']] },
            d2: { q: 'Con a₁ = 2 y cinco términos, ¿qué suma más: una aritmética con d = 3 o una geométrica con r = 3?', ops: [['La geométrica: 242 frente a 40', '¡Bien! Multiplicar por 3 crece mucho más rápido que sumar 3.'], ['La aritmética: 40 frente a 26', '26 es la suma geométrica con tres términos. Pon n = 5 en el laboratorio.'], ['Suman lo mismo, porque d = r', 'Una suma 3 y la otra multiplica por 3. Compruébalo en el laboratorio.']] },
            d3: { q: 'Un servidor hace 4 copias la primera semana y cada semana el doble. Obtienes a₃ = 16 y S₃ = 28. ¿Qué comunicas?', ops: [['En la semana 3 hace 16 copias y en total lleva 28', '¡Bien! 4 + 8 + 16 = 28.'], ['En la semana 3 hace 28 copias', '28 es la suma de las tres semanas, no el dato de una sola.'], ['En total lleva 16 copias', '16 es solo el tercer término. Faltan las de las semanas 1 y 2.']] }
        },
        misiones: {
            m1: { tipo: 'clasifica', cats: [['a', 'Aritmético'], ['g', 'Geométrico']], fin: '¡Misión cumplida! Reconoces el patrón antes de calcular.', items: [
                ['Cada mes se inscriben 3 usuarios más que el mes anterior', 'a', 'Se suma 3 cada vez: d = 3.', '¿«3 más» es sumar o multiplicar?'],
                ['Cada día se hace el doble de copias que el día anterior', 'g', 'Se multiplica por 2: r = 2.', '¿«El doble» es sumar o multiplicar?'],
                ['El pago de la nube sube $5.000 cada mes', 'a', 'Aumenta una cantidad fija: d = 5.000.', 'El aumento es siempre la misma cantidad de pesos.'],
                ['1, 3, 9, 27', 'g', '3/1 = 9/3 = 27/9 = 3.', 'Resta y divide términos seguidos: ¿qué permanece igual?'],
                ['20, 17, 14, 11', 'a', 'Se suma −3 cada vez: d = −3.', 'La diferencia también puede ser negativa.']] },
            m2: { tipo: 'campos', fin: '¡Misión cumplida! a₆ = 4 + 5 · 3 = 19; S₆ = 6(4 + 19)/2 = 69; a₄ = 2 · 3³ = 54; S₄ = 2(81 − 1)/2 = 80.', items: [
                { q: '1. Usuarios inscritos en el mes 6 (a₆)', voz: 'Usuarios inscritos en el mes 6', vale: t => numero(t) === 19, pista: 'usa a₁ + (n − 1)d con a₁ = 4, d = 3 y n = 6.' },
                { q: '2. Total de usuarios en los 6 meses (S₆)', voz: 'Total de usuarios en 6 meses', vale: t => numero(t) === 69, pista: 'usa n(a₁ + a₆)/2 con el a₆ de la respuesta 1.' },
                { q: '3. Copias hechas el día 4 (a₄)', voz: 'Copias hechas el día 4', vale: t => numero(t) === 54, pista: 'usa a₁ · rⁿ⁻¹ con a₁ = 2, r = 3 y exponente 3.' },
                { q: '4. Total de copias en los 4 días (S₄)', voz: 'Total de copias en 4 días', vale: t => numero(t) === 80, pista: 'usa a₁(rⁿ − 1)/(r − 1) con 3⁴ = 81.' }] },
            m3: { tipo: 'preguntas', fin: '¡Misión cumplida! Justificas el modelo y explicas lo que significa.', items: [
                { q: '¿Por qué el modelo de los usuarios es aritmético?', ops: [['La diferencia entre meses seguidos siempre es 3', 'Bien: 4, 7, 10, 13…'], ['Porque la cantidad aumenta', 'Una geométrica también puede aumentar. Mira cómo aumenta.'], ['El cociente entre meses seguidos siempre es 3', '7/4 no es 3. Ese es el patrón de las copias.']] },
                { q: '¿Qué significa S₆ = 69?', ops: [['En los 6 meses se inscribieron 69 usuarios en total', 'Bien: Sₙ acumula desde el primer mes.'], ['En el mes 6 se inscribieron 69 usuarios', 'En el mes 6 fueron a₆ = 19.'], ['Cada mes se inscriben 69 usuarios', 'La cantidad cambia cada mes: 4, 7, 10…']] },
                { q: 'El disco guarda 100 copias. ¿Alcanza para el quinto día?', ops: [['No: S₅ = 80 + 162 = 242 copias', 'Bien: a₅ = 54 · 3 = 162.'], ['Sí: quedan 20 espacios y se hacen 6 copias', 'Se multiplica por 3 el dato del día 4, que es 54.'], ['Sí: S₄ = 80 y no crece más', 'El quinto día se hacen más copias y se suman al total.']] }] }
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
    const CLAVE_REFLEXION = 'ova-series-aritmeticas-geometricas-reflexion';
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

    /* ---------- Laboratorio: término y suma de la serie elegida ---------- */
    const CAMPOS = '<label class="ancho">Tipo de serie<select id="tipo"><option value="a">Aritmética</option><option value="g">Geométrica</option></select></label>' + campo('first', 'Primer término a₁', '2') + campo('step', '<span id="step-nombre">Diferencia d</span>', '3') + campo('terms', 'Número de términos n', '5');
    const calculadas = new Set();
    function calcular() {
        const g = $('#tipo').value === 'g', a = numero($('#first').value), k = numero($('#step').value), n = numero($('#terms').value), out = $('#lab-output');
        if ([a, k, n].some(Number.isNaN)) { out.innerHTML = '<p>Escribe un número en cada campo.</p>'; return; }
        if (!Number.isInteger(n) || n < 1 || n > 30) { out.innerHTML = '<p>n cuenta términos: escribe un entero de 1 a 30.</p>'; return; }
        const par = v => v < 0 ? `(${f(v)})` : f(v), lista = Array.from({ length: n }, (x, i) => g ? a * k ** i : a + i * k), an = lista[n - 1], s = lista.reduce((x, y) => x + y, 0);
        const ver = lista.length > 8 ? [...lista.slice(0, 6).map(f), '…', f(an)] : lista.map(f);
        out.innerHTML = `<h3>Serie ${g ? 'geométrica' : 'aritmética'}</h3><p>Términos: ${ver.join('; ')}</p>`
            + (g ? `<p>aₙ = a₁ · rⁿ⁻¹ = ${par(a)} · ${par(k)}<sup>${n - 1}</sup> = <b>${f(an)}</b></p>` + (k === 1 ? `<p>Con r = 1, Sₙ = n · a₁ = <b>${f(s)}</b></p>` : `<p>Sₙ = a₁(rⁿ − 1)/(r − 1) = ${par(a)} · (${par(k)}<sup>${n}</sup> − 1)/(${f(k)} − 1) = <b>${f(s)}</b></p>`)
                : `<p>aₙ = a₁ + (n − 1)d = ${f(a)} + ${n - 1} · ${par(k)} = <b>${f(an)}</b></p><p>Sₙ = n(a₁ + aₙ)/2 = ${n} · (${f(a)} + ${par(an)})/2 = <b>${f(s)}</b></p>`);
        calculadas.add(g);
        if (calculadas.size === 2) pedirComprobacion('d2');
        else out.innerHTML += `<p>Ahora calcula la ${g ? 'aritmética' : 'geométrica'} y compara.</p>`;
    }
    document.addEventListener('change', e => { if (e.target.id === 'tipo') $('#step-nombre').textContent = e.target.value === 'g' ? 'Razón r' : 'Diferencia d'; });

    const QUIZ = [{"pregunta":"¿Cómo reconoces una sucesión aritmética?","opciones":["Tiene diferencia constante entre términos consecutivos","Tiene razón multiplicativa constante siempre","Alterna sin patrón","Todos sus términos son iguales a cero"],"correcta":0,"bien":"La diferencia aₙ₊₁−aₙ permanece constante.","mal":"Resta términos consecutivos y compara el resultado.","objetivo":"o1"},{"pregunta":"Para la serie aritmética 3+5+7+9, la diferencia común es:","opciones":["3","2","5","4"],"correcta":1,"bien":"Cada término aumenta en 2.","mal":"Resta 5−3, 7−5 y 9−7.","objetivo":"o2"},{"pregunta":"La suma de los primeros 5 términos de 2,4,8,16,32 es:","opciones":["60","32","62","64"],"correcta":2,"bien":"Es geométrica: S₅=2(2⁵−1)/(2−1)=62.","mal":"No confundas el último término 32 con la suma completa.","objetivo":"o3"},{"pregunta":"La suma de 1+3+5+7+9 se calcula como:","opciones":["9−1","1·3·5·7·9","5/10","S₅=5(1+9)/2=25"],"correcta":3,"bien":"En una aritmética se usa n(a₁+aₙ)/2.","mal":"Sustituye n=5, a₁=1 y aₙ=9.","objetivo":"o2"},{"pregunta":"En una progresión geométrica con a₁=4 y razón r=3, el cuarto término es:","opciones":["12","108","81","64"],"correcta":1,"bien":"a₄=4·3³=108.","mal":"La potencia es rⁿ⁻¹, no rⁿ.","objetivo":"o3"},{"pregunta":"Si una carga de servidor aumenta 2 GB por semana, el modelo es:","opciones":["Logarítmico","Geométrico","Aritmético","Sin patrón"],"correcta":2,"bien":"Aumentar una cantidad fija corresponde a una progresión aritmética.","mal":"Pregunta si se suma o se multiplica siempre por el mismo valor.","objetivo":"o4"},{"pregunta":"¿Qué evidencia justifica elegir un modelo geométrico para copias que se duplican?","opciones":["El primer término es cero","La diferencia entre términos es siempre 2","Todos los términos son negativos","La razón entre términos consecutivos es 2"],"correcta":3,"bien":"Duplicar significa multiplicar cada término por una razón constante 2.","mal":"Calcula cocientes consecutivos, no diferencias.","objetivo":"o5"},{"pregunta":"En una serie aritmética, ¿qué representa Sₙ?","opciones":["La suma de los primeros n términos","Solo el término n","La diferencia común","La razón geométrica"],"correcta":0,"bien":"Sₙ acumula desde a₁ hasta aₙ.","mal":"Distingue el término aₙ de la suma Sₙ.","objetivo":"o5"}];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular: calcular, 'guardar-reflexion': guardarReflexion },
        alClic: clic,
        alIniciar: iniciar,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
