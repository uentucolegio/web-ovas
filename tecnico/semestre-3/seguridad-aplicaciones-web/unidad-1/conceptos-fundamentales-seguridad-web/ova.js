/* =========================================================
   OVA «Conceptos fundamentales de seguridad web» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-conceptos-fundamentales-seguridad-web-v1',
        xpMax: 150,
        descubrimientos: ["cia", "bcrypt", "riesgo", "perfiles", "ciclo"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"cia": {"items": [ ["lock", "Confidencialidad", "Solo acceden las personas autorizadas. <b>Controles:</b> hash de contraseñas, control de acceso por roles y HTTPS."], ["badge-check", "Integridad", "Los datos no se modifican sin autorización. <b>Controles:</b> validaciones, firmas digitales, checksums y registros de auditoría."], ["server", "Disponibilidad", "El sistema está accesible cuando se necesita. <b>Controles:</b> redundancia, balanceo de carga, copias de seguridad y protección contra DDoS."] ], "desc": "cia", "nota": false, "pista": null}, "perfiles": {"items": [ ["gamepad-2", "Script kiddie", "Usa herramientas de terceros sin entenderlas. Poco conocimiento, mucho ruido."], ["megaphone", "Hacktivista", "Motivación ideológica o social: busca visibilidad o protesta."], ["coins", "Ciberdelincuente", "Busca dinero: fraude, robo de credenciales o venta de datos filtrados."], ["user-check", "Insider malicioso", "Alguien de adentro (empleado o contratista) que abusa de los accesos que ya tiene."], ["earth", "APT", "Grupo avanzado y persistente, a veces ligado a un Estado, con muchos recursos y objetivos estratégicos de largo plazo."] ], "desc": "perfiles", "nota": false, "pista": null}}, "pasos": {"riesgo": {"pasos": [{"t": "Amenaza", "x": "Circunstancia o evento que puede causar daño, intencional o accidental.<br><b>Ejemplo:</b> un ciberdelincuente que busca robar credenciales."}, {"t": "Vulnerabilidad", "x": "Debilidad o fallo de diseño, implementación o configuración que una amenaza puede explotar.<br><b>Ejemplo:</b> un formulario de login sin límite de intentos."}, {"t": "Riesgo", "x": "La probabilidad de que una amenaza explote una vulnerabilidad, combinada con el impacto que tendría.<br><b>Riesgo = probabilidad × impacto.</b>"}], "desc": "riesgo"}, "ciclo": {"pasos": [{"t": "Identificar", "x": "Activos, amenazas y riesgos relevantes."}, {"t": "Evaluar", "x": "Probabilidad e impacto de cada riesgo."}, {"t": "Mitigar", "x": "Controles técnicos y organizativos."}, {"t": "Monitorear", "x": "Seguimiento continuo del entorno."}, {"t": "Revisar", "x": "Retroalimentación periódica del proceso… y vuelta a identificar: llegan dependencias, infraestructura y funciones nuevas."}], "desc": "ciclo"}}, "pestanas": {}, "retos": {
        "cia": {"q": "Una pyme hace copias de seguridad cada noche y prueba que puede restaurarlas. ¿Qué pilar cuida sobre todo?", "ops": [["Disponibilidad", true, "Sí: si el servidor falla, puede volver a funcionar pronto."], ["Confidencialidad", false, "Una copia no limita quién ve los datos. ¿Qué gana la pyme si el servidor falla?"], ["Integridad", false, "La copia no impide que alguien altere los datos. ¿Qué gana la pyme si el servidor falla?"]], "desc": "cia"},
        "riesgo": {"q": "Un login sin límite de intentos se desconecta de internet y solo se usa en un computador aislado. ¿Qué cambia?", "ops": [["El riesgo baja; la vulnerabilidad sigue", true, "Sí: el fallo sigue en el código, pero ahora es mucho menos probable que lo exploten."], ["La vulnerabilidad desaparece", false, "El código no cambió: el fallo sigue ahí. ¿Qué parte de la fórmula bajó?"], ["Nada: el riesgo es el mismo", false, "Riesgo = probabilidad × impacto. ¿Es igual de probable un ataque?"]], "desc": "riesgo"},
        "perfiles": {"q": "Un contratista molesto usa la cuenta que la empresa le dio para copiar y publicar la lista de clientes. ¿Qué perfil es?", "ops": [["Insider malicioso", true, "Sí: abusa de un acceso que ya tenía."], ["Script kiddie", false, "No usó herramientas ajenas. ¿Con qué acceso entró?"], ["APT", false, "Un APT es un grupo con muchos recursos. ¿Con qué acceso entró esta persona?"]], "desc": "perfiles"},
        "ciclo": {"q": "Ya se mitigaron los riesgos de una tienda y ahora se agrega una pasarela de pagos. ¿Qué sigue?", "ops": [["Volver a identificar riesgos", true, "Sí: una función nueva trae riesgos nuevos, y el ciclo empieza otra vez."], ["Nada: los riesgos ya se mitigaron", false, "Se mitigaron los de antes. ¿Y los que trae la pasarela?"], ["Esperar a que haya un incidente", false, "El ciclo busca adelantarse al incidente, no reaccionar."]], "desc": "ciclo"}
    }, "alternar": {}, "codigo": {"bcrypt": {"pasos": [{"l": 3, "out": "passwordHash = $2b$12$Qe8v1m3Zk7Yw0uJ9aH2r5uO4c6TzL1xV8nB2sD3fG5hJ7kL9mN0pq", "nota": "bcrypt.hash genera un hash con sal. El costo 12 lo hace lento a propósito para frenar ataques de fuerza bruta."}, {"l": [5, 6, 7], "out": "INSERT … → se guarda el hash, no la contraseña", "nota": "En la base de datos solo queda el hash: si alguien la roba, no obtiene las contraseñas."}, {"l": 11, "out": "hashGuardado = $2b$12$Qe8v1m3Zk7…", "nota": "Al iniciar sesión se trae el hash guardado de ese correo."}, {"l": 12, "out": "bcrypt.compare(\"MiClave2026\", hash) → true", "nota": "bcrypt.compare vuelve a calcular el hash con la misma sal y compara. Nunca se descifra nada: un hash no se puede revertir."}, {"l": 13, "out": "→ Acceso concedido", "nota": "Si la contraseña fuera otra, compare devolvería false y la respuesta sería «Credenciales incorrectas»."}], "desc": "bcrypt", "inicio": "Pulsa Ejecutar para recorrer el registro y el inicio de sesión."}}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Reconoces qué pilar protege cada control.", "cats": [ ["c", "Confidencialidad"], ["i", "Integridad"], ["d", "Disponibilidad"] ], "filas": [ ["Las contraseñas de los clientes están en texto plano y se filtran.", "c", "Datos privados expuestos: confidencialidad.", "Pregúntate: ¿alguien vio lo que no debía?"], ["Un atacante cambia el precio de un producto en la base de datos.", "i", "Datos modificados sin autorización: integridad.", "Los datos se alteraron: ¿qué pilar cuida que no cambien?"], ["Un ataque DDoS deja la tienda en línea caída durante horas.", "d", "El sistema no está accesible: disponibilidad.", "¿Se pudo usar el sistema cuando se necesitaba?"], ["Un empleado consulta el historial médico de un vecino sin permiso.", "c", "Acceso de alguien no autorizado: confidencialidad.", "¿Esa persona tenía permiso de ver esos datos?"] ], "clase": ""}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Ya no confundes amenaza, vulnerabilidad y riesgo.", "cats": [ ["a", "Amenaza"], ["v", "Vulnerabilidad"], ["r", "Riesgo"] ], "filas": [ ["Un grupo de ciberdelincuentes busca credenciales reutilizadas.", "a", "Es quien puede causar el daño: amenaza.", "¿Es una debilidad o alguien que puede atacar?"], ["El login no limita los intentos fallidos.", "v", "Es una debilidad que se puede explotar: vulnerabilidad.", "¿Es una debilidad del sistema?"], ["Alta probabilidad de robo de cuentas con impacto económico alto.", "r", "Combina probabilidad e impacto: riesgo.", "Aparecen probabilidad e impacto juntos."], ["Una dependencia del proyecto tiene un fallo conocido sin parchear.", "v", "Es un fallo de implementación: vulnerabilidad.", "¿Es una debilidad o un evento?"] ]}, "m3": {"tipo": "clasifica", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Priorizas el esfuerzo donde más importa.", "cats": [ ["ya", "Atender ya"], ["plan", "Planear"], ["acep", "Aceptar o monitorear"] ], "filas": [ ["Robo de la base de clientes por inyección SQL: probabilidad alta, impacto alto.", "ya", "Crítico: se atiende de inmediato.", "Probabilidad alta e impacto alto: celda superior derecha."], ["Caída del servidor por un corte de luz: probabilidad media, impacto medio.", "plan", "Medio: se planea y se monitorea.", "Queda en el centro de la matriz."], ["Un error de ortografía en el pie de página: probabilidad baja, impacto bajo.", "acep", "Bajo: se acepta o se monitorea.", "Probabilidad e impacto bajos."] ]}}};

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


    function verCelda(b) {
        const [n, t] = b.dataset.celda.split('|');
        $$('.celda-k').forEach(x => x.classList.toggle('activa', x === b));
        $('[data-celda-titulo]').textContent = `Riesgo ${n.toLowerCase()}`;
        $('[data-celda-texto]').textContent = t;
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Qué componente de la tríada CIA garantiza que la información solo sea accesible para personas autorizadas?", "opciones": ["Confidencialidad", "Integridad", "Disponibilidad", "Autenticidad"], "correcta": 0, "bien": "Correcto: la confidencialidad limita el acceso a quienes están autorizados.", "mal": "La integridad cuida que no se alteren los datos y la disponibilidad que el sistema funcione.", "objetivo": "o1"}, {"pregunta": "Una tienda en línea de Montería guarda las contraseñas de sus clientes en texto plano. ¿Qué componente de la tríada CIA está en riesgo directo?", "opciones": ["Disponibilidad", "Confidencialidad", "Integridad", "Ninguno, si el servidor es seguro"], "correcta": 1, "bien": "Correcto: cualquiera que acceda a la base de datos ve las contraseñas.", "mal": "Piensa en quién podría ver esas contraseñas.", "objetivo": "o1"}, {"pregunta": "¿Cuál opción describe mejor la diferencia entre un script kiddie y un grupo APT?", "opciones": ["El script kiddie tiene más recursos y persistencia que un APT", "Ambos tienen el mismo nivel de sofisticación", "El APT suele tener más recursos, persistencia y objetivos estratégicos", "Ninguno representa una amenaza real"], "correcta": 2, "bien": "Correcto: el APT es avanzado y persistente; el script kiddie usa herramientas ajenas sin entenderlas.", "mal": "Repasa los cinco perfiles de atacantes.", "objetivo": "o3"}, {"pregunta": "¿Por qué la gestión de riesgos de seguridad debe ser un proceso cíclico y continuo?", "opciones": ["Porque las amenazas, las vulnerabilidades y el entorno cambian constantemente", "Porque solo se aplica al inicio del proyecto", "Porque reemplaza la programación de la aplicación", "Porque elimina por completo todos los riesgos"], "correcta": 0, "bien": "Correcto: aparecen dependencias, infraestructura y funciones nuevas, y con ellas riesgos nuevos.", "mal": "El riesgo nunca llega a cero y el entorno cambia.", "objetivo": "o4"}, {"pregunta": "Una tienda firma digitalmente sus facturas para detectar si alguien cambia el valor. ¿Qué pilar de la tríada CIA protege sobre todo esa medida?", "opciones": ["Confidencialidad", "Disponibilidad", "Integridad", "Ninguno: la firma solo identifica a la tienda"], "correcta": 2, "bien": "Correcto: la firma permite comprobar que los datos no se modificaron.", "mal": "La factura se puede leer igual: lo que se vigila es que nadie la altere.", "objetivo": "o1"}, {"pregunta": "El login de una aplicación no limita los intentos fallidos. ¿Qué es eso?", "opciones": ["Una vulnerabilidad", "Una amenaza", "Un riesgo", "Un control"], "correcta": 0, "bien": "Correcto: es una debilidad que una amenaza (por ejemplo, un ataque de fuerza bruta) puede explotar.", "mal": "Amenaza es quien ataca, vulnerabilidad es la debilidad y riesgo es probabilidad × impacto.", "objetivo": "o2"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.celda) return verCelda(b);
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Dominas los conceptos base de la seguridad web." } }
    });
})();
