/* =========================================================
   OVA «Tablas de verdad» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tablas-de-verdad-v1',
        xpMax: 150,
        descubrimientos: ["interruptor", "operadores", "constructor", "riego", "filas"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {}, "pasos": {"riego": {"pasos": [{"t": "1 · La condición", "x": "El programa de riego de una finca decide así:", "e": "if hay_lluvia == Falso AND humedad < 30:\n    activar_riego()", "c": "La condición"}, {"t": "2 · Nombrar", "x": "Cada parte es una proposición. «hay_lluvia == Falso» es la negación de P.", "e": "P = hay lluvia\nQ = humedad < 30\nCondición: ~P ∧ Q", "c": "Nombrar"}, {"t": "3 · Columna ~P", "x": "Invierte la columna de P.", "e": "P  | ~P\nF  |  V\nF  |  V\nV  |  F\nV  |  F", "c": "Columna ~P"}, {"t": "4 · Resultado", "x": "Aplica ∧ entre ~P y Q: solo da V cuando las dos son V.", "e": "P | Q | ~P | ~P ∧ Q\nF | F |  V |   F\nF | V |  V |   V\nV | F |  F |   F\nV | V |  F |   F", "c": "Resultado"}, {"t": "5 · Leer la tabla", "x": "Solo se riega en una fila: cuando <b>no llueve</b> y la humedad es <b>baja</b>. Si hay_lluvia es Falso y la humedad es 20, el riego se activa.", "c": "Leer la tabla"}], "desc": "riego"}}, "pestanas": {}, "retos": {"operadores": {"tras": true, "q": "P es verdadera y Q es falsa. ¿Cuál de estas expresiones es <b>verdadera</b>?", "ops": [["P ∨ Q", true, "¡Bien! V ∨ F = V: con «o» basta una verdadera."], ["P ∧ Q", false, "V ∧ F = F: con «y» hacen falta las dos."], ["~P", false, "~V = F: NOT invierte el valor."]], "desc": "operadores"}, "riego": {"tras": true, "q": "Llueve (P = V) y la humedad es 20 (Q = V). Con ~P ∧ Q, ¿se activa el riego?", "ops": [["No: F ∧ V = F", true, "¡Bien! ~P es F porque está lloviendo, y con ∧ hacen falta las dos."], ["Sí: V ∧ V = V", false, "Falta negar P: si llueve, ~P es F."], ["Sí: basta la humedad baja", false, "Eso pasaría con ∨. Aquí el conector es ∧."]], "desc": "riego"}, "filas": {"q": "Con 2 proposiciones (P, Q) la tabla tiene 4 filas. Con <b>3 proposiciones</b> (P, Q, R), ¿cuántas filas necesita?", "ops": [ ["6 filas", false, "Cada proposición nueva duplica las combinaciones: 4 · 2."], ["8 filas", true, "¡Bien! Cada proposición puede ser V o F, así que hay 2 · 2 · 2 = 2³ = 8 combinaciones."], ["9 filas", false, "Cada proposición tiene 2 valores, no 3: son 2 · 2 · 2."] ], "desc": "filas"}}, "alternar": {"operadores": {"estados": [ ["AND · ∧ · y", "<p class=\"panel-texto\">«La vaca tiene alimento <b>y</b> hay agua en el bebedero». Solo es verdadera si <b>ambas</b> partes son verdaderas.</p><table class=\"tv\"><thead><tr><th>Alimento (P)</th><th>Agua (Q)</th><th>P ∧ Q</th></tr></thead><tbody><tr><td class=\"f\">F</td><td class=\"f\">F</td><td class=\"f\">F</td></tr><tr><td class=\"f\">F</td><td class=\"v\">V</td><td class=\"f\">F</td></tr><tr><td class=\"v\">V</td><td class=\"f\">F</td><td class=\"f\">F</td></tr><tr><td class=\"v\">V</td><td class=\"v\">V</td><td class=\"v\">V</td></tr></tbody></table>"], ["OR · ∨ · o", "<p class=\"panel-texto\">«El sistema de alimentación se activa si hay pasto <b>o</b> hay silo». Es verdadera si <b>al menos una</b> es verdadera.</p><table class=\"tv\"><thead><tr><th>Pasto (P)</th><th>Silo (Q)</th><th>P ∨ Q</th></tr></thead><tbody><tr><td class=\"f\">F</td><td class=\"f\">F</td><td class=\"f\">F</td></tr><tr><td class=\"f\">F</td><td class=\"v\">V</td><td class=\"v\">V</td></tr><tr><td class=\"v\">V</td><td class=\"f\">F</td><td class=\"v\">V</td></tr><tr><td class=\"v\">V</td><td class=\"v\">V</td><td class=\"v\">V</td></tr></tbody></table>"], ["NOT · ~ · no", "<p class=\"panel-texto\">«El riego se activa solo si <b>no</b> ha llovido». Niega o invierte el valor: lo verdadero pasa a falso y viceversa.</p><table class=\"tv\"><thead><tr><th>Lluvia (P)</th><th>~P</th></tr></thead><tbody><tr><td class=\"f\">F</td><td class=\"v\">V</td></tr><tr><td class=\"v\">V</td><td class=\"f\">F</td></tr></tbody></table>"] ], "desc": "operadores"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Dominas AND, OR y NOT.", "cats": [ ["v", "Verdadero"], ["f", "Falso"] ], "filas": [ ["Verdadero ∧ Falso", "f", "Con ∧ hacen falta las dos verdaderas.", "¿Son las dos verdaderas?"], ["Falso ∨ Verdadero", "v", "Con ∨ basta con una verdadera.", "¿Hay al menos una verdadera?"], ["~Verdadero", "f", "NOT invierte el valor.", "Invierte el valor."], ["Falso ∧ Falso", "f", "Ninguna es verdadera.", "¿Son las dos verdaderas?"], ["~Falso ∨ Falso", "v", "~F es V, y V ∨ F es V.", "Resuelve primero la negación."] ]}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Aplicas la lógica a problemas reales.", "cats": [ ["si", "Sí"], ["no", "No"] ], "filas": [ ["El tractor enciende si hay gasolina <b>o</b> diésel. No hay gasolina, pero sí diésel. ¿Enciende?", "si", "F ∨ V = V.", "Con «o» basta una."], ["El ganado <b>no</b> se alimenta si ya comió. «Ya comió» es Verdadero. ¿Se activa la alimentación?", "no", "~V = F.", "Invierte el valor de «ya comió»."], ["La app muestra una alerta si <b>no</b> se han recolectado los huevos. «Se recolectaron» es Falso. ¿Muestra la alerta?", "si", "~F = V.", "Invierte el valor de «se recolectaron»."], ["La puerta del corral se abre si hay tarjeta <b>y</b> es de día. Hay tarjeta, pero es de noche. ¿Se abre?", "no", "V ∧ F = F.", "Con «y» hacen falta las dos."], ["El riego se activa si <b>no</b> llueve <b>y</b> la humedad es menor que 30. No llueve y la humedad es 20. ¿Se activa?", "si", "~F ∧ V = V ∧ V = V.", "Revisa las dos partes."] ]}, "m3": {"tipo": "numeros", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Calculas filas de proposiciones compuestas.", "teclado": "text", "retos": [{"q": "<b>~P ∨ Q</b> con P = V y Q = F.", "r": ["f", "falso"], "pista": "~V = F, y F ∨ F = ?"}, {"q": "<b>P ∧ ~Q</b> con P = V y Q = F.", "r": ["v", "verdadero"], "pista": "~F = V, y V ∧ V = ?"}, {"q": "<b>~(P ∨ Q)</b> con P = F y Q = F.", "r": ["v", "verdadero"], "pista": "Primero el paréntesis: F ∨ F = F. Luego niégalo."}], "explica": "F · V · V."}}};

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
            if (m.tipo === 'numeros') c.innerHTML = `<div class="retos-pizarra">${m.retos.map((r, k) => `<label class="reto-tiza"><span class="reto-num">${k + 1}</span><span>${r.q}</span><input type="text" inputmode="${m.teclado || 'decimal'}" autocomplete="off" data-num="${id}|${k}" aria-label="Respuesta del reto ${k + 1}"></label>`).join('')}</div>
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


    function portadaPizarra(slide) {
        const svg = $('[data-portada]', slide);
        const filas = [ ['P', 'Q', 'P ∧ Q'], ['F', 'F', 'F'], ['F', 'V', 'F'], ['V', 'F', 'F'], ['V', 'V', 'V'] ];
        filas.forEach((f, r) => f.forEach((t, c) => {
            const cl = r === 0 ? 'amarilla' : t === 'V' ? 'verde' : 'rosa';
            const e = svgEl('text', { x: 130 + c * 130, y: 90 + r * 62, class: 'rotulo ' + cl, 'text-anchor': 'middle', style: 'font-size:38px' }, svg);
            e.textContent = t; registrar(aMano(e, .25, .2 + r * .3 + c * .08));
        }));
        registrar(dibujar(svgEl('path', { d: 'M60 112L460 112', class: 'curva tiza' }, svg), .6, .2));
    }

    /* ---------- Circuito: interruptores en serie (AND) o en paralelo (OR) ---------- */
    const circ = { P: true, Q: true, modo: 'and', vistos: new Set(['on']) };
    function pintarCirc(el) {
        const svg = $('[data-circuito]'); svg.innerHTML = '';
        const ln = (d, cl = 'tiza') => svgEl('path', { d, class: 'curva ' + cl }, svg);
        const txt = (t, x, y, cl) => { const e = svgEl('text', { x, y, class: 'rotulo ' + cl, 'text-anchor': 'middle' }, svg); e.textContent = t; };
        const sw = (x, y, on, n) => {
            svgEl('circle', { cx: x, cy: y, r: 5, class: 'punto tiza' }, svg); svgEl('circle', { cx: x + 70, cy: y, r: 5, class: 'punto tiza' }, svg);
            ln(on ? `M${x} ${y}L${x + 70} ${y}` : `M${x} ${y}L${x + 60} ${y - 36}`, on ? 'verde' : 'rosa');
            txt(`${n} = ${on ? 'V' : 'F'}`, x + 35, y - 44, on ? 'verde' : 'rosa');
        };
        const { P, Q, modo } = circ, luz = modo === 'and' ? P && Q : P || Q;
        if (modo === 'and') {
            ln('M70 190L120 190'); sw(120, 190, P, 'P'); ln('M190 190L250 190'); sw(250, 190, Q, 'Q'); ln('M320 190L400 190');
        } else {
            ln('M70 190L120 190M120 120L120 260M120 120L170 120M120 260L170 260'); sw(170, 120, P, 'P'); sw(170, 260, Q, 'Q');
            ln('M240 120L320 120M240 260L320 260M320 120L320 260M320 190L400 190');
        }
        ln('M440 220L440 330L70 330L70 220'); ln('M50 220L90 220', 'amarilla'); ln('M58 206L82 206', 'amarilla'); ln('M70 190L70 206');
        if (luz) svgEl('circle', { cx: 440, cy: 190, r: 60, fill: 'var(--tiza-amarilla)', opacity: .22 }, svg);
        svgEl('circle', { cx: 440, cy: 190, r: 30, class: 'punto ' + (luz ? 'amarilla' : 'tiza'), style: luz ? '' : 'fill:transparent;stroke:var(--tiza);stroke-width:3' }, svg);
        txt(modo === 'and' ? 'P ∧ Q' : 'P ∨ Q', 260, 60, 'amarilla');
        $$('[data-modo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === modo)));
        $('[data-circ-res]').innerHTML = `${modo === 'and' ? 'P ∧ Q' : 'P ∨ Q'} = ${P ? 'V' : 'F'} ${modo === 'and' ? '∧' : '∨'} ${Q ? 'V' : 'F'} = <b>${luz ? 'V: la lámpara enciende' : 'F: la lámpara está apagada'}</b>`;
        if (el) { circ.vistos.add(luz ? 'on' : 'off'); if (circ.vistos.size === 2) descubrir('interruptor', el); }
    }

    /* ---------- Constructor de tablas ---------- */
    const FILAS = [ [0, 0], [0, 1], [1, 0], [1, 1] ];
    const EXPR = {
        and: { cab: ['P ∧ Q'], f: (p, q) => [p && q] },
        or: { cab: ['P ∨ Q'], f: (p, q) => [p || q] },
        nand: { cab: ['~P', '~P ∧ Q'], f: (p, q) => [!p, !p && q] },
        nor: { cab: ['P ∨ Q', '~(P ∨ Q)'], f: (p, q) => [p || q, !(p || q)] },
    };
    const tvs = { e: 'and', val: {}, ayuda: false }; // ayuda: ya vio la solución de esta expresión
    const VF = v => v ? 'V' : 'F';
    function pintarTV() {
        const E = EXPR[tvs.e];
        $('[data-tv-tabla]').innerHTML = '<table class="tv"><thead><tr><th>P</th><th>Q</th>' + E.cab.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>'
            + FILAS.map(([p, q], r) => `<tr><td class="${p ? 'v' : 'f'}">${VF(p)}</td><td class="${q ? 'v' : 'f'}">${VF(q)}</td>`
                + E.cab.map((_, c) => { const v = tvs.val[`${r}|${c}`]; return `<td><button type="button" class="celda ${v ? v.toLowerCase() : ''}" data-celda="${r}|${c}" aria-label="Fila ${r + 1}, columna ${E.cab[c]}">${v || '?'}</button></td>`; }).join('') + '</tr>').join('')
            + '</tbody></table>';
        $$('[data-expr]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.expr === tvs.e)));
    }
    function comprobarTV(b) {
        const E = EXPR[tvs.e]; let mal = 0, vacias = 0;
        FILAS.forEach(([p, q], r) => E.f(p, q).forEach((v, c) => {
            const x = tvs.val[`${r}|${c}`], cel = $(`[data-celda="${r}|${c}"]`);
            if (!x) { vacias++; return; }
            const ok = x === VF(v); cel.classList.toggle('mal', !ok); if (!ok) mal++;
        }));
        const res = $('[data-tv-res]');
        if (vacias) res.innerHTML = `Te faltan ${vacias} casilla(s) por llenar.`;
        else if (mal) res.innerHTML = `Hay ${mal} casilla(s) en rojo. Revisa la regla del operador.`;
        else if (tvs.ayuda) res.innerHTML = 'Esta tabla la llenó la solución. Elige otra expresión y llénala tú para ganar el descubrimiento.';
        else { res.innerHTML = '¡Tabla correcta! Prueba con otra expresión.'; descubrir('constructor', b); }
    }
    function solucionTV() {
        const E = EXPR[tvs.e];
        FILAS.forEach(([p, q], r) => E.f(p, q).forEach((v, c) => { tvs.val[`${r}|${c}`] = VF(v); }));
        tvs.ayuda = true;
        pintarTV(); $('[data-tv-res]').innerHTML = 'Así queda la tabla. Ahora elige otra expresión y llénala tú para ganar el descubrimiento.';
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál es el resultado de la operación lógica «Verdadero Y Falso»?", "opciones": ["Verdadero", "Falso"], "correcta": 1, "bien": "¡Correcto! Con «y» hacen falta las dos verdaderas.", "mal": "AND solo es verdadero si las dos partes lo son.", "objetivo": "o2"}, {"pregunta": "Para que el operador OR (∨) dé como resultado Falso, ¿cómo deben ser sus proposiciones?", "opciones": ["Al menos una debe ser Falsa.", "Ambas deben ser Verdaderas.", "Ambas deben ser Falsas."], "correcta": 2, "bien": "¡Correcto! OR solo es falso si las dos son falsas.", "mal": "Con OR basta una verdadera para que el resultado sea verdadero.", "objetivo": "o2"}, {"pregunta": "¿Cuál es la función principal del operador NOT (~)?", "opciones": ["Combinar dos valores.", "Invertir el valor de verdad de una proposición.", "Comparar si dos valores son iguales."], "correcta": 1, "bien": "¡Correcto! NOT invierte el valor.", "mal": "NOT convierte V en F y F en V.", "objetivo": "o2"}, {"pregunta": "¿Cuál es el resultado de la operación lógica «Falso O Verdadero»?", "opciones": ["Falso", "Verdadero"], "correcta": 1, "bien": "¡Correcto! Con «o» basta una verdadera.", "mal": "OR es verdadero si al menos una parte lo es.", "objetivo": "o2"}, {"pregunta": "Si hay_lluvia es Falso y la humedad es 20, ¿se cumple la condición «hay_lluvia == Falso AND humedad < 30»?", "opciones": ["Sí, porque las dos partes son verdaderas.", "No, porque una de las partes es falsa.", "No, porque AND necesita que ambas partes sean falsas."], "correcta": 0, "bien": "¡Correcto! Las dos partes son verdaderas, así que el riego se activa.", "mal": "Revisa cada parte: hay_lluvia == Falso es V, y 20 < 30 es V.", "objetivo": "o4"}, {"pregunta": "¿Para qué sirve una tabla de verdad?", "opciones": ["Para mostrar todas las combinaciones posibles de V y F y el resultado de cada una", "Para guardar los datos de un programa", "Para ordenar números de menor a mayor"], "correcta": 0, "bien": "¡Correcto! Analiza el comportamiento de una proposición en todos los casos.", "mal": "Una tabla de verdad recorre todas las combinaciones de valores.", "objetivo": "o1"}, {"pregunta": "En la tabla de ~P ∧ Q, ¿en qué fila el resultado es Verdadero?", "opciones": ["P = V, Q = V", "P = F, Q = V", "P = F, Q = F"], "correcta": 1, "bien": "¡Correcto! ~F = V, y V ∧ V = V.", "mal": "Necesitas ~P verdadero (P falso) y Q verdadero.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.sw) { circ[b.dataset.sw] = !circ[b.dataset.sw]; return pintarCirc(b); }
        if (b.dataset.modo) { circ.modo = b.dataset.modo; return pintarCirc(b); }
        if (b.dataset.expr) { tvs.e = b.dataset.expr; tvs.val = {}; tvs.ayuda = false; $("[data-tv-res]").innerHTML = ""; return pintarTV(); }
        if (b.dataset.celda) { const k = b.dataset.celda; tvs.val[k] = tvs.val[k] === "V" ? "F" : "V"; return pintarTV(); }
        if (b.dataset.tvComprobar !== undefined) return comprobarTV(b);
        if (b.dataset.tvSolucion !== undefined) return solucionTV();
    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarCirc(null); pintarTV(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya construyes e interpretas tablas de verdad." } }
    });
})();
