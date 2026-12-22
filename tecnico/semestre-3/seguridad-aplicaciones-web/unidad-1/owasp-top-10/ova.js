/* =========================================================
   OVA «OWASP Top 10» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-owasp-top-10-v1',
        xpMax: 150,
        descubrimientos: ["top10", "inyeccion", "corregido", "dominios", "cve"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"top10": {"items": [ ["shield-check", "A01 · Pérdida de control de acceso", "<i>Broken Access Control</i>. Un usuario actúa fuera de sus permisos, por ejemplo cambia el id en la URL y ve datos ajenos. <b>Sube al primer puesto en 2021.</b>"], ["shield-check", "A02 · Fallas criptográficas", "<i>Cryptographic Failures</i>. Cifrado ausente o débil para datos en tránsito o en reposo, o contraseñas con un hash débil. <b>Antes se llamaba «Sensitive Data Exposure»</b>: el nombre ahora apunta a la causa."], ["shield-check", "A03 · Inyección", "<i>Injection</i>. Datos del usuario que se interpretan como código: SQL, comandos… <b>Ahora incluye XSS</b>, porque comparte la misma raíz: entrada sin validar que termina ejecutándose (en el navegador)."], ["shield-check", "A04 · Diseño inseguro", "<i>Insecure Design</i>. Fallas de diseño que ninguna implementación arregla. Categoría nueva en 2021."], ["shield-check", "A05 · Configuración incorrecta", "<i>Security Misconfiguration</i>. Credenciales por defecto, errores detallados en producción, servicios innecesarios. Absorbe XXE."], ["shield-check", "A06 · Componentes vulnerables", "<i>Vulnerable and Outdated Components</i>. Librerías y frameworks con fallos conocidos (CVE) sin actualizar."], ["shield-check", "A07 · Fallas de identificación y autenticación", "<i>Identification and Authentication Failures</i>. Contraseñas débiles, sin límite de intentos, sesiones mal manejadas."], ["shield-check", "A08 · Fallas de integridad", "<i>Software and Data Integrity Failures</i>. Actualizaciones, dependencias o datos que no se verifican. Categoría nueva; absorbe la deserialización insegura."], ["shield-check", "A09 · Fallas de registro y monitoreo", "<i>Security Logging and Monitoring Failures</i>. Sin registros ni alertas, un ataque pasa sin detectarse."], ["shield-check", "A10 · SSRF", "<i>Server-Side Request Forgery</i>. El servidor hace peticiones a direcciones que controla el atacante. Entra en 2021."] ], "desc": "top10", "una": true, "nota": false, "pista": null}, "dominios": {"items": [ ["user-check", "Acceso y autenticación", "<b>A01</b> Pérdida de control de acceso · <b>A07</b> Fallas de identificación y autenticación."], ["search", "Entrada y validación", "<b>A03</b> Inyección · <b>A10</b> SSRF: el dato externo llega a donde no debía."], ["lock", "Datos y criptografía", "<b>A02</b> Fallas criptográficas · <b>A08</b> Fallas de integridad del software y los datos."], ["cog", "Configuración y componentes", "<b>A05</b> Configuración incorrecta · <b>A06</b> Componentes vulnerables y desactualizados."], ["scan-search", "Diseño y monitoreo", "<b>A04</b> Diseño inseguro · <b>A09</b> Fallas de registro y monitoreo."] ], "desc": "dominios", "nota": false, "pista": null}}, "pasos": {"cve": {"pasos": [{"t": "Descubrimiento", "x": "Alguien encuentra el fallo: un investigador, el propio equipo… o un atacante."}, {"t": "Reporte responsable", "x": "Se avisa al fabricante en privado para que prepare la corrección."}, {"t": "Publicación del CVE", "x": "<b>CVE</b> (Common Vulnerabilities and Exposures): identificador público y único del fallo, por ejemplo CVE-2021-44228."}, {"t": "Parche disponible", "x": "El fabricante publica la versión corregida."}, {"t": "Aplicación del parche", "x": "Cada equipo actualiza su sistema. Desde que el fallo se hace público hasta este momento corre la <b>ventana de exposición</b>: el periodo de mayor riesgo, porque aparecen exploits automatizados."}], "desc": "cve"}}, "pestanas": {"edicion2025": {"tabs": [ ["La lista de 2025", "<ol class=\"lista-2025\"><li><b>A01</b> Pérdida de control de acceso</li><li><b>A02</b> Configuración de seguridad incorrecta</li><li><b>A03</b> Fallas en la cadena de suministro de software</li><li><b>A04</b> Fallas criptográficas</li><li><b>A05</b> Inyección</li><li><b>A06</b> Diseño inseguro</li><li><b>A07</b> Fallas de autenticación</li><li><b>A08</b> Fallas en la integridad del software o de los datos</li><li><b>A09</b> Fallas en el registro, alerta y monitoreo</li><li><b>A10</b> Manejo inadecuado de condiciones excepcionales</li></ol>"], ["Qué cambió", "<ul><li><b>Es nueva</b> A10: errores mal manejados que dejan la aplicación en un estado inseguro.</li><li><b>Se amplió</b> Componentes vulnerables (A06:2021): ahora es A03 y cubre toda la cadena de suministro.</li><li><b>SSRF</b> (A10:2021) quedó dentro de A01.</li><li><b>Sube</b> Configuración incorrecta, del 5.º al 2.º.</li><li><b>Bajan</b> Fallas criptográficas (2.º al 4.º), Inyección (3.º al 5.º) y Diseño inseguro (4.º al 6.º).</li></ul>"] ], "desc": null}, "evolucion": {"tabs": [ ["Se fusionó", "<ul><li><b>XSS</b> (A07:2017) pasa a <b>A03 Inyección</b>.</li><li><b>XXE</b> (A04:2017) pasa a <b>A05 Configuración incorrecta</b>.</li><li><b>Deserialización insegura</b> (A08:2017) pasa a <b>A08 Fallas de integridad</b>.</li></ul>"], ["Es nuevo", "<ul><li><b>A04 Diseño inseguro</b>: la seguridad empieza en el diseño.</li><li><b>A08 Fallas de integridad del software y los datos</b>.</li><li><b>A10 SSRF</b>, que entra por la encuesta a la comunidad.</li></ul>"], ["Cambió de puesto", "<ul><li><b>Pérdida de control de acceso</b>: del 5.º al <b>1.º</b>.</li><li><b>Exposición de datos sensibles</b> se renombra <b>Fallas criptográficas</b>: del 3.º al 2.º.</li><li><b>Inyección</b>: del 1.º al 3.º.</li><li><b>Autenticación rota</b>: del 2.º al 7.º.</li></ul>"] ], "desc": null}}, "retos": {
        "top10": {"q": "Un atacante logra que el servidor pida una dirección interna que él eligió. ¿Qué categoría de 2021 es?", "ops": [["A10 · SSRF", true, "Sí: la petición la hace el servidor, hacia donde quiere el atacante."], ["A03 · Inyección", false, "Ningún dato se ejecuta como código. ¿Quién hace la petición?"], ["A08 · Fallas de integridad", false, "No se trata de una actualización o un dato sin verificar. ¿Quién hace la petición?"]], "desc": "top10"},
        "inyeccion": {"q": "¿Por qué el atacante entra sin saber la contraseña?", "ops": [["Su texto cambia la condición y anula la contraseña", true, "Sí: la condición siempre es verdadera y el resto queda comentado."], ["Adivina la contraseña tras muchos intentos", false, "Eso es fuerza bruta. Mira qué queda después de <code>-- </code>."], ["Descifra la contraseña guardada", false, "La contraseña ni siquiera se compara. Mira qué queda después de <code>-- </code>."]], "desc": "inyeccion"},
        "corregido": {"q": "En la versión corregida, ¿qué hace MySQL con <code>1 OR 1=1</code>?", "ops": [["Lo trata como un solo valor", true, "Sí: la estructura ya está fija y ese texto no puede cambiarla."], ["Le borra las palabras de SQL", false, "No se borra nada: el dato llega completo, pero aparte de la estructura."], ["Lo ejecuta y devuelve todo", false, "Eso pasa en la versión vulnerable. ¿Qué cambia con el <code>?</code>?"]], "desc": "corregido"},
        "dominios": {"q": "Una tienda guarda los números de tarjeta sin cifrar. ¿Qué dominio debe reforzar primero?", "ops": [["Datos y criptografía", true, "Sí: es A02, fallas criptográficas."], ["Entrada y validación", false, "El dato entró bien. El problema es cómo se guarda."], ["Configuración y componentes", false, "No es una clave de fábrica ni una librería vieja. ¿Cómo se guarda el dato?"]], "desc": "dominios"},
        "cve": {"q": "¿Cuándo se cierra la ventana de exposición de tu aplicación?", "ops": [["Cuando tu equipo aplica el parche", true, "Sí: hasta ese momento tu servidor sigue con la versión vulnerable."], ["Cuando el fabricante publica el parche", false, "El parche ya existe, pero ¿tu servidor ya lo tiene?"], ["Cuando se publica el CVE", false, "Ahí empieza el mayor riesgo: todos conocen el fallo."]], "desc": "cve"}
    }, "alternar": {"inyeccion": {"estados": [ ["Entrada normal", "<div class=\"consola-fija\"><p class=\"nota-mini\">Correo escrito en el formulario:</p><pre class=\"codigo compacto\"><code>ana@correo.co</code></pre><p class=\"nota-mini\">Consulta que arma el servidor al concatenar:</p><pre class=\"codigo compacto\"><code><span class=\"kw\">SELECT</span> * <span class=\"kw\">FROM</span> usuarios\n<span class=\"kw\">WHERE</span> email = <span class=\"str\">'ana@correo.co'</span> <span class=\"kw\">AND</span> pass = <span class=\"str\">'…'</span>;</code></pre></div><p class=\"nota\">Solo coincide la fila de Ana, si la contraseña es correcta.</p>"], ["Entrada maliciosa", "<div class=\"consola-fija\"><p class=\"nota-mini\">Correo escrito en el formulario:</p><pre class=\"codigo compacto\"><code>' OR '1'='1' -- </code></pre><p class=\"nota-mini\">Consulta que arma el servidor al concatenar:</p><pre class=\"codigo compacto\"><code><span class=\"kw\">SELECT</span> * <span class=\"kw\">FROM</span> usuarios\n<span class=\"kw\">WHERE</span> email = <span class=\"str\">''</span> <span class=\"kw\">OR</span> <span class=\"str\">'1'</span>=<span class=\"str\">'1'</span> -- <span class=\"str\">' AND pass = '</span>…';</code></pre></div><p class=\"nota alerta\"><b>'1'='1'</b> siempre es verdadero y <b>-- </b> comenta el resto, incluida la contraseña: el atacante entra sin credenciales. (En MySQL, <code>--</code> necesita un espacio después.)</p>"] ], "desc": "inyeccion"}, "corregido": {"estados": [ ["Versión vulnerable", "<pre class=\"codigo compacto\"><code><span class=\"cm\">// VULNERABLE: concatena la entrada del usuario (A03 Inyección)</span>\napp.get(<span class=\"str\">'/productos'</span>, <span class=\"kw\">async</span> (req, res) =&gt; {\n  <span class=\"kw\">const</span> id = req.query.id;\n  <span class=\"kw\">const</span> sql = <span class=\"str\">\"SELECT * FROM productos WHERE id = \"</span> + id;\n  <span class=\"kw\">const</span> [resultado] = <span class=\"kw\">await</span> conexion.query(sql);\n  res.json(resultado);\n});</code></pre><p class=\"nota alerta\">Con <code>/productos?id=1 OR 1=1</code> la consulta devuelve <b>todos</b> los productos: el dato se volvió parte del SQL.</p>"], ["Versión corregida", "<pre class=\"codigo compacto\"><code><span class=\"cm\">// CORREGIDO: consulta parametrizada con mysql2</span>\napp.get(<span class=\"str\">'/productos'</span>, <span class=\"kw\">async</span> (req, res) =&gt; {\n  <span class=\"kw\">const</span> id = req.query.id;\n  <span class=\"kw\">const</span> [resultado] = <span class=\"kw\">await</span> conexion.execute(\n    <span class=\"str\">\"SELECT * FROM productos WHERE id = ?\"</span>, [id]);\n  res.json(resultado);\n});</code></pre><p class=\"nota\">El <code>?</code> es un parámetro vinculado: con <code>execute()</code>, mysql2 envía primero la estructura y después el dato, que nunca se interpreta como SQL. <code>1 OR 1=1</code> llega como un solo dato: MySQL lo compara como valor y a lo sumo devuelve el producto 1, nunca todos.</p>"] ], "desc": "corregido"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Reconoces las categorías en casos reales.", "cats": [ ["a01", "A01"], ["a02", "A02"], ["a03", "A03"], ["a05", "A05"], ["a06", "A06"], ["a07", "A07"], ["a08", "A08"], ["a09", "A09"] ], "filas": [ ["Un usuario cambia <code>/pedidos/15</code> por <code>/pedidos/16</code> y ve el pedido de otra persona.", "a01", "A01: el servidor no verifica que el pedido sea suyo.", "¿El sistema revisa qué puede ver cada usuario?"], ["El sitio guarda las contraseñas con MD5 y el formulario de pago va por HTTP.", "a02", "A02: hash débil para las contraseñas y datos sin cifrar en tránsito.", "Piensa en cómo se protegen los datos."], ["El buscador arma la consulta SQL sumando el texto que escribe el usuario.", "a03", "A03: el dato del usuario se vuelve código SQL.", "El dato termina dentro de la consulta."], ["El panel de administración sigue con el usuario <code>admin</code> y la clave <code>admin</code>.", "a05", "A05: configuración por defecto en producción.", "Nadie cambió la configuración inicial."], ["El proyecto usa una versión de una librería con un CVE publicado hace un año.", "a06", "A06: componente con un fallo conocido sin actualizar.", "El fallo ya es público y tiene identificador."], ["El login acepta miles de intentos seguidos con claves distintas.", "a07", "A07: la autenticación no limita los intentos.", "Falla la forma de comprobar quién entra."], ["La app instala actualizaciones sin comprobar de dónde vienen.", "a08", "A08: no se verifica la integridad del software.", "Nadie comprueba que el archivo sea el original."], ["Hubo 5.000 accesos fallidos en la noche y nadie recibió una alerta.", "a09", "A09: sin monitoreo ni alertas, el ataque pasa sin detectarse.", "El ataque ocurrió. ¿Quién se enteró?"] ]}, "m2": {"tipo": "lineas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Encontraste la inyección y el control de acceso roto.", "lineas": ["<span class=\"cm\">// Fragmento 1: búsqueda de clientes</span>", "<span class=\"kw\">const</span> sql = <span class=\"str\">\"SELECT * FROM clientes WHERE nombre = '\"</span> + req.query.q + <span class=\"str\">\"'\"</span>;", "<span class=\"kw\">const</span> [filas] = <span class=\"kw\">await</span> conexion.query(sql);", "<span class=\"cm\">// Fragmento 2: registro de usuarios</span>", "<span class=\"kw\">const</span> hash = <span class=\"kw\">await</span> bcrypt.hash(req.body.password, 12);", "<span class=\"kw\">await</span> conexion.query(<span class=\"str\">'INSERT INTO usuarios (email, password) VALUES (?, ?)'</span>, [email, hash]);", "<span class=\"cm\">// Fragmento 3: ver una factura</span>", "<span class=\"kw\">const</span> factura = <span class=\"kw\">await</span> Factura.findById(req.params.id);", "res.json(factura); <span class=\"cm\">// sin revisar que sea del usuario en sesión</span>"], "correctas": [1, 8], "porque": {"0": "es un comentario.", "2": "ejecuta la consulta; el fallo está en cómo se armó en la línea anterior.", "3": "es un comentario.", "4": "bcrypt con costo 12 es una buena práctica.", "5": "usa parámetros (?): está bien.", "6": "es un comentario.", "7": "buscar por id no es el problema; lo es entregar la factura sin revisar el dueño."}, "pista": "Busca concatenación de datos y respuestas que no revisan permisos.", "explica": "La línea 2 concatena (A03) y la línea 9 entrega la factura sin verificar el dueño (A01)."}}};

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
        if (r.una) $$(`[data-revela-item^="${id}|"].abierta`).forEach(x => {
            if (x === b) return;
            x.classList.remove('abierta'); x.classList.add('leida'); x.setAttribute('aria-expanded', 'false');
            $('.revela-txt', x).textContent = 'Toca para volver a ver';
        });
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
    const QUIZ = [{"pregunta": "¿Por qué OWASP integró Cross-Site Scripting (XSS) dentro de A03:2021 Injection en la edición 2021?", "opciones": ["Porque XSS comparte la misma raíz técnica de manipulación de entrada y por eso se agrupa como inyección", "Para reducir el número total de categorías a efectos de presentación", "Porque XSS dejó de ser relevante en aplicaciones modernas", "Porque XSS solo afecta APIs y no interfaces web"], "correcta": 0, "bien": "Correcto: en ambos casos un dato sin validar termina ejecutándose como código.", "mal": "Repasa la tarjeta A03: ¿qué tienen en común XSS y la inyección SQL?", "objetivo": "o2"}, {"pregunta": "Una aplicación permite a un usuario autenticado cambiar el identificador en la URL y ver los datos de otro usuario. ¿A qué categoría corresponde?", "opciones": ["Cryptographic Failures", "Broken Access Control", "Injection", "Security Misconfiguration"], "correcta": 1, "bien": "Correcto: es A01, pérdida de control de acceso.", "mal": "El servidor no revisa qué puede ver cada usuario.", "objetivo": "o1"}, {"pregunta": "¿Cuál de las siguientes describe mejor A02:2021 Cryptographic Failures?", "opciones": ["Fallos en el uso o ausencia de cifrado para proteger datos en tránsito o en reposo", "Errores en las políticas de control de acceso", "Vulnerabilidades derivadas de entradas no validadas", "Configuraciones inseguras del servidor"], "correcta": 0, "bien": "Correcto: antes se llamaba «Sensitive Data Exposure».", "mal": "Las otras opciones describen A01, A03 y A05.", "objetivo": "o1"}, {"pregunta": "¿Por qué es importante que OWASP Top 10 se actualice periódicamente?", "opciones": ["Porque el panorama de amenazas y las prácticas de explotación evolucionan con el tiempo", "Porque las empresas lo exigen anualmente por contrato", "Porque los estándares de programación cambian cada mes", "Porque las estadísticas antiguas se eliminan automáticamente"], "correcta": 0, "bien": "Correcto: por eso en 2021 aparecieron categorías nuevas y otras cambiaron de puesto.", "mal": "Repasa la evolución 2017 → 2021.", "objetivo": "o3"}, {"pregunta": "Una consulta SQL concatena directamente el dato que escribe el usuario. ¿Cuál es la corrección recomendada?", "opciones": ["Ocultar los mensajes de error que muestra la aplicación", "Pedir al usuario que no escriba comillas en el formulario", "Usar consultas parametrizadas, por ejemplo con la librería mysql2", "Cambiar el nombre de la tabla de usuarios"], "correcta": 2, "bien": "Correcto: con parámetros vinculados el dato nunca se interpreta como SQL.", "mal": "Ocultar errores o pedir cosas al usuario no corrige la causa.", "objetivo": "o4"}, {"pregunta": "Una tienda permite recuperar la cuenta respondiendo «¿cuál es tu color favorito?». El código funciona tal como se planeó. ¿Qué categoría de 2021 describe mejor el fallo?", "opciones": ["A03 Inyección", "A04 Diseño inseguro", "A06 Componentes vulnerables", "A10 SSRF"], "correcta": 1, "bien": "Correcto: el código hace lo que se diseñó; lo inseguro es la idea misma de recuperar la cuenta así.", "mal": "El código no tiene errores: el problema está en lo que se decidió antes de programar.", "objetivo": "o1"}, {"pregunta": "Un atacante explota una inyección SQL en el login de una tienda en línea. ¿Cuál es el impacto más probable?", "opciones": ["Entrar a cuentas sin credenciales y leer o alterar los datos de los clientes", "Que la página cargue un poco más lento", "Solo un cambio en el diseño visual del sitio", "Ninguno, si el sitio usa HTTPS"], "correcta": 0, "bien": "Correcto: compromete la confidencialidad y la integridad de los datos.", "mal": "Recuerda qué hace <code>' OR '1'='1' -- </code> en el login.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas el OWASP Top 10." } }
    });
})();
