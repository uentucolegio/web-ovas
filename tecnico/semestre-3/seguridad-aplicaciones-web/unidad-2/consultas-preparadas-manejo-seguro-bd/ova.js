/* =========================================================
   OVA «Consultas preparadas y manejo seguro de bases de datos» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-consultas-preparadas-manejo-seguro-bd-v1',
        xpMax: 150,
        descubrimientos: ["ciclo", "credenciales", "crud", "cifrado", "conexion"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"cifrado": {"items": [ ["network", "En tránsito", "<b>TLS</b>: protege HTTPS entre el navegador y el servidor, y también la conexión entre la aplicación y la base de datos (<code>ssl: true</code> en el pool)."], ["hard-drive", "En reposo", "<b>Cifrado simétrico</b> (por ejemplo AES) de los campos sensibles: documento, historia clínica, número de cuenta. Se puede descifrar con la llave cuando se necesita."], ["hash", "Hash (no es cifrado)", "Las contraseñas se guardan con un <b>hash irreversible</b> (bcrypt o Argon2). No se descifran nunca: solo se comparan."] ], "desc": "cifrado", "nota": false, "pista": null}, "conexion": {"items": [ ["server", "host", "Nunca expuesto a internet sin firewall: solo la aplicación debe poder llegar a la base de datos."], ["database", "database", "La base de datos de la aplicación, no todas las del servidor."], ["user", "user", "Un usuario propio con privilegios mínimos, nunca root ni postgres."], ["lock", "password", "Robusta y fuera del código: en una variable de entorno o un gestor de secretos."] ], "desc": "conexion", "nota": false, "pista": null}}, "pasos": {"ciclo": {"pasos": [{"t": "1 · Preparar", "x": "La aplicación envía solo la estructura, con marcadores. El motor la analiza y la compila.", "e": "<span class=\"kw\">SELECT</span> * <span class=\"kw\">FROM</span> usuarios <span class=\"kw\">WHERE</span> id = $1", "c": "Preparar"}, {"t": "2 · Vincular", "x": "Después llegan los valores, por separado. El motor los trata solo como datos literales.", "e": "$1 ← <span class=\"str\">\"15 OR 1=1\"</span>   (un texto, no SQL)", "c": "Vincular"}, {"t": "3 · Ejecutar", "x": "Se ejecuta la estructura ya compilada con el valor vinculado: ningún valor puede cambiar la lógica.", "e": "→ error: «15 OR 1=1» no es un número entero. Ninguna fila expuesta", "c": "Ejecutar"}, {"t": "4 · Recuperar", "x": "La aplicación recibe las filas. En pg, <code>pool.query(sql, valores)</code> hace todo el ciclo. En mysql2, <code>execute()</code> usa una sentencia preparada real; <code>query()</code> con <code>?</code> escapa el valor en el cliente (también es seguro, pero no compila primero).", "e": "Con un valor normal: $1 ← 15\nresultado.rows → [{ id: 15, … }]", "c": "Recuperar"}], "desc": "ciclo"}}, "pestanas": {"crud": {"tabs": [ ["Create", "<pre class=\"codigo compacto\"><code><span class=\"kw\">async</span> crear(nombre, email) {\n  <span class=\"kw\">const</span> r = <span class=\"kw\">await</span> this.pool.query(\n    <span class=\"str\">'INSERT INTO usuarios (nombre, email) VALUES ($1, $2) RETURNING id'</span>,\n    [nombre, email]);\n  <span class=\"kw\">return</span> r.rows[0].id;\n}</code></pre>"], ["Read", "<pre class=\"codigo compacto\"><code><span class=\"kw\">async</span> obtenerPorId(id) {\n  <span class=\"kw\">const</span> r = <span class=\"kw\">await</span> this.pool.query(\n    <span class=\"str\">'SELECT id, nombre, email FROM usuarios WHERE id = $1'</span>, [id]);\n  <span class=\"kw\">return</span> r.rows[0] || <span class=\"kw\">null</span>;\n}</code></pre>"], ["Update", "<pre class=\"codigo compacto\"><code><span class=\"kw\">async</span> actualizar(id, nombre) {\n  <span class=\"kw\">const</span> r = <span class=\"kw\">await</span> this.pool.query(\n    <span class=\"str\">'UPDATE usuarios SET nombre = $1 WHERE id = $2'</span>, [nombre, id]);\n  <span class=\"kw\">return</span> r.rowCount &gt; 0;\n}</code></pre>"], ["Delete", "<pre class=\"codigo compacto\"><code><span class=\"kw\">async</span> eliminar(id) {\n  <span class=\"kw\">const</span> r = <span class=\"kw\">await</span> this.pool.query(\n    <span class=\"str\">'DELETE FROM usuarios WHERE id = $1'</span>, [id]);\n  <span class=\"kw\">return</span> r.rowCount &gt; 0;\n}</code></pre>"] ], "desc": "crud"}}, "retos": {
        "ciclo": {"q": "¿En qué momento queda fija la estructura de la consulta?", "ops": [["Al preparar, antes de recibir los valores", true, "Sí: por eso ningún valor puede cambiarla después."], ["Al vincular, cuando llegan los valores", false, "Los valores llegan a una estructura que ya existe. ¿Cuándo se creó?"], ["Al recuperar las filas", false, "Para entonces la consulta ya se ejecutó. ¿Cuándo se analizó?"]], "desc": "ciclo"},
        "credenciales": {"q": "La clave de la base de datos se subió a un repositorio público y se borró en el siguiente commit. ¿Qué va primero?", "ops": [["Cambiar la clave en la base de datos", true, "Sí: la clave sigue en el historial de Git, así que hay que darla por robada."], ["Nada: la clave ya se borró", false, "Git guarda todas las versiones anteriores. ¿Quién pudo verla?"], ["Agregar el archivo a .gitignore", false, "Eso evita que se repita, pero la clave ya publicada sigue sirviendo."]], "desc": "credenciales"},
        "crud": {"q": "¿Qué devuelve <code>eliminar(id)</code> si ese id no existe?", "ops": [["<code>false</code>", true, "Sí: no se borró ninguna fila, así que rowCount es 0."], ["<code>true</code>", false, "La consulta no falla, pero mira qué se compara: <code>rowCount &gt; 0</code>."], ["<code>null</code>", false, "Eso lo devuelve <code>obtenerPorId</code>. Mira el return de eliminar."]], "desc": "crud"},
        "cifrado": {"q": "Alguien roba el disco del servidor de la base de datos. ¿Qué protege los números de cuenta?", "ops": [["El cifrado en reposo", true, "Sí: sin la llave, los datos del disco no se pueden leer. Por eso la llave se guarda aparte."], ["TLS", false, "TLS protege los datos mientras viajan. ¿Estos datos viajan o están guardados?"], ["Un hash que luego se descifra", false, "Un hash no se descifra nunca, y el número de cuenta hay que volver a usarlo."]], "desc": "cifrado"},
        "conexion": {"q": "Una app se conecta como <code>postgres</code>, con una clave robusta en una variable de entorno. ¿Qué se corrige?", "ops": [["El user: uno propio, con pocos privilegios", true, "Sí: postgres es administrador; si roban esa cuenta, roban todo."], ["El password: debe ir en el código", false, "En el código quedaría expuesto. La clave está bien donde está."], ["Nada: la clave es robusta", false, "Mira la tarjeta user: ¿qué puede hacer la cuenta postgres?"]], "desc": "conexion"}
    }, "alternar": {"credenciales": {"estados": [ ["Clave escrita en el código", "<pre class=\"codigo compacto\"><code><span class=\"cm\">// db.js (se sube a GitHub con el resto del proyecto)</span>\n<span class=\"kw\">const</span> pool = <span class=\"kw\">new</span> Pool({\n  host: <span class=\"str\">'db.mitienda.co'</span>, user: <span class=\"str\">'app_tienda'</span>,\n  password: <span class=\"str\">'Clave123'</span>, database: <span class=\"str\">'tienda'</span> });</code></pre><p class=\"nota alerta\">Si el repositorio es público, o se filtra, cualquiera tiene la llave de la base de datos. Y aunque se borre después, la clave queda en el historial de Git.</p>", "alerta"], ["Variables de entorno", "<pre class=\"codigo compacto\"><code><span class=\"cm\">// db.js</span>\n<span class=\"kw\">require</span>(<span class=\"str\">'dotenv'</span>).config();\n<span class=\"kw\">const</span> pool = <span class=\"kw\">new</span> Pool({\n  host: process.env.DB_HOST, user: process.env.DB_USER,\n  password: process.env.DB_PASS, database: process.env.DB_NAME });</code></pre><pre class=\"codigo compacto\"><code><span class=\"cm\"># .gitignore</span>\n.env</code></pre><p class=\"nota\">El archivo <code>.env</code> vive solo en cada máquina y nunca entra a Git. En producción se usa un gestor de secretos (vault) del proveedor.</p>"] ], "desc": "credenciales"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Distingues el hash del cifrado.", "cats": [ ["hash", "Hash (irreversible)"], ["cif", "Cifrado (reversible)"] ], "filas": [ ["La contraseña de los clientes.", "hash", "Nunca hace falta recuperarla: solo compararla.", "¿Alguna vez hay que leerla otra vez?"], ["El número de la tarjeta para cobros recurrentes.", "cif", "Hay que poder usarlo de nuevo: se cifra.", "¿Hay que volver a usar el dato original?"], ["El número de documento de identidad.", "cif", "Se necesita para facturar o verificar: se cifra.", "¿Se necesita el dato original?"], ["El PIN de acceso a la app.", "hash", "Como una contraseña: solo se compara.", "¿Se compara o se lee?"] ]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Ya no concatenas.", "preguntas": [{"q": "<code>\"UPDATE clientes SET correo = '\" + correo + \"' WHERE id = \" + id</code>", "ops": [ ["<code>pool.query(\"UPDATE clientes SET correo = $1 WHERE id = $2\", [correo, id])</code>", "¡Bien! Cada dato en su marcador, en orden."], ["<code>pool.query(\"UPDATE clientes SET correo = $1 WHERE id = $1\", [correo, id])</code>", "Usa $1 dos veces: el id recibiría el correo."], ["<code>pool.query(\"UPDATE clientes SET correo = $2 WHERE id = $1\", [correo, id])</code>", "El orden de los valores no coincide con los marcadores."] ]}, {"q": "<code>\"DELETE FROM pedidos WHERE cliente = '\" + nombre + \"'\"</code>", "ops": [ ["<code>pool.query(\"DELETE FROM pedidos WHERE cliente = $1\", [nombre])</code>", "¡Bien!"], ["<code>pool.query(\"DELETE FROM pedidos WHERE cliente = '\" + nombre.trim() + \"'\")</code>", "trim() limpia espacios, pero sigue concatenando."], ["<code>pool.query(\"DELETE FROM pedidos\")</code>", "¡Borraría todos los pedidos!"] ]}]}, "m3": {"tipo": "clasifica", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Cifras lo sensible y no más.", "cats": [ ["si", "Cifrar en reposo"], ["no", "No hace falta"] ], "filas": [ ["El diagnóstico y la historia clínica.", "si", "Dato sensible: se cifra.", "¿Qué pasaría si se filtra?"], ["El nombre de los servicios que ofrece la clínica.", "no", "Es información pública.", "¿Es un dato privado?"], ["El número de cuenta bancaria del dueño de la mascota.", "si", "Dato financiero: se cifra.", "¿Sirve para un fraude?"], ["La fecha en que se creó el registro.", "no", "No es sensible, y cifrarla impediría ordenar por fecha.", "¿Necesita protección o se usa para ordenar?"] ]}}};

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
    const QUIZ = [{"pregunta": "¿Por qué la separación entre la fase de «preparar» y la fase de «ejecutar» es la razón técnica fundamental de la efectividad de las consultas preparadas?", "opciones": ["Porque hace que las consultas se ejecuten más rápido", "Porque el motor compila la estructura de la consulta antes de recibir los valores, que luego se tratan exclusivamente como datos literales", "Porque elimina la necesidad de una base de datos", "Porque cifra automáticamente los datos sensibles"], "correcta": 1, "bien": "Correcto: cuando llega el valor, la estructura ya está fija.", "mal": "Repasa las fases 1 y 2 del ciclo.", "objetivo": "o1"}, {"pregunta": "¿Cuál es la práctica recomendada para gestionar las credenciales de conexión a una base de datos?", "opciones": ["Escribirlas directamente en el código fuente para mayor claridad", "Almacenarlas en variables de entorno (.env) excluidas del control de versiones mediante .gitignore", "Enviarlas por correo electrónico al equipo de desarrollo", "Guardarlas en un comentario dentro del código"], "correcta": 1, "bien": "Correcto: así nunca llegan al repositorio.", "mal": "Compara las dos versiones de db.js.", "objetivo": "o2"}, {"pregunta": "¿Cuál es la diferencia fundamental entre el hash de una contraseña y el cifrado de un número de tarjeta de crédito?", "opciones": ["No hay diferencia, ambos son el mismo proceso", "El hash es reversible y el cifrado no", "El hash es una transformación irreversible; el cifrado de la tarjeta debe poder revertirse para su uso posterior", "El hash solo se usa en bases de datos NoSQL"], "correcta": 2, "bien": "Correcto: la contraseña solo se compara; la tarjeta se vuelve a usar.", "mal": "Repasa la tarjeta «Hash (no es cifrado)».", "objetivo": "o3"}, {"pregunta": "¿Qué protocolo se utiliza principalmente para el cifrado de datos EN TRÁNSITO?", "opciones": ["Hash bcrypt", "TLS (que protege HTTPS y puede cifrar la conexión con la base de datos)", "Base64", "AES únicamente en el disco duro"], "correcta": 1, "bien": "Correcto: TLS protege los datos mientras viajan.", "mal": "Base64 es una codificación, no un cifrado.", "objetivo": "o3"}, {"pregunta": "¿Por qué cifrar TODOS los campos de una base de datos no es necesariamente una práctica recomendada?", "opciones": ["Porque el cifrado está prohibido por ley en Colombia", "Porque introduce complejidad y costo de rendimiento innecesarios en campos que no son sensibles, sin aportar beneficio real de seguridad", "Porque las bases de datos modernas no permiten cifrar ningún campo", "Porque el cifrado elimina automáticamente la necesidad de autenticación"], "correcta": 1, "bien": "Correcto: se cifra lo sensible.", "mal": "Recuerda la fecha de creación del registro en la Misión 3.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Manejas la base de datos de forma segura." } }
    });
})();
