/* =========================================================
   OVA «Prevención de inyección SQL y NoSQL» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-prevencion-inyeccion-sql-nosql-v1',
        xpMax: 150,
        descubrimientos: ["tipos", "preparada", "nosql", "estrategias", "vectores"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"estrategias": {"items": [ ["lock", "Menor privilegio", "El usuario de la base de datos solo tiene los permisos que necesita. Si hay inyección, el daño queda limitado."], ["circle-check", "Validación de entrada", "Tipo, formato y lista blanca antes de consultar."], ["blocks", "ORM y query builders", "Sequelize, Prisma o Knex generan consultas parametrizadas… salvo cuando se escriben consultas crudas."], ["shield-check", "WAF", "Un firewall de aplicaciones web filtra patrones de ataque conocidos antes de que lleguen al servidor."], ["scan-search", "Registro y monitoreo", "Registrar los errores de SQL y los intentos sospechosos permite detectar un ataque en curso."] ], "desc": "estrategias", "nota": false, "pista": null}, "vectores": {"items": [ ["panels-top-left", "Formularios web", "Login, búsqueda y registro: el punto más visible."], ["network", "APIs REST", "Parámetros de la URL y cuerpo JSON, que nadie ve en pantalla."], ["file-text", "Archivos subidos", "El nombre del archivo y su contenido también son entradas."], ["database", "Base de datos", "Un dato guardado que luego se usa en otra consulta (inyección de segundo orden)."], ["cpu", "Sistema operativo", "Comandos que el backend arma con datos del usuario."] ], "desc": "vectores", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {
        "tipos": {"q": "¿Cuál de estas entradas podría borrar archivos del servidor?", "ops": [["<code>; rm -rf /</code>", true, "Sí: es inyección de comandos. El sistema operativo ejecuta lo que va después del punto y coma."], ["<code>' OR '1'='1</code>", false, "Esa entrada cambia la condición de una consulta SQL. Busca la que llega al sistema operativo."], ["<code>*)(uid=*)</code>", false, "Esa entrada altera un filtro LDAP. Busca la que llega al sistema operativo."]], "desc": "tipos"},
        "estrategias": {"q": "Hubo una inyección, pero esa cuenta solo podía leer la tabla productos. ¿Qué capa limitó el daño?", "ops": [["Menor privilegio", true, "Sí: la cuenta no tenía permiso para borrar ni para leer otras tablas."], ["WAF", false, "El WAF filtra ataques antes de que lleguen; aquí el ataque sí llegó. Piensa en los permisos."], ["Registro y monitoreo", false, "Sirve para detectar el ataque, no limita lo que puede hacer la cuenta."]], "desc": "estrategias"},
        "vectores": {"q": "Una consulta concatena un nombre que se guardó hace meses. ¿De qué punto de entrada viene ese dato?", "ops": [["De la base de datos", true, "Sí: es inyección de segundo orden. Un dato guardado tampoco es confiable."], ["De un archivo subido", false, "Aquí nadie sube un archivo: el nombre ya estaba guardado."], ["Del sistema operativo", false, "La consulta no usa comandos: lee un dato que ya estaba guardado."]], "desc": "vectores"}
    }, "alternar": {}, "codigo": {"nosql": {"pasos": [{"l": 1, "out": "req.body = { \"usuario\": \"admin\", \"password\": { \"$ne\": null } }", "nota": "El atacante no manda texto: manda un <b>objeto</b> con un operador de MongoDB. No necesita comillas ni caracteres de escape."}, {"l": 2, "out": "findOne({ usuario: \"admin\", password: { $ne: null } })\n→ { usuario: \"admin\", … }  ¡sesión iniciada!", "nota": "«$ne: null» significa «distinto de nulo»: cualquier contraseña sirve. (Además, este código compara la contraseña en texto plano, otro error.)"}, {"l": [4, 5], "out": "typeof password → \"object\"\n→ HTTP 400 { \"error\": \"Datos inválidos\" }", "nota": "En NoSQL hay que validar el <b>tipo</b> del dato, no solo su contenido."}, {"l": [6, 7], "out": "findOne({ usuario: \"admin\" }) + bcrypt.compare(…)\n→ false: credenciales incorrectas", "nota": "La versión corregida busca solo por usuario y compara el hash con bcrypt."}], "desc": "nosql", "inicio": "Pulsa Ejecutar para ver el ataque y la corrección."}}, "terminal": {"preparada": {"cmds": [ ["concatenada(\"' OR '1'='1' -- \")", "SQL: SELECT id, nombre FROM usuarios\n     WHERE email = '' OR '1'='1' -- '\n→ 1.250 filas: TODOS los usuarios", "La comilla cierra la cadena y <code>OR '1'='1'</code> vuelve verdadera la condición: el dato cambió la estructura de la consulta."], ["preparada(\"' OR '1'='1' -- \")", "SQL:    SELECT id, nombre FROM usuarios WHERE email = $1\nvalores: [\"' OR '1'='1' -- \"]\n→ 0 filas", "El motor compila primero la estructura con el marcador <code>$1</code> y luego recibe el valor como un literal: busca un correo que se llama así, y no hay ninguno."], ["buscarUsuarios({ nombre: \"ana\", rol: \"docente\" })", "SQL:    SELECT id, nombre, email FROM usuarios WHERE 1=1\n        AND nombre LIKE $1 AND rol = $2\nvalores: [\"%ana%\", \"docente\"]", "Aunque la consulta se arme según los filtros, cada valor va en su marcador. En <b>pg</b> los marcadores son <code>$1, $2</code>; en <b>mysql2</b> son <code>?</code>."] ], "desc": "preparada", "min": 3, "prompt": ">"}}, "check": {}, "tabla": {"tipos": {"cols": ["Tipo", "Dónde ocurre", "Ejemplo de riesgo"], "filas": [ ["SQL", "Consultas a bases relacionales (MySQL, PostgreSQL, SQL Server) armadas por concatenación.", "<code>' OR '1'='1</code> evita la autenticación."], ["NoSQL", "Consultas a bases documentales (MongoDB) que reciben el JSON del usuario sin validar.", "<code>{\"$gt\": \"\"}</code> salta la validación de credenciales."], ["Comandos", "El backend llama a comandos del sistema operativo (exec, system) con datos del usuario.", "<code>; rm -rf /</code> ejecuta un comando destructivo."], ["LDAP", "Consultas a directorios LDAP (Active Directory) sin escape.", "<code>*)(uid=*)</code> devuelve todo el directorio."] ], "oculta": 2, "desc": "tipos", "pista": "Toca para ver"}}, "misiones": {"m1": {"tipo": "preguntas", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Tu ruta ya no se puede inyectar.", "preguntas": [{"q": "La ruta arma <code>\"SELECT * FROM productos WHERE nombre LIKE '%\" + nombre + \"%' AND categoria = '\" + categoria + \"'\"</code>. ¿Cuál es la versión corregida con pg?", "ops": [ ["<code>pool.query(\"SELECT * FROM productos WHERE nombre LIKE $1 AND categoria = $2\", [`%${nombre}%`, categoria])</code>", "¡Bien! Los comodines van dentro del valor y cada dato en su marcador."], ["<code>pool.query(\"… LIKE '%\" + nombre.replace(/'/g, \"\") + \"%' …\")</code>", "Quitar comillas es una lista negra: sigue concatenando y siempre se escapa algún caso."], ["<code>pool.query(\"… WHERE nombre LIKE '%$1%' AND categoria = '$2'\", [nombre, categoria])</code>", "Dentro de comillas, $1 es texto literal, no un marcador: la búsqueda no funcionaría."] ]}, {"q": "La misma aplicación se conecta con <code>user: \"postgres\", password: \"\"</code>. ¿Qué cambio corresponde?", "ops": [ ["Un usuario propio con permisos mínimos y la clave en una variable de entorno.", "¡Bien! Menor privilegio y sin secretos en el código."], ["Nada: con consultas preparadas ya no importa.", "Si la cuenta se compromete por otra vía, el superusuario lo puede todo."], ["Cambiar a la cuenta root de MySQL.", "Sigue siendo una cuenta con todos los privilegios."] ]}]}, "m2": {"tipo": "clasifica", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Reconoces cada tipo de inyección.", "cats": [ ["sql", "SQL"], ["nosql", "NoSQL"], ["cmd", "Comandos"], ["ldap", "LDAP"] ], "filas": [ ["El buscador de una ferretería de Lorica concatena el texto en un SELECT.", "sql", "Consulta relacional concatenada.", "¿Qué tipo de base de datos usa un SELECT?"], ["Una API con MongoDB recibe <code>{\"$gt\": \"\"}</code> en el campo de contraseña.", "nosql", "Operador de MongoDB dentro del JSON.", "$gt es un operador de MongoDB."], ["El backend arma <code>exec(\"convert \" + nombreArchivo)</code> con el nombre que sube el usuario.", "cmd", "Un comando del sistema operativo armado con datos del usuario.", "exec ejecuta comandos del sistema."], ["El login de la intranet busca en Active Directory con el usuario <code>*)(uid=*)</code>.", "ldap", "Filtro LDAP manipulado.", "Active Directory se consulta con LDAP."] ]}}};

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
    const QUIZ = [{"pregunta": "¿Por qué una consulta preparada previene la inyección SQL incluso si el atacante introduce comillas simples?", "opciones": ["Porque elimina automáticamente todas las comillas de la entrada", "Porque el motor compila primero la estructura de la consulta y luego trata los valores exclusivamente como datos literales, no como código", "Porque cifra la consulta antes de enviarla a la base de datos", "Porque bloquea cualquier entrada que contenga caracteres especiales"], "correcta": 1, "bien": "Correcto: el valor nunca llega a formar parte del SQL.", "mal": "Repasa la consola: el mismo ataque devolvió 0 filas.", "objetivo": "o2"}, {"pregunta": "¿Cuál es la causa raíz común a la inyección SQL, NoSQL, de comandos y LDAP?", "opciones": ["Todas requieren acceso físico al servidor", "Todas dependen de contraseñas débiles", "El sistema mezcla código ejecutable con datos del usuario sin una separación clara entre ambos", "Todas solo afectan a bases de datos relacionales"], "correcta": 2, "bien": "Correcto: cambia el lenguaje, no la causa.", "mal": "Repasa la nota de la tabla de tipos.", "objetivo": "o1"}, {"pregunta": "¿Cómo se diferencia la inyección NoSQL en MongoDB de la inyección SQL tradicional?", "opciones": ["La inyección NoSQL no existe, solo es un mito", "La inyección NoSQL requiere comillas simples igual que la SQL", "La inyección NoSQL envía operadores del motor (como $ne o $gt) en un objeto JSON, en lugar de caracteres de escape en una cadena de texto", "La inyección NoSQL solo afecta a bases de datos en la nube"], "correcta": 2, "bien": "Correcto: por eso hay que validar el tipo del dato.", "mal": "Repasa el ataque con { \"$ne\": null }.", "objetivo": "o1"}, {"pregunta": "Si ya se implementaron consultas preparadas correctamente, ¿por qué sigue siendo importante aplicar el principio de menor privilegio al usuario de base de datos?", "opciones": ["No es necesario, las consultas preparadas son suficientes por sí solas", "Porque reduce el daño potencial si esa cuenta se ve comprometida por otra vía distinta a la inyección SQL directa", "Porque hace que las consultas se ejecuten más rápido", "Porque es un requisito legal en todos los países"], "correcta": 1, "bien": "Correcto: es una capa adicional de la defensa en profundidad.", "mal": "Repasa las estrategias complementarias.", "objetivo": "o3"}, {"pregunta": "¿Por qué la inyección SQL sigue siendo una de las vulnerabilidades más reportadas a pesar de estar documentada desde hace más de 20 años?", "opciones": ["Porque no existen soluciones técnicas conocidas todavía", "Porque las consultas preparadas dejaron de funcionar en las bases de datos modernas", "Porque la causa no es la falta de soluciones técnicas, sino la falta de aplicación consistente de estas técnicas por parte de los desarrolladores", "Porque solo afecta a sistemas obsoletos que ya no se usan"], "correcta": 2, "bien": "Correcto: basta una consulta olvidada.", "mal": "No faltan soluciones: falta aplicarlas en todas partes.", "objetivo": "o4"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Sabes prevenir la inyección SQL y NoSQL." } }
    });
})();
