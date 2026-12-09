/* =========================================================
   Piloto OVA en diapositivas · Familia Sala de máquinas
   "Cómo se estructura una app en la nube"
   Reveal.js (diapositivas) + GSAP (animación) + figura isométrica
   (skill Anatomy) en figura/rack.html, que se maneja con postMessage.
   ========================================================= */
(() => {
    'use strict';

    /* =====================================================
       MOTOR COMÚN (comun/motor.js): progreso, XP, insignias,
       navegación, modo celular y evaluación
       ===================================================== */
    const ova = OVA.crear({
        clave: 'piloto-estructura-app-nube-v1',
        xpMax: 170,
        descubrimientos: ['viaje', 'taller', 'atajos', 'escalado', 'clasificar', 'terminal'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar } = ova;
    const miles = n => n.toLocaleString('es-CO');

    /* =====================================================
       LA FIGURA ISOMÉTRICA (iframe figura/rack.html)
       ===================================================== */
    const racks = $$('[data-rack]');
    const ordenRack = (iframe, msg) => { if (iframe && iframe.contentWindow) iframe.contentWindow.postMessage(Object.assign({ destino: 'rack' }, msg), '*'); };
    function cargarRack(iframe) { if (!iframe.src) iframe.src = iframe.dataset.src; }
    /** Solo anima la figura de la diapositiva visible. */
    function activarRacks(slide) {
        racks.forEach(f => {
            const visible = !!slide && slide.contains(f);
            if (visible) cargarRack(f);
            ordenRack(f, { tipo: 'activo', valor: visible });
        });
    }
    const rackDe = fuente => racks.find(f => f.contentWindow === fuente);

    window.addEventListener('message', e => {
        const m = e.data; if (!m || m.fuente !== 'rack') return;
        const f = rackDe(e.source); if (!f) return;
        if (m.tipo === 'alto') f.style.height = m.px + 'px';
        if (m.tipo === 'listo') {
            const slide = MOVIL ? null : Reveal.getCurrentSlide();
            if (!MOVIL) ordenRack(f, { tipo: 'activo', valor: slide && slide.contains(f) });
            if (f.hasAttribute('data-escalado')) escala.enviar();
        }
        if (f.hasAttribute('data-viaje')) viajeMensaje(m, f);
        if (f.hasAttribute('data-taller')) tallerMensaje(m);
        if (f.hasAttribute('data-escalado') && m.tipo === 'servidores') { escala.servidores = m.n; escala.pintar(); }
    });

    /* ---------- La vida de una petición ---------- */
    const viajeRack = $('[data-viaje]');
    function viajeMensaje(m, f) {
        if (m.tipo === 'fase') {
            $$('[data-paso]').forEach(li => {
                const n = +li.dataset.paso;
                li.classList.toggle('actual', n === m.fase);
                li.classList.toggle('hecho', m.fase >= 0 && n < m.fase);
            });
            const li = $(`[data-paso="${m.fase}"]`);
            if (li) gsap.fromTo(li, { x: -10 }, { x: 0, duration: .35, ease: 'power2.out' });
            $('[data-viaje-ms]').textContent = (m.ms || 0) + ' ms';
        }
        if (m.tipo === 'fin') {
            $$('[data-paso]').forEach(li => { li.classList.remove('actual'); li.classList.add('hecho'); });
            $('[data-viaje-ms]').textContent = m.ms + ' ms';
            gsap.fromTo('[data-viaje-ms]', { scale: 1.6 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
            descubrir('viaje', $('[data-viaje-ms]'));
        }
    }

    /* ---------- Taller: desarmar e inspeccionar ---------- */
    const tallerRack = $('[data-taller]');
    // iconos-usados: monitor router earth server cable scale shuffle cpu memory-stick hard-drive fan plug-zap network database archive sliders-horizontal wrench blocks user globe brain zap circle-check flame
    const ICONOS = {
        navegador: 'monitor', router: 'router', region: 'earth', rack: 'server', bandeja: 'cable', balanceador: 'scale', 'red-lb': 'shuffle',
        servidor: 'server', cpu: 'cpu', ram: 'memory-stick', ssd: 'hard-drive', ventiladores: 'fan', fuente: 'plug-zap', nic: 'network',
        bd: 'database', discos: 'archive', controlador: 'sliders-horizontal'
    };
    const encontradas = new Set();
    function tallerMensaje(m) {
        if (m.tipo === 'desarmado') $('[data-accion="taller-desarmar"]').innerHTML = m.valor ? `${I('blocks')} Armar` : `${I('wrench')} Desarmar`;
        if (m.tipo !== 'seleccion') return;
        const p = m.parte, caja = $('[data-ficha]');
        if (!p) {
            $('[data-ficha-icono]').innerHTML = I('wrench');
            $('[data-ficha-capa]').textContent = 'Taller';
            $('[data-ficha-nombre]').textContent = 'Elige una pieza';
            $('[data-ficha-texto]').textContent = 'Toca cualquier pieza de la figura. También puedes usar las flechas del teclado sobre ella.';
            caja.classList.remove('activa');
            return;
        }
        $('[data-ficha-icono]').innerHTML = I(ICONOS[p.clase] || 'wrench');
        $('[data-ficha-capa]').textContent = p.capa;
        $('[data-ficha-nombre]').textContent = p.nombre;
        $('[data-ficha-texto]').textContent = p.texto;
        caja.classList.add('activa');
        gsap.fromTo(caja, { x: 18, opacity: .4 }, { x: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        const chip = $(`[data-busca="${p.clase}"]`);
        if (chip && !encontradas.has(p.clase)) {
            encontradas.add(p.clase); chip.classList.add('hallada');
            gsap.fromTo(chip, { scale: 1.3 }, { scale: 1, duration: .45, ease: 'back.out(3)' });
            if (encontradas.size === $$('[data-busca]').length) descubrir('taller', chip);
        }
    }

    /* ---------- Simulador de escalado ---------- */
    const escala = {
        rack: $('[data-escalado]'), usuarios: 1000, servidores: 1, CAP: 3000, VIS: 12000,
        enviar() { ordenRack(this.rack, { tipo: 'carga', usuarios: this.usuarios }); ordenRack(this.rack, { tipo: 'servidores', n: this.servidores }); },
        pintar() {
            const cap = this.servidores * this.CAP, enLinea = this.usuarios <= cap;
            $('[data-esc-usuarios]').textContent = miles(this.usuarios);
            $('[data-esc-capacidad]').textContent = miles(cap);
            $('[data-esc-servidores]').textContent = this.servidores;
            $('[data-esc-barra-carga]').style.width = Math.min(100, this.usuarios / this.VIS * 100) + '%';
            $('[data-esc-barra-cap]').style.width = Math.min(100, cap / this.VIS * 100) + '%';
            const e = $('[data-esc-estado]');
            e.classList.toggle('mal', !enLinea);
            e.innerHTML = enLinea ? `${I('circle-check')} App EN LÍNEA` : `${I('flame')} App SOBRECARGADA: ¡añade servidores!`;
            if (enLinea && this.usuarios >= this.VIS) descubrir('escalado', e);
        },
        accion(tipo, boton) {
            if (tipo === 'carga') { this.usuarios = Math.min(this.VIS, this.usuarios + 3000); gsap.fromTo('[data-esc-usuarios]', { scale: 1.4 }, { scale: 1, duration: .4 }); }
            if (tipo === 'mas') this.servidores = Math.min(4, this.servidores + 1);
            if (tipo === 'menos') this.servidores = Math.max(1, this.servidores - 1);
            if (tipo === 'reiniciar') { this.usuarios = 1000; this.servidores = 1; }
            this.enviar(); this.pintar();
            if (tipo === 'carga' && this.usuarios >= this.VIS) boton.disabled = true;
            if (tipo === 'reiniciar') $('[data-accion="esc-carga"]').disabled = false;
        }
    };

    /* =====================================================
       ANIMACIONES POR DIAPOSITIVA
       ===================================================== */

    function animEscalar(slide) {
        const v = $('[data-vertical]', slide), vt = $('[data-vertical-txt]', slide);
        const tamanos = [['2 CPU · 4 GB', 50], ['4 CPU · 8 GB', 80], ['8 CPU · 32 GB', 112], ['¡no cabe más!', 136]];
        const tl = registrar(gsap.timeline({ repeat: -1, repeatDelay: 1, delay: .4 }));
        tamanos.forEach(([txt, h], k) => {
            tl.to(v, { attr: { y: 170 - h, height: h }, duration: .7, ease: 'back.out(1.6)' }, k ? '+=.6' : 0)
              .add(() => { vt.textContent = txt; v.style.stroke = k === 3 ? 'var(--rojo-500)' : ''; }, '<');
        });
        tl.to(v, { attr: { y: 120, height: 50 }, duration: .5, ease: 'power2.inOut' }, '+=1')
          .add(() => { vt.textContent = '2 CPU · 4 GB'; v.style.stroke = ''; }, '<');
        // Horizontal: los servidores entran uno a uno; el tráfico se reparte
        const h = $('[data-horizontal]', slide);
        const srv = $$('.srv', h), enl = $$('.enlace', h);
        const tl2 = registrar(gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: .4 }));
        tl2.set([...srv, ...enl], { opacity: 0 }).set([srv[0], enl[0]], { opacity: 1 });
        for (let k = 1; k < srv.length; k++) {
            tl2.fromTo(srv[k], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5, ease: 'back.out(2)' }, '+=.9')
               .to(enl[k], { opacity: 1, duration: .3 }, '<.2');
        }
        tl2.to(enl, { strokeDashoffset: -40, duration: 1.6, ease: 'none' });
    }

    function animMonolito() { /* el monolito empieza unido */ monolito(false); }
    function animHerramientas() { /* la terminal arranca con el botón */ }
    function animCadena() { }

    const ANIMACIONES = { escalar: animEscalar, monolito: animMonolito, herramientas: animHerramientas, cadena: animCadena };


    /* =====================================================
       ATAJOS: CDN y caché
       ===================================================== */
    function voltear(b) {
        // Se cierra como una página (escala en X), cambia de cara y se abre
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.toggle('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        b.dataset.vista = '1';
        if ($$('[data-atajo]').every(a => a.dataset.vista)) descubrir('atajos', b);
    }

    /* =====================================================
       MONOLITO vs MICROSERVICIOS
       ===================================================== */
    // Posiciones de los bloques: unidos (monolito) o separados (microservicios)
    const UNIDOS = [[40, 40], [150, 40], [40, 110], [150, 110]];
    const SEPARADOS = [[20, 20], [290, 20], [20, 120], [290, 120]];
    let separados = false;
    function monolito(separar) {
        separados = separar;
        const pos = separar ? SEPARADOS : UNIDOS;
        pos.forEach(([x, y], i) => {
            gsap.to(`[data-b="${i}"]`, { attr: { x, y }, duration: .8, ease: 'back.out(1.4)' });
            gsap.to(`[data-bt="${i}"]`, { attr: { x: x + 55, y: y + 40 }, duration: .8, ease: 'back.out(1.4)' });
        });
        $('[data-mono-etq]').textContent = separar ? 'Microservicios: cada uno se despliega y escala por separado' : 'Monolito: un solo bloque';
        $('[data-mono-etq]').setAttribute('x', separar ? 210 : 150);
        $('[data-accion="mono-alternar"]').innerHTML = separar ? `${I('blocks')} Volver a unir en un monolito` : `${I('shuffle')} Separar en microservicios`;
    }

    const ARQ = [
        { car: 'Todo el código vive en un solo bloque', correcta: 'Monolito' },
        { car: 'Cada parte se despliega y escala por separado', correcta: 'Microservicios' },
        { car: 'Más simple para empezar y para proyectos pequeños', correcta: 'Monolito' },
        { car: 'Equipos grandes trabajan en paralelo sin pisarse', correcta: 'Microservicios' },
        { car: 'Si una parte falla, puede caer todo el sistema', correcta: 'Monolito' },
        { car: 'Mayor complejidad de comunicación entre servicios', correcta: 'Microservicios' }
    ];
    const clasif = { hechos: new Set(), aciertos: 0 };
    $('[data-clasifica]').innerHTML = ARQ.map((a, i) => `<div><span>${a.car}</span><div><button type="button" data-arq="${i}" data-op="Monolito">Monolito</button><button type="button" data-arq="${i}" data-op="Microservicios">Microservicios</button></div></div>`).join('');
    function clasificar(b) {
        const i = +b.dataset.arq; if (clasif.hechos.has(i)) return;
        clasif.hechos.add(i);
        const fila = b.parentElement;
        if (b.dataset.op === ARQ[i].correcta) { b.classList.add('ok'); clasif.aciertos++; gsap.fromTo(b, { scale: 1.15 }, { scale: 1, duration: .35 }); }
        else { b.classList.add('mal'); $(`[data-op="${ARQ[i].correcta}"]`, fila).classList.add('ok'); gsap.fromTo(fila.parentElement, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); }
        const r = $('[data-retro="clasifica"]');
        r.className = 'retro ' + (clasif.hechos.size === ARQ.length && clasif.aciertos >= 4 ? 'ok' : '');
        r.textContent = `${clasif.aciertos} de ${clasif.hechos.size} correctas` + (clasif.hechos.size === ARQ.length ? (clasif.aciertos === ARQ.length ? ' · ¡Perfecto!' : ' · Revisa las marcadas en verde.') : '');
        if (clasif.hechos.size === ARQ.length) descubrir('clasificar', r);
    }

    /* =====================================================
       TERMINAL (salida de ejemplo; 123456789012 es la cuenta de ejemplo de la documentación de AWS)
       ===================================================== */
    const SESION = [
        ['aws sts get-caller-identity', '{\n    "UserId": "AIDAEJEMPLOESTUDIANTE",\n    "Account": "123456789012",\n    "Arn": "arn:aws:iam::123456789012:user/estudiante"\n}'],
        ['aws ec2 describe-regions --query "Regions[].RegionName" --output table', '-------------------\n| DescribeRegions |\n+-----------------+\n|  sa-east-1      |\n|  us-east-1      |\n|  us-west-2      |\n|  eu-west-1      |\n|  …              |\n+-----------------+'],
        ['aws s3 ls', '2026-03-02 10:14:07 mi-app-estaticos']
    ];
    let terminalCorriendo = false;
    async function terminal(boton) {
        if (terminalCorriendo) return;
        terminalCorriendo = true; boton.disabled = true;
        const t = $('[data-terminal]'); t.innerHTML = '';
        const espera = ms => new Promise(r => setTimeout(r, MOVIMIENTO ? ms : 0));
        for (const [cmd, salida] of SESION) {
            const linea = document.createElement('div');
            linea.innerHTML = '<span class="prompt">[cloudshell-user ~]$ </span>';
            const c = document.createElement('span'); linea.appendChild(c); t.appendChild(linea);
            for (const ch of cmd) { c.textContent += ch; await espera(22); }
            await espera(350);
            const s = document.createElement('div'); s.className = 'salida'; s.textContent = salida; t.appendChild(s);
            t.scrollTop = t.scrollHeight;
            await espera(600);
        }
        const fin = document.createElement('div'); fin.className = 'prompt'; fin.textContent = '# Salida de ejemplo: tu cuenta mostrará sus propios datos.'; t.appendChild(fin);
        t.scrollTop = t.scrollHeight;
        terminalCorriendo = false; boton.disabled = false; boton.innerHTML = `${I('rotate-ccw')} Ejecutar de nuevo`;
        descubrir('terminal', boton);
    }

    /* =====================================================
       MISIONES
       ===================================================== */

    // Misión 1: ordenar el recorrido
    const RUTA = ['Usuario', 'CDN', 'Balanceador', 'Backend/API', 'Caché', 'Base de datos', 'Respuesta'];
    const RUTA_ICONO = ['user', 'globe', 'scale', 'brain', 'zap', 'database', 'circle-check'];
    const pieza = n => `${I(RUTA_ICONO[n])} ${RUTA[n]}`;
    const m1 = { k: 0 };
    function m1Iniciar() {
        m1.k = 0;
        $('[data-m1-ruta]').innerHTML = '';
        const mezcla = [...RUTA].sort(() => Math.random() - .5);
        $('[data-m1-piezas]').innerHTML = mezcla.map(p => `<button type="button" data-m1="${RUTA.indexOf(p)}">${pieza(RUTA.indexOf(p))}</button>`).join('');
        const r = $('[data-retro="m1"]'); r.className = 'retro'; r.textContent = '';
    }
    function m1Tocar(b) {
        const n = +b.dataset.m1;
        if (n !== m1.k) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600);
            gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            retro('m1', false, `Todavía no. Piensa: ¿qué pieza recibe la petición después de <b>${RUTA[m1.k - 1] || 'tu clic'}</b>?`);
            return;
        }
        b.disabled = true;
        const ruta = $('[data-m1-ruta]');
        if (m1.k) ruta.insertAdjacentHTML('beforeend', '<span class="flecha-ruta">→</span>');
        const ficha = document.createElement('span'); ficha.className = 'ficha-ruta'; ficha.innerHTML = pieza(n); ruta.appendChild(ficha);
        gsap.from(ficha, { scale: .4, opacity: 0, duration: .4, ease: 'back.out(2.5)' });
        m1.k++;
        if (m1.k === RUTA.length) {
            const nueva = completarMision('m1', 'rastreador', 30, ficha);
            retro('m1', true, nueva ? '¡Ruta completa! Así viaja tu petición de ida y vuelta.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m1', true, `${m1.k} de ${RUTA.length}`);
    }

    // Misiones 2 y 3: elegir la opción correcta en cada caso
    const MISIONES_CASOS = { m2: { insignia: 'operador', xp: 30, ok: '¡Elegiste bien las cuatro herramientas!' }, m3: { insignia: 'escalador', xp: 50, ok: '¡Escalaste bien las cuatro situaciones!' } };
    function caso(boton) {
        const c = boton.closest('.m3-caso'), grupo = boton.closest('[data-mision-casos]'), id = grupo.dataset.misionCasos;
        if (c.classList.contains('resuelto')) return;
        $$('button', c).forEach(b => b.classList.remove('mal'));
        if (boton.dataset.opcion === c.dataset.correcta) {
            boton.classList.add('ok'); c.classList.add('resuelto');
            gsap.fromTo(c, { scale: 1.04 }, { scale: 1, duration: .4 });
        } else {
            boton.classList.add('mal');
            gsap.fromTo(c, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        }
        const total = $$('.m3-caso', grupo).length, resueltos = $$('.m3-caso.resuelto', grupo).length;
        if (resueltos === total) {
            const cfg = MISIONES_CASOS[id];
            const nueva = completarMision(id, cfg.insignia, cfg.xp, boton);
            retro(id, true, nueva ? cfg.ok : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, boton.classList.contains('ok'), `${resueltos} de ${total} situaciones resueltas.`);
    }

    /* =====================================================
       EVALUACIÓN (cuestionario del OVA original, una pregunta a la vez)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Cuando haces clic en una app web, ¿cuál es el orden típico del recorrido de tu petición?', opciones: ['Base de datos → backend → usuario', 'Usuario → frontend/CDN → backend/API → base de datos y de vuelta', 'Usuario → base de datos → frontend', 'Solo el navegador, sin servidores'], correcta: 1 },
        { pregunta: '¿En qué consiste el escalado HORIZONTAL?', opciones: ['Hacer más grande un solo servidor (más CPU y RAM)', 'Añadir más servidores y repartir el tráfico entre ellos con un balanceador de carga', 'Borrar usuarios para reducir la carga', 'Cambiar de proveedor de nube'], correcta: 1 },
        { pregunta: '¿Qué componente reparte el tráfico entrante entre varias instancias del backend?', opciones: ['La base de datos', 'El balanceador de carga (load balancer)', 'El CDN', 'La cola de mensajes'], correcta: 1 },
        { pregunta: 'Una característica típica de una arquitectura de MICROSERVICIOS es:', opciones: ['Todo el código vive en un solo bloque', 'Cada parte se despliega y escala de forma independiente', 'Es siempre la mejor opción para proyectos pequeños', 'No necesita comunicación entre componentes'], correcta: 1 },
        { pregunta: '¿Cuál herramienta usarías para integrar un servicio de nube directamente desde el código de tu app en Node.js?', opciones: ['La consola web', 'El SDK del proveedor', 'El balanceador de carga', 'El navegador'], correcta: 1 },
        { pregunta: 'Para alguien que está aprendiendo, ¿cuál es la ruta recomendada para interactuar con la nube?', opciones: ['SDK → CLI → consola', 'Consola web → CLI → SDK', 'Solo usar la CLI desde el día uno', 'No usar ninguna herramienta'], correcta: 1 }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.atajo) return voltear(b);
        if (b.dataset.velocidad) {
            $$('[data-velocidad]').forEach(v => v.setAttribute('aria-pressed', String(v === b)));
            return ordenRack(viajeRack, { tipo: 'velocidad', valor: +b.dataset.velocidad });
        }
        if (b.dataset.arq !== undefined) return clasificar(b);
        if (b.dataset.m1 !== undefined) return m1Tocar(b);
        if (b.dataset.opcion) return caso(b);
    }

    /* =====================================================
       ARRANQUE
       ===================================================== */
    ova.arrancar({
        animaciones: ANIMACIONES,
        acciones: {
            'viaje-enviar': () => ordenRack(viajeRack, { tipo: 'enviar' }),
            'viaje-paso': () => ordenRack(viajeRack, { tipo: 'paso' }),
            'viaje-reiniciar': () => { $$('[data-paso]').forEach(li => li.classList.remove('actual', 'hecho')); $('[data-viaje-ms]').textContent = '0 ms'; ordenRack(viajeRack, { tipo: 'reiniciar' }); },
            'taller-desarmar': () => ordenRack(tallerRack, { tipo: 'desarmar' }),
            'taller-soltar': () => ordenRack(tallerRack, { tipo: 'seleccionar', id: null }),
            'esc-carga': b => escala.accion('carga', b),
            'esc-mas': b => escala.accion('mas', b),
            'esc-menos': b => escala.accion('menos', b),
            'esc-reiniciar': b => escala.accion('reiniciar', b),
            'mono-alternar': () => monolito(!separados),
            terminal,
            'm1-reiniciar': () => m1Iniciar()
        },
        alClic,
        // Solo se anima la figura de la diapositiva visible
        alEntrar: slide => activarRacks(slide),
        // En celular, cada figura se carga al verse y se pausa al salir de pantalla
        alVisible: (s, visible) => $$('[data-rack]', s).forEach(f => { if (visible) cargarRack(f); ordenRack(f, { tipo: 'activo', valor: visible }); }),
        alIniciar: () => { m1Iniciar(); escala.pintar(); },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: '¡Ya sabes leer la arquitectura de una app en la nube!' }
        }
    });
})();
