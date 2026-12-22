/* =========================================================
   OVA «Tipos de nube, regiones y disponibilidad» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-tipos-de-nube-regiones-y-disponibilidad-v1',
        xpMax: 170,
        descubrimientos: ['modelos', 'latencia', 'cdn', 'apagon', 'zonas', 'soberania'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar } = ova;

    /* =====================================================
       COMPONENTES DE LA SALA (los mismos en los OVAs de esta materia)
       ===================================================== */
    const espera = ms => new Promise(r => setTimeout(r, MOVIMIENTO ? ms : 0));
    const latido = el => el && gsap.fromTo(el, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
    const sacudir = el => el && gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });

    // Comprobación breve: explorar no da XP. Al terminar de explorar aparece en la misma lámina
    // la pregunta PREGUNTAS[id]; responderla bien da el descubrimiento (se puede reintentar).
    function comprobar(id, origen) {
        const q = PREGUNTAS[id], lamina = origen && origen.closest('section');
        if (!q || !lamina || ova.estado.descubrimientos[id] || $(`[data-comprueba="${id}"]`)) return;
        const caja = document.createElement('div');
        caja.className = 'comprueba'; caja.dataset.comprueba = id;
        caja.innerHTML = `<button type="button" class="btn btn-alerta comprueba-abrir" aria-expanded="${MOVIL}" aria-controls="comprueba-${id}">${I('search')} Responde y gana 10 XP</button>
            <div class="comprueba-panel" id="comprueba-${id}" role="group" aria-label="Pregunta de comprobación"${MOVIL ? '' : ' hidden'}>
                <p class="comprueba-pregunta">${q.pregunta}</p>
                <div class="comprueba-opciones"></div>
                <p class="retro" aria-live="polite"></p>
            </div>
            <span class="comprueba-aviso" role="status"></span>`;
        const abrir = $('.comprueba-abrir', caja), panel = $('.comprueba-panel', caja), r = $('.retro', caja), ops = $('.comprueba-opciones', caja);
        abrir.addEventListener('click', () => { panel.hidden = !panel.hidden; abrir.setAttribute('aria-expanded', String(!panel.hidden)); });
        ova.mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 }))).forEach(o => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                $$('button', ops).forEach(x => x.classList.remove('mal'));
                b.classList.add(o.ok ? 'ok' : 'mal');
                r.className = 'retro ' + (o.ok ? 'ok' : 'mal'); r.innerHTML = o.ok ? q.bien : q.mal + ' Inténtalo de nuevo.';
                if (!o.ok) return;
                descubrir(id, b);
                const listo = document.createElement('button'); listo.type = 'button'; listo.className = 'btn'; listo.textContent = 'Listo';
                listo.addEventListener('click', () => caja.remove());
                $$('button', ops).forEach(x => { x.disabled = true; }); abrir.hidden = true;
                panel.appendChild(listo); listo.focus({ preventScroll: true });
            });
            ops.appendChild(b);
        });
        lamina.appendChild(caja);
        gsap.from(abrir, { scale: .7, duration: .5, ease: 'back.out(2.5)', clearProps: 'transform' });
        setTimeout(() => { $('.comprueba-aviso', caja).textContent = 'Ya puedes responder la pregunta de esta lámina para ganar 10 XP.'; }, 100);
    }

    // Tarjetas que se voltean: al ver todas las de un grupo aparece su pregunta
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.toggle('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        b.dataset.vista = '1';
        const g = b.dataset.grupo;
        if (g && $$(`[data-grupo="${g}"]`).every(a => a.dataset.vista)) comprobar(g, b);
    }

    // Clasificar: cada fila trae data-correcta; terminar todas es un descubrimiento
    function clasificar(b) {
        const fila = b.closest('[data-correcta]'), caja = b.closest('[data-clasifica]');
        if (!fila || !caja || fila.dataset.hecha) return;
        const ok = b.dataset.clas === fila.dataset.correcta;
        fila.dataset.hecha = '1'; fila.dataset.acierto = ok ? '1' : '';
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) latido(b); else { $(`[data-clas="${fila.dataset.correcta}"]`, fila).classList.add('ok'); sacudir(fila); }
        const filas = $$('[data-correcta]', caja), hechas = filas.filter(f => f.dataset.hecha).length;
        const aciertos = filas.filter(f => f.dataset.acierto).length, fin = hechas === filas.length, id = caja.dataset.clasifica;
        retro(id, ok, `${aciertos} de ${hechas} correctas` + (fin ? (aciertos === filas.length ? ' · ¡Perfecto!' : ' · Revisa las marcadas en verde.') : ''));
        if (fin) descubrir(id, caja);
    }

    // Viaje paso a paso: <div data-viaje="id"> con li[data-paso] (data-valor opcional)
    const viajes = {};
    function viajeIr(caja, k) {
        const lis = $$('[data-paso]', caja), v = $('[data-viaje-valor]', caja);
        lis.forEach((li, i) => { li.classList.toggle('actual', i === k); li.classList.toggle('hecho', i < k); });
        if (lis[k]) gsap.fromTo(lis[k], { x: -10 }, { x: 0, duration: .35, ease: 'power2.out' });
        if (v && lis[k] && lis[k].dataset.valor !== undefined) { v.textContent = lis[k].dataset.valor; latido(v); }
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](k, caja);
    }
    function viajeFin(caja) {
        $$('[data-paso]', caja).forEach(li => { li.classList.remove('actual'); li.classList.add('hecho'); });
        comprobar(caja.dataset.viaje, caja);
    }
    function viajePaso(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        const k = Math.min(n - 1, (id in viajes ? viajes[id] : -1) + 1);
        viajes[id] = k; viajeIr(caja, k);
        if (k === n - 1) viajeFin(caja);
    }
    async function viajeTodo(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1';
        for (let k = 0; k < n; k++) { viajes[id] = k; viajeIr(caja, k); await espera(950); }
        delete caja.dataset.corriendo;
        viajeFin(caja);
    }
    function viajeReiniciar(b) {
        const caja = b.closest('[data-viaje]'), v = $('[data-viaje-valor]', caja);
        if (caja.dataset.corriendo) return;
        viajes[caja.dataset.viaje] = -1;
        $$('[data-paso]', caja).forEach(li => li.classList.remove('actual', 'hecho'));
        if (v) v.textContent = v.dataset.inicio;
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](-1, caja);
    }

    // Terminal con salida de ejemplo (TERMINALES[id] = { prompt, sesion: [ [comando, salida] ], fin })
    async function terminal(b) {
        const caja = b.closest('[data-terminal]'), ses = TERMINALES[caja.dataset.terminal], t = $('.terminal-cuerpo', caja);
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1'; b.disabled = true; t.innerHTML = '';
        for (const [cmd, salida] of ses.sesion) {
            const linea = document.createElement('div');
            const p = document.createElement('span'); p.className = 'prompt'; p.textContent = ses.prompt;
            const c = document.createElement('span'); linea.append(p, c); t.appendChild(linea);
            for (const ch of cmd) { c.textContent += ch; await espera(18); }
            await espera(300);
            const s = document.createElement('div'); s.className = 'salida' + (salida.startsWith('!') ? ' error' : ''); s.textContent = salida.replace(/^!/, ''); t.appendChild(s);
            t.scrollTop = t.scrollHeight;
            await espera(550);
        }
        const fin = document.createElement('div'); fin.className = 'prompt'; fin.textContent = ses.fin; t.appendChild(fin);
        t.scrollTop = t.scrollHeight;
        delete caja.dataset.corriendo; b.disabled = false; b.innerHTML = `${I('rotate-ccw')} Ejecutar de nuevo`;
        comprobar(caja.dataset.terminal, b);
    }

    // Elige y lee: [data-elige="grupo:clave"] llena la ficha [data-ficha="grupo"]; al ver todas aparece su pregunta
    function elegir(b) {
        const [g, k] = b.dataset.elige.split(':'), d = FICHAS[g][k], caja = $(`[data-ficha="${g}"]`), grupo = $$(`[data-elige^="${g}:"]`);
        grupo.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.dataset.vista = '1';
        $('[data-ficha-icono]', caja).innerHTML = I(d.icono);
        $('[data-ficha-capa]', caja).textContent = d.capa;
        $('[data-ficha-nombre]', caja).textContent = d.nombre;
        $('[data-ficha-texto]', caja).innerHTML = d.texto;
        caja.classList.add('activa');
        gsap.fromTo(caja, { x: 18, opacity: .4 }, { x: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        if (ELEGIR_EXTRA[g]) ELEGIR_EXTRA[g](k, b);
        if (grupo.every(x => x.dataset.vista)) comprobar(g, b);
    }

    // Misión de ordenar (ORDENAR[id] = [ [icono, texto], ... ] en el orden correcto)
    const ordenes = {};
    function ordenarIniciar(caja) {
        const id = caja.dataset.ordenar, piezas = ORDENAR[id];
        ordenes[id] = 0;
        $('.m1-ruta', caja).innerHTML = '';
        const mezcla = piezas.map((p, i) => i).sort(() => Math.random() - .5);
        $('.m1-piezas', caja).innerHTML = mezcla.map(i => `<button type="button" data-orden="${i}">${I(piezas[i][0])} ${piezas[i][1]}</button>`).join('');
    }
    function ordenarTocar(b) {
        const caja = b.closest('[data-ordenar]'), id = caja.dataset.ordenar, piezas = ORDENAR[id], n = +b.dataset.orden, k = ordenes[id];
        if (n !== k) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600); sacudir(b);
            retro(id, false, k ? `Todavía no. ¿Qué va después de <b>${piezas[k - 1][1]}</b>?` : 'Todavía no. ¿Con qué empieza?');
            return;
        }
        b.disabled = true;
        const ruta = $('.m1-ruta', caja);
        if (k) ruta.insertAdjacentHTML('beforeend', '<span class="flecha-ruta">→</span>');
        const ficha = document.createElement('span'); ficha.className = 'ficha-ruta'; ficha.innerHTML = `${I(piezas[n][0])} ${piezas[n][1]}`; ruta.appendChild(ficha);
        gsap.from(ficha, { scale: .4, opacity: 0, duration: .4, ease: 'back.out(2.5)' });
        ordenes[id] = k + 1;
        if (k + 1 === piezas.length) {
            const nueva = completarMision(id, caja.dataset.insignia, +caja.dataset.puntos, ficha);
            retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, true, `${k + 1} de ${piezas.length}`);
    }

    function clicComun(b) {
        if (b.dataset.atajo) { voltear(b); return true; }
        if (b.dataset.clas) { clasificar(b); return true; }
        if (b.dataset.elige) { elegir(b); return true; }
        if (b.dataset.orden !== undefined) { ordenarTocar(b); return true; }
        return false;
    }
    const ACCIONES_COMUNES = {
        'viaje-todo': viajeTodo, 'viaje-paso': viajePaso, 'viaje-reiniciar': viajeReiniciar, terminal,
        'ordenar-reiniciar': b => { const c = b.closest('[data-ordenar]'); ordenarIniciar(c); retro(c.dataset.ordenar, true, 'Empieza otra vez.'); }
    };

    /* =====================================================
       LO PROPIO DE ESTE OVA
       ===================================================== */
    // Preguntas de comprobación de los descubrimientos: la primera opción es la correcta (se mezclan al mostrarlas)
    const PREGUNTAS = {
        modelos: { pregunta: 'Una universidad guarda las notas en sus propios servidores y pone la página de inscripciones, que tiene picos de visitas, en AWS. ¿Qué modelo usa?', opciones: ['Nube híbrida', 'Multicloud', 'Nube privada'], bien: 'Combina servidores propios con una nube pública. Multicloud sería usar varios proveedores públicos.', mal: 'Fíjate en que usa dos tipos de nube: una propia y una pública.' },
        latencia: { pregunta: 'Tus usuarios están en Montería. Según la calculadora, ¿por qué Singapur da la latencia más alta?', opciones: ['Porque está más lejos y la luz en la fibra tarda más en ir y volver', 'Porque sus servidores son más lentos', 'Porque allí hay más usuarios conectados'], bien: 'La distancia fija un mínimo que no se puede evitar: a más kilómetros, más milisegundos.', mal: 'La calculadora solo usa un dato de cada región. ¿Cuál?' },
        cdn: { pregunta: '¿Por qué la imagen con CDN llega más rápido?', opciones: ['Porque sale de una copia cercana al usuario', 'Porque el CDN reduce la distancia al servidor original', 'Porque el CDN aumenta la velocidad de la luz en la fibra'], bien: 'El servidor original sigue igual de lejos: lo que cambia es que hay una copia cerca.', mal: 'Mira de dónde sale la imagen en el dibujo «Con CDN».' },
        apagon: { pregunta: 'Tu app está en tres zonas de una misma región y se cae la región completa. ¿Qué la habría mantenido en línea?', opciones: ['Un respaldo en otra región', 'Una cuarta zona en la misma región', 'Más memoria en cada servidor'], bien: 'Las zonas protegen si falla un centro de datos; si cae toda la región, hace falta otra región.', mal: 'Si cae la región, caen todas sus zonas. ¿Dónde tendría que estar la copia?' },
        soberania: { pregunta: 'Una tienda de Montería vende también a personas que viven en España. ¿Qué normas de datos debe revisar?', opciones: ['La Ley 1581 de 2012 y el RGPD', 'Solo la Ley 1581 de 2012', 'Ninguna, si el servidor está en Estados Unidos'], bien: 'La ley colombiana aplica a la tienda, y el RGPD puede aplicarle por tener usuarios en Europa.', mal: 'Piensa en dónde está la tienda y también en dónde están sus clientes.' }
    };
    const TERMINALES = {};
    const FICHAS = {};
    const ORDENAR = {};
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Calculadora de latencia (fórmula del OVA original)
    const REGIONES = [4800, 3200, 8500, 18000];
    const probadas = new Set();
    function latencia(b) {
        const rtt = Math.round(REGIONES[+b.dataset.region] / 200000 * 2 * 1000 * 1.4), v = $('[data-lat]');
        $$('[data-region]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        v.textContent = '~' + rtt + ' ms'; latido(v);
        gsap.to('[data-lat-barra]', { width: Math.min(100, rtt / 300 * 100) + '%', duration: .6, ease: 'power2.out' });
        $('[data-lat-comentario]').innerHTML = rtt < 80 ? '<b>Excelente:</b> un usuario ni lo nota.'
            : rtt < 150 ? '<b>Aceptable:</b> se percibe un poco, pero es usable.'
            : '<b>Alto:</b> el usuario siente que la app va lenta. Mejor una región más cercana.';
        probadas.add(b.dataset.region);
        if (probadas.size === REGIONES.length) comprobar('latencia', b);
    }

    // CDN: la misma imagen viaja desde lejos o desde una copia cercana
    function cdn(b) {
        b.disabled = true;
        setTimeout(() => { b.disabled = false; comprobar('cdn', b); }, MOVIMIENTO ? 1600 : 0);
        const tl = gsap.timeline();
        $$('[data-punto]').forEach(p => {
            const [x1, y1, x2, y2] = p.dataset.punto.split(',').map(Number);
            tl.fromTo(p, { attr: { cx: x1, cy: y1 }, opacity: 1 }, { attr: { cx: x2, cy: y2 }, duration: +p.dataset.dur, repeat: 1, yoyo: true, ease: 'none' }, 0);
        });
        $$('[data-cdn-ms]').forEach(m => { m.textContent = '~' + m.dataset.cdnMs + ' ms'; latido(m); });
    }

    // Zonas de disponibilidad
    function zona(b) {
        b.classList.toggle('caida');
        $('small', b).textContent = b.classList.contains('caida') ? 'Caída' : 'Activa';
        const activas = $$('[data-zona]:not(.caida)').length, e = $('[data-zonas-estado]');
        e.classList.toggle('mal', activas === 0);
        e.innerHTML = activas ? `${I('circle-check')} Aplicación EN LÍNEA · ${activas} ${activas === 1 ? 'zona activa' : 'zonas activas'}`
            : `${I('flame')} Aplicación CAÍDA · no quedan zonas activas`;
        latido(e);
        if (activas >= 1 && activas < 3) descubrir('zonas', e);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Una organización que, por regulación, debe controlar sus propios servidores y datos suele elegir…', opciones: ['Una nube privada', 'Una nube pública compartida', 'Solo aplicaciones SaaS', 'No usar ningún servidor'], correcta: 0, bien: 'Exacto: la nube privada se dedica a una sola organización.', mal: 'Repasa las cuatro formas de desplegar: ¿cuál es exclusiva de una organización?', objetivo: 'o1' },
        { pregunta: '¿Qué problema resuelve la nube híbrida?', opciones: ['Combinar lo sensible en una nube privada con la capacidad de crecer de la pública', 'Eliminar la necesidad de internet', 'Hacer que todo sea gratis', 'Evitar tener que programar'], correcta: 0, bien: 'Correcto: toma lo mejor de los dos mundos.', mal: 'Voltea de nuevo la tarjeta «Híbrida».', objetivo: 'o1' },
        { pregunta: '¿Qué ayuda a evitar el «vendor lock-in» (depender de un solo proveedor)?', opciones: ['Usar una estrategia multicloud', 'Usar una sola región', 'Apagar los servidores de noche', 'Usar solo la consola web'], correcta: 0, bien: 'Así es: con varios proveedores no dependes de uno solo.', mal: 'Piensa en el modelo que usa varios proveedores a la vez.', objetivo: 'o1' },
        { pregunta: '¿Por qué la latencia tiene un límite mínimo que ninguna optimización de código puede romper?', opciones: ['Porque la información viaja por fibra óptica a una velocidad finita (~200.000 km/s) y la distancia impone un retraso físico', 'Porque los servidores son lentos', 'Porque internet cobra por velocidad', 'Porque el navegador limita la velocidad'], correcta: 0, bien: 'Correcto: es física pura, la distancia pone el piso.', mal: 'Vuelve a la calculadora de latencia: ¿qué cambia entre una región y otra?', objetivo: 'o2' },
        { pregunta: '¿Cuál es la estrategia de la industria para reducir la latencia cuando no se puede acortar la distancia?', opciones: ['Poner copias de los datos más cerca del usuario mediante CDN y edge computing', 'Comprar servidores más caros', 'Apagar otras aplicaciones', 'Usar cables más gruesos'], correcta: 0, bien: 'Exacto: la copia cercana responde mucho más rápido.', mal: 'Recuerda la comparación «Sin CDN» y «Con CDN».', objetivo: 'o2' },
        { pregunta: '¿Qué es el «blast radius» (radio de impacto) en arquitectura de nube?', opciones: ['Cuánto del sistema se ve afectado cuando un componente falla', 'El área que cubre una antena', 'La distancia entre dos regiones', 'El tamaño de un centro de datos'], correcta: 0, bien: 'Bien: diseñar es reducir lo que se rompe cuando algo falla.', mal: 'Repasa la lámina «Cuando la nube se cae».', objetivo: 'o2' },
        { pregunta: 'Si distribuyes tu aplicación en 3 zonas de disponibilidad y una se cae, ¿qué ocurre?', opciones: ['La app sigue en línea porque las otras zonas continúan operando', 'Toda la app deja de funcionar', 'Se pierden todos los datos', 'Se duplica la latencia'], correcta: 0, bien: 'Correcto: es lo que comprobaste en el simulador de zonas.', mal: 'Vuelve al simulador y apaga una sola zona.', objetivo: 'o2' },
        { pregunta: 'En Colombia, ¿qué ley regula el tratamiento de datos personales y por tanto influye en dónde alojarlos?', opciones: ['La Ley 1581 de 2012', 'El RGPD europeo', 'La Ley de Netflix', 'Ninguna, se pueden alojar en cualquier país sin restricción'], correcta: 0, bien: 'Exacto: la Ley 1581 de 2012.', mal: 'Voltea la tarjeta «Colombia» en la lámina de soberanía de datos.', objetivo: 'o2' },
        { pregunta: 'Elegir la región donde despliegas tu aplicación afecta principalmente a:', opciones: ['La latencia (velocidad) y el cumplimiento legal (soberanía de datos)', 'Solo el color de la interfaz', 'Solo el precio del dominio', 'Nada relevante para el usuario'], correcta: 0, bien: 'Así es: velocidad y ley, las dos cosas.', mal: 'Piensa en las dos razones que viste para elegir región.', objetivo: 'o2' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, { cdn }),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.region) return latencia(b); if (b.dataset.zona) return zona(b); },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya decides dónde desplegar con criterio técnico!' }
        }
    });
})();
