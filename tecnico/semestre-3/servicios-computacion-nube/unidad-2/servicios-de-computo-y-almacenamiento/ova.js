/* =========================================================
   OVA «Servicios de cómputo y almacenamiento en la nube» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-servicios-de-computo-y-almacenamiento-v1',
        xpMax: 160,
        descubrimientos: ['escalera', 'costo', 'letra', 'almacenamiento', 'terminal'],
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

    // Misión de ordenar (ORDENAR[id] = [ [icono, texto, pasos que deben ir antes], ... ])
    const ordenes = {};
    function ordenarIniciar(caja) {
        const id = caja.dataset.ordenar, piezas = ORDENAR[id];
        ordenes[id] = [];
        $('.m1-ruta', caja).innerHTML = '';
        const mezcla = piezas.map((p, i) => i).sort(() => Math.random() - .5);
        $('.m1-piezas', caja).innerHTML = mezcla.map(i => `<button type="button" data-orden="${i}">${I(piezas[i][0])} ${piezas[i][1]}</button>`).join('');
    }
    function ordenarTocar(b) {
        const caja = b.closest('[data-ordenar]'), id = caja.dataset.ordenar, piezas = ORDENAR[id], n = +b.dataset.orden, puestos = ordenes[id], k = puestos.length;
        const falta = piezas[n][2].find(i => !puestos.includes(i));
        if (falta !== undefined) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600); sacudir(b);
            retro(id, false, k ? `Todavía no: «${piezas[n][1]}» necesita otro paso antes. ¿Cuál falta?` : 'Todavía no. ¿Con qué empieza?');
            return;
        }
        b.disabled = true;
        const ruta = $('.m1-ruta', caja);
        if (k) ruta.insertAdjacentHTML('beforeend', '<span class="flecha-ruta">→</span>');
        const ficha = document.createElement('span'); ficha.className = 'ficha-ruta'; ficha.innerHTML = `${I(piezas[n][0])} ${piezas[n][1]}`; ruta.appendChild(ficha);
        gsap.from(ficha, { scale: .4, opacity: 0, duration: .4, ease: 'back.out(2.5)' });
        puestos.push(n);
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
        escalera: { pregunta: 'Pasas de una máquina virtual a serverless. ¿Qué queda a tu cargo?', opciones: ['Solo tu código', 'Tu código y el sistema operativo', 'Tu código, el escalado y los parches'], bien: 'En serverless el proveedor asume el escalado, el sistema operativo y el hardware.', mal: 'Vuelve a tocar «Serverless» y mira cuántas capas quedan de tu color.' },
        costo: { pregunta: 'Tu portafolio recibe unas pocas visitas al mes. ¿Por qué serverless sale más barato que una máquina virtual?', opciones: ['Porque pagas por ejecución y no por tenerla encendida', 'Porque serverless siempre cuesta menos', 'Porque las máquinas virtuales cobran por visita'], bien: 'Con poco uso casi no hay ejecuciones que pagar. Con tráfico masivo y constante la cuenta se invierte.', mal: 'Compara el escenario de poco tráfico con el de tráfico masivo.' },
        letra: { pregunta: 'Tu sitio permite descargar videos y la factura subió, aunque no guardaste más archivos. ¿Qué te cobraron?', opciones: ['La transferencia de salida', 'El arranque en frío', 'Una multa por superar la capa gratuita'], bien: 'Sacar datos hacia internet suele cobrarse aparte del almacenamiento.', mal: 'Piensa en los datos que salen de la nube cada vez que alguien descarga un video.' },
        almacenamiento: { pregunta: 'Tres servidores deben abrir la misma carpeta al mismo tiempo. ¿Qué almacenamiento usas?', opciones: ['Archivos (como EFS)', 'Bloques (como EBS)', 'Objetos (como S3)'], bien: 'El almacenamiento de archivos se monta como carpeta compartida en varios servidores a la vez.', mal: 'Busca el que funciona como un sistema de carpetas compartido.' },
        terminal: { pregunta: '¿Por qué hubo que desactivar «Bloquear acceso público» antes de aplicar la política?', opciones: ['Porque S3 rechaza las políticas públicas mientras el bloqueo esté activo', 'Porque el bloqueo impide crear el bucket', 'Porque sin ese paso no se puede subir el <code>index.html</code>'], bien: 'Los buckets nuevos traen el bloqueo activo. Puedes subir archivos, pero nadie los verá por la web.', mal: 'Con el bloqueo activo sí puedes crear el bucket y subir archivos. ¿Qué es lo que no puedes hacer público?' }
    };
    const TERMINALES = {
        terminal: {
            prompt: '[cloudshell-user ~]$ ',
            sesion: [
                ['aws s3 mb s3://mi-sitio-estudiante --region sa-east-1', 'make_bucket: mi-sitio-estudiante'],
                ['aws s3 website s3://mi-sitio-estudiante --index-document index.html', '(alojamiento estático activado)'],
                ['aws s3api delete-public-access-block --bucket mi-sitio-estudiante', '(«Bloquear acceso público» desactivado en este bucket)'],
                ['aws s3api put-bucket-policy --bucket mi-sitio-estudiante --policy file://lectura-publica.json', '(política de lectura pública aplicada)'],
                ['aws s3 cp index.html s3://mi-sitio-estudiante/', 'upload: ./index.html to s3://mi-sitio-estudiante/index.html'],
                ['curl -I http://mi-sitio-estudiante.s3-website-sa-east-1.amazonaws.com', 'HTTP/1.1 200 OK\nContent-Type: text/html']
            ],
            fin: '# Salida de ejemplo. En la Actividad 1 lo harás desde la consola web.'
        }
    };
    const FICHAS = {
        escalera: {
            fisico: { icono: 'landmark', capa: 'On-premises', nombre: 'Servidor físico', texto: 'Tú administras TODO: el edificio, el hardware, la energía, la red, el sistema operativo y la app. Máximo control, máximo trabajo.' },
            vm: { icono: 'server', capa: 'IaaS · Amazon EC2', nombre: 'Máquina virtual', texto: 'El proveedor administra el hardware. Tú sigues con el sistema operativo, los parches, la seguridad y la app.' },
            contenedor: { icono: 'package', capa: 'AWS Fargate · Cloud Run', nombre: 'Contenedor', texto: 'Empaquetas solo tu app y sus dependencias, y corre igual en cualquier lado. Se acabó el «en mi máquina sí funciona».' },
            serverless: { icono: 'zap', capa: 'FaaS · AWS Lambda', nombre: 'Serverless', texto: 'Solo subes una función. No administras servidores, ni sistema operativo, ni escalado, y pagas solo por ejecución.' }
        }
    };
    const ORDENAR = {
        // El tercer dato de cada paso dice cuáles deben ir antes: hay varios órdenes que funcionan
        m3: [ ['archive', 'Crear el bucket en sa-east-1', []], ['shield-check', 'Desactivar «Bloquear acceso público»', [0]], ['lock', 'Aplicar la política de lectura pública', [0, 1]],
            ['globe', 'Activar el alojamiento estático', [0]], ['arrow-up', 'Subir el index.html', [0]], ['external-link', 'Abrir la URL del endpoint', [0, 1, 2, 3, 4]] ]
    };
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Escalera: cuántas capas (desde arriba) quedan a tu cargo en cada peldaño
    const TUS_CAPAS = { fisico: 5, vm: 3, contenedor: 2, serverless: 1 };
    ELEGIR_EXTRA.escalera = k => {
        $$('[data-capa]').forEach(c => {
            const tuya = +c.dataset.capa < TUS_CAPAS[k];
            c.classList.toggle('tu', tuya); c.classList.toggle('prov', !tuya);
        });
        gsap.fromTo($$('[data-capa]'), { x: -12 }, { x: 0, duration: .35, stagger: .05, ease: 'power2.out' });
    };

    // Costo por escenario de tráfico (cifras ilustrativas del OVA original)
    const ESCENARIOS = [
        { nombre: 'Poco tráfico (≈100 mil peticiones al mes): un portafolio o un proyecto de clase.', sl: 5, vm: 70, slTxt: 'casi $0', vmTxt: '≈ $8 fijos', veredicto: '<b>Gana serverless:</b> con tan poco uso, pagar una VM encendida 24/7 es desperdiciar dinero.' },
        { nombre: 'Tráfico medio (≈10 millones de peticiones al mes): una app con usuarios frecuentes.', sl: 35, vm: 70, slTxt: 'unos pocos $', vmTxt: '≈ $8 fijos', veredicto: '<b>Suele ganar serverless</b> si el tráfico es irregular; una VM pequeña también sirve si el uso es sostenido.' },
        { nombre: 'Tráfico masivo y constante (cientos de millones al mes, 24/7): un servicio muy popular.', sl: 95, vm: 55, slTxt: 'muy alto', vmTxt: 'predecible', veredicto: '<b>Gana la capacidad fija:</b> con uso alto y constante, pagar por ejecución sale más caro que reservar capacidad.' }
    ];
    const vistos = new Set();
    function trafico(b) {
        const e = ESCENARIOS[+b.dataset.trafico];
        $$('[data-trafico]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        $('[data-escenario]').textContent = e.nombre;
        $('[data-costo-sl]').textContent = e.slTxt; $('[data-costo-vm]').textContent = e.vmTxt;
        gsap.to('[data-barra-sl]', { width: e.sl + '%', duration: .6, ease: 'power2.out' });
        gsap.to('[data-barra-vm]', { width: e.vm + '%', duration: .6, ease: 'power2.out' });
        const v = $('[data-veredicto]'); v.innerHTML = e.veredicto; latido(v);
        vistos.add(b.dataset.trafico);
        if (vistos.size === ESCENARIOS.length) comprobar('costo', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En la «escalera de la abstracción», ¿qué modelo hace que dejes de administrar por completo el servidor y el escalado?', opciones: ['Serverless (FaaS)', 'Servidor físico', 'Máquina virtual (IaaS)', 'Almacenamiento de bloques'], correcta: 0, bien: 'Exacto: solo subes una función y el proveedor hace el resto.', mal: 'Sube de nuevo la escalera hasta el último peldaño.', objetivo: 'o1' },
        { pregunta: '¿Por qué se dice que un contenedor es más «portátil» que una máquina virtual?', opciones: ['Porque empaqueta la app con sus dependencias y corre igual en cualquier entorno con Docker', 'Porque pesa varios gigabytes', 'Porque no necesita código', 'Porque solo funciona en AWS'], correcta: 0, bien: 'Correcto: se acabó el «en mi máquina sí funciona».', mal: 'Revisa el peldaño «Contenedor» de la escalera.', objetivo: 'o1' },
        { pregunta: 'Una app con tráfico bajo y variable (pocas visitas, a veces ninguna). ¿Qué modelo de cómputo suele ser más económico?', opciones: ['Serverless (pagas solo por ejecución)', 'Una VM encendida 24/7', 'Un servidor físico propio', 'Almacenamiento de archivos'], correcta: 0, bien: 'Así es: con poco uso, una VM encendida desperdicia dinero.', mal: 'Prueba el escenario «Poco tráfico» en la lámina de costos.', objetivo: 'o2' },
        { pregunta: '¿Qué tipo de almacenamiento es el adecuado para servir el frontend estático (HTML, CSS, JS, imágenes) de una web?', opciones: ['Almacenamiento de objetos (S3)', 'Almacenamiento de bloques (EBS)', 'La memoria RAM del servidor', 'Una cola de mensajes'], correcta: 0, bien: 'Correcto: los objetos se entregan directo por internet.', mal: 'Voltea la tarjeta «Objetos».', objetivo: 'o2' },
        { pregunta: 'El disco duro que usa el sistema operativo de una máquina virtual corresponde a:', opciones: ['Almacenamiento de bloques', 'Almacenamiento de objetos', 'Almacenamiento de archivos compartido', 'Un bucket público'], correcta: 0, bien: 'Exacto: el disco de la VM es almacenamiento de bloques.', mal: 'Voltea la tarjeta «Bloques».', objetivo: 'o1' },
        { pregunta: '¿Cuándo conviene la capacidad fija (VM o contenedores) frente a serverless?', opciones: ['Con tráfico alto y constante 24/7', 'Nunca, serverless siempre es mejor', 'Solo para proyectos de aprendizaje', 'Cuando no hay usuarios'], correcta: 0, bien: 'Correcto: con uso alto y constante, reservar capacidad sale más barato.', mal: 'Prueba el escenario «Tráfico masivo».', objetivo: 'o2' },
        { pregunta: 'Subiste tu index.html a S3 y activaste el alojamiento estático, pero el navegador muestra «403 Forbidden». ¿Qué falta?', opciones: ['Desactivar «Bloquear acceso público» y aplicar la política de lectura pública', 'Instalar un servidor web en el bucket', 'Comprar un dominio', 'Cambiar el bucket a almacenamiento de bloques'], correcta: 0, bien: 'Así es: sin esos dos pasos, nadie puede leer los archivos.', mal: 'Repasa los pasos del despliegue en la terminal.', objetivo: 'o3' },
        { pregunta: 'Al desplegar un sitio estático en S3, ¿necesitas instalar un servidor web como Apache o Nginx?', opciones: ['No: S3 entrega los archivos directamente por su URL', 'Sí, siempre', 'Sí, dentro de una máquina virtual aparte', 'Solo si el sitio tiene imágenes'], correcta: 0, bien: 'Correcto: S3 sirve los archivos sin que administres ningún servidor.', mal: 'Recuerda la lámina «Tu página en S3, sin servidores».', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, {}),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.trafico) return trafico(b); },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya eliges dónde corre tu código y dónde viven tus archivos!' }
        }
    });
})();
