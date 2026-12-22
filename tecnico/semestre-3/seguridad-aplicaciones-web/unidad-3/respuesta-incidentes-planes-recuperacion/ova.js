/* =========================================================
   OVA «Respuesta a incidentes y planes de recuperación» · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-respuesta-incidentes-planes-recuperacion-v1',
        xpMax: 150,
        descubrimientos: ["ciclo", "contencion", "roles", "rto", "checklist"],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"roles": {"items": [ ["user-check", "Líder de incidentes", "Coordina la respuesta y toma las decisiones críticas."], ["search", "Analista técnico", "Investiga, contiene y erradica la amenaza."], ["megaphone", "Comunicaciones", "Informa a usuarios, clientes y directivos con mensajes claros y oportunos."], ["scale", "Legal y cumplimiento", "Evalúa las obligaciones normativas, por ejemplo notificar a la Superintendencia de Industria y Comercio una filtración de datos personales (Ley 1581)."] ], "desc": "roles", "nota": false, "pista": null}}, "pasos": {"ciclo": {"pasos": [{"t": "1 · Preparación", "x": "Antes del incidente: herramientas, procedimientos, contactos y personal capacitado.", "c": "Preparación"}, {"t": "2 · Detección y análisis", "x": "Confirmar que el incidente es real y medir su alcance. <i>Ejemplo: el SIEM alerta de 4 logins fallidos y uno exitoso como admin desde una IP desconocida.</i>", "c": "Detección y análisis"}, {"t": "3 · Contención", "x": "Limitar el daño sin destruir la evidencia. <i>Bloquear la IP y la cuenta admin.</i>", "c": "Contención"}, {"t": "4 · Erradicación", "x": "Eliminar la causa raíz. <i>Quitar la cuenta o el acceso que dejó el atacante e invalidar la contraseña que adivinó.</i>", "c": "Erradicación"}, {"t": "5 · Recuperación", "x": "Restablecer los sistemas y vigilarlos de cerca. <i>Restaurar desde un respaldo limpio y nuevas credenciales.</i>", "c": "Recuperación"}, {"t": "6 · Lecciones aprendidas", "x": "Documentar qué pasó y qué cambiar. <i>Agregar límite de intentos y MFA a las cuentas de administrador.</i>", "c": "Lecciones aprendidas"}], "desc": "ciclo"}}, "pestanas": {}, "retos": {
        "ciclo": {"q": "El servicio ya volvió y el equipo lo vigila de cerca. ¿En qué fase está?", "ops": [["Recuperación", true, "Sí: restablecer y vigilar son parte de la misma fase."], ["Erradicación", false, "La causa ya se eliminó: el servicio está de nuevo en línea."], ["Contención", false, "Contener es limitar el daño, antes de restablecer el servicio."]], "desc": "ciclo"},
        "contencion": {"q": "Vas a aislar el servidor atacado. ¿Qué haces antes?", "ops": [["Copiar el disco y la memoria (snapshot)", true, "Sí: así conservas la evidencia."], ["Apagarlo de inmediato", false, "Al apagarlo se pierde lo que había en la memoria."], ["Rotar todas las credenciales", false, "Es contención a largo plazo: viene después de aislar."]], "desc": "contencion"},
        "roles": {"q": "¿Quién decide si se desconecta la tienda en línea en plena venta?", "ops": [["Líder de incidentes", true, "Sí: coordina y toma las decisiones críticas."], ["Analista técnico", false, "Investiga y ejecuta la contención, pero la decisión crítica es de otro rol."], ["Comunicaciones", false, "Informa la decisión a los clientes; no la toma."]], "desc": "roles"},
        "checklist": {"q": "Hay respaldo diario, pero nadie ha restaurado una copia. ¿Qué punto está incompleto?", "ops": [["Respaldos periódicos y probados", true, "Sí: son periódicos, pero nadie sabe si sirven."], ["RTO y RPO definidos", false, "El problema no es el objetivo: es que la copia no se ha probado."], ["Canales de comunicación para la crisis", false, "Los contactos no dicen si la copia funciona."]], "desc": "checklist"}
    }, "alternar": {"contencion": {"estados": [ ["Corto plazo", "<ul class=\"lista-k\"><li><b>Preservar la evidencia</b>: tomar un snapshot del disco y la memoria antes de apagar o aislar</li><li>Aislar de la red el sistema afectado</li><li>Bloquear la IP y la cuenta comprometida</li></ul><p class=\"nota\">Detener la propagación ya, en minutos. Si se apaga el servidor sin copiar la memoria, se pierde evidencia.</p>"], ["Largo plazo", "<ul class=\"lista-k\"><li>Aplicar parches temporales</li><li>Reforzar las reglas del firewall</li><li>Rotar todas las credenciales expuestas</li></ul><p class=\"nota\">Mantener el sistema funcionando de forma segura mientras se prepara la erradicación definitiva.</p>"] ], "desc": "contencion"}}, "codigo": {}, "terminal": {}, "check": {"checklist": {"items": [ ["RTO y RPO definidos", "Para cada sistema crítico, acordados con quien usa el servicio."], ["Respaldos periódicos y probados", "Con un intervalo entre respaldos menor o igual al RPO, y al menos una copia fuera del servidor."], ["Restauración documentada", "Paso a paso, para que cualquiera del equipo pueda ejecutarla."], ["Entorno alterno de contingencia", "Listo para activarse si restaurar tarda más que el RTO."], ["Canales de comunicación para la crisis", "Contactos y mensajes preparados de antemano."], ["Simulacros periódicos", "Un plan que nunca se ha probado es una suposición."] ], "msgs": ["Faltan varios puntos.", "Vas bien; completa los que faltan.", "Los 6 puntos: plan listo para probarse."], "desc": "checklist", "etiqueta": "Cubiertos"}}, "tabla": {}, "misiones": {"m1": {"tipo": "clasifica", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Respondes con orden.", "cats": [ ["prep", "Preparación"], ["det", "Detección"], ["cont", "Contención"], ["erra", "Erradicación"], ["recu", "Recuperación"], ["lecc", "Lecciones"] ], "filas": [ ["Tener listo un procedimiento y los contactos del equipo antes de que pase algo.", "prep", "Se hace antes del incidente.", "¿Ya ocurrió el incidente?"], ["Revisar el log y confirmar que el acceso como admin no fue de nadie del equipo.", "det", "Confirmar que el incidente es real.", "Todavía se está confirmando."], ["Bloquear la IP y la cuenta admin.", "cont", "Limita el daño de inmediato.", "¿Elimina la causa o detiene el daño?"], ["Borrar la cuenta oculta que creó el atacante.", "erra", "Elimina lo que dejó el atacante.", "Se quita la causa."], ["Restaurar el panel desde un respaldo limpio y entregar credenciales nuevas.", "recu", "Vuelve el servicio.", "El sistema vuelve a operar."], ["Agregar MFA y límite de intentos al login de administrador.", "lecc", "Mejora para que no se repita.", "Es una mejora a partir de lo aprendido."] ]}, "m2": {"tipo": "clasifica", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Distingues las dos contenciones.", "cats": [ ["corto", "Corto plazo"], ["largo", "Largo plazo"] ], "filas": [ ["Desconectar de la red el servidor comprometido, después del snapshot.", "corto", "Detiene la propagación ya.", "¿Es inmediato?"], ["Rotar todas las contraseñas que pudieron quedar expuestas.", "largo", "Asegura el sistema mientras se erradica.", "¿Es para detener ya o para sostener?"], ["Bloquear la cuenta comprometida.", "corto", "Acción inmediata.", "¿Se hace en minutos?"], ["Aplicar un parche temporal a la falla.", "largo", "Mantiene el servicio seguro mientras llega la corrección definitiva.", "¿Es inmediato o es un puente?"] ]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Ya puedes dimensionar un plan de recuperación.", "preguntas": [{"q": "El respaldo se hace todos los días a las 2:00 a. m. El servidor falla a las 5:00 p. m. ¿Cuántos datos se pierden?", "ops": [ ["15 horas de datos: todo lo de 2:00 a. m. a 5:00 p. m.", "¡Bien! Con un RPO de 24 h, cumple."], ["Ninguno, porque hay respaldo diario.", "Se pierde lo ocurrido después del último respaldo."], ["24 horas, siempre.", "Depende de a qué hora fue el último respaldo."] ]}, {"q": "El RTO es de 4 horas, pero restaurar el servidor desde cero toma 6. ¿Qué hacer?", "ops": [ ["Preparar un entorno de contingencia listo para activarse, que reduzca el tiempo de restauración.", "¡Bien! Así el tiempo real queda dentro del RTO."], ["Nada: 6 horas está cerca de 4.", "No cumple el objetivo acordado."], ["Hacer más respaldos al día.", "Eso mejora el RPO, no el tiempo de restauración."] ]}]}}};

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


    const movidos = new Set();
    function leerRecuperacion(el) {
        const rpo = +$('[data-rpo]').value, rto = +$('[data-rto]').value;
        $('[data-rpo-out]').textContent = rpo; $('[data-rto-out]').textContent = rto;
        $('[data-tramo-rpo]').style.width = (rpo / 48 * 50) + '%';
        $('[data-tramo-rto]').style.width = (rto / 12 * 50) + '%';
        $('[data-rpo-txt]').innerHTML = rpo <= 24 ? `Se pierden ${rpo} h de datos: <b>cumple</b> el RPO de 24 h.` : `Se pierden ${rpo} h de datos: <b>no cumple</b>. Hay que respaldar con más frecuencia.`;
        $('[data-rto-txt]').innerHTML = rto <= 4 ? `El servicio vuelve en ${rto} h: <b>cumple</b> el RTO de 4 h.` : `El servicio vuelve en ${rto} h: <b>no cumple</b>. Hace falta un entorno de contingencia.`;
        $('[data-rpo-txt]').className = rpo <= 24 ? 'ok' : 'mal'; $('[data-rto-txt]').className = rto <= 4 ? 'ok' : 'mal';
        if (el) { movidos.add(el.hasAttribute('data-rpo') ? 'rpo' : 'rto'); if (movidos.size === 2) descubrir('rto', el); }
    }
    document.addEventListener('input', e => { if (e.target.matches('[data-rpo], [data-rto]')) leerRecuperacion(e.target); });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "¿Cuál es el orden correcto de las fases del ciclo de respuesta a incidentes?", "opciones": ["Contención, preparación, detección, erradicación, recuperación, lecciones aprendidas", "Preparación, detección y análisis, contención, erradicación, recuperación, lecciones aprendidas", "Erradicación, recuperación, preparación, detección, contención, lecciones aprendidas", "Detección, lecciones aprendidas, preparación, contención, erradicación, recuperación"], "correcta": 1, "bien": "Correcto.", "mal": "La preparación siempre va primero, antes del incidente.", "objetivo": "o1"}, {"pregunta": "¿Cuál de las siguientes acciones corresponde a una estrategia de contención a corto plazo?", "opciones": ["Aplicar un parche definitivo al sistema semanas después del incidente", "Aislar de inmediato el sistema afectado de la red o bloquear la cuenta comprometida", "Redactar el informe final de lecciones aprendidas", "Contratar personal adicional para el equipo de seguridad"], "correcta": 1, "bien": "Correcto, después de preservar la evidencia.", "mal": "Corto plazo: detener el daño ya.", "objetivo": "o2"}, {"pregunta": "¿Qué mide el RPO (Recovery Point Objective) en un plan de recuperación ante desastres?", "opciones": ["El tiempo máximo aceptable para restaurar el servicio", "La cantidad máxima de datos que la organización puede permitirse perder, medida en tiempo desde el último respaldo válido", "El número de servidores necesarios para operar", "El costo total de la infraestructura de contingencia"], "correcta": 1, "bien": "Correcto. El tiempo máximo para restaurar el servicio es el RTO.", "mal": "RPO: punto de recuperación; RTO: tiempo de recuperación.", "objetivo": "o4"}, {"pregunta": "¿Por qué la fase de «lecciones aprendidas» es importante, aunque el incidente ya haya sido resuelto?", "opciones": ["Porque permite documentar el incidente y mejorar la preparación frente a futuros eventos similares", "Porque es un requisito legal en todos los países", "Porque reemplaza la necesidad de contención", "Porque solo sirve para fines de auditoría contable"], "correcta": 0, "bien": "Correcto: alimenta la preparación del siguiente ciclo.", "mal": "Recuerda el MFA que se agregó al final.", "objetivo": "o1"}, {"pregunta": "En un equipo de respuesta a incidentes (CSIRT), ¿qué rol evalúa obligaciones normativas como notificar una filtración de datos personales?", "opciones": ["El analista técnico", "El responsable de comunicaciones", "El líder del equipo", "El responsable legal y de cumplimiento"], "correcta": 3, "bien": "Correcto. Comunicaciones informa; legal evalúa qué exige la ley.", "mal": "Repasa las cuatro tarjetas de roles.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); leerRecuperacion(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Sabes responder a un incidente y planear la recuperación." } }
    });
})();
