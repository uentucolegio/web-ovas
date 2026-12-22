/* =========================================================
   OVA «Buenas prácticas básicas de seguridad» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-buenas-practicas-seguridad-v1',
        xpMax: 150,
        descubrimientos: ["privilegio", "capas", "checklist", "devsecops", "madurez"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"capas": {"items": [ ["network", "1 · Firewall", "Filtra el tráfico de red. <b>Si falla</b>, HTTPS y la autenticación siguen protegiendo."], ["lock", "2 · HTTPS / TLS", "Cifra los datos en tránsito. <b>Si falla</b>, la autenticación y la validación siguen en pie."], ["user-check", "3 · Autenticación", "Verifica quién es. <b>Si falla</b>, la autorización limita lo que se puede hacer."], ["search", "4 · Validación de entradas", "Rechaza datos con formato inesperado. <b>Si falla</b>, las consultas parametrizadas y el menor privilegio contienen el daño."], ["shield-check", "5 · Autorización", "Revisa permisos en la lógica de negocio. <b>Si falla</b>, el menor privilegio en la base de datos limita el daño y el registro de eventos lo delata."], ["database", "6 · Datos cifrados", "Protege los datos en reposo si alguien roba el disco o una copia de seguridad."] ], "desc": "capas", "nota": false, "pista": null}}, "pasos": {"devsecops": {"pasos": [{"t": "Planear", "x": "<b>Modelado de amenazas</b>: qué puede salir mal y qué controles se necesitan."}, {"t": "Desarrollar", "x": "<b>SAST</b>: revisión automática del código fuente sin ejecutarlo, en cada commit."}, {"t": "Probar", "x": "<b>DAST</b>: pruebas sobre la aplicación en ejecución, que simulan ataques desde fuera."}, {"t": "Desplegar", "x": "Configuración segura y <b>escaneo de contenedores</b>: se analizan las imágenes Docker antes de publicarlas."}, {"t": "Monitorear", "x": "<b>Monitoreo continuo</b> con alertas automáticas. Lo que se aprende vuelve a la planeación."}], "desc": "devsecops"}, "madurez": {"pasos": [{"t": "Nivel 1 · Inicial", "x": "Sin prácticas formales: se reacciona cuando algo pasa."}, {"t": "Nivel 2 · Gestionado", "x": "Políticas básicas documentadas: contraseñas, copias de seguridad, actualizaciones."}, {"t": "Nivel 3 · Definido", "x": "Procesos estandarizados que todo el equipo sigue, como el checklist antes de cada despliegue."}, {"t": "Nivel 4 · Cuantificado", "x": "Métricas y monitoreo continuo: se mide cuántas vulnerabilidades aparecen y cuánto tardan en corregirse."}, {"t": "Nivel 5 · Optimizado", "x": "Mejora continua basada en datos: lo que se mide orienta las decisiones."}], "desc": "madurez"}}, "pestanas": {}, "retos": {
        "capas": {"q": "Falla la autorización y un usuario pide los datos de otro. ¿Por qué el cifrado en reposo no lo detiene?", "ops": [["La aplicación los descifra y se los entrega", true, "Sí: el cifrado en reposo sirve si roban el disco o una copia, no si la propia aplicación entrega los datos."], ["Solo protege los datos mientras viajan", false, "Eso lo hace HTTPS (cifrado en tránsito). ¿Quién descifra los datos guardados al responder?"], ["El usuario ya conoce la llave de cifrado", false, "No necesita la llave. ¿Quién descifra los datos al responder?"]], "desc": "capas"},
        "checklist": {"q": "Una tienda valida los datos solo en el navegador, con JavaScript. ¿Qué le falta?", "ops": [["Validar también en el backend", true, "Sí: un atacante puede enviar la petición sin pasar por el formulario."], ["Nada: el formulario ya valida", false, "¿Y si alguien envía la petición sin abrir el formulario?"], ["Mostrar errores más detallados", false, "En producción los errores van genéricos. Piensa en dónde se validan los datos."]], "desc": "checklist"},
        "devsecops": {"q": "El equipo quiere hallar claves escritas en el código en cada commit, sin ejecutar la aplicación. ¿Qué usa?", "ops": [["SAST, al desarrollar", true, "Sí: SAST revisa el código fuente sin ejecutarlo."], ["DAST, al probar", false, "DAST necesita la aplicación en ejecución."], ["Escaneo de contenedores, al desplegar", false, "Eso revisa las imágenes Docker y llega más tarde que cada commit."]], "desc": "devsecops"},
        "madurez": {"q": "Todo el equipo usa el mismo checklist antes de cada despliegue, pero nadie mide resultados. ¿En qué nivel está?", "ops": [["Nivel 3 · Definido", true, "Sí: hay un proceso estándar. Para subir al nivel 4 faltan las métricas."], ["Nivel 2 · Gestionado", false, "Ya tienen algo más que políticas básicas: un proceso que todos siguen."], ["Nivel 4 · Cuantificado", false, "En ese nivel se mide. ¿Este equipo mide?"]], "desc": "madurez"}
    }, "alternar": {}, "codigo": {"privilegio": {"pasos": [{"l": 1, "out": "clave = (variable de entorno o gestor de secretos)", "nota": "Si la contraseña quedara escrita en el script, cualquiera con acceso al repositorio tendría la llave de la base de datos."}, {"l": 2, "out": "Query OK: usuario 'app_seguridad'@'localhost' creado", "nota": "La aplicación tiene su propio usuario, que solo se conecta desde el mismo servidor (localhost). Nunca usa root."}, {"l": [3, 4], "out": "Query OK: SELECT, INSERT, UPDATE, DELETE sobre seguridad_web", "nota": "Solo lo que la aplicación necesita, y solo en su base de datos. No puede borrar tablas ni crear usuarios. (Con GRANT no hace falta FLUSH PRIVILEGES.)"}, {"l": 5, "out": "✗ GRANT ALL PRIVILEGES ON *.* → si roban esta cuenta, roban todo", "nota": "Con todos los privilegios, una inyección SQL dejaría al atacante borrar tablas, crear usuarios o leer otras bases de datos."}], "desc": "privilegio", "inicio": "Pulsa Ejecutar para crear el usuario de la aplicación paso a paso."}}, "terminal": {}, "check": {"checklist": {"items": [ ["Validar y sanitizar toda entrada", "Ayuda a prevenir la inyección (A03:2021; A05 en 2025) y el XSS. Sobre todo en el backend, junto con consultas preparadas."], ["HTTPS en toda la aplicación", "Ningún dato viaja en texto plano. Certificado TLS."], ["Contraseñas con hash", "Protege las credenciales aunque roben la base de datos. bcrypt o Argon2."], ["Límite de intentos en login y APIs", "Frena la fuerza bruta y el abuso automatizado. express-rate-limit o un API Gateway."], ["Dependencias actualizadas", "Evita vulnerabilidades conocidas. npm audit o composer audit."], ["Errores genéricos", "No revela rutas, versiones ni consultas al atacante."], ["Cabeceras de seguridad", "CSP contra XSS, X-Frame-Options contra clickjacking y HSTS contra la degradación a HTTP."], ["Revisión de código con enfoque de seguridad", "Detecta fallos antes de producción: code review y SAST."], ["Registro y monitoreo de eventos", "Permite detectar y responder a tiempo: logs de acceso y de errores."], ["Menor privilegio en los roles", "Limita el impacto si una cuenta se compromete: RBAC."] ], "msgs": ["Faltan varias prácticas: todavía no está lista para producción.", "Vas bien; completa las que faltan.", "Las 10 prácticas cubiertas: lista para producción."], "desc": "checklist", "etiqueta": "Cumplidas"}}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Cada componente tiene solo lo que necesita.", "cats": [ ["sel", "Solo SELECT"], ["siu", "SELECT, INSERT y UPDATE"], ["ddl", "CREATE y ALTER, solo al desplegar"] ], "filas": [ ["El catálogo público de productos.", "sel", "Solo muestra productos: lectura.", "¿El catálogo cambia datos?"], ["El módulo de carrito y pedidos.", "siu", "Crea y actualiza pedidos, pero no necesita borrar tablas.", "Los pedidos se crean y cambian de estado."], ["El tablero de reportes de ventas.", "sel", "Solo consulta.", "¿Un reporte modifica algo?"], ["El script de migraciones del esquema.", "ddl", "Cambia la estructura, y solo durante el despliegue.", "¿Quién crea y modifica tablas?"] ]}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Sabes qué capa responde a cada ataque.", "cats": [ ["fw", "Firewall"], ["tls", "HTTPS"], ["val", "Validación"], ["aut", "Autorización"] ], "filas": [ ["Un escaneo de puertos desde internet busca la base de datos expuesta.", "fw", "El firewall bloquea el puerto.", "Ocurre en la red, antes de llegar a la aplicación."], ["Alguien en el wifi de un café intenta leer la contraseña que viaja.", "tls", "Con HTTPS el tráfico va cifrado.", "El dato está viajando."], ["Un formulario recibe <code>' OR '1'='1</code> en el campo de correo.", "val", "La validación rechaza el formato inesperado.", "El dato no tiene la forma de un correo."], ["Un estudiante cambia el id de la URL para ver las notas de otro.", "aut", "La autorización revisa que el recurso sea suyo.", "Ya inició sesión, pero ¿tiene permiso?"] ]}, "m3": {"tipo": "clasifica", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Distingues el análisis estático del dinámico.", "cats": [ ["sast", "SAST"], ["dast", "DAST"] ], "filas": [ ["Una herramienta lee el código fuente buscando consultas concatenadas, sin ejecutarlo.", "sast", "Estático: revisa el código.", "¿La aplicación está corriendo?"], ["Se lanzan ataques simulados contra la aplicación en el servidor de pruebas.", "dast", "Dinámico: prueba la aplicación en ejecución.", "¿Se ataca la aplicación funcionando?"], ["Un linter de seguridad revisa cada commit.", "sast", "Analiza el código antes de ejecutarlo.", "Revisa el código, no la aplicación funcionando."], ["Se envían entradas maliciosas por HTTP a la aplicación desplegada.", "dast", "Prueba desde fuera, como un atacante.", "La aplicación está en ejecución."] ]}}};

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
    const QUIZ = [{"pregunta": "¿Cuál es el objetivo principal del principio de menor privilegio?", "opciones": ["Asegurar que todos los usuarios tengan acceso administrativo", "Limitar los permisos al mínimo necesario", "Registrar todas las acciones de los usuarios", "Cifrar la base de datos completa"], "correcta": 1, "bien": "Correcto: si una cuenta se compromete, el daño queda limitado.", "mal": "Recuerda el usuario app_seguridad: ¿tenía todos los permisos?", "objetivo": "o1"}, {"pregunta": "¿Qué describe mejor la estrategia «defensa en profundidad»?", "opciones": ["Usar una única barrera de seguridad bien configurada", "Implementar múltiples capas de seguridad independientes", "Confiar únicamente en la autenticación multifactor", "Desactivar los puertos no usados"], "correcta": 1, "bien": "Correcto: si una capa falla, las demás siguen protegiendo.", "mal": "Ninguna capa basta sola.", "objetivo": "o1"}, {"pregunta": "¿Cuál es una práctica recomendada para almacenar contraseñas?", "opciones": ["Almacenarlas en texto plano en un archivo seguro", "Usar cifrado reversible con clave compartida", "Aplicar un hash seguro como bcrypt o Argon2", "Enviarlas por correo al usuario"], "correcta": 2, "bien": "Correcto: es uno de los ítems del checklist.", "mal": "Una contraseña nunca debe poder recuperarse.", "objetivo": "o2"}, {"pregunta": "¿Qué diferencia hay entre SAST y DAST?", "opciones": ["SAST analiza la aplicación en ejecución y DAST el código estático", "SAST analiza el código sin ejecutarlo y DAST prueba la aplicación en ejecución", "Ambos son tipos de firewall", "SAST es para redes y DAST para hardware"], "correcta": 1, "bien": "Correcto: estático (código) frente a dinámico (aplicación funcionando).", "mal": "La S es de static y la D de dynamic.", "objetivo": "o3"}, {"pregunta": "¿Por qué es importante usar HTTPS en toda la aplicación?", "opciones": ["Mejora únicamente el SEO", "Evita que los datos sensibles viajen en texto plano", "Permite el acceso sin autenticación", "Reduce el uso de ancho de banda"], "correcta": 1, "bien": "Correcto: cifra los datos en tránsito.", "mal": "Piensa en el wifi del café.", "objetivo": "o2"}, {"pregunta": "Antes de pasar a producción, el equipo nota que el login acepta intentos ilimitados. ¿Qué práctica del checklist falta?", "opciones": ["Límite de intentos (rate limiting) en el login", "Cabeceras de seguridad", "Errores genéricos", "Registro de eventos"], "correcta": 0, "bien": "Correcto: el límite de intentos frena la fuerza bruta.", "mal": "Repasa el ítem 4 del checklist.", "objetivo": "o2"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas las buenas prácticas básicas de seguridad." } }
    });
})();
