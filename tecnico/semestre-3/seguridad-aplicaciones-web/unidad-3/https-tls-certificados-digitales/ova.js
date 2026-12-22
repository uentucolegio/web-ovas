/* =========================================================
   OVA «HTTPS/TLS y certificados digitales» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-https-tls-certificados-digitales-v1',
        xpMax: 150,
        descubrimientos: ["handshake", "cadena", "intercepta", "acme", "errores"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"cadena": {"items": [ ["globe", "Dominio", "Para qué nombres sirve, en la extensión SAN: <code>miapp.edu.co</code>, <code>www.miapp.edu.co</code>."], ["lock", "Clave pública", "La del servidor. La clave privada <b>nunca</b> va en el certificado: se queda en el servidor."], ["calendar-days", "Validez", "Desde y hasta cuándo sirve. Los de Let's Encrypt duran 90 días (64 desde febrero de 2027 y 45 desde febrero de 2028)."], ["badge-check", "Firma de la CA", "La CA intermedia firma el certificado; a ella la firma la raíz."] ], "desc": "cadena", "nota": false, "pista": null}, "errores": {"items": [ ["triangle-alert", "Autofirmado en producción", "El navegador alerta a cada visitante. <b>Corrección:</b> un certificado de una CA reconocida o de Let's Encrypt."], ["ban", "Protocolos obsoletos", "SSLv3, TLS 1.0 o 1.1 habilitados. <b>Corrección:</b> <code>ssl_protocols TLSv1.2 TLSv1.3;</code>"], ["calendar-days", "Certificado vencido", "Se olvidó renovarlo. <b>Corrección:</b> automatizar la renovación y monitorear el vencimiento."], ["arrow-right", "Sin redirección", "El sitio sigue respondiendo por HTTP. <b>Corrección:</b> redirección 301 y HSTS."] ], "desc": "errores", "nota": false, "pista": null}}, "pasos": {"handshake": {"pasos": [{"t": "1 · ClientHello (cliente → servidor)", "x": "El navegador dice qué versiones de TLS y qué algoritmos soporta, y envía su parte del intercambio de claves.", "e": "TLS 1.3, TLS 1.2 · AES-GCM, ChaCha20 · clave efímera del cliente", "c": "ClientHello (cliente → servidor)"}, {"t": "2 · ServerHello + certificado (servidor → cliente)", "x": "El servidor elige la versión y el algoritmo, envía su parte de la clave y presenta su <b>certificado digital</b>. Con las dos partes de la clave ya se calculan claves temporales: por eso en TLS 1.3 el certificado viaja cifrado.", "e": "TLS 1.3 · AES-256-GCM · certificado de miapp.edu.co", "c": "ServerHello + certificado (servidor → cliente)"}, {"t": "3 · Verificación (en el cliente)", "x": "El navegador comprueba, <b>sin enviar nada</b>: que el certificado sea para ese dominio, que esté vigente y que su cadena de firmas termine en una autoridad raíz en la que confía.", "c": "Verificación (en el cliente)"}, {"t": "4 · Claves de sesión", "x": "Con las partes que intercambiaron, cada lado calcula las mismas claves para cifrar los datos. Esas claves nunca viajaron por la red.", "c": "Claves de sesión"}, {"t": "5 · Datos cifrados", "x": "Desde aquí, todo el tráfico HTTP viaja cifrado y protegido contra modificaciones. Todo esto toma milisegundos.", "c": "Datos cifrados"}], "desc": "handshake"}}, "pestanas": {}, "retos": {
        "handshake": {"q": "El servidor presenta un certificado de otro dominio. ¿Qué pasa?", "ops": [["El navegador lo nota al verificar y avisa", true, "Sí: en el paso 3 compara el dominio, la vigencia y la cadena de firmas."], ["El servidor elige otro algoritmo", false, "El algoritmo no tiene que ver con el dominio. Repasa el paso 3."], ["Se cifra igual y nadie lo nota", false, "Cifrar no basta: el navegador también comprueba con quién habla."]], "desc": "handshake"},
        "cadena": {"q": "¿Qué campo dice que el certificado también sirve para <code>www.miapp.edu.co</code>?", "ops": [["Dominio (extensión SAN)", true, "Sí: ahí van todos los nombres que cubre."], ["Firma de la CA", false, "La firma dice quién lo respalda, no para qué nombres sirve."], ["Clave pública", false, "La clave se usa en la conexión; no lista nombres."]], "desc": "cadena"},
        "intercepta": {"q": "Con HTTPS, ¿qué puede saber quien vigila el wifi?", "ops": [["A qué sitio te conectas, no qué escribes", true, "Sí: ve el destino y cuántos bytes viajan, pero el contenido va cifrado."], ["Tu contraseña, si la red es abierta", false, "TLS cifra aunque el wifi no tenga clave."], ["Nada, ni siquiera el sitio", false, "El destino y la cantidad de datos sí se notan."]], "desc": "intercepta"},
        "errores": {"q": "El sitio abre por https://, pero también por http://. ¿Qué falta?", "ops": [["Redirección 301 y HSTS", true, "Sí: así todo el tráfico termina en HTTPS."], ["Renovar el certificado", false, "Si estuviera vencido, https:// mostraría un aviso."], ["Desactivar TLS 1.0", false, "Conviene hacerlo, pero no evita que el sitio responda por HTTP."]], "desc": "errores"}
    }, "alternar": {"intercepta": {"estados": [ ["Con HTTP", "<pre class=\"codigo compacto\"><code>POST /login HTTP/1.1\nHost: miapp.edu.co\nContent-Type: application/x-www-form-urlencoded\n\nusuario=ana&amp;clave=MiClave2026</code></pre><p class=\"nota alerta\">Quien comparta el wifi del café ve la contraseña tal cual. Y puede modificar la respuesta sin que nadie lo note. El navegador muestra «No seguro».</p>", "alerta"], ["Con HTTPS", "<pre class=\"codigo compacto\"><code>TLS 1.3 · servidor: miapp.edu.co\n17 03 03 00 5a 8f 2c e1 9b 04 7d c3 6a f0 12 ...\n(datos cifrados)</code></pre><p class=\"nota\">El intermediario solo ve a qué sitio se conecta y cuántos bytes viajan. No puede leer ni alterar el contenido.</p>"] ], "desc": "intercepta"}}, "codigo": {}, "terminal": {"acme": {"cmds": [ ["sudo certbot --nginx -d miapp.edu.co -d www.miapp.edu.co", "Requesting a certificate for miapp.edu.co and www.miapp.edu.co\nSuccessfully received certificate.\nCertificate is saved at: /etc/letsencrypt/live/miapp.edu.co/fullchain.pem\nThis certificate expires on 2027-03-15.\nSuccessfully deployed certificate for miapp.edu.co to /etc/nginx/sites-enabled/miapp", "Certbot genera la clave privada y la solicitud (CSR), y Let's Encrypt valida que controlas el dominio (por ejemplo, publicando un archivo en el servidor). Luego emite el certificado y Certbot lo instala en Nginx."], ["sudo certbot renew --dry-run", "Processing /etc/letsencrypt/renewal/miapp.edu.co.conf\nSimulating renewal of an existing certificate for miapp.edu.co\nCongratulations, all simulated renewals succeeded", "El certificado dura 90 días. Una tarea programada lo renueva automáticamente antes de que venza; --dry-run prueba que la renovación funciona."] ], "desc": "acme", "min": 2, "prompt": "$"}}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Lees los avisos del navegador como un experto.", "cats": [ ["venc", "Certificado vencido"], ["auto", "Autofirmado"], ["dom", "Dominio no coincide"], ["http", "Sin HTTPS"] ], "filas": [ ["NET::ERR_CERT_DATE_INVALID en la tienda en línea.", "venc", "La fecha de validez ya pasó.", "El error habla de fechas."], ["NET::ERR_CERT_AUTHORITY_INVALID en el sitio de producción.", "auto", "Ninguna CA de confianza lo firmó.", "¿Quién firmó el certificado?"], ["El certificado es para www.miapp.edu.co y entraste a pagos.miapp.edu.co.", "dom", "El nombre no está en el certificado.", "Compara los nombres."], ["Aparece «No seguro» junto a la dirección del formulario de login.", "http", "La página se sirve por HTTP.", "¿Hay candado?"] ]}, "m2": {"tipo": "preguntas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Sabes leer un certificado.", "preguntas": [{"q": "¿Quién firmó este certificado?<br><small>Emitido para: <b>miapp.edu.co</b> · Emisor: <b>YR1 (Let's Encrypt)</b> · Válido del <b>15 dic. 2026</b> al <b>15 mar. 2027</b></small>", "ops": [ ["YR1, una CA intermedia de Let's Encrypt.", "¡Bien! Es una intermedia: su cadena de firmas llega hasta una raíz preinstalada."], ["El propio sitio miapp.edu.co.", "Eso sería un certificado autofirmado."], ["El navegador del usuario.", "El navegador verifica firmas; no firma certificados."] ]}, {"q": "¿Por qué conviene automatizar la renovación?<br><small>Emitido para: <b>miapp.edu.co</b> · Emisor: <b>YR1 (Let's Encrypt)</b> · Válido del <b>15 dic. 2026</b> al <b>15 mar. 2027</b></small>", "ops": [ ["Porque dura solo 90 días: una renovación manual se olvida fácilmente.", "¡Bien! Certbot lo renueva antes de que venza."], ["Porque cada renovación cambia el dominio.", "El dominio no cambia al renovar."], ["Porque los certificados gratuitos no cifran.", "Cifran exactamente igual que los pagos."] ]}]}}};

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
    const QUIZ = [{"pregunta": "Durante el handshake TLS, ¿qué presenta el servidor al cliente para que este valide su identidad?", "opciones": ["Su dirección IP pública", "Su certificado digital", "El código fuente de la aplicación", "La contraseña del administrador"], "correcta": 1, "bien": "Correcto: el cliente lo verifica en el paso 3.", "mal": "Repasa el paso 2 del handshake.", "objetivo": "o1"}, {"pregunta": "¿Por qué un navegador confía en el certificado de un sitio web que nunca ha visitado antes?", "opciones": ["Porque el sitio se lo indica en un archivo de texto", "Porque el certificado forma parte de una cadena de confianza que termina en una autoridad raíz preinstalada", "Porque todos los certificados son válidos por defecto", "Porque el usuario debe aceptar manualmente cada certificado"], "correcta": 1, "bien": "Correcto: raíz → intermedia → sitio.", "mal": "Repasa la cadena de confianza.", "objetivo": "o2"}, {"pregunta": "¿En qué caso sería aceptable usar un certificado autofirmado en lugar de uno emitido por una CA reconocida?", "opciones": ["En un sitio de producción con miles de usuarios finales", "En un entorno de pruebas o desarrollo interno, no accesible públicamente", "En un sitio de comercio electrónico con pagos en línea", "En cualquier situación, ya que son equivalentes"], "correcta": 1, "bien": "Correcto: en producción se usa una CA reconocida o Let's Encrypt.", "mal": "Repasa los errores comunes.", "objetivo": "o3"}, {"pregunta": "¿Qué comando comprueba que la renovación automática funciona, sin emitir un certificado real?", "opciones": ["sudo certbot --nginx -d miapp.edu.co", "sudo certbot renew --dry-run", "openssl x509 -noout -dates", "sudo certbot renew"], "correcta": 1, "bien": "Correcto: --dry-run simula la renovación.", "mal": "Repasa la consola de Let's Encrypt y ACME: busca el comando que solo simula.", "objetivo": "o3"}, {"pregunta": "¿Por qué mantener habilitado el protocolo TLS 1.0 representa un riesgo, aunque la conexión siga siendo «HTTPS»?", "opciones": ["Porque TLS 1.0 tiene debilidades criptográficas conocidas que pueden ser explotadas, aunque exista cifrado", "Porque TLS 1.0 es más lento que HTTP sin cifrar", "Porque TLS 1.0 no permite el uso de certificados digitales", "Porque TLS 1.0 solo funciona con certificados autofirmados"], "correcta": 0, "bien": "Correcto: por eso se configura ssl_protocols TLSv1.2 TLSv1.3.", "mal": "Cifrar con un protocolo débil no es suficiente.", "objetivo": "o4"}, {"pregunta": "¿Cuál de estos datos forma parte de un certificado digital?", "opciones": ["La clave privada del servidor, para que el navegador pueda descifrar", "La contraseña del administrador del sitio", "El nombre de dominio, la clave pública del servidor, el periodo de validez y la firma de la autoridad emisora", "El historial de visitas de los usuarios del sitio"], "correcta": 2, "bien": "Correcto. La clave privada nunca sale del servidor.", "mal": "Toca los cuatro campos del certificado.", "objetivo": "o2"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas HTTPS, TLS y los certificados digitales." } }
    });
})();
