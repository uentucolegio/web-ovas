/* =========================================================
   OVA «Validación y sanitización de datos» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-validacion-sanitizacion-datos-v1',
        xpMax: 150,
        descubrimientos: ["diferencia", "capas", "tipos", "sanitizar", "flujo"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"tipos": {"items": [ ["spell-check", "Formato", "<code>isEmail()</code>, <code>matches(regex)</code>: ¿tiene la forma esperada?"], ["ruler", "Longitud", "<code>isLength({ min, max })</code>: ni vacío ni gigante."], ["sliders-horizontal", "Rango", "<code>isInt({ min, max })</code>: una edad entre 0 y 120."], ["hash", "Tipo de dato", "<code>Number.isInteger()</code>: ¿es un número de verdad?"], ["circle-check", "Lista blanca", "<code>isIn(['CC', 'TI', 'CE'])</code>: solo valores conocidos. <b>La más segura.</b>"], ["ban", "Lista negra", "<code>blacklist(chars)</code>: en realidad sanitiza, porque quita caracteres en vez de rechazar el dato. Siempre se escapa alguno que no se previó."] ], "desc": "tipos", "nota": false, "pista": null}}, "pasos": {"flujo": {"pasos": [{"t": "1 · Entrada", "x": "El dato llega del usuario: no es confiable.", "c": "Entrada"}, {"t": "2 · Sanitizar", "x": "Se limpia: trim() quita los espacios de más. No se escapa todavía. El correo se pasa a minúsculas después de validarlo.", "c": "Sanitizar"}, {"t": "3 · Validar", "x": "Formato, tipo, rango y longitud. Si falla, se rechaza con un mensaje por campo.", "c": "Validar"}, {"t": "4 · Guardar", "x": "Con una consulta parametrizada: el dato viaja aparte del SQL. Se guarda el texto original, sin escapar.", "c": "Guardar"}, {"t": "5 · Mostrar", "x": "Al pintarlo en HTML se <b>escapa</b>: <code>&lt;script&gt;</code> se muestra como texto y no se ejecuta. Lo hace el motor de plantillas o <code>validator.escape()</code>.", "c": "Mostrar"}], "desc": "flujo"}}, "pestanas": {}, "retos": {
        "capas": {"q": "Un script de importación escribe directo en la base de datos la edad 200. ¿Qué capa puede detenerlo?", "ops": [["La base de datos, con CHECK", true, "Sí: el script no pasa por el formulario ni por Express, así que solo queda el constraint."], ["El servidor (Express)", false, "El script no usa la ruta de Express. ¿Qué capa toca sí o sí?"], ["El cliente (JavaScript)", false, "El script no abre el formulario. ¿Qué capa toca sí o sí?"]], "desc": "capas"},
        "tipos": {"q": "El campo «departamento» solo admite los 32 departamentos de Colombia. ¿Qué validación conviene?", "ops": [["Lista blanca con <code>isIn()</code>", true, "Sí: los valores válidos se conocen y lo demás se rechaza."], ["Lista negra", false, "Tendrías que imaginar todos los valores malos. Aquí conoces todos los buenos."], ["Longitud con <code>isLength()</code>", false, "Un texto inventado puede tener la longitud correcta."]], "desc": "tipos"},
        "flujo": {"q": "¿En qué etapa se logra que <code>&lt;script&gt;</code> se vea como texto y no se ejecute?", "ops": [["Mostrar", true, "Sí: se escapa al pintarlo en HTML."], ["Guardar", false, "Se guarda el texto original. Escaparlo aquí daña los datos."], ["Sanitizar", false, "En esa etapa solo se quitan los espacios de más; todavía no se escapa."]], "desc": "flujo"}
    }, "alternar": {"capas": {"estados": [ ["Desde el formulario", "<div class=\"capas-k\"><div class=\"capa-k ok\"><b>Cliente (JavaScript)</b><span>Avisa al instante que la edad 200 no sirve.</span><em>✓ detiene el error</em></div><div class=\"capa-k \"><b>Servidor (Express)</b><span>No llega a ejecutarse.</span><em>—</em></div><div class=\"capa-k \"><b>Base de datos</b><span>No llega a ejecutarse.</span><em>—</em></div></div><p class=\"nota\">El usuario honesto recibe ayuda rápida: la validación del cliente mejora la experiencia.</p>"], ["Con Postman (sin cliente)", "<div class=\"capas-k\"><div class=\"capa-k saltada\"><b>Cliente (JavaScript)</b><span>El atacante envía la petición directa: el JavaScript nunca corre.</span><em>✗ eludida</em></div><div class=\"capa-k ok\"><b>Servidor (Express)</b><span>isInt(edad, {min: 0, max: 120}) → rechaza con 400.</span><em>✓ detiene el ataque</em></div><div class=\"capa-k \"><b>Base de datos</b><span>No llega a ejecutarse.</span><em>—</em></div></div><p class=\"nota alerta\">La validación del cliente <b>no es seguridad</b>: se elude con la consola del navegador o con Postman. La del servidor es obligatoria: es la fuente de verdad.</p>"], ["Con un error en el servidor", "<div class=\"capas-k\"><div class=\"capa-k saltada\"><b>Cliente (JavaScript)</b><span>Eludida.</span><em>✗</em></div><div class=\"capa-k saltada\"><b>Servidor (Express)</b><span>Una ruta nueva olvidó validar la edad.</span><em>✗ falló</em></div><div class=\"capa-k ok\"><b>Base de datos</b><span>CHECK (edad BETWEEN 0 AND 120) → la inserción falla.</span><em>✓ última barrera</em></div></div><p class=\"nota\">Los constraints (<code>NOT NULL</code>, <code>CHECK</code>, claves foráneas) protegen los datos aunque otra aplicación, un script o un error del servidor intente guardar algo inválido.</p>"] ], "desc": "capas"}}, "codigo": {"sanitizar": {"pasos": [{"l": 2, "out": "entrada: { nombre: \"   Ana  \", email: \"Ana@Correo.CO\", edad: \"\" }\nnombre → \"Ana\"", "nota": "String(…) garantiza que sea texto aunque llegue un número o un objeto; trim() quita los espacios."}, {"l": 5, "out": "isEmail(\"Ana@Correo.CO\") → true", "nota": "Primero se valida el correo tal como llegó. normalizeEmail se aplica después, al dato ya válido."}, {"l": 7, "out": "isInt(\"\", { min: 0, max: 120 }) → false\nerrores: [\"Edad: de 0 a 120\"]", "nota": "Con Number(\"\") la edad vacía habría pasado como 0. isInt sobre el texto la rechaza."}, {"l": 8, "out": "HTTP 400 { \"errores\": [\"Edad: de 0 a 120\"] }", "nota": "Si hay errores, se responde con un mensaje por campo y no se guarda nada."}, {"l": 9, "out": "con edad \"19\" → { nombre: \"Ana\", email: \"ana@correo.co\", edad: 19 }", "nota": "Solo los datos validados y limpios llegan a la consulta parametrizada."}], "desc": "sanitizar", "inicio": "Pulsa Ejecutar para procesar un registro con la edad vacía."}}, "terminal": {"diferencia": {"cmds": [ ["nombre = \"   Ana María  \"", "sanitizar → trim() → \"Ana María\"\nvalidar  → entre 2 y 80 caracteres ✓\nresultado: ACEPTADO (limpio)", "Los espacios de más se <b>sanitizan</b>: el dato se transforma, no se rechaza."], ["correo = \"ana.correo.co\"", "validar  → isEmail(\"ana.correo.co\") ✗\nresultado: RECHAZADO\n«El correo electrónico no es válido»", "Un correo sin arroba no se puede «arreglar»: se <b>rechaza</b> con un mensaje claro."], ["edad = \"200\"", "validar  → entero entre 0 y 120 ✗\nresultado: RECHAZADO\n«La edad debe ser un número entre 0 y 120»", "La validación es binaria: el dato cumple la regla o no."] ], "desc": "diferencia", "min": 3, "prompt": "entrada>"}}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Sabes cuándo validar, cuándo sanitizar y cuándo escapar.", "cats": [ ["val", "Validar y rechazar"], ["san", "Sanitizar"], ["esc", "Escapar al mostrar"] ], "filas": [ ["Un correo sin arroba en el registro.", "val", "No se puede arreglar: se rechaza.", "¿Se puede corregir ese correo?"], ["Un nombre con espacios al inicio y al final.", "san", "Se recorta con trim().", "El dato es correcto, solo está «sucio»."], ["Una edad de 250 años.", "val", "Fuera de rango: se rechaza.", "¿Cumple la regla de 0 a 120?"], ["Un comentario con <code>&lt;b&gt;hola&lt;/b&gt;</code> que se va a pintar en la página.", "esc", "Al mostrarlo se escapa para que no se interprete como HTML.", "¿El riesgo está al guardar o al mostrar?"] ]}, "m2": {"tipo": "lineas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Encontraste la inyección y el XSS.", "lineas": ["<span class=\"cm\">// Inscripción a un evento académico: SIN validación ni sanitización</span>", "app.post(<span class=\"str\">\"/inscribir\"</span>, (req, res) =&gt; {", "  <span class=\"kw\">const</span> nombre = req.body.nombre;", "  <span class=\"kw\">const</span> correo = req.body.correo;", "  <span class=\"kw\">const</span> comentario = req.body.comentario;", "  <span class=\"kw\">const</span> sql = <span class=\"str\">\"INSERT INTO inscritos (nombre, correo, comentario) VALUES ('\"</span>", "    + nombre + <span class=\"str\">\"', '\"</span> + correo + <span class=\"str\">\"', '\"</span> + comentario + <span class=\"str\">\"')\"</span>;", "  conexion.query(sql);", "  res.send(<span class=\"str\">\"Gracias \"</span> + nombre + <span class=\"str\">\", tu comentario fue: \"</span> + comentario);", "});"], "correctas": [6, 8], "porque": {"0": "es un comentario.", "1": "declara la ruta; el fallo está más abajo.", "2": "leer el dato no es el fallo: lo es dónde se usa sin protección.", "3": "leer el dato no es el fallo: lo es dónde se usa sin protección.", "4": "leer el dato no es el fallo: lo es dónde se usa sin protección.", "5": "solo abre la cadena; los datos se concatenan en la línea siguiente.", "7": "ejecuta la consulta, pero el SQL ya venía armado con los datos.", "9": "cierra la ruta."}, "pista": "Busca dónde los datos se pegan al SQL y dónde se devuelven en HTML.", "explica": "La línea 7 concatena los datos en el SQL (inyección) y la línea 9 devuelve nombre y comentario sin escapar (XSS)."}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc da un descubrimiento al completarse;
       si tiene pregunta en retos, al responderla bien.
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) comprobar(desc, el);
        return vistos[id].size;
    };

    /* Comprobación breve: al terminar de explorar aparece una pregunta en la misma lámina (K.retos).
       El descubrimiento se da al responderla bien; si la lámina no tiene pregunta, se da al terminar. */
    function comprobar(desc, el) {
        const r = K.retos[desc], c = $(`.comprueba[data-reto="${desc}"]`);
        if (!r || !c || ova.estado.descubrimientos[desc]) { descubrir(desc, el); return; }
        if (c.childElementCount) return;
        pintarReto(desc, r);
        animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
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
        if (codPaso[id] >= c.pasos.length) { b.innerHTML = `${I('rotate-ccw')} Repetir`; if (c.desc) comprobar(c.desc, b); }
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
        if (el && n === total && c.desc) comprobar(c.desc, el);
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
        });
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
        Object.entries(K.retos || {}).forEach(([id, r]) => { if (!r.desc) pintarReto(id, r); });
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
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });


    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál es la diferencia fundamental entre validación y sanitización?", "opciones": ["Son sinónimos, ambas rechazan datos incorrectos", "La validación acepta o rechaza el dato; la sanitización lo transforma para hacerlo seguro", "La sanitización solo se aplica en el cliente y la validación solo en el servidor", "La validación es opcional y la sanitización es obligatoria"], "correcta": 1, "bien": "Correcto: una decide y la otra limpia.", "mal": "Recuerda el nombre con espacios y el correo sin arroba.", "objetivo": "o1"}, {"pregunta": "¿Por qué la validación del lado del cliente (JavaScript) no debe considerarse una medida de seguridad real?", "opciones": ["Porque JavaScript no soporta expresiones regulares", "Porque solo funciona en navegadores Chrome", "Porque puede ser eludida fácilmente enviando peticiones directas al servidor (por ejemplo, con Postman)", "Porque siempre es más lenta que la validación del servidor"], "correcta": 2, "bien": "Correcto: el JavaScript del navegador lo controla el usuario.", "mal": "Repasa el escenario «Con Postman».", "objetivo": "o2"}, {"pregunta": "¿Por qué la validación por lista blanca (whitelist) es generalmente más segura que la lista negra (blacklist)?", "opciones": ["Porque es más rápida de ejecutar", "Porque solo permite explícitamente valores conocidos como legítimos, en vez de intentar anticipar todos los valores maliciosos posibles", "Porque no requiere validación en el servidor", "Porque bloquea automáticamente cualquier dirección IP sospechosa"], "correcta": 1, "bien": "Correcto: es imposible anticipar todos los valores maliciosos.", "mal": "Compara las tarjetas de lista blanca y lista negra.", "objetivo": "o3"}, {"pregunta": "¿Cuál es el propósito principal de la función validator.escape() en Node.js?", "opciones": ["Cifrar contraseñas antes de guardarlas en la base de datos", "Prevenir ataques de Cross-Site Scripting (XSS) al mostrar datos del usuario en HTML", "Validar que un correo electrónico tenga un formato correcto", "Eliminar espacios en blanco al inicio y final de una cadena"], "correcta": 1, "bien": "Correcto: se usa al mostrar, en el cuerpo HTML. Para atributos, JavaScript o URL hace falta otra codificación.", "mal": "Repasa la etapa 5 del flujo.", "objetivo": "o3"}, {"pregunta": "¿Por qué las consultas parametrizadas (con pg o mysql2) no se consideran técnicamente una «sanitización»?", "opciones": ["Porque no previenen ningún tipo de ataque", "Porque solo funcionan con bases de datos NoSQL", "Porque separan el código SQL de los datos, previniendo la inyección de forma estructural, en lugar de limpiar el dato", "Porque requieren desactivar la validación del servidor"], "correcta": 2, "bien": "Correcto: no limpian el dato, lo mandan aparte.", "mal": "El dato no se transforma: viaja separado del SQL.", "objetivo": "o1"}, {"pregunta": "El servidor ya valida que la edad esté entre 0 y 120. ¿Para qué agregar CHECK (edad BETWEEN 0 AND 120) en la base de datos?", "opciones": ["Es la última barrera: protege los datos si otra aplicación, un script o un error del servidor intenta guardar un valor inválido", "Para que el formulario cargue más rápido", "No sirve de nada si el servidor valida", "Para reemplazar la validación del servidor"], "correcta": 0, "bien": "Correcto: la base de datos protege la integridad sin importar por dónde llegue el dato.", "mal": "Repasa el escenario «Con un error en el servidor».", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas la validación y la sanitización de datos." } }
    });
})();
