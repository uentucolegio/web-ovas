/* =========================================================
   OVA «Autenticación, autorización y gestión de sesiones» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-autenticacion-autorizacion-sesiones-v1',
        xpMax: 150,
        descubrimientos: ["authn", "jwt", "verificar", "sesion", "mfa"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"authn": {"items": [ ["user-check", "Autenticación: «¿quién eres?»", "Verifica la identidad: usuario y contraseña, biometría o un segundo factor. Se hace al iniciar sesión y se puede volver a pedir antes de una acción sensible, como cambiar la contraseña."], ["shield-check", "Autorización: «¿qué puedes hacer?»", "Verifica los permisos: roles, alcances de una API o reglas por recurso. Se evalúa en <b>cada</b> petición."] ], "desc": "authn", "nota": false, "pista": null}, "jwt": {"items": [ ["file-text", "Header (rojo)", "<code>{\"alg\":\"HS256\",\"typ\":\"JWT\"}</code><br>¿Qué algoritmo de firma se usó? HS256 o RS256."], ["user", "Payload (morado)", "<code>{\"sub\":\"123\",\"rol\":\"estudiante\",<br>\"iat\":1767225600,\"exp\":1767226500}</code><br>¿Quién es y qué rol tiene? <b>exp</b> es la fecha de vencimiento en segundos desde 1970: aquí, 900 s (15 min) después de <b>iat</b>."], ["badge-check", "Signature (azul)", "HMAC-SHA256 del header y el payload con la clave secreta del servidor. ¿El token fue alterado desde que se emitió?"] ], "desc": "jwt", "nota": false, "pista": null}, "mfa": {"items": [ ["brain", "Algo que sabes", "Contraseña, PIN, pregunta secreta."], ["smartphone", "Algo que tienes", "Celular con app autenticadora, código por SMS, llave física."], ["hand", "Algo que eres", "Huella, reconocimiento facial, iris o voz."] ], "desc": "mfa", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {
        "authn": {"q": "Carlos ya inició sesión. Ahora el sistema revisa si puede cambiar las notas de un curso. ¿Qué proceso es?", "ops": [["Autorización", true, "Sí: su identidad ya se verificó; ahora se revisa si tiene permiso para esa acción."], ["Autenticación", false, "Ya se sabe quién es Carlos. ¿Qué falta revisar?"], ["Los dos al mismo tiempo", false, "La identidad se verificó al iniciar sesión. ¿Qué se pregunta el sistema ahora?"]], "desc": "authn"},
        "jwt": {"q": "Alguien copia un JWT, pero no conoce la clave secreta. ¿Qué puede hacer con él?", "ops": [["Leer el rol que lleva el payload", true, "Sí: el payload solo está codificado en Base64url. También podría usar el token hasta que venza, por eso viaja siempre por HTTPS."], ["Cambiar el rol a «admin» sin que se note", false, "Si cambia el payload, la firma deja de coincidir y el servidor lo rechaza."], ["Nada: el contenido está cifrado", false, "Repasa la nota roja: ¿está cifrado o solo codificado?"]], "desc": "jwt"},
        "sesion": {"q": "Un atacante logra inyectar JavaScript en la página (XSS). ¿Qué atributo evita que lea la cookie de sesión?", "ops": [["HttpOnly", true, "Sí: con HttpOnly, JavaScript no puede leer la cookie."], ["Secure", false, "Secure obliga a usar HTTPS, pero un script de la página igual podría leer la cookie."], ["SameSite=Lax", false, "SameSite controla el envío desde otros sitios. Aquí el script corre en tu propia página."]], "desc": "sesion"},
        "mfa": {"q": "Una app pide la huella y, después, reconocimiento facial. ¿Es MFA?", "ops": [["No: las dos son algo que eres", true, "Correcto: son dos pasos, pero de una sola categoría."], ["Sí: son dos pasos distintos", false, "No cuentan los pasos, sino las categorías. ¿De cuál es cada uno?"], ["Sí: la biometría siempre es MFA", false, "La biometría es una sola categoría: algo que eres."]], "desc": "mfa"}
    }, "alternar": {"sesion": {"estados": [ ["Cookie insegura", "<pre class=\"codigo compacto\"><code>Set-Cookie: sid=1024; Path=/</code></pre><ul class=\"lista-k mal\"><li><b>ID predecible</b> (consecutivo): basta probar 1023 o 1025 para robar otra sesión.</li><li><b>Sin expiración</b>: crece la ventana para el secuestro de sesión.</li><li><b>Sin HttpOnly</b>: un XSS lee la cookie con JavaScript.</li><li><b>Sin Secure</b>: viaja por HTTP y se puede interceptar.</li><li>Mismo ID antes y después del login: <b>fijación de sesión</b>.</li></ul>", "alerta"], ["Cookie segura", "<pre class=\"codigo compacto\"><code>Set-Cookie: sid=f3a9c17e…(128 bits aleatorios);\n  HttpOnly; Secure; SameSite=Lax; Max-Age=1200; Path=/</code></pre><ul class=\"lista-k bien\"><li><b>ID aleatorio y largo</b>: imposible de adivinar.</li><li><b>Max-Age=1200</b>: expira tras 20 minutos.</li><li><b>HttpOnly</b>: JavaScript no la puede leer.</li><li><b>Secure</b>: solo viaja por HTTPS.</li><li><b>SameSite=Lax</b>: no se envía en formularios POST ni en peticiones ocultas de otros sitios (sí al llegar por un enlace), lo que frena la mayoría del CSRF.</li><li>El servidor <b>regenera el ID</b> justo después del login.</li></ul>"] ], "desc": "sesion"}}, "codigo": {"verificar": {"pasos": [{"l": 1, "out": "claveSecreta = (se lee de una variable de entorno)", "nota": "La clave nunca va en el código fuente: si el repositorio se filtra, cualquiera podría firmar tokens."}, {"l": [3, 4], "out": "generarToken(\"123\", \"estudiante\")\n→ eyJhbGciOiJIUzI1…eyJzdWIiOiIx…", "nota": "jwt.sign agrega iat y calcula exp = iat + 15 min. El cliente envía el token en cada petición: Authorization: Bearer &lt;token&gt;."}, {"l": 7, "out": "verificarToken(token)\n→ { sub: \"123\", rol: \"estudiante\", iat: …, exp: … }", "nota": "Firma correcta y sin vencer: el servidor confía en el payload sin consultar la base de datos."}, {"l": 8, "out": "verificarToken(tokenConRolAdmin)\n→ null  (JsonWebTokenError: invalid signature)", "nota": "Si alguien cambia \"estudiante\" por \"admin\" en el payload, la firma ya no coincide y el token se rechaza."}, {"l": 8, "out": "verificarToken(tokenDeAyer)\n→ null  (TokenExpiredError: jwt expired)", "nota": "Pasado exp, el token deja de servir. Para no pedir la contraseña cada 15 min se usa un refresh token de mayor duración."}], "desc": "verificar", "inicio": "Pulsa Ejecutar para generar un token y probar la verificación."}}, "terminal": {}, "check": {}, "tabla": {"hash": {"cols": ["Algoritmo", "Característica", "Recomendación"], "filas": [ ["Argon2", "Diseñado para contraseñas; usa mucha memoria, lo que frena los ataques con GPU.", "Recomendado (la mejor opción hoy)"], ["bcrypt", "Maduro y probado; lento a propósito con un factor de costo configurable.", "Recomendado"], ["SHA-256 solo", "Rápido: permite miles de millones de intentos por segundo.", "No usarlo solo: combinarlo con una KDF como PBKDF2"], ["SHA-1 y MD5", "Rápidos y obsoletos.", "No usar"] ], "oculta": 2, "desc": null, "pista": "Toca para ver"}}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Distingues autenticación de autorización.", "cats": [ ["401", "401 · no autenticado"], ["403", "403 · sin permiso"] ], "filas": [ ["Una petición llega sin token.", "401", "Sin token no se sabe quién es.", "¿El sistema sabe quién hace la petición?"], ["Un estudiante autenticado intenta borrar una nota.", "403", "Sabe quién es, pero su rol no lo permite.", "Ya inició sesión. ¿Le falta identidad o permiso?"], ["El token tiene la firma alterada.", "401", "Un token inválido no prueba la identidad.", "Si la firma no sirve, ¿se sabe quién es?"], ["Un docente autenticado abre el panel de administración.", "403", "Identidad válida, permiso insuficiente.", "Sabe quién es, pero ¿puede entrar ahí?"] ]}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Reconoces una MFA real.", "cats": [ ["si", "Sí es MFA"], ["no", "No es MFA"] ], "filas": [ ["Contraseña + código de la app autenticadora.", "si", "Algo que sabes + algo que tienes.", "¿Son de categorías distintas?"], ["Contraseña + pregunta secreta.", "no", "Las dos son algo que sabes.", "¿De qué categoría es cada factor?"], ["Huella digital + PIN.", "si", "Algo que eres + algo que sabes.", "¿Son de categorías distintas?"], ["PIN + contraseña.", "no", "Dos cosas que sabes: un solo factor repetido.", "Las dos se memorizan."] ]}, "m3": {"tipo": "lineas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Tu cookie de sesión está bien protegida.", "lineas": ["sid=f3a9c17e8b2d…  (128 bits aleatorios)", "sid=1024  (número consecutivo)", "HttpOnly", "Secure", "SameSite=Lax", "Expires=Fri, 31 Dec 2099 23:59:59 GMT", "Max-Age=1200  (20 minutos)"], "correctas": [0, 2, 3, 4, 6], "porque": {"1": "un ID consecutivo se puede adivinar.", "5": "una sesión que vence en 2099 casi nunca expira."}, "pista": "Piensa en el ID, en JavaScript, en HTTPS, en otros sitios y en la expiración.", "explica": "ID aleatorio, HttpOnly, Secure, SameSite y expiración corta."}}};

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
    const QUIZ = [{"pregunta": "¿Qué proceso responde a la pregunta «¿quién eres?»?", "opciones": ["Autenticación", "Autorización", "Cifrado", "Hashing"], "correcta": 0, "bien": "Correcto: la autenticación verifica la identidad.", "mal": "La autorización responde «¿qué puedes hacer?».", "objetivo": "o1"}, {"pregunta": "¿Cuál es una afirmación verdadera sobre JSON Web Tokens (JWT)?", "opciones": ["El payload está cifrado por defecto", "El payload está codificado en Base64 y no debe contener información sensible", "Un JWT no puede expirar", "Los JWT siempre usan cifrado asimétrico"], "correcta": 1, "bien": "Correcto: cualquiera puede decodificar el payload; la firma solo evita que se altere.", "mal": "Repasa la parte morada del token: ¿está cifrada?", "objetivo": "o2"}, {"pregunta": "¿Cuál de estas es una buena práctica para la gestión segura de sesiones?", "opciones": ["Usar identificadores de sesión predecibles", "No establecer flags en las cookies", "Regenerar el ID de sesión tras el login y usar los flags HttpOnly y Secure", "Mantener sesiones indefinidas sin expiración"], "correcta": 2, "bien": "Correcto: así se evitan la fijación de sesión, el robo por XSS y la interceptación.", "mal": "Compara la cookie insegura con la segura.", "objetivo": "o3"}, {"pregunta": "¿Qué describe mejor la autenticación multifactor (MFA)?", "opciones": ["Dos preguntas secretas del mismo tipo", "Contraseña y PIN idénticos", "Combinar factores independientes (algo que sabes, algo que tienes, algo que eres)", "Usar solo biometría siempre"], "correcta": 2, "bien": "Correcto: los factores deben ser de categorías diferentes.", "mal": "Dos cosas que sabes no son dos factores.", "objetivo": "o2"}, {"pregunta": "Tu API responde con código 403 a un usuario que ya inició sesión correctamente. ¿Qué tipo de problema indica?", "opciones": ["De autenticación: el sistema no sabe quién es el usuario", "De autorización: el sistema sabe quién es, pero no tiene permiso para ese recurso", "Del servidor: la base de datos no está disponible", "De red: la petición nunca llegó a la API"], "correcta": 1, "bien": "Correcto: 403 significa «sé quién eres, pero no puedes».", "mal": "El 401 es el de «no sé quién eres».", "objetivo": "o1"}, {"pregunta": "¿Por qué el servidor debe regenerar el ID de sesión justo después de un login exitoso?", "opciones": ["Para evitar la fijación de sesión: un ID que el atacante conocía antes del login deja de servir", "Para que la página cargue más rápido", "Porque las cookies solo aceptan un ID por día", "Para no tener que usar HTTPS"], "correcta": 0, "bien": "Correcto: si el ID no cambia, un atacante que lo plantó antes del login hereda la sesión autenticada.", "mal": "Piensa en qué pasa si el ID de antes del login sigue sirviendo después.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas la autenticación, la autorización y las sesiones." } }
    });
})();
