/* =========================================================
   OVA «Monitoreo, auditoría y registro de eventos» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-monitoreo-auditoria-registro-eventos-v1',
        xpMax: 150,
        descubrimientos: ["pipeline", "campos", "eventos", "severidad", "retencion"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"campos": {"items": [ ["globe", "Origen", "<code>203.0.113.77</code>: la IP desde donde llegó la petición (<code>$remote_addr</code>)."], ["user", "Usuario", "<code>-</code>: no hay usuario autenticado por HTTP. La aplicación puede registrar el suyo en su propio log."], ["clock", "Fecha y hora", "<code>[20/Jul/2026:08:14:11 -0500]</code>, con zona horaria: clave para correlacionar fuentes."], ["arrow-right", "Acción", "<code>\"POST /login HTTP/1.1\"</code>: método y ruta. Ojo: <code>$request</code> incluye la query string, que puede traer tokens o datos personales."], ["circle-check", "Resultado", "<code>401</code>: falló. 512 son los bytes enviados."], ["monitor", "Agente", "<code>\"Mozilla/5.0\"</code>: el navegador o la herramienta que hizo la petición."] ], "desc": "campos", "nota": false, "pista": null}, "eventos": {"items": [ ["lock", "Autenticación fallida", "Intentos fallidos y su frecuencia."], ["cog", "Cambios administrativos", "Accesos de administrador y cambios de configuración."], ["gauge", "Recursos anómalos", "Picos de CPU, memoria o ancho de banda."], ["triangle-alert", "Patrones de ataque", "Peticiones con SQLi o XSS conocidos."], ["users", "Usuarios y permisos", "Creación, eliminación o cambio de privilegios."], ["timer", "Disponibilidad", "Tiempo de respuesta y caídas del servicio."] ], "desc": "eventos", "nota": false, "pista": null}, "severidad": {"items": [ ["flame", "Crítica", "Acceso no autorizado confirmado o fuga de datos. <b>Respuesta inmediata</b>, a cualquier hora."], ["triangle-alert", "Alta", "Muchos intentos fallidos sobre cuentas de administrador. Respuesta en minutos."], ["search", "Media", "Tráfico inusual desde una IP no habitual. Revisión a corto plazo."], ["clipboard-list", "Baja", "Advertencias de configuración o mantenimiento. Atención programada."] ], "desc": "severidad", "nota": false, "pista": null}, "retencion": {"items": [ ["server", "Centralizados", "Fuera del servidor que los genera: si lo comprometen, la evidencia sigue a salvo."], ["lock", "Inmutables", "Solo se agregan líneas (append-only) o se escriben una vez y se leen muchas (WORM). Nadie las edita."], ["user-check", "Acceso restringido", "Pocas personas los leen, y nadie, ni siquiera un administrador, los borra."], ["calendar-range", "Política de retención", "Cuánto tiempo se guardan (por ejemplo, de 90 a 365 días), equilibrando auditoría y almacenamiento."] ], "desc": "retencion", "nota": false, "pista": null}}, "pasos": {"pipeline": {"pasos": [{"t": "1 · Generación", "x": "Las fuentes producen registros: servidor web, aplicación, firewall, base de datos.", "c": "Generación"}, {"t": "2 · Agregación", "x": "Los registros se centralizan en un colector o un <b>SIEM</b> (Security Information and Event Management). Así no dependen de cada servidor.", "c": "Agregación"}, {"t": "3 · Análisis y correlación", "x": "Se cruzan fuentes para encontrar patrones: muchos 401 del login seguidos de un 200 y un acceso a /admin desde la misma IP.", "c": "Análisis y correlación"}, {"t": "4 · Alertas y respuesta", "x": "Los hallazgos notifican al equipo de seguridad, que responde según la severidad.", "c": "Alertas y respuesta"}], "desc": "pipeline"}}, "pestanas": {}, "retos": {
        "pipeline": {"q": "¿En qué etapa se descubre que la IP que falló 4 veces luego entró a /admin?", "ops": [["Análisis y correlación", true, "Sí: se cruzan varios registros para ver el patrón completo."], ["Generación", false, "Ahí cada fuente solo escribe sus líneas, sin compararlas."], ["Agregación", false, "Ahí los registros se reúnen; todavía nadie los compara."]], "desc": "pipeline"},
        "campos": {"q": "Otra línea igual trae 200 en lugar de 401. ¿Qué cambió?", "ops": [["El resultado: la petición tuvo éxito", true, "Sí: 401 es un acceso rechazado y 200, una respuesta correcta."], ["El tamaño: se enviaron 200 bytes", false, "El tamaño es el número siguiente, 512."], ["La IP de origen", false, "La IP va al comienzo de la línea."]], "desc": "campos"},
        "eventos": {"q": "Una cuenta normal recibe permisos de administrador a las 2 a. m. ¿Qué evento es?", "ops": [["Usuarios y permisos", true, "Sí: es un cambio de privilegios y hay que saber quién lo hizo."], ["Disponibilidad", false, "El servicio no se cayó: cambió lo que puede hacer una cuenta."], ["Recursos anómalos", false, "No hay un pico de CPU ni de memoria: cambió una cuenta."]], "desc": "eventos"},
        "severidad": {"q": "Una IP desconocida recorre muchas páginas del sitio, sin intentar entrar. ¿Qué severidad le das?", "ops": [["Media", true, "Sí: es tráfico inusual. Se revisa pronto, sin despertar a nadie."], ["Crítica", false, "Crítica es un acceso no autorizado confirmado o una fuga de datos."], ["Baja", false, "Baja es para mantenimiento. Un tráfico inusual pide revisión."]], "desc": "severidad"},
        "retencion": {"q": "Un colegio necesita poder investigar accesos de hace 4 meses. ¿Qué política le sirve?", "ops": [["180 días, en otro servidor y con dos lectores", true, "Sí: cubre los 4 meses, protege la evidencia y limita el acceso."], ["90 días, en el mismo servidor", false, "A los 4 meses ya no existirían, y un atacante podría borrarlos."], ["Para siempre, con acceso para todos", false, "Gasta almacenamiento sin medida y cualquiera los leería."]], "desc": "retencion"}
    }, "alternar": {}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "lineas", "xp": 50, "insignia": "m1", "fin": "¡Misión cumplida! Detectaste los tres eventos.", "lineas": ["08:10:02  190.60.15.22   GET  /cursos                       200", "08:14:11  203.0.113.77   POST /login usuario=admin          401", "08:14:12  203.0.113.77   POST /login usuario=admin          401", "08:14:13  203.0.113.77   POST /login usuario=admin          401", "08:14:14  203.0.113.77   POST /login usuario=admin          401", "08:14:15  203.0.113.77   POST /login usuario=admin          200", "08:14:30  203.0.113.77   GET  /admin/usuarios               200", "08:15:02  190.60.15.30   GET  /cursos/12                    200", "08:20:44  198.51.100.23  GET  /cursos?id=1' OR 1=1--        500", "08:21:10  190.60.15.22   GET  /perfil                       200"], "correctas": [1, 2, 3, 4, 5, 6, 8], "log": true, "porque": {"0": "es tráfico normal.", "7": "es tráfico normal.", "9": "es tráfico normal."}, "pista": "Busca una IP que falla varias veces, qué hace después, y parámetros con SQL.", "explica": "1) Fuerza bruta contra admin (4 fallos en 4 s). 2) La misma IP entra con éxito y abre /admin/usuarios: posible cuenta comprometida, alerta crítica. 3) Un intento de inyección SQL que provoca un 500."}, "m2": {"tipo": "clasifica", "xp": 50, "insignia": "m2", "fin": "¡Misión cumplida! Priorizas sin caer en la fatiga de alertas.", "cats": [ ["crit", "Crítica"], ["alta", "Alta"], ["media", "Media"], ["baja", "Baja"] ], "filas": [ ["La base de clientes aparece publicada en un foro.", "crit", "Fuga de datos confirmada.", "¿Ya ocurrió el daño?"], ["30 intentos fallidos en 5 minutos sobre la cuenta admin.", "alta", "Ataque en curso contra una cuenta privilegiada.", "Todavía no entró, pero es una cuenta crítica."], ["Un usuario normal entra desde un país donde nunca había entrado.", "media", "Inusual: hay que revisarlo pronto.", "¿Es un ataque confirmado?"], ["El certificado TLS vence en 25 días.", "baja", "Mantenimiento programado.", "¿Hay que actuar hoy?"], ["Alguien creó una cuenta de administrador a las 3 a. m. y nadie la reconoce.", "crit", "Acceso no autorizado confirmado.", "¿Quién la creó?"] ]}}};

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
    const QUIZ = [{"pregunta": "¿Por qué el monitoreo se considera un control de detección y no un control preventivo?", "opciones": ["Porque impide directamente que ocurra un ataque", "Porque permite identificar actividad anómala después de que ocurre, no evita que suceda", "Porque reemplaza la necesidad de un firewall", "Porque solo se aplica una vez al año"], "correcta": 1, "bien": "Correcto. Y muchas veces lo detecta mientras ocurre, lo que permite cortarlo a tiempo.", "mal": "Repasa la nota del pipeline.", "objetivo": "o1"}, {"pregunta": "¿Qué campos son indispensables en un registro de seguridad bien estructurado?", "opciones": ["El color del fondo de la interfaz de administración", "La fecha y hora del evento, el origen, el usuario, la acción y el resultado", "Solo el número de versión del navegador del usuario", "El nombre del desarrollador que escribió el código"], "correcta": 1, "bien": "Correcto: qué pasó, cuándo, desde dónde, quién y con qué resultado.", "mal": "Repasa la anatomía de la línea de log.", "objetivo": "o2"}, {"pregunta": "¿Qué es la «fatiga de alertas» y cómo se puede mitigar?", "opciones": ["Es el cansancio físico del equipo de soporte; se mitiga con más personal", "Es la falta de energía eléctrica en el centro de datos; se mitiga con generadores", "Es el fenómeno en que un exceso de notificaciones de baja relevancia hace que se ignoren las alertas importantes; se mitiga clasificando los eventos por severidad", "Es un error de programación en el sistema SIEM; se mitiga reinstalando el software"], "correcta": 2, "bien": "Correcto.", "mal": "Repasa la nota de la lámina de severidad.", "objetivo": "o3"}, {"pregunta": "¿Por qué los registros de seguridad deben protegerse contra modificación, incluso frente a usuarios con privilegios administrativos?", "opciones": ["Porque de lo contrario ocupan más espacio en disco", "Porque un atacante que comprometa una cuenta administrativa podría alterar o eliminar la evidencia de su propia actividad", "Porque los administradores no tienen permiso para leer los registros", "Porque los registros deben eliminarse automáticamente cada 24 horas"], "correcta": 1, "bien": "Correcto: por eso se guardan centralizados e inmutables.", "mal": "Repasa la retención y protección.", "objetivo": "o4"}, {"pregunta": "¿Cuál es el orden de las etapas del pipeline de monitoreo?", "opciones": ["Alertas, análisis, agregación y generación de registros", "Generación de registros, agregación (por ejemplo en un SIEM), análisis y correlación, y alertas con respuesta", "Análisis, generación de registros, alertas y agregación", "Agregación, alertas, generación de registros y análisis"], "correcta": 1, "bien": "Correcto.", "mal": "Recorre otra vez las cuatro etapas.", "objetivo": "o1"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas el monitoreo y el registro de eventos." } }
    });
})();
