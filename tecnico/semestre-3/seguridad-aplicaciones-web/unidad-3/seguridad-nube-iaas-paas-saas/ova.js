/* =========================================================
   OVA «Seguridad en la nube (IaaS, PaaS, SaaS)» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-seguridad-nube-iaas-paas-saas-v1',
        xpMax: 150,
        descubrimientos: ["modelos", "responsabilidad", "riesgos", "iam", "practicas"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"modelos": {"items": [ ["server", "IaaS · Infraestructura", "El proveedor da cómputo, almacenamiento y red virtualizados. El cliente administra el sistema operativo, el middleware y las aplicaciones. <i>Ej.: AWS EC2, Azure Virtual Machines, Google Compute Engine.</i>"], ["code-xml", "PaaS · Plataforma", "El proveedor gestiona además el sistema operativo y el entorno de ejecución. El cliente solo despliega su código. <i>Ej.: Heroku, Azure App Service, Google App Engine.</i>"], ["mail", "SaaS · Software", "El proveedor gestiona toda la pila. El cliente usa la aplicación y configura sus cuentas y permisos. <i>Ej.: Gmail, Microsoft 365, Salesforce.</i>"] ], "desc": "modelos", "nota": false, "pista": null}, "riesgos": {"items": [ ["archive", "Almacenamiento público", "Un bucket o una base de datos abiertos a Internet → <b>exposición de datos sensibles</b>."], ["code-xml", "Credenciales en el código", "Llaves de API subidas al repositorio → <b>acceso no autorizado</b> a los recursos."], ["user-check", "Permisos de más", "Roles IAM con <code>\"Action\": \"*\"</code> → <b>escalamiento de privilegios</b> si alguien roba la credencial."], ["globe", "Puertos de administración abiertos", "SSH (22) o RDP (3389) abiertos a 0.0.0.0/0 → <b>fuerza bruta</b> y explotación."] ], "desc": "riesgos", "nota": false, "pista": null}, "practicas": {"items": [ ["lock", "Privado por defecto", "Almacenamiento y bases de datos privados; se exponen solo si hace falta."], ["code-xml", "Credenciales fuera del código", "Variables de entorno o un gestor de secretos, nunca llaves en el repositorio."], ["smartphone", "MFA", "En todas las cuentas con privilegios de administración de la consola."], ["search", "Auditoría continua", "Registrar la actividad de la cuenta y quitar periódicamente los permisos que sobran."] ], "desc": "practicas", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {
        "modelos": {"q": "Quieres subir solo tu código y no administrar el sistema operativo. ¿Qué contratas?", "ops": [["PaaS", true, "Sí: el proveedor gestiona el sistema y el entorno de ejecución."], ["IaaS", false, "En IaaS el sistema operativo lo administras tú."], ["SaaS", false, "En SaaS usas una aplicación ya hecha; no subes tu código."]], "desc": "modelos"},
        "responsabilidad": {"q": "¿Qué tarea nunca pasa al proveedor, en ninguno de los tres modelos?", "ops": [["Decidir quién accede a los datos", true, "Sí: los datos, las cuentas y los accesos son siempre del cliente."], ["Aplicar parches al sistema operativo", false, "En PaaS y SaaS lo hace el proveedor."], ["Cuidar el centro de datos", false, "Eso lo hace siempre el proveedor."]], "desc": "responsabilidad"},
        "riesgos": {"q": "Roban la credencial de un rol con <code>\"Action\": \"*\"</code>. ¿Qué puede hacer el ladrón?", "ops": [["Cualquier acción, hasta darse más permisos", true, "Sí: por eso el asterisco abre la puerta al escalamiento de privilegios."], ["Solo leer archivos", false, "El asterisco no es solo lectura: significa todas las acciones."], ["Nada, sin acceso físico al servidor", false, "En la nube basta la credencial para actuar desde cualquier lugar."]], "desc": "riesgos"},
        "iam": {"q": "Con esta política, alguien intenta borrar un archivo del bucket. ¿Qué pasa?", "ops": [["Se niega: solo se permitió leer", true, "Sí: lo que no está permitido queda denegado por defecto."], ["Se borra, porque es el mismo bucket", false, "<code>Resource</code> dice dónde, pero <code>Action</code> solo permite leer."], ["Se borra si cambias la versión", false, "<code>Version</code> es la del lenguaje de políticas; no da permisos."]], "desc": "iam"},
        "practicas": {"q": "Un administrador entregó su contraseña en un correo falso. ¿Qué frena al ladrón al iniciar sesión?", "ops": [["MFA", true, "Sí: con la contraseña sola no alcanza; falta el segundo factor."], ["Almacenamiento privado", false, "No actúa en el inicio de sesión: con esa cuenta se puede cambiar."], ["Auditoría continua", false, "Ayuda a detectarlo después, pero no lo frena al entrar."]], "desc": "practicas"}
    }, "alternar": {}, "codigo": {"iam": {"pasos": [{"l": 1, "out": "Version: 2012-10-17", "nota": "Es la versión del lenguaje de políticas de AWS, no la fecha de la política. Siempre se deja así."}, {"l": 3, "out": "Effect: Allow", "nota": "Permite lo que sigue. Todo lo que no esté permitido queda <b>denegado por defecto</b>."}, {"l": 4, "out": "Action: s3:GetObject", "nota": "Solo leer objetos. No puede escribir, borrar, listar ni cambiar permisos: <b>mínimo privilegio</b>."}, {"l": 5, "out": "Resource: mi-bucket-academico/*", "nota": "Solo los objetos de ese bucket, no todos los de la cuenta."}, {"l": [0, 7], "out": "Se adjunta a: un usuario o un rol", "nota": "Es una política <b>de identidad</b>. Una política <b>de bucket</b> agrega <code>\"Principal\"</code> (quién) y puede apuntar a un archivo concreto en <code>Resource</code>."}], "desc": "iam", "inicio": "Pulsa Siguiente para recorrer la política."}}, "terminal": {}, "check": {}, "tabla": {"responsabilidad": {"cols": ["Capa", "¿Quién responde?"], "filas": [ ["Datos, cuentas y accesos", "<b>Siempre el cliente</b>, en los tres modelos: qué se guarda, quién entra y con qué permisos."], ["Aplicación", "IaaS y PaaS: el cliente. SaaS: el proveedor (el cliente configura sus opciones de seguridad)."], ["Sistema operativo y middleware", "IaaS: el cliente (parches incluidos). PaaS y SaaS: el proveedor."], ["Virtualización, servidores y red física", "Siempre el proveedor."], ["Instalaciones (centro de datos)", "Siempre el proveedor: acceso físico, energía, refrigeración."] ], "oculta": 1, "desc": "responsabilidad", "pista": "Toca para ver"}}, "misiones": {"m1": {"tipo": "clasifica", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Sabes dónde termina el proveedor y dónde empiezas tú.", "cats": [ ["cli", "Cliente"], ["pro", "Proveedor"] ], "filas": [ ["IaaS (máquina virtual en EC2): aplicar los parches del sistema operativo.", "cli", "En IaaS el sistema operativo es del cliente.", "¿Quién administra el sistema operativo en IaaS?"], ["PaaS (Azure App Service): actualizar el sistema operativo del servidor.", "pro", "En PaaS el proveedor gestiona el sistema operativo.", "En PaaS el cliente solo despliega su código."], ["SaaS (Microsoft 365): decidir quién puede ver una carpeta compartida.", "cli", "Los datos y los accesos son siempre del cliente.", "Aunque sea SaaS, ¿de quién son los datos?"], ["SaaS (Gmail): proteger el acceso físico al centro de datos.", "pro", "Seguridad de la nube: siempre el proveedor.", "¿Quién controla el edificio?"], ["PaaS (Heroku): actualizar una librería vulnerable del código desplegado.", "cli", "El código y sus dependencias son del cliente.", "¿Quién escribió y desplegó ese código?"] ]}, "m2": {"tipo": "preguntas", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Das solo los permisos necesarios.", "preguntas": [{"q": "Una función solo debe <b>leer</b> los reportes del bucket <code>reportes</code>. ¿Qué par Action / Resource le das?", "ops": [ ["<code>\"s3:GetObject\"</code> sobre <code>arn:aws:s3:::reportes/*</code>", "¡Bien! Solo lectura y solo ese bucket."], ["<code>\"s3:*\"</code> sobre <code>arn:aws:s3:::reportes/*</code>", "Puede borrar y sobrescribir los reportes."], ["<code>\"s3:GetObject\"</code> sobre <code>\"*\"</code>", "Lee todos los buckets de la cuenta."] ]}, {"q": "Un desarrollador usa la cuenta raíz para desplegar todos los días. ¿Qué cambias?", "ops": [ ["Crea un rol con solo los permisos de despliegue y protege la raíz con MFA, sin usarla a diario.", "¡Bien! Así una credencial robada abre mucho menos."], ["Le cambias la contraseña a la raíz cada mes.", "Sigue usando la cuenta con todos los permisos."], ["Le das <code>\"Action\": \"*\"</code> a un usuario nuevo.", "Es lo mismo que usar la raíz."] ]}]}}};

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
    const QUIZ = [{"pregunta": "¿En cuál de los siguientes modelos de servicio el cliente tiene mayor nivel de control sobre el sistema operativo y el middleware?", "opciones": ["SaaS", "PaaS", "IaaS", "Ninguno, el proveedor siempre controla el sistema operativo"], "correcta": 2, "bien": "Correcto: en IaaS el sistema operativo es del cliente.", "mal": "Repasa los tres modelos.", "objetivo": "o1"}, {"pregunta": "¿Por qué es importante conocer el modelo de responsabilidad compartida antes de migrar una aplicación a la nube?", "opciones": ["Porque define exclusivamente el precio del servicio contratado", "Porque delimita qué aspectos de seguridad corresponden al proveedor y cuáles siguen siendo responsabilidad del cliente", "Porque elimina por completo la necesidad de aplicar medidas de seguridad", "Porque solo aplica a servicios SaaS"], "correcta": 1, "bien": "Correcto.", "mal": "Repasa la matriz de responsabilidad.", "objetivo": "o2"}, {"pregunta": "Un bucket de almacenamiento en la nube quedó accesible públicamente por error. ¿Cuál de las siguientes es una medida de corrección adecuada?", "opciones": ["Aumentar la capacidad de almacenamiento del bucket", "Configurar el bucket como privado y revisar la política de acceso aplicada", "Cambiar el proveedor de nube utilizado", "Duplicar el bucket en otra región"], "correcta": 1, "bien": "Correcto: y reactivar el bloqueo de acceso público.", "mal": "Repasa los riesgos de configuración.", "objetivo": "o3"}, {"pregunta": "¿Por qué el principio de mínimo privilegio es especialmente relevante en entornos con múltiples servicios en la nube?", "opciones": ["Porque reduce el costo total de los servicios contratados", "Porque limita el impacto de una credencial comprometida a solo los recursos estrictamente necesarios para esa función", "Porque permite que cualquier usuario acceda a cualquier recurso sin restricciones", "Porque es un requisito exclusivo de los modelos SaaS"], "correcta": 1, "bien": "Correcto.", "mal": "Repasa la política IAM.", "objetivo": "o4"}, {"pregunta": "¿De dónde se origina la mayoría de los incidentes de seguridad en la nube?", "opciones": ["De fallas en la infraestructura física del proveedor", "De errores de configuración del cliente, como credenciales en el código o almacenamiento expuesto públicamente", "De cortes de energía en los centros de datos", "De la falta de conexión a internet de los usuarios"], "correcta": 1, "bien": "Correcto.", "mal": "Repasa la lámina de riesgos.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Sabes qué te toca asegurar en la nube." } }
    });
})();
