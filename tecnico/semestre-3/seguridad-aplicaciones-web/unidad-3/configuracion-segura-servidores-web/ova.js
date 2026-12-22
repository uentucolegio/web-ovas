/* =========================================================
   OVA «Configuración segura de servidores web» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-configuracion-segura-servidores-web-v1',
        xpMax: 150,
        descubrimientos: ["superficie", "cabeceras", "privilegio", "fail2ban", "checklist"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"privilegio": {"items": [ ["cpu", "Proceso", "El proceso maestro de Nginx arranca como root solo para abrir los puertos 80 y 443; los <b>workers</b>, que atienden las peticiones, corren como <code>www-data</code> (directiva <code>user www-data;</code>)."], ["file-text", "Archivos de configuración", "De root y de solo lectura para el servicio: <code>chmod 644 /etc/nginx/nginx.conf</code>. Si atacan el proceso, no puede reescribir su propia configuración."], ["folder", "Directorio de subidas", "Nunca ejecuta scripts: lo que suba un usuario se sirve como archivo, no como código."], ["network", "Puertos", "Solo los que el servicio necesita. La base de datos escucha en localhost, no en internet."] ], "desc": "privilegio", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {
        "superficie": {"q": "¿Cuál de estos cambios reduce la superficie de ataque?", "ops": [["Desactivar un módulo que nadie usa", true, "Sí: lo que no está activo no se puede atacar."], ["Activar más módulos por si hacen falta", false, "Cada módulo activo es una vía más de ataque."], ["Mostrar la versión exacta en el banner", false, "Eso le dice al atacante qué fallas buscar."]], "desc": "superficie"},
        "privilegio": {"q": "Un atacante controla un worker de Nginx. ¿Qué puede hacer con <code>nginx.conf</code>?", "ops": [["Leerlo, pero no modificarlo", true, "Sí: con permisos 644 y dueño root, <code>www-data</code> solo lee."], ["Reescribirlo, porque el worker es root", false, "Root es el proceso maestro. Los workers corren como <code>www-data</code>."], ["Nada, ni siquiera leerlo", false, "El permiso 644 deja leer a todos; lo que impide es escribir."]], "desc": "privilegio"},
        "checklist": {"q": "Alguien intenta subir un archivo de 2 GB para saturar el servidor. ¿Qué medida lo frena?", "ops": [["<code>client_max_body_size 5m;</code>", true, "Sí: Nginx rechaza las subidas de más de 5 MB."], ["<code>server_tokens off;</code>", false, "Esa medida oculta la versión, no limita subidas."], ["<code>autoindex off;</code>", false, "Esa medida quita el listado de directorios, no limita subidas."]], "desc": "checklist"}
    }, "alternar": {"superficie": {"estados": [ ["Servidor sin endurecer", "<ul class=\"lista-k\"><li>Módulos que nadie usa, activos</li><li>Banner con la versión exacta: <code>Server: nginx/1.26.0 (Ubuntu)</code></li><li>Listado de directorios habilitado (<code>autoindex on</code>)</li><li>Métodos como TRACE o PUT abiertos en rutas públicas</li><li>Puertos de administración abiertos y contraseñas por defecto</li></ul><p class=\"nota alerta\">Cada elemento innecesario es una vía de ataque más.</p>", "alerta"], ["Servidor endurecido", "<ul class=\"lista-k\"><li>Solo los módulos necesarios</li><li>Versión oculta: <code>server_tokens off</code></li><li>Cabeceras de seguridad activas</li><li>Solo GET y POST donde hace falta</li><li>Acceso administrativo restringido y parches al día</li></ul><p class=\"nota\">Menos puntos explotables, sin afectar el servicio legítimo. Y no es un evento único: cada versión o módulo nuevo se revisa antes de producción.</p>"] ], "desc": "superficie"}}, "codigo": {}, "terminal": {"cabeceras": {"cmds": [ ["curl -I https://miapp.edu.co (antes)", "HTTP/2 200\nserver: nginx/1.26.0 (Ubuntu)\ncontent-type: text/html", "Sin cabeceras de seguridad, y el servidor anuncia su versión exacta."], ["curl -I https://miapp.edu.co (después)", "HTTP/2 200\nserver: nginx\nstrict-transport-security: max-age=63072000; includeSubDomains\nx-content-type-options: nosniff\nx-frame-options: DENY\ncontent-security-policy: default-src 'self'; frame-ancestors 'none'", "<b>HSTS</b>: siempre HTTPS. <b>CSP</b>: solo recursos del propio sitio; con <code>frame-ancestors</code> también evita el clickjacking. <b>nosniff</b>: sin adivinar el tipo de archivo. <b>X-Frame-Options</b>: no se muestra en iframes (el mecanismo antiguo)."] ], "desc": "cabeceras", "min": 2, "prompt": "$"}, "fail2ban": {"cmds": [ ["sudo tail -5 /var/log/auth.log", "sshd: Failed password for root from 203.0.113.77\nsshd: Failed password for root from 203.0.113.77\nsshd: Failed password for admin from 203.0.113.77\nsshd: Failed password for admin from 203.0.113.77\nsshd: Failed password for admin from 203.0.113.77", "Cinco intentos fallidos en pocos segundos desde la misma IP: fuerza bruta."], ["sudo fail2ban-client status sshd", "Status for the jail: sshd\n|- Currently failed: 0\n`- Banned IP list: 203.0.113.77", "fail2ban leyó el log, vio el patrón y agregó una regla al firewall: la IP queda bloqueada sin que nadie intervenga."] ], "desc": "fail2ban", "min": 2, "prompt": "$"}}, "check": {"checklist": {"items": [ ["Listado de directorios deshabilitado", "<code>autoindex off;</code> en Nginx, <code>Options -Indexes</code> en Apache."], ["Versión del servidor oculta", "<code>server_tokens off;</code> o <code>ServerTokens Prod</code>."], ["HTTPS forzado y HSTS activo", "Redirección 301 de HTTP a HTTPS y la cabecera HSTS."], ["Cabeceras de seguridad", "CSP, X-Frame-Options y X-Content-Type-Options."], ["Métodos HTTP restringidos", "<code>limit_except GET POST { deny all; }</code> o <code>TraceEnable Off</code> en Apache."], ["Actualizaciones y parches periódicos", "Del sistema operativo, del servidor web y de sus módulos."], ["Límite de tamaño de subida y tiempos de espera", "<code>client_max_body_size 5m;</code> frena abusos y algunas denegaciones de servicio."], ["Registro de los accesos administrativos", "Para detectar y auditar quién entró y cuándo."] ], "msgs": ["Faltan varias medidas.", "Vas bien; completa las que faltan.", "Las 8 medidas: servidor endurecido."], "desc": "checklist", "etiqueta": "Aplicadas"}}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Sabes qué cabecera usar.", "cats": [ ["hsts", "HSTS"], ["csp", "CSP"], ["nosniff", "X-Content-Type-Options"], ["xfo", "X-Frame-Options"] ], "filas": [ ["Un sitio falso muestra el banco dentro de un iframe invisible para robar clics.", "xfo", "Clickjacking: X-Frame-Options (o CSP frame-ancestors).", "El ataque usa un iframe."], ["En un wifi público, alguien degrada la conexión a http:// para leer el tráfico.", "hsts", "HSTS obliga al navegador a usar siempre HTTPS.", "El problema es que la conexión deja de ser HTTPS."], ["Un comentario inyectado intenta cargar un script desde un dominio externo.", "csp", "CSP solo permite recursos de orígenes autorizados.", "¿Qué cabecera controla de dónde vienen los scripts?"], ["Un archivo .txt subido por un usuario se interpreta como JavaScript.", "nosniff", "nosniff impide adivinar el tipo de archivo.", "El navegador «adivina» el tipo."] ]}, "m2": {"tipo": "lineas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Tu servidor tiene menos superficie de ataque.", "lineas": ["server_tokens off;", "Abrir el puerto 3306 de MySQL a internet «para dar soporte»", "autoindex off;", "user www-data; para los workers", "Ejecutar todo como root «para evitar errores de permisos»", "ufw default deny incoming", "Dejar TRACE habilitado «por si acaso»", "fail2ban vigilando el log de acceso"], "correctas": [0, 2, 3, 5, 7], "porque": {"1": "la base de datos nunca debe quedar expuesta a internet.", "4": "contradice el mínimo privilegio.", "6": "TRACE no se necesita y se puede abusar."}, "pista": "Cada medida debe quitar algo innecesario o restringir un permiso.", "explica": "Ocultar la versión, quitar el listado, bajar privilegios, cerrar puertos y bloquear la fuerza bruta."}}};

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
    const QUIZ = [{"pregunta": "¿Qué se entiende por «hardening» aplicado a un servidor web?", "opciones": ["El proceso de aumentar la velocidad de respuesta del servidor", "El conjunto de prácticas para reducir la superficie de ataque desactivando lo innecesario", "La instalación de módulos adicionales para ampliar funcionalidades", "El respaldo periódico de la base de datos del servidor"], "correcta": 1, "bien": "Correcto: todo lo que no se necesita, se desactiva.", "mal": "Compara el servidor sin endurecer con el endurecido.", "objetivo": "o1"}, {"pregunta": "¿Qué cabecera HTTP, creada solo para impedir que una página se muestre en iframes, es el mecanismo antiguo contra el clickjacking?", "opciones": ["Content-Security-Policy", "X-Content-Type-Options", "X-Frame-Options", "Strict-Transport-Security"], "correcta": 2, "bien": "Correcto. Hoy también se usa CSP con frame-ancestors, que es más moderno, pero CSP controla muchas otras cosas.", "mal": "Busca la cabecera que solo habla de iframes (frames). CSP también puede evitarlo, pero no se creó solo para eso.", "objetivo": "o2"}, {"pregunta": "Según el principio de mínimo privilegio, ¿cómo debería ejecutarse el proceso de un servidor web?", "opciones": ["Siempre como root, para tener acceso total al sistema", "Con una cuenta de servicio sin privilegios administrativos (por ejemplo, www-data)", "Con la misma cuenta que administra la base de datos", "Sin ninguna restricción de permisos sobre los archivos"], "correcta": 1, "bien": "Correcto: los workers que atienden las peticiones corren como www-data.", "mal": "Repasa la tarjeta «Proceso».", "objetivo": "o3"}, {"pregunta": "¿En qué escenario resulta más útil fail2ban que una regla estática de firewall?", "opciones": ["Cuando se requiere bloquear permanentemente un rango completo de países", "Cuando se detectan múltiples intentos fallidos de autenticación y se necesita bloquear la IP de forma automática y dinámica", "Cuando se desea permitir tráfico desde cualquier IP sin restricción", "Cuando el servidor no recibe ningún tipo de tráfico externo"], "correcta": 1, "bien": "Correcto: reacciona a lo que ve en los logs.", "mal": "Repasa la consola de fail2ban.", "objetivo": "o4"}, {"pregunta": "¿Qué hace la cabecera Strict-Transport-Security (HSTS)?", "opciones": ["Restringe desde qué orígenes se pueden cargar scripts, estilos e imágenes", "Obliga al navegador a usar siempre HTTPS con ese dominio, incluso si el usuario escribe http://", "Evita que el navegador interprete un archivo como un tipo distinto al declarado", "Impide que la página se muestre dentro de un iframe"], "correcta": 1, "bien": "Correcto.", "mal": "Las otras opciones describen CSP, nosniff y X-Frame-Options.", "objetivo": "o2"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Sabes endurecer un servidor web." } }
    });
})();
