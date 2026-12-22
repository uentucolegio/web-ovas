(()=>{'use strict';const ova=OVA.crear({clave:'ova-fundamentos-matematicos-numeros-reales-complejos-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,I,mezclar,descubrir,completarMision,retro,registrar}=ova;

    /* Contenido de los componentes y de las misiones */
    const K = {
        alternar: {
            d1: [
                ['Racionales', '<p>Un número <b>racional</b> se puede escribir como cociente de dos enteros, con denominador distinto de cero.</p><p class="formula">3/4 = 0,75 · −5 = −5/1 · 1/3 = 0,333…</p><p>Su parte decimal termina o se repite en un periodo.</p>'],
                ['Irracionales', '<p>Un número <b>irracional</b> no se puede escribir como cociente de enteros.</p><p class="formula">√2 = 1,41421… · π = 3,14159…</p><p>Tiene infinitos decimales y ningún periodo. No toda raíz es irracional: √9 = 3 es racional.</p>'],
                ['Reales', '<p>Los <b>reales</b> (R) reúnen a los racionales y a los irracionales. Juntos llenan la recta numérica.</p><p class="formula">−5 · 0 · 3/4 · √2 · π</p><p>Ningún real es racional e irracional a la vez.</p>'],
                ['Complejos', '<p>Un número <b>complejo</b> tiene la forma a + bi. La unidad imaginaria cumple <b>i² = −1</b>.</p><p class="formula">z = 3 + 4i</p><p>La parte real es 3 y la parte imaginaria es 4 (sin la i). Su <b>conjugado</b> es 3 − 4i y su <b>módulo</b> es |z| = √(a² + b²).</p><p>Todo real también es complejo, con b = 0: 7 = 7 + 0i.</p>']
            ]
        },
        retos: {
            d1: { q: '¿Cuál de estos números es racional?', ops: [['√16', '¡Bien! √16 = 4 = 4/1: es cociente de enteros.'], ['√5', '5 no es un cuadrado perfecto: √5 tiene infinitos decimales sin periodo.'], ['π', 'π no es cociente de enteros. 3,14 y 22/7 son solo aproximaciones.']] },
            d2: { q: 'Si sumas 3 + 4i con su conjugado 3 − 4i, ¿qué resulta?', ops: [['6, un número real', '¡Bien! Las partes imaginarias se cancelan: 4 − 4 = 0.'], ['6 + 8i', 'La parte imaginaria del conjugado es −4: súmala con su signo.'], ['8i', 'Las partes que se cancelan son las imaginarias, no las reales.']] },
            d3: { q: 'Una señal z = 6 + 8i tiene módulo 10. ¿Qué comunicas?', ops: [['Su magnitud es 10: la distancia de z al origen', '¡Bien! √(6² + 8²) = √100 = 10.'], ['Su parte real es 10', 'La parte real es 6. El módulo combina las dos partes.'], ['Su magnitud es 14, porque 6 + 8 = 14', 'Las partes no se suman: se usa √(6² + 8²).']] }
        },
        misiones: {
            m1: { tipo: 'clasifica', cats: [['q', 'Racional'], ['i', 'Irracional'], ['c', 'Complejo no real']], fin: '¡Misión cumplida! Distingues los tres tipos de números.', items: [
                ['3/4, factor de calibración', 'q', 'Es cociente de dos enteros.', 'Mira si está escrito como cociente de enteros.'],
                ['√2, factor de escala', 'i', 'No existe un cociente de enteros igual a √2.', '2 no es cuadrado perfecto: ¿sus decimales tienen periodo?'],
                ['3, parte real de la señal', 'q', '3 = 3/1.', 'Todo entero se puede escribir con denominador 1.'],
                ['0,333…, error promedio', 'q', '0,333… = 1/3.', 'Tiene infinitos decimales, pero se repiten.'],
                ['3 + 4i, la señal completa', 'c', 'Su parte imaginaria es 4, distinta de cero.', 'Fíjate en la parte que acompaña a i.']] },
            m2: { tipo: 'campos', fin: '¡Misión cumplida! |z| = √(9 + 16) = √25 = 5 y (3 + 1) + (4 − 2)i = 4 + 2i.', items: [
                { q: '1. Parte real de z', voz: 'Parte real de z', vale: t => numero(t) === 3, pista: 'es el término que no lleva i.' },
                { q: '2. Parte imaginaria de z', voz: 'Parte imaginaria de z', vale: t => numero(t) === 4, pista: 'escribe solo el número que acompaña a i, sin la i.' },
                { q: '3. Módulo |z|', voz: 'Módulo de z', vale: t => numero(t) === 5, pista: 'calcula √(3² + 4²).' },
                { q: '4. z + (1 − 2i), como a + bi', voz: 'z más 1 menos 2i', vale: t => /^\+?4\+2\*?i$|^\+?2\*?i\+4$/.test(t.toLowerCase().replace(/[\s()]/g, '')), pista: 'suma reales con reales e imaginarias con imaginarias, y escribe el resultado como a + bi.' }] },
            m3: { tipo: 'preguntas', fin: '¡Misión cumplida! Justificas con la propiedad y el conjunto adecuados.', items: [
                { q: 'El programa suma las lecturas 2,5 y √2. ¿Por qué el resultado es real?', ops: [['Por cerradura: la suma de dos reales es real', 'Bien: la suma no sale del conjunto.'], ['Por la conmutativa: se puede cambiar el orden', 'El orden no dice a qué conjunto pertenece el resultado.'], ['Porque los dos números son racionales', '√2 es irracional.']] },
                { q: 'El módulo de la señal es 5. ¿Qué anotas en el informe?', ops: [['La magnitud de la señal es 5', 'Bien: es la distancia de 3 + 4i al origen.'], ['La señal es el número real 5', 'La señal sigue siendo 3 + 4i. El módulo solo mide su tamaño.'], ['La señal es 7, porque 3 + 4 = 7', 'Las partes no se suman: se usa la raíz de la suma de cuadrados.']] },
                { q: 'Un cálculo pide resolver x² = −9. ¿Se puede en los reales?', ops: [['No. En los complejos, x = 3i y x = −3i', 'Bien: (3i)² = 9 · i² = −9.'], ['Sí, x = −3', '(−3)² = 9, positivo.'], ['No, y tampoco en los complejos', 'Recuerda que i² = −1: prueba con 3i.']] }] }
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
    const CLAVE_REFLEXION = 'ova-numeros-reales-complejos-reflexion';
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

    /* ---------- Laboratorio: suma y módulo con flechas en el plano ---------- */
    const CAMPOS = campo('z1r', 'Parte real de z₁', '2') + campo('z1i', 'Parte imaginaria de z₁', '3') + campo('z2r', 'Parte real de z₂', '1') + campo('z2i', 'Parte imaginaria de z₂', '−1');
    const binomica = (a, b) => `${f(a)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b))}i`;
    function plano(flechas) {
        const max = Math.max(1, ...flechas.flatMap(v => [Math.abs(v.a), Math.abs(v.b)])), k = 88 / max, X = a => 170 + a * k, Y = b => 115 - b * k;
        const una = v => {
            const x = X(v.a), y = Y(v.b), g = Math.atan2(y - 115, x - 170), ala = d => `${(x - 11 * Math.cos(g + d)).toFixed(1)} ${(y - 11 * Math.sin(g + d)).toFixed(1)}`;
            const punta = Math.hypot(x - 170, y - 115) < 2 ? `<circle cx="${x}" cy="${y}" r="5" fill="${v.c}"/>` : `<path d="M170 115L${x.toFixed(1)} ${y.toFixed(1)}M${ala(.45)}L${x.toFixed(1)} ${y.toFixed(1)}L${ala(-.45)}" fill="none" stroke="${v.c}" stroke-width="3" stroke-linecap="round"/>`;
            return `${punta}<text x="${(x + (v.a < 0 ? -10 : 10)).toFixed(1)}" y="${(y + (v.b < 0 ? 14 : -4)).toFixed(1)}" fill="${v.c}" text-anchor="${v.a < 0 ? 'end' : 'start'}">${v.n}</text>`;
        };
        return `<svg class="plano-k" viewBox="0 0 340 230" role="img" aria-label="Plano complejo: ${flechas.map(v => `${v.n} en (${f(v.a)}, ${f(v.b)})`).join('; ')}"><path d="M20 115H320M170 12V218" stroke="#f1f5f2" stroke-width="1.5"/><text x="318" y="133" fill="#f1f5f2" text-anchor="end">Re</text><text x="164" y="22" fill="#f1f5f2" text-anchor="end">Im</text>${flechas.map(una).join('')}</svg>`;
    }
    function calcular() {
        const [a, b, c, d] = ['#z1r', '#z1i', '#z2r', '#z2i'].map(s => numero($(s).value)), out = $('#lab-output');
        if ([a, b, c, d].some(Number.isNaN)) { out.innerHTML = '<p>Escribe un número en cada campo. En la parte imaginaria va solo el número, sin la i.</p>'; return; }
        const r = a + c, i = b + d, m = Math.hypot(r, i), par = v => v < 0 ? `(${f(v)})` : f(v);
        out.innerHTML = `<p>z₁ + z₂ = <b>${binomica(r, i)}</b> · módulo = √(${par(r)}² + ${par(i)}²) ${Math.abs(Math.round(m * 1e4) / 1e4 - m) < 1e-9 ? '=' : '≈'} <b>${f(m)}</b></p>`
            + plano([{ n: 'z₁', a, b, c: '#7dd3fc' }, { n: 'z₂', a: c, b: d, c: '#f9a8d4' }, { n: 'suma', a: r, b: i, c: '#fde047' }]);
        pedirComprobacion('d2');
    }

    const QUIZ = [{"pregunta":"¿Cuál número es irracional?","opciones":["√2","3/4","−5","2+3i"],"correcta":0,"bien":"√2 no puede expresarse como cociente de enteros; es irracional.","mal":"Distingue decimales no periódicos de fracciones y enteros.","objetivo":"o1"},{"pregunta":"¿Qué propiedad se muestra en a(b+c)=ab+ac?","opciones":["Conmutativa","Distributiva","Asociativa","Cerradura"],"correcta":1,"bien":"La multiplicación se distribuye sobre la suma.","mal":"Observa que a multiplica a cada término del paréntesis.","objetivo":"o2"},{"pregunta":"En z=−3+4i, la parte real y la parte imaginaria son:","opciones":["−3i y 4i","4 y −3","−3 y 4","3 y −4"],"correcta":2,"bien":"En a+bi, a es la parte real y b el coeficiente de i.","mal":"Separa el término sin i del coeficiente que acompaña a i.","objetivo":"o3"},{"pregunta":"¿Cuál es (2+3i)+(1−i)?","opciones":["2+3i","1+4i","3−2i","3+2i"],"correcta":3,"bien":"Se suman partes reales y partes imaginarias: 2+1 y 3−1.","mal":"Agrupa términos reales con reales e imaginarios con imaginarios.","objetivo":"o3"},{"pregunta":"Si z=3+4i, ¿cuál es su módulo?","opciones":["7","5","1","25"],"correcta":1,"bien":"|z|=√(3²+4²)=5.","mal":"Usa la distancia al origen en el plano complejo.","objetivo":"o4"},{"pregunta":"¿Qué resultado se obtiene al multiplicar i·i?","opciones":["i","1","−1","0"],"correcta":2,"bien":"Por definición de la unidad imaginaria, i²=−1.","mal":"Recuerda la relación fundamental de los números complejos.","objetivo":"o4"},{"pregunta":"¿Qué justifica que los reales sean cerrados bajo la suma?","opciones":["Solo se pueden sumar positivos","Todo real es complejo no real","La suma siempre da cero","La suma de dos reales siempre es otro real"],"correcta":3,"bien":"La operación no sale del conjunto de los números reales.","mal":"Cerradura pregunta si el resultado permanece en el conjunto.","objetivo":"o5"},{"pregunta":"En un algoritmo que usa z=a+bi para representar una señal, ¿qué significa |z|?","opciones":["La magnitud de la señal en el plano complejo","El nombre de la variable","Solo su parte imaginaria","El número de bits del archivo"],"correcta":0,"bien":"El módulo resume la distancia al origen y puede representar amplitud.","mal":"Interpreta el resultado, no solo calcules la fórmula.","objetivo":"o5"}];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular: calcular, 'guardar-reflexion': guardarReflexion },
        alClic: clic,
        alIniciar: iniciar,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
