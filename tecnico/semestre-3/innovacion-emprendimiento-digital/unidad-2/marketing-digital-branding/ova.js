/* =========================================================
   OVA «Marketing digital y branding» · Familia Taller de habilidades
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-marketing-digital-branding-v1',
        xpMax: 150,
        descubrimientos: ["marca", "embudo", "minima", "etica", "piezas"],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { MOVIMIENTO, $, $$, I, mezclar, descubrir, completarMision, retro, registrar } = ova;

    /* Contenido de los componentes y de las misiones */
    const K = {"revela": {"cinco": {"items": [ ["megaphone", "Marketing digital", "Dar a conocer la oferta por canales digitales y medir la respuesta. <b>Ejemplo:</b> una campaña por WhatsApp.", "n1"], ["star", "Propuesta de valor", "El beneficio que ofreces. <b>Ejemplo:</b> pedir sin que se pierdan los mensajes.", "n4"], ["palette", "Identidad visual", "Cómo se ve la marca: logo, colores y letra. <b>Ejemplo:</b> verde y letra redonda.", "n2"], ["map-pin", "Posicionamiento", "El lugar que ocupas en la mente del público frente a otras opciones. <b>Ejemplo:</b> «la tienda que responde más rápido».", "n3"], ["blocks", "Branding", "El trabajo de construir esa marca: promesa, tono, imagen y experiencia, siempre coherentes.", "n5"] ], "desc": null, "nota": true, "pista": "Toca la nota"}, "minima": {"items": [ ["palette", "Marca mínima", "Nombre fácil de recordar, promesa clara, tono consistente, contraste legible y un llamado a la acción específico.<span class=\"etiquetas-k\"><em>Promesa</em><em>Tono</em><em>Contraste</em><em>Acción</em></span>", "n4"], ["shield-check", "Privacidad visible", "Si la campaña recoge datos: pide autorización, informa la finalidad, pide solo lo necesario, limita el acceso y define cuándo se eliminan.<span class=\"etiquetas-k\"><em>Datos mínimos</em><em>Consentimiento</em><em>Confianza</em></span>", "n2"] ], "desc": "minima", "nota": true, "pista": "Toca la nota"}}, "pasos": {}, "pestanas": {}, "retos": {}, "alternar": {}, "codigo": {}, "terminal": {}, "check": {"etica": {"items": [ ["El aviso explica la finalidad y el tiempo de uso de los datos.", ""], ["El formulario pide solo los datos necesarios para el experimento.", ""], ["La persona autoriza el uso de sus datos antes de enviar el formulario y queda constancia.", ""], ["El acceso queda limitado al equipo y al docente.", ""] ], "msgs": ["La campaña necesita mayor claridad antes de publicarse.", "Hay una base responsable, pero faltan controles visibles.", "Pide autorización, comunica la finalidad, minimiza los datos y limita el acceso."], "desc": "etica", "etiqueta": "Cobertura de privacidad"}}, "tabla": {"piezas": {"cols": ["Pieza", "Objetivo", "Métrica útil"], "filas": [ ["Mensaje de WhatsApp", "Invitar a probar con cercanía y explicar el beneficio en una frase.", "Clics, respuestas, preguntas frecuentes y objeciones."], ["Página de aterrizaje", "Explicar el valor, mostrar confianza y captar interés con un formulario breve.", "Formularios enviados, tasa de abandono y comentarios del usuario."], ["Publicación visual", "Generar descubrimiento y probar si el mensaje se entiende al primer vistazo.", "Clics, comentarios, guardados y mensajes directos."], ["Formulario corto", "Validar intención, necesidad y disposición a recibir seguimiento.", "Registros completos, campos omitidos, objeciones y dudas de confianza."] ], "oculta": 2, "desc": "piezas", "pista": "Toca la fila para ver la métrica"}}, "misiones": {"m1": {"tipo": "preguntas", "xp": 30, "insignia": "m1", "fin": "¡Misión cumplida! Tu marca mínima tiene promesa y tono.", "preguntas": [{"q": "Una ficha de marca debe incluir:", "ops": [ ["Nombre, propósito, promesa, tono y reglas básicas de identidad.", "¡Bien! Eso orienta todas las piezas."], ["Solo un logotipo grande.", "El branding no se reduce al logotipo."], ["Solo colores favoritos.", "Los colores sin promesa ni tono no forman una marca."] ]}, {"q": "Una promesa de valor clara sería:", "ops": [ ["Organiza pedidos por encargo sin perder mensajes entre chats.", "¡Exacto! Dice qué beneficio obtiene el usuario."], ["Somos innovadores.", "No dice qué gana el usuario."], ["Usamos tecnología avanzada.", "Habla de la herramienta, no del beneficio."] ]}]}, "m2": {"tipo": "preguntas", "xp": 30, "insignia": "m2", "fin": "¡Misión cumplida! Tu campaña piloto se puede medir.", "preguntas": [{"q": "Para una comunidad de emprendedores cercana, un canal razonable puede ser:", "ops": [ ["Un grupo de WhatsApp con enlace a una página de aterrizaje y a un formulario corto.", "¡Bien! Llega al segmento y permite medir."], ["Un canal que nadie en el segmento usa.", "Si el segmento no está ahí, no hay a quién llegar."], ["Cinco redes sin capacidad de medir.", "Más canales sin medición no dan aprendizaje."] ]}, {"q": "Una prueba A/B sencilla compara dos versiones de una pieza. Debe cambiar:", "ops": [ ["Una sola variable, como el texto del botón o la imagen principal.", "¡Exacto! Así sabes qué causó la diferencia."], ["Todo al mismo tiempo.", "Si cambias todo, no sabes qué funcionó."], ["Nada, solo suponer.", "Suponer no es probar."] ]}]}, "m3": {"tipo": "preguntas", "xp": 40, "insignia": "m3", "fin": "¡Misión cumplida! Aprendes de los datos y los cuidas.", "preguntas": [{"q": "El informe de campaña debe diferenciar:", "ops": [ ["Datos, interpretación y decisiones de mejora.", "¡Bien! Así se ve qué aprendiste."], ["Solo diseños bonitos.", "Faltan los datos y las decisiones."], ["Opiniones sin evidencia.", "Las opiniones no reemplazan los datos."] ]}, {"q": "Si el formulario pide la dirección exacta sin necesidad:", "ops": [ ["Se elimina o se justifica con una finalidad clara.", "¡Exacto! Datos mínimos y finalidad clara."], ["Se conserva por curiosidad.", "Pedir datos sin finalidad pone en riesgo la confianza y la ley."], ["Se comparte con todo el curso.", "Los datos personales no se comparten sin control."] ]}]}}};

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
        marca: { aviso: 'Prueba otro tono y otro canal. Al final hay una pregunta que da el XP.',
            q: 'Una tienda de barrio en Montería quiere que los vecinos pidan por WhatsApp. ¿Qué mensaje tiene tono cercano, beneficio y una acción clara?',
            ops: [
                ['«¿Se te olvidó el arroz? Escríbenos y te lo apartamos». Botón: Hacer mi pedido', true, '¡Bien! Habla como un vecino, dice qué gana la persona y qué hacer.'],
                ['«Plataforma con trazabilidad integral de solicitudes». Botón: Enviar', false, 'Suena técnico y el botón no dice qué va a pasar.'],
                ['«Llevamos diez años en el barrio». Sin botón', false, 'Es cercano, pero no dice qué gana la persona ni qué debe hacer.']] },
        minima: { aviso: 'Toca las dos notas. Al final hay una pregunta que da el XP.',
            q: 'Junto al formulario se lee: «Usamos tu correo solo para avisarte del lanzamiento y lo borramos en 30 días». ¿Qué está cuidando la campaña?',
            ops: [
                ['La privacidad visible', true, '¡Bien! Informa la finalidad y cuándo se elimina el dato.'],
                ['La promesa de la marca', false, 'La promesa dice qué beneficio recibe la persona. Aquí se habla de su dato.'],
                ['El llamado a la acción', false, 'El llamado a la acción invita a hacer algo. Esta frase explica el uso del correo.']] },
        etica: { aviso: 'Revisa y marca los cuatro controles. Al final analizas un formulario y ganas el XP.',
            q: 'El formulario invita por WhatsApp a probar una app de pedidos. ¿Qué se queda y qué sobra?',
            dos: true,
            cats: [['q', 'Se queda'], ['s', 'Sobra']],
            filas: [
                ['Nombre', 'q', '¡Bien! Sirve para saludar a la persona.', 'Para escribirle a alguien necesitas saber cómo se llama.'],
                ['Número de cédula', 's', '¡Bien! No hace falta para enviar una invitación.', '¿Se necesita ese dato para enviar un mensaje?'],
                ['Número de WhatsApp', 'q', '¡Bien! Por ahí llega la invitación.', 'La invitación llega por ese canal.'],
                ['Dirección de la casa', 's', '¡Bien! La prueba no incluye envíos.', 'La prueba se hace en el celular: nadie va a visitar a la persona.'],
                ['Casilla «Autorizo el uso de mis datos»', 'q', '¡Bien! La autorización va antes de enviar y queda constancia.', 'La Ley 1581 de 2012 pide la autorización previa de la persona.'],
                ['Fecha de nacimiento', 's', '¡Bien! No cambia nada en la invitación.', '¿Qué harías con esa fecha en esta prueba? Si no hay respuesta, no la pidas.']],
            fin: 'El formulario quedó con lo necesario.' },
        piezas: { aviso: 'Abre las cuatro filas. Al final hay una pregunta que da el XP.',
            q: 'Quieres saber si tu mensaje se entiende al primer vistazo. ¿Qué pieza y qué métrica usas?',
            ops: [
                ['Una publicación visual; miro los clics y los guardados.', true, '¡Bien! Esa pieza prueba el primer vistazo y los clics muestran si interesó.'],
                ['Un formulario corto; miro los campos omitidos.', false, 'Esa métrica sirve cuando la persona ya decidió registrarse.'],
                ['Un mensaje de WhatsApp; miro cuántas personas hay en el grupo.', false, 'El tamaño del grupo no dice si alguien entendió el mensaje.']] }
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


    /* Laboratorio de marca (textos del OVA original) */
    const TONO = {
        cercano: ['Pedidos locales sin perder mensajes', 'Organiza encargos, confirma datos básicos y evita confusiones entre chats.', 'Solicitar mi pedido'],
        confiable: ['Gestiona pedidos con trazabilidad', 'Centraliza solicitudes, reduce errores y conserva evidencia de cada contacto.', 'Registrar solicitud'],
        directo: ['Pide en tu tienda sin hacer fila', 'Haz tu pedido en un minuto y recibe la confirmación al instante.', 'Pedir ahora']
    };
    const CANAL = {
        whatsapp: '<b>WhatsApp:</b> conversación directa, objeciones rápidas y comunidades cercanas.',
        instagram: '<b>Instagram:</b> descubrimiento visual, pero debe llevar a una acción medible.',
        pagina: '<b>Página web:</b> explicar la promesa, mostrar confianza y captar registros.'
    };
    const marcaVista = { tono: new Set(['cercano']), canal: new Set(['whatsapp']) };
    function pintarMarca(tono, canal, el) {
        if (tono) {
            const [t, x, c] = TONO[tono];
            $('[data-pieza-titulo]').textContent = t; $('[data-pieza-texto]').textContent = x; $('[data-pieza-cta]').textContent = c;
            $$('[data-tono]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tono === tono)));
            if (el) { marcaVista.tono.add(tono); registrar(gsap.fromTo('.pieza-k', { scale: .97, opacity: .5 }, { scale: 1, opacity: 1, duration: .35 })); }
        }
        if (canal) {
            $('[data-marca-canal]').innerHTML = CANAL[canal];
            $$('[data-canal]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.canal === canal)));
            if (el) marcaVista.canal.add(canal);
        }
        if (el && marcaVista.tono.size >= 2 && marcaVista.canal.size >= 2) comprobar('marca', el);
    }

    /* Embudo de campaña: registros = clics × formularios completados; la fricción solo cambia la lectura */
    const lecturasEmbudo = new Set();
    function leerEmbudo(el) {
        const v = n => +$(`[data-embudo="${n}"]`).value;
        ['reach', 'click', 'form', 'friction'].forEach(n => { $(`[data-embudo-out="${n}"]`).textContent = v(n); });
        const reach = v('reach'), click = v('click'), form = v('form'), friction = v('friction');
        const clicks = Math.round(reach * click / 100);
        const records = Math.round(clicks * form / 100);
        const pct = (a, b) => (b ? a / b * 100 : 0).toLocaleString('es-CO', { maximumFractionDigits: 1 });
        $('[data-embudo-n="reach"]').textContent = reach; $('[data-embudo-n="clicks"]').textContent = clicks; $('[data-embudo-n="records"]').textContent = records;
        $('[data-embudo-barra="reach"]').style.width = '100%';
        $('[data-embudo-barra="clicks"]').style.width = (clicks / reach * 100) + '%';
        $('[data-embudo-barra="records"]').style.width = (records / reach * 100) + '%';
        $('[data-embudo-cuentas]').innerHTML = `<b>Tasa de clic</b> = clics ÷ alcance × 100 = ${clicks} ÷ ${reach} × 100 = <b>${pct(clicks, reach)} %</b><br><b>Conversión</b> = registros ÷ clics × 100 = ${records} ÷ ${clicks} × 100 = <b>${pct(records, clicks)} %</b>`;
        let chip = 'Aprendizaje inicial', texto = 'Conviene ajustar el mensaje, el canal o el formulario antes de invertir más difusión.', clase = '';
        if (records >= 25 && friction <= 35) { chip = 'Interés claro'; texto = 'Siguiente paso: entrevistar a una muestra de personas registradas.'; clase = 'fuerte'; }
        else if (click < 4) { chip = 'Bajo interés'; texto = 'El problema parece estar en la pieza, el canal o el beneficio visible al primer vistazo.'; clase = 'debil'; }
        else if (friction > 60) { chip = 'Fricción alta'; texto = 'Reduce campos y explica la finalidad del uso de los datos.'; clase = 'confianza'; }
        const d = $('[data-embudo-lectura]');
        d.className = 'decision ' + clase; d.innerHTML = `<b>Lectura: ${chip}</b><p>${texto}</p>`;
        lecturasEmbudo.add(chip);
        if (el && lecturasEmbudo.size >= 3) descubrir('embudo', d);
    }
    document.addEventListener('input', e => { if (e.target.dataset.embudo) leerEmbudo(e.target); });

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo mide (ova.json)
       ===================================================== */
    const QUIZ = [{"pregunta": "El marketing digital en un MVP sirve para:", "opciones": ["Conectar la propuesta de valor con usuarios y aprender con métricas", "Solo decorar redes sociales", "Evitar validar", "Pedir datos sin finalidad"], "correcta": 0, "bien": "Correcto: comunicar también valida.", "mal": "El marketing digital debe ayudar a atraer, convertir y aprender.", "objetivo": "o1"}, {"pregunta": "El branding en etapa temprana incluye:", "opciones": ["Solo un logotipo", "Promesa, tono, consistencia visual y confianza", "Solo colores de moda", "Solo publicidad"], "correcta": 1, "bien": "Correcto: la marca mínima orienta la comprensión y la confianza.", "mal": "El branding no se reduce al logotipo.", "objetivo": "o1"}, {"pregunta": "Los vecinos dicen: «cuando necesito algo urgente, pienso primero en esa tienda». ¿A qué concepto corresponde?", "opciones": ["Identidad visual", "Posicionamiento", "Propuesta de valor", "Marketing digital"], "correcta": 1, "bien": "Correcto: es el lugar que la marca ocupa en la mente del público frente a otras.", "mal": "La identidad visual es cómo se ve la marca; la propuesta de valor, lo que ofrece; el marketing digital, cómo la das a conocer. Aquí se habla de lo que el público recuerda.", "objetivo": "o1"}, {"pregunta": "Un buen llamado a la acción debe:", "opciones": ["Ser siempre genérico, como «Enviar»", "Ocultar qué pasará", "Indicar una acción concreta para el usuario", "Pedir datos sensibles sin justificación"], "correcta": 2, "bien": "Correcto: la acción clara reduce dudas.", "mal": "El llamado a la acción debe explicar qué hará el usuario y qué puede esperar.", "objetivo": "o4"}, {"pregunta": "Si muchas personas ven la publicación pero pocas hacen clic, se revisa:", "opciones": ["El número de campos del formulario", "La confirmación que llega después del registro", "El tiempo que se guardan los datos", "El mensaje, la pieza y el canal"], "correcta": 3, "bien": "Correcto: la fricción está antes de la acción.", "mal": "El embudo ayuda a ubicar dónde se pierde el interés.", "objetivo": "o5"}, {"pregunta": "Una campaña responsable con datos debe:", "opciones": ["Informar la finalidad, pedir lo mínimo y limitar el acceso", "Recolectar todo sin avisar", "Compartir bases de datos sin control", "Guardar datos indefinidamente"], "correcta": 0, "bien": "Correcto: la privacidad y la confianza son parte del MVP.", "mal": "Una campaña responsable exige datos mínimos, finalidad clara y manejo responsable.", "objetivo": "o6"}, {"pregunta": "Tu MVP es para emprendedores del barrio que reciben pedidos por chat. ¿Qué combinación es coherente?", "opciones": ["Público: esos emprendedores; promesa: no perder pedidos; tono: cercano", "Público: todo el mundo; promesa: somos innovadores; tono: técnico", "Público: inversionistas; promesa: tecnología avanzada; tono: formal", "Sin público definido; solo un logotipo llamativo"], "correcta": 0, "bien": "Correcto: público, promesa y tono hablan del mismo usuario y del mismo beneficio.", "mal": "Repasa el laboratorio de marca: el tono y la promesa dependen del público.", "objetivo": "o2"}, {"pregunta": "Quieres explicar el valor y captar registros con un formulario breve. ¿Qué canal y formato eliges?", "opciones": ["Una página de aterrizaje con un formulario corto", "Una publicación sin enlace", "Cinco redes a la vez sin medir", "Un video largo sin llamado a la acción"], "correcta": 0, "bien": "Correcto: el canal se elige según el objetivo y cómo se va a medir.", "mal": "Revisa la tabla pieza, objetivo y métrica.", "objetivo": "o3"}];

    function alClic(b) {
        if (clicKit(b)) return;
        if (b.dataset.tono) return pintarMarca(b.dataset.tono, null, b);
        if (b.dataset.canal) return pintarMarca(null, b.dataset.canal, b);
    }

    ova.arrancar({
        animaciones: { portada: slide => registrar(gsap.from($$('.notas-portada .nota-adh', slide), { y: -160, rotation: () => (Math.random() - .5) * 50, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 })) },
        acciones: {  },
        alClic,
        alIniciar: () => { pintarKit(); pintarMarca('cercano', 'whatsapp', null); leerEmbudo(null); },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: "¡Excelente! Ya puedes comunicar tu MVP con una marca mínima y una campaña responsable." } }
    });
})();
