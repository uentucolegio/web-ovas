/* =========================================================
   OVA «Monitoreo, escalado y control de costos» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-monitoreo-escalado-y-costos-v1',
        xpMax: 170,
        descubrimientos: ['logs', 'alerta', 'escalado', 'pico', 'factura', 'glosario'],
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
        alerta: { pregunta: 'Tu sitio se cayó a las 3 a. m. ¿Cómo te enteras sin esperar la queja de un usuario?', opciones: ['El monitor nota que no responde y te envía un aviso', 'Los logs guardan el error hasta que los leas', 'Las métricas quedan guardadas para otro día'], bien: 'El monitor visita tu URL cada pocos minutos y avisa cuando no contesta.', mal: 'Mira qué pasa después de «No responde».' },
        escalado: { pregunta: 'Tu único servidor se daña y la app se cae. ¿Qué estrategia lo habría evitado?', opciones: ['Horizontal, con varios servidores y un balanceador', 'Vertical, con más CPU en el mismo servidor', 'Vertical, con más memoria en el mismo servidor'], bien: 'Con varios servidores, si uno falla los demás siguen. Un servidor más grande sigue siendo un único punto de fallo.', mal: 'Piensa en cuántos servidores quedan si se daña uno.' },
        pico: { pregunta: '¿Por qué el costo por hora volvió a bajar cuando pasó el pico?', opciones: ['Porque el autoescalado retiró los servidores que ya no hacían falta', 'Porque la capa gratuita cubrió los servidores extra', 'Porque los servidores se volvieron más lentos'], bien: 'Con menos servidores activos pagas menos: capacidad justa en cada momento.', mal: 'Compara cuántos servidores había en el pico y cuántos después.' },
        factura: { pregunta: 'Terminaste una práctica y dejaste un servidor encendido sin usarlo. ¿Qué pasa con la factura?', opciones: ['Sigue creciendo cada hora hasta que lo apagues', 'Se detiene, porque nadie lo usa', 'Se cobra solo cuando alguien entra'], bien: 'Un servidor cobra por estar encendido, no por recibir visitas. Apágalo y activa una alerta.', mal: 'Voltea de nuevo la tarjeta «Apaga lo que no usas».' },
        glosario: { pregunta: 'Lees: «We had 20 minutes of downtime after the deployment». ¿Qué pasó?', opciones: ['La app no estuvo disponible 20 minutos tras el despliegue', 'El despliegue tardó 20 minutos y todo funcionó', 'La app escaló 20 veces tras el despliegue'], bien: '<i>Downtime</i> es tiempo de inactividad y <i>deployment</i> es despliegue.', mal: 'Busca «downtime» en el glosario.' }
    };
    const TERMINALES = {};
    const FICHAS = {
        escalado: {
            vertical: { icono: 'arrow-up', capa: 'Scale up', nombre: 'Vertical: más potencia', texto: 'Darle más CPU y RAM al mismo servidor. Simple, pero tiene un techo físico y sigue siendo un único punto de fallo.' },
            horizontal: { icono: 'arrow-left-right', capa: 'Scale out', nombre: 'Horizontal: más servidores', texto: 'Poner servidores iguales en paralelo y repartir el tráfico con un balanceador. Sin un límite tan rígido y con tolerancia a fallos.' },
            auto: { icono: 'bot', capa: 'Auto scaling', nombre: 'Autoescalado', texto: 'Agrega servidores solos cuando sube el tráfico y los quita cuando baja. Aguanta picos sin caerse y ahorra con poca demanda.' }
        }
    };
    const ORDENAR = {};
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Logs y métricas
    let logN = 0, traficoHecho = false, falloHecho = false;
    const RUTAS = ['GET /api/productos 200 · 84 ms', 'POST /api/login 200 · 120 ms', 'GET /api/pedidos 200 · 95 ms', 'GET /api/productos/7 200 · 61 ms'];
    function hora(m) { return '10:' + String(40 + m).padStart(2, '0'); }
    function logLinea(texto, error) {
        const caja = $('[data-logs]');
        if (!logN) caja.innerHTML = '';
        logN++;
        caja.insertAdjacentHTML('beforeend', `<span class="salida${error ? ' error' : ''}">${texto}</span>`);
        caja.scrollTop = caja.scrollHeight;
    }
    function metrica(id, valor, pct, sufijo) {
        $(`[data-met="${id}"]`).textContent = valor + (sufijo || '');
        gsap.to(`[data-met-barra="${id}"]`, { width: pct + '%', duration: .5, ease: 'power2.out' });
    }
    function trafico(b) {
        RUTAS.forEach((r, k) => setTimeout(() => logLinea(`[${hora(k % 3)}] INFO  ${r}`), MOVIMIENTO ? k * 180 : 0));
        metrica('rpm', 240, 60); metrica('ms', 90, 30, ' ms'); if (!falloHecho) metrica('err', 0, 0);
        traficoHecho = true;
        if (falloHecho) descubrir('logs', b);
    }
    function fallo(b) {
        logLinea(`[${hora(2)}] ERROR no se pudo conectar a la base de datos (ECONNREFUSED)`, true);
        logLinea(`[${hora(2)}] ERROR GET /api/pedidos 500 · 3012 ms`, true);
        metrica('err', 12, 80); metrica('ms', 3012, 95, ' ms');
        sacudir($('[data-logs]'));
        falloHecho = true;
        if (traficoHecho) descubrir('logs', b);
    }

    // Escalado: dibujo de servidores según la estrategia
    const srv = clase => `<span class="srv ${clase || ''}">${I('server')}</span>`;
    const DIBUJOS = {
        vertical: () => `<div class="srv-fila">${srv('grande')}</div><p>1 servidor, más potente</p>`,
        horizontal: () => `<div class="lb-mini">${I('scale')} Balanceador</div><div class="srv-fila">${srv() + srv() + srv()}</div><p>3 servidores iguales</p>`,
        auto: () => `<div class="lb-mini">${I('bot')} Autoescalado</div><div class="srv-fila">${srv() + srv('nuevo') + srv('nuevo') + srv('nuevo')}</div><p>Se agregan y se quitan solos</p>`
    };
    ELEGIR_EXTRA.escalado = k => {
        const caja = $('[data-servidores]');
        caja.innerHTML = DIBUJOS[k]();
        gsap.from($$('.srv', caja), { scale: .4, opacity: 0, duration: .35, stagger: .08, ease: 'back.out(2)' });
    };

    // Pico viral con autoescalado (cifras ilustrativas)
    const FASES = [
        { usuarios: 200, servidores: 2, costo: 0.04, texto: 'Pocos usuarios: bastan 2 servidores pequeños.' },
        { usuarios: 12000, servidores: 8, costo: 0.16, texto: 'El tráfico se dispara y el autoescalado agrega servidores: la app no se cae.' },
        { usuarios: 300, servidores: 2, costo: 0.04, texto: 'El pico pasa y el autoescalado retira los servidores extra: dejas de pagarlos.' }
    ];
    const fasesVistas = new Set();
    function fase(b) {
        const f = FASES[+b.dataset.fase];
        $$('[data-fase]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-pico="usuarios"]').textContent = f.usuarios.toLocaleString('es-CO');
        $('[data-pico="servidores"]').textContent = f.servidores;
        $('[data-pico="costo"]').textContent = 'USD ' + f.costo.toFixed(2);
        gsap.to('[data-pico-barra="usuarios"]', { width: (f.usuarios / 12000 * 100) + '%', duration: .6 });
        gsap.to('[data-pico-barra="servidores"]', { width: (f.servidores / 8 * 100) + '%', duration: .6 });
        gsap.to('[data-pico-barra="costo"]', { width: (f.costo / 0.16 * 100) + '%', duration: .6 });
        const fila = $('[data-fila-servidores]');
        fila.innerHTML = Array.from({ length: f.servidores }, () => srv()).join('');
        gsap.from($$('.srv', fila), { scale: .4, opacity: 0, duration: .3, stagger: .05 });
        const t = $('[data-fase-texto]'); t.textContent = f.texto; latido(t);
        fasesVistas.add(b.dataset.fase);
        if (fasesVistas.size === FASES.length) comprobar('pico', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la diferencia entre logs y métricas?', opciones: ['Los logs registran qué pasó (eventos, errores); las métricas miden cómo se comporta la app (CPU, peticiones, tiempos)', 'Son lo mismo', 'Los logs miden la CPU y las métricas guardan errores', 'Ninguno sirve para detectar problemas'], correcta: 0, bien: 'Exacto: los logs cuentan la historia; las métricas toman el pulso.', mal: 'Vuelve a enviar tráfico y a provocar el error en «Los ojos de tu app».', objetivo: 'o1' },
        { pregunta: '¿Qué hace un monitor de disponibilidad como UptimeRobot?', opciones: ['Revisa cada pocos minutos si tu sitio responde y te avisa si deja de hacerlo', 'Acelera tu aplicación', 'Guarda copias de tu base de datos', 'Escribe el README por ti'], correcta: 0, bien: 'Correcto: te enteras antes que tus usuarios.', mal: 'Repasa la lámina de alertas.', objetivo: 'o1' },
        { pregunta: '¿En qué consiste el escalado horizontal?', opciones: ['Poner más servidores iguales en paralelo y repartir el tráfico con un balanceador', 'Darle más CPU y RAM al mismo servidor', 'Apagar la aplicación de noche', 'Borrar usuarios'], correcta: 0, bien: 'Así es: más máquinas, no una más grande.', mal: 'Elige «Horizontal» en «Escalar sin caerse».', objetivo: 'o2' },
        { pregunta: '¿Qué hace el autoescalado (auto scaling)?', opciones: ['Agrega servidores cuando sube el tráfico y los quita cuando baja, automáticamente', 'Mantiene siempre el mismo número de servidores', 'Elimina la base de datos', 'Cifra la comunicación'], correcta: 0, bien: 'Correcto: aguanta el pico y luego ahorra.', mal: 'Recorre otra vez el día en que la app se vuelve viral.', objetivo: 'o2' },
        { pregunta: '¿Por qué el escalado está directamente ligado al costo?', opciones: ['Porque más capacidad significa más gasto, así que la meta es la capacidad justa en cada momento', 'Porque escalar siempre es gratis', 'Porque el costo solo depende del dominio', 'No tienen ninguna relación'], correcta: 0, bien: 'Exacto: ni de más ni de menos.', mal: 'Mira el costo por hora en el simulador del pico.', objetivo: 'o2' },
        { pregunta: '¿Cuál es una buena práctica para evitar facturas inesperadas en la nube?', opciones: ['Configurar alertas o presupuestos de facturación y apagar lo que no se usa', 'Dejar todos los recursos encendidos por si acaso', 'Reservar siempre el servidor más grande', 'No revisar nunca el uso'], correcta: 0, bien: 'Así es: que la factura te avise antes de crecer.', mal: 'Voltea las tarjetas de «Cuida la factura».', objetivo: 'o3' },
        { pregunta: '¿Por qué la documentación (por ejemplo, un README) es parte del trabajo?', opciones: ['Porque una aplicación que solo una persona entiende es frágil y difícil de mantener', 'No lo es, es opcional', 'Porque hace la app más rápida', 'Porque reemplaza al código'], correcta: 0, bien: 'Correcto: documentar es terminar el trabajo.', mal: 'Repasa la lámina «Documenta en dos idiomas».', objetivo: 'o3' },
        { pregunta: '¿Cuál es la traducción correcta de «deployment» y «downtime»?', opciones: ['Despliegue y tiempo de inactividad', 'Depuración y velocidad', 'Base de datos y respaldo', 'Escalado y monitoreo'], correcta: 0, bien: 'Exacto: ya manejas el vocabulario en dos idiomas.', mal: 'Voltea de nuevo el glosario.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, { trafico, fallo }),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.fase) return fase(b); },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya sabes vigilar tu app, hacerla crecer y cuidar la factura!' }
        }
    });
})();
