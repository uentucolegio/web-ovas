/* =========================================================
   OVA Emerging Technologies · Familia Idiomas (Inglés I, unidad 3).
   Migrado del formato anterior: vocabulario, actividades y
   evaluación del OVA original.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-emerging-technologies-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                            // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['vocabulario', 'usos', 'frases', 'situaciones', 'futuro'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para el vocabulario y los
       ejemplos (la lectura de la página la hace elens.js). */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) { if (boton) boton.title = 'Tu navegador no tiene voz en inglés'; return; }
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();
    // GSAP saca de su lugar los nodos de una lámina oculta al medirlos: solo se anima lo que se ve
    const animar = (sel, desde, hasta) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el && el.offsetParent) registrar(gsap.fromTo(sel, desde, hasta)); };

    /* Comprobación breve: al terminar de explorar una lámina aparece una pregunta.
       El descubrimiento (y su XP) se gana al responderla bien, no por tocar. */
    const COMPRUEBA = {
        vocabulario: { q: 'Quieres convertir un diseño digital en un objeto real. ¿Qué tecnología usas?', o: ['VR', '3D printing', 'Machine learning'], r: 1,
            bien: '3D printing crea objetos físicos a partir de diseños digitales.', mal: 'VR muestra mundos digitales y machine learning aprende de datos. Busca la que crea objetos.' },
        usos: { q: 'Una fábrica quiere que las máquinas hagan solas una tarea repetida. Necesita robotics, que se usa para…', o: ['storing data', 'communication', 'automation'], r: 2,
            bien: 'Robotics is used for automation.', mal: 'Guardar datos y comunicar son otros usos. Busca la palabra que significa «automatización».' },
        frases: { q: '«VR ___ students to visit digital museums.» ¿Qué frase va?', o: ['allows', 'can', 'is used'], r: 0,
            bien: 'Allows + persona + to + verbo: allows students to visit.', mal: 'Después del espacio hay una persona y luego «to»: revisa la cuarta frase.' },
        futuro: { q: '¿Cuál ayuda a saber si una imagen fue creada con IA?', o: ['Collaborative sensing', 'Generative watermarking', 'Structural battery composites'], r: 1,
            bien: 'Sus marcas invisibles muestran de dónde viene el contenido.', mal: 'Busca la que pone marcas invisibles en el contenido.' }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), c = COMPRUEBA[id];
        if (estado.descubrimientos[id] || caja.firstElementChild) return;
        caja.innerHTML = `<div class="fila-ej"><span>${c.q}</span><div>${mezclar(c.o.map((o, k) => [o, k])).map(([o, k]) => `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div></div>`;
        animar(caja.firstElementChild, { y: 14 }, { y: 0, duration: .35, ease: 'power2.out' });
        if (ova.MOVIL && caja.getBoundingClientRect().bottom > innerHeight) caja.scrollIntoView({ block: 'nearest' });
    }
    function responderPregunta(boton) {
        const fila = boton.closest('.fila-ej'), id = boton.closest('[data-comprueba]').dataset.comprueba, c = COMPRUEBA[id];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.comp === c.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${c.bien}` : `${I('lightbulb')} ${c.mal}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       3.1 OCHO TECNOLOGÍAS (el vocabulario del OVA anterior)
       ===================================================== */
    const TECH = [
        { t: 'AI', n: 'Artificial Intelligence', ico: 'brain', es: 'Inteligencia artificial', d: 'Sistemas que ayudan a las computadoras a aprender de los datos y tomar decisiones.', e: 'AI can help computers make predictions.' },
        { t: 'VR', n: 'Virtual Reality', ico: 'gamepad-2', es: 'Realidad virtual', d: 'Tecnología que permite ver y moverse dentro de entornos digitales.', e: 'People use VR to explore digital worlds.' },
        { t: '3D printing', n: '3D Printing', ico: 'printer', es: 'Impresión 3D', d: 'Tecnología que crea objetos físicos usando diseños digitales.', e: '3D printing can create physical models from digital designs.' },
        { t: 'Smart devices', n: 'Smart Devices', ico: 'smartphone', es: 'Dispositivos inteligentes', d: 'Aparatos electrónicos que pueden conectarse a internet.', e: 'Smart devices can connect to Wi-Fi and other devices.' },
        { t: 'Cloud computing', n: 'Cloud Computing', ico: 'cloud', es: 'Computación en la nube', d: 'Uso de servidores, almacenamiento y programas a través de internet, sin tenerlos en tu propio equipo.', e: 'Cloud computing is used to store information online.' },
        { t: 'Robotics', n: 'Robotics', ico: 'bot', es: 'Robótica', d: 'Máquinas programadas para realizar tareas automáticamente.', e: 'Factories use robotics to automate repetitive tasks.' },
        { t: 'Wearables', n: 'Wearable Technology', ico: 'timer', es: 'Tecnología ponible', d: 'Tecnología que puedes llevar puesta, como los relojes inteligentes.', e: 'Wearable technology tracks your health and fitness.' },
        { t: 'Machine learning', n: 'Machine Learning', ico: 'chart-spline', es: 'Aprendizaje automático', d: 'Programas que aprenden automáticamente de los datos.', e: 'Machine learning helps computers improve without explicit programming.' }
    ];
    const tec = { i: 0, vistas: new Set([0]) };
    function pintarTecnologias(animarlo) {
        $('[data-tecnologias]').innerHTML = TECH.map((x, i) => `<button type="button" data-tec="${i}" aria-pressed="${i === tec.i}">${I(x.ico)} ${x.t}</button>`).join('');
        const x = TECH[tec.i];
        $('[data-ficha-tec]').innerHTML = `<div class="tec-cabecera"><span class="tec-icono">${I(x.ico)}</span><div><h3>${x.n}</h3><p class="tec-es">${x.es}</p></div>
            <button type="button" class="oir" data-oir="${x.n}" aria-label="Escuchar el nombre">${I('volume-2')}</button></div>
            <p>${x.d}</p>
            <div class="ejemplo-oir"><span>${x.e}</span><button type="button" class="oir" data-oir="${x.e}" aria-label="Escuchar el ejemplo">${I('volume-2')}</button></div>
            <p class="nota-mini">Exploradas: <b>${tec.vistas.size} de ${TECH.length}</b></p>`;
        if (animarlo) animar('[data-ficha-tec]', { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .35, ease: 'power2.out' });
    }
    function elegirTecnologia(boton) {
        tec.i = +boton.dataset.tec; tec.vistas.add(tec.i);
        pintarTecnologias(true);
        voz.hablar(TECH[tec.i].n, null);
        if (tec.vistas.size >= 6) preguntar('vocabulario');
    }

    /* =====================================================
       3.2 ¿PARA QUÉ SE USA? (las categorías del «Tech Sorting» anterior)
       ===================================================== */
    const USOS = [
        { c: 'communication', es: 'comunicación', ico: 'message-circle', t: 'Smart devices', f: 'Smart devices are used for communication.' },
        { c: 'automation', es: 'automatización', ico: 'cog', t: 'Robotics', f: 'Robotics is used for automation.' },
        { c: 'creating', es: 'creación', ico: 'hammer', t: '3D printing', f: '3D printing is used for creating objects.' },
        { c: 'storing data', es: 'guardar datos', ico: 'database', t: 'Cloud computing', f: 'Cloud computing is used for storing data.' }
    ];
    const usosVistos = new Set();
    function pintarUsos() {
        $('[data-usos]').innerHTML = USOS.map((u, i) => `<li><button type="button" data-uso="${i}">${I(u.ico)}<b>Used for ${u.c}</b><small>${u.es}</small><span class="uso-tec" data-uso-tec>?</span><em data-uso-frase></em></button></li>`).join('');
    }
    function verUso(boton) {
        const i = +boton.dataset.uso, u = USOS[i];
        $('[data-uso-tec]', boton).textContent = u.t;
        $('[data-uso-frase]', boton).textContent = u.f;
        boton.classList.add('oido'); usosVistos.add(i);
        animar($('[data-uso-tec]', boton), { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
        voz.hablar(u.f, boton);
        if (usosVistos.size === USOS.length) preguntar('usos');
    }

    /* =====================================================
       3.3 FRASES PARA DESCRIBIR
       ===================================================== */
    const MARCOS = [
        { k: 'used', n: 'is used to', r: 'is used to + verbo base: para qué sirve.' },
        { k: 'helps', n: 'helps', r: 'helps + persona + verbo base: a quién ayuda.' },
        { k: 'can', n: 'can', r: 'can + verbo base: lo que puede hacer.' },
        { k: 'allows', n: 'allows… to', r: 'allows + persona + to + verbo: lo que permite hacer.' }
    ];
    const FRASES = [
        { t: 'AI', used: 'AI is used to make predictions.', helps: 'AI helps computers learn from data.', can: 'AI can recognize faces and voices.', allows: 'AI allows users to translate texts quickly.' },
        { t: 'VR', used: 'VR is used to train pilots and doctors.', helps: 'VR helps students explore digital worlds.', can: 'VR can create immersive experiences.', allows: 'VR allows users to move inside digital environments.' },
        { t: 'Cloud computing', used: 'Cloud computing is used to store information online.', helps: 'Cloud computing helps teams share files.', can: 'Cloud computing can save space on your devices.', allows: 'Cloud computing allows users to access files from anywhere.' },
        { t: 'Robotics', used: 'Robotics is used to automate repetitive tasks.', helps: 'Robotics helps factories work faster.', can: 'Robotics can do dangerous jobs.', allows: 'Robotics allows companies to produce more.' }
    ];
    const frase = { t: 0, m: 0, marcos: new Set([0]) };
    const textoFrase = () => FRASES[frase.t][MARCOS[frase.m].k];
    function pintarFrases(animarlo) {
        $('[data-frase-tec]').innerHTML = FRASES.map((f, i) => `<button type="button" data-frase-t="${i}" aria-pressed="${i === frase.t}">${f.t}</button>`).join('');
        $('[data-marcos]').innerHTML = MARCOS.map((m, i) => `<button type="button" data-marco="${i}" aria-pressed="${i === frase.m}">${m.n}</button>`).join('');
        const RESALTE = { used: [/\b(is used to)\b/, '<span class="adverbio">$1</span>'], helps: [/\b(helps)\b/, '<span class="adverbio">$1</span>'],
            can: [/\b(can)\b/, '<span class="adverbio">$1</span>'], allows: [/\b(allows)\b(.*?)\b(to)\b/, '<span class="adverbio">$1</span>$2<span class="adverbio">$3</span>'] }[MARCOS[frase.m].k];
        $('[data-frase-texto]').innerHTML = textoFrase().replace(RESALTE[0], RESALTE[1]);
        $('[data-frase-regla]').textContent = MARCOS[frase.m].r;
        if (animarlo) animar('[data-frase-texto] .adverbio', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2.5)' });
    }
    function elegirFrase(boton) {
        if (boton.dataset.fraseT !== undefined) frase.t = +boton.dataset.fraseT;
        else { frase.m = +boton.dataset.marco; frase.marcos.add(frase.m); }
        pintarFrases(true);
        voz.hablar(textoFrase(), null);
        if (frase.marcos.size === MARCOS.length) preguntar('frases');
    }

    /* =====================================================
       COMPARAR DOS TECNOLOGÍAS (práctica breve del objetivo 3, sin XP)
       ===================================================== */
    const COMPARA = [
        { t: 'A smart watch is ___ a laptop.', o: ['more small than', 'smaller than', 'smallest than'], r: 1, exp: '«Small» es corto: smaller than.' },
        { t: 'VR headsets are ___ smart watches.', o: ['more expensive than', 'expensiver than', 'more expensive that'], r: 0, exp: '«Expensive» es largo: more expensive than.' },
        { t: 'VR is ___ AR: both create digital images.', o: ['different from', 'similar than', 'similar to'], r: 2, exp: 'Las dos crean imágenes: se parecen, similar to.' }
    ];
    function pintarCompara() {
        $('[data-compara]').innerHTML = COMPARA.map((d, i) => `<div class="fila-ej" data-fila-cmp="${i}"><span>${d.t.replace('___', '<b data-hueco>____</b>')}</span><div>
            ${d.o.map((o, k) => `<button type="button" data-cmp-op="${k}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirCompara(boton) {
        const fila = boton.closest('[data-fila-cmp]'), d = COMPARA[+fila.dataset.filaCmp];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.cmpOp === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        if (ok) $('[data-hueco]', fila).textContent = d.o[d.r];
        const n = $$('[data-compara] .fila-ej.bien').length;
        retro('compara', ok, !ok ? 'Mira las fórmulas de arriba: ¿el adjetivo es corto o largo?, ¿se parecen o no?' : n === COMPARA.length ? `${d.exp} ¡Tres de tres! Ya puedes comparar dos tecnologías.` : `${d.exp} ${n} de ${COMPARA.length}.`);
    }

    /* =====================================================
       3.4 ¿DÓNDE LA VES?
       ===================================================== */
    const SITUACIONES = [
        { s: 'A streaming app recommends a new series for you.', o: ['Machine learning', 'VR', '3D printing'], r: 0, exp: 'Machine learning aprende de lo que ves para recomendarte más.' },
        { s: 'Your watch counts your steps and measures your heart rate.', o: ['Robotics', 'Wearables', 'Cloud computing'], r: 1, exp: 'Un reloj inteligente se lleva puesto: es un wearable.' },
        { s: 'You save your photos online and see them on any phone.', o: ['VR', 'Robotics', 'Cloud computing'], r: 2, exp: 'Tus fotos se guardan en la nube (cloud computing).' },
        { s: 'You put on a headset and walk inside a digital museum.', o: ['VR', 'AI', 'Smart devices'], r: 0, exp: 'Moverse dentro de un mundo digital es realidad virtual (VR).' },
        { s: 'A speaker at home turns on the lights when you ask.', o: ['3D printing', 'Smart devices', 'Wearables'], r: 1, exp: 'Un parlante conectado a internet es un smart device.' }
    ];
    function pintarSituaciones() {
        $('[data-situaciones]').innerHTML = SITUACIONES.map((d, i) => `<div class="fila-ej" data-fila-sit="${i}"><span>${d.s}</span><div>
            ${d.o.map((o, k) => `<button type="button" data-sit-op="${k}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirSituacion(boton) {
        const fila = boton.closest('[data-fila-sit]'), d = SITUACIONES[+fila.dataset.filaSit];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = +boton.dataset.sitOp === d.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} Piensa qué hace esa tecnología: ¿aprende, guarda, se lleva puesta, crea un mundo digital?`;
        const n = $$('[data-situaciones] .fila-ej.bien').length;
        if (n === SITUACIONES.length) { retro('situaciones', true, '¡Cinco de cinco! Estas tecnologías ya están en tu día a día.'); descubrir('situaciones', boton); }
        else retro('situaciones', ok, `${n} de ${SITUACIONES.length} bien.`);
    }

    /* =====================================================
       3.5 MÁS ALLÁ DE 2025 (la infografía del OVA anterior,
       en inglés sencillo)
       ===================================================== */
    const FUTURO = [
        { t: 'Structural battery composites', ico: 'plug-zap', e: 'These batteries are part of a frame, such as a car body panel.', es: 'Baterías que forman parte de la estructura, como la carrocería de un carro.' },
        { t: 'Autonomous biochemical sensors', ico: 'test-tube', e: 'These sensors monitor your health in real time.', es: 'Sensores que vigilan tu salud en tiempo real.' },
        { t: 'Collaborative sensing', ico: 'network', e: 'Many sensors work with AI to make better decisions.', es: 'Muchos sensores trabajan con IA para decidir mejor.' },
        { t: 'Generative watermarking', ico: 'shield-check', e: 'Invisible marks on AI content show where it comes from.', es: 'Marcas invisibles en contenido de IA que muestran su origen.' }
    ];
    const futuroOido = new Set();
    function pintarFuturo() {
        $('[data-futuro]').innerHTML = FUTURO.map((f, i) => `<li><button type="button" data-futuro-i="${i}">${I(f.ico)}<b>${f.t}</b><span>${f.e}</span><small>${f.es}</small></button></li>`).join('');
    }
    function oirFuturo(boton) {
        const i = +boton.dataset.futuroI;
        voz.hablar(`${FUTURO[i].t}. ${FUTURO[i].e}`, boton);
        boton.classList.add('oido'); futuroOido.add(i);
        if (futuroOido.size === FUTURO.length) preguntar('futuro');
    }

    /* =====================================================
       MISIÓN 1: unir tecnología ↔ descripción (Part B del OVA anterior)
       ===================================================== */
    const UNIR = [
        ['AI', 'Ayuda a las computadoras a tomar decisiones'], ['VR', 'Entornos digitales en los que te mueves'],
        ['3D printing', 'Crea objetos físicos desde diseños digitales'], ['Smart devices', 'Dispositivos conectados a internet'],
        ['Cloud computing', 'Servidores, datos y programas por internet'], ['Robotics', 'Máquinas programadas para realizar tareas'],
        ['Wearable technology', 'Tecnología que puedes llevar puesta'], ['Machine learning', 'Programas que aprenden automáticamente de los datos']
    ];
    const unir = { en: null };
    function pintarUnir() {
        const hecho = !!estado.misiones.m1;
        $('[data-unir-en]').innerHTML = UNIR.map(([en], i) => `<button type="button" data-unir-a="${i}"${hecho ? ' class="unido" disabled' : ''}>${en}</button>`).join('');
        $('[data-unir-es]').innerHTML = mezclar(UNIR.map((p, i) => i)).map(i => `<button type="button" data-unir-b="${i}"${hecho ? ' class="unido" disabled' : ''}>${UNIR[i][1]}</button>`).join('');
        if (hecho) retro('m1', true, 'Misión completada: las ocho parejas están unidas.');
    }
    function tocarUnir(boton) {
        if (boton.dataset.unirA !== undefined) {
            unir.en = boton;
            $$('[data-unir-a]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
            voz.hablar(UNIR[+boton.dataset.unirA][0], null);
            return;
        }
        if (!unir.en) { retro('m1', false, 'Primero toca una tecnología (columna izquierda).'); return; }
        const a = unir.en;
        if (a.dataset.unirA === boton.dataset.unirB) {
            [a, boton].forEach(b => { b.classList.add('unido'); b.disabled = true; b.removeAttribute('aria-pressed'); });
            animar(boton, { scale: 1.08 }, { scale: 1, duration: .35, ease: 'back.out(3)' });
            unir.en = null;
            const n = $$('[data-unir-a].unido').length;
            if (n === UNIR.length) {
                const nueva = completarMision('m1', 'traductor', 30, boton);
                retro('m1', true, nueva ? '¡Ocho parejas! Ya sabes qué es cada tecnología.' : '¡Correcto! Ya habías completado esta misión.');
            } else retro('m1', true, `${n} de ${UNIR.length} parejas.`);
        } else {
            boton.classList.add('mal'); setTimeout(() => boton.classList.remove('mal'), 700);
            retro('m1', false, `«${UNIR[+a.dataset.unirA][0]}» no es eso. Intenta otra.`);
        }
    }

    /* =====================================================
       MISIÓN 3 · PASO 1: ordenar oraciones (ejemplos del vocabulario)
       ===================================================== */
    const ORDENAR = [
        ['AI', 'can', 'help', 'computers', 'make', 'predictions', '.'],
        ['Cloud', 'computing', 'is', 'used', 'to', 'store', 'information', 'online', '.'],
        ['Wearable', 'technology', 'tracks', 'your', 'health', '.']
    ];
    // Otro orden correcto
    const TAMBIEN = { 1: ['Cloud computing is used online to store information .'] };
    const claveOrden = 'ova-emerging-technologies-orden';
    const ordenHecho = () => { try { return localStorage.getItem(claveOrden) === '1'; } catch { return false; } };
    function pintarOrdenar() {
        const hecho = ordenHecho() || !!estado.misiones.m3;
        $('[data-ordenar]').innerHTML = ORDENAR.map((pal, i) => hecho
            ? `<div class="caso bien" data-orden="${i}"><div class="armado" data-armado>${pal.map(p => `<button type="button" disabled>${p}</button>`).join('')}</div></div>`
            : `<div class="caso" data-orden="${i}"><div class="armado" data-armado></div><div class="banco">${mezclar(pal).map(p => `<button type="button" data-ficha>${p}</button>`).join('')}</div></div>`).join('');
        if (hecho) retro('ordenar', true, 'Paso 1 completo. Sigue con el paso 2: describe dos tecnologías.');
    }
    function moverFicha(f) {
        const caso = f.closest('[data-orden]');
        const destino = f.parentElement.hasAttribute('data-armado') ? $('.banco', caso) : $('[data-armado]', caso);
        destino.appendChild(f);
        caso.classList.remove('bien', 'mal');
        animar(f, { scale: .6 }, { scale: 1, duration: .3, ease: 'back.out(3)' });
    }
    function comprobarOrden() {
        let bien = 0;
        $$('[data-orden]').forEach(caso => {
            const armada = $$('[data-armado] button', caso).map(b => b.textContent).join(' ');
            const i = +caso.dataset.orden, ok = armada === ORDENAR[i].join(' ') || (TAMBIEN[i] || []).includes(armada);
            caso.classList.toggle('bien', ok); caso.classList.toggle('mal', !ok);
            if (ok) bien++;
        });
        if (bien === ORDENAR.length) {
            try { localStorage.setItem(claveOrden, '1'); } catch { /* sin almacenamiento */ }
            retro('ordenar', true, '¡Oraciones bien armadas! Sigue con el paso 2.');
        } else retro('ordenar', false, `Tienes ${bien} de ${ORDENAR.length}. Empieza por la tecnología (AI…, Cloud computing…) y termina con el punto.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: describe dos tecnologías
       ===================================================== */
    const claveTexto = 'ova-emerging-technologies-texto';
    const TECNOLOGIAS = ['ai', 'artificial intelligence', 'vr', 'virtual reality', 'augmented reality', 'ar', '3d printing', 'smart devices?', 'cloud computing', 'robotics', 'robots?',
        'wearables?', 'wearable technology', 'wearable tech', 'machine learning', 'blockchain', 'internet of things', 'iot', 'quantum computing', 'biometrics', 'cybersecurity'];
    const GRUPO = t => ({ 'artificial intelligence': 'ai', 'virtual reality': 'vr', 'smart device': 'smart devices', robot: 'robotics', robots: 'robotics', wearable: 'wearables', 'wearable technology': 'wearables', 'wearable tech': 'wearables', 'internet of things': 'iot' }[t] || t);
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const oraciones = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3).length;
        const tecs = new Set((v.match(new RegExp(`\\b(${TECNOLOGIAS.join('|')})\\b`, 'g')) || []).map(GRUPO));
        const marcos = [/\b(is|are) used (to|for)\b/, /\bhelps?\b/, /\bcan\b/, /\ballows? \w+( \w+)? to\b/].filter(r => r.test(v)).length;
        const r = { oraciones: [oraciones, 5], tecnologias: [tecs.size, 2], marcos: [marcos, 3] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        if (/\b(is|are) use (to|for)\b/.test(v)) return 'Se dice «is used to»: Cloud computing is used to store information.';
        if (/(?<!\b(what|all|everything|whatever|as \w+ as) (you|we|they|i|he|she|it) )\bcan to\b/.test(v)) return 'Después de can va el verbo base, sin «to»: AI can help…';
        if (/\bcan (helps|creates|stores|tracks|makes|connects|allows|saves|does|learns|recognizes)\b/.test(v)) return 'Después de can el verbo no lleva -s: AI can help, VR can create.';
        // Solo si el verbo va pegado a la persona: «allows students and teachers to explore» y «allows users access to files» son correctas
        if (/\ballows? (users|people|us|you|students|companies|teams|computers|doctors|teachers|programmers)( and \w+)? (explore|create|store|see|learn|make|send|connect|move|do|find|save|translate|travel|visit|monitor|communicate|improve|produce|share|play|work)\b/.test(v)) return 'Con allow va «to»: VR allows users to explore…';
        // Solo si la tecnología abre la oración: «Robots with AI help…», «How can AI help…?» y «AI use is growing» son correctas
        if (/(^|[.!?] ?)((also|today|now|first|then|for example),? )?(ai|vr|robotics|cloud computing|3d printing|machine learning|wearable technology) (help|allow|create|store|track|make|use|learn)\b(?! (is|has|of|in|can|will|cases?|desks?)\b)/.test(v)) return 'Con una tecnología en singular el verbo lleva -s: AI helps…, VR allows…, Robotics creates…';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!ordenHecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: ordena las tres oraciones (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones completas', tecnologias: 'describe dos tecnologías distintas (AI, VR, cloud computing…)', marcos: 'usa tres frases distintas: is used to, helps, can, allows… to' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'divulgador', 40, boton);
        retro('m3', true, nueva ? '¡Descripción lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const texto = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del OVA anterior (partes A y C)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'AI (Artificial Intelligence) is used to…', opciones: ['make predictions and decisions', 'create physical objects', 'explore virtual worlds'], correcta: 0,
            bien: 'Correcto: la IA hace predicciones y ayuda a decidir.', mal: 'Crear objetos es 3D printing y explorar mundos virtuales es VR.', objetivo: 'o2' },
        { pregunta: 'VR (Virtual Reality) allows users to…', opciones: ['see and move inside digital environments', 'connect devices to Wi-Fi', 'store data online'], correcta: 0,
            bien: 'Correcto: la realidad virtual te lleva dentro de un mundo digital.', mal: 'VR permite ver y moverse dentro de entornos digitales.', objetivo: 'o2' },
        { pregunta: '3D printing can…', opciones: ['create physical models from digital designs', 'build digital robots', 'track your health'], correcta: 0,
            bien: 'Correcto: crea objetos físicos.', mal: 'La impresión 3D crea modelos físicos desde diseños digitales.', objetivo: 'o5' },
        { pregunta: 'Smart devices are…', opciones: ['electronic devices that can connect to the internet', 'machines that work in factories', 'wearable accessories'], correcta: 0,
            bien: 'Correcto: se conectan a internet.', mal: 'Los dispositivos inteligentes son aparatos que se conectan a internet.', objetivo: 'o1' },
        { pregunta: 'Elige la oración que compara bien dos tecnologías:', opciones: ['Cloud storage is more flexible than a USB drive.', 'Cloud storage is flexibler than a USB drive.', 'Cloud storage is more flexible that a USB drive.', 'Cloud storage is most flexible than a USB drive.'], correcta: 0,
            bien: 'Correcto: flexible es largo: more flexible than.', mal: 'Con adjetivos largos se usa more … than.', objetivo: 'o3' },
        { pregunta: '______ can help computers make predictions.', opciones: ['AI', 'VR', 'Robotics', 'Cloud computing'], correcta: 0,
            bien: 'Correcto: AI.', mal: 'La IA ayuda a hacer predicciones.', objetivo: 'o4' },
        { pregunta: 'People use ______ to explore digital worlds.', opciones: ['VR', 'AI', 'Smart devices', 'Robotics'], correcta: 0,
            bien: 'Correcto: VR.', mal: 'Para explorar mundos digitales se usa VR.', objetivo: 'o1' },
        { pregunta: '______ is used to store information online.', opciones: ['Cloud computing', 'Robotics', 'VR', 'AI'], correcta: 0,
            bien: 'Correcto: cloud computing.', mal: 'La información en línea se guarda con cloud computing.', objetivo: 'o1' },
        { pregunta: '______ can connect to Wi-Fi and other devices.', opciones: ['Smart devices', 'Robotics', 'VR', 'Cloud computing'], correcta: 0,
            bien: 'Correcto: smart devices.', mal: 'Los smart devices se conectan a Wi-Fi.', objetivo: 'o4' },
        { pregunta: 'Factories use ______: machines that move and do repetitive tasks.', opciones: ['Robotics', 'VR', 'Smart devices', 'AI'], correcta: 0,
            bien: 'Correcto: robotics.', mal: 'Las máquinas que se mueven y hacen tareas repetidas son robótica.', objetivo: 'o5' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.oir) return voz.hablar(b.dataset.oir, b);
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.tec !== undefined) return elegirTecnologia(b);
        if (b.dataset.uso !== undefined) return verUso(b);
        if (b.dataset.fraseT !== undefined || b.dataset.marco !== undefined) return elegirFrase(b);
        if (b.hasAttribute('data-oir-frase')) return voz.hablar(textoFrase(), b);
        if (b.dataset.cmpOp !== undefined) return elegirCompara(b);
        if (b.dataset.sitOp !== undefined) return elegirSituacion(b);
        if (b.dataset.futuroI !== undefined) return oirFuturo(b);
        if (b.dataset.unirA !== undefined || b.dataset.unirB !== undefined) return tocarUnir(b);
        if (b.hasAttribute('data-ficha')) return moverFicha(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            pasos: slide => registrar(gsap.fromTo($$('.pasos-tec li', slide), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .08, ease: 'power2.out', clearProps: 'transform,opacity' }))
        },
        acciones: { ordenar: comprobarOrden, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarTecnologias(false); pintarUsos(); pintarFrases(false); pintarCompara(); pintarSituaciones(); pintarFuturo();
            pintarUnir(); pintarOrdenar(); cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya hablas de tecnologías emergentes en inglés.' }
        }
    });
})();
