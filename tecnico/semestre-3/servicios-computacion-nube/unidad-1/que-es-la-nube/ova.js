/* =========================================================
   OVA «¿Qué es la nube? Conceptos y modelos de servicio» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-que-es-la-nube-v1',
        xpMax: 170,
        descubrimientos: ['historia', 'viaje', 'modelos', 'responsabilidad', 'aas', 'mercado'],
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
        historia: { pregunta: '¿Qué cambió en 2006 con S3 y EC2?', opciones: ['Cualquiera pudo alquilar almacenamiento y servidores por horas', 'Se propuso por primera vez vender cómputo como servicio público', 'Apareció el primer software empresarial por internet'], bien: 'Con S3 y EC2 ya no hacía falta comprar equipos: se alquilaban. La idea era de 1961 y Salesforce, de 1999.', mal: 'Eso pasó en otro año. Voltea de nuevo la tarjeta de 2006.' },
        viaje: { pregunta: 'Tu mensaje va a un servidor en otro continente. ¿Por dónde cruza el océano casi siempre?', opciones: ['Por un cable de fibra óptica en el fondo del mar', 'Por un satélite', 'Por la red wifi de tu casa'], bien: 'Cerca del 95 % del tráfico internacional va por cables submarinos.', mal: 'Mira el paso 3 del recorrido y el dato del 95 %.' },
        modelos: { pregunta: 'Pasas tu app de IaaS a PaaS. ¿Qué dejas de administrar?', opciones: ['El sistema operativo y sus parches', 'Tus datos y contraseñas', 'El código de tu aplicación'], bien: 'En PaaS el proveedor cuida el sistema operativo; tu código, tus datos y tus accesos siguen a tu cargo.', mal: 'Compara la pila en IaaS y en PaaS: ¿qué capa cambia de color?' },
        aas: { pregunta: 'Quieres que tu app redimensione una foto cada vez que alguien la sube, sin mantener un servidor encendido. ¿Qué servicio usas?', opciones: ['FaaS', 'DBaaS', 'IDaaS'], bien: 'En FaaS subes solo la función, se ejecuta con cada foto y pagas por ejecución.', mal: 'Busca el servicio que ejecuta una función solo cuando se necesita.' },
        mercado: { pregunta: 'Según las barras, ¿cuánto suman AWS, Azure y Google Cloud?', opciones: ['Cerca de dos tercios del mercado', 'Cerca de un tercio del mercado', 'Casi todo el mercado'], bien: '31 + 24 + 11 da 66 %: cerca de dos tercios. El resto se reparte entre muchos proveedores.', mal: 'Suma los tres porcentajes que aparecieron en las barras.' }
    };
    const TERMINALES = {};
    const FICHAS = {
        modelos: {
            iaas: { icono: 'server', capa: 'Infraestructura como servicio', nombre: 'IaaS', texto: 'El proveedor te alquila servidores virtuales, red y almacenamiento. <b>Tú respondes por</b> el sistema operativo, los parches, la configuración, los datos y los accesos. Ej.: Amazon EC2.' },
            paas: { icono: 'wrench', capa: 'Plataforma como servicio', nombre: 'PaaS', texto: 'Subes tu código y la plataforma lo ejecuta. <b>Tú respondes por</b> tu código, tus datos y quién accede; el resto lo cuida el proveedor. Ej.: Heroku, Railway.' },
            saas: { icono: 'smartphone', capa: 'Software como servicio', nombre: 'SaaS', texto: 'Usas una aplicación lista por internet. <b>Tú respondes casi solo por</b> tus datos y tus contraseñas. Ej.: Google Drive, Zoom.' }
        }
    };
    const ORDENAR = {
        m1: [ ['lightbulb', '1961 · Utility computing'], ['globe', '1999 · Salesforce'], ['package', '2006 · S3 y EC2'], ['git-compare', '2008 · Google App Engine'], ['cloud', '2010 · Microsoft Azure'], ['zap', '2014 · AWS Lambda'] ]
    };
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Pila de responsabilidad: cuántas capas (desde arriba) quedan a tu cargo en cada modelo
    const TUS_CAPAS = { iaas: 3, paas: 2, saas: 1 };
    ELEGIR_EXTRA.modelos = k => {
        $$('[data-capa]').forEach(c => {
            const tuya = +c.dataset.capa < TUS_CAPAS[k];
            c.classList.toggle('tu', tuya); c.classList.toggle('prov', !tuya);
        });
        gsap.fromTo($$('[data-capa]'), { x: -12 }, { x: 0, duration: .35, stagger: .05, ease: 'power2.out' });
    };

    // Mercado: adivinar y revelar las cuotas
    function mercado(b) {
        if ($('[data-mercado][aria-pressed="true"]')) return;
        b.setAttribute('aria-pressed', 'true');
        $$('[data-barra]').forEach(i => gsap.to(i, { width: i.dataset.barra * 2.5 + '%', duration: 1, ease: 'power2.out' }));
        $$('[data-cuota]').forEach(c => { c.textContent = '~' + c.dataset.cuota + ' %'; });
        retro('mercado', b.dataset.mercado === 'aws', b.dataset.mercado === 'aws'
            ? '¡Acertaste! AWS lidera con cerca de un tercio del mercado.'
            : 'Casi: el líder es <b>AWS</b>, con cerca de un tercio del mercado.');
        comprobar('mercado', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Según la historia de la nube, ¿qué hito ocurrió en 2006 y cambió las reglas del juego?', opciones: ['Amazon lanzó S3 y EC2, permitiendo alquilar servidores y almacenamiento por horas', 'Se inventó el primer computador', 'Se creó el primer sitio web', 'Microsoft lanzó Windows'], correcta: 0, bien: 'Exacto: desde 2006 cualquiera puede alquilar servidores y almacenamiento por horas.', mal: 'Repasa la línea de tiempo: en 2006 Amazon lanzó dos servicios que se alquilan por horas.', objetivo: 'o1' },
        { pregunta: '¿Por dónde viaja más del 95 % del tráfico internacional de internet?', opciones: ['Por cables de fibra óptica submarinos', 'Por satélites', 'Por antenas 5G', 'Por ondas de radio'], correcta: 0, bien: 'Así es: la nube cruza los océanos por el fondo del mar.', mal: 'Recuerda la lámina «La nube vive bajo el mar».', objetivo: 'o1' },
        { pregunta: '¿Qué significa que la nube sea «elástica»?', opciones: ['Que la capacidad sube o baja según la demanda, incluso de forma automática', 'Que puedes entrar desde cualquier dispositivo con internet', 'Que varios clientes comparten los mismos equipos físicos', 'Que el proveedor mide lo que usas para cobrarlo'], correcta: 0, bien: 'Exacto: creces en el pico y te reduces cuando pasa.', mal: 'Esa es otra característica. Repasa la lámina «Cinco características de la nube».', objetivo: 'o1' },
        { pregunta: 'Según el modelo de responsabilidad compartida, ¿de quién es la responsabilidad de tus datos y contraseñas?', opciones: ['Siempre tuya, en cualquier modelo (IaaS, PaaS o SaaS)', 'Siempre del proveedor de nube', 'De nadie, se protegen solos', 'Solo del gobierno'], correcta: 0, bien: 'Correcto: en los tres modelos tus datos y contraseñas son tuyos.', mal: 'Mira la pila de responsabilidad: hay una capa que nunca cambia de dueño.', objetivo: 'o1' },
        { pregunta: 'En un modelo IaaS, si un servidor es hackeado porque nunca se instalaron los parches del sistema operativo, ¿de quién es la responsabilidad?', opciones: ['Del cliente, porque en IaaS él gestiona el sistema operativo y sus actualizaciones', 'Del proveedor, porque él da la infraestructura', 'De ambos por igual', 'De nadie'], correcta: 0, bien: 'Bien: en IaaS el sistema operativo y sus parches quedan a tu cargo.', mal: 'Elige IaaS en la pila: ¿de qué color queda el sistema operativo?', objetivo: 'o2' },
        { pregunta: '¿Qué significa FaaS (Function as a Service)?', opciones: ['Subir solo una función que se ejecuta cuando se necesita, sin administrar servidores (serverless)', 'Un tipo de base de datos', 'Un servicio de identidad', 'Una red social de programadores'], correcta: 0, bien: 'Exacto: es el serverless, como AWS Lambda.', mal: 'Voltea de nuevo las tarjetas del universo «as a Service».', objetivo: 'o1' },
        { pregunta: '¿Qué tres proveedores concentran cerca de dos tercios del mercado mundial de infraestructura en la nube?', opciones: ['AWS, Microsoft Azure y Google Cloud', 'Facebook, Twitter y TikTok', 'Apple, Samsung y Huawei', 'Netflix, Spotify y Disney+'], correcta: 0, bien: 'Correcto: son «los tres grandes» de la nube.', mal: 'Revisa la lámina del mercado: tres proveedores suman cerca de dos tercios.', objetivo: 'o1' },
        { pregunta: 'Un desarrollador quiere desplegar su API de Node.js sin administrar servidores ni sistema operativo. ¿Qué modelo le conviene?', opciones: ['PaaS', 'IaaS', 'SaaS', 'Comprar un servidor propio'], correcta: 0, bien: 'Muy bien: en PaaS subes tu código y la plataforma se encarga del resto.', mal: 'Piensa en el modelo donde solo respondes por tu código y tus datos.', objetivo: 'o2' },
        { pregunta: 'Google Drive, Zoom y Netflix son ejemplos de…', opciones: ['SaaS: aplicaciones listas que usas por internet', 'IaaS: servidores virtuales que tú configuras', 'PaaS: plataformas para ejecutar tu código', 'Servidores físicos propios'], correcta: 0, bien: 'Exacto: los usas directamente, sin instalar ni administrar nada.', mal: 'Pregúntate: ¿administras algo cuando usas estas apps?', objetivo: 'o1' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, {}),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.mercado) return mercado(b); },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya reconoces la nube y sus modelos de servicio!' }
        }
    });
})();
