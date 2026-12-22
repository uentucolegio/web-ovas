/* =========================================================
   OVA «Transformación digital y tendencias tecnológicas» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-transformacion-digital-tendencias-tecnologicas-v1',
        xpMax: 150,
        descubrimientos: ["transformar", "mapa", "radar", "tabla", "reto"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"mapa": {"items": [ ["file-text", "Digitalización", "Cambia el formato (lista de papel → hoja de cálculo). El proceso puede seguir igual."], ["refresh-cw", "Transformación", "Mejora el proceso: formulario, confirmación y datos organizados para responder y hacer seguimiento."], ["trending-up", "Tendencia útil", "IA, nube, datos, IoT o ciberseguridad cuando aportan valor real, se pueden probar con poco alcance y resuelven una necesidad concreta."], ["shield-check", "Riesgo controlado", "Privacidad, seguridad, conectividad y complejidad se revisan desde el inicio."] ], "desc": "mapa", "nota": true, "pista": "Toca la nota"}, "radar": {"items": [ ["circle-check", "Adoptar", "Valor claro, es viable y controla los riesgos de datos, acceso o mantenimiento."], ["flask-conical", "Probar", "Requiere un experimento pequeño (demo, encuesta o prototipo) antes de integrarla al MVP."], ["eye-off", "Observar", "Interesa, pero falta evidencia, capacidad técnica o impacto directo."], ["pause", "Dejar por ahora", "No resuelve el problema o aumenta la complejidad, los costos, los permisos o los riesgos."] ], "desc": "radar", "nota": false, "pista": null}}, "pasos": {}, "pestanas": {}, "retos": {"reto": {"q": "Un negocio recibe pedidos desordenados por chat. ¿Qué transformación inicial es más pertinente?", "ops": [ ["Menú web actualizado, formulario simple y confirmación del pedido.", true, "¡Bien! Ordena el proceso y mejora la experiencia sin complicarlo."], ["Realidad aumentada, porque suena avanzada.", false, "Suena moderna, pero no resuelve el desorden de los pedidos."], ["Pedir muchos datos sin explicar para qué.", false, "Pedir datos sin finalidad aumenta el riesgo y la desconfianza."] ], "desc": "reto"}}, "alternar": {"transformar": {"estados": [ ["Digitalizar", "<span class=\"nota-adh n2\" style=\"display:block;max-width:760px;margin:auto\"><b>Digitalización: cambia el formato</b><br>La lista de inscritos pasa del papel a una hoja de cálculo. El proceso sigue igual: alguien recibe los nombres por chat y los copia a mano.</span>"], ["Transformar", "<span class=\"nota-adh n3\" style=\"display:block;max-width:760px;margin:auto\"><b>Transformación: mejora el proceso</b><br>Un formulario recibe la inscripción, envía una confirmación y deja los datos organizados para responder y hacer seguimiento. Menos pasos, menos errores.</span>"] ], "desc": "transformar"}}, "codigo": {}, "terminal": {}, "check": {}, "tabla": {"tabla": {"cols": ["Tendencia", "Uso con sentido", "Cuidado"], "filas": [ ["Inteligencia artificial", "Responder preguntas frecuentes, ordenar solicitudes o clasificar comentarios para priorizar la atención.", "No inventar datos, supervisar las respuestas y no exponer información personal."], ["Nube", "Trabajo colaborativo, respaldo y acceso desde distintos dispositivos.", "Revisar permisos, respaldo, roles de edición y recuperación ante errores."], ["Análisis de datos", "Entender respuestas, clics, registros o necesidades para mejorar las decisiones del MVP.", "Medir solo lo necesario, explicar la finalidad y convertir los datos en decisiones."], ["Ciberseguridad", "Proteger cuentas, formularios, enlaces compartidos y la confianza del usuario.", "Aplicarla desde el diseño, no al final: contraseñas, permisos y datos mínimos."], ["Internet de las cosas (IoT)", "Objetos con sensores que miden y avisan por internet, como la humedad de un cultivo.", "Proteger los dispositivos y prever fallas de conexión."], ["Realidad aumentada", "Ver un producto en 3D sobre el espacio real antes de comprarlo.", "Costo, celulares compatibles y permiso de cámara."] ], "oculta": 2, "desc": "tabla", "pista": "Toca la fila para ver el cuidado"}}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Ya reconoces procesos para transformar.", "preguntas": [{"q": "¿Cuál proceso es buen candidato para transformar digitalmente?", "ops": [ ["Entregas en papel que se pierden o llegan tarde.", "¡Bien! Hay un problema real que la tecnología puede mejorar."], ["Comprar computadores nuevos para la oficina.", "Cambia los equipos, pero no dice qué proceso mejora."], ["Usar una herramienta porque es famosa.", "La fama de una herramienta no es un problema por resolver."] ]}, {"q": "¿Qué producto resume bien esta misión?", "ops": [ ["Una tabla con el proceso actual, la dificultad y la posible transformación digital.", "¡Exacto! Así conectas el problema con la mejora."], ["Una lista de herramientas digitales recomendadas.", "Las herramientas solas no explican qué proceso mejora."], ["Una aplicación completa.", "Todavía no: primero se analiza el proceso."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Sabes investigar una tendencia con sentido.", "preguntas": [{"q": "¿Qué tendencia puede apoyar un emprendimiento que necesita guardar archivos y trabajar en equipo?", "ops": [ ["Computación en la nube.", "¡Bien! La nube permite respaldo y trabajo colaborativo."], ["Análisis de datos.", "Ayuda a decidir, pero no guarda archivos ni permite editarlos en equipo."], ["Realidad aumentada.", "No responde a la necesidad de guardar y compartir."] ]}, {"q": "Al investigar una tendencia, debes escribir:", "ops": [ ["Para qué sirve, un ejemplo real y cómo se aplica a tu emprendimiento.", "¡Exacto! Así la conectas con tu proyecto."], ["Solo la definición copiada.", "Copiar la definición no muestra cómo aporta valor."], ["Solo si es popular.", "La popularidad no dice si sirve para tu problema."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Elegiste con criterio.", "preguntas": [{"q": "La tendencia seleccionada debe:", "ops": [ ["Responder al problema, aportar valor y ser posible de aplicar.", "¡Bien! Pertinencia, valor y viabilidad."], ["Ser la que más usan otras empresas.", "Lo que les sirve a otras puede no responder a tu problema."], ["Hacer que el proyecto parezca moderno aunque no ayude.", "Si no ayuda al usuario, no aporta valor."] ]}, {"q": "La ficha actualizada de tu emprendimiento debe mostrar:", "ops": [ ["La idea inicial, la tendencia elegida, el proceso transformado y la mejora para el usuario.", "¡Exacto! Cuenta cómo la tendencia mejora tu idea."], ["Solo capturas de internet.", "Las capturas no explican tu decisión."], ["Solo el nombre de la tecnología.", "Falta explicar para qué y a quién ayuda."] ]}]}}};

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
       ops: [texto, ¿es correcta?, explicación] · filas: [caso, categoría, por qué sí, pista] */
    const COMPRUEBA = {
        transformar: { aviso: 'Mira las dos versiones. Al final hay una pregunta que da el XP.',
            q: 'Un restaurante de Lorica pasó su libreta de pedidos a una hoja de cálculo, pero alguien sigue copiando a mano cada pedido del chat. ¿Qué hizo?',
            ops: [
                ['Digitalizó: cambió el formato y el proceso sigue igual.', true, '¡Bien! La hoja reemplaza la libreta, pero nadie dejó de copiar pedidos.'],
                ['Transformó: ahora usa una herramienta digital.', false, 'Usar una herramienta no basta: el trabajo se hace con los mismos pasos.'],
                ['Ninguna de las dos: los pedidos siguen llegando por chat.', false, 'Sí hubo un cambio: los datos pasaron del papel a un archivo.']] },
        mapa: { aviso: 'Toca las cuatro notas. Al final hay una pregunta que da el XP.',
            q: '«Antes de instalar los sensores, comprobamos si hay señal de internet en la finca». ¿Qué pieza es?',
            ops: [
                ['Riesgo controlado', true, '¡Bien! La conectividad se revisa desde el inicio.'],
                ['Tendencia útil', false, 'La tendencia son los sensores. La frase habla de prever una falla.'],
                ['Transformación', false, 'Todavía no cambia el proceso: solo revisa una condición para que funcione.']] },
        radar: { aviso: 'Toca las cuatro zonas. Al final clasificas cuatro casos y ganas el XP.',
            q: 'Proyecto: menú web para un restaurante. Ubica cada tecnología en su zona.',
            cats: [['a', 'Adoptar'], ['p', 'Probar'], ['o', 'Observar'], ['d', 'Dejar']],
            filas: [
                ['Formulario de pedidos: los clientes lo piden y el equipo ya sabe hacerlo.', 'a', '¡Bien! Valor claro y viable.', 'Tiene valor claro y se puede hacer ya. ¿Qué zona dice eso?'],
                ['Asistente con IA: puede ayudar y hay una demo lista para diez clientes.', 'p', '¡Bien! Un experimento pequeño antes de integrarlo.', 'Ya hay una demo pequeña para salir de dudas. ¿Qué zona pide un experimento?'],
                ['Platos en realidad aumentada: gusta al equipo, pero no hay evidencia ni quién la haga.', 'o', '¡Bien! Falta evidencia y capacidad técnica.', 'Interesa, pero falta evidencia y capacidad. Busca la zona que describe eso.'],
                ['Reconocimiento facial para entrar al menú: no ayuda a pedir y usa datos sensibles.', 'd', '¡Bien! No resuelve el problema y aumenta el riesgo.', 'No resuelve el problema y trae más riesgo. ¿En qué zona queda?']],
            fin: 'Clasificaste los cuatro casos.' },
        tabla: { aviso: 'Abre las seis filas. Al final hay una pregunta que da el XP.',
            q: 'Una cultivadora quiere saber cuándo regar sin ir hasta el lote. ¿Qué tendencia le sirve y con qué cuidado?',
            ops: [
                ['Internet de las cosas, previendo fallas de conexión.', true, '¡Bien! Un sensor mide la humedad y avisa.'],
                ['Realidad aumentada, revisando que el celular sea compatible.', false, 'Muestra objetos en 3D sobre el espacio real: no mide la humedad.'],
                ['Nube, revisando los permisos de edición.', false, 'La nube guarda los datos, pero algo tiene que medirlos en el lote.']] }
    };
    function pintarComprueba() {
        $$('[data-comprueba]').forEach(c => {
            const id = c.dataset.comprueba, p = COMPRUEBA[id];
            c.innerHTML = `<p class="nota-mini" data-comprueba-aviso aria-live="polite">${I('search')} ${p.aviso}</p><div class="reto-k" data-reto="comp-${id}" hidden></div>`;
            const caja = $('.reto-k', c);
            if (p.filas) caja.innerHTML = `<p class="reto-q">${p.q}</p><div class="misiones-k${p.dos ? ' dos' : ''}">${p.filas.map((f, i) => `<div class="fila-k" data-comp-fila="${i}"><span>${f[0]}</span><div>${p.cats.map(([v, n]) => `<button type="button" data-comp-cat="${id}|${v}">${n}</button>`).join('')}</div></div>`).join('')}</div><p class="retro" data-reto-retro="comp-${id}" aria-live="polite"></p>`;
            else { K.retos[`comp-${id}`] = { q: p.q, ops: p.ops, desc: id }; pintarReto(`comp-${id}`, K.retos[`comp-${id}`]); }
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
    function clasificarFila(b) {
        const [id, v] = b.dataset.compCat.split('|'), fila = b.closest('[data-comp-fila]'), filas = COMPRUEBA[id].filas, f = filas[+fila.dataset.compFila], ok = v === f[1];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        const r = $(`[data-reto-retro="comp-${id}"]`);
        if (ok) { fila.classList.add('bien'); $$('button', fila).forEach(x => { x.disabled = true; }); }
        else gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$('.fila-k.bien', b.closest('.reto-k')).length;
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = ok ? `${f[2]} <small>(${bien} de ${filas.length})</small>` : f[3];
        if (bien === filas.length) { r.innerHTML = `${f[2]} ${COMPRUEBA[id].fin}`; descubrir(id, b); }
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
        if (b.dataset.compCat) { clasificarFila(b); return true; }
        return false;
    }
    document.addEventListener('change', e => { if (e.target.dataset.checkI) contarCheck(e.target.dataset.checkI.split('|')[0], e.target); });
    document.addEventListener('click', e => { const tr = e.target.closest('[data-fila-tabla]'); if (tr) abrirFila(tr); });
    document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('[data-fila-tabla]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFila(tr); } });


    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "La digitalización se diferencia de la transformación digital porque:", "opciones": ["Solo cambia el formato, mientras la transformación mejora el proceso", "Siempre usa inteligencia artificial", "Elimina todos los procesos manuales", "No necesita usuarios"], "correcta": 0, "bien": "Correcto: transformar es mejorar cómo funciona la actividad.", "mal": "Digitalizar cambia el formato; transformar mejora el proceso y la experiencia.", "objetivo": "o1"}, {"pregunta": "Una tendencia tecnológica debe elegirse principalmente porque:", "opciones": ["Está de moda", "Aporta valor al problema y al usuario", "La usa otro equipo", "Tiene un nombre llamativo"], "correcta": 1, "bien": "Correcto: pertinencia antes que moda.", "mal": "La tendencia debe conectarse con el problema, el usuario y el beneficio.", "objetivo": "o3"}, {"pregunta": "La ciberseguridad es importante porque:", "opciones": ["Hace que la página cargue más rápido", "Protege información, cuentas y confianza desde el inicio", "Evita tener que pedir autorización para usar datos", "Solo la necesitan los bancos y las empresas grandes"], "correcta": 1, "bien": "Correcto: cualquier proyecto que maneje datos debe cuidarlos.", "mal": "La seguridad debe considerarse desde el inicio de las soluciones digitales.", "objetivo": "o4"}, {"pregunta": "El análisis de datos ayuda a un emprendimiento digital a:", "opciones": ["Tomar decisiones con información organizada", "Pedir más datos sin finalidad", "Evitar escuchar usuarios", "Reemplazar todo el diseño"], "correcta": 0, "bien": "Correcto: los datos orientan las mejoras.", "mal": "Analizar datos sirve para decidir mejor, no para acumular información sin propósito.", "objetivo": "o2"}, {"pregunta": "Una buena solución digital es la que:", "opciones": ["Usa la tecnología más avanzada siempre", "Resuelve mejor una necesidad real con una herramienta adecuada", "Tiene muchas funciones sin probar", "No considera la privacidad"], "correcta": 1, "bien": "Correcto: la tecnología adecuada vale más que la más llamativa.", "mal": "La solución debe resolver una necesidad real con tecnología pertinente.", "objetivo": "o5"}, {"pregunta": "Una tendencia interesa al equipo, pero no hay evidencia de que ayude a los usuarios. En el radar va en:", "opciones": ["Observar", "Adoptar", "Dejar para siempre", "Integrar ya al MVP"], "correcta": 0, "bien": "Correcto: se observa hasta tener evidencia, capacidad o impacto claro.", "mal": "Repasa el radar: Adoptar, Probar, Observar y Dejar por ahora.", "objetivo": "o5"}];

    function alClic(b) {
        if (clicKit(b)) return;

    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Distingues digitalizar de transformar y eliges tendencias con criterio." } }
    });
})();
