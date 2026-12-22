/* =========================================================
   OVA «Ecuaciones y desigualdades lineales» · Familia Pizarra viva
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-ecuaciones-v1',
        xpMax: 150,
        descubrimientos: ["tipos", "balanza", "solucionador", "presupuesto", "signo"],
        iconoDescubrimientos: 'search',
        colores: ['#fde047', '#f9a8d4', '#7dd3fc', '#86efac', '#f1f5f2']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {}, "pasos": {"balanza": {"pasos": [{"t": "1 · Plantear", "x": "En la finca, entre tu papá y tú cargaron 10 sacos de maíz. Él cargó 6. ¿Cuántos cargaste tú? Llama x a tus sacos.", "e": "x + 6 = 10", "c": "Plantear"}, {"t": "2 · Operación inversa", "x": "Para dejar sola la x, deshaz el «+ 6» restando 6. Lo que haces en un lado lo haces en el otro, para que la balanza no se incline.", "e": "x + 6 − 6 = 10 − 6", "c": "Operación inversa"}, {"t": "3 · Resultado", "x": "¡Cargaste 4 sacos!", "e": "x = 4", "c": "Resultado"}, {"t": "4 · Verificar", "x": "Reemplaza x por 4 en la ecuación original: los dos lados deben dar lo mismo.", "e": "4 + 6 = 10  ✓", "c": "Verificar"}, {"t": "5 · Despejar", "x": "Pedro tiene 20 kg de mango y los empaca en sacos de 4 kg. Si x es el número de sacos, 4 por x debe dar 20.", "e": "4x = 20", "c": "Despejar"}, {"t": "6 · Dividir y verificar", "x": "La x está multiplicada por 4: divide ambos lados entre 4. Pedro llena 5 sacos.", "e": "4x ÷ 4 = 20 ÷ 4  →  x = 5\n4 · 5 = 20  ✓", "c": "Dividir y verificar"}], "desc": "balanza"}}, "pestanas": {}, "retos": {"tipos": {"q": "Un bus de Montería a Lorica lleva <b>máximo</b> 40 pasajeros. ¿Qué lo representa?", "ops": [["x ≤ 40", true, "¡Bien! «Máximo» marca un límite: sirven 40 o menos."], ["x = 40", false, "Así el bus solo podría viajar lleno. «Máximo» no es un valor exacto."], ["x ≥ 40", false, "Eso sería 40 o más pasajeros: se pasa del límite."]], "desc": "tipos"}, "balanza": {"q": "Para resolver <b>5x = 35</b>, ¿qué haces en los dos lados?", "ops": [["Dividir entre 5: x = 7", true, "¡Bien! La x está multiplicada por 5, así que se divide. 5 · 7 = 35 ✓"], ["Restar 5: x = 30", false, "El 5 multiplica, no suma. Prueba: 5 · 30 = 150, no 35."], ["Multiplicar por 5: x = 175", false, "Hay que hacer la operación inversa. Prueba: 5 · 175 no da 35."]], "desc": "balanza"}, "solucionador": {"q": "En <b>4x + 6 = 30</b> la solución es 6. Si c sube a 34, ¿qué pasa?", "ops": [["Sube a 7", true, "¡Bien! 4x = 28, así que x = 7: la recta celeste sube y el cruce se corre a la derecha."], ["Baja a 5", false, "Con x = 5, 4 · 5 + 6 = 26, no 34."], ["Sigue en 6", false, "Con x = 6 el lado izquierdo da 30, no 34."]], "desc": "solucionador"}, "presupuesto": {"q": "Si tuvieras <b>$70.000</b>, ¿cuántas camisetas podrías comprar como máximo?", "ops": [["3", true, "¡Bien! 70 ÷ 20 = 3,5, pero solo se compran camisetas enteras: 3 cuestan $60.000."], ["4", false, "4 camisetas cuestan $80.000: te pasas."], ["3,5", false, "La división da 3,5, pero no se compra media camiseta."]], "desc": "presupuesto"}, "signo": {"q": "¿Cuál es la solución de <b>−2x &gt; 6</b>?", "ops": [ ["x &gt; −3", false, "Prueba con x = 0, que es mayor que −3: −2 · 0 = 0, y 0 &gt; 6 es falso. Algo falló."], ["x &lt; −3", true, "¡Bien! Al dividir entre −2 el sentido se invierte. Compruébalo con x = −4: −2 · (−4) = 8, y 8 &gt; 6 ✓"], ["x &gt; 3", false, "Prueba con x = 4: −2 · 4 = −8, y −8 &gt; 6 es falso."] ], "desc": "signo"}}, "alternar": {"tipos": {"estados": [ ["Ecuación", "<p class=\"formula\">x + 6 = 10</p><ul class=\"lista-k\"><li>Dos lados separados por el signo <b>=</b>, como una balanza en equilibrio.</li><li>Tiene una o más <b>incógnitas</b> (letras) cuyo valor no conocemos.</li><li>Es <b>lineal</b> porque la incógnita solo aparece con exponente 1 (x, no x²).</li><li>La solución es <b>un valor exacto</b>: aquí, x = 4.</li></ul>"], ["Desigualdad", "<p class=\"formula\">5x &lt; 20</p><ul class=\"lista-k\"><li>Los lados se separan con <b>&lt;</b> (menor que), <b>&gt;</b> (mayor que), <b>≤</b> (menor o igual que) o <b>≥</b> (mayor o igual que).</li><li>Sirve cuando interesa saber <b>hasta dónde se puede llegar</b> sin pasar un límite.</li><li>La solución son <b>muchos valores</b>: aquí, todos los x menores que 4.</li></ul>"] ], "desc": "tipos"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Distingues un valor exacto de un límite.", "cats": [ ["ec", "Ecuación"], ["des", "Desigualdad"] ], "filas": [ ["Ganar <b>exactamente</b> $60.000 vendiendo kilos de pescado a $6.000.", "ec", "6000x = 60000.", "¿Pide un valor exacto o un límite?"], ["Comprar plugins de $8.000 <b>sin pasarte</b> de $50.000.", "des", "8000x ≤ 50000.", "«Sin pasarte» marca un límite."], ["Vender <b>al menos</b> 12 cursos este mes.", "des", "x ≥ 12.", "«Al menos» marca un mínimo."], ["Una tienda en línea suma el envío de $5.000 y el total da <b>$45.000</b>.", "ec", "x + 5000 = 45000.", "El total es un valor exacto."], ["Mostrar un video solo a usuarios con edad <b>mayor o igual que</b> 18.", "des", "edad ≥ 18.", "¿Es un valor o una condición?"] ]}, "m2": {"tipo": "numeros", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Resolviste los tres casos.", "retos": [{"q": "<b>Presupuesto para herramientas.</b> Tienes $50.000 y cada plugin premium cuesta $8.000: 8000x ≤ 50000. ¿Cuántos plugins puedes comprar como máximo?", "r": ["6"], "pista": "50000 ÷ 8000 = 6,25, pero no se compra un cuarto de plugin."}, {"q": "<b>Venta de cursos en línea.</b> Cada curso vale $6.000 y quieres ganar al menos $72.000: 6000x ≥ 72000. ¿Cuántos cursos debes vender como mínimo?", "r": ["12"], "pista": "Divide 72000 entre 6000."}, {"q": "<b>Meta del pescador.</b> El kilo se vende a $6.000 y quiere ganar exactamente $60.000: 6000x = 60000. ¿Cuántos kilos debe vender?", "r": ["10"], "pista": "Divide ambos lados entre 6000."}], "explica": "6,25 se redondea hacia abajo (6 plugins), porque el séptimo ya pasaría del presupuesto."}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Planteas y resuelves con lógica.", "preguntas": [{"q": "A tu plan le quedan 2 GB y cada video gasta 0,5 GB. ¿Cuántos videos (x) puedes ver?", "ops": [ ["0,5x ≤ 2, así que x ≤ 4", "¡Bien! Dividiendo entre 0,5, x ≤ 4: hasta 4 videos."], ["0,5x ≥ 2, así que x ≥ 4", "Con ≥ estarías gastando 2 GB o más: te pasas del plan."], ["0,5 + x = 2, así que x = 1,5", "Cada video gasta 0,5 GB: se multiplica por x, no se suma."] ]}, {"q": "Resuelve −3x + 4 ≥ 10.", "ops": [ ["x ≤ −2", "¡Bien! −3x ≥ 6 y, al dividir entre −3, el signo se invierte: x ≤ −2."], ["x ≥ −2", "Dividiste entre −3 sin invertir el signo. Prueba con x = 0: 4 ≥ 10 es falso."], ["x ≥ 2", "Revisa el signo: −3 · 2 + 4 = −2, y −2 ≥ 10 es falso."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc abre, al completarse, el reto del mismo nombre:
       al responderlo bien se gana el descubrimiento.
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    /* El descubrimiento no se da por mirar: al terminar de explorar aparece una pregunta breve (K.retos) */
    function pedirComprobacion(id) {
        const c = $(`[data-reto="${id}"]`); if (!c || !c.hidden) return;
        c.hidden = false;
        animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
    }
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) pedirComprobacion(desc);
        return vistos[id].size;
    };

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
        c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops${r.largas ? ' largas' : ''}">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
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
        Object.entries(K.retos || {}).forEach(([id, r]) => pintarReto(id, r));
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


    /* ---------- Portada: 4x + 6 = 30 en la pizarra ---------- */
    function portadaPizarra(slide) {
        portadaCurvas(slide, { x0: 0, x1: 10, y0: 0, y1: 50, dx: 1, dy: 10 },
            [ [x => 4 * x + 6, 'amarilla', [0, 10], '4x + 6', 7.4, 44], [x => 30, 'celeste', [0, 10], '30', 9, 33] ],
            [ [6, 30, 'rosa', 'x = 6'] ]);
    }

    /* ---------- Solucionador de ax + b = c ---------- */
    const sol = { a: 4, b: 6, c: 30, movidos: new Set() };
    let pSol;
    function pintarSol(el) {
        const { a, b, c } = sol, x = (c - b) / a;
        if (!pSol) {
            pSol = new Plano($('[data-plano="sol"]'), { x0: 0, x1: 20, y0: 0, y1: 50, dx: 2, dy: 10 });
            sol.izq = pSol.curva(t => sol.a * t + sol.b, 'amarilla');
            sol.der = pSol.curva(t => sol.c, 'celeste');
            sol.guia = pSol.segmento(x, 0, x, c, 'guia');
            sol.p = pSol.punto(x, c, 'rosa', 8);
            sol.rot = pSol.rotulo('', x, c, 'rosa');
        }
        pSol.actualizar(sol.izq, t => a * t + b); pSol.actualizar(sol.der, t => c);
        sol.guia.setAttribute('d', `M${pSol.sx(x)} ${pSol.sy(0)}L${pSol.sx(x)} ${pSol.sy(c)}`);
        pSol.mover(sol.p, x, c); sol.rot.textContent = 'x = ' + numCo(x); pSol.moverRotulo(sol.rot, x, c, x > 14 ? -90 : 12, -14);
        ['a', 'b', 'c'].forEach(k => { $(`[data-sol-out="${k}"]`).textContent = sol[k]; });
        $('[data-sol-formula]').textContent = `${a}x + ${b} = ${c}`;
        $('[data-sol-pasos]').innerHTML = `${a}x = ${c} − ${b} = ${c - b} → x = ${c - b} ÷ ${a} = <b>${numCo(x)}</b>`;
        $('[data-sol-verifica]').innerHTML = `Verificación: ${a} · ${numCo(x)} + ${b} = ${numCo(a * x + b)} ✓`;
        if (el) { sol.movidos.add(el.dataset.sol); if (sol.movidos.size >= 2) pedirComprobacion('solucionador'); }
    }

    /* ---------- Presupuesto: 20.000x ≤ 100.000 ---------- */
    const presu = { x: 3, vistos: new Set() };
    // La gráfica va en miles de pesos; el resultado se escribe completo
    const milesCo = v => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
    let pPre;
    function pintarPresu(el) {
        const x = presu.x, gasto = 20 * x, cumple = gasto <= 100;
        if (!pPre) {
            pPre = new Plano($('[data-plano="presu"]'), { x0: 0, x1: 8, y0: 0, y1: 180, dx: 1, dy: 20, ex: 'camisetas', ey: 'gasto (miles de $)' });
            pPre.curva(t => 100, 'rosa'); pPre.rotulo('límite: 100', 0.2, 110, 'rosa');
            presu.pts = [...Array(9).keys()].map(k => pPre.punto(k, 20 * k, k <= 5 ? 'verde' : 'tiza', 6));
            presu.p = pPre.punto(x, gasto, 'amarilla', 10);
        }
        pPre.mover(presu.p, x, gasto);
        $('[data-presu-out]').textContent = x;
        $('[data-presu-res]').innerHTML = `20.000 · ${x} = ${milesCo(gasto * 1000)} ${cumple ? '≤ 100.000 ✓ alcanza' : '&gt; 100.000 ✗ te pasas'}`;
        if (el) { presu.vistos.add(cumple); if (presu.vistos.size === 2) pedirComprobacion('presupuesto'); }
    }

    document.addEventListener('input', e => {
        if (e.target.dataset.sol) { sol[e.target.dataset.sol] = +e.target.value; pintarSol(e.target); }
        if (e.target.matches('[data-presu]')) { presu.x = +e.target.value; pintarPresu(e.target); }
    });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál de las siguientes opciones representa una ecuación lineal?", "opciones": ["5x < 20", "6000x = 60000", "x ≥ 10", "y > 3"], "correcta": 1, "bien": "Correcto: 6000x = 60000 es una ecuación porque tiene el signo igual (=), y es lineal porque la x tiene exponente 1.", "mal": "Una ecuación tiene el signo igual (=); las desigualdades usan <, >, ≤ o ≥.", "objetivo": "o1"}, {"pregunta": "¿Qué símbolo se usa para indicar «mayor o igual que»?", "opciones": ["<", ">", "≤", "≥"], "correcta": 3, "bien": "Correcto: el símbolo ≥ significa «mayor o igual que».", "mal": "El símbolo ≥ es el que indica «mayor o igual que».", "objetivo": "o1"}, {"pregunta": "Si tienes $100.000 y cada camiseta cuesta $20.000, ¿cuál es la desigualdad que representa cuántas camisetas puedes comprar sin pasarte del presupuesto?", "opciones": ["20000x ≥ 100000", "20000x ≤ 100000", "x + 20000 = 100000", "100000x ≥ 20000"], "correcta": 1, "bien": "Correcto: 20000x ≤ 100000 representa que el gasto total no debe exceder el presupuesto.", "mal": "El gasto ($20.000 por cada camiseta) no puede pasar de $100.000.", "objetivo": "o2"}, {"pregunta": "¿Qué interpretación es correcta sobre la solución de una desigualdad lineal?", "opciones": ["Solo existe una respuesta posible", "No tiene solución", "Puede tener muchas respuestas que cumplen la condición", "Siempre es igual a una ecuación"], "correcta": 2, "bien": "Correcto: una desigualdad puede tener muchas soluciones que cumplen la condición.", "mal": "Recuerda las camisetas: servían 0, 1, 2, 3, 4 o 5.", "objetivo": "o1"}, {"pregunta": "Para ganar exactamente $60.000 vendiendo kilos de pescado a $6.000 cada uno, ¿cuántos kilos debes vender?", "opciones": ["5", "10", "12", "20"], "correcta": 1, "bien": "Correcto: 60000 ÷ 6000 = 10, así que debes vender 10 kilos.", "mal": "Plantea 6000x = 60000 y divide ambos lados entre 6000.", "objetivo": "o4"}, {"pregunta": "Al resolver −2x > 6, ¿cuál es la solución?", "opciones": ["x > −3", "x < −3", "x > 3", "x = −3"], "correcta": 1, "bien": "Correcto: al dividir entre −2 el signo se invierte.", "mal": "Si divides entre un número negativo, el signo de la desigualdad se invierte.", "objetivo": "o3"}, {"pregunta": "¿En cuál de estas situaciones una app usa una desigualdad para tomar una decisión?", "opciones": ["Mostrar un video solo si la edad del usuario es mayor o igual que 18", "Sumar el precio de dos productos", "Guardar el nombre del usuario", "Cambiar el color del botón"], "correcta": 0, "bien": "Correcto: edad ≥ 18 es una condición que la app comprueba antes de mostrar el contenido.", "mal": "Busca la opción que compara contra un límite.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => portadaPizarra(slide) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarSol(null); pintarPresu(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya resuelves ecuaciones y desigualdades lineales." } }
    });
})();
