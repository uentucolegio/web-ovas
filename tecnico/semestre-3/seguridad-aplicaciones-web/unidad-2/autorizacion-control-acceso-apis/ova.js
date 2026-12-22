/* =========================================================
   OVA «Autorización y control de acceso en APIs» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-autorizacion-control-acceso-apis-v1',
        xpMax: 150,
        descubrimientos: ["rbac", "codigos", "oauth", "gateway", "matriz"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"matriz": {"items": [ ["user-check", "Administrador", "<b>C</b> crear ✔ · <b>R</b> leer ✔ · <b>U</b> actualizar ✔ · <b>D</b> eliminar ✔"], ["pencil-line", "Editor", "<b>C</b> ✘ · <b>R</b> ✔ · <b>U</b> ✔ · <b>D</b> ✘"], ["book-open", "Lector", "<b>C</b> ✘ · <b>R</b> ✔ · <b>U</b> ✘ · <b>D</b> ✘"] ], "desc": "matriz", "nota": false, "pista": null}}, "pasos": {"oauth": {"pasos": [{"t": "1 · El usuario pide entrar", "x": "En la app de una tienda toca «Iniciar sesión con Google». La app redirige su navegador al <b>servidor de autorización</b> (Google), indicando qué alcances pide: nombre y correo.", "c": "El usuario pide entrar"}, {"t": "2 · Se autentica en Google", "x": "El usuario escribe su contraseña <b>en Google</b>, no en la tienda, y acepta los permisos que se piden.", "c": "Se autentica en Google"}, {"t": "3 · Google devuelve un código", "x": "El servidor de autorización redirige el navegador de vuelta a la app con un <b>código de autorización</b> de un solo uso.", "c": "Google devuelve un código"}, {"t": "4 · La app cambia el código por un token", "x": "El backend de la app envía el código y su secreto de cliente al servidor de autorización, y recibe un <b>access token</b> limitado en alcance y duración. Con OpenID Connect recibe también un <b>ID token</b>, que dice quién es el usuario.", "c": "La app cambia el código por un token"}, {"t": "5 · La app usa el token", "x": "La app presenta el token a la <b>API protegida</b> (Authorization: Bearer …). La API lo valida y responde solo con lo permitido.", "c": "La app usa el token"}], "desc": "oauth"}, "gateway": {"pasos": [{"t": "Llega la petición", "x": "La app móvil pide <code>POST /pagos</code>. Todas las peticiones entran por un único punto: el Gateway.", "e": "POST /pagos  Authorization: Bearer eyJ…"}, {"t": "Autenticación", "x": "El Gateway valida el token una sola vez. Si no sirve: 401, y el microservicio ni se entera."}, {"t": "Autorización", "x": "Revisa que el rol o los alcances del token permitan /pagos. Si no: 403."}, {"t": "Límite de peticiones", "x": "Si la misma IP envía demasiadas peticiones por minuto: 429 Too Many Requests."}, {"t": "Registro y reenvío", "x": "Registra la petición y la reenvía al microservicio de Pagos, que todavía comprueba que el recurso sea del usuario (BOLA)."}], "desc": "gateway"}}, "pestanas": {}, "retos": {
        "oauth": {"q": "Laura entra a la tienda con su cuenta de Google. ¿Qué recibe la tienda al final del flujo?", "ops": [["Tokens con alcance y duración limitados", true, "Sí: solo sirven para lo que Laura aceptó y vencen."], ["La contraseña de Laura, pero cifrada", false, "Laura la escribió en Google. ¿Pasó en algún momento por la tienda?"], ["Acceso completo a su cuenta de Google", false, "Repasa el paso 1: ¿qué alcances pidió la tienda?"]], "desc": "oauth"},
        "gateway": {"q": "El token sirve y el rol permite /pagos, pero el pago 80 es de otra persona. ¿Quién debe notarlo?", "ops": [["El microservicio de Pagos", true, "Sí: solo él sabe de quién es cada pago. Así se evita BOLA."], ["El API Gateway", false, "El Gateway revisa el token y el rol, pero no sabe de quién es cada pago."], ["Nadie: el rol ya lo permite", false, "El rol dice qué tipo de recurso puede ver, no de quién es."]], "desc": "gateway"},
        "matriz": {"q": "Un editor con sesión válida pide <code>DELETE /articulos/7</code>. Según la matriz, ¿qué responde la API?", "ops": [["403", true, "Sí: se sabe quién es, pero el editor no tiene la D."], ["401", false, "La API sí sabe quién es. ¿Qué le falta?"], ["204", false, "Eso sería un borrado exitoso. Mira la D del editor."]], "desc": "matriz"}
    }, "alternar": {}, "codigo": {}, "terminal": {"codigos": {"cmds": [ ["GET /admin/reportes (sin token)", "HTTP 401 Unauthorized\n{ \"error\": \"Token inválido o ausente\" }", "<b>401</b>: no probó quién es (falta el token, o es inválido o está vencido). Es un problema de <b>autenticación</b>, aunque se llame «Unauthorized»."], ["GET /admin/reportes (token de lector)", "HTTP 403 Forbidden\n{ \"error\": \"Sin permisos para este recurso\" }", "<b>403</b>: la API sabe quién es, pero su rol no alcanza. Es un problema de <b>autorización</b>."], ["GET /admin/reportes (token de administrador)", "HTTP 200 OK\n[ { \"mes\": \"julio\", … } ]", "Token válido y rol permitido: pasa al endpoint."] ], "desc": "codigos", "min": 3, "prompt": ">"}}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Tus respuestas distinguen autenticación de autorización.", "cats": [ ["200", "200 OK"], ["401", "401"], ["403", "403"] ], "filas": [ ["Petición sin encabezado Authorization.", "401", "Sin token no se sabe quién es.", "¿La API sabe quién pide?"], ["Token válido de un usuario con rol «lector».", "403", "Se sabe quién es, pero no es administrador.", "El token sirve; ¿el rol alcanza?"], ["Token válido con rol «administrador».", "200", "Identidad y rol correctos.", "¿Falta algo?"], ["Token de administrador vencido hace una hora.", "401", "Un token vencido no prueba la identidad.", "¿Un token vencido sirve para identificarse?"], ["Token con la firma alterada para decir «administrador».", "401", "La firma no coincide: el token es inválido.", "¿Se puede confiar en un token alterado?"] ]}, "m2": {"tipo": "lineas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Cada rol tiene lo justo.", "lineas": ["Estudiante · ver sus propias notas", "Estudiante · ver las notas de sus compañeros", "Estudiante · entregar tareas", "Docente · calificar a sus grupos", "Docente · borrar calificaciones de otros docentes", "Docente · publicar las notas de sus grupos", "Coordinador · ver las notas de todos los grupos", "Coordinador · cambiar una calificación sin dejar registro"], "correctas": [0, 2, 3, 5, 6], "porque": {"1": "las notas de otros son datos personales.", "4": "cada docente califica solo a sus grupos.", "7": "todo cambio de nota debe quedar registrado."}, "pista": "Menor privilegio: cada rol solo lo que su trabajo necesita.", "explica": "Si cualquier usuario autenticado pudiera borrar calificaciones, la API tendría una pérdida de control de acceso."}}};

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


    const PERMISOS = {"estudiante": ["Ver sus propias notas", "Entregar tareas"], "monitor": ["Ver las entregas de su grupo", "Comentar entregas"], "docente": ["Ver las entregas de su grupo", "Calificar", "Publicar notas"]};
    function alternarRol(b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        const activos = $$('.rol-k[aria-pressed="true"]').map(x => x.dataset.rol);
        const union = [...new Set(activos.flatMap(r => PERMISOS[r]))];
        $('[data-permisos]').innerHTML = union.length ? union.map(p => `<li>${p}</li>`).join('') : '<li>Ninguno: Luis todavía no tiene roles.</li>';
        if (activos.length >= 2) descubrir('rbac', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Qué código de estado HTTP debe usar una API cuando el cliente NO ha probado quién es o sus credenciales son inválidas?", "opciones": ["403 Forbidden", "401 Unauthorized", "404 Not Found", "500 Internal Server Error"], "correcta": 1, "bien": "Correcto: 401 es un problema de autenticación.", "mal": "Sin token no se sabe quién es.", "objetivo": "o2"}, {"pregunta": "Un usuario ya autenticado intenta acceder a un recurso para el cual no tiene permisos. ¿Qué código debería responder la API?", "opciones": ["401 Unauthorized", "200 OK con un mensaje de error", "403 Forbidden", "302 Found"], "correcta": 2, "bien": "Correcto: 403 es un problema de autorización.", "mal": "La API ya sabe quién es.", "objetivo": "o2"}, {"pregunta": "En el modelo RBAC, ¿cómo se determinan los permisos efectivos de un usuario con varios roles asignados?", "opciones": ["Solo se aplica el rol asignado más recientemente", "Se determinan por la unión de los permisos de todos sus roles asignados", "El sistema elige aleatoriamente uno de los roles", "Se necesita un permiso individual además de los roles"], "correcta": 1, "bien": "Correcto: como Luis con estudiante y monitor.", "mal": "Repasa la lámina de RBAC.", "objetivo": "o1"}, {"pregunta": "¿Por qué OAuth 2.0 es preferible a que una aplicación de terceros solicite directamente el usuario y la contraseña de otro servicio?", "opciones": ["Porque es más rápido de implementar", "Porque las credenciales del usuario nunca se exponen a la aplicación cliente; solo se recibe un token de acceso limitado", "Porque no requiere servidor de autorización", "Porque elimina la necesidad de HTTPS"], "correcta": 1, "bien": "Correcto: la contraseña solo se escribe en el servidor de autorización.", "mal": "Repasa el paso 2 del flujo.", "objetivo": "o3"}, {"pregunta": "¿Cuál es la principal ventaja de centralizar el control de acceso en un API Gateway en una arquitectura de microservicios?", "opciones": ["Hace que cada microservicio sea completamente independiente en seguridad", "Evita que cada microservicio deba reimplementar su propia lógica de autenticación y autorización", "Elimina la necesidad de usar HTTPS entre servicios", "Aumenta la velocidad de las consultas a la base de datos"], "correcta": 1, "bien": "Correcto: un solo punto de control, aplicado igual para todos.", "mal": "Sigue la petición por el Gateway.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.rol) return alternarRol(b);
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas la autorización y el control de acceso en APIs." } }
    });
})();
