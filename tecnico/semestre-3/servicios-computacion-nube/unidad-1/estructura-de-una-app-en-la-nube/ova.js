/* =========================================================
   OVA «Cómo se estructura una app en la nube» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-estructura-de-una-app-en-la-nube-v1',
        xpMax: 170,
        descubrimientos: ['viaje', 'taller', 'atajos', 'escalado', 'clasificar', 'terminal'],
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
        viaje: { pregunta: 'Tu petición ya pasó por el balanceador. ¿Qué hace el backend antes de responder?', opciones: ['Valida la sesión y le pide a la base de datos lo que necesita', 'Pinta el perfil en la pantalla del usuario', 'Reparte la petición entre los demás servidores'], bien: 'El backend aplica las reglas y consulta los datos; el navegador es el que pinta la pantalla.', mal: 'Mira el paso 3 del recorrido: ¿qué revisa y qué decide el backend?' },
        taller: { pregunta: 'Un servidor responde lento porque atiende muchos procesos a la vez y se quedó sin espacio de trabajo temporal. ¿Qué pieza le falta?', opciones: ['Más memoria RAM', 'Más discos en la base de datos', 'Otra región'], bien: 'La RAM guarda lo que el servidor está usando en ese momento; los discos guardan los datos de forma permanente.', mal: 'Piensa en la pieza que guarda datos solo mientras el servidor trabaja con ellos.' },
        atajos: { pregunta: 'El backend necesita un dato que otra persona pidió hace un segundo. ¿Qué atajo evita volver a consultar la base de datos?', opciones: ['La caché', 'El CDN', 'El balanceador'], bien: 'La caché guarda datos recientes cerca del backend. El CDN guarda archivos estáticos cerca del usuario.', mal: 'Uno de los atajos guarda archivos cerca del usuario y el otro guarda datos cerca del backend. ¿Cuál es cuál?' },
        terminal: { pregunta: 'En la terminal, ¿qué hizo el comando <code>aws s3 ls</code>?', opciones: ['Mostró los buckets de S3 de la cuenta', 'Creó un bucket nuevo', 'Mostró las regiones disponibles'], bien: '<code>ls</code> viene de «list»: solo muestra lo que ya existe, sin crear ni borrar nada.', mal: 'Vuelve a leer la última salida de la terminal: aparece un nombre con su fecha.' }
    };
    const TERMINALES = {
        terminal: {
            prompt: '[cloudshell-user ~]$ ',
            sesion: [
                ['aws sts get-caller-identity', '{\n    "UserId": "AIDAEJEMPLOESTUDIANTE",\n    "Account": "123456789012",\n    "Arn": "arn:aws:iam::123456789012:user/estudiante"\n}'],
                ['aws ec2 describe-regions --query "Regions[].RegionName" --output table', '-------------------\n| DescribeRegions |\n+-----------------+\n|  sa-east-1      |\n|  us-east-1      |\n|  us-west-2      |\n|  eu-west-1      |\n|  …              |\n+-----------------+'],
                ['aws s3 ls', '2026-03-02 10:14:07 mi-app-estaticos']
            ],
            fin: '# Salida de ejemplo: tu cuenta mostrará sus propios datos.'
        }
    };
    const FICHAS = {};
    const ORDENAR = {
        m1: [ ['user', 'Usuario'], ['globe', 'CDN'], ['scale', 'Balanceador'], ['brain', 'Backend/API'], ['zap', 'Caché'], ['database', 'Base de datos'], ['circle-check', 'Respuesta'] ]
    };
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    const miles = n => n.toLocaleString('es-CO');

    /* ---------- La figura isométrica (iframe figura/rack.html), que se maneja con postMessage ---------- */
    const racks = $$('[data-rack]');
    const ordenRack = (iframe, msg) => { if (iframe && iframe.contentWindow) iframe.contentWindow.postMessage(Object.assign({ destino: 'rack' }, msg), '*'); };
    function cargarRack(iframe) { if (!iframe.src) iframe.src = iframe.dataset.src; }
    // Solo se anima la figura de la diapositiva visible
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
            if (f.hasAttribute('data-rack-escalado')) escala.enviar();
        }
        if (f.hasAttribute('data-rack-viaje')) viajeMensaje(m);
        if (f.hasAttribute('data-rack-taller')) tallerMensaje(m);
        if (f.hasAttribute('data-rack-escalado') && m.tipo === 'servidores') { escala.servidores = m.n; escala.pintar(); }
    });

    /* ---------- La vida de una petición ---------- */
    const viajeRack = $('[data-rack-viaje]');
    function viajeMensaje(m) {
        if (m.tipo === 'fase') {
            $$('[data-paso-rack]').forEach(li => {
                const n = +li.dataset.pasoRack;
                li.classList.toggle('actual', n === m.fase);
                li.classList.toggle('hecho', m.fase >= 0 && n < m.fase);
            });
            const li = $(`[data-paso-rack="${m.fase}"]`);
            if (li) gsap.fromTo(li, { x: -10 }, { x: 0, duration: .35, ease: 'power2.out' });
            $('[data-rack-ms]').textContent = (m.ms || 0) + ' ms';
        }
        if (m.tipo === 'fin') {
            $$('[data-paso-rack]').forEach(li => { li.classList.remove('actual'); li.classList.add('hecho'); });
            $('[data-rack-ms]').textContent = m.ms + ' ms';
            gsap.fromTo('[data-rack-ms]', { scale: 1.6 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
            comprobar('viaje', $('[data-rack-ms]'));
        }
    }

    /* ---------- Taller: desarmar e inspeccionar ---------- */
    const tallerRack = $('[data-rack-taller]');
    // iconos-usados: monitor router earth server cable scale shuffle cpu memory-stick hard-drive fan plug-zap network database archive sliders-horizontal wrench blocks
    const ICONOS_PIEZA = {
        navegador: 'monitor', router: 'router', region: 'earth', rack: 'server', bandeja: 'cable', balanceador: 'scale', 'red-lb': 'shuffle',
        servidor: 'server', cpu: 'cpu', ram: 'memory-stick', ssd: 'hard-drive', ventiladores: 'fan', fuente: 'plug-zap', nic: 'network',
        bd: 'database', discos: 'archive', controlador: 'sliders-horizontal'
    };
    const encontradas = new Set();
    function tallerMensaje(m) {
        if (m.tipo === 'desarmado') $('[data-accion="taller-desarmar"]').innerHTML = m.valor ? `${I('blocks')} Armar` : `${I('wrench')} Desarmar`;
        if (m.tipo !== 'seleccion') return;
        const p = m.parte, caja = $('[data-ficha="taller"]');
        if (!p) {
            $('[data-ficha-icono]', caja).innerHTML = I('wrench');
            $('[data-ficha-capa]', caja).textContent = 'Taller';
            $('[data-ficha-nombre]', caja).textContent = 'Elige una pieza';
            $('[data-ficha-texto]', caja).textContent = 'Toca cualquier pieza de la figura. También puedes usar las flechas del teclado sobre ella.';
            caja.classList.remove('activa');
            return;
        }
        $('[data-ficha-icono]', caja).innerHTML = I(ICONOS_PIEZA[p.clase] || 'wrench');
        $('[data-ficha-capa]', caja).textContent = p.capa;
        $('[data-ficha-nombre]', caja).textContent = p.nombre;
        $('[data-ficha-texto]', caja).textContent = p.texto;
        caja.classList.add('activa');
        gsap.fromTo(caja, { x: 18, opacity: .4 }, { x: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        const chip = $(`[data-busca="${p.clase}"]`);
        if (chip && !encontradas.has(p.clase)) {
            encontradas.add(p.clase); chip.classList.add('hallada');
            gsap.fromTo(chip, { scale: 1.3 }, { scale: 1, duration: .45, ease: 'back.out(3)' });
            if (encontradas.size === $$('[data-busca]').length) comprobar('taller', chip);
        }
    }

    /* ---------- Simulador de escalado ---------- */
    const escala = {
        rack: $('[data-rack-escalado]'), usuarios: 1000, servidores: 1, CAP: 3000, VIS: 12000,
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

    /* ---------- Vertical vs horizontal (animación de la lámina) ---------- */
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

    /* ---------- Monolito vs microservicios ---------- */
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

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Cuando haces clic en una app web, ¿cuál es el orden típico del recorrido de tu petición?', opciones: ['Usuario → frontend/CDN → backend/API → base de datos y de vuelta', 'Base de datos → backend → usuario', 'Usuario → base de datos → frontend', 'Solo el navegador, sin servidores'], correcta: 0, bien: 'Exacto: de ida hasta los datos y de vuelta a tu pantalla.', mal: 'Repite el viaje de la petición por el rack.', objetivo: 'o1' },
        { pregunta: '¿En qué consiste el escalado HORIZONTAL?', opciones: ['Añadir más servidores y repartir el tráfico entre ellos con un balanceador de carga', 'Hacer más grande un solo servidor (más CPU y RAM)', 'Borrar usuarios para reducir la carga', 'Cambiar de proveedor de nube'], correcta: 0, bien: 'Correcto: más cajas abiertas en el supermercado.', mal: 'Vuelve a «Escalar sin morir».', objetivo: 'o1' },
        { pregunta: '¿Qué componente reparte el tráfico entrante entre varias instancias del backend?', opciones: ['El balanceador de carga (load balancer)', 'La base de datos', 'El CDN', 'La cola de mensajes'], correcta: 0, bien: 'Así es: el balanceador reparte la carga.', mal: 'Busca el balanceador al desarmar el rack.', objetivo: 'o1' },
        { pregunta: '¿Qué hace un CDN en la arquitectura de una app?', opciones: ['Guarda copias de los archivos estáticos cerca del usuario para que la página cargue rápido', 'Reemplaza a la base de datos', 'Cifra las contraseñas', 'Reparte el tráfico entre servidores del backend'], correcta: 0, bien: 'Correcto: el usuario descarga del servidor más cercano.', mal: 'Voltea la tarjeta «CDN».', objetivo: 'o1' },
        { pregunta: 'Una característica típica de una arquitectura de MICROSERVICIOS es:', opciones: ['Cada parte se despliega y escala de forma independiente', 'Todo el código vive en un solo bloque', 'Es siempre la mejor opción para proyectos pequeños', 'No necesita comunicación entre componentes'], correcta: 0, bien: 'Exacto: piezas independientes.', mal: 'Separa el monolito en microservicios y vuelve a mirar.', objetivo: 'o1' },
        { pregunta: '¿Cuál herramienta usarías para integrar un servicio de nube directamente desde el código de tu app en Node.js?', opciones: ['El SDK del proveedor', 'La consola web', 'El balanceador de carga', 'El navegador'], correcta: 0, bien: 'Correcto: el SDK lleva la nube a tu código.', mal: 'Repasa «Cómo le hablas a la nube».', objetivo: 'o2' },
        { pregunta: 'Quieres un script que despliegue tu proyecto automáticamente cada vez que haces un cambio. ¿Qué herramienta usas?', opciones: ['La CLI', 'La consola web', 'Un CDN', 'La base de datos'], correcta: 0, bien: 'Así es: los comandos se guardan en scripts y se automatizan.', mal: 'Piensa en la herramienta que se usa desde una terminal.', objetivo: 'o2' },
        { pregunta: 'Para alguien que está aprendiendo, ¿cuál es la ruta recomendada para interactuar con la nube?', opciones: ['Consola web → CLI → SDK', 'SDK → CLI → consola', 'Solo usar la CLI desde el día uno', 'No usar ninguna herramienta'], correcta: 0, bien: 'Correcto: de lo visual a lo automatizable.', mal: 'Lee la nota de la lámina de herramientas.', objetivo: 'o2' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, { escalar: animEscalar, monolito: () => monolito(false) }),
        acciones: Object.assign({}, ACCIONES_COMUNES, {
            'rack-enviar': () => ordenRack(viajeRack, { tipo: 'enviar' }),
            'rack-paso': () => ordenRack(viajeRack, { tipo: 'paso' }),
            'rack-reiniciar': () => { $$('[data-paso-rack]').forEach(li => li.classList.remove('actual', 'hecho')); $('[data-rack-ms]').textContent = '0 ms'; ordenRack(viajeRack, { tipo: 'reiniciar' }); },
            'taller-desarmar': () => ordenRack(tallerRack, { tipo: 'desarmar' }),
            'taller-soltar': () => ordenRack(tallerRack, { tipo: 'seleccionar', id: null }),
            'esc-carga': b => escala.accion('carga', b),
            'esc-mas': b => escala.accion('mas', b),
            'esc-menos': b => escala.accion('menos', b),
            'esc-reiniciar': b => escala.accion('reiniciar', b),
            'mono-alternar': () => monolito(!separados)
        }),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.velocidad) { $$('[data-velocidad]').forEach(v => v.setAttribute('aria-pressed', String(v === b))); return ordenRack(viajeRack, { tipo: 'velocidad', valor: +b.dataset.velocidad }); } },
        // Solo se anima la figura de la diapositiva visible
        alEntrar: slide => activarRacks(slide),
        // En celular, cada figura se carga al verse y se pausa al salir de pantalla
        alVisible: (s, visible) => $$('[data-rack]', s).forEach(f => { if (visible) cargarRack(f); ordenRack(f, { tipo: 'activo', valor: visible }); }),
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar); escala.pintar(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya sabes leer la arquitectura de una app en la nube!' }
        }
    });
})();
