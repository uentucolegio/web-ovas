(()=>{'use strict';const ova=OVA.crear({clave:'ova-fundamentos-matematicos-operaciones-conjuntos-relaciones-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,I,mezclar,descubrir,completarMision,retro,registrar}=ova;

    /* Contenido de los componentes y de las misiones */
    const normal = t => t.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const elementos = t => [...new Set(t.replace(/[{}]/g, '').split(/[,;]/).map(s => s.trim()).filter(Boolean))];
    /* Mismo conjunto sin importar orden, repeticiones, mayúsculas ni tildes */
    const mismoConjunto = (t, r) => { const a = new Set(elementos(t).map(normal)), b = r.map(normal); return a.size === b.length && b.every(x => a.has(x)); };
    const K = {
        alternar: {
            d1: [
                ['Conjunto y universo', '<p>Un <b>conjunto</b> es una colección bien definida: siempre puedes decir si algo pertenece o no.</p><p class="formula">A = {1, 2, 3}</p><p>2 ∈ A (pertenece) y 5 ∉ A (no pertenece). {1, 2} ⊆ A: es un <b>subconjunto</b>, porque todos sus elementos están en A.</p><p>El <b>universo</b> U reúne todo lo que se considera en el problema, por ejemplo U = {1, 2, 3, 4, 5}.</p>'],
                ['Unión e intersección', '<p>Con A = {1, 2, 3} y B = {3, 4}:</p><p class="formula">A ∪ B = {1, 2, 3, 4}</p><p>La <b>unión</b> reúne los elementos de los dos, sin repetir.</p><p class="formula">A ∩ B = {3}</p><p>La <b>intersección</b> deja solo los que están en ambos.</p>'],
                ['Diferencia y complemento', '<p>Con A = {1, 2, 3}, B = {3, 4} y U = {1, 2, 3, 4, 5}:</p><p class="formula">A − B = {1, 2}</p><p>La <b>diferencia</b> conserva lo que está en A y no está en B. Al revés cambia: B − A = {4}.</p><p class="formula">Aᶜ = U − A = {4, 5}</p><p>El <b>complemento</b> depende del universo: con otro U da otro resultado.</p>'],
                ['Producto, relación y función', '<p>El <b>producto cartesiano</b> A × B tiene todos los pares (a, b) con a ∈ A y b ∈ B.</p><p class="formula">{1, 2} × {3, 4} = {(1,3), (1,4), (2,3), (2,4)}</p><p>Una <b>relación</b> toma algunos de esos pares, como {(1,3), (1,4)}. Es <b>función</b> si cada elemento de A aparece en exactamente un par, como {(1,3), (2,3)}.</p>']
            ]
        },
        retos: {
            d1: { q: 'Con U = {1, 2, 3, 4, 5, 6} y A = {2, 4, 6}, ¿cuál es Aᶜ?', ops: [['{1, 3, 5}', '¡Bien! Son los elementos de U que no están en A.'], ['{2, 4, 6}', 'Ese es A. El complemento es lo que le falta a A para completar U.'], ['{1, 2, 3, 4, 5, 6}', 'Ese es todo el universo. Quítale los elementos de A.']] },
            d2: { q: 'Si A y B no tienen elementos comunes, ¿cuánto vale A − B?', ops: [['Es igual a A', '¡Bien! No hay nada que quitarle a A.'], ['Es el conjunto vacío', 'Vacía queda la intersección. Pruébalo en el laboratorio con listas distintas.'], ['Es igual a B', 'A − B solo puede tener elementos de A.']] },
            d3: { q: 'A son los estudiantes inscritos y B los que ya entregaron. Una app muestra A − B = {Eva, Juan}. ¿Qué comunicas?', ops: [['Eva y Juan están inscritos y no han entregado', '¡Bien! Están en A y no están en B.'], ['Eva y Juan ya entregaron', 'Si hubieran entregado, estarían en B y la diferencia los quitaría.'], ['Eva y Juan no están inscritos', 'Todo elemento de A − B pertenece a A: sí están inscritos.']] }
        },
        misiones: {
            m1: { tipo: 'matriz', filas: ['Lorica', 'Cereté', 'Montería'], columnas: ['Ana', 'Luis'], solucion: [[1, 0], [1, 0], [0, 1]], fin: '¡Misión cumplida! La matriz equivale a {(Lorica, Ana), (Cereté, Ana), (Montería, Luis)}.' },
            m2: { tipo: 'campos', fin: '¡Misión cumplida! A ∩ B = {Montería}, A − B = {Lorica, Cereté} y A × B tiene 3 · 2 = 6 pares.', items: [
                { q: '1. A ∩ B: municipios con sede y con pedidos', voz: 'A intersección B', vale: t => mismoConjunto(t, ['Montería']), pista: 'busca los municipios que están en las dos listas.' },
                { q: '2. A − B: municipios con sede y sin pedidos', voz: 'A menos B', vale: t => mismoConjunto(t, ['Lorica', 'Cereté']), pista: 'quita de A los municipios que también están en B.' },
                { q: '3. ¿Cuántos pares tiene A × B?', voz: 'Número de pares de A por B', vale: t => numero(t) === 6, pista: 'multiplica el número de elementos de A por el de B.' }] },
            m3: { tipo: 'preguntas', fin: '¡Misión cumplida! Pasaste del resultado a una decisión.', items: [
                { q: '¿Qué dice A − B = {Lorica, Cereté}?', ops: [['Tienen sede y no han recibido pedidos', 'Bien: están en A y no en B.'], ['Tienen pedidos y no tienen sede', 'Eso sería B − A.'], ['Tienen sede y pedidos', 'Eso sería A ∩ B.']] },
                { q: 'B − A = {Sahagún}. ¿Qué conviene hacer?', ops: [['Definir desde qué sede se atienden esos pedidos', 'Bien: hay pedidos en un municipio sin sede.'], ['Cerrar la sede de Sahagún', 'Sahagún no está en A: allí no hay sede.'], ['Nada, porque no hay pedidos allí', 'Sahagún está en B: sí hay pedidos.']] },
                { q: '¿La relación municipio → repartidor es una función?', ops: [['Sí: cada municipio tiene exactamente un repartidor', 'Bien: una salida por cada entrada.'], ['No: Ana atiende dos municipios', 'Una misma salida puede repetirse. Mira si algún municipio tiene dos repartidores.'], ['No: hay más municipios que repartidores', 'La cantidad no importa, sino que cada municipio tenga una sola salida.']] }] }
        }
    };
    const CAMPOS_SETS = [['set-u', 'Universo U (separa con comas)', 'ana, beto, cata, dani, eva'], ['set-a', 'A', 'ana, beto, cata'], ['set-b', 'B', 'beto, dani']];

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
            if (m.tipo === 'matriz') c.innerHTML = `<table class="matrix matriz-k"><thead><tr><td></td>${m.columnas.map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${m.filas.map((t, i) => `<tr><th scope="row">${t}</th>${m.columnas.map((n, j) => `<td><button type="button" data-celda="${i}|${j}" aria-label="${t} con ${n}: 0">0</button></td>`).join('')}</tr>`).join('')}</tbody></table><div><button type="button" class="btn" data-comprobar-matriz="${id}">${I('check')} Comprobar</button></div>`;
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
    /* Matriz de una relación: cada celda alterna entre 0 y 1 */
    function alternarCelda(b) {
        const v = b.textContent === '0' ? '1' : '0';
        b.textContent = v; b.classList.toggle('uno', v === '1');
        b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/\d$/, v));
    }
    function comprobarMatriz(b) {
        const id = b.dataset.comprobarMatriz, m = K.misiones[id];
        const falla = m.filas.findIndex((t, i) => m.columnas.some((n, j) => +$(`[data-celda="${i}|${j}"]`).textContent !== m.solucion[i][j]));
        if (falla < 0) cerrarMision(id, b); else decir(id, false, `Revisa la fila ${m.filas[falla]}: lee quién la atiende, escribe 1 en esa columna y 0 en la otra.`);
    }
    /* La conclusión se guarda en este navegador y se recupera al volver */
    const CLAVE_REFLEXION = 'ova-operaciones-conjuntos-relaciones-reflexion';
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
        else if (b.dataset.celda) alternarCelda(b);
        else if (b.dataset.comprobarMatriz) comprobarMatriz(b);
    }
    function iniciar() {
        pintarAlternar(); pintarRetos(); pintarMisiones();
        $('#lab-controls').innerHTML = `<div class="lab-campos">${CAMPOS}</div><button class="btn" type="button" data-accion="calcular">${I('calculator')} Calcular</button>`;
        try { $('#reflexion').value = localStorage.getItem(CLAVE_REFLEXION) || ''; } catch (e) { /* sin almacenamiento */ }
    }

    /* ---------- Laboratorio: operaciones entre dos listas ---------- */
    const CAMPOS = CAMPOS_SETS.map(([id, texto, valor]) => campo(id, texto, valor).replace('<label>', '<label class="ancho">')).join('');
    function calcular() {
        const [U, A, B] = ['#set-u', '#set-a', '#set-b'].map(s => elementos($(s).value));
        const ver = c => `{${c.map(esc).join(', ')}}`.replace('{}', '∅');
        const fuera = [...new Set([...A, ...B])].filter(x => !U.includes(x)), pares = A.flatMap(x => B.map(y => `(${esc(x)}, ${esc(y)})`));
        $('#lab-output').innerHTML = `<h3>Operaciones</h3><p>A ∪ B = ${ver([...new Set([...A, ...B])])}</p><p>A ∩ B = ${ver(A.filter(x => B.includes(x)))}</p><p>A − B = ${ver(A.filter(x => !B.includes(x)))}</p>`
            + (fuera.length ? `<p><b>Aᶜ:</b> agrega a U estos elementos para poder calcularlo: ${fuera.map(esc).join(', ')}.</p>` : `<p>Aᶜ = U − A = ${ver(U.filter(x => !A.includes(x)))}</p>`)
            + `<p>A × B tiene ${A.length} · ${B.length} = ${pares.length} pares${pares.length ? ': ' + pares.slice(0, 12).join(' ') + (pares.length > 12 ? ' …' : '') : ''}</p>`;
        pedirComprobacion('d2');
    }

    const QUIZ = [{"pregunta":"¿Cuál descripción representa un conjunto?","opciones":["Una colección bien definida de elementos","Una lista cuyo contenido cambia al azar","Una sola operación aritmética","Una matriz sin filas"],"correcta":0,"bien":"Un conjunto reúne elementos que se pueden determinar con claridad.","mal":"La pertenencia debe poder decidirse sin ambigüedad.","objetivo":"o1"},{"pregunta":"Si A={1,2,3} y B={3,4}, ¿cuál es A∪B?","opciones":["{3}","{1,2,3,4}","{1,2}","{4}"],"correcta":1,"bien":"La unión reúne todos los elementos de ambos conjuntos sin repetir.","mal":"Incluye los elementos de A y también los de B.","objetivo":"o2"},{"pregunta":"Con A={1,2,3} y B={3,4}, ¿cuál es A∩B?","opciones":["∅","{1,2,3,4}","{3}","{1,2}"],"correcta":2,"bien":"La intersección contiene los elementos comunes: solo 3.","mal":"Conserva los que aparecen en las dos listas.","objetivo":"o2"},{"pregunta":"El producto cartesiano A×B está formado por:","opciones":["Pares sin orden","La suma de los elementos","Solo los elementos repetidos","Pares ordenados (a,b) con a∈A y b∈B"],"correcta":3,"bien":"Cada elemento de A se combina con cada elemento de B respetando el orden.","mal":"La palabra «cartesiano» indica pares ordenados.","objetivo":"o3"},{"pregunta":"Una relación entre estudiantes y proyectos puede representarse mediante:","opciones":["Solo una ecuación cuadrática","Pares ordenados o una matriz de correspondencia","Una lista sin columnas","El complemento del universo"],"correcta":1,"bien":"Los pares (estudiante, proyecto) registran qué elemento se vincula con cuál.","mal":"Una relación describe vínculos entre dos conjuntos.","objetivo":"o3"},{"pregunta":"Para filtrar registros que pertenecen a A pero no a B se usa:","opciones":["A∪B","A∩B","A−B","A×B"],"correcta":2,"bien":"La diferencia conserva los elementos exclusivos de A.","mal":"Busca la operación que elimina los elementos comunes con B.","objetivo":"o4"},{"pregunta":"Si una relación asigna a cada estudiante exactamente un proyecto, ¿qué interpretación es adecuada?","opciones":["Todos los estudiantes son el mismo elemento","Cada proyecto debe tener infinitos estudiantes","La relación no puede usar pares","Cada estudiante tiene una única imagen en el conjunto de proyectos"],"correcta":3,"bien":"La condición describe una función como relación: una salida por cada entrada.","mal":"Lee la asignación desde el conjunto de estudiantes hacia proyectos.","objetivo":"o5"},{"pregunta":"¿Por qué el complemento de A debe indicar un universo U?","opciones":["Porque Aᶜ=U−A depende de qué elementos se consideran posibles","Porque el complemento siempre es vacío","Porque A debe tener dos elementos","Porque el complemento es igual a A"],"correcta":0,"bien":"Sin universo no se sabe qué queda fuera de A.","mal":"El exterior se define respecto a un contexto total.","objetivo":"o5"}];

    ova.arrancar({
        animaciones: { portada: s => registrar(gsap.fromTo($('.pizarra', s), { rotation: -2, opacity: 0 }, { rotation: 0, opacity: 1, duration: .6 })) },
        acciones: { calcular: calcular, 'guardar-reflexion': guardarReflexion },
        alClic: clic,
        alIniciar: iniciar,
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes explicar el procedimiento.', medio: 'Buen avance: revisa los pasos y reintenta.', bajo: 'Repasa la representación, el cálculo y la interpretación.' } }
    });
})();
