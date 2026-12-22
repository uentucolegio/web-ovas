/* =========================================================
   OVA «Manejo de errores y respuestas HTTP» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-manejo-errores-respuestas-http-v1',
        xpMax: 150,
        descubrimientos: ["filtrar", "familias", "json", "logging", "arbol"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"familias": {"items": [ ["message-circle", "1xx · Informativo", "La petición se recibió y sigue en proceso. Casi no se usa en APIs."], ["circle-check", "2xx · Éxito", "200 OK, 201 Created (se creó un recurso), 204 No Content."], ["arrow-right", "3xx · Redirección", "301 movido de forma permanente, 304 sin cambios."], ["user", "4xx · Error del cliente", "400 datos inválidos, 401 no autenticado, 403 sin permiso, 404 no existe. El cliente puede corregirlo."], ["server", "5xx · Error del servidor", "500 error interno, 503 no disponible. El cliente no puede corregirlo, y la respuesta no debe revelar detalles."] ], "desc": "familias", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {
        "filtrar": {"q": "Un usuario reporta «Ocurrió un error inesperado» y su request_id. ¿Dónde busca el equipo el detalle?", "ops": [["En el log interno, con ese request_id", true, "Sí: el detalle queda dentro y el request_id lo conecta con el reporte."], ["En la respuesta que vio el usuario", false, "Esa respuesta es genérica a propósito. ¿Dónde quedó el detalle?"], ["En producción, con el modo desarrollo", false, "Así se mostraría el detalle a todos, también a un atacante."]], "desc": "filtrar"},
        "familias": {"q": "Una app pide un producto con un id mal escrito y no lo encuentra. ¿Qué familia corresponde?", "ops": [["4xx: lo puede corregir el cliente", true, "Sí: es un 404 y se arregla enviando el id correcto."], ["5xx: falló el servidor", false, "El servidor funcionó bien. ¿Quién envió el dato equivocado?"], ["2xx: el servidor sí respondió", false, "Responder no es tener éxito. ¿Se entregó el producto?"]], "desc": "familias"},
        "logging": {"q": "Ana escribe mal su contraseña. ¿Qué línea puede ir al log?", "ops": [["<code>POST /login usuario=ana 401</code>", true, "Sí: dice qué pasó y a quién, sin secretos."], ["<code>POST /login usuario=ana clave=Montria26 401</code>", false, "Una clave equivocada suele parecerse mucho a la real."], ["<code>POST /login usuario=ana sid=f3a9c17e8b2d 401</code>", false, "Quien lea el log podría usar esa cookie de sesión."]], "desc": "logging"},
        "arbol": {"q": "<code>DELETE /productos/7</code> funcionó y la API no devuelve ningún dato. ¿Qué código es?", "ops": [["204", true, "Sí: éxito sin contenido."], ["200", false, "Tuvo éxito, pero 200 acompaña una respuesta con datos."], ["404", false, "El producto existía y se borró. ¿La petición tuvo éxito?"]], "desc": "arbol"}
    }, "alternar": {"filtrar": {"estados": [ ["Modo desarrollo en producción", "<pre class=\"codigo compacto\"><code>Error: Table 'tienda.productos_v2' doesn't exist\n    at consultar (/var/www/tienda/src/db.js:47:13)\n    at /var/www/tienda/src/rutas/productos.js:22:5\n    code: 'ER_NO_SUCH_TABLE' · MySQL 8.0.34 · Node.js v20.11.0</code></pre><p class=\"nota alerta\">El atacante acaba de aprender el nombre de una tabla, la ruta del servidor, el motor y su versión: menos esfuerzo para el siguiente ataque.</p>", "alerta"], ["Producción bien configurada", "<pre class=\"codigo compacto\"><code>HTTP/1.1 500 Internal Server Error\n{ <span class=\"str\">\"success\"</span>: <span class=\"kw\">false</span>, <span class=\"str\">\"error\"</span>: {\n    <span class=\"str\">\"code\"</span>: <span class=\"str\">\"INTERNAL_SERVER_ERROR\"</span>,\n    <span class=\"str\">\"message\"</span>: <span class=\"str\">\"Ocurrió un error inesperado. Intente nuevamente.\"</span>,\n    <span class=\"str\">\"request_id\"</span>: <span class=\"str\">\"6f1c2a9e-…\"</span> } }</code></pre><p class=\"nota\">El detalle completo va solo al <b>log interno</b>, marcado con el mismo request_id. El usuario recibe un mensaje genérico.</p>"] ], "desc": "filtrar"}, "logging": {"estados": [ ["Sí registrar", "<ul class=\"lista-k\"><li>Fecha y hora</li><li>IP de origen</li><li>Usuario (identificador)</li><li>Endpoint y método</li><li>Código de resultado</li><li>request_id</li></ul><p class=\"nota\">Quién, cuándo, qué endpoint y con qué resultado: lo necesario para diagnosticar y detectar ataques.</p>"], ["Nunca registrar", "<ul class=\"lista-k\"><li>Contraseñas, ni siquiera las equivocadas</li><li>Tokens o cookies de sesión completos</li><li>Números de tarjeta o de documento</li><li>Datos médicos o biométricos</li><li>Respuestas a preguntas de seguridad</li></ul><p class=\"nota alerta\">Un log mal hecho es otra fuente de fuga. En Colombia, la Ley 1581 de 2012 (habeas data) protege los datos personales también en los registros.</p>", "alerta"] ], "desc": "logging"}}, "codigo": {"json": {"pasos": [{"l": [2, 3], "out": "log interno ← { requestId: \"6f1c2a9e-…\", ruta: \"/registro\",\n  detalle: \"Error: El correo no es válido at …\" }", "nota": "El stack completo va solo al log. randomUUID genera un identificador único por petición."}, {"l": 4, "out": "err.status = 400 → status = 400", "nota": "Se respeta el código del error: un dato inválido es 400, no 500."}, {"l": [5, 6, 7, 8, 9, 10], "out": "400 { \"success\": false, \"error\": { \"code\": \"VALIDATION_ERROR\",\n  \"message\": \"El correo no es válido\", \"field\": \"email\",\n  \"timestamp\": \"2026-08-06T10:30:00Z\", \"request_id\": \"6f1c2a9e-…\" } }", "nota": "<b>code</b> lo lee un programa; <b>message</b>, una persona; <b>field</b> dice qué campo corregir; <b>timestamp</b> y <b>request_id</b> sirven al soporte."}, {"l": [6, 7], "out": "500 { …, \"code\": \"INTERNAL_SERVER_ERROR\",\n  \"message\": \"Ocurrió un error inesperado.\", … }", "nota": "Si se cae la base de datos (5xx), el mensaje y el código son genéricos: nunca se reenvían err.message ni err.code (por ejemplo, ECONNREFUSED) al cliente."}], "desc": "json", "inicio": "Pulsa Ejecutar: llega un registro con un correo inválido."}}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Tus respuestas dicen exactamente qué pasó.", "cats": [ ["201", "201"], ["400", "400"], ["401", "401"], ["404", "404"], ["500", "500"] ], "filas": [ ["POST /productos creó el producto correctamente.", "201", "Se creó un recurso.", "Tuvo éxito y creó algo."], ["El registro llega con un correo sin arroba.", "400", "Datos inválidos: error del cliente.", "El cliente envió algo mal."], ["GET /perfil llega sin token.", "401", "No se sabe quién es.", "¿Falta identidad o permiso?"], ["GET /productos/999 y ese producto no existe.", "404", "El recurso no existe.", "¿Qué pasa con el producto 999?"], ["La base de datos se cayó en medio de la consulta.", "500", "Error interno: el cliente no puede corregirlo.", "¿El cliente puede hacer algo?"] ]}, "m2": {"tipo": "lineas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Detectaste la fuerza bruta y la inyección.", "lineas": ["08:12:03  192.168.1.45   GET  /productos?id=15                    200", "08:14:11  203.0.113.77   POST /login usuario=admin           fallo 401", "08:14:13  203.0.113.77   POST /login usuario=admin           fallo 401", "08:14:15  203.0.113.77   POST /login usuario=admin           fallo 401", "08:14:17  203.0.113.77   POST /login usuario=admin           fallo 401", "08:14:19  203.0.113.77   POST /login usuario=admin           fallo 401", "08:20:44  192.168.1.50   GET  /productos?categoria=electronica 200", "08:31:02  198.51.100.23  GET  /productos?id=1' OR '1'='1      500", "08:31:05  198.51.100.23  GET  /productos?id=1;DROP TABLE usuarios;-- 500", "08:45:12  192.168.1.60   GET  /perfil                         200", "09:02:37  203.0.113.77   POST /login usuario=admin           fallo 401"], "correctas": [1, 2, 3, 4, 5, 7, 8, 10], "log": true, "porque": {"0": "es tráfico normal.", "6": "es tráfico normal.", "9": "es tráfico normal."}, "pista": "Busca la misma IP fallando una y otra vez, y parámetros con SQL.", "explica": "203.0.113.77 intenta fuerza bruta contra admin (5 fallos en 8 s y otro a las 09:02). 198.51.100.23 prueba inyección SQL, y el 500 sugiere que la entrada llegó al motor sin parametrizar."}, "m3": {"tipo": "clasifica", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Tus logs sirven sin filtrar secretos.", "cats": [ ["si", "Se registra"], ["no", "Nunca se registra"] ], "filas": [ ["La IP de origen.", "si", "Sirve para detectar ataques.", "¿Ayuda a diagnosticar?"], ["La contraseña que escribió el usuario.", "no", "Nunca, ni siquiera si está equivocada.", "Puede ser casi la contraseña real."], ["El request_id.", "si", "Conecta el reporte del usuario con el log.", "¿Es un secreto?"], ["El token JWT completo.", "no", "Quien lea el log podría usarlo.", "¿Qué pasaría si alguien lo copia?"], ["El número de documento sin cifrar.", "no", "Es un dato personal protegido.", "Piensa en la Ley 1581."] ]}}};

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


    const hojasVistas = new Set();
    function verHoja(b) {
        const [c, t] = b.dataset.arbol.split('|');
        $$('.hoja-k').forEach(x => x.classList.toggle('activa', x === b));
        b.classList.add('vista'); hojasVistas.add(c);
        $('[data-arbol-titulo]').textContent = c;
        $('[data-arbol-texto]').textContent = t;
        if (hojasVistas.size >= 4) comprobar('arbol', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Por qué un mensaje de error con la traza completa del stack (stack trace) no debería mostrarse nunca a un usuario final en producción?", "opciones": ["Porque hace que la página cargue más lento", "Porque revela información técnica interna (rutas, versiones, estructura) que reduce el esfuerzo del atacante para explotar vulnerabilidades", "Porque ocupa demasiado espacio en pantalla", "Porque los navegadores antiguos no lo soportan"], "correcta": 1, "bien": "Correcto: es reconocimiento gratis para el atacante.", "mal": "Repasa el modo desarrollo en producción.", "objetivo": "o1"}, {"pregunta": "Una API devuelve código 200 (OK) incluso cuando hay un error de validación, con el detalle solo en el cuerpo de la respuesta. ¿Cuál es el problema y el código correcto?", "opciones": ["No hay ningún problema, es una práctica válida", "Es incorrecto: debería usar un código 4xx (como 400 Bad Request) para que el cliente identifique el error sin inspeccionar el cuerpo", "Debería usar código 500, ya que todo error es responsabilidad del servidor", "Debería usar código 301 para redirigir al usuario"], "correcta": 1, "bien": "Correcto: el código debe decir lo que pasó.", "mal": "Un dato inválido es un error del cliente.", "objetivo": "o2"}, {"pregunta": "De una petición de login fallida, ¿qué información es seguro registrar en los logs y cuál nunca debe almacenarse?", "opciones": ["Se puede registrar la contraseña completa para auditoría", "Es seguro registrar IP, usuario y resultado (fallo); nunca debe registrarse la contraseña en texto plano", "No se debe registrar ningún dato de intentos fallidos", "Solo se debe registrar la hora, ningún otro dato"], "correcta": 1, "bien": "Correcto: sin los intentos fallidos no se detectaría la fuerza bruta.", "mal": "Repasa la Misión 3.", "objetivo": "o4"}, {"pregunta": "¿Cuál es el valor principal de incluir un request ID en las respuestas de error de una API?", "opciones": ["Permite al equipo de soporte correlacionar el reporte del usuario con el registro detallado en los logs del servidor, sin exponer información técnica", "Sirve para cifrar automáticamente la respuesta", "Reemplaza la necesidad de usar códigos de estado HTTP", "Es un requisito exclusivo de las APIs GraphQL"], "correcta": 0, "bien": "Correcto: el usuario reporta el id y soporte encuentra el detalle.", "mal": "El mismo id aparece en la respuesta y en el log.", "objetivo": "o5"}, {"pregunta": "¿Qué diferencia fundamental existe entre los códigos de estado 4xx y 5xx?", "opciones": ["No hay ninguna diferencia real, son intercambiables", "4xx indica un error atribuible al cliente; 5xx indica un error interno del servidor que el cliente no puede corregir por sí mismo", "4xx es para APIs REST y 5xx es exclusivo de aplicaciones web tradicionales", "4xx solo se usa en desarrollo, nunca en producción"], "correcta": 1, "bien": "Correcto.", "mal": "Repasa las familias de códigos.", "objetivo": "o2"}, {"pregunta": "En la respuesta de error estándar, ¿qué campo le permite a un programa cliente reaccionar sin leer el texto del mensaje?", "opciones": ["code, por ejemplo «VALIDATION_ERROR»", "message", "timestamp", "success"], "correcta": 0, "bien": "Correcto: el code es estable y lo lee una máquina; el message lo lee una persona.", "mal": "Repasa el paso 3 del middleware.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.arbol) return verHoja(b);
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Manejas los errores y las respuestas HTTP de forma segura." } }
    });
})();
