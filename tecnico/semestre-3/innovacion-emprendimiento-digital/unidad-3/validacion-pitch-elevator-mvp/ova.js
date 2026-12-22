/* =========================================================
   OVA «Validación y presentación pitch elevator del MVP» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-validacion-pitch-elevator-mvp-v1',
        xpMax: 150,
        descubrimientos: ["tipos", "tarjeta", "metricas", "decision", "cronometro"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"separar": {"items": [ ["chart-column", "1 · Dato", "Lo que pasó, sin opinar. <b>Ejemplo:</b> 4 de 6 reservaron sin ayuda y 2 pidieron ver el perfil del tutor.", "n2"], ["brain", "2 · Interpretación", "Lo que crees que significa. <b>Ejemplo:</b> a algunos estudiantes les falta confianza para elegir tutor.", "n4"], ["scale", "3 · Decisión", "Lo que vas a hacer. <b>Ejemplo:</b> ajustar el flujo, mostrar el perfil y repetir la prueba.", "n3"] ], "desc": null, "nota": true, "pista": "Toca la nota"}, "ciclo": {"items": [ ["lightbulb", "1 · Ideas", "Problema observado e hipótesis de mayor riesgo.", "n4"], ["hammer", "2 · Construir", "El MVP más simple para probar la hipótesis prioritaria.", "n2"], ["smartphone", "3 · Producto", "La versión mínima frente a usuarios reales.", "n3"], ["ruler", "4 · Medir", "Aplicar la prueba y registrar la métrica definida antes.", "n5"], ["clipboard-list", "5 · Datos", "Conductas, tiempos, comentarios y resultados numéricos.", "n1"], ["brain", "6 · Aprender", "Interpretar, decidir y definir la siguiente versión.", "n6"] ], "desc": null, "nota": true, "pista": "Toca"}, "responsable": {"items": [ ["pen-line", "Consentimiento informado", "Explica el objetivo, la duración y el derecho a retirarse. Pide autorización antes de grabar.", "n4"], ["lock", "Datos mínimos", "Pide solo lo necesario y, como buena práctica, anonimiza. La Ley 1581 de 2012 exige informar la finalidad y tener la autorización de la persona.", "n2"], ["accessibility", "Accesibilidad", "Incluye participantes diversos; cuida contraste, tamaño de texto y uso con teclado (WCAG 2.2).", "n3"], ["bot", "IA responsable", "Puede ayudarte a resumir entrevistas o redactar el pitch, pero nunca a inventar datos. Verifica las cifras y declara su uso.", "n5"] ], "desc": null, "nota": true, "pista": "Toca la nota"}}, "pasos": {}, "pestanas": {"tipos": {"tabs": [ ["Landing page", "<p><b>¿En qué consiste?</b> Una página que presenta la propuesta y pide una acción: registrarse, dejar el correo o reservar.</p><p><b>Ejemplo:</b> «Tutorías entre pares en 3 clics»: se miden los inscritos en la lista de espera durante una semana.</p><p class=\"meta\"><span>Esfuerzo bajo</span><span>Valida deseabilidad</span><span>Google Sites, Carrd, Canva</span></p>"], ["Concierge", "<p><b>¿En qué consiste?</b> Un servicio manual y personalizado para pocos clientes, que saben que hay personas detrás.</p><p><b>Ejemplo:</b> Coordinar por WhatsApp las tutorías de 10 estudiantes y registrar cada paso, duda y tiempo.</p><p class=\"meta\"><span>Poca tecnología, mucho tiempo</span><span>Valida el problema y el proceso</span></p>"], ["Mago de Oz", "<p><b>¿En qué consiste?</b> Parece automático, pero una persona hace el trabajo.</p><p><b>Ejemplo:</b> Un «asistente» recomienda tutor en segundos, pero responde un integrante del equipo. Al terminar se informa con honestidad.</p><p class=\"meta\"><span>Esfuerzo medio</span><span>Valida el valor de la experiencia</span><span>Requiere ética y transparencia</span></p>"], ["Prototipo clicable", "<p><b>¿En qué consiste?</b> Pantallas enlazadas: los usuarios intentan tareas reales mientras el equipo observa.</p><p><b>Ejemplo:</b> 6 pantallas en Figma del flujo de reserva; 6 estudiantes reservan sin ayuda y se mide el tiempo.</p><p class=\"meta\"><span>Esfuerzo bajo a medio</span><span>Valida usabilidad y comprensión</span><span>Figma, Penpot, Marvel</span></p>"], ["Video demostrativo", "<p><b>¿En qué consiste?</b> Un video corto de cómo funcionaría el producto; se mide la reacción.</p><p><b>Ejemplo:</b> Video de 60 s que invita al piloto: se comparan las reproducciones completas con las inscripciones.</p><p class=\"meta\"><span>Esfuerzo bajo</span><span>Valida interés y mensaje</span></p>"] ], "desc": "tipos"}}, "retos": {}, "alternar": {"versiones": {"estados": [ ["Versión genérica", "<ul><li>«Somos un equipo muy apasionado y creemos que nuestra app va a revolucionar la educación».</li><li>«Tiene muchas funciones: chat, calendario, perfiles, pagos y notificaciones».</li><li>«A todos los que les mostramos les encantó. ¡Va a ser un éxito!».</li></ul><p><b>Le falta:</b> un usuario y un problema concretos, mostrar valor en vez de funciones, evidencia en vez de opiniones, una decisión y una petición.</p>"], ["Versión con evidencia", "<ul><li><b>Problema:</b> «El 60 % de 40 estudiantes encuestados de primer semestre no sabe cómo pedir una tutoría».</li><li><b>MVP:</b> «Probamos un prototipo clicable para reservar en 3 pasos».</li><li><b>Evidencia:</b> «4 de 6 reservaron sin ayuda; 2 pidieron ver el perfil del tutor antes de elegir».</li><li><b>Decisión y petición:</b> «Ajustamos el flujo con perfiles y buscamos 20 estudiantes para un piloto de dos semanas».</li></ul>"] ], "desc": null}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Tu prueba se puede medir.", "preguntas": [{"q": "Hipótesis: los estudiantes reservarán tutorías si el flujo toma menos de 3 minutos. ¿Cuál es la métrica principal?", "ops": [ ["Reservas completas y tiempo de la tarea.", "¡Bien! Mide justo lo que dice la hipótesis."], ["El color del formulario.", "No dice nada de la hipótesis."], ["Cantidad de reuniones del equipo.", "Es un dato interno, no de los usuarios."] ]}, {"q": "¿Cuál criterio de éxito está bien formulado?", "ops": [ ["Al menos 4 de 6 completan la reserva sin ayuda.", "¡Exacto! Es medible y se define antes."], ["Que a los usuarios les guste mucho.", "No es medible."], ["Lo decidimos al ver los resultados.", "Definirlo después permite acomodar cualquier resultado."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Decides con evidencia.", "preguntas": [{"q": "Los usuarios entienden el MVP, pero no confían en dejar su correo. ¿Qué decisión tiene sentido?", "ops": [ ["Explicar la finalidad y pedir solo datos mínimos.", "¡Bien! Ajustas sin perder la confianza."], ["Pedir más datos personales.", "Aumenta la desconfianza."], ["Ignorar el comentario.", "Es evidencia útil."] ]}, {"q": "Los entrevistados no reconocen el problema que el equipo quería resolver. ¿Qué conviene hacer?", "ops": [ ["Considerar un pivote de problema o de segmento.", "¡Exacto! Un supuesto central resultó falso."], ["Agregar más funciones al MVP.", "Más funciones no arreglan un problema que no existe."], ["Lanzar masivamente el producto.", "Sin problema validado, nadie lo usará."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Tu pitch convence con evidencia.", "preguntas": [{"q": "¿Qué frase fortalece más un pitch?", "ops": [ ["«4 de 6 usuarios completaron la reserva y 2 pidieron ver el perfil del tutor».", "¡Bien! Dato concreto, con muestra y matiz."], ["«Creemos que todo saldrá bien».", "Es una opinión, no evidencia."], ["«Preferimos no mostrar resultados todavía».", "Sin resultados no hay pitch de validación."] ]}, {"q": "El pitch dura entre 90 y 120 segundos. ¿Qué conviene evitar?", "ops": [ ["Explicar cada detalle técnico que no es esencial.", "¡Exacto! Eso consume el tiempo de la evidencia."], ["Mencionar el siguiente paso.", "El siguiente paso sí va: es la petición."], ["Mostrar una métrica clara.", "La métrica es el centro del pitch."] ]}]}}};

    /* =====================================================
       COMPONENTES DEL OVA (configurados en K)
       revela: tarjetas que se abren · pasos: recorrido paso a paso
       pestanas · retos: pregunta rápida · alternar: comparar estados
       codigo: código que se ejecuta línea a línea · terminal
       check: lista de verificación · tabla: filas que se abren
       Cada componente con desc abre su comprobación al completarse (ver COMPRUEBA).
       ===================================================== */
    const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
    const vistos = {};
    const marcar = (id, k, total, desc, el) => {
        (vistos[id] = vistos[id] || new Set()).add(k);
        if (desc && vistos[id].size >= total) comprobar(desc, el);
        return vistos[id].size;
    };

    /* Comprobación de los descubrimientos: al terminar de explorar aparece una
       pregunta en la misma lámina y el XP llega al responderla bien.
       ops: [texto, ¿es correcta?, explicación] */
    const COMPRUEBA = {
        tipos: { aviso: 'Abre las cinco pestañas. Al final hay un caso que da el XP.',
            q: 'El equipo quiere saber si los estudiantes entienden los pasos de la reserva, antes de programarla. ¿Qué MVP elige?',
            ops: [
                ['Prototipo clicable', true, '¡Bien! Los usuarios intentan la tarea en las pantallas y el equipo observa dónde dudan.'],
                ['Landing page', false, 'Mide si la propuesta interesa, no si los pasos se entienden.'],
                ['Concierge', false, 'El equipo haría la reserva a mano: nadie probaría las pantallas.']] },
        tarjeta: { aviso: 'Escribe al menos 10 letras en cada parte. Al final hay una pregunta que da el XP.',
            q: '¿Cuál de estos criterios sirve para la parte 4 de una tarjeta?',
            ops: [
                ['«Al menos 7 de 10 estudiantes reservan sin ayuda».', true, '¡Bien! Tiene un número y una conducta que se puede observar. Revisa si el tuyo también.'],
                ['«La mayoría queda contenta con la reserva».', false, 'No dice cuántos ni qué hicieron: cualquiera podría interpretarlo a su favor.'],
                ['«Vemos cómo les va y luego decidimos».', false, 'El criterio se define antes. Después es fácil acomodarlo al resultado.']] },
        cronometro: { aviso: 'Ensaya los 120 segundos. Al final hay una pregunta que da el XP.',
            q: 'Vas en el segundo 80 de tu pitch. ¿Qué deberías estar contando?',
            ops: [
                ['El resultado de la prueba y qué aprendiste.', true, '¡Bien! De 70 a 100 segundos va la evidencia.'],
                ['Qué construiste.', false, 'Eso va antes: el MVP ocupa de 45 a 70 segundos.'],
                ['Qué necesitas de la audiencia.', false, 'La petición cierra el pitch, desde el segundo 100.']] }
    };
    function pintarComprueba() {
        $$('[data-comprueba]').forEach(c => {
            const id = c.dataset.comprueba, p = COMPRUEBA[id];
            c.innerHTML = `<p class="nota-mini" data-comprueba-aviso aria-live="polite">${I('search')} ${p.aviso}</p><div class="reto-k" data-reto="comp-${id}" hidden></div>`;
            K.retos[`comp-${id}`] = { q: p.q, ops: p.ops, desc: id };
            pintarReto(`comp-${id}`, K.retos[`comp-${id}`]);
        });
    }
    function comprobar(id, el) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c) return descubrir(id, el);
        const caja = $('.reto-k', c);
        if (!caja.hidden) return;
        caja.hidden = false;
        $('[data-comprueba-aviso]', c).textContent = 'Ya exploraste esta lámina. Resuelve la comprobación para ganar el XP.';
        animar(caja, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .35 });
        if (document.body.classList.contains('modo-movil')) caja.scrollIntoView({ behavior: MOVIMIENTO ? 'smooth' : 'auto', block: 'nearest' });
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
        if (codPaso[id] >= c.pasos.length) { b.innerHTML = `${I('rotate-ccw')} Repetir`; if (c.desc) descubrir(c.desc, b); }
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
        if (el && n === total && c.desc) descubrir(c.desc, el);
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
        Object.entries(K.retos || {}).forEach(([id, r]) => pintarReto(id, r));
        Object.entries(K.alternar || {}).forEach(([id, a]) => pintarAlternar(id, a));
        Object.entries(K.codigo || {}).forEach(([id]) => reiniciarCodigo(id));
        Object.entries(K.check || {}).forEach(([id, c]) => pintarCheck(id, c));
        Object.entries(K.tabla || {}).forEach(([id, t]) => pintarTabla(id, t));
        pintarComprueba();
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


    /* Tarjeta de prueba */
    const EJEMPLO = {"creemos": "los estudiantes de primer semestre reservarán tutorías si el proceso toma menos de 3 minutos", "haremos": "una prueba de usabilidad con un prototipo clicable y 6 estudiantes", "mediremos": "las reservas completadas sin ayuda y el tiempo de cada tarea", "correcto": "al menos 4 de 6 estudiantes completan la reserva en menos de 3 minutos"};
    function verTarjeta(el) {
        let llenos = 0;
        $$('[data-campo]').forEach(t => {
            const v = t.value.trim(), s = $(`[data-ver="${t.dataset.campo}"]`);
            s.textContent = v || '…'; s.classList.toggle('lleno', !!v);
            if (v.length >= 10) llenos++;
        });
        if (el && llenos === 4) comprobar('tarjeta', el);
    }
    function ejemploTarjeta() { $$('[data-campo]').forEach(t => { t.value = EJEMPLO[t.dataset.campo]; }); verTarjeta(null); }
    function limpiarTarjeta() { $$('[data-campo]').forEach(t => { t.value = ''; }); verTarjeta(null); }
    function copiarTarjeta(b) {
        const texto = $$('.tarjeta-prueba p').map(p => p.textContent.trim()).join('\n');
        const listo = () => { b.innerHTML = `${I('check')} Copiada`; setTimeout(() => { b.innerHTML = `${I('copy')} Copiar tarjeta`; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => { if (e.target.dataset.campo) verTarjeta(e.target); });

    /* Métricas: accionable o de vanidad */
    const METRICAS = [ ["Tasa de finalización de la tarea", "a", "Accionable: si es baja, sabes qué flujo revisar."], ["Número de «me gusta»", "v", "Vanidad: crece sin que nadie use el producto."], ["Usuarios que regresan en 7 días", "a", "Accionable: la retención muestra valor sostenido."], ["Visitas totales a la página", "v", "Vanidad: conviértela en tasa de registro para que diga algo."], ["Conversión a preventa", "a", "Accionable: muestra disposición real a pagar."], ["Descargas de la app", "v", "Vanidad: compleméntala con la activación (quién la usa de verdad)."] ];
    function clasificarMetrica(b) {
        const [i, c] = b.dataset.metOp.split('|'), fila = b.closest('[data-met]'), m = METRICAS[+i], ok = c === m[1], r = $('[data-met-retro]');
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) { fila.classList.add('bien'); $$('button', fila).forEach(x => { x.disabled = true; }); $('.met-explica', fila).textContent = m[2]; }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.met-k.bien').length;
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? (bien === 6 ? '¡Todas clasificadas! Usa métricas accionables en tu tarjeta de prueba.' : `¡Bien! ${bien} de 6.`) : 'Pregúntate: ¿este número cambia una decisión del equipo?';
        if (bien === 6) descubrir('metricas', b);
    }

    /* Simulador: perseverar, ajustar o pivotar */
    let problemaExiste = true;
    const decisiones = new Set();
    function decidir(el) {
        const n = +$('[data-usuarios]').value;
        $('[data-usuarios-out]').textContent = n;
        $('[data-personas-pitch]').innerHTML = Array.from({ length: 10 }, (_, i) => I('user-round', i < n ? 'si' : '')).join('');
        let t, x, c;
        if (!problemaExiste) { t = 'Pivotar'; x = 'Los usuarios no reconocen el problema: revisa el segmento, el problema o el contexto.'; c = 'debil'; }
        else if (n < 4) { t = 'Pivotar la solución'; x = 'El problema existe, pero esta solución no lo resuelve: prueba otro enfoque.'; c = 'debil'; }
        else if (n < 7) { t = 'Ajustar e iterar'; x = 'Hay señales parciales: identifica dónde se detienen los usuarios y repite la prueba.'; c = 'confianza'; }
        else { t = 'Perseverar'; x = 'Se cumple el criterio: mantén la solución, mejora detalles y amplía la prueba.'; c = 'fuerte'; }
        const d = $('[data-decision-pitch]');
        d.className = 'decision ' + c; d.innerHTML = `<b>Decisión: ${t}</b><p>${x}</p>`;
        decisiones.add(t);
        if (el && decisiones.size >= 3) descubrir('decision', d);
    }
    document.addEventListener('input', e => { if (e.target.dataset.usuarios !== undefined) decidir(e.target); });

    /* Cronómetro de 120 s por fases */
    const FASES = [ ["Apertura", 0, 20, "Capta la atención con una frase sobre el problema y a quién afecta."], ["Problema", 20, 45, "Muestra un dato o testimonio que pruebe que el problema importa."], ["MVP", 45, 70, "Explica qué construiste y qué parte del valor demuestra. Evita los detalles técnicos."], ["Evidencia", 70, 100, "Comparte el resultado, lo que aprendiste, sus límites y la decisión: perseverar, ajustar o pivotar."], ["Petición", 100, 120, "Di cuál es el siguiente paso y qué necesitas de la audiencia: usuarios piloto, aliados, recursos o retroalimentación."] ];
    const crono = { t: 0, corriendo: false, id: null, inicio: 0 };
    function pintarCrono() {
        const t = Math.min(120, crono.t), f = FASES.findIndex(x => t < x[2]);
        const k = f === -1 ? 4 : f;
        $('[data-crono-tiempo]').textContent = `${Math.floor(t)} s`;
        $('[data-crono-barra]').style.width = (t / 120 * 100) + '%';
        $$('[data-fase]').forEach((x, i) => { x.classList.toggle('activa', i === k && crono.t > 0); x.classList.toggle('hecha', i < k); });
        if (crono.t >= 120) $('[data-crono-guia]').innerHTML = '<b>¡Tiempo!</b> Revisa qué bloque se extendió más y recorta lo que no aporte evidencia.';
        else if (crono.t > 0) $('[data-crono-guia]').innerHTML = `<b>${FASES[k][0]}:</b> ${FASES[k][3]}`;
    }
    function tic() {
        crono.t = (performance.now() - crono.inicio) / 1000;
        pintarCrono();
        if (crono.t >= 120) { clearInterval(crono.id); crono.corriendo = false; const b = $('[data-accion="crono"]'); b.innerHTML = `${I('play')} Iniciar`; comprobar('cronometro', b); }
    }
    function alternarCrono(b) {
        if (crono.corriendo) { clearInterval(crono.id); crono.corriendo = false; b.innerHTML = `${I('play')} Continuar`; return; }
        if (crono.t >= 120) crono.t = 0;
        crono.inicio = performance.now() - crono.t * 1000; crono.corriendo = true;
        crono.id = setInterval(tic, 200); b.innerHTML = `${I('pause')} Pausar`;
    }
    function reiniciarCrono() {
        clearInterval(crono.id); crono.corriendo = false; crono.t = 0;
        $('[data-accion="crono"]').innerHTML = `${I('play')} Iniciar`;
        $('[data-crono-guia]').textContent = 'Pulsa Iniciar y ensaya tu pitch en voz alta. La guía cambia en cada fase.';
        pintarCrono();
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "Validar un MVP busca:", "opciones": ["Reducir la incertidumbre con evidencia de usuarios reales", "Confirmar la idea a toda costa", "Ocultar las fallas del producto", "Prometer el producto final"], "correcta": 0, "bien": "Correcto: validar es reducir la incertidumbre con evidencia para decidir.", "mal": "La validación reduce incertidumbre; no busca confirmar a toda costa.", "objetivo": "o1"}, {"pregunta": "Una tarjeta de prueba debe incluir:", "opciones": ["Solo el nombre del equipo y el logo", "Opiniones del equipo sobre el producto", "Hipótesis, prueba, métrica y criterio de éxito", "Resultados estimados antes de probar"], "correcta": 2, "bien": "Correcto: esos elementos convierten una idea en una prueba medible.", "mal": "La prueba necesita hipótesis, método, métrica y criterio de éxito.", "objetivo": "o1"}, {"pregunta": "El criterio de éxito de una prueba se define:", "opciones": ["Después de ver los resultados", "Antes de aplicar la prueba", "Solo si la prueba sale bien", "No es necesario definirlo"], "correcta": 1, "bien": "Correcto: se define antes, para evitar sesgos al interpretar.", "mal": "Definirlo después permite acomodar cualquier resultado.", "objetivo": "o1"}, {"pregunta": "¿Cuál de estas frases es un dato y no una interpretación?", "opciones": ["A los estudiantes no les gusta reservar en línea", "3 de 8 estudiantes abandonaron en la pantalla de pago", "El botón de pago genera desconfianza", "Hay que quitar la pantalla de pago"], "correcta": 1, "bien": "Correcto: cuenta cuántas personas hicieron qué, sin explicar por qué.", "mal": "Un dato se puede contar u observar. Si explica una causa es interpretación, y si dice qué hacer es decisión.", "objetivo": "o2"}, {"pregunta": "Los usuarios confirman que el problema existe, pero solo 2 de 10 completan la tarea y el criterio era 7 de 10. ¿Qué decides?", "opciones": ["Perseverar y ampliar la prueba", "Cambiar el criterio a 2 de 10", "Pivotar la solución: probar otro enfoque para el mismo problema", "Dejar de lado el problema y buscar otro"], "correcta": 2, "bien": "Correcto: el problema es real, pero esta solución quedó muy lejos del criterio.", "mal": "Repasa el simulador de decisiones: mira por separado si el problema existe y si la solución funciona.", "objetivo": "o3"}, {"pregunta": "La evidencia negativa en un pitch debe:", "opciones": ["Interpretarse y acompañarse de una mejora concreta", "Ocultarse", "Reemplazarse por datos estimados", "Ignorarse"], "correcta": 0, "bien": "Correcto: interpretarla y proponer una mejora demuestra criterio.", "mal": "La evidencia negativa, bien interpretada, muestra la madurez del equipo.", "objetivo": "o4"}, {"pregunta": "Un pitch elevator de validación debe comunicar:", "opciones": ["Todas las funciones planeadas", "Solo la trayectoria del equipo", "El código fuente del MVP", "Problema, usuario, MVP, evidencia y siguiente paso"], "correcta": 3, "bien": "Correcto: problema, usuario, MVP, evidencia y siguiente paso.", "mal": "El pitch debe ser breve y sustentado en evidencia.", "objetivo": "o4"}, {"pregunta": "La validación mostró que solo 2 de 8 usuarios completaron la tarea principal. ¿Cómo se presenta en el pitch?", "opciones": ["Como aprendizaje: dato claro, causa identificada y ajuste propuesto", "Se omite para que el proyecto parezca perfecto", "Se reporta un resultado más favorable", "Se le pide a una IA que genere mejores cifras"], "correcta": 0, "bien": "Correcto: la honestidad con los datos es parte de una validación responsable.", "mal": "Ocultar o inventar datos no es ético. Repasa la lámina de validación responsable.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.metOp) return clasificarMetrica(b);
        if (b.dataset.problema) { problemaExiste = b.dataset.problema === 'si'; $$('[data-problema]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); return decidir(b); }
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: { 'ejemplo-tarjeta': ejemploTarjeta, 'limpiar-tarjeta': limpiarTarjeta, 'copiar-tarjeta': copiarTarjeta, crono: alternarCrono, 'crono-reiniciar': reiniciarCrono },
        alClic,
        alIniciar: () => { pintarKit(); verTarjeta(null); decidir(null); pintarCrono(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya puedes validar tu MVP y presentarlo con evidencia." } }
    });
})();
