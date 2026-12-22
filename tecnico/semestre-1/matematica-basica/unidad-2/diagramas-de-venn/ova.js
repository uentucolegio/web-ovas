/* =========================================================
   OVA «Diagramas de Venn» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diagramas-de-venn-v1',
        xpMax: 150,
        descubrimientos: ["partes", "zonas", "conteo", "tecnologias", "logica"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"partes": {"items": [ ["layout-grid", "El rectángulo U", "Es el <b>conjunto universal</b>: todo lo que se está considerando. Lo que queda fuera de los círculos también pertenece a U."], ["shapes", "Cada círculo", "Representa un <b>conjunto</b> (A, B…). Sus elementos se escriben dentro del círculo."], ["layers", "La zona común", "Donde los círculos se superponen están los elementos que pertenecen <b>a los dos conjuntos</b>."] ], "desc": "partes", "nota": false, "pista": null}}, "pasos": {"conteo": {"pasos": [{"t": "1 · La situación", "x": "A un grupo de estudiantes de Montería le preguntaron si prefiere mote de queso (M) o sancocho (S): <b>18</b> eligen mote, <b>12</b> sancocho y <b>7</b> ambos.", "c": "La situación"}, {"t": "2 · Empieza por el centro", "x": "Los 7 que eligen ambos van en la zona común. Siempre se llena primero la intersección.", "e": "M ∩ S = 7", "c": "Empieza por el centro"}, {"t": "3 · Solo mote", "x": "De los 18 de mote, 7 ya están en el centro.", "e": "18 − 7 = 11", "c": "Solo mote"}, {"t": "4 · Solo sancocho", "x": "Lo mismo con los 12 de sancocho.", "e": "12 − 7 = 5", "c": "Solo sancocho"}, {"t": "5 · El total", "x": "Suma las tres zonas. Sumar 18 + 12 contaría dos veces a los 7.", "e": "11 + 7 + 5 = 23", "c": "El total"}], "desc": "conteo"}}, "pestanas": {}, "retos": {"partes": {"tras": true, "q": "El 9 está en U, pero no está en A ni en B. ¿Dónde se escribe?", "ops": [["Dentro del rectángulo y fuera de los círculos", true, "¡Bien! Pertenece a U, pero a ninguno de los dos conjuntos."], ["En la zona común", false, "Ahí van solo los elementos que están en A y también en B."], ["Fuera del rectángulo", false, "El rectángulo encierra todo U, así que el 9 va adentro."]], "desc": "partes"}, "conteo": {"tras": true, "q": "En otro grupo, 10 eligen mote de queso, 8 sancocho y 3 ambos. ¿Cuántas personas hay en total?", "ops": [["15", true, "¡Bien! Solo mote: 7; ambos: 3; solo sancocho: 5. 7 + 3 + 5 = 15."], ["18", false, "Al sumar 10 + 8 cuentas dos veces a los 3 que eligen ambos."], ["21", false, "Los 3 que eligen ambos ya están dentro de los 10 y de los 8. Llena primero el centro."]], "desc": "conteo"}, "logica": {"tras": true, "q": "Una tienda muestra los productos que están en oferta (A) <b>o</b> son nuevos (B). ¿Qué conjunto devuelve?", "ops": [["A ∪ B", true, "¡Bien! Con «o» basta con estar en uno de los dos: es la unión."], ["A ∩ B", false, "Eso pediría que el producto esté en oferta <b>y</b> sea nuevo."], ["A′", false, "Eso serían los productos que <b>no</b> están en oferta."]], "desc": "logica"}, "tecnologias": {"q": "¿En qué zona del diagrama se escribe <b>JavaScript</b>?", "ops": [ ["Solo en el círculo A", false, "JavaScript también está en B: si lo pones solo en A, el diagrama dice que no es de backend."], ["En la zona común, A ∩ B", true, "¡Bien! Está en los dos conjuntos, así que va donde se superponen los círculos. Se escribe una sola vez."], ["Fuera de los dos círculos", false, "Fuera van los elementos de U que no están ni en A ni en B."] ], "desc": "tecnologias"}}, "alternar": {"logica": {"estados": [ ["Y (∧)", "<p class=\"formula\">x ∈ A ∩ B</p><ul class=\"lista-k\"><li>«x está en A <b>y</b> en B».</li><li>Se sombrea solo la zona común.</li><li>Una consulta que pide usuarios con Android <b>y</b> con iOS devuelve una intersección.</li></ul>"], ["O (∨)", "<p class=\"formula\">x ∈ A ∪ B</p><ul class=\"lista-k\"><li>«x está en A <b>o</b> en B (o en ambos)».</li><li>Se sombrean los dos círculos completos.</li><li>Un filtro «categoría deportes <b>o</b> música» devuelve una unión.</li></ul>"], ["NO (¬)", "<p class=\"formula\">x ∈ A′</p><ul class=\"lista-k\"><li>«x <b>no</b> está en A».</li><li>Se sombrea todo U menos el círculo A.</li><li>Los usuarios que <b>no</b> han comprado son el complemento de los compradores.</li></ul>"] ], "desc": "logica"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Reconoces cada operación.", "cats": [ ["u", "Unión"], ["i", "Intersección"], ["d", "Diferencia"], ["c", "Complemento"] ], "filas": [ ["Los estudiantes que practican natación <b>y</b> fútbol.", "i", "Pertenecen a los dos conjuntos: intersección.", "¿Deben estar en los dos conjuntos?"], ["Todos los productos de la tienda A <b>o</b> de la tienda B.", "u", "Basta con estar en uno de los dos: unión.", "«O» junta los dos conjuntos."], ["Del total de usuarios registrados, los que <b>no</b> han comprado.", "c", "Es lo que queda de U fuera de los compradores: complemento.", "Piensa en el conjunto universal."], ["Las clases CSS requeridas que le <b>faltan</b> al elemento.", "d", "Requeridas − Elemento: están en el primero y no en el segundo.", "Están en un conjunto y no en el otro."], ["La zona donde se superponen los dos círculos.", "i", "La zona común es la intersección.", "¿Qué representa la superposición?"] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Llenas un diagrama desde el centro.", "retos": [{"q": "<b>Comida.</b> 18 prefieren mote de queso, 12 sancocho y 7 ambos. ¿Cuántos prefieren <b>solo</b> mote?", "r": ["11"], "pista": "Quita del círculo de mote los que están en el centro."}, {"q": "<b>Deportes.</b> 20 practican natación, 15 fútbol y 5 ambos. ¿Cuántos practican <b>solo un</b> deporte?", "r": ["25"], "pista": "Solo natación: 20 − 5. Solo fútbol: 15 − 5. Súmalos."}, {"q": "<b>Deportes.</b> Si en total hay 30 estudiantes, ¿cuántos <b>no practican ninguno</b>?", "r": ["0"], "pista": "Los que practican algo: 15 + 5 + 10. Réstalo de 30."}], "explica": "11 · 15 + 10 = 25 · 30 − 30 = 0."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Aplicas las operaciones a datos reales.", "preguntas": [{"q": "¿Cuál es A ∩ B?", "ops": [ ["{JavaScript}", "¡Bien! Es la única tecnología que está en los dos conjuntos."], ["{HTML, CSS, React}", "Esos son exclusivos de A: eso es A − B."], ["{HTML, CSS, JavaScript, React, TypeScript, Node.js, Express}", "Eso es la unión: todos sin repetir."] ]}, {"q": "¿Cuál es B − A?", "ops": [ ["{TypeScript, Node.js, Express}", "¡Bien! Están en B y no en A."], ["{HTML, CSS, React}", "Eso es A − B: el orden importa."], ["{JavaScript}", "JavaScript está en A, así que no puede estar en B − A."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc da un descubrimiento al completarse.
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) explorado(desc, el);
        return vistos[id].size;
    };
    /* Al terminar de explorar aparece la pregunta de la lámina (K.retos con tras):
       el descubrimiento se gana al acertarla, no por abrir las partes. */
    function explorado(desc, el) {
        const r = K.retos[desc], c = r && $(`[data-reto="${desc}"]`);
        if (!c) return descubrir(desc, el);
        if (c.childElementCount) return;
        pintarReto(desc, r);
        animar(c, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .4 });
        if (ova.MOVIL) c.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
    }

    function pintarRevela(id, r) {
        const c = $(`[data-revela="${id}"]`); if (!c) return;
        c.innerHTML = r.items.map((it, i) => `<button type="button" class="revela-item${r.nota ? ` nota-adh ${it[3] || 'n' + (i % 9 + 1)}` : ''}" data-revela-item="${id}|${i}" aria-expanded="false">
            ${it[0] ? `<span class="revela-ico">${I(it[0])}</span>` : ''}<b>${it[1]}</b><span class="revela-txt">${r.pista || 'Toca para ver'}</span></button>`).join('');
    }
    function abrirRevela(b) {
        const [id, i] = b.dataset.revelaItem.split('|'), r = K.revela[id], it = r.items[+i];
        $('.revela-txt', b).innerHTML = it[2];
        b.classList.add('abierta'); b.setAttribute('aria-expanded', 'true');
        animar($('.revela-txt', b), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35 });
        const n = marcar(id, +i, r.items.length, r.desc, b);
        const cuenta = $(`[data-revela-cuenta="${id}"]`);
        if (cuenta) cuenta.textContent = `${n}/${r.items.length}`;
    }

    function pintarPasos(id, p) {
        const c = $(`[data-pasos="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pasos-chips">${p.pasos.map((s, i) => `<button type="button" class="paso-chip" data-paso="${id}|${i}"><span>${i + 1}</span>${s.c || s.t}</button>`).join('')}</div>
            <div class="pasos-ficha" aria-live="polite"><span class="pasos-n" data-pasos-n="${id}"></span><b data-pasos-t="${id}"></b><p data-pasos-x="${id}"></p><div data-pasos-e="${id}"></div></div>
            <div class="botones"><button type="button" class="btn btn-suave" data-paso-mover="${id}|-1">${I('arrow-left-right')} Anterior</button><button type="button" class="btn" data-paso-mover="${id}|1">Siguiente ${I('arrow-right')}</button></div>`;
        verPaso(id, 0, null, true);
    }
    const pasoActual = {};
    function verPaso(id, i, el, inicial) {
        const p = K.pasos[id], s = p.pasos[i];
        pasoActual[id] = i;
        $$(`[data-paso^="${id}|"]`).forEach((b, k) => { b.classList.toggle('activo', k === i); b.classList.toggle('hecho', k < i); });
        $(`[data-pasos-n="${id}"]`).textContent = `Paso ${i + 1} de ${p.pasos.length}`;
        $(`[data-pasos-t="${id}"]`).innerHTML = s.t;
        $(`[data-pasos-x="${id}"]`).innerHTML = s.x || '';
        $(`[data-pasos-e="${id}"]`).innerHTML = s.e ? `<pre class="pasos-cmd"><code>${s.e}</code></pre>` : '';
        $$(`[data-paso-de="${id}"]`).forEach(f => { const n = +f.dataset.pasoN; f.classList.toggle('encendido', n <= i); f.classList.toggle('activo', n === i); });
        $$(`[data-paso-mover^="${id}|"]`).forEach(b => { b.disabled = (b.dataset.pasoMover.endsWith('|-1') && i === 0) || (b.dataset.pasoMover.endsWith('|1') && i === p.pasos.length - 1); });
        if (!inicial) { animar($(`[data-pasos="${id}"] .pasos-ficha`), { opacity: .3, x: 14 }, { opacity: 1, x: 0, duration: .3 }); marcar(id, i, p.pasos.length, p.desc, el); }
        else marcar(id, 0, p.pasos.length, null, el);
    }

    function pintarPestanas(id, p) {
        const c = $(`[data-pestanas="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="pestanas-barra" role="tablist">${p.tabs.map((t, i) => `<button type="button" role="tab" class="pestana" data-pestana="${id}|${i}" aria-selected="false">${t[0]}</button>`).join('')}</div><div class="pestana-panel" data-pestana-panel="${id}" role="tabpanel"></div>`;
        verPestana(id, 0, null, true);
    }
    function verPestana(id, i, el, inicial) {
        const p = K.pestanas[id];
        $$(`[data-pestana^="${id}|"]`).forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('vista', (vistos[id] && vistos[id].has(k)) || k === i); });
        const panel = $(`[data-pestana-panel="${id}"]`);
        panel.innerHTML = p.tabs[i][1];
        if (!inicial) animar(panel, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3 });
        marcar(id, i, p.tabs.length, inicial ? null : p.desc, el);
    }

    function pintarReto(id, r) {
        const c = $(`[data-reto="${id}"]`); if (!c) return;
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
    }
    function responderReto(b) {
        const [id, i] = b.dataset.retoOp.split('|'), r = K.retos[id], o = r.ops[+i], ok = !!o[1];
        if (b.closest('[data-reto]').classList.contains('resuelto')) return;
        $$(`[data-reto-op^="${id}|"]`).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const rr = $(`[data-reto-retro="${id}"]`);
        rr.className = 'retro ' + (ok ? 'ok' : 'mal'); rr.innerHTML = o[2] || (ok ? '¡Correcto!' : 'Revisa y vuelve a intentarlo.');
        if (ok) { b.closest('[data-reto]').classList.add('resuelto'); $$(`[data-reto-op^="${id}|"]`).forEach(x => { x.disabled = true; }); if (r.desc) descubrir(r.desc, b); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    }

    function pintarAlternar(id, a) {
        const c = $(`[data-alternar="${id}"]`); if (!c) return;
        c.innerHTML = `<div class="alternar-barra">${a.estados.map((e, i) => `<button type="button" class="alternar-btn" data-alt="${id}|${i}" aria-pressed="false">${e[0]}</button>`).join('')}</div><div class="alternar-panel" data-alt-panel="${id}" aria-live="polite"></div>`;
        verAlternar(id, 0, null, true);
    }
    function verAlternar(id, i, el, inicial) {
        const a = K.alternar[id];
        $$(`[data-alt^="${id}|"]`).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
        const panel = $(`[data-alt-panel="${id}"]`);
        panel.innerHTML = a.estados[i][1];
        panel.className = 'alternar-panel ' + (a.estados[i][2] || '');
        if (!inicial) animar(panel, { opacity: 0, scale: .98 }, { opacity: 1, scale: 1, duration: .3 });
        marcar(id, i, a.estados.length, inicial ? null : a.desc, el);
    }

    const codPaso = {};
    function pasoCodigo(b) {
        const id = b.dataset.codigoPaso, c = K.codigo[id];
        let k = codPaso[id] || 0;
        if (k >= c.pasos.length) { reiniciarCodigo(id); k = 0; }
        const s = c.pasos[k], lineas = $$(`[data-codigo="${id}"] .linea`);
        lineas.forEach((l, n) => l.classList.toggle('activa', [].concat(s.l).includes(n)));
        const cons = $(`[data-consola="${id}"]`);
        if (cons && s.out !== undefined) { cons.insertAdjacentHTML('beforeend', `<div>${s.out}</div>`); cons.scrollTop = cons.scrollHeight; }
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = s.nota || '';
        codPaso[id] = k + 1;
        if (codPaso[id] >= c.pasos.length) { b.innerHTML = `${I('rotate-ccw')} Repetir`; if (c.desc) descubrir(c.desc, b); }
        else b.innerHTML = `${I('play')} Siguiente paso`;
    }
    function reiniciarCodigo(id) {
        codPaso[id] = 0;
        $$(`[data-codigo="${id}"] .linea`).forEach(l => l.classList.remove('activa'));
        const cons = $(`[data-consola="${id}"]`); if (cons) cons.innerHTML = '';
        const nota = $(`[data-codigo-nota="${id}"]`); if (nota) nota.innerHTML = K.codigo[id].inicio || '';
    }

    function ejecutarTerminal(b) {
        const [id, i] = b.dataset.cmd.split('|'), t = K.terminal[id], [cmd, salida, nota] = t.cmds[+i];
        const cons = $(`[data-consola="${id}"]`);
        cons.insertAdjacentHTML('beforeend', `<div class="cmd-linea"><span class="prompt">${t.prompt || '$'}</span> ${cmd}</div>${salida ? `<div>${salida}</div>` : ''}`);
        cons.scrollTop = cons.scrollHeight;
        const n = $(`[data-terminal-nota="${id}"]`); if (n) n.innerHTML = nota || '';
        b.classList.add('usado');
        marcar(id, +i, t.min || t.cmds.length, t.desc, b);
    }

    function pintarCheck(id, c) {
        const el = $(`[data-check="${id}"]`); if (!el) return;
        el.innerHTML = c.items.map((it, i) => `<label class="check-item"><input type="checkbox" data-check-i="${id}|${i}"><span><b>${it[0]}</b>${it[1] ? `<small>${it[1]}</small>` : ''}</span></label>`).join('') + `<p class="check-cuenta" data-check-cuenta="${id}" aria-live="polite"></p>`;
        contarCheck(id, null);
    }
    function contarCheck(id, el) {
        const c = K.check[id], n = $$(`[data-check-i^="${id}|"]`).filter(x => x.checked).length, total = c.items.length;
        const msg = n === total ? c.msgs[2] : n >= Math.ceil(total / 2) ? c.msgs[1] : c.msgs[0];
        const out = $(`[data-check-cuenta="${id}"]`);
        out.innerHTML = `<b>${c.etiqueta || 'Cobertura'}: ${n}/${total}</b> ${msg}`;
        out.classList.toggle('completo', n === total);
        if (el && n === total && c.desc) descubrir(c.desc, el);
    }

    function pintarTabla(id, t) {
        const el = $(`[data-tabla="${id}"]`); if (!el) return;
        el.innerHTML = `<table class="tabla-k"><thead><tr>${t.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.filas.map((f, i) => `<tr data-fila-tabla="${id}|${i}" tabindex="0" role="button" aria-expanded="false">${f.map((c, k) => `<td${k === t.oculta ? ' class="oculta"' : ''}>${k === t.oculta ? `<span class="tabla-pista">${t.pista || 'Toca la fila'}</span><span class="tabla-dato">${c}</span>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    function abrirFila(tr) {
        const [id, i] = tr.dataset.filaTabla.split('|'), t = K.tabla[id];
        tr.classList.add('abierta'); tr.setAttribute('aria-expanded', 'true');
        marcar(id, +i, t.filas.length, t.desc, tr);
    }

    /* =====================================================
       MISIONES (XP e insignia solo cuando el OVA comprueba)
       preguntas: la primera opción es la correcta (se mezclan)
       clasifica: cada fila a su categoría · lineas: marcar las líneas pedidas
       ===================================================== */
    function pintarMisiones() {
        Object.entries(K.misiones).forEach(([id, m]) => {
            const c = $(`[data-mision="${id}"]`); if (!c) return;
            if (m.tipo === 'preguntas') c.innerHTML = m.preguntas.map((p, k) => `<div class="pregunta-mision" data-pregunta="${k}"><h3>${k + 1}. ${p.q}</h3>
                ${mezclar(p.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="pregunta-op" data-op-mision="${o.i}">${o.t}</button>`).join('')}<p class="explica" aria-live="polite"></p></div>`).join('');
            if (m.tipo === 'clasifica') c.innerHTML = m.filas.map((f, k) => `<div class="fila-k" data-fila-k="${k}"><span>${f[0]}</span><div>${m.cats.map(([v, n]) => `<button type="button" data-cat="${v}">${n}</button>`).join('')}</div></div>`).join('');
            if (m.tipo === 'lineas') c.innerHTML = `<div class="lineas-k${m.log ? ' log' : ''}">${m.lineas.map((l, k) => `<button type="button" class="linea-k" data-linea-k="${k}" aria-pressed="false"><span class="ln">${k + 1}</span><code>${l}</code></button>`).join('')}</div>
                <div class="fila-centro"><span class="nota-mini" data-lineas-cuenta="${id}">Marcadas: 0</span><button type="button" class="btn" data-lineas-comprobar="${id}">${I('check')} Comprobar</button></div>`;
            if (m.tipo === 'numeros') c.innerHTML = `<div class="retos-pizarra">${m.retos.map((r, k) => `<label class="reto-tiza"><span class="reto-num">${k + 1}</span><span>${r.q}</span><input type="text" inputmode="decimal" autocomplete="off" data-num="${id}|${k}" aria-label="Respuesta del reto ${k + 1}"></label>`).join('')}</div>
                <div class="fila-centro"><button type="button" class="btn" data-num-comprobar="${id}">${I('check')} Comprobar</button></div>`;
        });
    }
    /* Respuestas escritas: acepta coma o punto decimal, espacios y paréntesis */
    const normal = v => String(v).trim().toLowerCase().replace(/\s+/g, '').replace(/[()]/g, '').replace(/−/g, '-');
    const comoNumero = v => { const t = normal(v).replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    function aceptada(valor, r) {
        return r.r.some(a => normal(a) === normal(valor) || (Number.isFinite(comoNumero(a)) && Math.abs(comoNumero(a) - comoNumero(valor)) < 1e-6));
    }
    function comprobarNumeros(b) {
        const id = b.dataset.numComprobar, m = K.misiones[id], grupo = $(`[data-mision="${id}"]`);
        const malos = [];
        $$('[data-num]', grupo).forEach(inp => {
            const k = +inp.dataset.num.split('|')[1], ok = aceptada(inp.value, m.retos[k]);
            inp.classList.toggle('ok', ok); inp.classList.toggle('mal', !ok);
            if (!ok) malos.push(k);
        });
        if (!malos.length) {
            $$('[data-num]', grupo).forEach(inp => { inp.disabled = true; });
            cerrarMision(id, b);
            if (m.explica) retro(id, true, `${m.fin} ${m.explica}`);
        } else retro(id, false, `${malos.length === 1 ? 'El reto ' + (malos[0] + 1) + ' no está bien' : 'Los retos ' + malos.map(k => k + 1).join(', ') + ' no están bien'}. ${m.retos[malos[0]].pista || ''}`);
    }
    function cerrarMision(id, el) {
        const m = K.misiones[id];
        const nueva = completarMision(id, m.insignia, m.xp, el);
        retro(id, true, nueva ? m.fin : '¡Correcto! Ya habías completado esta misión.');
    }
    function responderPregunta(b) {
        const caja = b.closest('[data-pregunta]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (caja.classList.contains('resuelta')) return;
        const p = m.preguntas[+caja.dataset.pregunta], i = +b.dataset.opMision, ok = i === 0;
        $$('.pregunta-op', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.explica', caja).innerHTML = p.ops[i][1] || '';
        if (ok) { caja.classList.add('resuelta'); $$('.pregunta-op', caja).forEach(x => { x.disabled = true; }); animar(caja, { scale: 1.03 }, { scale: 1, duration: .35 }); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.resuelta', grupo).length;
        if (bien === m.preguntas.length) cerrarMision(id, b);
        else retro(id, ok, `Aciertos: ${bien} de ${m.preguntas.length}`);
    }
    function elegirCategoria(b) {
        const fila = b.closest('[data-fila-k]'), grupo = b.closest('[data-mision]'), id = grupo.dataset.mision, m = K.misiones[id];
        if (fila.classList.contains('bien')) return;
        const f = m.filas[+fila.dataset.filaK], ok = b.dataset.cat === f[1];
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) $$('button', fila).forEach(x => { x.disabled = true; });
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.fila-k.bien', grupo).length;
        if (bien === m.filas.length) cerrarMision(id, b);
        else retro(id, ok, ok ? `${f[2] || '¡Bien!'} <small>(${bien} de ${m.filas.length})</small>` : (f[3] || m.pista || 'Revisa esa fila y vuelve a intentarlo.'));
    }
    function marcarLinea(b) {
        const id = b.closest('[data-mision]').dataset.mision;
        if (b.closest('[data-mision]').classList.contains('completa')) return;
        const on = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(on)); b.classList.remove('mal', 'falta');
        $(`[data-lineas-cuenta="${id}"]`).textContent = `Marcadas: ${$$('.linea-k[aria-pressed="true"]', b.closest('[data-mision]')).length}`;
    }
    function comprobarLineas(b) {
        const id = b.dataset.lineasComprobar, m = K.misiones[id], grupo = $(`[data-mision="${id}"]`);
        const marcadas = $$('.linea-k', grupo).filter(x => x.getAttribute('aria-pressed') === 'true').map(x => +x.dataset.lineaK);
        const sobran = marcadas.filter(k => !m.correctas.includes(k)), faltan = m.correctas.filter(k => !marcadas.includes(k));
        $$('.linea-k', grupo).forEach(x => { const k = +x.dataset.lineaK; x.classList.toggle('mal', sobran.includes(k)); x.classList.toggle('ok', marcadas.includes(k) && m.correctas.includes(k)); });
        if (!sobran.length && !faltan.length) {
            grupo.classList.add('completa');
            $$('.linea-k', grupo).forEach(x => { x.disabled = true; });
            cerrarMision(id, b);
            if (m.explica) retro(id, true, `${m.fin} ${m.explica}`);
        } else if (sobran.length) retro(id, false, `La línea ${sobran[0] + 1} no corresponde: ${(m.porque && m.porque[sobran[0]]) || 'revísala otra vez.'}`);
        else retro(id, false, `Vas bien, pero ${faltan.length === 1 ? 'falta 1 línea' : `faltan ${faltan.length} líneas`}. ${m.pista || ''}`);
    }

    function pintarKit() {
        Object.entries(K.revela || {}).forEach(([id, r]) => pintarRevela(id, r));
        Object.entries(K.pasos || {}).forEach(([id, p]) => pintarPasos(id, p));
        Object.entries(K.pestanas || {}).forEach(([id, p]) => pintarPestanas(id, p));
        Object.entries(K.retos || {}).forEach(([id, r]) => { if (!r.tras) pintarReto(id, r); });
        Object.entries(K.alternar || {}).forEach(([id, a]) => pintarAlternar(id, a));
        Object.entries(K.codigo || {}).forEach(([id]) => reiniciarCodigo(id));
        Object.entries(K.check || {}).forEach(([id, c]) => pintarCheck(id, c));
        Object.entries(K.tabla || {}).forEach(([id, t]) => pintarTabla(id, t));
        pintarMisiones();
    }
    function clicKit(b) {
        if (b.dataset.revelaItem) { abrirRevela(b); return true; }
        if (b.dataset.paso) { const [id, i] = b.dataset.paso.split('|'); verPaso(id, +i, b); return true; }
        if (b.dataset.pasoMover) { const [id, d] = b.dataset.pasoMover.split('|'); const n = Math.max(0, Math.min(K.pasos[id].pasos.length - 1, pasoActual[id] + +d)); verPaso(id, n, b); return true; }
        if (b.dataset.pestana) { const [id, i] = b.dataset.pestana.split('|'); verPestana(id, +i, b); return true; }
        if (b.dataset.retoOp) { responderReto(b); return true; }
        if (b.dataset.alt) { const [id, i] = b.dataset.alt.split('|'); verAlternar(id, +i, b); return true; }
        if (b.dataset.codigoPaso) { pasoCodigo(b); return true; }
        if (b.dataset.cmd) { ejecutarTerminal(b); return true; }
        if (b.dataset.opMision !== undefined) { responderPregunta(b); return true; }
        if (b.dataset.cat) { elegirCategoria(b); return true; }
        if (b.dataset.lineaK !== undefined) { marcarLinea(b); return true; }
        if (b.dataset.lineasComprobar) { comprobarLineas(b); return true; }
        if (b.dataset.numComprobar) { comprobarNumeros(b); return true; }
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });

    /* =====================================================
       PIZARRA VIVA: plano cartesiano dibujado con tiza (del piloto de funciones)
       ===================================================== */
    // Números con coma decimal, como se escriben en Colombia
    const numCo = (v, dec = 2) => (Number.isInteger(v) ? String(v) : (+v.toFixed(dec)).toString()).replace('.', ',').replace('-', '−');
    const NS = 'http://www.w3.org/2000/svg';
    let idPlano = 0;
    function svgEl(tag, attrs, padre) {
        const e = document.createElementNS(NS, tag);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
        if (padre) padre.appendChild(e);
        return e;
    }
    class Plano {
        constructor(svg, cfg) { this.svg = svg; this.W = 520; this.H = 380; this.m = { l: 50, r: 22, t: 22, b: 44 }; this.configurar(cfg); }
        sx(x) { const c = this.cfg; return this.m.l + (x - c.x0) / (c.x1 - c.x0) * (this.W - this.m.l - this.m.r); }
        sy(y) { const c = this.cfg; return this.H - this.m.b - (y - c.y0) / (c.y1 - c.y0) * (this.H - this.m.t - this.m.b); }
        configurar(cfg) {
            this.cfg = cfg;
            const svg = this.svg; svg.innerHTML = '';
            const c = cfg, id = 'recorte-' + (++idPlano);
            const defs = svgEl('defs', {}, svg);
            const cp = svgEl('clipPath', { id }, defs);
            svgEl('rect', { x: this.m.l, y: this.m.t - 4, width: this.W - this.m.l - this.m.r + 4, height: this.H - this.m.t - this.m.b + 4 }, cp);
            const fondo = svgEl('g', {}, svg);
            const fx = c.fx || numCo, fy = c.fy || numCo;
            for (let x = Math.ceil(c.x0 / c.dx) * c.dx; x <= c.x1 + 1e-9; x += c.dx) {
                svgEl('line', { x1: this.sx(x), x2: this.sx(x), y1: this.sy(c.y0), y2: this.sy(c.y1), class: 'cuadricula' }, fondo);
                if (Math.abs(x) > 1e-9 || c.x0 === 0) svgEl('text', { x: this.sx(x), y: this.sy(Math.max(c.y0, Math.min(0, c.y1))) + 22, 'text-anchor': 'middle', class: 'marca' }, fondo).textContent = fx(+x.toFixed(4));
            }
            for (let y = Math.ceil(c.y0 / c.dy) * c.dy; y <= c.y1 + 1e-9; y += c.dy) {
                svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1), y1: this.sy(y), y2: this.sy(y), class: 'cuadricula' }, fondo);
                if (Math.abs(y) > 1e-9) svgEl('text', { x: this.sx(Math.max(c.x0, Math.min(0, c.x1))) - 9, y: this.sy(y) + 6, 'text-anchor': 'end', class: 'marca' }, fondo).textContent = fy(+y.toFixed(4));
            }
            const ex = this.sy(c.y0 <= 0 && c.y1 >= 0 ? 0 : c.y0), ey = this.sx(c.x0 <= 0 && c.x1 >= 0 ? 0 : c.x0);
            svgEl('line', { x1: this.sx(c.x0), x2: this.sx(c.x1) + 8, y1: ex, y2: ex, class: 'eje' }, fondo);
            svgEl('line', { x1: ey, x2: ey, y1: this.sy(c.y0), y2: this.sy(c.y1) - 8, class: 'eje' }, fondo);
            svgEl('text', { x: this.sx(c.x1) + 4, y: ex - 10, 'text-anchor': 'end', class: 'eje-txt' }, fondo).textContent = c.ex || 'x';
            svgEl('text', { x: ey + 10, y: this.sy(c.y1) + 4, class: 'eje-txt' }, fondo).textContent = c.ey || 'y';
            this.gc = svgEl('g', { 'clip-path': `url(#${id})` }, svg);
            this.gp = svgEl('g', {}, svg);
        }
        /** Ruta de una función muestreada; corta el trazo donde no existe o se sale mucho. */
        ruta(fn, dom, n = 220) {
            const c = this.cfg, [a, b] = dom || [c.x0, c.x1], alto = c.y1 - c.y0;
            let d = '', dentro = false;
            for (let i = 0; i <= n; i++) {
                const x = a + (b - a) * i / n, y = fn(x);
                const ok = Number.isFinite(y) && y > c.y0 - alto && y < c.y1 + alto;
                if (!ok) { dentro = false; continue; }
                d += (dentro ? 'L' : 'M') + this.sx(x).toFixed(1) + ' ' + this.sy(y).toFixed(1);
                dentro = true;
            }
            return d;
        }
        curva(fn, clase, dom) { return svgEl('path', { d: this.ruta(fn, dom), class: 'curva ' + clase }, this.gc); }
        actualizar(path, fn, dom) { path.setAttribute('d', this.ruta(fn, dom)); }
        segmento(x1, y1, x2, y2, clase) { return svgEl('path', { d: `M${this.sx(x1)} ${this.sy(y1)}L${this.sx(x2)} ${this.sy(y2)}`, class: 'curva ' + clase }, this.gc); }
        punto(x, y, clase, r = 7) { return svgEl('circle', { cx: this.sx(x), cy: this.sy(y), r, class: 'punto ' + clase }, this.gp); }
        mover(p, x, y) { p.setAttribute('cx', this.sx(x)); p.setAttribute('cy', this.sy(y)); }
        rotulo(texto, x, y, clase, ancla = 'start') { const t = svgEl('text', { x: this.sx(x), y: this.sy(y), class: 'rotulo ' + clase, 'text-anchor': ancla }, this.gp); t.textContent = texto; return t; }
        moverRotulo(t, x, y, dx = 0, dy = 0) { t.setAttribute('x', this.sx(x) + dx); t.setAttribute('y', this.sy(y) + dy); }
    }
    /** Dibuja un trazo como si lo escribiera la tiza. */
    function dibujar(path, dur = 1.4, delay = 0) {
        const len = path.getTotalLength ? path.getTotalLength() : 0;
        if (!len || !MOVIMIENTO) return null;
        return gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
            strokeDashoffset: 0, duration: dur, delay, ease: 'power1.inOut',
            onComplete: () => { path.style.strokeDasharray = ''; path.style.strokeDashoffset = ''; }
        });
    }
    /** Escribe un texto de izquierda a derecha, como a mano. */
    const aMano = (el, dur = .9, delay = 0) => MOVIMIENTO ? gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: dur, delay, ease: 'power1.inOut', clearProps: 'clipPath' }) : null;
    /** Portada: dibuja curvas [fn, clase, dominio, rótulo, x, y] en el plano de la portada. */
    function portadaCurvas(slide, cfg, curvas, puntos = []) {
        const p = new Plano($('[data-portada]', slide), cfg);
        curvas.forEach(([fn, cl, dom, txt, x, y], i) => {
            registrar(dibujar(p.curva(fn, cl, dom), 1.2, .3 + i * .9));
            if (txt) registrar(aMano(p.rotulo(txt, x, y, cl), .5, 1.1 + i * .9));
        });
        puntos.forEach(([x, y, cl, txt], i) => {
            const pt = p.punto(x, y, cl, 8);
            if (MOVIMIENTO) registrar(gsap.from(pt, { attr: { r: 0 }, duration: .4, delay: 1.2 + curvas.length * .9 + i * .2 }));
            if (txt) p.rotulo(txt, x + .2, y + .4, cl);
        });
        return p;
    }


    /* ---------- Diagrama de Venn de dos conjuntos sobre la pizarra ---------- */
    let vennN = 0;
    function crearVenn(svg, cfg) {
        const n = ++vennN, W = 520, H = 380, A = { x: 205, y: 200, r: 116 }, B = { x: 315, y: 200, r: 116 };
        svg.innerHTML = '';
        const defs = svgEl('defs', {}, svg);
        const clip = svgEl('clipPath', { id: `vc${n}` }, defs); svgEl('circle', { cx: A.x, cy: A.y, r: A.r }, clip);
        const mascara = (id, c) => { const m = svgEl('mask', { id }, defs); svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, m); svgEl('circle', { cx: c.x, cy: c.y, r: c.r, fill: '#000' }, m); };
        mascara(`vma${n}`, A); mascara(`vmb${n}`, B);
        const z = {};
        z.u = svgEl('rect', { x: 14, y: 26, width: W - 28, height: H - 40, rx: 14, class: 'zona-venn' }, svgEl('g', { mask: `url(#vmb${n})` }, svgEl('g', { mask: `url(#vma${n})` }, svg)));
        z.a = svgEl('circle', { cx: A.x, cy: A.y, r: A.r, class: 'zona-venn', mask: `url(#vmb${n})` }, svg);
        z.b = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'zona-venn', mask: `url(#vma${n})` }, svg);
        z.ab = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'zona-venn', 'clip-path': `url(#vc${n})` }, svg);
        svgEl('rect', { x: 14, y: 26, width: W - 28, height: H - 40, rx: 14, class: 'venn-borde' }, svg);
        const cA = svgEl('circle', { cx: A.x, cy: A.y, r: A.r, class: 'curva amarilla' }, svg);
        const cB = svgEl('circle', { cx: B.x, cy: B.y, r: B.r, class: 'curva celeste' }, svg);
        const rot = (t, x, y, cl, ancla = 'middle') => { const e = svgEl('text', { x, y, class: cl, 'text-anchor': ancla }, svg); e.textContent = t; return e; };
        rot('U', 30, 56, 'rotulo tiza', 'start');
        rot(cfg.nA || 'A', A.x - 70, 72, 'rotulo amarilla'); rot(cfg.nB || 'B', B.x + 70, 72, 'rotulo celeste');
        const centros = { a: [A.x - 60, A.y], ab: [(A.x + B.x) / 2, A.y], b: [B.x + 60, B.y] };
        const textos = [];
        const escribir = (k, lista, clase) => {
            if (k === 'u') {
                const esq = [ [44, 352], [476, 352], [476, 56], [44, 200] ];
                lista.forEach((t, i) => textos.push(rot(t, esq[i % 4][0], esq[i % 4][1], clase)));
                return;
            }
            const [x, y] = centros[k], paso = clase === 'venn-num' ? 0 : 34, y0 = y - (lista.length - 1) * paso / 2 + 8;
            lista.forEach((t, i) => textos.push(rot(t, x, y0 + i * paso, clase)));
        };
        const ver = el => { textos.splice(0).forEach(t => t.remove()); ['a', 'ab', 'b', 'u'].forEach(k => el[k] && escribir(k, el[k], cfg.num ? 'venn-num' : 'venn-el')); };
        ver(cfg.el || {});
        return {
            z, cA, cB, ver,
            sombrear(lista) { Object.entries(z).forEach(([k, e]) => e.classList.toggle('on', lista.includes(k))); },
        };
    }

    function portadaPizarra(slide) {
        const v = crearVenn($('[data-portada]', slide), { el: { a: ['1', '2'], ab: ['3', '4'], b: ['5', '6'], u: ['7', '8'] } });
        v.sombrear(['ab']);
        if (MOVIMIENTO) { registrar(dibujar(v.cA, 1)); registrar(dibujar(v.cB, 1, .6)); }
    }

    /* ---------- Operaciones sobre el diagrama ---------- */
    const OPS = {
        union: ['A ∪ B = {1, 2, 3, 4, 5, 6}', ['a', 'ab', 'b'], 'La <b>unión</b> reúne todo lo que está en A, en B o en ambos, sin repetir.'],
        inter: ['A ∩ B = {3, 4}', ['ab'], 'La <b>intersección</b> es la zona donde los círculos se superponen: lo que comparten.'],
        amb: ['A − B = {1, 2}', ['a'], 'La <b>diferencia</b> A − B deja solo lo exclusivo de A: lo que no está en B.'],
        bma: ['B − A = {5, 6}', ['b'], 'B − A es lo exclusivo de B. El orden importa: A − B ≠ B − A.'],
        comp: ['A′ = {5, 6, 7, 8}', ['b', 'u'], 'El <b>complemento</b> A′ es todo lo de U que no está en A, incluso lo que está fuera de los dos círculos.'],
    };
    const opsVistas = new Set();
    let vOps;
    function verOp(k, el) {
        if (!vOps) vOps = crearVenn($('[data-venn="ops"]'), { el: { a: ['1', '2'], ab: ['3', '4'], b: ['5', '6'], u: ['7', '8'] } });
        const [res, zonas, txt] = OPS[k];
        vOps.sombrear(zonas);
        $$('[data-op]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.op === k)));
        $('[data-op-res]').textContent = res; $('[data-op-txt]').innerHTML = txt;
        if (el) { opsVistas.add(k); if (opsVistas.size === 5) descubrir('zonas', el); }
    }
    function pintarConteo() {
        const v = crearVenn($('[data-venn="conteo"]'), { nA: 'Mote', nB: 'Sancocho', num: true, el: { a: ['11'], ab: ['7'], b: ['5'] } });
        v.sombrear(['ab']);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "En un diagrama de Venn, el área donde dos círculos se superponen representa la…", "opciones": ["Unión", "Intersección", "Diferencia"], "correcta": 1, "bien": "¡Correcto! La zona común es la intersección.", "mal": "La superposición muestra lo que comparten: la intersección.", "objetivo": "o2"}, {"pregunta": "Si 15 estudiantes usan React y 20 usan Vue, y 8 usan ambos, ¿cuántos usan solo React?", "opciones": ["12", "20", "7"], "correcta": 2, "bien": "¡Correcto! 15 − 8 = 7.", "mal": "Quita del total de React los 8 que usan ambos: 15 − 8.", "objetivo": "o3"}, {"pregunta": "La representación gráfica de A ∪ B en un diagrama de Venn es:", "opciones": ["Solo el área donde se cruzan los círculos", "Solo el círculo A", "Ambos círculos sombreados por completo"], "correcta": 2, "bien": "¡Correcto! La unión sombrea los dos círculos completos.", "mal": "La unión incluye todo lo que está en A, en B o en ambos.", "objetivo": "o2"}, {"pregunta": "Con A = {1, 2, 3, 4} y B = {3, 4, 5, 6}, ¿cuál es A ∩ B?", "opciones": ["{1, 2}", "{1, 2, 3, 4, 5, 6}", "{3, 4}"], "correcta": 2, "bien": "¡Correcto! 3 y 4 están en los dos conjuntos.", "mal": "Busca los elementos que se repiten en A y en B.", "objetivo": "o2"}, {"pregunta": "Con los mismos conjuntos, ¿qué representa la parte del círculo A que no se cruza con B?", "opciones": ["A − B = {1, 2}", "B − A = {5, 6}", "A ∪ B = {1, 2, 3, 4, 5, 6}"], "correcta": 0, "bien": "¡Correcto! Es la diferencia A − B.", "mal": "Lo que es solo de A es A − B.", "objetivo": "o2"}, {"pregunta": "Si U = {1, 2, 3, 4, 5, 6, 7, 8} y A = {1, 2, 3, 4}, ¿cuál es el complemento A′?", "opciones": ["{5, 6, 7, 8}", "{1, 2, 3, 4}", "{ } (vacío)"], "correcta": 0, "bien": "¡Correcto! A′ son los elementos de U que no están en A.", "mal": "El complemento es todo lo de U que queda fuera de A.", "objetivo": "o2"}, {"pregunta": "Un sistema busca los usuarios que usan Android Y también iOS. ¿Qué operación entre conjuntos realiza?", "opciones": ["Unión", "Intersección", "Complemento"], "correcta": 1, "bien": "¡Correcto! El conector «y» corresponde a la intersección.", "mal": "«Y» exige estar en los dos conjuntos.", "objetivo": "o1"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.op) return verOp(b.dataset.op, b);
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); verOp("union", null); pintarConteo(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya interpretas y construyes diagramas de Venn." } }
    });
})();
